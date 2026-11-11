# Train 30 — assemblage (rien déployé, rien posé)

Tête poussée : `origin/a/train-30-assemblage-1111` @ **ca9c91d7b4** — base `origin/claude/coord-trains-27-28-pamhni` @ 1f911ec3c7 ; 26 branches fondues, 2 exclues.

| branche | tête | sort |
|---|---|---|
| a/fix-planmerge-1111 · a/fix-lib-1111 | d868851dc4 · fbe3ab299d | fondues |
| a/lot-e-praesenz-1111 | 6104db17cd | fondue |
| a/lot-b-tank-antraege-1111 | c8c1a29204 | fondue (registre des écarts : côté train + union) |
| a/lot-a-miete-zeilen-1111 | 947f3ba2b9 | fondue (idem) |
| a/lot-f-lesen-schnell-1111 | b8b6222a83 | fondue (côté train : w4/_ext13-welten.js, w4-reihenfolge-31-32-pglite.test.js ; registre uni) |
| a/lot-j-geld-sicht-1111 | 9f751555d3 | **EXCLUE** — conflit de code : src/modules/dokumentation/repository.js (contre le lot F) ; contre la tête finale aussi src/modules/antraege/logic.js (contre corr-antraege, venu par rev-ma-design) |
| a/lot-l-sicherheit-1111 | 5ef6cf1730 | **EXCLUE après fusion** (`git revert -m 1 bf64c9f41d`) — sa migration 111500 pose trg_16_dispoprofile_fremd_fest sur app_state sans toucher au banc hygiene-base/c-eventlog ⑤ : rouge 73 ≠ 72 (seule, elle serait rouge aussi : 72 ≠ 71) |
| a/wagon-2-1 · 2-2 · 4-2 · a/corr-lib-sous-dossiers | 8aa466e7f0 · 37f525fa75 · e927f577b6 · bea05cc586 | fondues, sans conflit |
| a/rev-bestaetigung, dateien, gemeinsam, ketten, koordination, ma-design, ma-einreichen, mab3, mitteilungen, navigation, notation, notifications | 3f1630482b, 81cddd571a, b0fc6f763b, f618cbe99f, 15484df735, ee97bdcdd5, d3b25073a1, 63f25876d2, 42b90a0b79, 61440b1996, 731f5f9881, 7c72f48c2e | fondues, sans conflit |
| a/rev-suche · matabbar · verlauf · statistik | fd0ce0956d · f76eb4d912 · 3804f57b8e · 548967f091 | fondues **à la tête dite WAGON PRÊT**, pas à la tête d'origin (8430358de2, ff2c71a4fe, 055e3951d5, b566f39087 : suites K2, T3, rev 8–12, n° 28 sans rapport rendu). statistik : buecher.test.js pris côté train |
| a/lot-k-paie-reste-1111, a/lot-c-sid-1111, a/wagon-4-1-1111, a/rev-components-1111 | — | non prises (K retravaille ; 4-1 : 1411cd0469 est ancêtre mais aucun « WAGON PRÊT » au relevé groupe-4) |

Migrations apportées (à poser en staging, toutes > 20261110121000) : 20261111101000_lot_a_miete_zeilen · 20261111102000_lot_b_ma_eigen_schreiben_je_eintrag · 20261111106000_lot_f_dokumente_ma_seit · 106100_lot_f_datei_kopf · 106200_lot_f_datei_kopf_nachziehen · 106300_lot_f_eigen_lesen_viele_eintraege. Celles du lot L (111000…111950 + edge admin-accounts) sont reparties avec lui.

Deux commits à moi : (1) carte temps réel refabriquée + manifest-abweichungen.json `ausstehend` = union A, B, F (script /tmp/claude-0/-home-user-josan-app/7e443bd3-46ad-53b6-b320-a05a4fcb5a80/scratchpad/t30-union.mjs ; les clés 110100…111100 des lots, déjà retirées côté train, n'ont pas été remises) ; (2) le retrait du lot L, avec ses 15 clés sorties du registre.

Codes nus sur ca9c91d7b4 :
- invariants 22520 / 21440 / 1901 : tenus après chaque fusion.
- build : 0.
- banc ciblé : 0 — 338 fichiers, 2131 tests (avant le retrait de L : 356 fichiers, 2 rouges ; l'autre, lot-f dokumente-seit-pglite « GEWINN bei AUS », est une mesure de temps, verte rejouée seule et verte au second passage).
- eslint `npx eslint src --quiet` : 1 — 205 erreurs dans 137 fichiers, dont UN SEUL touché par le train : src/modules/audit/components/NachfassMarke.jsx (react-refresh/only-export-components, déjà présente sur la base — F22). Les 204 autres sont dans des fichiers que le train ne touche pas (no-unused-vars, no-undef `process`/`__dirname` dans des bancs).

Rouges restants : aucun au banc ciblé.

Non vérifié : le banc entier, db-manifest vergleich, la chaîne et les portes ; eslint de la base nue (les 204 erreurs hors train sont déduites, pas mesurées) ; aucune migration posée ; node_modules = lien vers celui du dépôt principal. Pour reprendre le lot L : il lui faut le banc c-eventlog ⑤ à 73 avec son déclencheur nommé, puis annuler le retrait (`git revert ca9c91d7b4`, le commit de retrait est la tête) avant de fondre sa tête neuve — une simple refonte ne ramènerait pas ses fichiers.
