//! Contrôle d'accès : l'unique couche qui décide qui est l'appelant et ce qu'il a le droit de faire.
//!
//! Le routeur pose cette couche (`guard`) sur chaque route non publique, d'après le niveau
//! d'accès déclaré dans `ENDPOINTS` : session valable, puis rôle pour une route réservée aux
//! administrateurs (BR-ACCT-013 et BR-ACCT-014), ou droit « gérer les services » pour une route de
//! service (BR-GRANT-003, BR-GRANT-004), avant toute lecture du corps. Le droit est celui que la
//! session vient de relire en base : un retrait prend effet à la requête suivante (BR-GRANT-010).
//! Un handler ne redéclare
//! rien : il reçoit le contexte authentifié par l'extracteur `Caller`. La couche pose
//! aussi le suivi des opérations quand la table le demande, et consigne au journal d'activité les
//! refus faute de droits et les échecs des requêtes qui modifient (BR-AUDIT-003), d'après la
//! colonne « action de journal » de la table : un handler n'y pense pas.

use std::net::SocketAddr;

use axum::body::Body;
use axum::extract::{ConnectInfo, FromRequestParts, Request, State};
use axum::http::header::AUTHORIZATION;
use axum::http::request::Parts;
use axum::middleware::Next;
use axum::response::{IntoResponse, Response};
use hearth_proto::api::accounts::RIGHT_SERVICES;
use hearth_proto::error::{ErrorBody, ErrorCode};
use hearth_proto::headers;

use tracing::Instrument;

use super::error::{ErrorMark, OutcomeMark, TargetMark};
use super::{Access, ApiError, AppState, operations};
use crate::application::sessions::CurrentSession;
use crate::domain::accounts::AccountId;
use crate::domain::audit::{
    Actor, AuditAction, Origin, Outcome, Reason, RequestKind, Target, is_journaled,
};

/// Ce que la couche d'accès a décidé pour une route : son niveau, et si ses requêtes qui
/// portent une clé d'opération sont suivies.
#[derive(Clone)]
pub struct GuardState {
    pub app: AppState,
    pub access: Access,
    pub tracked: bool,
    /// L'action du journal d'activité de la route (`Endpoint::audit`).
    pub audit: Option<AuditAction>,
    /// La route modifie quelque chose (`Endpoint::modifies`).
    pub modifies: bool,
    /// Le motif de la route (`/accounts/{id}`) : la cible d'un refus ou d'un échec.
    pub route: &'static str,
}

impl GuardState {
    /// Consigne un refus ou un échec si la route a une action et si la règle du journal le veut
    /// (`domain::audit::is_journaled`). Un échec d'écriture est tracé, jamais subi par l'appelant.
    async fn journal(&self, actor: &Actor, target: Target, outcome: Outcome) {
        let Some(action) = self.audit else {
            return;
        };
        let kind = if self.modifies {
            RequestKind::Modification
        } else {
            RequestKind::Consultation
        };
        if !is_journaled(kind, outcome.kind()) {
            return;
        }
        // Tâche détachée, dans le span de la requête : un client qui coupe n'annule pas l'écriture.
        let sink = self.app.sink.clone();
        let actor = actor.clone();
        let write = tokio::spawn(
            async move { sink.record(actor, action, target, outcome).await }.in_current_span(),
        );
        if let Err(error) = write.await {
            tracing::error!(%error, "écriture du journal interrompue");
        }
    }

    /// La cible d'une action sur `/accounts/{id}…` : le nom du compte, résolu **avant** l'action
    /// (l'action peut supprimer le compte). Sans identifiant dans la route, ou compte inconnu : le
    /// motif de la route.
    async fn target_of(&self, parts: &Parts) -> Target {
        if self.audit.is_none() {
            return Target::Route(self.route);
        }
        let Some(id) = path_param(self.route, parts.uri.path(), "id") else {
            return Target::Route(self.route);
        };
        match self.app.accounts.username_of(&AccountId::new(id)).await {
            Ok(Some(username)) => Target::Account(username),
            Ok(None) => Target::Route(self.route),
            Err(error) => {
                tracing::warn!(%error, "cible du journal non résolue");
                Target::Route(self.route)
            }
        }
    }
}

