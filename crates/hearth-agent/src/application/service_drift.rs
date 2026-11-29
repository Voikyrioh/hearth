//! L'écart de chaque service créé par Hearth avec sa description, tenu en mémoire pour la liste (HRT-304,
//! BR-EDIT-038, BR-EDIT-039, ADR-0044).
//!
//! **Une projection**, comme `busy` et `last_action` : jamais un état à part, et **aucun appel au moteur**.
//! La vue publiée du registre porte déjà l'inspection complète du conteneur (mémoire, processeur, ports,
//! montages, redémarrage, image) ; il ne manque que la description, lue en base (partie non secrète,
//! aucun secret ouvert). L'[`DriftWatcher`] recalcule l'écart d'un service quand son conteneur ou sa
//! description change, et ne republie la ligne que si le résultat a changé (pas de boucle).
//!
//! On n'invente jamais d'écart : une inspection illisible, un moteur non prêt, un service adopté ou sans
//! description donnent « aucun écart ».

use std::collections::{HashMap, HashSet};
use std::sync::{Arc, PoisonError, RwLock};
use std::time::Duration;

use hearth_proto::api::service_spec::{
    DriftDetail, DriftFieldView, DriftView, LimitPair as WirePair,
};
use tokio::sync::broadcast::error::RecvError;
use tokio::task::JoinHandle;

use super::ports::ServiceContainers;
use super::service_ops::ServiceOps;
use super::service_specs::ServiceSpecs;
use super::services::{ServiceView, ServicesRegistry};
use crate::domain::services::drift::{Drift, DriftField, DriftReport, LimitPair, describe};
use crate::domain::services::image::ImageName;
use crate::domain::services::key::{KeyKind, ServiceKey};
use crate::domain::services::spec::{SpecBody, SpecMountKind, SpecProtocol, SpecRestart};
use crate::domain::services::state::{
    MountInfo, MountType, Observation, PortBinding, PortProtocol, PortScope, RestartPolicy,
    RunState,
};
use crate::domain::services::update::observed_container;

/// Le filet : un recalcul complet, au cas où un événement aurait été perdu.
const CATCH_UP: Duration = Duration::from_secs(60);

/// La forme du fil d'un écart. Le domaine ne connaît pas les types du fil : la conversion est ici.
pub fn drift_view(drift: &Drift) -> DriftView {
    match drift {
        Drift::None => DriftView::None,
        Drift::ModifiedOutside(_) => DriftView::ModifiedOutside,
        Drift::ContainerMissing => DriftView::ContainerMissing,
    }
}

/// Un champ en écart, sous sa forme du fil.
pub fn field_view(field: DriftField) -> DriftFieldView {
    match field {
        DriftField::Memory => DriftFieldView::Memory,
        DriftField::Cpu => DriftFieldView::Cpu,
        DriftField::Ports => DriftFieldView::Ports,
        DriftField::Image => DriftFieldView::Image,
        DriftField::Mounts => DriftFieldView::Mounts,
        DriftField::Restart => DriftFieldView::Restart,
        DriftField::Labels => DriftFieldView::Identity,
    }
}

fn pair<T: Copy>(pair: LimitPair<T>) -> WirePair<T> {
    WirePair {
        observed: pair.observed,
        described: pair.described,
    }
}

/// Le détail du fil. `None` quand il n'y a rien à détailler (aucun écart, conteneur absent).
pub fn detail_of(report: &DriftReport) -> Option<DriftDetail> {
    match report.drift {
        Drift::ModifiedOutside(_) => Some(DriftDetail {
            fields: report
                .drift
                .ordered_fields()
                .into_iter()
                .map(field_view)
                .collect(),
            memory: report.memory.map(pair),
            cpu: report.cpu.map(pair),
        }),
        Drift::None | Drift::ContainerMissing => None,
    }
}

/// Un écart connu : le nom et le détail du fil.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct DriftEntry {
    pub drift: DriftView,
    pub detail: Option<DriftDetail>,
}

/// L'écart de chaque service, lu de façon synchrone à l'envoi d'une ligne. Une clé absente : aucun écart.
#[derive(Debug, Default)]
pub struct DriftIndex {
    entries: RwLock<HashMap<ServiceKey, DriftEntry>>,
}

impl DriftIndex {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn get(&self, key: &ServiceKey) -> Option<DriftEntry> {
        self.entries
            .read()
            .unwrap_or_else(PoisonError::into_inner)
            .get(key)
            .cloned()
    }

