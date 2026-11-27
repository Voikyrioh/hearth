//! `GET /services`, `POST /engine/recheck` et `GET /services/{key}/env` (HRT-61, HRT-63,
//! BR-ENGINE-016, BR-ENGINE-020, BR-SVC-009, BR-SVC-020, BR-SVC-024).
//!
//! `GET /services` et `POST /engine/recheck` sont des consultations ouvertes aux deux rôles : aucune
//! entrée au journal. `POST /engine/recheck` est un `POST` qui ne modifie rien (il relance une
//! détection, sans effet sur le moteur) : il est dans `READ_ONLY_POSTS`, ni acte d'administration ni
//! exception nommée. Aucune route n'écrit dans le moteur ni dans les services.
//!
//! Ce que ces routes publient est filtré en amont, par le registre (HRT-79, ADR-0043) : seuls les
//! services créés par Hearth et les services adoptés en sortent, les autres conteneurs ne sont qu'un
//! nombre. Une clé qui n'est pas publiée reçoit EXACTEMENT la réponse d'une clé inconnue. Pour un service
//! adopté, la commande et les noms de variables ne sont donnés qu'aux comptes qui ont le droit
//! (`BR-ADOPT-015`) : `list` le décide d'après le compte de la requête.
//!
//! `GET /services/external`, `POST /services/adopt` et `POST /services/{key}/release` (HRT-80, ADR-0043) :
//! la liste des conteneurs non gérés, l'acte d'adopter et l'acte de relâcher. Les trois exigent le droit
//! « gérer les services » (niveau `Services`, jugé avant tout handler). Adopter exige en plus la
//! confirmation complète d'un acte d'administration, jamais couverte par l'élévation ; relâcher la
//! confirmation, couverte par l'élévation. La liste n'est jamais consignée quand elle réussit.
//!
//! `POST /services/{key}/start`, `/stop` et `/restart` (HRT-64, ADR-0037, ADR-0045) : trois actes
//! d'administration confirmés, réservés aux comptes qui ont le droit « gérer les services » (niveau
//! `Services`). Ils répondent `202 { action_id, grace_s }` : l'ordre est donné à l'arrière-plan, l'issue se lit
//! dans l'opération. Les refus connus d'avance sont SYNCHRONES et typés : moteur pas prêt, service inconnu,
//! action en cours, déjà dans l'état, état qui ne permet pas le geste. Aucun message ne répète une clé, un
//! nom, un chemin ni un texte du moteur.
//!
//! `GET /services/{key}/env` révèle les VALEURS des variables d'un service : réservée aux comptes qui
//! ont le droit « gérer les services », quel que soit leur rôle (niveau `Services`, ADR-0041 : un
//! administrateur sans le droit est refusé, un compte en lecture seule qui l'a est servi ; la couche
//! d'accès refuse et consigne le refus), la réussite est consignée au journal par le cas d'usage sans nom ni valeur, la réponse n'est jamais
//! stockable. Aucune valeur n'entre dans une trace ni dans un message d'erreur.

use axum::Json;
use axum::extract::rejection::JsonRejection;
use axum::extract::{Extension, Path, State};
use axum::http::header::{CACHE_CONTROL, PRAGMA};
use axum::http::{HeaderMap, HeaderValue, StatusCode};
use axum::response::{IntoResponse, Response};
use hearth_proto::api::services::{
    ActionAccepted, AdoptRequest, AdoptResponse, AdoptionItem, AdoptionResult, EngineView,
    ExternalContainer, ExternalContainers, ImageInfo, ReleaseResponse, ServicesState,
    adoption_refusal,
};
use hearth_proto::error::{ErrorBody, ErrorCode};
use hearth_proto::headers::IDEMPOTENCY_KEY;

use super::auth::{Caller, Requester};
use super::{ApiError, AppState};
use crate::application::service_adoption::{AdoptionError, Invalid, KeyOutcome};
use crate::application::service_lifecycle::{Accepted, LifecycleError};
use crate::application::services::RevealError;
use crate::application::sessions::Reauthenticated;
use crate::domain::audit::{Actor, AuditAction, Outcome, Target};
use crate::domain::ops::Gesture;
use crate::domain::services::{ServiceKey, ServiceStateKind};
use crate::entrypoint::services_wire::{self, Reader};

