# BESOIN COMPTE 1 — zielUebung.js passe par sucheFuer() (C2-PETITS-CORRECTIFS, I22, 19.12.2026)

Fichier du compte 1 : `src/modules/v2/ansicht/zwilling/zielUebung.js` (non modifié sur une branche du compte 2).

- `zielUebung-sucheFuer.patch` : l.10 importe `sucheFuer` de `ansicht/haus/hausSchalter.js` (ziel-haus @ 596e2e2bd6) au lieu de `zielSuche` ; l.61 appelle `sucheFuer()(…)`. 2 lignes changées, 0 ajoutée.
- `ziel-haus-1219-exclusion.patch` : le banc ziel-haus-1219 retire l'exclusion de zielUebung.js (plus aucun appel direct à `zielSuche(` dans v2 hors varianten/hausregeln).

Clé `concept:v2_ziel_haus_1219` AUS : `sucheFuer()` rend `zielSuche` lui-même. Preuve : `zielBild()` sur 19 choix d'écran (neu × Obergrenze × Hebel) identique à l'octet avant/après, en UTC et Europe/Berlin.

Preuve dans un arbre jetable sur origin/reprise/c2-integration-1219 @ a4fcb9a314 :
- `git apply --check` des deux patchs : OK.
- ziel-haus-1219 (12) et les 11 bancs `src/modules/v2/ansicht/zwilling/__tests__/zwilling-*` (5 Chromium compris) : verts en UTC et Europe/Berlin, 0 failed, 0 skipped.

Appliquer : `git apply docs/plan-1217/compte2/besoins/zielUebung-sucheFuer.patch docs/plan-1217/compte2/besoins/ziel-haus-1219-exclusion.patch`.
