//! Traduction d'une fiche en description de service (conception technique 5, 6 ; invariant I1).
//!
//! Fiche + variante + réponses + secrets (reçus déjà tirés : le domaine ne tire aucun nombre aléatoire) +
//! contrats acceptés donnent un `ServiceSpecDraft`, et rien d'autre. Ce module ne construit JAMAIS un
//! `ContainerPlan` : c'est le constructeur unique du déploiement ordinaire (ADR-0041). Le brouillon n'a aucun
//! champ pour un mode privilégié, une capacité, le réseau ou les processus de l'hôte, un périphérique, une
//! option de sécurité, le socket du moteur, ni un chemin du serveur : un dossier est désigné par son
//! identifiant, sa source est toujours `<racine de données>/<service>/<id>` (décidée par l'appelant).
//!
//! `ServiceSpecDraft` est un type minimal local ; `domain::services::from_fiche` (HRT-101) le transforme en
//! description durable (`SpecBody`, `SpecSecrets`) après l'avoir fait juger par le validateur du déploiement
//! ordinaire (`DeploymentValidator`, ci-dessous ; son implémentation est
//! `domain::services::deploy::OrdinaryDeployment`, HRT-68).

use std::collections::{BTreeMap, BTreeSet};

use crate::domain::secret::Secret;

use super::formats::{Refused, format_for};
use super::loading::model::Fiche;
use super::loading::schema::fiche::{
    ChannelKind, FileMode, FolderRole, GameUpdates, OwnerKind, PackGenre, Platform, PortRole,
    Protocol, Publish, When,
};
use super::loading::schema::settings::ArgForm;
use super::loading::value::{Charset, first_refused_char};
use super::settings_state::{
    InstallContext, Refusal, Resolved, ResolvedValue, SettingsState, check_rules, chosen_host_port,
    initial_state, resolve_install,
};
use super::stop_plan::{StopPlan, declares_orders, stop_plan};

/// Valeur d'une variable d'environnement du service.
#[derive(Debug)]
pub enum EnvValue {
    Plain(String),
    Secret(Secret),
}

impl EnvValue {
    pub fn expose(&self) -> &str {
        match self {
            Self::Plain(v) => v,
            Self::Secret(s) => s.expose(),
        }
    }
}

