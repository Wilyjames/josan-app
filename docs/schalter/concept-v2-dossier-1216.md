# concept:v2_dossier_1216

**Profil** : kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen).

**Clé** : `read_from["concept:v2_dossier_1216"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → rien n'appelle `src/modules/v2/dossier/` ; aucun écran n'importe ce module (banc de pureté
`dossier/__tests__/reinheit.test.js`), l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration.

**Ce que fait la clé** : ouvre le dossier d'engagement V2 (lot T-A, concept V2 ch. 05, 09, 16.3) : relations datées
aller-retour, propagation sans boucle, identité, segments communs des alertes, décision et trace d'opérations idempotente.
Les lecteurs (`lesen/`) reçoivent ce que l'app a déjà lu et n'importent rien de l'app (banc keine-lohn).

**Aucune UI**. Rapport : `docs/v2-1216/rapports/T-A.md`.

## Voreinstellung (§2bis, C2-EINSTELLEN-B, lot 23, 18.12.2026)

**Empfehlung: an.** Fichier voisin `src/modules/v2/dossier/voreinstellung.js` (ajout seulement ; entscheidung.js inchangé) :
- délai d'opposition du choix (14.1) : `jetzt` + **24 Std.** — `EINSPRUCH_STUNDEN` (`autonomie/zulaessigkeit.js:41`), concept 14.6 niveau 4 ;
- horizon de contrôle de la vérification (14.1) : **24 Std.** — `HORIZONTE « 24h »` (`zeit/zeitachse.js:28`), concept 13.1.

Volontairement sans défaut : plafond de coût `kostenGrenze` (argent = décision humaine → « Kein Kostenrahmen im Mandat ») ;
fenêtre élargie d'`einsatzDossier` (aucune nuit déduite d'office, concept 9.1).
Banc : `src/modules/v2/__tests__/einstellen-b-1219.test.js`. Lohn/Projekte : manuell, auf Wunsch des Chefs.