/// La valeur du paramètre `name` du chemin `path` d'après le motif de la route (`/accounts/{id}`) :
/// les segments se comparent par la fin, que le chemin porte ou non son préfixe `/api/v1`.
pub(super) fn path_param(pattern: &str, path: &str, name: &str) -> Option<String> {
    let wanted = format!("{{{name}}}");
    let pattern: Vec<&str> = pattern.split('/').filter(|s| !s.is_empty()).collect();
    let path: Vec<&str> = path.split('/').filter(|s| !s.is_empty()).collect();
    let offset = path.len().checked_sub(pattern.len())?;
    pattern
        .iter()
        .position(|segment| *segment == wanted)
        .and_then(|index| path.get(offset + index))
        .map(|value| (*value).to_owned())
}

/// Le refus faute de droits, dit pour ce que la route protège.
fn forbidden_message(action: Option<AuditAction>) -> &'static str {
    match action {
        Some(AuditAction::AuditRead) => "Tu n'as pas la permission de lire le journal d'activité",
        Some(AuditAction::AgentUpdate) => "Seul un administrateur peut mettre à jour l'agent",
        Some(AuditAction::ServiceEnvReveal) => "Réservé aux administrateurs.",
        Some(AuditAction::AttackModeEnable | AuditAction::AttackModeDisable) => {
            "Tu n'as pas la permission d'activer le mode attaque. C'est réservé aux administrateurs."
        }
        _ => "Tu n'as pas la permission pour accéder à la gestion des comptes",
    }
}

/// Le refus faute du droit « gérer les services » (BR-GRANT-004) : texte de la spec, jamais le mot
/// « administrateur », et le droit manquant en détail pour le client. Même réponse que la route
/// existe ou non, que le service existe ou non : le droit est jugé AVANT que la clé du chemin soit lue.
fn missing_services_right() -> ApiError {
    ApiError(ErrorBody::missing_right(
        RIGHT_SERVICES,
        "Tu n'as pas le droit de gérer les services de ce serveur.",
    ))
}

/// Le refus d'un niveau d'accès : la réponse, et la raison que le journal retient.
fn refusal(access: Access, audit: Option<AuditAction>) -> (ApiError, Reason) {
    match access {
        Access::Services => (missing_services_right(), Reason::InsufficientRights),
        _ => (
            ApiError::new(ErrorCode::ForbiddenRole, forbidden_message(audit)),
            Reason::ReadOnly,
        ),
    }
}

