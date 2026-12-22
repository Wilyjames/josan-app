# État C2-ROUGES-SUITE (session_013TyqLHG8gS4WDiDkgEMNe3) — 22.12.2026 02:43Z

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
| p11 | b35ede5170 | h82 + p9 | PRÊT — CONTIENT p9 (poser à la place de p9) ; referenzen20, liens ⑦⑧⑨, d5-abdeckung, nachweis-1219, pdfjs de 2 bancs |

| p12 | (en cours) | h85 + p11 | dlohn-banc (lohn/reancrer-1222.py), d1-dissection (d1-reancrer-1222.py), c3-recette60, c2-inventar-outils ; CONTIENT p11 |

## EN COURS
- Mesure h80 (042658976e8) dans /home/user/josan-app (détachée) : `run.sh UTC h80u 16` FINI (40 fichiers / 76 tests rouges sur 95 138) ;
  `run.sh Europe/Berlin h80b 16` en cours (relancer la même commande si elle s'arrête : elle saute les morceaux faits).
  Résultats : scratchpad/mes/h80{u,b}-N.json.
- Worktree scratchpad/w10 sur c2/rouges-suite-p12-1221 (commits 203cff14ba, 9845abbc70, 9f6e52a758, pas encore poussés) : comparaison des voisins h85 / p12 en cours.

## RESTE, dans l'ordre
1. Fin de la mesure Berlin h80 → TSV `controle/ROUGES-SUITE-1221.tsv` (total + liste par famille et par lot) + chiffres à COORD2.
2. p12 : voisins, push, lot_fini, PRÊT ; signaler à COORD2 D1.json en retard sur d1-teile (+10 gestes, +3 Abläufe si on
   relance d1-zusammenfuehren — non fait) et schutz-regler-bauen --check rouge sur h82/h85 (migration).
4. Les 4 « Berlin seul » de ea05 (waechter-bank-parameter, c8-kaskade, registre-1217 : dépassements 20-25 s ; sicht-ma-hors-v2 :
   crash Chromium) → rejouer seuls en Berlin sur h82 une fois la mesure finie (charge).
5. Les rouges Berlin de h80 qui ne sont pas en UTC.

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
