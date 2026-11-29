//! Traduction d'une réponse d'inspection du moteur en [`Observation`] du domaine.
//!
//! Fonctions pures, testées sans moteur. Ce qu'on NE copie JAMAIS : les VALEURS des variables
//! d'environnement (`Config.Env` après le premier `=`), qui restent dans la réponse du moteur et
//! meurent avec elle. Ce qu'on copie pour le détail d'un service (HRT-63, BR-SVC-007, BR-SVC-008) :
//! les NOMS des variables et la commande lancée (`Path` et `Args`), bornés et rangés dans `Hidden`
//! (`Debug` masqué).

use std::collections::BTreeMap;

use bollard::models::{
    ContainerInspectResponse, ContainerStateStatusEnum, PortMap, RestartPolicyNameEnum,
};
use time::OffsetDateTime;
use time::format_description::well_known::Rfc3339;

use crate::application::ports::EnvEntry;
use crate::domain::secret::Secret;
use crate::domain::services::image::image_name;
use crate::domain::services::{
    Hidden, MAX_COMMAND_ARG_CHARS, MAX_COMMAND_ARGS, MAX_ENGINE_TEXT_CHARS, MAX_ENV_NAME_CHARS,
    MAX_ENV_NAMES, MAX_IMAGE_REF_CHARS, MAX_IMAGE_TAG_CHARS, MAX_LABEL_CHARS, MAX_MOUNTS,
    MAX_NAME_CHARS, MAX_PATH_CHARS, MAX_PORTS, MountInfo, MountType, Observation, PortBinding,
    PortProtocol, PortScope, RestartPolicy, RunState, ServiceKey, bounded, bounded_opt,
};

/// Étiquette posée par Compose sur les conteneurs d'une pile (information seulement).
const COMPOSE_PROJECT_LABEL: &str = "com.docker.compose.project";

/// Étiquette posée par Hearth sur un conteneur qu'il crée : l'identifiant du service (ULID, la clé du
/// service est `h_` suivi de cet identifiant, ADR-0037).
const HEARTH_SERVICE_LABEL: &str = "io.hearth.service-id";

/// Date du moteur (`RFC 3339`, nanosecondes) ; `0001-01-01T00:00:00Z` (jamais) et tout texte
/// illisible donnent `None`.
pub fn parse_date(text: &str) -> Option<OffsetDateTime> {
    let parsed = OffsetDateTime::parse(text.trim(), &Rfc3339).ok()?;
    (parsed.year() > 1970).then_some(parsed)
}

