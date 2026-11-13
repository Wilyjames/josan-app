# PASSATION M2.s-lohn04 — 13.11 08:28Z (arrêt de la fenêtre après l'incident navigateur n°2, verdict M1 08:24Z)
Rien ne tourne. Toutes les branches sont poussées, sans commit local en attente.

## Branches
| lot | branche | tête | état |
|---|---|---|---|
| lot 1 : lohn-04, fzteam/fzteam2, Q6 (420700) | m2/s-lohn04-1113 | 73b8e70f30 | part au 38 ; suite entière inachevée (voir plus bas) |
| paie : ba-03/ba-03b + É1 | m2/s-lohn04-paie-1113 | 60fd119355 | 4 bis chez M3 (qmpost37 parts 0-1, app37 parts 2-3) : travail/M2.s-lohn04/paie-4bis/ |
| C6 : preuve + fiche #209 | m2/s-lohn04-c6-preuve-1113 | a5c64b3738 | rendu à M1 (…dgey) ; 4 bis à finir → M3 (qmpost37) |

## Lot 1 (@73b8e70f30, base ee18deeb2c)
- Merges : fzteam, fzteam2, lohn-04, Q6, 420700 (version OUI 4dc7b28a), fiche fuhrpark-team-sicht ; 73b8e70f30 = RechteJeKonto.jsx par DatumFeld (rouge neuf agenten-datumfeld ③, corrigé ; 28 lecteurs verts).
- 4 bis : 6815/7584, md5 9b720fb23948210f21bcf5830b3cf05b (inchangé sur 73b8e70f30) → suite entière.
- Liste jouée : lot1-parts/blanche-63369b1187.txt (6999 = vitest list − 583 nav « directs »), coupée en part0..part3 (round-robin). MD5 dans lot1-parts/MD5.
- Résultats (arbre 63369b1187, piège v2, 0 sortie réseau à chaque part) :
  - part0 : 1748 verts, 1 rouge agenten-datumfeld (à moi, corrigé @73b8e70f30 ; vert sur ee18 avant), 1 skipped (préexistant) ;
  - part1 : 1749 verts, 1 rouge audit-gesten-und-gardes ③ (rouge AUSSI sur ee18 = préexistant) ;
  - part2 : ARRÊTÉE à 08:21Z, sans résultat ; part3 : jamais lancée.
- Portes liens.mjs --plan --controle et refus-motif-leer.mjs : 0. Build : pas fait.
- Navigateur : DEMANDE à nav37 …gi8g (+ …cgih : 73b8e70f30), liste travail/M2.s-lohn04/nav-63369b1187.txt (585 « directs »).
- TRANSITIFS (bancs qui lancent un navigateur par un sous-processus, critère de M3.app37 …xak2) : lot1-parts/transitifs-m3app37-94.txt ; les 94 sont dans mes parts (part0 3, part1 43, part2 45, part3 3). Ils ont donc tourné chez moi en part0 et part1 (et en partie en part2) : 0 tentative sortante au piège, aucun Chrome complet. Le critère de M3.app37 n'a été appliqué qu'à l'arbre paie : sur l'arbre du lot 1, il peut y en avoir d'autres → appliquer son critère à 73b8e70f30 avant de rejouer.
- À FAIRE (porteur du 38) : critère transitif sur 73b8e70f30 ; rejouer part2 et part3 SANS les transitifs (ou toute la blanche si on veut l'arbre 73b8e70f30) ; nav37 : 585 + transitifs ; build (assets ≤ 140, dist effacé) ; RENDU à M2.chef-37, copie M1.

## Paie (@60fd119355)
- Merges : m1/ba-03-paie-1111 @b1283eea7a (conflits déclarés : LnDossier union, LnManagementView union, verwaltung/repository côté 36) ; a/ba11-e1-1111 @f64f2b9738 (echtzeitKarte régénérée) ; banc c6-e1-montant.
- 4 bis : md5 0911bbaae1dcc5b06ca71c35c2dcd5ce → suite entière ; listes et méthode : travail/M2.s-lohn04/paie-4bis/ (LISEZ-MOI.md). Les RENDU de M3 : à M1 (je suis arrêtée).
- À relire (verdict) : relecture paie (chef-lib) ; ajout ba-03b dans LnDossier hors AUS (grise un geste que le serveur refuse déjà).

## C6 (preuve AVANT/APRÈS, montants de paie) — @a5c64b3738
- FAIT : banc src/__tests__/allumage-c6/c6-preuve-avant-apres.test.js (14/14 sur ee18 et sur la paie, 0 sortie) ; docs/ALLUMAGE-1113/C6-PREUVE.md ; fiche UNIQUE docs/schalter/lohn-bestaetigt-ein-richter.md (É4 + É1). Banc É1 en euros : c6-e1-montant.test.js sur la branche PAIE (3/3).
- Écarts fictifs : #209 +123,75 (É4) / É1 −123,75 si « nur bestätigt » = aus ; #210 +52,50 ; #211 +30,00 ; #212 −240,00 (seule baisse) ; #213 +120,00 ; témoins 0.
- RESTE : 4 bis du wagon C6 : 1049 bancs, md5 266ede1a35c827897d2760fc33909dcb ; blanche 937 (travail/M2.s-lohn04/c6-blanche-937.txt) — passe interrompue à 07:45Z, SANS résultat → à rejouer en entier APRÈS en avoir retiré les transitifs (critère M3.app37) ; nav 112 → nav37 (DEMANDE …mxjw, travail/M2.s-lohn04/nav-c6-a5c64b3738.txt). Puis RENDU wagon fiche à M2.chef-37, copie M1. Clé #209 AUS jusqu'à la décision de M1 ; #212 : compter avant la prod les MA sans Vertragsart avec Urlaub genehmigt en mois ouvert.

## Incidents (déclarés)
1. 06:58Z : --exclude ignoré par vitest 4 → Chromium lancé chez moi, 116 CONNECT Google refusés, 0 accepté.
2. 08:21Z : bancs navigateur transitifs dans mes parts, 0 sortie. Leçon : la liste blanche doit être TRANSITIVE (imports ET sous-processus), pas un grep direct.
