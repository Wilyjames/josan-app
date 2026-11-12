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

## 23:56Z
- Prod rejouée avec les interrupteurs exacts, à chaque express de 32h à 32p : 0 régression. Verts 32p : `verts-32p.txt`.
- Table des 28 interrupteurs EIN pour A : bus …222203Z-dayr, copie dans `corps-table28.md`. 22 sondes jouées en AUS et en EIN : 0 régression, aucune clé exercée de façon visible. Outil : `sondes-diff.sh`.
- Train 33 figé @71c4b037b0, valable pour @9da32eaea6 : 0 régression, 15 rouge→vert, 55 verts. Rendu à A.chef-train : bus …235533Z-zlnk, copie dans `corps-t33.md`. Outil : `rejeu-t33.sh` (BASE=<sha>, local, sans push).
- gf-c-12 × 428800 : en EIN, l'adresse est protégée, mais le PATCH rend 200 sans message. Rendu à chef-serveur-2 : bus …213311Z-xkvm.

## 04:40Z — TRAIN 33 EN PROD @8ccb1e3112
- Rejeu officiel des 21 profils, avec les interrupteurs exacts. Les RAPPORT sont écrits sur les branches m2/p-*.
- 0 régression. Verts identiques au FIGÉ-4 : 55 prouvés, + off-c-01 (sonde instable, verte cette fois). 33 rouges.
- Bancs passés au rouge→vert depuis la 32q : 15. Liste : `verts-prod33-8ccb1e3112.txt`.
- Les FIGÉ 2, 3 et 4 ont été rendus à A.chef-train : bus …003936Z-54ln, …013225Z-l3eq, …040550Z-bg0u.
