# MA-C1 — Profil (app Mitarbeiter, palette de Wilfrid)

Branche `claude/ma-design-c1`, base `coord/hotfix-accueil` d74040e7a0 (= prod).
Référence : `coord/uebergabe` `maquettes/palette/` (INTEGRATION.md) ; Profil n'a pas d'image dans `ecrans/`.

| Étape | État |
|---|---|
| Conversion brute (prototype, script `scripts/maquette/extraire.mjs`) | 308b053f4f — reste la base de la structure |
| Classes → palette `mx-` (script `scripts/maquette/mx-zuordnung.mjs`) | fait |
| Module `src/modules/ma-profil/ProfilMaquette.jsx` : 14 sections, logique de MaProfil + 3 panneaux reprise | fait |
| Bureau ≥ 1024 : 2 colonnes (comme la maquette) | fait |
| Règles Profil absentes de la palette (`profil-ergaenzung.css`, jetons) | fait — à verser dans MA_APP_CSS par A1 (signalé à A, bus 2m77) |
| App.jsx : L654 + L20045 (jeton cklk) ; L20046, L20049, L20053, L20057 | patch `RAPPORTS/MA-C1/profil-app-jsx.patch`, jetons demandés (bus 2m77 + suite) |

Dernier état : 2026-11-08 — module livré, App.jsx en attente des jetons L20046/49/53/57.
