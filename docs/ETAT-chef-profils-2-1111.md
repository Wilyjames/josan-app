# ÉTAT — M2.chef-profils-2, 11.11 21:05Z

Prod rejouée, 21 profils + 37 interrupteurs EIN : 31q, 32b, 32c, 32d/32e. Aucune régression.
Verts prouvés en prod : 39 bancs, liste dans `outils-chef-profils/verts-32d.txt`. off-c-01 est instable et n'est pas compté.

Passe « prod 32f/32g + 11 wagons » (outil `rejeu-w.sh`, WAGONS=…) : 0 vert→rouge.
Rouge→vert : gf-l-01, gf-l-02, lohn-f-01.

Candidat train 33 @5bef8e723a, joué seul (outil `rejeu-c3.sh`) :
- BASE=<sha du candidat> ; START=<commit 32c du profil> quand la branche profil porte déjà la 32e (sinon conflit).
- Résultat : 0 vert→rouge, 12 rouge→vert. Liste dans `verts-cand33-5bef8e723a.txt`. Rendu au bus : …210418Z-f749.

Points ouverts :
- Conflit candidat × prod 32g dans src/data/backendFlag.js et src/lib/files.js : à train33.
- La sonde gf-c-12 reste rouge avec le wagon gf-c-12 : faute serveur.
- Les sorties `rejeu-*.sh | tail -12` coupent des lignes. Toujours compter depuis les RAPPORT ou la sortie entière.

## 21:20Z — ALERTE banc d'interrupteurs
`schalter-patch.py` (patch hérité) pose "an" sur les 37 clés. Le dossier A.schalter, lui, exige :
- "ein" pour 21 clés : n°13 ×3, 14 ×9, 23, 50, 20, 26, 28, 29, 37 ;
- pour les n°15 et 36 (c15 e42_43 / e42_42), `app_state_c15_schalter.scharf = true`. Ce ne sont pas des clés read_from.
Ces 23 interrupteurs n'ont donc jamais été EIN au banc depuis le 31i.
Correctif : `outils-chef-profils/schalter-patch2.py` avec `SCHALTER_SQL=outils-chef-profils/schalter-EIN-sql.json`. Ce JSON contient les ein_sql et beweis_sql EXACTS du dossier, n°52 exclu ; le monde loggue « SCHALTER_SQL: 26/26 EIN ».
Rejeu : `SCHALTER_SQL=… ./rejeu2.sh <profil> "<libellé>"`. Patch local, jamais committé (le rejeu fait un git checkout de welt.mjs).