    /// Pose (ou retire, `None`) l'écart de `key`. Rend `true` si le résultat a changé.
    pub fn set(&self, key: &ServiceKey, entry: Option<DriftEntry>) -> bool {
        let mut entries = self.entries.write().unwrap_or_else(PoisonError::into_inner);
        match entry {
            Some(entry) => entries.insert(key.clone(), entry.clone()) != Some(entry),
            None => entries.remove(key).is_some(),
        }
    }

    /// Les clés qui ont un écart (tests, journal).
    pub fn keys(&self) -> Vec<ServiceKey> {
        self.entries
            .read()
            .unwrap_or_else(PoisonError::into_inner)
            .keys()
            .cloned()
            .collect()
    }
}

/// L'écart d'une vue publiée contre sa description : fonction pure. `spec` : révision courante et corps ;
/// `consigned` : l'identifiant du conteneur est un de ceux que l'agent a consignés.
pub fn entry_of(
    view: &ServiceView,
    spec: Option<&(u32, SpecBody)>,
    consigned: bool,
    managed_prefix: &str,
) -> Option<DriftEntry> {
    if view.key.kind() != KeyKind::Hearth || view.adoption.is_some() {
        return None;
    }
    let (rev, body) = spec?;
    let observation = &view.observation;
    // Une inspection qui a échoué (« non reconnu ») ou une ligne de déploiement n'a ni image ni identifiant :
    // jamais un écart inventé.
    if observation.id.is_empty()
        || (observation.run_state == RunState::Unknown && observation.image.reference.is_none())
    {
        return None;
    }
    let report: DriftReport = describe(
        *rev,
        body,
        Some(&observed_container(
            observation,
            *rev,
            consigned,
            managed_prefix,
        )),
    );
    let drift = drift_view(&report.drift);
    (drift != DriftView::None).then(|| DriftEntry {
        drift,
        detail: detail_of(&report),
    })
}

/// Le décor d'observation d'un service sans conteneur (HRT-312) : ce que la description dit (nom, image, ports,
/// montages, redémarrage, limites), identifiant VIDE. Ce n'est jamais un conteneur : le registre marque la vue
/// `absent` et aucun lecteur n'en tire un identifiant.
pub fn absent_observation(body: &SpecBody) -> Observation {
    let mut observation = Observation::unreadable("", &body.name);
    observation.run_state = RunState::Exited;
    observation.image = ImageName {
        reference: Some(body.image.repository.clone()),
        tag: Some(body.image.tag.clone()),
        short_id: String::new(),
    };
    observation.ports = body
        .ports
        .iter()
        .map(|port| PortBinding {
            host_port: port.host_port,
            container_port: port.container_port,
            protocol: match port.protocol {
                SpecProtocol::Tcp => PortProtocol::Tcp,
                SpecProtocol::Udp => PortProtocol::Udp,
                SpecProtocol::Sctp => PortProtocol::Sctp,
            },
            scope: PortScope::All,
        })
        .collect();
    observation.mounts = body
        .mounts
        .iter()
        .map(|mount| MountInfo {
            kind: MountType::Folder,
            source: match mount.kind {
                SpecMountKind::Managed | SpecMountKind::HostFolder => mount.source.clone(),
            },
            target: mount.target.clone(),
            read_only: mount.read_only,
        })
        .collect();
    observation.restart = match body.restart {
        SpecRestart::No => RestartPolicy::None,
        SpecRestart::Always => RestartPolicy::Always,
        SpecRestart::UnlessStopped => RestartPolicy::UnlessStopped,
        SpecRestart::OnFailure => RestartPolicy::OnFailure,
    };
    observation.memory_limit_bytes = body.memory_bytes;
    observation.cpu_millis = body.cpu_millis;
    observation
}

/// La tâche qui tient l'[`DriftIndex`] à jour.
pub struct DriftWatcher {
    registry: Arc<ServicesRegistry>,
    specs: Arc<ServiceSpecs>,
    containers: Arc<dyn ServiceContainers>,
    ops: Arc<ServiceOps>,
    index: Arc<DriftIndex>,
    services_root: String,
}