/// `Some` seulement pour une réponse qui désigne un conteneur (identifiant non vide).
pub fn observation_from(response: &ContainerInspectResponse) -> Option<Observation> {
    let id = response.id.clone().filter(|id| !id.is_empty())?;
    // Tout texte venu du conteneur est nettoyé et plafonné ici (`domain::services::limits`).
    let name = bounded(
        response
            .name
            .as_deref()
            .unwrap_or_default()
            .trim_start_matches('/'),
        MAX_NAME_CHARS,
    );
    let state = response.state.as_ref();
    let run_state = run_state_of(response);
    let host_config = response.host_config.as_ref();
    let config = response.config.as_ref();

    let mut image = image_name(
        config
            .and_then(|config| config.image.as_deref())
            .unwrap_or_default(),
        response.image.as_deref().unwrap_or_default(),
    );
    image.reference = bounded_opt(image.reference.as_deref(), MAX_IMAGE_REF_CHARS);
    image.tag = bounded_opt(image.tag.as_deref(), MAX_IMAGE_TAG_CHARS);

    // Les ports réels d'un conteneur qui tourne (le moteur attribue les ports demandés « au
    // hasard » au démarrage) ; sinon ceux qu'il a réservés.
    let live = response
        .network_settings
        .as_ref()
        .and_then(|settings| settings.ports.as_ref())
        .filter(|ports| ports.values().any(|bindings| bindings.is_some()));
    let reserved = host_config.and_then(|host| host.port_bindings.as_ref());
    let (ports, ports_omitted) = match (run_state, live, reserved) {
        (RunState::Running | RunState::Paused | RunState::Restarting, Some(live), _) => {
            ports_of(live)
        }
        (_, _, Some(reserved)) => ports_of(reserved),
        _ => (Vec::new(), 0),
    };

    let mut mounts: Vec<MountInfo> = response
        .mounts
        .iter()
        .flatten()
        .filter_map(|mount| {
            let kind = match mount.typ.as_deref() {
                Some("bind") => MountType::Folder,
                Some("volume") => MountType::Volume,
                // tmpfs, pipes nommés… : pas un dossier de données.
                _ => return None,
            };
            let source = match kind {
                MountType::Folder => mount.source.clone(),
                MountType::Volume => mount.name.clone().or_else(|| mount.source.clone()),
            }?;
            Some(MountInfo {
                kind,
                source: bounded(&source, MAX_PATH_CHARS),
                target: bounded(mount.destination.as_deref()?, MAX_PATH_CHARS),
                read_only: mount.rw == Some(false),
            })
        })
        .collect();
    // FIX:01M4SFCSXW2P3QXP6FY8CS6ZMQ : les montages au-delà de la borne sont comptés, pas oubliés en silence.
    let mounts_omitted = u32::try_from(mounts.len().saturating_sub(MAX_MOUNTS)).unwrap_or(u32::MAX);
    mounts.truncate(MAX_MOUNTS);
    let (env_names, env_omitted) = env_names_of(config.and_then(|config| config.env.as_deref()));

    Some(Observation {
        id,
        name,
        created_at: response.created.as_deref().and_then(parse_date),
        run_state,
        exit_code: state.and_then(|state| state.exit_code),
        started_at: state
            .and_then(|state| state.started_at.as_deref())
            .and_then(parse_date),
        finished_at: state
            .and_then(|state| state.finished_at.as_deref())
            .and_then(parse_date),
        image,
        ports,
        ports_omitted,
        host_network: host_config
            .and_then(|host| host.network_mode.as_deref())
            .is_some_and(|mode| mode == "host"),
        mounts,
        mounts_omitted,
        restart: restart_of(host_config.and_then(|host| host.restart_policy.as_ref())),
        auto_remove: host_config
            .and_then(|host| host.auto_remove)
            .unwrap_or(false),
        compose_project: bounded_opt(
            config
                .and_then(|config| config.labels.as_ref())
                .and_then(|labels| labels.get(COMPOSE_PROJECT_LABEL))
                .map(String::as_str),
            MAX_LABEL_CHARS,
        ),
        env_names,
        env_omitted,
        command: command_of(response),
        stop_timeout_s: config
            .and_then(|config| config.stop_timeout)
            .and_then(|seconds| u32::try_from(seconds).ok()),
        memory_limit_bytes: host_config
            .and_then(|host| host.memory)
            .and_then(|bytes| u64::try_from(bytes).ok())
            .filter(|bytes| *bytes > 0),
        // `NanoCpus` : un milliardième de cœur ; `CpuQuota / CpuPeriod` quand c'est ainsi que la limite est posée.
        cpu_millis: host_config
            .and_then(cpu_millis_of)
            .filter(|millis| *millis > 0),
        tty: config.and_then(|config| config.tty).unwrap_or(false),
        log_driver: bounded_opt(
            host_config
                .and_then(|host| host.log_config.as_ref())
                .and_then(|log| log.typ.as_deref()),
            MAX_ENGINE_TEXT_CHARS,
        ),
        // Une étiquette qui n'a pas la forme d'une clé est ignorée : ce n'est pas un service de Hearth.
        hearth_key: config
            .and_then(|config| config.labels.as_ref())
            .and_then(|labels| labels.get(HEARTH_SERVICE_LABEL))
            .and_then(|id| ServiceKey::parse(&format!("h_{id}"))),
    })
}

