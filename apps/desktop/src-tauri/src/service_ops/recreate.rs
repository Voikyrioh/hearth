//! « Recréer le service », côté coquille (HRT-306, `BR-EDIT-040`, `BR-EDIT-041`, `BR-EDIT-045`) : la lecture de
//! l'écart qui bâtit le dialogue, puis la modification VIDE qui recrée le conteneur depuis la description (acte
//! `ServiceUpdate`, jamais couvert par l'élévation, jamais rejoué). La requête est construite par la liaison
//! (`LinkManager::recreate_service`) avec `base_rev` et `seen_drift` **tels que le dialogue les a montrés** : jamais
//! relus ici. Les refus se lisent par leur CODE : aucune valeur reçue n'est répétée, aucune variable ni commande ne
//! traverse la coquille (la lecture ne garde que la révision et l'écart). Sans Tauri.

use hearth_link::domain::secret::Secret;
use hearth_link::domain::server::ServerId;
use hearth_link::{ActionOutcome, LinkError, LinkManager};
use hearth_proto::api::service_update::UpdateAccepted;
use hearth_proto::error::{ErrorBody, ErrorCode};
use serde_json::Value;

use super::recreate_dto::{
    DriftDetailDto, DriftKindDto, DriftReadOutcome, RecreateOutcome, RecreateRefusal,
};
use crate::link_dto::LinkFailure;
use crate::reauth::wire::{Confirmation, confirmation_of};

/// L'écart frais d'un service (`GET /services/{key}/spec`) : sa révision, sa forme et son détail. Jamais le reste de
/// la description. Un service inconnu, adopté ou un moteur pas prêt est un refus lu par son code.
pub async fn read(
    manager: &LinkManager,
    id: &ServerId,
    key: &str,
) -> Result<DriftReadOutcome, LinkFailure> {
    match manager.read_service_spec(id, key).await {
        Ok(view) => Ok(DriftReadOutcome::Read {
            rev: view.rev,
            drift: view.drift.into(),
            drift_detail: view.drift_detail.as_ref().map(DriftDetailDto::from),
        }),
        Err(LinkError::Rejected(Some(code))) => match code {
            ErrorCode::EngineUnavailable => Ok(DriftReadOutcome::EngineUnavailable),
            ErrorCode::ServiceNotFound | ErrorCode::ServiceAdopted | ErrorCode::NotFound => {
                Ok(DriftReadOutcome::Gone)
            }
            other => Err(LinkError::Rejected(Some(other)).into()),
        },
        Err(other) => Err(other.into()),
    }
}

/// Recrée le service `key` d'après `base_rev` et l'écart `seen` que le dialogue a montrés. `admin_password` : le mot de
/// passe de confirmation, exigé à chaque fois (jamais couvert par l'élévation ; l'agent est l'arbitre).
pub async fn recreate(
    manager: &LinkManager,
    id: &ServerId,
    key: &str,
    base_rev: u32,
    seen: DriftKindDto,
    admin_password: Option<&Secret>,
) -> Result<RecreateOutcome, LinkFailure> {
    // Un écart qui n'en est pas un ne se déclare pas : rien ne part.
    let Some(seen) = seen.declared() else {
        return Ok(RecreateOutcome::Refused {
            refusal: RecreateRefusal::Other,
        });
    };
    match manager
        .recreate_service(id, key, base_rev, seen, admin_password)
        .await?
    {
        ActionOutcome::Completed { status, body, .. } => interpret(status, &body),
        ActionOutcome::ResultUnknown { id } => Ok(RecreateOutcome::Unknown {
            op_id: id.as_str().to_owned(),
        }),
    }
}

fn refused(refusal: RecreateRefusal) -> Result<RecreateOutcome, LinkFailure> {
    Ok(RecreateOutcome::Refused { refusal })
}

/// Un nom de compte tel que l'agent l'écrit : court et imprimable, sinon rien.
fn actor_of(details: &Value) -> Option<String> {
    let text = details.get("by").and_then(Value::as_str)?;
    (!text.is_empty() && text.chars().count() <= 64 && !text.chars().any(char::is_control))
        .then(|| text.to_owned())
}

