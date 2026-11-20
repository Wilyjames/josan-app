# ASM · passe finale tranche 4/8 sur 3380312642 (tree 3a23a778a96a), hors piège, passe-finale.sh

Résultat : 1110 fichiers verts, 1 fichier rouge (2 tests), 1 sauté (1112).

ROUGE NEUF : src/__tests__/ext15/ext15-buero-lohn-pglite.test.js
- « die Grenze für lohn … rejouierbar : die Migration ein zweites Mal — dieselbe Form » et « PNr · rejouierbar auch OHNE 060000 … zweites Spielen → dieselbe Form ».
- Seul, hors piège : ROUGE sur 3380312642 (2/141) ; VERT sur b9d78f2dfa (141/141). La prod 26bb5efc74 ne diffère de 3380312642 que par les docs → même rouge attendu sur la prod.
- Ce que le banc montre : quand on rejoue la migration ext15 (bureau/lohn) sur une base où HF3 est passée, la forme change. Dans mitarbeiter[].planKontingentH.g, « lohn » DISPARAÎT. Avant : ["mitarbeiter","lohn","plan_kontingent"] ; après le 2e passage : ["mitarbeiter","plan_kontingent"].
- Attribution : 464a464fc9 (HF3), migration 20261120130000_hf_vertrag_kontingent_einsatzleitung.sql. Elle pose planKontingentH avec un groupe { mitarbeiter, lohn, plan_kontingent } ; la migration ext15, rejouée, réécrit les groupes lohn et retire « lohn » de ce champ neuf.
- Portée : ce n'est PAS une écriture de données. C'est la forme des droits (app_state_felder) qui n'est plus stable si l'on rejoue ext15 après HF3 : rejouabilité perdue. Le droit lohn sur planKontingentH sauterait si ext15 était rejouée en prod.
- Classement : DÉFAUT DE HF3 (rejouabilité de la grille des droits, touche le groupe lohn). À juger par CTRL et M3 (paie). Je ne répare rien.