#[derive(Debug)]
pub struct EnvDraft {
    pub name: String,
    pub value: EnvValue,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct PortDraft {
    pub id: String,
    pub protocol: Protocol,
    pub role: PortRole,
    pub container: u16,
    pub host: u16,
}

/// Un dossier géré du service. Aucun champ de chemin du serveur (I2).
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct FolderDraft {
    pub id: String,
    pub role: FolderRole,
    pub target: String,
    pub read_only: bool,
    pub backup: bool,
}

/// Un fichier de réglages à CRÉER (il n'existe pas) dans un dossier géré. Le contenu peut porter un secret.
#[derive(Debug)]
pub struct FileDraft {
    pub channel: String,
    pub folder: String,
    pub path: String,
    pub mode: FileMode,
    pub content: Secret,
    pub holds_secret: bool,
}

#[derive(Debug)]
pub struct ServiceSpecDraft {
    pub fiche_id: String,
    pub fiche_version: u32,
    pub fiche_digest: String,
    pub variant: Option<String>,
    pub image_repository: String,
    pub image_tag: String,
    pub image_digest: Option<String>,
    pub game_updates: GameUpdates,
    pub owner_uid: u32,
    pub owner_gid: u32,
    /// Ports publiés seulement : un port `never` (console distante) n'y figure jamais.
    pub ports: Vec<PortDraft>,
    pub folders: Vec<FolderDraft>,
    pub env: Vec<EnvDraft>,
    /// Arguments de la commande : des jetons séparés, jamais une ligne, jamais d'interpréteur.
    pub command: Vec<String>,
    pub files: Vec<FileDraft>,
    /// Entrée standard ouverte : seulement quand l'arrêt ou l'enregistrement a un ordre à envoyer.
    pub stdin_open: bool,
    pub stop: StopPlan,
    /// Contrats acceptés (identifiants), consignés avec la description.
    pub agreements: Vec<String>,
    /// Secrets à sceller : `gen:<id>` pour les secrets générés, `setting:<id>` pour les secrets saisis.
    pub sealed: Vec<String>,
    pub settings: SettingsState,
    /// Le genre du pack déposé qui accompagne cette installation (HRT-124), s'il y en a un.
    pub pack: Option<PackGenre>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum TranslateError {
    PlatformUnavailable,
    UnknownVariant(String),
    /// Contrats de la fiche non acceptés (`AGREEMENT_REQUIRED`).
    AgreementRequired(Vec<String>),
    Setting(Refusal),
    GeneratedSecretMissing(String),
    GeneratedSecretInvalid(String),
    /// Port du serveur sous 1024, ou deux ports publiés sur le même numéro et le même protocole.
    PortRefused {
        id: String,
    },
    EnvConflict(String),
    /// Une variable dérivée n'a pas de valeur source.
    DeriveSourceMissing(String),
    /// Défense en profondeur : une valeur d'argument hors de l'alphabet fermé (jamais la valeur).
    ArgumentRefused {
        id: String,
        character: char,
    },
    FileValueRefused {
        channel: String,
    },
    /// Un pack est joint, mais la fiche n'offre pas ce genre de pack (HRT-124).
    PackNotOffered,
    /// Le genre du pack n'est pas permis avec la variante choisie (le moteur de serveur ne convient pas).
    PackVariantMismatch,
}

impl From<Refusal> for TranslateError {
    fn from(refusal: Refusal) -> Self {
        Self::Setting(refusal)
    }
}

pub struct Request<'a> {
    pub variant: Option<&'a str>,
    /// Réponses de l'utilisateur (identifiant de réglage vers texte, secrets saisis compris).
    pub answers: &'a BTreeMap<String, String>,
    /// Contrats acceptés par un geste de l'utilisateur.
    pub agreements: &'a BTreeSet<String>,
    /// Port du serveur choisi par port de la fiche.
    pub host_ports: &'a BTreeMap<String, u16>,
    /// Ports `optional` que l'utilisateur publie aussi.
    pub optional_ports: &'a BTreeSet<String>,
    /// Secrets générés par l'appelant, déjà tirés.
    pub generated: &'a BTreeMap<String, Secret>,
    pub world_imported: bool,
    /// Le genre du pack déposé et jugé (HRT-124) : l'agent l'a lu dans le contenu, jamais le client.
    pub pack: Option<PackGenre>,
}

/// Nom du pack rangé dans le dossier des packs : FIXE, choisi par Hearth. Le nom envoyé par le client ne sert
/// jamais (ni dans un chemin, ni dans une variable).
pub fn pack_file_name(genre: PackGenre) -> &'static str {
    match genre {
        PackGenre::ServerPack => "pack.zip",
        PackGenre::ModrinthPack => "pack.mrpack",
    }
}

fn variant_of<'a>(
    fiche: &'a Fiche,
    requested: Option<&str>,
) -> Result<Option<&'a str>, TranslateError> {
    let variants = &fiche.file.variant;
    match requested {
        None => Ok(variants.iter().find(|v| v.default).map(|v| v.id.as_str())),
        Some(id) => variants
            .iter()
            .find(|v| v.id == id)
            .map(|v| Some(v.id.as_str()))
            .ok_or_else(|| TranslateError::UnknownVariant(id.chars().take(32).collect())),
    }
}

fn applies(only: &Option<Vec<String>>, variant: Option<&str>) -> bool {
    match (only, variant) {
        (None, _) => true,
        (Some(list), Some(v)) => list.iter().any(|o| o == v),
        (Some(_), None) => false,
    }
}

