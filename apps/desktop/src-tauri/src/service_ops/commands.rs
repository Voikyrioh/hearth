//! Commandes du suivi des opérations de service exposées à l'interface (liste blanche : `build.rs` et
//! `capabilities/default.json`). UNE commande par geste (ADR-0016), aucun paramètre libre : ni route, ni
//! méthode. Celles qui agissent sont la décision, les trois gestes de pilotage (HRT-65), le déploiement d'une image et
//! l'annulation de son opération (HRT-69), des actes d'administration confirmés ; les deux autres (consultation du
//! formulaire, bornes de la machine) sont des lectures.

use std::sync::Arc;

use hearth_link::domain::secret::Secret;
use hearth_link::domain::server::ServerId;
use tauri::State;

use super::backups;
use super::backups_dto::{
    BackupCreateOutcome, BackupDeleteOutcome, BackupPreviewOutcome, BackupRequestDto,
    BackupSettingsDto, BackupSettingsOutcome, BackupVerifyOutcome, BackupsOutcome,
};
use super::catalog;
use super::catalog_dto::{CatalogDto, FicheInstallRequestDto, FicheLinkKind, FicheReadDto};
use super::console;
use super::console_dto::{ConsoleOutcome, ConsoleSendOutcome, PlayersOutcome};
use super::delete;
use super::delete_dto::{DeleteOutcome, DeletePreviewOutcome, DeleteRequestDto};
use super::deploy;
use super::deploy_dto::{
    CancelOutcome, DeployCheckDto, DeployCheckInputDto, DeployOutcome, DeployRequestDto,
    EngineCapacityDto,
};
use super::dto::{DecisionOutcome, OperationChoiceDto, ServiceOperationEvent};
use super::game_settings;
use super::game_settings_dto::{
    AnalyzeOutcomeDto, SaveOutcome, SaveSettingsRequestDto, SettingsReadDto,
};
use super::game_view;
use super::game_view_dto::{GameReadDto, GameSecretDto};
use super::lifecycle::{self, GestureDto, LifecycleOutcome};
use super::mods;
use super::mods_dto::{
    BackupModsOutcome, ModsApplyDto, ModsApplyOutcome, ModsCheckOutcome, ModsOutcome,
    OperationTailOutcome,
};
use super::pack;
use super::pack_dto::PackCheckOutcome;
use super::public_address::{self, PublicAddressOutcome};
use super::recreate;
use super::recreate_dto::{DriftKindDto, DriftReadOutcome, RecreateOutcome};
use super::service;
use super::worlds;
use super::worlds_dto::{WorldInspectReadDto, WorldRefDto, WorldsReadDto};
use crate::link::LinkRuntime;
use crate::link_dto::LinkFailure;

type Runtime_<'a> = State<'a, Arc<LinkRuntime>>;

/// Les opérations en cours de chaque serveur et les issues pas encore annoncées, sans lecture réseau : une
/// par événement, que l'interface rejoue à son abonnement (ADR-0013 point 3).
#[tauri::command]
#[specta::specta]
pub async fn list_service_operations(
    link: Runtime_<'_>,
) -> Result<Vec<ServiceOperationEvent>, LinkFailure> {
    Ok(link.service_operations())
}

/// L'interface a annoncé l'issue de ces opérations : elles ne sont plus rejouées (BR-RESIL-010).
#[tauri::command]
#[specta::specta]
pub async fn ack_service_operations(
    link: Runtime_<'_>,
    server_id: String,
    op_ids: Vec<String>,
) -> Result<(), LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    link.ack_service_operations(id.as_str(), &op_ids);
    Ok(())
}

/// Décide d'une opération qui attend le compte (`BR-SVC-029`, `BR-EDIT-031`) : un acte d'administration,
/// mot de passe redemandé à chaque réponse. Jamais rejoué : un résultat inconnu se lit sur le flux. Sans le
/// droit « gérer les services » : `MissingServicesRight`.
#[tauri::command]
#[specta::specta]
pub async fn decide_service_operation(
    link: Runtime_<'_>,
    server_id: String,
    op_id: String,
    choice: OperationChoiceDto,
    admin_password: Option<String>,
) -> Result<DecisionOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    let admin_password = admin_password.map(Secret::new);
    service::decide(link.manager(), &id, &op_id, choice, admin_password.as_ref()).await
}