/// `GET /api/v1/services` : le même contenu que `services_snapshot` du flux (repli, tests).
pub async fn list(State(state): State<AppState>, Caller(session): Caller) -> Json<ServicesState> {
    let reader = Reader {
        may_manage_services: session.account.may_manage_services(),
    };
    let snapshot = state.services.snapshot();
    Json(state.service_ops.ops().with_index(|ops| {
        services_wire::snapshot(
            &snapshot,
            reader,
            &services_wire::Projections {
                ops,
                drift: &state.drift,
            },
        )
    }))
}

/// `POST /api/v1/engine/recheck` : relance la détection du moteur tout de suite et rend son état.
pub async fn recheck(State(state): State<AppState>) -> Json<EngineView> {
    let status = state.services.recheck().await;
    Json(services_wire::engine_view(&status, state.services.host()))
}

/// `GET /api/v1/services/{key}/env` : les variables du service avec leurs valeurs (comptes qui ont le
/// droit « gérer les services » seulement, quel que soit le rôle ; BR-SVC-009, BR-GRANT-003). La clé du chemin n'est jamais répétée dans une réponse d'erreur.
pub async fn env(
    State(state): State<AppState>,
    Requester(actor): Requester,
    Path(key): Path<String>,
) -> Result<Response, ApiError> {
    let key = ServiceKey::parse(&key)
        .ok_or_else(|| ApiError::new(ErrorCode::NotFound, "Ce service n'existe pas."))?;
    let entries = state
        .services
        .reveal_env(&key, actor, state.sink.as_ref())
        .await
        .map_err(|error| match error {
            RevealError::NotFound => ApiError::new(ErrorCode::NotFound, "Ce service n'existe pas."),
            RevealError::NoContainer => ApiError::new(
                ErrorCode::NotFound,
                "Les variables de ce service ne sont pas lisibles : son conteneur n'existe pas.",
            ),
            RevealError::EngineUnavailable => ApiError::new(
                ErrorCode::Busy,
                "Le moteur de conteneurs ne répond pas. Réessaie dans un instant.",
            ),
            RevealError::JournalUnavailable => ApiError::new(
                ErrorCode::Busy,
                "La révélation n'a pas pu être consignée au journal : aucune valeur n'est rendue. Réessaie dans un instant.",
            ),
        })?;
    let mut response = (StatusCode::OK, Json(services_wire::env_reveal(&entries))).into_response();
    // Des valeurs secrètes : aucun cache, ni du client ni d'un intermédiaire.
    let headers = response.headers_mut();
    headers.insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    headers.insert(PRAGMA, HeaderValue::from_static("no-cache"));
    Ok(response)
}

/// Le refus de l'adoption désactivée (`BR-ADOPT-020`), texte de la spec.
fn adoption_disabled() -> ApiError {
    ApiError(ErrorBody::with_details(
        ErrorCode::Conflict,
        "L'adoption de services est désactivée sur ce serveur. Un administrateur du serveur peut la réactiver dans la configuration de l'agent Hearth.",
        serde_json::json!({ "reason": adoption_refusal::ADOPTION_DISABLED }),
    ))
}

fn adoption_error(error: AdoptionError) -> ApiError {
    match error {
        AdoptionError::Disabled => adoption_disabled(),
        AdoptionError::EngineNotReady(state) => ApiError(ErrorBody::with_details(
            ErrorCode::Conflict,
            "Le moteur de conteneurs n'est pas prêt : rien ne peut être adopté pour l'instant.",
            serde_json::json!({
                "reason": adoption_refusal::ENGINE_NOT_READY,
                "engine": services_wire::engine_state(state),
            }),
        )),
        AdoptionError::Invalid(Invalid::TooMany) => ApiError::invalid_because(
            "keys",
            adoption_refusal::KEYS_TOO_MANY,
            "Tu peux adopter 50 services à la fois.",
        ),
        AdoptionError::Invalid(Invalid::Empty) => ApiError::invalid_because(
            "keys",
            adoption_refusal::KEYS_EMPTY,
            "Choisis au moins un service à adopter.",
        ),
        AdoptionError::Invalid(Invalid::Duplicate) => ApiError::invalid_because(
            "keys",
            adoption_refusal::KEYS_DUPLICATE,
            "Un service ne se choisit qu'une fois.",
        ),
        AdoptionError::Store(error) => ApiError::internal(&error),
    }
}