/// Fiche, variante, réponses, secrets et contrats donnent un `ServiceSpecDraft`.
pub fn translate(fiche: &Fiche, request: &Request<'_>) -> Result<ServiceSpecDraft, TranslateError> {
    let file = &fiche.file;
    if matches!(file.platform, Platform::Unavailable(_)) {
        return Err(TranslateError::PlatformUnavailable);
    }
    let variant = variant_of(fiche, request.variant)?;

    // I8 : aucun contrat n'est accepté d'office.
    let missing: Vec<String> = file
        .agreement
        .iter()
        .filter(|a| !request.agreements.contains(&a.id))
        .map(|a| a.id.clone())
        .collect();
    if !missing.is_empty() {
        return Err(TranslateError::AgreementRequired(missing));
    }

    // Secrets générés : tirés par l'appelant, vérifiés ici (longueur, alphabet).
    for secret in &file.secret {
        let Some(value) = request.generated.get(&secret.id) else {
            return Err(TranslateError::GeneratedSecretMissing(secret.id.clone()));
        };
        let text = value.expose();
        if text.chars().count() != secret.length as usize
            || !text.chars().all(|c| c.is_ascii_alphanumeric())
        {
            return Err(TranslateError::GeneratedSecretInvalid(secret.id.clone()));
        }
    }

    // Ports publiés.
    let ctx = InstallContext {
        variant,
        world_imported: request.world_imported,
        host_ports: request.host_ports,
        generated: request.generated,
    };
    let mut ports: Vec<PortDraft> = Vec::new();
    for port in file
        .port
        .iter()
        .filter(|p| applies(&p.only_variants, variant))
    {
        let published = match port.publish {
            Publish::Always => true,
            Publish::Optional => request.optional_ports.contains(&port.id),
            Publish::Never => false,
        };
        if !published || port.role == PortRole::RemoteConsole {
            continue;
        }
        let host = chosen_host_port(fiche, &ctx, &port.id).unwrap_or(port.container);
        let container = match port.mapping {
            super::loading::schema::fiche::PortMapping::Nat => port.container,
            super::loading::schema::fiche::PortMapping::SameNumber => host,
        };
        if host < super::loading::limits::MIN_PORT || container < super::loading::limits::MIN_PORT {
            return Err(TranslateError::PortRefused {
                id: port.id.clone(),
            });
        }
        if ports
            .iter()
            .any(|p| p.host == host && p.protocol == port.protocol)
        {
            return Err(TranslateError::PortRefused {
                id: port.id.clone(),
            });
        }
        ports.push(PortDraft {
            id: port.id.clone(),
            protocol: port.protocol,
            role: port.role,
            container,
            host,
        });
    }

    let folders: Vec<FolderDraft> = file
        .folder
        .iter()
        .filter(|d| applies(&d.only_variants, variant))
        .map(|d| FolderDraft {
            id: d.id.clone(),
            role: d.role,
            target: d.target.clone(),
            read_only: d.read_only,
            backup: d.backup,
        })
        .collect();

    // Réglages.
    let resolved = resolve_install(fiche, &ctx, request.answers)?;
    let settings = initial_state(fiche, &resolved);
    check_rules(fiche, &settings)?;

    // Variables d'environnement.
    let mut env: Vec<EnvDraft> = Vec::new();
    let mut push_env = |name: &str, value: EnvValue| -> Result<(), TranslateError> {
        if env.iter().any(|e| e.name == name) {
            return Err(TranslateError::EnvConflict(name.to_owned()));
        }
        env.push(EnvDraft {
            name: name.to_owned(),
            value,
        });
        Ok(())
    };
    for var in &file.env {
        let wanted = match var.when.unwrap_or(When::Always) {
            When::Always => true,
            When::WorldImported => request.world_imported,
            When::WorldNew => !request.world_imported,
        };
        if !wanted {
            continue;
        }
        let value = if let Some(v) = &var.value {
            EnvValue::Plain(v.clone())
        } else if let Some(derive) = &var.derive {
            let from = resolved
                .iter()
                .find(|r| r.id == derive.from)
                .and_then(|r| r.value.as_ref())
                .ok_or_else(|| TranslateError::DeriveSourceMissing(derive.from.clone()))?;
            EnvValue::Plain(format!(
                "{}{}{}",
                derive.prefix.as_deref().unwrap_or(""),
                from.expose(),
                derive.suffix.as_deref().unwrap_or("")
            ))
        } else if let Some(secret) = &var.secret {
            let value = request
                .generated
                .get(secret)
                .ok_or_else(|| TranslateError::GeneratedSecretMissing(secret.clone()))?;
            EnvValue::Secret(Secret::new(value.expose().to_owned()))
        } else if let Some(owner) = var.owner {
            EnvValue::Plain(match owner {
                OwnerKind::Uid => file.owner.uid.to_string(),
                OwnerKind::Gid => file.owner.gid.to_string(),
            })
        } else {
            continue;
        };
        push_env(&var.name, value)?;
    }
    if let Some(v) = variant.and_then(|id| file.variant.iter().find(|x| x.id == id)) {
        for e in &v.env {
            push_env(&e.name, EnvValue::Plain(e.value.clone()))?;
        }
    }
    // Le contrat accepté par le geste de l'utilisateur est la SEULE source de sa valeur d'acceptation.
    for agreement in &file.agreement {
        if fiche
            .channel(&agreement.binds.channel)
            .is_some_and(|c| c.kind == ChannelKind::Env)
        {
            push_env(
                &agreement.binds.key,
                EnvValue::Plain(agreement.binds.accepted_value.clone()),
            )?;
        }
    }
    // Le pack déposé (HRT-124) : le chemin FIXE du pack, dans le dossier des packs, passé par la variable que la
    // fiche nomme pour son genre.
    if let Some(genre) = request.pack {
        let way = file.mods.as_ref().and_then(|m| m.pack.as_ref());
        let declared = way.and_then(|w| w.genre.iter().find(|g| g.kind == genre));
        let (Some(way), Some(declared)) = (way, declared) else {
            return Err(TranslateError::PackNotOffered);
        };
        if !variant.is_some_and(|v| declared.variants.iter().any(|allowed| allowed == v)) {
            return Err(TranslateError::PackVariantMismatch);
        }
        let target = file
            .folder
            .iter()
            .find(|d| d.id == way.folder)
            .map(|d| d.target.trim_end_matches('/'))
            .ok_or(TranslateError::PackNotOffered)?;
        push_env(
            &declared.env,
            EnvValue::Plain(format!("{target}/{}", pack_file_name(genre))),
        )?;
    }
    let mut command: Vec<String> = Vec::new();
    for r in &resolved {
        let Some(setting) = fiche.setting(&r.id) else {
            continue;
        };
        let Some(channel) = fiche.channel(&r.channel) else {
            continue;
        };
        let Some(value) = &r.value else { continue };
        match channel.kind {
            ChannelKind::Env => {
                let v = match value {
                    ResolvedValue::Plain(p) => EnvValue::Plain(p.clone()),
                    ResolvedValue::Secret(s) => {
                        EnvValue::Secret(Secret::new(s.expose().to_owned()))
                    }
                };
                push_env(&r.key, v)?;
            }
            ChannelKind::Args => {
                let (Some(arg), ResolvedValue::Plain(text)) = (&setting.arg, value) else {
                    // Un secret en argument est impossible (refusé au chargement) : défense en profondeur.
                    return Err(TranslateError::ArgumentRefused {
                        id: r.id.clone(),
                        character: '*',
                    });
                };
                match arg.form {
                    ArgForm::FlagIfTrue => {
                        let on = matches!(&setting.spec, super::loading::model::ValueSpec::Bool { on, .. } if on == text);
                        if on {
                            command.push(arg.flag.clone());
                        }
                    }
                    ArgForm::FlagValue => {
                        let numeric =
                            matches!(&setting.spec, super::loading::model::ValueSpec::Int { .. });
                        // Défense en profondeur, sans exemption : un entier est revalidé comme entier
                        // (le signe `-` d'un entier ne nomme pas une option), tout le reste par l'alphabet.
                        let refused = if numeric {
                            super::loading::model::validate_value(&setting.spec, text)
                                .err()
                                .map(|_| {
                                    text.chars()
                                        .find(|c| !c.is_ascii_digit() && *c != '-')
                                        .unwrap_or('#')
                                })
                        } else {
                            first_refused_char(Charset::ArgSafe, text)
                        };
                        if let Some(character) = refused {
                            return Err(TranslateError::ArgumentRefused {
                                id: r.id.clone(),
                                character,
                            });
                        }
                        command.push(arg.flag.clone());
                        command.push(text.clone());
                    }
                }
            }
            ChannelKind::File | ChannelKind::Unknown => {}
        }
    }

    // Fichiers de réglages à créer.
    let mut files: Vec<FileDraft> = Vec::new();
    for channel in file
        .channel
        .iter()
        .filter(|c| c.kind == ChannelKind::File && applies(&c.only_variants, variant))
    {
        let (Some(folder), Some(path), Some(mode)) = (&channel.folder, &channel.path, channel.mode)
        else {
            continue;
        };
        let Some(format) = format_for(channel) else {
            continue;
        };
        let mut holds_secret = false;
        let pairs: Vec<(String, String)> = resolved
            .iter()
            .filter(|r| r.channel == channel.id)
            .filter_map(|r: &Resolved| {
                r.value.as_ref().map(|v| {
                    holds_secret |= matches!(v, ResolvedValue::Secret(_));
                    (r.key.clone(), v.expose().to_owned())
                })
            })
            .collect();
        let content = format.create(&pairs).map_err(|e: Refused| {
            let _ = e;
            TranslateError::FileValueRefused {
                channel: channel.id.clone(),
            }
        })?;
        let text = String::from_utf8(content).map_err(|_| TranslateError::FileValueRefused {
            channel: channel.id.clone(),
        })?;
        files.push(FileDraft {
            channel: channel.id.clone(),
            folder: folder.clone(),
            path: path.clone(),
            mode,
            content: Secret::new(text),
            holds_secret,
        });
    }

    let stop = stop_plan(fiche);
    let stdin_open = declares_orders(fiche);
    let mut sealed: Vec<String> = file
        .secret
        .iter()
        .map(|s| format!("gen:{}", s.id))
        .collect();
    for r in &resolved {
        if !r.imposed && matches!(r.value, Some(ResolvedValue::Secret(_))) {
            sealed.push(format!("setting:{}", r.id));
        }
    }

    // FIX:01M8KWQ4F841GC0XCAM7HX7R5C : l'image suit la version du jeu (Java 8 pour Forge 1.12.2) ; version illisible
    // (`LATEST`, instantané) ou au-delà de l'échelle : l'étiquette de la variante ou de la fiche (la plus récente).
    // (docs/bugs/FIX-01M8KWQ4F841GC0XCAM7HX7R5C.md, BR-FICHE-067)
    let chosen = variant.and_then(|id| file.variant.iter().find(|v| v.id == id));
    let by_version = file
        .image_by_game_version
        .as_ref()
        .filter(|_| chosen.is_some_and(|v| v.image_by_game_version))
        .and_then(|ladder| {
            let version = env.iter().find(|e| e.name == ladder.env)?;
            super::image_ladder::step_for(&ladder.step, version.value.expose())
        });
    let image_tag = by_version.map_or_else(
        || {
            chosen
                .and_then(|v| v.image_tag.clone())
                .unwrap_or_else(|| file.image.tag.clone())
        },
        |step| step.tag.clone(),
    );
    let image_digest = by_version.map_or_else(
        || {
            chosen
                .and_then(|v| v.image_digest.clone())
                .or_else(|| file.image.digest.clone())
        },
        |step| Some(step.digest.clone()),
    );

    Ok(ServiceSpecDraft {
        fiche_id: file.id.clone(),
        fiche_version: file.version,
        fiche_digest: fiche.digest_hex(),
        variant: variant.map(str::to_owned),
        image_repository: file.image.repository.clone(),
        image_tag,
        image_digest,
        game_updates: file.image.game_updates,
        owner_uid: file.owner.uid,
        owner_gid: file.owner.gid,
        ports,
        folders,
        env,
        command,
        files,
        stdin_open,
        stop,
        agreements: file.agreement.iter().map(|a| a.id.clone()).collect(),
        sealed,
        settings,
        pack: request.pack,
    })
}

