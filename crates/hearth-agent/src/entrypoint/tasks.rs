//! Tâches périodiques, supervisées : un passage qui échoue ou panique est journalisé, jamais
//! fatal, et le passage suivant a lieu à l'heure. Arrêtée avec la valeur qui la porte.

use std::future::Future;
use std::sync::Arc;
use std::time::Duration;

use tokio::sync::broadcast::error::RecvError;
use tokio::task::JoinHandle;
use tokio::time::{MissedTickBehavior, interval};

use crate::application::attack_mode::AttackModeService;
use crate::application::audit::AuditRecorder;
use crate::application::maintenance::MaintenanceService;
use crate::application::metrics::{MetricsError, MetricsService};
use crate::application::security::SecurityService;
use crate::application::service_ops::ServiceOps;
use crate::application::services::ServicesRegistry;
use crate::application::transfers::Transfers;

/// Période de la purge (sessions expirées, traces anciennes, opérations de plus de 24 h).
pub const PURGE_PERIOD: Duration = Duration::from_secs(60 * 60);

/// Période d'écriture des synthèses du journal (fenêtres de répétition finies).
pub const AUDIT_FLUSH_PERIOD: Duration = Duration::from_secs(15);
/// Période de la fin des épisodes d'alerte : un épisode fini est signalé dans la minute.
pub const ALERT_SWEEP_PERIOD: Duration = Duration::from_secs(30);
/// Période du mode attaque : la reprise après la fenêtre de redémarrage et la sortie automatique sont
/// constatées dans les 10 secondes, et un changement fait par la sous-commande est dit au flux.
pub const ATTACK_SWEEP_PERIOD: Duration = Duration::from_secs(10);
/// Période de l'échantillonnage : un échantillon par seconde (BR-DASH-002).
pub const SAMPLE_PERIOD: Duration = Duration::from_secs(1);

/// Tâche de fond ; abandonner la valeur l'arrête.
pub struct BackgroundTask(JoinHandle<()>);

impl Drop for BackgroundTask {
    fn drop(&mut self) {
        self.0.abort();
    }
}

/// Une tâche tokio qu'on abandonne s'arrête : abandonner sa poignée, elle, ne l'arrête pas. Cette
/// garde l'interrompt à son `Drop`, donc aussi quand la tâche qui l'attend est elle-même annulée.
struct AbortOnDrop(JoinHandle<()>);

impl Drop for AbortOnDrop {
    fn drop(&mut self) {
        self.0.abort();
    }
}

impl AbortOnDrop {
    async fn finished(&mut self) -> Result<(), tokio::task::JoinError> {
        (&mut self.0).await
    }
}