/// Ce que le journal retient d'une réponse d'erreur : un refus faute de droits, ou un échec.
/// `None` pour ce qui n'est pas une action ratée : pas d'appelant reconnu, connexion (qui se
/// consigne elle-même), requête qui ne s'est pas exécutée (clé d'opération rejouée ou déjà en
/// cours), version incompatible, route ou méthode inconnue. Exhaustif : un nouveau code oblige à
/// choisir.
fn failure_of(mark: ErrorMark) -> Option<Outcome> {
    match mark.code {
        // Un refus qui nomme le droit manquant est un refus de droits, pas de lecture seule.
        ErrorCode::ForbiddenRole if mark.missing_right => {
            Some(Outcome::Denied(Reason::InsufficientRights))
        }
        ErrorCode::ForbiddenRole => Some(Outcome::Denied(Reason::ReadOnly)),
        ErrorCode::ValidationError | ErrorCode::WeakPassword | ErrorCode::PayloadTooLarge => {
            Some(Outcome::Failed(Reason::Validation))
        }
        ErrorCode::UsernameTaken => Some(Outcome::Failed(Reason::UsernameTaken)),
        ErrorCode::WrongPassword => Some(Outcome::Failed(Reason::WrongPassword)),
        ErrorCode::LastAdmin => Some(Outcome::Failed(Reason::LastAdmin)),
        ErrorCode::Conflict => Some(Outcome::Failed(Reason::Conflict)),
        // Activation ou désactivation du mode attaque sans clé prouvée : un refus, pas un échec.
        ErrorCode::PostNotRecognized => Some(Outcome::Denied(Reason::NotRecognized)),
        ErrorCode::NotFound => Some(Outcome::Failed(Reason::NotFound)),
        ErrorCode::Busy => Some(Outcome::Failed(Reason::Busy)),
        // `Unknown` n'existe qu'à la lecture : l'agent ne l'émet jamais.
        ErrorCode::InternalError | ErrorCode::Unknown => Some(Outcome::Failed(Reason::Internal)),
        ErrorCode::ManagedInstall => Some(Outcome::Failed(Reason::ManagedInstall)),
        ErrorCode::BadSignature => Some(Outcome::Failed(Reason::BadSignature)),
        ErrorCode::Unauthenticated
        | ErrorCode::InvalidCredentials
        | ErrorCode::SessionExpired
        | ErrorCode::SessionRevoked
        | ErrorCode::OperationInProgress
        | ErrorCode::IdempotencyKeyReused
        | ErrorCode::IncompatibleVersion
        | ErrorCode::TooManyAttempts
        | ErrorCode::MethodNotAllowed => None,
        // La console (HRT-268, BR-CONSOLE-009) : un refus de forme, d'état, de classe ou de débit n'est pas inscrit (un
        // refus de route ordinaire) ; le verbe refusé et la console injoignable sont écrits PAR le cas d'usage, avec
        // le résumé de la commande, jamais deux fois.
        ErrorCode::ConsoleNotAvailable
        | ErrorCode::ConsoleCommandInvalid
        | ErrorCode::ConsoleCommandRefused
        | ErrorCode::ConsoleClassMismatch
        | ErrorCode::ConsoleRateLimited
        | ErrorCode::ConsoleUnreachable
        | ErrorCode::ServiceNotRunning
        | ErrorCode::ServiceStarting => None,
        // Codes du lot « déploiements, lots suivants » (HRT-83) : aucune route ne les rend encore, mais chacun
        // est CLASSÉ ici (un journal d'activité retient un refus ou un échec d'un geste de service). Raison
        // existante la plus proche ; la route qui les rendra peut en préciser une plus fine.
        // Conflit d'état ou d'écriture : la demande n'a plus lieu d'être telle quelle.
        ErrorCode::SpecConflict // la description a changé depuis sa lecture
        | ErrorCode::NameBeingDeleted // nom réservé par une suppression en cours
        | ErrorCode::LimitRefusedLive // limite refusée à chaud par le moteur
        | ErrorCode::LimitsChanged // limites modifiées depuis la lecture
        | ErrorCode::OvercommitChanged // sur-allocation modifiée depuis la lecture
        | ErrorCode::ResourceNotLimitable // ressource sans limite possible sur ce moteur
        | ErrorCode::FileConflict // fichier modifié depuis sa lecture
        | ErrorCode::FileNotEditable // fichier non éditable (binaire, trop gros)
        | ErrorCode::Hardlinked // plusieurs liens durs : pas modifié sur place
        | ErrorCode::WriteDenied // écriture refusée (droits système, montage en lecture seule, confinement)
        | ErrorCode::BackupCorrupt // sauvegarde corrompue : restauration impossible
        | ErrorCode::BackupInUse // sauvegarde en cours d'usage
        | ErrorCode::RestorePlanChanged // plan de restauration changé depuis son aperçu
        | ErrorCode::WorldGone // monde disparu depuis la lecture
        | ErrorCode::TooLateToCancel // point de non-retour passé
        | ErrorCode::TransferExpired // transfert expiré : à refaire
        // Codes des tranches L1 à L3 (HRT-144), déclarés d'un coup : chacun est classé ici, la route qui le
        // rendra peut préciser une raison plus fine.
        | ErrorCode::NameTaken // nom pris
        | ErrorCode::DeployLimit // trop de déploiements à la fois
        | ErrorCode::DecisionNotOffered // choix absent de ceux que l'opération offre
        | ErrorCode::SettingsConflict // réglages changés depuis leur lecture
        | ErrorCode::ServiceDrift // le service diffère de sa description (HRT-305)
        | ErrorCode::SettingsFileChanged // fichier de réglages réécrit depuis sa lecture
        | ErrorCode::RecreateNotAvailable => Some(Outcome::Failed(Reason::Conflict)), // recréer n'est pas encore possible
        // Données refusées par une règle de validation.
        ErrorCode::PlanSettingRefused // réglage de fiche hors plan
        | ErrorCode::PathRefused // chemin hors règle
        | ErrorCode::FolderRefused // dossier refusé
        | ErrorCode::LimitsRequired // limites obligatoires absentes
        | ErrorCode::SettingsFileUnreadable // fichier de réglages que le format ne sait pas découper
        | ErrorCode::PackRefused // pack déposé refusé (HRT-124)
        | ErrorCode::ModsFolderBlocked // dossier des mods qui est un lien (HRT-256)
        | ErrorCode::ModsBatchInvalid // lot de mods vide, trop gros ou répété (HRT-257)
        | ErrorCode::ModsNotApplicable // moteur sans mods (HRT-257)
        | ErrorCode::ModRefused // dépôt refusé au rejugement (HRT-258)
        | ErrorCode::ModFileMissing // fichier absent du dossier visé (HRT-258)
        | ErrorCode::ModInModrinthPack // mod du pack Modrinth (HRT-258)
        | ErrorCode::ModAlreadyActive // identifiant déjà actif (HRT-258)
        | ErrorCode::ModNameTaken // nom d'arrivée pris (HRT-258)
        | ErrorCode::SettingRefused => Some(Outcome::Failed(Reason::Validation)), // valeur de réglage refusée
        // Ressource inexistante.
        ErrorCode::ServiceNotFound // service inconnu
        | ErrorCode::NotAGameService // service qui n'est pas un serveur de jeu créé depuis une fiche
        | ErrorCode::OperationNotFound // opération inconnue, ou sur un service que le compte ne voit pas
        | ErrorCode::PackUnknown // pack déposé inconnu (HRT-124)
        | ErrorCode::DepositUnknown // dépôt de mod inconnu (HRT-257)
        | ErrorCode::IllustrationAbsent // fiche listée sans illustration (HRT-238, lecture ouverte, jamais consignée)
        | ErrorCode::BackupNotFound => Some(Outcome::Failed(Reason::NotFound)), // sauvegarde inconnue
        // Installer depuis une fiche (HRT-101, BR-FICHE-032) : une cause typée par refus.
        ErrorCode::HostTooSmall => Some(Outcome::Failed(Reason::HostTooSmall)), // machine trop petite
        ErrorCode::NoSpace => Some(Outcome::Failed(Reason::NotEnoughSpace)), // espace insuffisant
        ErrorCode::FicheUnknown => Some(Outcome::Failed(Reason::FicheUnknown)), // fiche non proposée
        ErrorCode::FicheChanged => Some(Outcome::Failed(Reason::FicheChanged)), // fiche changée depuis l'affichage
        ErrorCode::AgreementRequired => Some(Outcome::Failed(Reason::AgreementRequired)), // contrat non accepté
        // Supprimer un service créé hors de Hearth, même adopté : jamais (HRT-85, BR-DEL-002), cause « service adopté ».
        ErrorCode::ServiceAdopted => Some(Outcome::Failed(Reason::ServiceAdopted)),
        // Démarrer, arrêter, redémarrer (HRT-64, BR-LIFE-018) : une cause typée par refus, dans la liste fermée.
        ErrorCode::ServiceBusy => Some(Outcome::Failed(Reason::ActionInProgress)), // une opération tient déjà le service
        ErrorCode::ServiceAlreadyInState => Some(Outcome::Failed(Reason::AlreadyInState)), // déjà dans l'état demandé
        ErrorCode::ServiceNotDrivable => Some(Outcome::Failed(Reason::NotDrivable)), // en pause, en arrêt, état non reconnu
        ErrorCode::PortInUse => Some(Outcome::Failed(Reason::PortInUse)), // port tenu
        // Le moteur de conteneurs ne répond pas : réessayer plus tard.
        ErrorCode::EngineUnavailable => Some(Outcome::Failed(Reason::EngineUnavailable)),
        // Place occupée : réessayer plus tard.
        ErrorCode::HeavyIoBusy // une opération lourde tient déjà la place
        | ErrorCode::TransferLimit => Some(Outcome::Failed(Reason::Busy)), // trop de transferts à la fois
    }
}