// ---- Validateur du déploiement ordinaire : l'interface attendue -----------------------------------------------

/// Ce que le déploiement ordinaire exige d'une description. Le vrai validateur existe depuis HRT-68 :
/// `domain::services::deploy::OrdinaryDeployment`, qui applique les MÊMES fonctions que le déploiement fait à la
/// main (nom et version de l'image, variables, ports, dossiers, commande), pour que la description d'une fiche
/// soit refusée par les mêmes règles. HRT-101 l'a branché (`domain::services::from_fiche`) ; ce fichier n'en tient aucune copie.
pub trait DeploymentValidator {
    fn validate(&self, spec: &ServiceSpecDraft) -> Result<(), String>;
}
/// Ce que change, dans les variables et la commande d'un service de fiche, un changement de réponses (HRT-266,
/// BR-JEU-035). La fiche est traduite DEUX fois, avant et après, avec le même contexte ; seule la différence est
/// rendue. Les secrets tirés à l'installation (mots de passe générés) ne sont pas connus ici : ils sont remplacés par
/// la même valeur de remplissage des deux côtés, donc ils ne figurent jamais dans la différence et le service garde
/// les siens. Un contexte inconnu après l'installation (monde repris, pack déposé) est compté de la même façon des
/// deux côtés.
#[derive(Default, PartialEq, Eq)]
pub struct GameDiff {
    /// Variable à poser (`Some`) ou à retirer (`None`).
    pub env: Vec<(String, Option<String>)>,
    /// La nouvelle commande, seulement quand elle diffère.
    pub command: Option<Vec<String>>,
}

