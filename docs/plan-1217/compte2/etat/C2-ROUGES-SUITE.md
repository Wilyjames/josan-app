# État C2-ROUGES-SUITE — 22.12.2026 07:15Z

## 1. Identité
- Nom : C2-ROUGES-SUITE (compte 2). Session : session_013TyqLHG8gS4WDiDkgEMNe3. Coordinateur : COORD2 (session_013TyqLHrk3FbtwnUwvU93ET).
- Mission reçue (COORD2, 21.12) : mesurer toute la suite vitest (UTC puis TZ=Europe/Berlin), écrire
  `docs/plan-1217/controle/ROUGES-SUITE-1221.tsv` sur le bus (reprise/plan-1217), puis corriger les rouges par paquets
  (branche `c2/rouges-suite-pN-1221`). Pour chaque paquet : bancs verts UTC + Berlin, voisins sans échec nouveau contre la
  prod, générés refaits par leurs scripts (--check/--pruefen 0), push, `python3 docs/plan-1217/controle/lot_fini.py <branche>
  <sha> C2-ROUGES COORD2` depuis le bus (CONTROLE-OK), une ligne PRÊT dans docs/plan-1217/PRETS.md (commit avec
  controle/FILE-PROD.tsv), puis send_message à COORD2.
  Partage du 21.12 23:48Z : (1) relevé h80 complet ; (2) les 16 « schirm » sous clé fix AUS ; (3) les 4 rouges « Berlin seul » ;
  (4) tout rouge qui n'est ni à C2-ROUGES-URGENT, ni à C2-GARDES-RETRAIT-4, ni à C2-KONZEPT. 22.12 01:44Z : dlohn-banc aussi
  (lecture de la paie autorisée). 22.12 03:28Z : D1 et schutz-regler en p13. 22.12 04:36Z : D1 = (A), p14 sous clé fix AUS.
- Règles : pas de `<select>`, pas de px sauf 1px, dates TT.MM.JJJJ ; jamais `git add -A`, jamais de force-push, pas de PR ;
  toute modification visible derrière une clé fix AUS avec sa fiche docs/schalter ; jamais .skip/.only ni d'assertion retirée ;
  aucun vrai nom de salarié ni montant réel dans les commits ou le bus ; seul COORD2 déploie.
- Base de travail actuelle : prod h87 88d03b4bd2.

## 2. STATUT
06:04Z — p14 : la cascade de D1 est traitée dans w10 (non commité) ; voisins p13/p14 en cours (462 fichiers, UTC puis Berlin). Message envoyé à COORD2 avec 2 décisions : A = catalogue 1216 gardé sur D1 gelé ; B = delta auto-max pour les 5 nouveaux Abläufe (bloquant).

## 3. PASSÉ
| paquet | sha | base | contenu | état |
|---|---|---|---|---|
| p1 (+p4) | 7be99f948f | ea05 | 20 bancs rouges de ea05 | prod h79 |
| p2 | bf576d8be3 | ea05 | rouges ea05 | prod h80 |
| p3 | 207482e1c1 | ea05 | migration 20261221090000_klassen_nachtrag_1219 + inverse | prod h80 (posée staging + prod) |
| p5 / p6 | 034b160114 / 3eeeb70e54 | ea05 | catalogues Abläufe, réancrages D1 / D-LOHN 21.12 | prod h82 |
| p7 | 870c342466 | ea05 | fautes de code | prod h80 |
| p8 | ac1b725d85 | ea05 | rundgang.gen.json en allemand | prod h80 |
| p9 | 3f881aff5f | h80 | 16 « schirm » en allemand, clé fix:planspiel_schirm_deutsch_1221 (AUS), fiche docs/schalter/fix-planspiel-schirm-deutsch-1221.md | prod h84 |
| p10 | a510ab5350 | h82 | NACH, cycle schichtKern↔versionierung (feuille lib/schichtNorm.js), porte vernetzung, inventaire MA, ancres | prod h84 |
| p11 | b35ede5170 | h82+p9 | referenzen20, liens ⑦⑧⑨, d5-abdeckung, nachweis-1219, pdfjs « ?worker&url » de 2 bancs | prod h87 (via p12) |
| p12 | 9f6e52a758 | h85+p11 | dlohn-banc (lohn/reancrer-1222.py), d1-dissection (d1-reancrer-1222.py), recette60, inventar-outils | prod h87 |
| p13 | 69ab2b97ac | h87 | schutz-regler --check (générateur garde le beleg posé), d5-abdeckung (d5bis/reancrer-1222b.py), d2-alt-zuordnung, KATALOG, VERNETZUNG | PRÊT |

