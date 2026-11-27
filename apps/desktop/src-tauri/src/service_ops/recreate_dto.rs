//! Ce que la coquille échange avec l'interface pour « Recréer le service » (HRT-306, `BR-EDIT-038` à `BR-EDIT-045`).
//!
//! L'écart d'un service : son nom (`none`, `modified_outside`, `container_missing`), les champs qui diffèrent et,
//! pour la mémoire et le processeur seulement, la valeur observée et la valeur enregistrée. **Jamais** une variable,
//! une commande, un nom ni un secret : la lecture rend la révision et l'écart, rien d'autre de la description
//! (`BR-EDIT-006`). Chaque énumération porte `Unknown` : un écart plus récent que ce client se lit « inconnu »,
//! jamais comme un écart inventé. Les octets sont des `f64` (borne de `specta`, exacts jusqu'à 2^53).

use hearth_proto::api::service_spec::{DriftDetail, DriftFieldView, DriftView, LimitPair};
use serde::{Deserialize, Serialize};
use specta::Type;

/// La forme de l'écart.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Type)]
#[serde(rename_all = "snake_case")]
pub enum DriftKindDto {
    None,
    ModifiedOutside,
    ContainerMissing,
    Unknown,
}

impl From<DriftView> for DriftKindDto {
    fn from(drift: DriftView) -> Self {
        match drift {
            DriftView::None => Self::None,
            DriftView::ModifiedOutside => Self::ModifiedOutside,
            DriftView::ContainerMissing => Self::ContainerMissing,
            DriftView::Unknown => Self::Unknown,
        }
    }
}

impl DriftKindDto {
    /// L'écart que le client peut déclarer avoir vu : seulement les deux formes d'un vrai écart.
    pub fn declared(self) -> Option<DriftView> {
        match self {
            Self::ModifiedOutside => Some(DriftView::ModifiedOutside),
            Self::ContainerMissing => Some(DriftView::ContainerMissing),
            Self::None | Self::Unknown => None,
        }
    }
}

/// Un champ qui diffère, dans l'ordre de `BR-EDIT-039`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Type)]
#[serde(rename_all = "snake_case")]
pub enum DriftFieldDto {
    Memory,
    Cpu,
    Ports,
    Image,
    Mounts,
    Restart,
    Identity,
    Unknown,
}

impl From<DriftFieldView> for DriftFieldDto {
    fn from(field: DriftFieldView) -> Self {
        match field {
            DriftFieldView::Memory => Self::Memory,
            DriftFieldView::Cpu => Self::Cpu,
            DriftFieldView::Ports => Self::Ports,
            DriftFieldView::Image => Self::Image,
            DriftFieldView::Mounts => Self::Mounts,
            DriftFieldView::Restart => Self::Restart,
            DriftFieldView::Identity => Self::Identity,
            DriftFieldView::Unknown => Self::Unknown,
        }
    }
}

/// La valeur observée et la valeur enregistrée d'une limite (`None` : aucune limite de ce côté).
#[derive(Debug, Clone, Copy, PartialEq, Serialize, Type)]
pub struct LimitPairDto {
    pub observed: Option<f64>,
    pub described: Option<f64>,
}

impl LimitPairDto {
    fn memory(pair: &LimitPair<u64>) -> Self {
        Self {
            observed: pair.observed.map(|bytes| bytes as f64),
            described: pair.described.map(|bytes| bytes as f64),
        }
    }

    fn cpu(pair: &LimitPair<u32>) -> Self {
        Self {
            observed: pair.observed.map(f64::from),
            described: pair.described.map(f64::from),
        }
    }
}

/// Le détail d'un écart (`BR-EDIT-039`).
#[derive(Debug, Clone, PartialEq, Serialize, Type)]
pub struct DriftDetailDto {
    pub fields: Vec<DriftFieldDto>,
    pub memory: Option<LimitPairDto>,
    pub cpu: Option<LimitPairDto>,
}

impl From<&DriftDetail> for DriftDetailDto {
    fn from(detail: &DriftDetail) -> Self {
        Self {
            fields: detail.fields.iter().copied().map(Into::into).collect(),
            memory: detail.memory.as_ref().map(LimitPairDto::memory),
            cpu: detail.cpu.as_ref().map(LimitPairDto::cpu),
        }
    }
}

/// Ce que la lecture de l'écart rend (`service_drift_read`) : la révision et l'écart frais, rien d'autre.
#[derive(Debug, Clone, PartialEq, Serialize, Type)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum DriftReadOutcome {
    Read {
        rev: u32,
        drift: DriftKindDto,
        #[serde(rename = "driftDetail")]
        drift_detail: Option<DriftDetailDto>,
    },
    /// Le service est adopté ou n'existe plus.
    Gone,
    EngineUnavailable,
}

/// Pourquoi l'agent a refusé la recréation (rien n'a été modifié). Des CODES, jamais un texte.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Type)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum RecreateRefusal {
    WrongPassword,
    PasswordRequired,
    TooManyAttempts {
        retry_after_s: u32,
    },
    Busy,
    /// La description a changé depuis que le dialogue l'a lue : relire et réafficher.
    Conflict,
    /// L'écart n'est plus celui que le dialogue a montré : relire et réafficher.
    DriftChanged,
    /// Une autre action tient le service.
    ServiceBusy {
        by: Option<String>,
    },
    Gone,
    EngineUnavailable,
    /// L'état du service ne permet pas la recréation maintenant.
    NotUpdatable,
    Other,
}

/// Ce que l'envoi a donné.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Type)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum RecreateOutcome {
    /// Acceptée : l'opération court, son suivi dit l'issue.
    Started {
        #[serde(rename = "opId")]
        op_id: String,
    },
    /// L'écart a disparu entre-temps : rien n'est fait (`BR-EDIT-045`).
    NothingToDo,
    Refused {
        refusal: RecreateRefusal,
    },
    /// Le lien est tombé avant la réponse : jamais rejoué, l'interface relit l'état.
    Unknown {
        #[serde(rename = "opId")]
        op_id: String,
    },
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_a_real_drift_can_be_declared_as_seen() {
        assert_eq!(
            DriftKindDto::ModifiedOutside.declared(),
            Some(DriftView::ModifiedOutside)
        );
        assert_eq!(
            DriftKindDto::ContainerMissing.declared(),
            Some(DriftView::ContainerMissing)
        );
        assert!(DriftKindDto::None.declared().is_none());
        assert!(DriftKindDto::Unknown.declared().is_none());
    }

    #[test]
    fn a_detail_keeps_both_values_of_a_limit_and_a_missing_limit_stays_missing() {
        let detail = DriftDetail {
            fields: vec![DriftFieldView::Memory, DriftFieldView::Cpu],
            memory: Some(LimitPair {
                observed: Some(17_179_869_184),
                described: Some(12_884_901_888),
            }),
            cpu: Some(LimitPair {
                observed: None,
                described: Some(2000),
            }),
        };
        let dto = DriftDetailDto::from(&detail);
        assert_eq!(dto.fields, [DriftFieldDto::Memory, DriftFieldDto::Cpu]);
        assert_eq!(
            dto.memory.and_then(|pair| pair.observed),
            Some(17_179_869_184.0)
        );
        assert_eq!(dto.cpu.and_then(|pair| pair.observed), None);
        assert_eq!(dto.cpu.and_then(|pair| pair.described), Some(2000.0));
    }
}