/// Un geste de pilotage d'un service (HRT-65, BR-LIFE-016) : un acte d'administration confirmé, couvert par
/// l'élévation de cinq minutes. L'agent répond `202` : l'issue ne se lit jamais ici, elle arrive par le suivi
/// des opérations. Jamais rejoué : un résultat inconnu se lit sur le flux. Sans le droit « gérer les
/// services » : `MissingServicesRight`.
async fn gesture(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
    gesture: GestureDto,
    admin_password: Option<String>,
) -> Result<LifecycleOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    let admin_password = admin_password.map(Secret::new);
    lifecycle::act(link.manager(), &id, &key, gesture, admin_password.as_ref()).await
}

/// Démarre un service (`POST /services/{key}/start`).
#[tauri::command]
#[specta::specta]
pub async fn service_start(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
    admin_password: Option<String>,
) -> Result<LifecycleOutcome, LinkFailure> {
    gesture(link, server_id, key, GestureDto::Start, admin_password).await
}

/// Arrête un service (`POST /services/{key}/stop`).
#[tauri::command]
#[specta::specta]
pub async fn service_stop(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
    admin_password: Option<String>,
) -> Result<LifecycleOutcome, LinkFailure> {
    gesture(link, server_id, key, GestureDto::Stop, admin_password).await
}

/// Redémarre un service (`POST /services/{key}/restart`).
#[tauri::command]
#[specta::specta]
pub async fn service_restart(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
    admin_password: Option<String>,
) -> Result<LifecycleOutcome, LinkFailure> {
    gesture(link, server_id, key, GestureDto::Restart, admin_password).await
}

/// De quoi bâtir la fenêtre « Supprimer {nom} ? » (`GET /services/{key}/delete-preview`) : une CONSULTATION, rien n'est
/// écrit ni journalisé (BR-DEL-009 : la mesure des dossiers dure 10 secondes au plus). Les chemins des dossiers ne
/// sortent que vers les comptes qui ont le droit de gérer les services ; sans le droit : `MissingServicesRight`.
#[tauri::command]
#[specta::specta]
pub async fn delete_preview(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
) -> Result<DeletePreviewOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    delete::preview(link.manager(), &id, &key).await
}

/// Supprime un service (`DELETE /services/{key}`) : un acte d'administration confirmé, JAMAIS couvert par
/// l'élévation (le mot de passe à chaque fois, BR-DEL-012). Par défaut rien n'est perdu : les données ne partent que
/// sur la case cochée et le nom retapé (BR-DEL-005, BR-DEL-011). L'agent répond `202` : l'issue ne se lit jamais ici,
/// elle arrive par le suivi des opérations. Jamais rejoué : un résultat inconnu se lit sur le flux (BR-DEL-023). Sans
/// le droit « gérer les services » : `MissingServicesRight`.
#[tauri::command]
#[specta::specta]
pub async fn delete_service(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
    deletion: DeleteRequestDto,
    admin_password: Option<String>,
) -> Result<DeleteOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    let admin_password = admin_password.map(Secret::new);
    delete::delete(link.manager(), &id, &key, deletion, admin_password.as_ref()).await
}

/// La liste des sauvegardes d'un service créé par Hearth (`GET /services/{key}/backups`, HRT-98) : une LECTURE, ouverte à
/// tout compte. Les chemins sont ceux du service ; la note d'un compte est un texte à montrer tel quel (jamais du HTML).
#[tauri::command]
#[specta::specta]
pub async fn list_backups(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
) -> Result<BackupsOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    backups::list(link.manager(), &id, &key).await
}

/// De quoi bâtir la fenêtre de création d'une sauvegarde (`POST …/backups/preview`) : une CONSULTATION, rien n'est
/// écrit ni journalisé (BR-BACKUP-009 : l'estimation de la taille dure 60 secondes au plus).
#[tauri::command]
#[specta::specta]
pub async fn backup_preview(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
) -> Result<BackupPreviewOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    backups::preview(link.manager(), &id, &key).await
}