/// `GET /api/v1/services/external` : les conteneurs que ce compte peut choisir d'adopter, lus à
/// l'ouverture de la fenêtre (`BR-ADOPT-005`). Le droit est jugé par la couche d'accès. Une lecture qui
/// aboutit est consignée (`service.external.read`, décision par défaut du propriétaire : gérer des
/// conteneurs déjà présents est sensible), sans aucun nom ni clé de conteneur : la cible est la route,
/// et les lectures répétées du même compte passent par le regroupement des répétitions du journal
/// (`RepeatFilter`, une entrée par fenêtre). Jamais en cache : le contenu n'est pas fait pour être gardé.
pub async fn external(
    State(state): State<AppState>,
    Requester(actor): Requester,
) -> Result<Response, ApiError> {
    let found = state
        .service_adoption
        .candidates()
        .map_err(adoption_error)?;
    // La trace PRÉCÈDE la liste et la conditionne, comme la révélation des variables : si l'entrée ne
    // s'écrit pas, `found` est jeté et rien n'est rendu.
    state
        .sink
        .record_grouped_required(
            actor,
            AuditAction::ServiceExternalRead,
            Target::Route("/services/external"),
            Outcome::Succeeded,
        )
        .await
        .map_err(|_| {
            ApiError::new(
                ErrorCode::Busy,
                "La lecture n'a pas pu être consignée au journal : aucun conteneur n'est rendu. Réessaie dans un instant.",
            )
        })?;
    let body = ExternalContainers {
        engine: services_wire::engine_state(found.engine),
        containers: found
            .candidates
            .iter()
            .map(|candidate| ExternalContainer {
                key: candidate.key.as_str().to_owned(),
                name: candidate.name.clone(),
                image: ImageInfo {
                    reference: candidate.image.reference.clone(),
                    tag: candidate.image.tag.clone(),
                    short_id: candidate.image.short_id.clone(),
                },
                unit: candidate.unit.as_ref().map(|unit| unit.as_str().to_owned()),
                state: services_wire::service_state(candidate.state),
            })
            .collect(),
    };
    let mut response = (StatusCode::OK, Json(body)).into_response();
    let headers = response.headers_mut();
    headers.insert(CACHE_CONTROL, HeaderValue::from_static("no-store"));
    headers.insert(PRAGMA, HeaderValue::from_static("no-cache"));
    Ok(response)
}

/// `POST /api/v1/services/adopt` : adopte les conteneurs choisis, une issue par clé (`BR-ADOPT-008`,
/// `BR-ADOPT-010`). La couche `reauth` a vérifié la preuve de clé (qui lie le nombre et l'empreinte des
/// clés envoyées), puis le mot de passe, jamais l'élévation.
pub async fn adopt(
    State(state): State<AppState>,
    _confirmed: Extension<Reauthenticated>,
    Requester(by): Requester,
    body: Result<Json<AdoptRequest>, JsonRejection>,
) -> Result<Json<AdoptResponse>, ApiError> {
    let Json(request) = body?;
    let report = state
        .service_adoption
        .adopt(&request.keys, &by)
        .await
        .map_err(adoption_error)?;
    Ok(Json(AdoptResponse {
        adopted: report.adopted,
        results: report
            .results
            .into_iter()
            .map(|(key, outcome)| match outcome {
                KeyOutcome::Adopted => AdoptionItem {
                    key,
                    result: AdoptionResult::Adopted,
                    by: None,
                },
                KeyOutcome::AlreadyAdopted { by } => AdoptionItem {
                    key,
                    result: AdoptionResult::AlreadyAdopted,
                    by: Some(by),
                },
                KeyOutcome::NotFound => AdoptionItem {
                    key,
                    result: AdoptionResult::NotFound,
                    by: None,
                },
                KeyOutcome::Failed => AdoptionItem {
                    key,
                    result: AdoptionResult::Failed,
                    by: None,
                },
            })
            .collect(),
    }))
}

/// `POST /api/v1/services/{key}/release` : « Ne plus gérer » (`BR-ADOPT-013`). Une clé mal formée, inconnue,
/// cachée ou déjà relâchée reçoit la même réponse (`released: false`), sans effet ni entrée de journal.
pub async fn release(
    State(state): State<AppState>,
    _confirmed: Extension<Reauthenticated>,
    Requester(by): Requester,
    Path(key): Path<String>,
) -> Result<Json<ReleaseResponse>, ApiError> {
    let released = match ServiceKey::parse(&key) {
        Some(key) => state
            .service_adoption
            .release(&key, &by)
            .await
            .map_err(adoption_error)?,
        None => false,
    };
    Ok(Json(ReleaseResponse { released }))
}

