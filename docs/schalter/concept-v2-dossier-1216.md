# concept:v2_dossier_1216

**Profil** : kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen).

**Clé** : `read_from["concept:v2_dossier_1216"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → rien n'appelle `src/modules/v2/dossier/` ; aucun écran n'importe ce module (banc de pureté
`dossier/__tests__/reinheit.test.js`), l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration.

**Ce que fait la clé** : ouvre le dossier d'engagement V2 (lot T-A, concept V2 ch. 05, 09, 16.3) : relations datées
aller-retour, propagation sans boucle, identité, segments communs des alertes, décision et trace d'opérations idempotente.
Les lecteurs (`lesen/`) reçoivent ce que l'app a déjà lu et n'importent rien de l'app (banc keine-lohn).

**Aucune UI**. Rapport : `docs/v2-1216/rapports/T-A.md`.