/// La réponse de l'agent à `PUT /services/{key}/spec` : `202` avec l'opération, `200 { applied: false }` quand l'écart
/// a disparu, ou un refus typé par son code. Un `SPEC_CONFLICT` avec `outside` est un écart qui a changé, jamais un
/// conflit de réglages.
pub fn interpret(status: u16, body: &Value) -> Result<RecreateOutcome, LinkFailure> {
    if (200..300).contains(&status) {
        let accepted: UpdateAccepted =
            serde_json::from_value(body.clone()).map_err(|_| LinkFailure::NotAgent)?;
        return Ok(match (accepted.applied, accepted.operation_id) {
            (true, Some(operation_id)) => RecreateOutcome::Started {
                op_id: operation_id,
            },
            _ => RecreateOutcome::NothingToDo,
        });
    }
    let Ok(parsed) = serde_json::from_value::<ErrorBody>(body.clone()) else {
        return match status {
            403 => Err(LinkFailure::Forbidden),
            _ => refused(RecreateRefusal::Other),
        };
    };
    if let Some(confirmation) = confirmation_of(&parsed)? {
        return refused(match confirmation {
            Confirmation::WrongPassword => RecreateRefusal::WrongPassword,
            Confirmation::PasswordRequired => RecreateRefusal::PasswordRequired,
            Confirmation::TooManyAttempts { retry_after_s } => {
                RecreateRefusal::TooManyAttempts { retry_after_s }
            }
            Confirmation::Busy => RecreateRefusal::Busy,
        });
    }
    let details = &parsed.error.details;
    match parsed.error.code.or_from_status(status) {
        ErrorCode::ForbiddenRole => Err(LinkFailure::forbidden(&parsed.error)),
        ErrorCode::SpecConflict => {
            let outside = details.get("outside").and_then(Value::as_bool) == Some(true);
            refused(if outside {
                RecreateRefusal::DriftChanged
            } else {
                RecreateRefusal::Conflict
            })
        }
        ErrorCode::ServiceBusy | ErrorCode::OperationInProgress => {
            refused(RecreateRefusal::ServiceBusy {
                by: actor_of(details),
            })
        }
        ErrorCode::ServiceNotDrivable => refused(RecreateRefusal::NotUpdatable),
        ErrorCode::ServiceAdopted | ErrorCode::ServiceNotFound => refused(RecreateRefusal::Gone),
        ErrorCode::EngineUnavailable => refused(RecreateRefusal::EngineUnavailable),
        _ => refused(RecreateRefusal::Other),
    }
}

#[cfg(test)]
mod tests {
    use serde_json::json;

    use super::*;

    fn error(code: &str, details: Value) -> Value {
        json!({ "error": { "code": code, "message": "SENTINEL-MESSAGE", "details": details } })
    }

    fn read(status: u16, body: Value) -> RecreateOutcome {
        interpret(status, &body).expect("lu")
    }

    fn refusal(refusal: RecreateRefusal) -> RecreateOutcome {
        RecreateOutcome::Refused { refusal }
    }

    #[test]
    fn an_accepted_recreation_gives_its_operation_and_an_unneeded_one_does_nothing() {
        assert_eq!(
            read(202, json!({ "applied": true, "operation_id": "01OP" })),
            RecreateOutcome::Started {
                op_id: "01OP".into()
            }
        );
        // L'écart a disparu entre-temps : « Rien à recréer » (BR-EDIT-045).
        assert_eq!(
            read(200, json!({ "applied": false })),
            RecreateOutcome::NothingToDo
        );
    }

    #[test]
    fn an_outside_conflict_is_a_changed_drift_and_never_a_settings_conflict() {
        assert_eq!(
            read(
                409,
                error(
                    "SPEC_CONFLICT",
                    json!({ "current_rev": 1, "outside": true })
                )
            ),
            refusal(RecreateRefusal::DriftChanged)
        );
        assert_eq!(
            read(
                409,
                error(
                    "SPEC_CONFLICT",
                    json!({ "current_rev": 2, "outside": false })
                )
            ),
            refusal(RecreateRefusal::Conflict)
        );
    }

    #[test]
    fn a_refusal_is_read_by_its_code_and_never_repeats_a_text() {
        assert_eq!(
            read(
                409,
                error("SERVICE_BUSY", json!({ "by": "marie", "kind": "backup" }))
            ),
            refusal(RecreateRefusal::ServiceBusy {
                by: Some("marie".into())
            })
        );
        assert_eq!(
            read(409, error("SERVICE_ADOPTED", json!({}))),
            refusal(RecreateRefusal::Gone)
        );
        assert_eq!(
            read(
                503,
                error("ENGINE_UNAVAILABLE", json!({ "engine": "stopped" }))
            ),
            refusal(RecreateRefusal::EngineUnavailable)
        );
        assert_eq!(
            read(
                409,
                error("SERVICE_NOT_DRIVABLE", json!({ "state": "stopping" }))
            ),
            refusal(RecreateRefusal::NotUpdatable)
        );
        assert_eq!(
            read(500, error("INTERNAL_ERROR", json!({}))),
            refusal(RecreateRefusal::Other)
        );
        let shown = format!("{:?}", read(409, error("SPEC_CONFLICT", json!({}))));
        assert!(!shown.contains("SENTINEL"), "{shown}");
    }
}
