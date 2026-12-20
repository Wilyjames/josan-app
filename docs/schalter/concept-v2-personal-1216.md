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

## Voreinstellung (§2bis, compte 2, C2-EINSTELLEN-A, 19.12.2026)
**Empfehlung: an** — moteur AKTIVIERT, inchangé ; fichier VOISIN `src/modules/v2/personal/voreinstellung.js` (`personalPruefenEingestellt`).
Clé AUS → aucun fichier de l'app n'importe ce fichier, même sortie qu'avant (banc `personal/__tests__/voreinstellung-1219.test.js`, concept 7.6 · 7.3).

| Réglage | Valeur | Source |
|---|---|---|
| Sources obligatoires | Wochenplan, Stammdaten, Qualifikationen, Mitarbeiter-Dokumente, Abwesenheiten, Schulungen, Verfügbarkeit | `personal/lesen/quellen.js:41` + `personal/lesen/personenLesen.js:50-57` ; concept 7.3 « une donnée obligatoire absente empêche le verdict prêt » |
| Ruhe zwischen zwei Schichten | 660 Min. (11 Std.) | `personal/motor.js:53` (déjà réglé) |
| Suchgrenze | 200 000 Knoten | `personal/motor.js:54` (déjà réglé) |

Le chemin de l'app (`personalEingabeAusApp`) donne déjà ces sept sources : résultat identique. Signal : aucun nouveau.
Lohn/Projekte : manuell, auf Wunsch des Chefs.
