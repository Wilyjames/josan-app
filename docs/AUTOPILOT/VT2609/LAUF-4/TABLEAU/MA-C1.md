# MA-C1 — Profil (app Mitarbeiter, palette de le propriétaire)

Branche `claude/ma-design-c1`, base `coord/hotfix-accueil` d74040e7a0 (= prod).
Référence : `coord/uebergabe` `maquettes/palette/` (INTEGRATION.md) ; Profil n'a pas d'image dans `ecrans/`.

| Étape | État |
|---|---|
| Conversion brute (prototype, script `scripts/maquette/extraire.mjs`) | 308b053f4f — reste la base de la structure |
| Classes → palette `mx-` (script `scripts/maquette/mx-zuordnung.mjs`) | fait |
| Module `src/modules/ma-profil/ProfilMaquette.jsx` : 14 sections, logique de MaProfil + 3 panneaux reprise | fait |
| Bureau ≥ 1024 : 2 colonnes (comme la maquette) | fait |
| Règles Profil absentes de la palette (`profilStil.js` → `<style>`, classes mx-prof-*, jetons) | fait, décidé par A (7y0p, j8ie) |
| App.jsx : L654, L20045, L20046, L20049, L20053, L20057 (jetons cklk, 7y0p, j8ie) | commité, 22520 lignes ; repli MQ_PROFIL=false |

Dernier état : 2026-11-08 — RENDU envoyé (tête 5b28c18775) ; chaîne au point fixe, banc lauf4 207/207, Profil 12/12, eslint = base.

Dernier état : 2026-11-08 — fusions base 8af76ac805 puis coque bb8e336ce4 faites ; M9 (banc mx-prof-* + mutant) vert ; M22 (px bruts → jetons --mx-px-N, banc + mutant) vert ; M23 toléré. M2 BLOQUÉ (voir RENDU à B).
REPRENDRE ICI : M2 en attente de la décision d'A (option c : règle Heute logic.js:95 ; repli a : jeton App.jsx, verfProfil). Banc croisé sur coord/preuves-ma-design-c1 (a614b55a58), ROUGE voulu. Le reste du lot est livré (c1 ebb0dde889, c2 d5adc00784).
Dernier état : 2026-11-08 — c1/c2 : base 789859abbb + coque 8f4f3740cb fusionnées ; styles en ligne → classes (5 + 24) ; M22 à l'échelle --sp-*/--r-* (0 --mx-px-*) ; M2 banc W1–W3 joint ; klassen-mx.cjs → klassen-mx-c2.cjs. RENDU envoyé.