/// Lit le jeton de `Authorization: Bearer <jeton>`.
fn bearer(parts: &Parts) -> Option<&str> {
    bearer_of(&parts.headers)
}

/// Le jeton d'un en-tête `Authorization: Bearer`, lu une seule fois pour tous les appelants.
fn bearer_of(headers: &axum::http::HeaderMap) -> Option<&str> {
    let value = headers.get(AUTHORIZATION)?.to_str().ok()?;
    let (scheme, token) = value.split_once(' ')?;
    scheme
        .eq_ignore_ascii_case("bearer")
        .then_some(token.trim())
        .filter(|token| !token.is_empty())
}

/// Le jeton de `Authorization: Bearer` d'une requête, pour les routes qui lient une preuve de clé au
/// jeton de l'appelant (retrait d'un poste).
pub(super) fn bearer_token(headers: &axum::http::HeaderMap) -> Option<String> {
    bearer_of(headers).map(str::to_owned)
}

/// Reconnaît l'appelant : une session valable, sinon l'erreur du protocole.
async fn authenticate(state: &AppState, parts: &Parts) -> Result<CurrentSession, ApiError> {
    let token = bearer(parts).ok_or_else(|| {
        ApiError::new(
            ErrorCode::Unauthenticated,
            "Jeton de session absent ou illisible",
        )
    })?;
    // L'adresse de la connexion TCP : l'usage d'une session depuis une adresse déjà retenue la
    // rafraîchit (HRT-22). Jamais lue d'un en-tête de mandataire.
    let addr = match origin_of(parts).addr() {
        Some(addr) if !addr.is_empty() => Some(addr.to_owned()),
        _ => None,
    };
    Ok(match addr {
        Some(addr) => state.sessions.authenticate_at(token, &addr).await?,
        None => state.sessions.authenticate(token).await?,
    })
}