impl DriftWatcher {
    pub fn new(
        registry: Arc<ServicesRegistry>,
        specs: Arc<ServiceSpecs>,
        containers: Arc<dyn ServiceContainers>,
        ops: Arc<ServiceOps>,
        index: Arc<DriftIndex>,
        services_root: String,
    ) -> Self {
        Self {
            registry,
            specs,
            containers,
            ops,
            index,
            services_root,
        }
    }

    fn managed_prefix(&self, key: &ServiceKey) -> String {
        format!(
            "{}/{}/",
            self.services_root.trim_end_matches('/'),
            key.as_str()
        )
    }

    /// Recalcule l'écart d'un service ; republie sa ligne seulement si le résultat a changé.
    async fn refresh(&self, view: &ServiceView) {
        let key = &view.key;
        if key.kind() != KeyKind::Hearth {
            return;
        }
        // Une ligne « Conteneur absent » : l'écart est celui-là, sans champ à détailler (HRT-312).
        if view.absent {
            let entry = DriftEntry {
                drift: DriftView::ContainerMissing,
                detail: None,
            };
            if self.index.set(key, Some(entry)) {
                self.registry.republish(key);
            }
            return;
        }
        // Pendant une opération (déploiement, modification, suppression) le conteneur et la description
        // ne vont pas ensemble : on garde ce qui est connu ; la fin de l'opération republie.
        if self.ops.with_index(|ops| ops.busy(key).is_some()) {
            return;
        }
        let spec = match self.specs.current(key).await {
            Ok(spec) => spec,
            Err(error) => {
                tracing::warn!(service = %key.as_str(), %error, "écart d'un service : description illisible");
                return;
            }
        };
        let consigned = match self.containers.of(key).await {
            Ok(ids) => ids.contains(&view.observation.id),
            Err(error) => {
                tracing::warn!(service = %key.as_str(), %error, "écart d'un service : conteneurs consignés illisibles");
                return;
            }
        };
        let entry = entry_of(view, spec.as_ref(), consigned, &self.managed_prefix(key));
        if self.index.set(key, entry) {
            self.registry.republish(key);
        }
    }

    /// Recalcule tout ce qui est publié.
    async fn refresh_all(&self) {
        self.sync_phantoms().await;
        for view in self.registry.snapshot().services {
            self.refresh(&view).await;
        }
    }

    /// Les services qui ont une description et pas de conteneur (HRT-312) : un décor tiré de la description,
    /// confié au registre qui le publie « Conteneur absent ». Pas pendant une opération (le conteneur manque
    /// alors normalement : déploiement, modification, suppression), pas à la place d'un vrai conteneur.
    async fn sync_phantoms(&self) {
        let keys = match self.specs.keys().await {
            Ok(keys) => keys,
            Err(error) => {
                tracing::warn!(%error, "services sans conteneur : descriptions illisibles");
                return;
            }
        };
        let mut real: HashSet<ServiceKey> = HashSet::new();
        let mut shown: HashMap<ServiceKey, Observation> = HashMap::new();
        for view in self.registry.snapshot().services {
            if view.absent {
                shown.insert(view.key, view.observation);
            } else {
                real.insert(view.key);
            }
        }
        let mut absent = HashMap::new();
        for key in keys {
            if real.contains(&key) {
                continue;
            }
            // Pendant une opération (la recréation d'un conteneur absent, par exemple) la ligne déjà montrée
            // reste telle quelle : la retirer la ferait disparaître de la liste le temps de l'opération.
            if self.ops.with_index(|ops| ops.busy(&key).is_some()) {
                if let Some(observation) = shown.remove(&key) {
                    absent.insert(key, observation);
                }
                continue;
            }
            match self.specs.current(&key).await {
                Ok(Some((_, body))) => {
                    absent.insert(key, absent_observation(&body));
                }
                Ok(None) => {}
                Err(error) => {
                    tracing::warn!(service = %key.as_str(), %error, "service sans conteneur : description illisible");
                    return;
                }
            }
        }
        self.registry.sync_absent(absent);
    }

    /// Recalcule un service dont la description a changé, à partir de la vue publiée.
    async fn refresh_key(&self, key: &ServiceKey) {
        self.sync_phantoms().await;
        let snapshot = self.registry.snapshot();
        match snapshot.services.iter().find(|view| &view.key == key) {
            Some(view) => self.refresh(view).await,
            None => {
                self.index.set(key, None);
            }
        }
    }

