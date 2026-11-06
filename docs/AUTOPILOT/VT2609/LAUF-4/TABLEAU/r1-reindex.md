# B.r1 · r1-reindex (PRIO 0 PAIE) — audit remontée R1

Base a1f95e4a4. Décision A : « Zeile löschen » réindexe state:ist / state:anwesen / state:psaq
(clé `tag_bi_d_pi`) selon la règle conf2/durchfuehrung (p<pi reste, p==pi part, p>pi -1).

- lib/schichtSpeicher.js : `ZEILE_EINSATZ_SPEICHER` + branche dans `nachZeilenLoeschungReindexieren`.
- lib/zeileEinsatzNachziehen.js : I/O (positionsUmbau, lecture DANS sSeriell, chutes nommées).
- Banc src/__tests__/audit-remontee/r1-ist-gleitet-nach-zeilenloeschung.test.js :
  rouge sur la base (C payé 330 au lieu de 240), vert après ; mutants 6/6 tués.
- App.jsx : 4 lignes modifiées, 0 ajoutée (22520 inchangé) — EN ATTENTE DU JETON de A.

## État
- 2026-11-06 : lib + banc poussés ; DEMANDE de jeton App.jsx envoyée à A.
- 2026-11-06 : patch App.jsx en attente de jeton rangé dans TABLEAU/r1-reindex-app-jeton.patch (App.jsx non touché sur la branche).