/// Un niveau d'accès autorise-t-il ce compte ? L'UNIQUE point où le rôle et le droit sont jugés :
/// aucun handler ne les relit (BR-GRANT-004). Les deux axes sont indépendants (BR-GRANT-001) : le rôle
/// administrateur n'ouvre aucun acte de service, le droit n'ouvre aucune route d'administration.
fn allows(access: Access, session: &CurrentSession) -> bool {
    match access {
        // `FirstMessage` n'a pas de couche d'accès : le flux s'authentifie lui-même.
        Access::Public | Access::FirstMessage | Access::Authenticated => true,
        Access::Admin => session.account.role.can_manage_accounts(),
        Access::Services => session.account.services_right.can_manage_services(),
    }
}

/// D'où vient la requête : l'adresse de la connexion TCP (jamais un en-tête de mandataire) et le
/// nom du poste annoncé par le client.
pub(super) fn origin_of(parts: &Parts) -> Origin {
    let addr = parts
        .extensions
        .get::<ConnectInfo<SocketAddr>>()
        .map(|ConnectInfo(addr)| addr.ip().to_canonical().to_string())
        .unwrap_or_default();
    let name = parts
        .headers
        .get(headers::CLIENT)
        .and_then(|value| value.to_str().ok());
    Origin::client(name, &addr)
}