/// Crée une sauvegarde (`POST …/backups`, acte `BackupCreate`) : un acte d'administration confirmé, couvert par
/// l'élévation. L'agent répond `202` : l'issue ne se lit jamais ici, elle arrive par le suivi des opérations. Jamais
/// rejoué. Ni la note ni un chemin ne sont signés. Sans le droit « gérer les services » : `MissingServicesRight`.
#[tauri::command]
#[specta::specta]
pub async fn create_backup(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
    backup: BackupRequestDto,
    admin_password: Option<String>,
) -> Result<BackupCreateOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    let admin_password = admin_password.map(Secret::new);
    backups::create(link.manager(), &id, &key, backup, admin_password.as_ref()).await
}

/// Relit l'archive d'une sauvegarde et la juge (`POST /backups/{id}/verify`, BR-BACKUP-013) : une consultation.
#[tauri::command]
#[specta::specta]
pub async fn verify_backup(
    link: Runtime_<'_>,
    server_id: String,
    backup_id: String,
) -> Result<BackupVerifyOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    backups::verify(link.manager(), &id, &backup_id).await
}

/// Supprime une sauvegarde (`DELETE /backups/{id}`) : un acte JAMAIS couvert par l'élévation (le mot de passe à chaque
/// fois, BR-BACKUP-027). Jamais rejoué.
#[tauri::command]
#[specta::specta]
pub async fn delete_backup(
    link: Runtime_<'_>,
    server_id: String,
    backup_id: String,
    admin_password: Option<String>,
) -> Result<BackupDeleteOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    let admin_password = admin_password.map(Secret::new);
    backups::delete(link.manager(), &id, &backup_id, admin_password.as_ref()).await
}

/// Enregistre les éléments ignorés d'un service (`PUT …/backup-settings`, BR-BACKUP-003) : un acte couvert par
/// l'élévation. Jamais rejoué.
#[tauri::command]
#[specta::specta]
pub async fn save_backup_settings(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
    settings: BackupSettingsDto,
    admin_password: Option<String>,
) -> Result<BackupSettingsOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    let admin_password = admin_password.map(Secret::new);
    backups::save_settings(link.manager(), &id, &key, settings, admin_password.as_ref()).await
}

/// La liste des mods d'un serveur Minecraft (`GET /services/{key}/mods`, HRT-260) : une LECTURE ouverte à tout compte.
/// Un gros serveur se lit en plusieurs fois (`unread`) : l'interface relit.
#[tauri::command]
#[specta::specta]
pub async fn list_mods(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
) -> Result<ModsOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    mods::list(link.manager(), &id, &key).await
}

/// Juge des dépôts de la zone d'attente contre les mods du service (`POST …/mods/check`) : une CONSULTATION, rien
/// n'est écrit sur le service. Les identifiants sont ceux des transferts de l'interface.
#[tauri::command]
#[specta::specta]
pub async fn check_mods(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
    deposits: Vec<String>,
) -> Result<ModsCheckOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    mods::check(link.manager(), &id, &key, &deposits).await
}

/// Applique un lot de mods (`POST …/mods/apply`, acte `ModsApply`) : un acte d'administration JAMAIS couvert par
/// l'élévation (le mot de passe à chaque fois, BR-MOD-031). L'agent répond `202` : l'issue arrive par le suivi des
/// opérations. Jamais rejoué.
#[tauri::command]
#[specta::specta]
pub async fn apply_mods(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
    batch: ModsApplyDto,
    admin_password: Option<String>,
) -> Result<ModsApplyOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    let admin_password = admin_password.map(Secret::new);
    mods::apply(link.manager(), &id, &key, batch, admin_password.as_ref()).await
}

/// La liste des mods d'une sauvegarde (`GET …/backups/{id}/mods`, HRT-294), avec la comparaison aux mods actuels si
/// `compare` : une lecture.
#[tauri::command]
#[specta::specta]
pub async fn read_backup_mods(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
    backup_id: String,
    compare: bool,
) -> Result<BackupModsOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    mods::backup_mods(link.manager(), &id, &key, &backup_id, compare).await
}

/// Les dernières lignes du journal d'une opération de service et la cause reconnue (`GET /operations/services/{id}/tail`).
#[tauri::command]
#[specta::specta]
pub async fn read_operation_tail(
    link: Runtime_<'_>,
    server_id: String,
    operation_id: String,
) -> Result<OperationTailOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    mods::tail(link.manager(), &id, &operation_id).await
}