    pub async fn run(self: Arc<Self>) {
        let (mut changes, _) = self.registry.subscribe();
        let mut specs = self.specs.subscribe();
        let mut ops = self.ops.subscribe();
        let mut tick = tokio::time::interval(CATCH_UP);
        self.refresh_all().await;
        loop {
            tokio::select! {
                change = changes.recv() => match change {
                    Ok(change) => {
                        // Les lignes sans conteneur ne changent qu'au retrait d'un service Hearth, au
                        // changement de moteur (la liste redevient fraîche) ou à une description
                        // (l'autre branche) : pas à chaque mise à jour d'une ligne.
                        let removed = change
                            .removed
                            .iter()
                            .any(|key| key.kind() == KeyKind::Hearth);
                        if removed || change.engine.is_some() {
                            self.sync_phantoms().await;
                        }
                        for view in &change.upserts {
                            self.refresh(view).await;
                        }
                        for key in &change.removed {
                            self.index.set(key, None);
                        }
                    }
                    Err(RecvError::Lagged(_)) => self.refresh_all().await,
                    Err(RecvError::Closed) => return,
                },
                key = specs.recv() => match key {
                    Ok(key) => self.refresh_key(&key).await,
                    Err(RecvError::Lagged(_)) => self.refresh_all().await,
                    Err(RecvError::Closed) => return,
                },
                // La fin d'une opération (réussie ou non) rend la main : la ligne et l'écart se recalculent
                // tout de suite, sans attendre le filet.
                op = ops.recv() => match op {
                    Ok(op) => {
                        if op.record.status.is_terminal() {
                            self.refresh_key(&op.record.service).await;
                        }
                    }
                    Err(RecvError::Lagged(_)) => self.refresh_all().await,
                    Err(RecvError::Closed) => return,
                },
                _ = tick.tick() => self.refresh_all().await,
            }
        }
    }