/// La route d'activation et de désactivation du mode attaque : une seule route, deux gestes, deux
/// actions du journal.
const ATTACK_MODE_ROUTE: &str = "/security/attack-mode";

/// Pour la route du mode attaque, l'action du journal est celle du geste demandé (`active` du corps :
/// `attack_mode.enable` ou `attack_mode.disable`), pour que ses refus et ses échecs soient consignés sous
/// le bon code. Corps illisible, absent ou sans `active` : le geste par défaut, l'activation. Le corps
/// est relu tel quel par le handler.
async fn with_gesture(mut guard: GuardState, body: Body) -> (GuardState, Body) {
    if guard.route != ATTACK_MODE_ROUTE {
        return (guard, body);
    }
    let bytes = axum::body::to_bytes(body, 1 << 20)
        .await
        .unwrap_or_default();
    let active = serde_json::from_slice::<serde_json::Value>(&bytes)
        .ok()
        .and_then(|value| value.get("active")?.as_bool())
        .unwrap_or(true);
    guard.audit = Some(if active {
        AuditAction::AttackModeEnable
    } else {
        AuditAction::AttackModeDisable
    });
    (guard, Body::from(bytes))
}

/// La couche d'accès d'une route non publique.
pub async fn guard(State(guard): State<GuardState>, request: Request, next: Next) -> Response {
    let (mut parts, body) = request.into_parts();
    let session = match authenticate(&guard.app, &parts).await {
        Ok(session) => session,
        Err(error) => return error.into_response(),
    };
    let actor = Actor::new(Some(session.account.username.clone()), origin_of(&parts));
    if !allows(guard.access, &session) {
        // Le nom du compte visé n'est lu que pour un refus à écrire.
        let target = guard.target_of(&parts).await;
        // BR-AUDIT-003, BR-AUDIT-021 : toute action refusée faute de droits est consignée,
        // consultation du journal comprise.
        let (error, reason) = refusal(guard.access, guard.audit);
        guard.journal(&actor, target, Outcome::Denied(reason)).await;
        return error.into_response();
    }
    // Le corps n'est lu qu'ici, une fois la session reconnue ET le rôle admis : une requête sans jeton,
    // ou sans le rôle, ne fait lire aucun corps. Un refus `401` n'a donc pas de geste (il n'est pas
    // journalisé), un refus `403` non plus (consigné sous `attack_mode.enable`, le geste par défaut).
    let (guard, body) = with_gesture(guard, body).await;
    // Pour une requête qui modifie seulement : l'action peut supprimer le compte visé, il faut le
    // nommer avant. Une lecture réussie n'écrit rien : rien à résoudre.
    let target = if guard.modifies {
        guard.target_of(&parts).await
    } else {
        Target::Route(guard.route)
    };
    parts.extensions.insert(Requester(actor.clone()));
    parts.extensions.insert(Caller(session.clone()));
    let request = Request::from_parts(parts, body);
    let response = if guard.tracked {
        operations::track(&guard.app, session, request, next).await
    } else {
        next.run(request).await
    };
    // Un échec de la requête (jamais le succès : le cas d'usage l'a écrit dans sa transaction).
    // Une réponse rejouée depuis la clé d'opération ne s'est pas exécutée : rien à consigner.
    let replayed = response
        .headers()
        .contains_key(headers::IDEMPOTENT_REPLAYED);
    if !replayed {
        // Un refus que la couche de confirmation a consigné avec sa propre raison passe avant la règle
        // par code d'erreur.
        let outcome = match response.extensions().get::<OutcomeMark>().copied() {
            Some(OutcomeMark(outcome)) => Some(outcome),
            None => response
                .extensions()
                .get::<ErrorMark>()
                .copied()
                .and_then(failure_of),
        };
        if let Some(outcome) = outcome {
            // Une route peut viser autre chose que son motif (la fiche d'une installation refusée).
            let target = match response.extensions().get::<TargetMark>() {
                Some(TargetMark(marked)) => marked.clone(),
                None => target,
            };
            guard.journal(&actor, target, outcome).await;
        }
    }
    response
}