/// Exécute `job` toutes les `period` (le premier passage a lieu tout de suite). Chaque passage
/// tourne dans sa propre tâche : une panique est vue comme une erreur de ce passage, pas de la
/// supervision.
pub fn every<F, Fut>(name: &'static str, period: Duration, job: F) -> BackgroundTask
where
    F: Fn() -> Fut + Send + 'static,
    Fut: Future<Output = ()> + Send + 'static,
{
    BackgroundTask(tokio::spawn(async move {
        let mut ticker = interval(period);
        ticker.set_missed_tick_behavior(MissedTickBehavior::Delay);
        loop {
            ticker.tick().await;
            if let Err(error) = AbortOnDrop(tokio::spawn(job())).finished().await {
                tracing::error!(task = name, %error, "passage interrompu, reprise au prochain");
            }
        }
    }))
}

/// Période du balayage des opérations de service (HRT-83, ADR-0045) : décisions expirées (15 minutes) et
/// purge des opérations terminées depuis plus de 24 h. Une décision est donc close à 30 s près.
pub const SERVICE_OPS_SWEEP_PERIOD: Duration = Duration::from_secs(30);

/// Fait expirer les décisions restées sans réponse et purge les opérations de service finies (HRT-83).
pub fn spawn_service_ops_sweep(ops: Arc<ServiceOps>, period: Duration) -> BackgroundTask {
    every("service_ops_sweep", period, move || {
        let ops = ops.clone();
        async move {
            match ops.sweep().await {
                Ok(summary) if summary.expired > 0 || summary.purged > 0 => {
                    tracing::info!(
                        expired = summary.expired,
                        purged = summary.purged,
                        "opérations de service : balayage"
                    );
                }
                Ok(_) => {}
                Err(error) => {
                    tracing::warn!(%error, "balayage des opérations de service impossible")
                }
            }
        }
    })
}

/// Détection du moteur de conteneurs et suivi des services (HRT-61) : une tâche de longue durée,
/// supervisée comme les autres (abandonner la valeur l'arrête, la tâche interne comprise). Une
/// panique de la tâche est tracée et la tâche repart : l'agent ne tombe jamais pour un moteur.
pub fn spawn_services(registry: Arc<ServicesRegistry>) -> BackgroundTask {
    BackgroundTask(tokio::spawn(async move {
        loop {
            let mut run = AbortOnDrop(tokio::spawn(registry.clone().run()));
            if let Err(error) = run.finished().await {
                tracing::error!(%error, "détection du moteur interrompue, reprise dans 5 s");
                tokio::time::sleep(Duration::from_secs(5)).await;
            }
        }
    }))
}

/// Re-publie un service dont une opération vient de se clore (HRT-219) : `busy` et `last_action` sont des
/// projections du journal des opérations, lues à l'envoi d'un lot de la liste ; sans lot, un service qui ne
/// change pas d'état (arrêt d'un conteneur déjà arrêté) resterait affiché « occupé » chez les abonnés.
pub fn spawn_busy_projection(
    ops: Arc<ServiceOps>,
    registry: Arc<ServicesRegistry>,
) -> BackgroundTask {
    BackgroundTask(tokio::spawn(async move {
        let mut feed = ops.subscribe();
        loop {
            match feed.recv().await {
                Ok(snapshot) => {
                    if snapshot.record.status.is_terminal() {
                        registry.republish(&snapshot.record.service);
                    }
                }
                Err(RecvError::Lagged(_)) => registry.republish_all(),
                Err(RecvError::Closed) => return,
            }
        }
    }))
}

/// Tient l'écart des services avec leur description à jour (HRT-304) : recalcul sur changement du registre ou
/// d'une description, jamais d'appel au moteur.
pub fn spawn_drift_watcher(
    watcher: crate::application::service_drift::DriftWatcher,
) -> BackgroundTask {
    BackgroundTask(Arc::new(watcher).spawn())
}

/// Écrit les entrées de synthèse du journal quand leur fenêtre est finie.
pub fn spawn_audit_flush(recorder: Arc<AuditRecorder>, period: Duration) -> BackgroundTask {
    every("audit-flush", period, move || {
        let recorder = recorder.clone();
        async move { recorder.flush().await }
    })
}

/// Finit les épisodes d'alerte dont les conditions ne tiennent plus (HRT-24).
pub fn spawn_alert_sweep(service: Arc<SecurityService>, period: Duration) -> BackgroundTask {
    every("alert-sweep", period, move || {
        let service = service.clone();
        async move {
            if let Err(error) = service.sweep().await {
                tracing::warn!(%error, "fin d'alerte impossible, reprise au prochain passage");
            }
        }
    })
}

/// Reprise du mode attaque après la fenêtre de redémarrage, sortie automatique (HRT-25).
pub fn spawn_attack_sweep(service: Arc<AttackModeService>, period: Duration) -> BackgroundTask {
    every("attack-sweep", period, move || {
        let service = service.clone();
        async move {
            if let Err(error) = service.sweep().await {
                tracing::warn!(%error, "mode attaque : passage impossible, reprise au prochain");
            }
        }
    })
}

/// Purge périodique du stockage.
pub fn spawn_purge(service: Arc<MaintenanceService>, period: Duration) -> BackgroundTask {
    every("purge", period, move || {
        let service = service.clone();
        async move {
            match service.purge().await {
                Ok(report) => tracing::debug!(?report, "purge faite"),
                Err(error) => {
                    tracing::warn!(%error, "purge impossible, reprise au prochain passage")
                }
            }
        }
    })
}

/// Échantillonneur : un échantillon par `period`. Une erreur de sonde perd cet échantillon, une
/// panique est vue par `every` comme l'échec de ce passage : dans les deux cas le suivant a lieu.
pub fn spawn_sampler(service: Arc<MetricsService>, period: Duration) -> BackgroundTask {
    every("sampler", period, move || {
        let service = service.clone();
        async move {
            match service.sample_once().await {
                Ok(()) => {}
                // Déjà journalisé une fois par épisode par le service : pas de bruit à chaque seconde.
                Err(MetricsError::Stalled | MetricsError::Skipped) => {}
                Err(error) => {
                    tracing::warn!(%error, "échantillon manquant, reprise au prochain passage");
                }
            }
        }
    })
}

/// Retire les dépôts de la zone d'attente sans activité depuis 24 heures (HRT-95, BR-FILES-019, BR-MOD-015) : la
/// partie reçue d'un envoi jamais repris, ou le fichier complet que personne n'a consommé.
pub fn spawn_transfers_purge(transfers: Arc<Transfers>, period: Duration) -> BackgroundTask {
    every("transfers-purge", period, move || {
        let transfers = transfers.clone();
        async move {
            let removed = transfers.purge_expired().await;
            if removed > 0 {
                tracing::info!(removed, "zone d'attente : dépôts expirés retirés");
            }
        }
    })
}

#[cfg(test)]
mod tests {
    use std::sync::atomic::{AtomicU32, Ordering};

    use super::*;

    #[tokio::test]
    async fn a_panicking_pass_does_not_stop_the_next_ones() {
        let runs = Arc::new(AtomicU32::new(0));
        let counter = runs.clone();
        let _task = every("test", Duration::from_millis(10), move || {
            let counter = counter.clone();
            async move {
                let run = counter.fetch_add(1, Ordering::SeqCst);
                if run == 0 {
                    panic!("premier passage en échec");
                }
            }
        });
        tokio::time::sleep(Duration::from_millis(400)).await;
        assert!(runs.load(Ordering::SeqCst) >= 3);
    }

    /// Sonde qui panique au premier passage, échoue au deuxième, puis mesure.
    struct Flaky(AtomicU32);

    impl crate::application::ports::SystemProbe for Flaky {
        fn identity(&self) -> crate::domain::machine::MachineIdentity {
            unreachable!("l'échantillonneur ne demande pas l'identité")
        }

        fn sample(
            &self,
        ) -> Result<crate::domain::metrics::SystemSample, crate::application::ports::ProbeError>
        {
            match self.0.fetch_add(1, Ordering::SeqCst) {
                0 => panic!("la sonde casse"),
                1 => Err(crate::application::ports::ProbeError::Unreadable(
                    "capteur muet".into(),
                )),
                call => Ok(crate::domain::metrics::SystemSample {
                    uptime_s: u64::from(call),
                    cpu: 1.0,
                    cores: vec![1.0],
                    mem: crate::domain::metrics::MemoryUsage {
                        used_bytes: 1,
                        total_bytes: 2,
                    },
                    disks: vec![],
                    net: None,
                    temps: vec![],
                }),
            }
        }
    }

    struct NoGpu;

    impl crate::application::ports::GpuProbe for NoGpu {
        fn detect(&self) -> Vec<crate::domain::machine::GpuIdentity> {
            Vec::new()
        }

        fn sample(&self) -> Vec<crate::domain::metrics::GpuReading> {
            Vec::new()
        }
    }

    struct RealTime;

    impl crate::application::ports::Clock for RealTime {
        fn now(&self) -> time::OffsetDateTime {
            time::OffsetDateTime::now_utc()
        }
    }

    struct Mono(std::time::Instant);

    impl crate::application::ports::MonotonicClock for Mono {
        fn elapsed(&self) -> time::Duration {
            time::Duration::try_from(self.0.elapsed()).unwrap_or(time::Duration::ZERO)
        }
    }

    #[tokio::test]
    async fn the_sampler_survives_a_probe_panic_and_a_probe_error() {
        let service = Arc::new(MetricsService::new(
            Arc::new(Flaky(AtomicU32::new(0))),
            Arc::new(NoGpu),
            Arc::new(RealTime),
            Arc::new(Mono(std::time::Instant::now())),
        ));
        let mut feed = service.subscribe();
        let _sampler = spawn_sampler(service.clone(), Duration::from_millis(10));
        // Le premier échantillon reçu est le troisième passage : les deux ratés n'ont rien arrêté.
        let sample = tokio::time::timeout(Duration::from_secs(5), feed.recv())
            .await
            .expect("l'échantillonneur continue")
            .expect("un échantillon");
        assert_eq!(sample.uptime_s, 2);
        let next = tokio::time::timeout(Duration::from_secs(5), feed.recv())
            .await
            .expect("et continue encore")
            .expect("un échantillon");
        assert_eq!(next.uptime_s, 3);
    }

    #[tokio::test]
    async fn dropping_the_task_stops_it() {
        let runs = Arc::new(AtomicU32::new(0));
        let counter = runs.clone();
        let task = every("test", Duration::from_millis(10), move || {
            let counter = counter.clone();
            async move {
                counter.fetch_add(1, Ordering::SeqCst);
            }
        });
        tokio::time::sleep(Duration::from_millis(100)).await;
        drop(task);
        tokio::time::sleep(Duration::from_millis(50)).await;
        let after_stop = runs.load(Ordering::SeqCst);
        tokio::time::sleep(Duration::from_millis(100)).await;
        assert_eq!(runs.load(Ordering::SeqCst), after_stop);
    }

    struct LinuxHost;

    impl crate::application::ports::HostEnvironment for LinuxHost {
        fn describe(&self) -> crate::application::ports::HostDescription {
            crate::application::ports::HostDescription::default()
        }
    }

    #[tokio::test]
    async fn dropping_the_services_task_stops_the_registry_for_good() {
        use crate::application::services::{EngineTimings, ServicesRegistry};
        use crate::infrastructure::engine::fake::FakeEngine;

        let engine = Arc::new(FakeEngine::new());
        let registry = ServicesRegistry::new(
            engine.clone(),
            &LinuxHost,
            Arc::new(RealTime),
            Arc::new(Mono(std::time::Instant::now())),
            true,
            EngineTimings {
                ready_period: Duration::from_millis(10),
                other_period: Duration::from_millis(10),
                debounce_window: Duration::from_millis(10),
                batch_window: Duration::from_millis(5),
                min_recheck: Duration::ZERO,
            },
        );
        let task = spawn_services(registry);
        tokio::time::sleep(Duration::from_millis(150)).await;
        assert!(engine.probe_count() >= 3, "la tâche tourne");
        drop(task);
        // Laisse l'annulation se propager, puis vérifie que plus rien ne sonde ni ne relit.
        tokio::time::sleep(Duration::from_millis(60)).await;
        let probes = engine.probe_count();
        let lists = engine.list_count();
        tokio::time::sleep(Duration::from_millis(200)).await;
        assert_eq!(engine.probe_count(), probes, "plus aucune sonde");
        assert_eq!(engine.list_count(), lists, "plus aucune relecture");
    }
}