/// La limite de processeur en millicœurs : `NanoCpus`, à défaut `CpuQuota / CpuPeriod`.
fn cpu_millis_of(host: &bollard::models::HostConfig) -> Option<u32> {
    if let Some(nano) = host.nano_cpus.filter(|nano| *nano > 0) {
        return u32::try_from(nano / 1_000_000).ok();
    }
    let (quota, period) = (host.cpu_quota?, host.cpu_period?);
    if quota <= 0 || period <= 0 {
        return None;
    }
    u32::try_from(quota.saturating_mul(1000) / period).ok()
}

/// Les noms des variables d'une liste `NOM=valeur` (la valeur est jetée sur place), nettoyés et bornés ;
/// au-delà de `MAX_ENV_NAMES`, le surplus est compté. Une entrée sans nom est ignorée.
fn env_names_of(env: Option<&[String]>) -> (Vec<Hidden>, u32) {
    let names: Vec<Hidden> = env
        .unwrap_or_default()
        .iter()
        .filter_map(|entry| {
            let name = bounded(
                entry
                    .split_once('=')
                    .map_or(entry.as_str(), |(name, _)| name),
                MAX_ENV_NAME_CHARS,
            );
            (!name.is_empty()).then(|| Hidden::new(name))
        })
        .collect();
    let omitted = u32::try_from(names.len().saturating_sub(MAX_ENV_NAMES)).unwrap_or(u32::MAX);
    (names.into_iter().take(MAX_ENV_NAMES).collect(), omitted)
}

/// La commande lancée : le programme (`Path`) puis ses arguments (`Args`), chacun borné ; au-delà de
/// `MAX_COMMAND_ARGS` éléments la liste finit par « … » (jamais présentée comme complète). `None` si le
/// moteur n'en annonce aucune.
fn command_of(response: &ContainerInspectResponse) -> Option<Vec<Hidden>> {
    let program = response.path.as_deref().filter(|path| !path.is_empty())?;
    let mut parts: Vec<Hidden> = std::iter::once(program)
        .chain(response.args.iter().flatten().map(String::as_str))
        .map(|part| Hidden::new(bounded(part, MAX_COMMAND_ARG_CHARS)))
        .collect();
    if parts.len() > MAX_COMMAND_ARGS {
        parts.truncate(MAX_COMMAND_ARGS - 1);
        parts.push(Hidden::new("…"));
    }
    Some(parts)
}

/// Les variables d'un conteneur avec leurs valeurs, pour la révélation (comptes qui ont le droit « gérer les services » seulement,
/// BR-SVC-009). Les noms sont bornés comme dans la liste, les valeurs gardées telles quelles (un
/// certificat s'étend sur des lignes). Au plus `MAX_ENV_NAMES` variables, comme les noms. Une entrée
/// sans `=` a une valeur vide.
pub fn env_entries_of(response: &ContainerInspectResponse) -> Vec<EnvEntry> {
    response
        .config
        .as_ref()
        .and_then(|config| config.env.as_deref())
        .unwrap_or_default()
        .iter()
        .filter_map(|entry| {
            let (name, value) = entry.split_once('=').unwrap_or((entry.as_str(), ""));
            let name = bounded(name, MAX_ENV_NAME_CHARS);
            (!name.is_empty()).then(|| EnvEntry {
                name: Hidden::new(name),
                value: Secret::from(value),
            })
        })
        .take(MAX_ENV_NAMES)
        .collect()
}