/// Le compte et la session de l'appelant, posés par la couche d'accès. Un handler de route
/// publique n'en a pas ; l'utiliser sans couche d'accès est une erreur de câblage (`500`).
#[derive(Clone)]
pub struct Caller(pub CurrentSession);

impl<S: Send + Sync> FromRequestParts<S> for Caller {
    type Rejection = ApiError;

    async fn from_request_parts(parts: &mut Parts, _state: &S) -> Result<Self, Self::Rejection> {
        parts
            .extensions
            .get::<Caller>()
            .cloned()
            .ok_or_else(|| ApiError::internal(&"route sans couche d'accès"))
    }
}

/// Qui fait la requête, pour le journal d'activité : le compte de l'appelant et l'origine de la
/// demande. Posé par la couche d'accès, comme `Caller`.
#[derive(Clone)]
pub struct Requester(pub Actor);

impl<S: Send + Sync> FromRequestParts<S> for Requester {
    type Rejection = ApiError;

    async fn from_request_parts(parts: &mut Parts, _state: &S) -> Result<Self, Self::Rejection> {
        parts
            .extensions
            .get::<Requester>()
            .cloned()
            .ok_or_else(|| ApiError::internal(&"route sans couche d'accès"))
    }
}

#[cfg(test)]
mod tests {
    use axum::http::Request;

    use super::*;
    use crate::application::accounts::AccountView;
    use crate::domain::accounts::{AccountId, Role, ServicesRight, Username};
    use crate::domain::sessions::SessionId;
    use time::OffsetDateTime;

    fn parts(authorization: Option<&str>) -> Parts {
        let mut builder = Request::builder().uri("/x");
        if let Some(value) = authorization {
            builder = builder.header(AUTHORIZATION, value);
        }
        builder.body(()).unwrap().into_parts().0
    }

    fn session(role: Role) -> CurrentSession {
        session_with(role, ServicesRight::None)
    }

    fn session_with(role: Role, services_right: ServicesRight) -> CurrentSession {
        CurrentSession {
            account: AccountView {
                id: AccountId::new("A"),
                username: Username::parse("marie").unwrap(),
                role,
                services_right,
                created_at: OffsetDateTime::UNIX_EPOCH,
                password_changed_at: OffsetDateTime::UNIX_EPOCH,
                last_login_at: None,
            },
            session_id: SessionId::new("S"),
            expires_at: OffsetDateTime::UNIX_EPOCH,
        }
    }

    #[test]
    fn the_token_is_read_from_the_bearer_scheme_only() {
        assert_eq!(bearer(&parts(Some("Bearer abc"))), Some("abc"));
        assert_eq!(bearer(&parts(Some("bearer abc"))), Some("abc"));
        assert_eq!(bearer(&parts(Some("Basic abc"))), None);
        assert_eq!(bearer(&parts(Some("abc"))), None);
        assert_eq!(bearer(&parts(Some("Bearer "))), None);
        assert_eq!(bearer(&parts(None)), None);
    }

    #[test]
    fn only_an_administrator_passes_the_admin_level() {
        assert!(allows(Access::Admin, &session(Role::Admin)));
        assert!(!allows(Access::Admin, &session(Role::ReadOnly)));
        for access in [Access::Public, Access::FirstMessage, Access::Authenticated] {
            assert!(allows(access, &session(Role::ReadOnly)));
        }
    }

    #[test]
    fn only_the_right_passes_the_services_level_whatever_the_role() {
        // BR-GRANT-001 : deux axes, quatre combinaisons.
        for role in [Role::Admin, Role::ReadOnly] {
            assert!(!allows(
                Access::Services,
                &session_with(role, ServicesRight::None)
            ));
            assert!(allows(
                Access::Services,
                &session_with(role, ServicesRight::Manage)
            ));
        }
        // Le droit n'ouvre aucune route d'administration, le rôle aucun acte de service.
        assert!(!allows(
            Access::Admin,
            &session_with(Role::ReadOnly, ServicesRight::Manage)
        ));
        assert!(allows(
            Access::Admin,
            &session_with(Role::Admin, ServicesRight::None)
        ));
    }

