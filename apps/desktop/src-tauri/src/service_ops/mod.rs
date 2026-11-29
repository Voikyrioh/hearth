//! Le suivi des opérations de service depuis le client (HRT-84, ADR-0045) : `dto` (types sérialisés, copie
//! fidèle de `hearth_proto::api::service_ops`, rien de sensible), `book` (les opérations en cours de
//! chaque serveur et les issues pas encore annoncées, rejouées à l'abonnement, ADR-0013 point 3),
//! `service` (la décision, un acte confirmé), `lifecycle` (démarrer, arrêter, redémarrer : trois actes
//! confirmés, HRT-65), `backups` et `backups_dto` (les sauvegardes d'un service : liste, estimation, créer, vérifier, supprimer, éléments
//! ignorés, HRT-98), `delete` et `delete_dto` (supprimer un service : la consultation de la fenêtre et l'acte,
//! HRT-86), `deploy` et `deploy_dto` (déployer une image, annuler son opération, consulter le formulaire et
//! lire les bornes de la machine, HRT-69) et `commands` (lister, acquitter, décider, piloter). Les seules commandes
//! qui créent ou annulent une opération sont celles de `deploy` (déployer, annuler) et de `lifecycle` (démarrer, arrêter, redémarrer) : chacune est un acte
//! confirmé, jamais rejoué.

pub mod backups;
pub mod backups_dto;
pub mod book;
pub mod catalog;
pub mod catalog_dto;
pub mod commands;
pub mod console;
pub mod console_dto;
pub mod delete;
pub mod delete_dto;
pub mod deploy;
pub mod deploy_dto;
pub mod dto;
pub mod game_settings;
pub mod game_settings_dto;
pub mod game_view;
pub mod game_view_dto;
pub mod lifecycle;
pub mod mods;
pub mod mods_dto;
pub mod pack;
pub mod pack_dto;
pub mod public_address;
pub mod recreate;
pub mod recreate_dto;
pub mod service;
pub mod worlds;
pub mod worlds_dto;