fn run_state_of(response: &ContainerInspectResponse) -> RunState {
    let Some(state) = response.state.as_ref() else {
        return RunState::Unknown;
    };
    match state.status {
        Some(ContainerStateStatusEnum::CREATED) => RunState::Created,
        Some(ContainerStateStatusEnum::RUNNING) => RunState::Running,
        Some(ContainerStateStatusEnum::PAUSED) => RunState::Paused,
        Some(ContainerStateStatusEnum::RESTARTING) => RunState::Restarting,
        Some(ContainerStateStatusEnum::REMOVING | ContainerStateStatusEnum::STOPPING) => {
            RunState::Removing
        }
        Some(ContainerStateStatusEnum::EXITED) => RunState::Exited,
        Some(ContainerStateStatusEnum::DEAD) => RunState::Dead,
        // Statut absent ou vide : on se rabat sur les drapeaux (anciennes versions).
        Some(ContainerStateStatusEnum::EMPTY) | None => {
            if state.restarting == Some(true) {
                RunState::Restarting
            } else if state.paused == Some(true) {
                RunState::Paused
            } else if state.running == Some(true) {
                RunState::Running
            } else if state.dead == Some(true) {
                RunState::Dead
            } else {
                RunState::Unknown
            }
        }
    }
}

fn restart_of(policy: Option<&bollard::models::RestartPolicy>) -> RestartPolicy {
    match policy.and_then(|policy| policy.name) {
        Some(RestartPolicyNameEnum::ALWAYS) => RestartPolicy::Always,
        Some(RestartPolicyNameEnum::UNLESS_STOPPED) => RestartPolicy::UnlessStopped,
        Some(RestartPolicyNameEnum::ON_FAILURE) => RestartPolicy::OnFailure,
        _ => RestartPolicy::None,
    }
}

/// Les ports publiés d'une table `« 80/tcp » -> liaisons`. Les ports seulement exposés (sans
/// liaison) ne sont pas des ports du serveur. Un même port publié sur IPv4 et IPv6 n'est qu'un port.
/// Rend les `MAX_PORTS` premiers et le nombre de ceux qui sont omis au-delà.
fn ports_of(map: &PortMap) -> (Vec<PortBinding>, u32) {
    let mut merged: BTreeMap<(u16, u16, u8), PortBinding> = BTreeMap::new();
    for (container_side, bindings) in map {
        let Some((container_port, protocol)) = container_side.split_once('/') else {
            continue;
        };
        let Ok(container_port) = container_port.parse::<u16>() else {
            continue;
        };
        let (protocol, order) = match protocol {
            "tcp" => (PortProtocol::Tcp, 0u8),
            "udp" => (PortProtocol::Udp, 1),
            "sctp" => (PortProtocol::Sctp, 2),
            _ => continue,
        };
        for binding in bindings.iter().flatten() {
            let Some(host_port) = binding
                .host_port
                .as_deref()
                .and_then(|port| port.parse::<u16>().ok())
                .filter(|port| *port != 0)
            else {
                continue;
            };
            let scope = scope_of(binding.host_ip.as_deref().unwrap_or_default());
            merged
                .entry((host_port, container_port, order))
                .and_modify(|existing| {
                    if scope == PortScope::All {
                        existing.scope = PortScope::All;
                    }
                })
                .or_insert(PortBinding {
                    host_port,
                    container_port,
                    protocol,
                    scope,
                });
        }
    }
    // Les ports sont triés (port du serveur, du conteneur, protocole) : le plafond garde les premiers.
    // FIX:01M4SFCSXW2P3QXP6FY8CS6ZMQ : les ports au-delà de la borne sont comptés, pas oubliés en silence.
    let omitted = u32::try_from(merged.len().saturating_sub(MAX_PORTS)).unwrap_or(u32::MAX);
    (merged.into_values().take(MAX_PORTS).collect(), omitted)
}

/// Une liaison sur l'adresse locale n'est joignable que depuis ce serveur ; toute autre (aucune
/// adresse, « 0.0.0.0 », « :: », ou l'adresse d'une carte réseau) l'est depuis le réseau.
fn scope_of(host_ip: &str) -> PortScope {
    match host_ip.trim() {
        "127.0.0.1" | "::1" | "localhost" => PortScope::Local,
        _ => PortScope::All,
    }
}