    #[test]
    fn the_services_refusal_names_the_missing_right_and_never_an_administrator() {
        let (error, reason) = refusal(Access::Services, Some(AuditAction::ServiceEnvReveal));
        assert_eq!(reason, Reason::InsufficientRights);
        assert_eq!(error.0.error.code, ErrorCode::ForbiddenRole);
        assert_eq!(
            error.0.error.message,
            "Tu n'as pas le droit de gérer les services de ce serveur."
        );
        assert_eq!(
            error.0.error.details,
            serde_json::json!({ "missing": "services" })
        );
        assert!(
            !error
                .0
                .error
                .message
                .to_lowercase()
                .contains("administrateur")
        );
        // Un refus de rôle garde sa raison et son texte.
        let (error, reason) = refusal(Access::Admin, Some(AuditAction::AuditRead));
        assert_eq!(reason, Reason::ReadOnly);
        assert_eq!(error.0.error.details, serde_json::json!({}));
    }

    #[test]
    fn the_account_id_is_read_from_the_route_pattern_with_or_without_the_prefix() {
        for path in ["/accounts/01ABC", "/api/v1/accounts/01ABC"] {
            assert_eq!(
                path_param("/accounts/{id}", path, "id").as_deref(),
                Some("01ABC")
            );
        }
        assert_eq!(
            path_param(
                "/accounts/{id}/password",
                "/api/v1/accounts/01ABC/password",
                "id"
            )
            .as_deref(),
            Some("01ABC")
        );
        assert_eq!(path_param("/accounts", "/api/v1/accounts", "id"), None);
        assert_eq!(path_param("/accounts/{id}", "/x", "id"), None);
    }

    #[test]
    fn a_refusal_speaks_of_what_the_route_protects() {
        assert!(forbidden_message(Some(AuditAction::AuditRead)).contains("journal"));
        assert!(forbidden_message(Some(AuditAction::AccountCreate)).contains("comptes"));
        assert!(forbidden_message(None).contains("comptes"));
    }

    #[test]
    fn an_error_is_journaled_as_a_denial_or_a_failure_and_never_as_noise() {
        use ErrorCode::*;
        let outcome = |code| {
            failure_of(ErrorMark {
                code,
                missing_right: false,
            })
            .map(|outcome| outcome.kind().code())
        };
        assert_eq!(outcome(ForbiddenRole), Some("denied"));
        // Un refus qui nomme le droit manquant : refusé pour « droits insuffisants », pas « lecture seule ».
        let missing = failure_of(ErrorMark {
            code: ForbiddenRole,
            missing_right: true,
        });
        assert_eq!(missing, Some(Outcome::Denied(Reason::InsufficientRights)));
        for code in [
            ValidationError,
            WeakPassword,
            PayloadTooLarge,
            UsernameTaken,
            WrongPassword,
            LastAdmin,
            Conflict,
            NotFound,
            Busy,
            InternalError,
        ] {
            assert_eq!(outcome(code), Some("failed"), "{code:?}");
        }
        // Pas une action ratée : pas d'appelant, connexion, requête non exécutée, routage.
        for code in [
            Unauthenticated,
            InvalidCredentials,
            SessionExpired,
            SessionRevoked,
            OperationInProgress,
            IdempotencyKeyReused,
            IncompatibleVersion,
            TooManyAttempts,
            MethodNotAllowed,
        ] {
            assert_eq!(outcome(code), None, "{code:?}");
        }
    }

    #[tokio::test]
    async fn a_handler_without_the_access_layer_is_a_wiring_error() {
        let mut parts = parts(None);
        let result = <Caller as FromRequestParts<()>>::from_request_parts(&mut parts, &()).await;
        assert!(result.is_err());
    }
}