/// Ce que la console d'un service permet (`GET /services/{key}/console`, HRT-291) : rien n'est envoyé au jeu.
#[tauri::command]
#[specta::specta]
pub async fn describe_console(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
) -> Result<ConsoleOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    console::describe(link.manager(), &id, &key).await
}

/// Les joueurs connectés d'un service (`GET /services/{key}/players`) : une lecture ouverte à tout compte.
#[tauri::command]
#[specta::specta]
pub async fn read_players(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
) -> Result<PlayersOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    console::players(link.manager(), &id, &key).await
}

/// Envoie UNE commande à la console du jeu (`POST …/console`, acte `ConsoleCommand`) : le mot de passe suit la classe
/// (toujours pour une commande sensible) et l'état de confiance. Jamais rejoué ; le texte n'est ni gardé ni tracé.
#[tauri::command]
#[specta::specta]
pub async fn send_console(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
    command: String,
    command_class: u8,
    admin_password: Option<String>,
) -> Result<ConsoleSendOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    let admin_password = admin_password.map(Secret::new);
    console::send(
        link.manager(),
        &id,
        &key,
        command,
        command_class,
        admin_password.as_ref(),
    )
    .await
}

/// Les constats du formulaire de déploiement sur le nom, les ports et l'image (`POST /deployments/check`) : une
/// CONSULTATION, ni suivi ni journal (BR-DEPLOY-033), jamais un secret. Hors « Connecté » : `NotConnected`.
#[tauri::command]
#[specta::specta]
pub async fn deploy_check(
    link: Runtime_<'_>,
    server_id: String,
    input: DeployCheckInputDto,
) -> Result<DeployCheckDto, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    deploy::check(link.manager(), &id, input).await
}

/// Déploie une image (`POST /deployments`) : un acte d'administration confirmé, JAMAIS couvert par l'élévation
/// (le mot de passe à chaque fois). L'agent répond `202` : l'issue ne se lit jamais ici, elle arrive par le suivi
/// des opérations. Jamais rejoué : un résultat inconnu se lit sur le flux (BR-DEPLOY-028). La valeur d'une variable,
/// son nom et la commande ne sont ni tracés ni gardés. Sans le droit « gérer les services » :
/// `MissingServicesRight`.
#[tauri::command]
#[specta::specta]
pub async fn deploy_service(
    link: Runtime_<'_>,
    server_id: String,
    deployment: DeployRequestDto,
    admin_password: Option<String>,
) -> Result<DeployOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    let admin_password = admin_password.map(Secret::new);
    deploy::deploy(link.manager(), &id, deployment, admin_password.as_ref()).await
}

/// Annule une opération de service avant son point de non-retour (`DELETE /operations/services/{id}`) : un acte
/// d'administration confirmé, couvert par l'élévation. Jamais rejoué.
#[tauri::command]
#[specta::specta]
pub async fn cancel_service_operation(
    link: Runtime_<'_>,
    server_id: String,
    op_id: String,
    admin_password: Option<String>,
) -> Result<CancelOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    let admin_password = admin_password.map(Secret::new);
    deploy::cancel(link.manager(), &id, &op_id, admin_password.as_ref()).await
}

/// Les bornes des curseurs de ressources et la part de la machine déjà engagée (`GET /engine/capacity`,
/// BR-DEPLOY-038) : une lecture.
#[tauri::command]
#[specta::specta]
pub async fn read_engine_capacity(
    link: Runtime_<'_>,
    server_id: String,
) -> Result<EngineCapacityDto, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    deploy::capacity(link.manager(), &id).await
}

/// Les fiches de serveurs de jeu que cet agent propose (`GET /catalog`) : une lecture, ouverte à tout compte,
/// jamais journalisée (BR-FICHE-001).
#[tauri::command]
#[specta::specta]
pub async fn read_catalog(
    link: Runtime_<'_>,
    server_id: String,
) -> Result<CatalogDto, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    catalog::list(link.manager(), &id).await
}