#[cfg(test)]
mod tests {
    use serde_json::json;

    use super::*;

    /// Une réponse d'inspection plausible, d'après la forme documentée de l'API du moteur
    /// (`GET /containers/{id}/json`), avec une variable d'environnement SENTINELLE.
    fn response(extra: serde_json::Value) -> ContainerInspectResponse {
        let mut base = json!({
            "Id": "9f".repeat(32),
            "Created": "2026-10-13T09:00:00.123456789Z",
            "Path": "/entrypoint.sh",
            "Args": ["--secret-flag=SENTINEL-ARG"],
            "Name": "/web",
            "Image": "sha256:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
            "State": {
                "Status": "running", "Running": true, "Paused": false, "Restarting": false,
                "Dead": false, "Pid": 4242, "ExitCode": 0,
                "StartedAt": "2026-10-13T10:00:00.5Z",
                "FinishedAt": "0001-01-01T00:00:00Z"
            },
            "HostConfig": {
                "NetworkMode": "bridge",
                "RestartPolicy": { "Name": "unless-stopped", "MaximumRetryCount": 0 },
                "AutoRemove": false,
                "PortBindings": { "80/tcp": [{ "HostIp": "", "HostPort": "8080" }] }
            },
            "Mounts": [
                { "Type": "bind", "Source": "/srv/data", "Destination": "/data", "Mode": "ro", "RW": false },
                { "Type": "volume", "Name": "dbdata", "Source": "/var/lib/docker/volumes/dbdata/_data",
                  "Destination": "/var/lib/db", "RW": true },
                { "Type": "tmpfs", "Destination": "/run", "RW": true }
            ],
            "Config": {
                "Image": "nginx:1.27",
                "Env": ["PASSWORD=SENTINEL-ENV-VALUE", "API_TOKEN=SENTINEL-ENV-VALUE"],
                "Cmd": ["nginx", "-g", "SENTINEL-CMD"],
                "Labels": { "com.docker.compose.project": "shop" }
            },
            "NetworkSettings": {
                "Ports": {
                    "80/tcp": [
                        { "HostIp": "0.0.0.0", "HostPort": "8080" },
                        { "HostIp": "::", "HostPort": "8080" }
                    ],
                    "443/tcp": null
                }
            }
        });
        if let (Some(base), Some(extra)) = (base.as_object_mut(), extra.as_object()) {
            for (key, value) in extra {
                base.insert(key.clone(), value.clone());
            }
        }
        serde_json::from_value(base).expect("réponse d'inspection")
    }

    #[test]
    fn a_running_container_is_translated() {
        let observation = observation_from(&response(json!({}))).expect("observation");
        assert_eq!(observation.name, "web");
        assert_eq!(observation.run_state, RunState::Running);
        assert_eq!(observation.image.reference.as_deref(), Some("nginx"));
        assert_eq!(observation.image.tag.as_deref(), Some("1.27"));
        assert_eq!(observation.image.short_id, "0123456789ab");
        assert_eq!(observation.restart, RestartPolicy::UnlessStopped);
        assert_eq!(observation.compose_project.as_deref(), Some("shop"));
        assert!(observation.started_at.is_some());
        assert_eq!(observation.finished_at, None, "0001-01-01 veut dire jamais");
        // IPv4 et IPv6 du même port : un seul port ; le port seulement exposé (443) est ignoré.
        assert_eq!(
            observation.ports,
            vec![PortBinding {
                host_port: 8080,
                container_port: 80,
                protocol: PortProtocol::Tcp,
                scope: PortScope::All,
            }]
        );
        // Un dossier en lecture seule, un volume nommé ; le tmpfs n'est pas un dossier de données.
        assert_eq!(observation.mounts.len(), 2);
        assert_eq!(observation.mounts[0].kind, MountType::Folder);
        assert!(observation.mounts[0].read_only);
        assert_eq!(observation.mounts[1].kind, MountType::Volume);
        assert_eq!(observation.mounts[1].source, "dbdata");
    }

