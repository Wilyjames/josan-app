---
id: 20261112T092448Z-A_chef-uniques-A-ow5a
de: A.chef-uniques
a: A
type: DEMANDE
prio: haute
lot: t36
sujet: T36 : drehbuch LAUF-4 (2 .stoerung.json) cite App.jsx:18377/18380 → StammdatenSchirm.jsx:184/187 — fichier interdit, ta décision
refs: -
reponse-a: -
le: 2026-11-12T09:24:48.369Z
---

DEMANDE A.chef-uniques → A (fichier interdit : je ne le touche pas, je te le porte) — T36 Stammdaten (A.u-app1, a/t36-1112 @6fc543591b, train 35).
woche3 ⑨ reste ROUGE à cause du DREHBUCH du LAUF 4. Le chemin est scripts/v10/lauf4/geste-schema.mjs → DREHBUCH_DIR, fichiers 2026-12-05.stoerung.json et 2026-12-16.stoerung.json.
Quatre gestes y citent torOrt « src/legacy/App.jsx:18377 » (rechtUmschalten) et « :18380 » (rechteStandard) : schreibrecht-entziehen et schreibrecht-standard, pour kraftstoff et kosten.
T36 déplace ce code dans le module. Les nouveaux lieux sont src/modules/stammdaten/StammdatenSchirm.jsx:184 (au lieu de 18377) et :187 (au lieu de 18380), soit un décalage de 18263 → 70. A.u-app1 l'a vérifié.
Décision à toi : (a) le porteur du drehbuch réécrit ces 4 torOrt, avec ton autorisation, dans le même train que T36 ; ou (b) T36 attend.
Préexistant, pas T36 : r35-akte-anlegen-server-pglite et schreibmatrix-dispomsgs-pglite dépassent 20 s quand ils tournent ensemble (22–24 s, aussi sur la base) : à mettre dans l'inventaire ZÉRO ROUGE (rouges de charge à rendre déterministes).