    pub fn spawn(self: Arc<Self>) -> JoinHandle<()> {
        tokio::spawn(self.run())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domain::services::image::image_name;
    use crate::domain::services::spec::{
        SpecImage, SpecMount, SpecMountKind, SpecPort, SpecProtocol, SpecRestart, SpecSettings,
    };
    use crate::domain::services::{Observation, RestartPolicy, derive_state};
    use hearth_proto::api::service_spec::{DriftFieldView, LimitPair};

    fn body() -> SpecBody {
        SpecBody {
            name: "Minecraft".into(),
            image: SpecImage {
                repository: "itzg/minecraft-server".into(),
                tag: "java21".into(),
                digest: None,
            },
            ports: vec![SpecPort {
                host_port: 25565,
                container_port: 25565,
                protocol: SpecProtocol::Tcp,
            }],
            mounts: vec![SpecMount {
                kind: SpecMountKind::Managed,
                source: "world".into(),
                target: "/data".into(),
                read_only: false,
            }],
            restart: SpecRestart::UnlessStopped,
            stop_grace_s: None,
            stdin_open: false,
            cpu_millis: None,
            memory_bytes: Some(12 << 30),
            settings: SpecSettings::default(),
            fiche: None,
        }
    }

    fn view(key: &str, memory: Option<u64>) -> ServiceView {
        let image = image_name("itzg/minecraft-server:java21", "sha256:abc");
        let observation = Observation {
            id: "ab".repeat(32),
            name: "Minecraft".into(),
            created_at: None,
            run_state: RunState::Running,
            exit_code: None,
            started_at: None,
            finished_at: None,
            image,
            ports: vec![crate::domain::services::PortBinding {
                host_port: 25565,
                container_port: 25565,
                protocol: crate::domain::services::PortProtocol::Tcp,
                scope: crate::domain::services::PortScope::All,
            }],
            ports_omitted: 0,
            host_network: false,
            mounts: vec![crate::domain::services::MountInfo {
                kind: crate::domain::services::MountType::Folder,
                source: format!("/var/lib/hearth/services/{key}/world"),
                target: "/data".into(),
                read_only: false,
            }],
            mounts_omitted: 0,
            restart: RestartPolicy::UnlessStopped,
            auto_remove: false,
            compose_project: None,
            env_names: Vec::new(),
            env_omitted: 0,
            command: None,
            stop_timeout_s: None,
            memory_limit_bytes: memory,
            cpu_millis: None,
            tty: false,
            log_driver: None,
            hearth_key: None,
        };
        let key = ServiceKey::parse(key).expect("clé");
        ServiceView {
            key,
            derived: derive_state(&observation, 0, false),
            observation,
            restarts_10m: 0,
            supervision: None,
            adoption: None,
            absent: false,
        }
    }

    const KEY: &str = "h_01J0000000000000000000000A";
    const PREFIX: &str = "/var/lib/hearth/services/h_01J0000000000000000000000A/";

    #[test]
    fn a_container_with_more_memory_than_described_is_modified_outside_with_both_values() {
        let spec = (3, body());
        let entry = entry_of(&view(KEY, Some(16 << 30)), Some(&spec), true, PREFIX).expect("écart");
        assert_eq!(entry.drift, DriftView::ModifiedOutside);
        let detail = entry.detail.expect("détail");
        assert_eq!(detail.fields, vec![DriftFieldView::Memory]);
        assert_eq!(
            detail.memory,
            Some(LimitPair {
                observed: Some(16 << 30),
                described: Some(12 << 30)
            })
        );
    }

    #[test]
    fn a_conform_container_has_no_entry() {
        let spec = (3, body());
        assert!(entry_of(&view(KEY, Some(12 << 30)), Some(&spec), true, PREFIX).is_none());
    }

    #[test]
    fn a_container_hearth_did_not_record_is_named_by_its_identity() {
        let spec = (3, body());
        let entry =
            entry_of(&view(KEY, Some(12 << 30)), Some(&spec), false, PREFIX).expect("écart");
        assert_eq!(
            entry.detail.expect("détail").fields,
            vec![DriftFieldView::Identity]
        );
    }

    #[test]
    fn no_description_a_foreign_key_or_an_unreadable_inspection_never_invent_a_drift() {
        let spec = (3, body());
        assert!(entry_of(&view(KEY, Some(1)), None, true, PREFIX).is_none());
        let foreign = view("c_0123456789abcdef", Some(1));
        assert!(entry_of(&foreign, Some(&spec), true, PREFIX).is_none());
        let mut unreadable = view(KEY, Some(1));
        unreadable.observation = Observation::unreadable(&"cd".repeat(32), "Minecraft");
        assert!(entry_of(&unreadable, Some(&spec), true, PREFIX).is_none());
    }

    #[test]
    fn the_index_tells_when_a_result_changed_so_the_watcher_republishes_only_then() {
        let index = DriftIndex::new();
        let key = ServiceKey::parse(KEY).expect("clé");
        let entry = DriftEntry {
            drift: DriftView::ModifiedOutside,
            detail: None,
        };
        assert!(index.set(&key, Some(entry.clone())));
        assert!(!index.set(&key, Some(entry.clone())), "identique : rien");
        assert_eq!(index.get(&key), Some(entry));
        assert!(index.set(&key, None));
        assert!(!index.set(&key, None));
        assert!(index.get(&key).is_none());
    }

    #[test]
    fn the_wire_detail_keeps_the_display_order_and_both_values() {
        let report = DriftReport {
            drift: Drift::ModifiedOutside(vec![
                DriftField::Labels,
                DriftField::Image,
                DriftField::Cpu,
                DriftField::Memory,
            ]),
            memory: Some(crate::domain::services::drift::LimitPair {
                observed: Some(16 << 30),
                described: Some(12 << 30),
            }),
            cpu: None,
        };
        let detail = detail_of(&report).expect("détail");
        assert_eq!(
            detail.fields,
            vec![
                DriftFieldView::Memory,
                DriftFieldView::Cpu,
                DriftFieldView::Image,
                DriftFieldView::Identity
            ]
        );
        assert_eq!(
            detail.memory,
            Some(LimitPair {
                observed: Some(16 << 30),
                described: Some(12 << 30)
            })
        );
        assert!(detail.cpu.is_none());
        assert_eq!(drift_view(&report.drift), DriftView::ModifiedOutside);
    }

    #[test]
    fn nothing_to_detail_without_a_drift_or_with_a_missing_container() {
        for drift in [Drift::None, Drift::ContainerMissing] {
            let report = DriftReport {
                drift: drift.clone(),
                memory: None,
                cpu: None,
            };
            assert!(detail_of(&report).is_none());
        }
        assert_eq!(drift_view(&Drift::None), DriftView::None);
        assert_eq!(
            drift_view(&Drift::ContainerMissing),
            DriftView::ContainerMissing
        );
    }
}