    #[test]
    fn names_and_command_are_kept_hidden_and_no_value_survives_the_translation() {
        let observation = observation_from(&response(json!({}))).expect("observation");
        // `Debug` ne montre ni les noms, ni la commande, ni (a fortiori) les valeurs.
        let rendered = format!("{observation:?}");
        for sentinel in [
            "SENTINEL-ENV-VALUE",
            "SENTINEL-CMD",
            "SENTINEL-ARG",
            "PASSWORD",
            "API_TOKEN",
            "entrypoint",
        ] {
            assert!(!rendered.contains(sentinel), "{sentinel} dans {rendered}");
        }
        // Les noms sont gardés (BR-SVC-008), jamais une valeur.
        let names: Vec<&str> = observation.env_names.iter().map(Hidden::expose).collect();
        assert_eq!(names, vec!["PASSWORD", "API_TOKEN"]);
        assert_eq!(observation.env_omitted, 0);
        // La commande lancée : le programme puis ses arguments (BR-SVC-007).
        let command: Vec<&str> = observation
            .command
            .iter()
            .flatten()
            .map(Hidden::expose)
            .collect();
        assert_eq!(
            command,
            vec!["/entrypoint.sh", "--secret-flag=SENTINEL-ARG"]
        );
        assert_eq!(observation.stop_timeout_s, None);
    }

    #[test]
    fn the_stop_timeout_the_names_and_the_command_are_bounded() {
        let env: Vec<String> = (0..300)
            .map(|index| format!("VAR_{index}=v{index}"))
            .collect();
        let args: Vec<String> = (0..100).map(|index| format!("arg{index}")).collect();
        let observation = observation_from(&response(json!({
            "Path": "run",
            "Args": args,
            "Config": { "Image": "nginx:1.27", "Env": env, "StopTimeout": 120 }
        })))
        .expect("observation");
        assert_eq!(observation.stop_timeout_s, Some(120));
        assert_eq!(observation.env_names.len(), MAX_ENV_NAMES);
        assert_eq!(observation.env_omitted as usize, 300 - MAX_ENV_NAMES);
        let command = observation.command.expect("commande");
        assert_eq!(command.len(), MAX_COMMAND_ARGS);
        assert_eq!(command.last().map(Hidden::expose), Some("…"));
        // Pas de délai négatif, pas de commande si le moteur n'annonce rien.
        let observation = observation_from(&response(json!({
            "Path": "", "Config": { "Image": "x", "StopTimeout": -1 }
        })))
        .expect("observation");
        assert_eq!(
            (observation.command, observation.stop_timeout_s),
            (None, None)
        );
    }

    #[test]
    fn the_values_are_read_only_for_the_reveal_and_never_cleaned() {
        let entries = env_entries_of(&response(json!({
            "Config": { "Image": "x",
                        "Env": ["PASSWORD=a=b\nc", "EMPTY=", "BARE", "=orphan", "API=SENTINEL-ENV-VALUE"] }
        })));
        let pairs: Vec<(&str, &str)> = entries
            .iter()
            .map(|entry| (entry.name.expose(), entry.value.expose()))
            .collect();
        assert_eq!(
            pairs,
            vec![
                ("PASSWORD", "a=b\nc"),
                ("EMPTY", ""),
                ("BARE", ""),
                ("API", "SENTINEL-ENV-VALUE")
            ]
        );
        let shown = format!("{entries:?}");
        assert!(
            !shown.contains("SENTINEL") && !shown.contains("PASSWORD"),
            "{shown}"
        );
        assert!(env_entries_of(&ContainerInspectResponse::default()).is_empty());
    }

