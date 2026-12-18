# concept:v2_personal_1216

**Profil** : kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen).

**Clé** : `read_from["concept:v2_personal_1216"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → les quatre entrées de `src/modules/v2/personal/index.js` rendent `null` ; aucun
écran n'importe encore ce module, l'app est identique à l'octet. Aucune donnée, aucun stockage, aucune migration.

**Ce que fait la clé** : ouvre le moteur de faisabilité du personnel V2 (lot R-B, concept V2 ch. 07, 09, 17.2) :
affectation commune toutes Baustellen réunies, équipe indivisible (sauf `teilbar`), qualifications et dossier personnel à la date, repos (11 Std. de la
maison), verdict `bereit` / `zu_bestaetigen` / `nicht_moeglich` au format de `docs/v2-1216/CONTRAT.md` §2, question
« Können sich diese zwei Baustellen diesen Mitarbeiter teilen, ohne dass eine Schicht unbesetzt bleibt? », renfort
fictif sur copie, dates d'un nouveau chantier. Tout est calculé sur copie : rien n'est écrit, envoyé ni réservé.

**Aucune UI** tant que la Chefin n'a pas validé la maquette (R-D). Rapport : `docs/v2-1216/rapports/R-B.md`.
