//! Étiquette de l'image d'un jeu choisie selon la version du jeu (FIX:01M8KWQ4F841GC0XCAM7HX7R5C, BR-FICHE-067).
//!
//! Pur : aucune E/S. Un serveur Minecraft ancien exige une Java ancienne (Forge 1.12.2 ne démarre pas sous Java 9 et
//! plus : `ClassCastException` du chargeur de classes de `launchwrapper`), un récent exige une Java récente. La fiche
//! déclare une échelle de marches ordonnées (`up_to` inclus) ; la première marche qui couvre la version donne
//! l'étiquette et l'empreinte.

use super::schema::fiche::ImageStep;

/// Les composantes numériques d'une version « 1.12.2 » ou « 1.21 ». Jamais un instantané (`24w14a`), une
/// préversion (`1.20.1-pre1`), `LATEST` ou un texte vide : ceux-là ne sont pas lus (`None`).
pub fn parse_version(text: &str) -> Option<Vec<u32>> {
    let parts: Vec<&str> = text.trim().split('.').collect();
    if parts.len() < 2 || parts.len() > 3 {
        return None;
    }
    parts
        .iter()
        .map(|p| {
            if p.is_empty() || p.len() > 4 || !p.bytes().all(|b| b.is_ascii_digit()) {
                None
            } else {
                p.parse::<u32>().ok()
            }
        })
        .collect()
}

/// `version` est couverte par la marche `up_to` : on compare autant de composantes que `up_to` en a (`1.21` couvre
/// toute la 1.21.x), les composantes manquantes de la version valant 0.
fn covered(version: &[u32], up_to: &[u32]) -> bool {
    let cut: Vec<u32> = (0..up_to.len())
        .map(|i| version.get(i).copied().unwrap_or(0))
        .collect();
    cut.as_slice() <= up_to
}

/// La marche de l'échelle qui sert `version`. `None` : version illisible ou au-delà de la dernière marche ; l'appelant
/// garde alors l'étiquette de la variante ou de la fiche (comportement conservateur : la plus récente).
pub fn step_for<'a>(steps: &'a [ImageStep], version: &str) -> Option<&'a ImageStep> {
    let version = parse_version(version)?;
    steps
        .iter()
        .find(|s| parse_version(&s.up_to).is_some_and(|up_to| covered(&version, &up_to)))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn ladder() -> Vec<ImageStep> {
        [
            ("1.16.5", "java8"),
            ("1.20.4", "java17"),
            ("1.21", "java21"),
        ]
        .iter()
        .map(|(up_to, tag)| ImageStep {
            up_to: (*up_to).into(),
            tag: (*tag).into(),
            digest: format!("sha256:{}", "a".repeat(64)),
        })
        .collect()
    }

    fn tag(version: &str) -> Option<String> {
        step_for(&ladder(), version).map(|s| s.tag.clone())
    }

    #[test]
    fn the_boundaries_pick_the_java_the_game_needs() {
        assert_eq!(tag("1.12.2").as_deref(), Some("java8"));
        assert_eq!(tag("1.16.5").as_deref(), Some("java8"));
        assert_eq!(tag("1.17").as_deref(), Some("java17"));
        assert_eq!(tag("1.17.1").as_deref(), Some("java17"));
        assert_eq!(tag("1.18").as_deref(), Some("java17"));
        assert_eq!(tag("1.20.4").as_deref(), Some("java17"));
        assert_eq!(tag("1.20.5").as_deref(), Some("java21"));
        assert_eq!(tag("1.20.6").as_deref(), Some("java21"));
        assert_eq!(tag("1.21").as_deref(), Some("java21"));
        assert_eq!(tag("1.21.4").as_deref(), Some("java21"));
        assert_eq!(tag("1.7.10").as_deref(), Some("java8"));
    }

    #[test]
    fn beyond_the_last_step_gives_no_step() {
        assert_eq!(tag("1.22"), None);
        assert_eq!(tag("26.3"), None);
    }

    #[test]
    fn an_unreadable_version_gives_no_step() {
        for unreadable in [
            "LATEST",
            "latest",
            "",
            "SNAPSHOT",
            "24w14a",
            "1.20.1-pre1",
            "1",
            "1.2.3.4",
            "1..2",
            "a.b",
        ] {
            assert_eq!(tag(unreadable), None, "{unreadable:?}");
        }
    }
}