impl std::fmt::Debug for GameDiff {
    /// Des nombres seulement : une valeur de variable ou un élément de commande peut être un secret.
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.debug_struct("GameDiff")
            .field("env", &self.env.len())
            .field("command", &self.command.is_some())
            .finish()
    }
}

/// Le contexte de l'installation que la description garde.
pub struct GameContext<'a> {
    pub variant: Option<&'a str>,
    /// Identifiants des ports de la fiche que le service publie, avec le port choisi.
    pub host_ports: &'a BTreeMap<String, u16>,
}

pub fn game_diff(
    fiche: &Fiche,
    context: &GameContext<'_>,
    before: &BTreeMap<String, String>,
    after: &BTreeMap<String, String>,
) -> Result<GameDiff, TranslateError> {
    let agreements: BTreeSet<String> = fiche.file.agreement.iter().map(|a| a.id.clone()).collect();
    let optional: BTreeSet<String> = context.host_ports.keys().cloned().collect();
    let generated: BTreeMap<String, Secret> = fiche
        .file
        .secret
        .iter()
        .map(|secret| {
            (
                secret.id.clone(),
                Secret::new("a".repeat(secret.length as usize)),
            )
        })
        .collect();
    let draft = |answers: &BTreeMap<String, String>| {
        translate(
            fiche,
            &Request {
                variant: context.variant,
                answers,
                agreements: &agreements,
                host_ports: context.host_ports,
                optional_ports: &optional,
                generated: &generated,
                world_imported: false,
                pack: None,
            },
        )
    };
    let (old, new) = (draft(before)?, draft(after)?);
    let value_of = |env: &[EnvDraft], name: &str| {
        env.iter()
            .find(|e| e.name == name)
            .map(|e| e.value.expose().to_owned())
    };
    let mut names: Vec<&str> = old
        .env
        .iter()
        .chain(new.env.iter())
        .map(|e| e.name.as_str())
        .collect();
    names.sort_unstable();
    names.dedup();
    let mut diff = GameDiff::default();
    for name in names {
        let (was, now) = (value_of(&old.env, name), value_of(&new.env, name));
        if was != now {
            diff.env.push((name.to_owned(), now));
        }
    }
    if old.command != new.command {
        diff.command = Some(new.command);
    }
    Ok(diff)
}