/// Le détail d'une fiche (`GET /catalog/{id}`), avec son empreinte. Une fiche que l'agent ne propose pas se lit
/// `unknown`, ce n'est pas une panne.
#[tauri::command]
#[specta::specta]
pub async fn read_fiche(
    link: Runtime_<'_>,
    server_id: String,
    fiche: String,
) -> Result<FicheReadDto, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    catalog::fiche(link.manager(), &id, &fiche).await
}

/// Les mondes que la fiche reconnaît dans les dossiers ouverts aux services (`GET /catalog/{id}/worlds`, HRT-106) : une
/// lecture, ni acte ni journal. Sans le droit « gérer les services » : `MissingServicesRight`.
#[tauri::command]
#[specta::specta]
pub async fn read_worlds(
    link: Runtime_<'_>,
    server_id: String,
    fiche: String,
) -> Result<WorldsReadDto, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    worlds::list(link.manager(), &id, &fiche).await
}

/// Inspecte un monde (`POST /catalog/{id}/worlds/inspect`, HRT-106) : une consultation, rien n'est écrit ; un monde
/// refusé se lit par son code, ce n'est pas une panne.
#[tauri::command]
#[specta::specta]
pub async fn inspect_world(
    link: Runtime_<'_>,
    server_id: String,
    fiche: String,
    world: WorldRefDto,
) -> Result<WorldInspectReadDto, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    worlds::inspect(link.manager(), &id, &fiche, world).await
}

/// Ce que l'agent lit dans un pack de mods déjà déposé dans sa zone d'attente (`POST /deployments/pack-check`) : une
/// CONSULTATION, ni acte ni journal. Le genre est lu par l'agent dans le contenu, jamais fourni par l'interface ; un
/// refus est rendu par un code fixe (BR-MOD-008, BR-MOD-016). Sans le droit « gérer les services » :
/// `MissingServicesRight`.
#[tauri::command]
#[specta::specta]
pub async fn inspect_pack(
    link: Runtime_<'_>,
    server_id: String,
    deposit: String,
) -> Result<PackCheckOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    pack::inspect(link.manager(), &id, &deposit).await
}

/// Installe un serveur de jeu depuis une fiche (`POST /deployments` avec un membre `source`) : le même acte
/// d'administration confirmé que le déploiement d'une image, JAMAIS couvert par l'élévation (le mot de passe à
/// chaque fois), jamais rejoué. La valeur d'une réponse (mot de passe du serveur, jeton) n'est ni tracée ni gardée.
/// Sans le droit « gérer les services » : `MissingServicesRight`.
#[tauri::command]
#[specta::specta]
pub async fn install_fiche(
    link: Runtime_<'_>,
    server_id: String,
    installation: FicheInstallRequestDto,
    admin_password: Option<String>,
) -> Result<DeployOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    let admin_password = admin_password.map(Secret::new);
    catalog::install(link.manager(), &id, installation, admin_password.as_ref()).await
}

/// Ouvre dans le navigateur de l'utilisateur une adresse que la FICHE porte (le contrat de licence, le site où créer un
/// jeton de serveur, la source d'un chiffre de l'éditeur). L'adresse n'est jamais fournie par la page : la coquille relit
/// la fiche chez l'agent et ne retient qu'une adresse que la garde de `browser` accepte. Hearth ne contacte jamais cette
/// adresse lui-même.
#[tauri::command]
#[specta::specta]
pub async fn open_fiche_link(
    link: Runtime_<'_>,
    server_id: String,
    fiche: String,
    kind: FicheLinkKind,
    key: String,
) -> Result<(), LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    match catalog::link(link.manager(), &id, &fiche, kind, &key).await? {
        Some(url) if crate::browser::open_in_browser(&url) => Ok(()),
        _ => Err(LinkFailure::Internal),
    }
}

/// Les réglages voulus et l'état du fichier d'un service de jeu (`GET /services/{key}/settings`) : une lecture, qui
/// exige le droit « gérer les services ». Un service sans réglages de jeu se lit `Absent`, jamais comme une panne.
#[tauri::command]
#[specta::specta]
pub async fn read_game_settings(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
) -> Result<SettingsReadDto, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    game_settings::read(link.manager(), &id, &key).await
}

