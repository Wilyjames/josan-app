# État C2-ROUGES-SUITE (session_013TyqLHG8gS4WDiDkgEMNe3) — 22.12.2026 04:36Z

## Mission reçue
De COORD2 : mesurer toute la suite vitest (UTC puis Europe/Berlin), écrire `controle/ROUGES-SUITE-1221.tsv`, puis corriger les
rouges par paquets (branche `c2/rouges-suite-pN-1221`). Chaque paquet : bancs verts UTC + Berlin, voisins sans échec nouveau,
générés refaits par leurs scripts, push, `lot_fini.py`, ligne PRÊT, message à COORD2.
Partage du 21.12 23:48Z : à moi (1) le relevé h80 complet, (2) les 16 « schirm » sous clé fix AUS, (3) les 4 rouges « Berlin seul »,
(4) tout rouge qui n'est ni à URGENT, ni à GARDES-RETRAIT-4, ni à KONZEPT. 22.12 01:44Z : dlohn-banc aussi (lecture de la paie autorisée).
Règles : pas de `<select>`, pas de px sauf 1px, dates TT.MM.JJJJ, jamais `git add -A`, jamais de force-push, pas de PR, toute
modification visible derrière une clé fix AUS avec sa fiche, jamais `.skip`/`.only` ni d'assertion retirée, aucun vrai nom ni montant.

## FAIT (tous CONTROLE-OK + PRÊT)
| paquet | sha | base | état |
|---|---|---|---|
| p1 (+p4) | 7be99f948f | ea05 | en prod h79 |
| p2 | bf576d8be3 | ea05 | en prod h80 |
| p3 | 207482e1c1 | ea05 | en prod h80 (migration 20261221090000_klassen_nachtrag_1219 + inverse, posée staging + prod) |
| p5 / p6 | 034b160114 / 3eeeb70e54 | ea05 | en prod h82 |
| p7 | 870c342466 | ea05 | en prod h80 |
| p8 | ac1b725d85 | ea05 | en prod h80 |
| p9 | 3f881aff5f | h80 | EN PROD h84 — clé fix:planspiel_schirm_deutsch_1221 (AUS), fiche docs/schalter/fix-planspiel-schirm-deutsch-1221.md |
| p10 | a510ab5350 | h82 | EN PROD h84 — sans clé (NACH, cycle schichtKern → feuille lib/schichtNorm.js, porte vernetzung, inventaire MA, ancres) |
| p11 | b35ede5170 | h82 + p9 | EN PROD h87 (via p12) — CONTIENT p9 (poser à la place de p9) ; referenzen20, liens ⑦⑧⑨, d5-abdeckung, nachweis-1219, pdfjs de 2 bancs |

| p12 | 9f6e52a758 | h85 + p11 | EN PROD h87 88d03b4bd2 — dlohn-banc (lohn/reancrer-1222.py), d1-dissection (d1-reancrer-1222.py), c3-recette60, c2-inventar-outils ; CONTIENT p11 |

## EN COURS
- Mesure Berlin h80 : 14/16 morceaux (UTC 16/16 : 40 fichiers / 76 tests rouges sur 95 138).
- p13 (ordre COORD2) sur h87 88d03b4bd2, worktree w10, branche c2/rouges-suite-p13-1221 (non poussée) :
  schutz-regler-bauen --check vert (le générateur garde le beleg d'une ligne déjà posée : migration 20261217120200 inchangée à l'octet) ;
  d5-abdeckung (d5bis/reancrer-1222b.py : selbst.js / SelbstWahl.jsx de GARDES-4 p6) ; d2-alt-zuordnung, KATALOG, VERNETZUNG refaits
  (nouvelle migration VITESSE 20261222110000). Voisins en cours. D1 : réassembler = catalogue 700 → 705 Abläufe (VISIBLE) → question à COORD2, non fait.
- Mesure h80 (042658976e8) dans /home/user/josan-app (détachée) : `run.sh UTC h80u 16` FINI (40 fichiers / 76 tests rouges sur 95 138) ;
  `run.sh Europe/Berlin h80b 16` en cours (relancer la même commande si elle s'arrête : elle saute les morceaux faits).
  Résultats : scratchpad/mes/h80{u,b}-N.json.
- Worktree scratchpad/w10 sur c2/rouges-suite-p12-1221 (poussé). Conteneur redémarré une fois : mesure Berlin relancée au morceau 12.

## RESTE, dans l'ordre
1. Fin de la mesure Berlin h80 → TSV `controle/ROUGES-SUITE-1221.tsv` (total + liste par famille et par lot) + chiffres à COORD2.
2. Les rouges « Berlin seul » de h80 (6 sur 11 morceaux : a1-stamm-konten-404, r34-echt-chromium, p2.phasec-premium,
   vsk-b-1219-chromium, freigabe-vorab-1216, tutorial-moteur-monde-chapitres) → rejouer seuls en Berlin sur h85, après la mesure.
FAIT aussi : les 4 « Berlin seul » de ea05 sont verts seuls en Berlin sur h85 (charge, rien à corriger) ; signalements D1.json
en retard sur d1-teile et schutz-regler-bauen envoyés à COORD2.

## Décisions et pourquoi
- p9 : l'export `KATALOG_1217` reste l'objet d'hier (schirm en français) sous clé AUS → montagen-1218 « même référence » garde son sens.
- p10 : le cycle schichtKern ↔ versionierung (L9b) est cassé par une feuille, pas par un nom de plus dans la liste du banc.
- p11 contient p9 : les deux refont ablaeufeKatalog1217.gen.json (sinon conflit à la pose).
- schutz-regler-bauen --check rouge déjà sur h82 : non touché (régénérer écrirait une migration) — signalé.

## Pièges connus
- Mémoire : un seul gros run de vitest à la fois (le noyau tue des processus) ; la mesure de fond compte.
- Des bancs à 20 s calent sous charge (jumeau-fonctions ⑥, b1-board ②, nachweis-1219) : toujours rejouer seul avant de conclure.
- Course sur fichiers temporaires (n299 ⑪ lit `_basis_r6_banc_tmp.js` d'un autre banc) : vert seul.
- GARDES-RETRAIT-4 p2 refait aussi LIENS-LAUF-4.json / LIENS-PLAN.json : celui qui pose en second relance `node scripts/v10/lauf4/liens.mjs` puis `--plan`.
- Ne jamais `git stash` dans un worktree pendant qu'un banc y tourne.

## Heure
Dernière mise à jour : 22.12.2026 04:36Z (toutes les 10 min, et à chaque PRÊT).