Décisions et raisons :
- p9 : sous clé AUS, l'export `KATALOG_1217` reste l'objet d'hier (schirm en français, même référence) → montagen-1218 garde son sens.
- p10 : le cycle de L9b est cassé par une feuille (schichtNorm.js), pas en ajoutant un nom à la liste du banc.
- p11 contient p9, p12 contient p11 : chacun refait ablaeufeKatalog1217.gen.json → une seule branche à poser.
- p13 schutz-regler : la migration 20261217120200 est POSÉE ; règle COORD 18.12 « les renvois d'une migration posée restent »
  (comme d5bis/reancrer-1220.py#POSEE) → le générateur garde le beleg posé ; migration inchangée, rien à rejouer en base.
  COORD2 avait demandé à 03:28Z une migration régénérée dans un paquet à part ; explication envoyée. S'il la veut quand
  même : paquet à part avec une migration UPDATE de la seule ligne DL.garde.bestaetigungsTor, plus son inverse.
- D1 : réassembler change le catalogue visible (700 → 705 Abläufe) → COORD2 a choisi (A) : clé fix AUS + fiche (p14).
- Mesure h80 (042658976e) : UTC 40 fichiers / 76 tests rouges, Berlin 48 / 92, sur 95 138 → controle/ROUGES-SUITE-1221.tsv
  (section h80, lot et état par fichier ; bus 9fe4b83833). Les 4 « Berlin seul » de ea05 et les 9 de h80 sont verts SEULS
  en Berlin sur h87 : charge, rien à corriger.

## 4. EN CE MOMENT
- w10 (branche c2/rouges-suite-p14-1221, non commité), en plus de la clé et des copies gelées :
  · docs/ablaeufe-1217/vernetzung-bauen.mjs : découpage des lots V6/V8 GELÉ (VERNETZUNG-LOTS-GEPINNT-1222.json) ; les nouveaux groupes vont dans 5 lots « Nachtrag D1 » ;
  · scripts/ablaeufe-1216/rassembler.mjs lit D1.gestern-1222.json (catalogue 1216 = hier ; décision A à confirmer) ;
  · 6 gestes Wirkung au plafond 1 (plan.js ×4, projekte.js ×1, verwNachtragD1.js ×1 enregistré par verw.js) ;
  · pontDomaenen/plan.js : wocheBestaetigen reconnu au RPC woche_bestaetigen (comme avant) ;
  · compteurs de 7 bancs vernetzung + VERNETZUNG.md ; bancs Planspiel lisant par la clé (pupitreGen / katalog1217Roh) ;
  · autoMax.gen.json régénéré ; auto-max-bauen --check refuse les 5 nouveaux Abläufe (décision B attendue de COORD2).
- p14-sql préparé dans scratchpad/p14sql (delta 20261222120000 + inverse + P14-SQL-VERGLEICH.md ; probe PGlite OK).
- Prochaine étape après COORD2 : relevé complet h88 dbfa2a166c (worktree scratchpad/wh88 prêt, run2.sh).

- Battement 07:15Z : mesures finies — voisins p14 : v14-w10-Berlin v14-w10-UTC v14-wb13-Berlin v14-wb13-UTC  ; relevé h88 : 0/32 tranches.

## 5. PROCHAINES ÉTAPES
1. Fin des voisins (scratchpad/v14.sh → mes/v14-{wb13,w10}-{UTC,Berlin}.json) ; comparer ; commit p14 (sans les 4 migrations posées).
2. p14-sql = p14 + 4 migrations posées régénérées + 20261222120000_vernetzung_d1_nachtrag_1222.sql + inverse ; P14-SQL-VERGLEICH.md au bus.
3. lot_fini, PRÊT p14 et p14-sql, message COORD2 (réponse : upsert OUI pour le delta, NON pour rejouer les fichiers posés).
4. COORD2 05:19Z : relevé COMPLET sur prod h88 dbfa2a166c (UTC + Berlin), puis corriger hors périmètre des autres fenêtres. garde-p015 / verw-c-sondes : GARDÉS.

## 6. RESTE
- p14 (D1 sous clé AUS).
- garde-p015 / verw-c-sondes : seulement si COORD2 me les donne (GARDES-RETRAIT-4 les laisse : gardes réseau).
- Rouges des autres lots (URGENT : n301 ④, selbst-lesen-ecran, ablaeufe-v2-1216 ①②, fn-assistent ; KONZEPT ; GARDES-4) : pas à moi.

## 7. COMMENT REPRENDRE
- `cd /home/user/josan-app && git fetch origin && git worktree add /tmp/w -b c2/rouges-suite-p14-1221 origin/c2/rouges-suite-p13-1221`
  (node_modules : lien vers /home/user/josan-app/node_modules ; dist : lien vers /home/user/josan-app/dist).
- Mesure : scratchpad/run.sh `<TZ> <tag> 16` (16 morceaux JSON dans scratchpad/mes, saute les morceaux faits ; relancer s'il
  s'arrête à 2 h). Comparaison : scratchpad/cmp2.py.
- Contrôles des générés : katalog-bauen.mjs, vernetzung-bauen.mjs (docs/ablaeufe-1217), scripts/planspiel-1218/katalog1217-bauen.mjs,
  scripts/pupitre-1217/bauen.mjs, scripts/vernetzung/schutz-regler-bauen.mjs, scripts/messung-schalter-manifest.mjs --pruefen,
  docs/ablaeufe-1216/dissection/d5bis/zusammenfuehren.mjs, lohn/zusammenfuehren.mjs, d5-pruefen.mjs, d1-nachlesen.mjs,
  scripts/v10/lauf4/liens.mjs (+ --plan), scripts/referenzen-20/referenzen.mjs.
- Pièges : d1-zusammenfuehren.mjs et d1-md.mjs IGNORENT --check (ils écrivent) ; un seul gros vitest à la fois (le noyau tue
  des processus ; Chromium « Target crashed ») ; des bancs à 20 s calent sous charge (jumeau-fonctions ⑥, b1-board ②,
  nachweis-1219, liens en Berlin) → rejouer seul ; course n299 ⑪ sur un fichier temporaire d'un autre banc ; jamais
  `git stash` pendant qu'un banc tourne dans le worktree ; une boucle `git push | tail` masque l'échec → tester le code de
  `git push` lui-même ; les bancs *-pglite sont hors suite (scripts/pglite-ausschluss-1219.json).