/// Le refus d'une demande de démarrer, arrêter ou redémarrer, avec le code typé que le client affiche sans
/// attendre. Les textes sont fixes : le nom du service est dans la fenêtre du client, pas dans l'erreur.
fn lifecycle_error(error: LifecycleError) -> ApiError {
    match error {
        LifecycleError::EngineUnavailable(engine) => ApiError(ErrorBody::with_details(
            ErrorCode::EngineUnavailable,
            "Le moteur de conteneurs n'est pas prêt. Le service n'a pas été modifié.",
            serde_json::json!({ "engine": services_wire::engine_state(engine) }),
        )),
        LifecycleError::NotFound => {
            ApiError::new(ErrorCode::ServiceNotFound, "Ce service n'existe plus.")
        }
        LifecycleError::AlreadyInState(state) => ApiError(ErrorBody::with_details(
            ErrorCode::ServiceAlreadyInState,
            match state {
                ServiceStateKind::Running | ServiceStateKind::Starting => {
                    "Ce service est déjà en marche."
                }
                ServiceStateKind::RestartLoop => "Ce service redémarre déjà en boucle.",
                _ => "Ce service est déjà arrêté.",
            },
            serde_json::json!({ "state": services_wire::service_state(state) }),
        )),
        LifecycleError::NotDrivable(state) => ApiError(ErrorBody::with_details(
            ErrorCode::ServiceNotDrivable,
            "Ce service ne peut pas être piloté dans l'état où il est.",
            serde_json::json!({ "state": services_wire::service_state(state) }),
        )),
        LifecycleError::Busy { by, kind } => ApiError(ErrorBody::with_details(
            ErrorCode::ServiceBusy,
            "Une action est déjà en cours sur ce service.",
            serde_json::json!({ "by": by, "kind": kind.to_wire() }),
        )),
        LifecycleError::Internal(message) => {
            tracing::error!(error = %message, "demande de pilotage d'un service en échec");
            ApiError::new(ErrorCode::InternalError, "Une erreur interne est survenue.")
        }
    }
}

/// La clé d'opération du client (rejeu après coupure), bornée ; absente, vide (le journal la garde telle quelle).
pub(super) fn operation_key(headers: &HeaderMap) -> String {
    headers
        .get(IDEMPOTENCY_KEY)
        .and_then(|value| value.to_str().ok())
        .filter(|value| value.len() <= 128)
        .unwrap_or_default()
        .to_owned()
}

async fn lifecycle(
    state: &AppState,
    gesture: Gesture,
    key: &str,
    actor: Actor,
    headers: &HeaderMap,
) -> Result<(StatusCode, Json<ActionAccepted>), ApiError> {
    // Une clé mal formée est un service inconnu, comme pour toute route de service.
    let key = ServiceKey::parse(key).ok_or_else(|| lifecycle_error(LifecycleError::NotFound))?;
    let Accepted { action_id, grace_s } = state
        .service_lifecycle
        .request(gesture, &key, actor, &operation_key(headers))
        .await
        .map_err(lifecycle_error)?;
    Ok((
        StatusCode::ACCEPTED,
        Json(ActionAccepted { action_id, grace_s }),
    ))
}

/// `POST /api/v1/services/{key}/start` (acte `ServiceStart` `0x0C`).
pub async fn start(
    State(state): State<AppState>,
    _confirmed: Extension<Reauthenticated>,
    Requester(actor): Requester,
    headers: HeaderMap,
    Path(key): Path<String>,
) -> Result<(StatusCode, Json<ActionAccepted>), ApiError> {
    lifecycle(&state, Gesture::Start, &key, actor, &headers).await
}

/// `POST /api/v1/services/{key}/stop` (acte `ServiceStop` `0x0D`).
pub async fn stop(
    State(state): State<AppState>,
    _confirmed: Extension<Reauthenticated>,
    Requester(actor): Requester,
    headers: HeaderMap,
    Path(key): Path<String>,
) -> Result<(StatusCode, Json<ActionAccepted>), ApiError> {
    lifecycle(&state, Gesture::Stop, &key, actor, &headers).await
}

/// `POST /api/v1/services/{key}/restart` (acte `ServiceRestart` `0x0E`).
pub async fn restart(
    State(state): State<AppState>,
    _confirmed: Extension<Reauthenticated>,
    Requester(actor): Requester,
    headers: HeaderMap,
    Path(key): Path<String>,
) -> Result<(StatusCode, Json<ActionAccepted>), ApiError> {
    lifecycle(&state, Gesture::Restart, &key, actor, &headers).await
}