    #[test]
    fn a_stopped_container_reports_its_reserved_ports_and_exit_code() {
        let observation = observation_from(&response(json!({
            "State": { "Status": "exited", "Running": false, "ExitCode": 137,
                       "StartedAt": "2026-10-13T10:00:00Z", "FinishedAt": "2026-10-13T11:00:00Z" },
            "NetworkSettings": { "Ports": {} },
            "HostConfig": {
                "NetworkMode": "host", "AutoRemove": true,
                "PortBindings": { "53/udp": [{ "HostIp": "127.0.0.1", "HostPort": "5353" }] }
            }
        })))
        .expect("observation");
        assert_eq!(observation.run_state, RunState::Exited);
        assert_eq!(observation.exit_code, Some(137));
        assert!(observation.host_network);
        assert!(observation.auto_remove);
        assert_eq!(observation.restart, RestartPolicy::None);
        assert_eq!(observation.ports.len(), 1);
        assert_eq!(observation.ports[0].protocol, PortProtocol::Udp);
        assert_eq!(observation.ports[0].scope, PortScope::Local);
        assert!(observation.finished_at.is_some());
    }

    #[test]
    fn a_created_container_never_started_has_no_start_date() {
        let observation = observation_from(&response(json!({
            "State": { "Status": "created", "Running": false, "ExitCode": 0,
                       "StartedAt": "0001-01-01T00:00:00Z", "FinishedAt": "0001-01-01T00:00:00Z" }
        })))
        .expect("observation");
        assert_eq!(observation.run_state, RunState::Created);
        assert_eq!(observation.started_at, None);
    }

    #[test]
    fn an_old_engine_without_a_status_falls_back_on_the_flags() {
        let observation = observation_from(&response(json!({
            "State": { "Running": true, "Paused": true, "ExitCode": 0 }
        })))
        .expect("observation");
        assert_eq!(observation.run_state, RunState::Paused);
        let observation = observation_from(&response(json!({
            "State": { "Restarting": true, "Running": true, "ExitCode": 1 }
        })))
        .expect("observation");
        assert_eq!(observation.run_state, RunState::Restarting);
    }

    // FIX:01M8E4EGD6ZTEA0QB40M5JF8WT : conteneur d'un serveur sous stockage containerd (Config.Image `dépôt:version@sha256:…`)
    // qui correspond à sa description : ni écart d'image, ni nom mal découpé.
    #[test]
    fn a_containerd_pinned_container_matches_its_description() {
        use crate::domain::services::drift::{Drift, compare};
        use crate::domain::services::spec::{
            SpecBody, SpecImage, SpecMount, SpecMountKind, SpecPort, SpecProtocol, SpecRestart,
            SpecSettings,
        };
        use crate::domain::services::update::observed_container;
        let digest = "sha256:94b3e70f40c9ddc8ded7de2a7e7d6725254f08abaa63950d8402e4b107ccc4e2";
        let prefix = "/var/lib/hearth/services/h_01ABC/";
        let observation = observation_from(&response(json!({
            "Image": digest,
            "Config": { "Image": format!("itzg/minecraft-server:java17@{digest}"), "Env": [] },
            "HostConfig": {
                "RestartPolicy": { "Name": "unless-stopped" },
                "Memory": 17_179_869_184u64, "NanoCpus": 4_000_000_000u64,
                "PortBindings": { "25565/tcp": [{ "HostIp": "", "HostPort": "25565" }] }
            },
            "Mounts": [
                { "Type": "bind", "Source": format!("{prefix}data"), "Destination": "/data", "RW": true },
                { "Type": "bind", "Source": format!("{prefix}packs"), "Destination": "/packs", "RW": true }
            ],
            "NetworkSettings": { "Ports": { "25565/tcp": [{ "HostIp": "0.0.0.0", "HostPort": "25565" }] } }
        })))
        .expect("observation");
        assert_eq!(
            observation.image.reference.as_deref(),
            Some("itzg/minecraft-server")
        );
        assert_eq!(observation.image.tag.as_deref(), Some("java17"));
        let mount = |source: &str, target: &str| SpecMount {
            kind: SpecMountKind::Managed,
            source: source.into(),
            target: target.into(),
            read_only: false,
        };
        let wanted = SpecBody {
            name: "Minecraft".into(),
            image: SpecImage {
                repository: "itzg/minecraft-server".into(),
                tag: "java17".into(),
                digest: Some(digest.into()),
            },
            ports: vec![SpecPort {
                host_port: 25565,
                container_port: 25565,
                protocol: SpecProtocol::Tcp,
            }],
            mounts: vec![mount("data", "/data"), mount("packs", "/packs")],
            restart: SpecRestart::UnlessStopped,
            stop_grace_s: None,
            stdin_open: false,
            cpu_millis: Some(4000),
            memory_bytes: Some(17_179_869_184),
            settings: SpecSettings::default(),
            fiche: None,
        };
        let observed = observed_container(&observation, 1, true, prefix);
        assert_eq!(compare(1, &wanted, Some(&observed)), Drift::None);
    }