/// Lit un texte collé (`POST /services/{key}/settings/analyze`) : une consultation, rien n'est écrit. Le texte peut
/// porter un mot de passe : il ne traverse que cet appel, n'est ni gardé ni tracé.
#[tauri::command]
#[specta::specta]
pub async fn analyze_game_settings(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
    text: String,
) -> Result<AnalyzeOutcomeDto, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    let text = Secret::new(text);
    game_settings::analyze(link.manager(), &id, &key, &text).await
}

/// Enregistre des réglages (`PUT /services/{key}/settings`) : un acte d'administration confirmé, couvert par
/// l'élévation de cinq minutes. L'agent ne redémarre rien ; redémarrer est `service_restart`. Jamais rejoué : un résultat
/// inconnu se relit sur le fichier. Une valeur peut être un mot de passe : elle ne traverse que cet appel.
#[tauri::command]
#[specta::specta]
pub async fn save_game_settings(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
    settings: SaveSettingsRequestDto,
    admin_password: Option<String>,
) -> Result<SaveOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    let admin_password = admin_password.map(Secret::new);
    game_settings::save(link.manager(), &id, &key, settings, admin_password.as_ref()).await
}

/// Change l'adresse que le propriétaire donne à ses joueurs (`PUT /services/{key}/spec`, HRT-215) : la modification
/// d'un service qui ne change que cette adresse (`""` l'efface), un acte d'administration confirmé, JAMAIS couvert par
/// l'élévation, jamais rejoué. Sans le droit « gérer les services » : `MissingServicesRight`.
#[tauri::command]
#[specta::specta]
pub async fn set_public_address(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
    address: String,
    admin_password: Option<String>,
) -> Result<PublicAddressOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    let admin_password = admin_password.map(Secret::new);
    public_address::set(link.manager(), &id, &key, &address, admin_password.as_ref()).await
}

/// L'écart frais d'un service (`GET /services/{key}/spec`, HRT-306) : sa révision, sa forme et ses champs, de quoi
/// bâtir le dialogue « Recréer le service ». Une lecture : jamais une variable, une commande ni une réponse de fiche.
#[tauri::command]
#[specta::specta]
pub async fn service_drift_read(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
) -> Result<DriftReadOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    recreate::read(link.manager(), &id, &key).await
}

/// Recrée le service (`PUT /services/{key}/spec`, changement vide, HRT-306) d'après la révision et l'écart que le
/// dialogue a montrés : un acte d'administration confirmé, JAMAIS couvert par l'élévation, jamais rejoué. Sans le droit
/// « gérer les services » : `MissingServicesRight`.
#[tauri::command]
#[specta::specta]
pub async fn service_recreate(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
    base_rev: u32,
    seen_drift: DriftKindDto,
    admin_password: Option<String>,
) -> Result<RecreateOutcome, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    let admin_password = admin_password.map(Secret::new);
    recreate::recreate(
        link.manager(),
        &id,
        &key,
        base_rev,
        seen_drift,
        admin_password.as_ref(),
    )
    .await
}

/// Ce que le détail d'un serveur de jeu montre (`GET /services/{key}/game`) : la fiche, la façon d'arrêter, les ports
/// publiés, le mot de passe oui ou non. Une lecture ouverte à tout compte. Un service qui n'est pas un serveur de jeu
/// créé depuis une fiche se lit `Absent`, jamais comme une panne.
#[tauri::command]
#[specta::specta]
pub async fn read_game_view(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
) -> Result<GameReadDto, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    game_view::read(link.manager(), &id, &key).await
}

/// Le mot de passe du serveur de jeu (`GET /services/{key}/game-secret`, `BR-JEU-025`) : une lecture réservée au droit
/// « gérer les services », consignée au journal sans la valeur. La valeur est rendue à l'appelant et à lui seul : la
/// coquille ne la garde pas, ne la trace pas, ne la met pas dans un événement. Hors « Connecté » : `NotConnected`.
#[tauri::command]
#[specta::specta]
pub async fn reveal_game_password(
    link: Runtime_<'_>,
    server_id: String,
    key: String,
) -> Result<GameSecretDto, LinkFailure> {
    let id = ServerId::parse(&server_id).map_err(|_| LinkFailure::UnknownServer)?;
    game_view::reveal(link.manager(), &id, &key).await
}