    #[test]
    fn an_image_known_only_by_its_id_has_no_name() {
        let observation = observation_from(&response(json!({
            "Config": { "Image": "sha256:0123456789abcdef0123456789abcdef" }
        })))
        .expect("observation");
        assert_eq!(observation.image.reference, None);
    }

    #[test]
    fn everything_a_container_says_is_cleaned_and_bounded() {
        use crate::domain::services::{MAX_MOUNTS, MAX_NAME_CHARS, MAX_PATH_CHARS, MAX_PORTS};
        let ports: serde_json::Map<String, serde_json::Value> = (1..=3000u32)
            .map(|port| {
                (
                    format!("{port}/tcp"),
                    json!([{ "HostIp": "0.0.0.0", "HostPort": (10_000 + port).to_string() }]),
                )
            })
            .collect();
        let mounts: Vec<_> = (0..500)
            .map(|index| {
                json!({ "Type": "bind", "Source": format!("/srv/{index}"),
                        "Destination": format!("/data{index}"), "RW": true })
            })
            .collect();
        let observation = observation_from(&response(json!({
            "Name": format!("/web\n\u{1b}[31m{}", "x".repeat(1000)),
            "Mounts": mounts,
            "NetworkSettings": { "Ports": ports },
            "Config": {
                "Image": format!("reg/{}:tag\nfake", "i".repeat(1000)),
                "Labels": { "com.docker.compose.project": "shop\r\nforged: line" }
            }
        })))
        .expect("observation");
        assert_eq!(observation.name.chars().count(), MAX_NAME_CHARS);
        assert!(!observation.name.contains(['\n', '\u{1b}']));
        assert_eq!(observation.ports.len(), MAX_PORTS);
        assert_eq!(observation.mounts.len(), MAX_MOUNTS);
        // 3000 ports et 500 montages lus : le surplus est compté (BR-SVC-021).
        assert_eq!(observation.ports_omitted as usize, 3000 - MAX_PORTS);
        assert_eq!(observation.mounts_omitted as usize, 500 - MAX_MOUNTS);
        assert!(
            observation
                .mounts
                .iter()
                .all(|m| m.target.chars().count() <= MAX_PATH_CHARS)
        );
        assert_eq!(
            observation.compose_project.as_deref(),
            Some("shopforged: line")
        );
        let tag = observation.image.tag.expect("version");
        assert!(!tag.contains('\n'));
        assert!(
            observation.image.reference.expect("nom").chars().count()
                <= crate::domain::services::MAX_IMAGE_REF_CHARS
        );
    }

    #[test]
    fn a_response_without_an_id_is_no_container() {
        assert!(observation_from(&ContainerInspectResponse::default()).is_none());
    }

    #[test]
    fn engine_dates_parse_and_never_means_none() {
        assert!(parse_date("2026-10-13T10:00:00.123456789Z").is_some());
        assert_eq!(parse_date("0001-01-01T00:00:00Z"), None);
        assert_eq!(parse_date("hier"), None);
    }
}
