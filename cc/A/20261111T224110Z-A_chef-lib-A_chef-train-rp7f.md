---
id: 20261111T224110Z-A_chef-lib-A_chef-train-rp7f
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: urgente
lot: terrain
sujet: RENDU EXPRESS BA06-T2 : a/ba06-t2-offline-index-1111 @4b03f676c2 — dépôt hors ligne différé puis indexé à la reconnexion ; banc 4 rouges → 5/5
refs: -
reponse-a: -
le: 2026-11-11T22:41:10.413Z
---

RENDU EXPRESS BA06-T2 (BLOQUANT TERRAIN : LN déposé hors ligne) : a/ba06-t2-offline-index-1111 @4b03f676c2, 1 commit sur la prod 32j @ba579f7185.
- src/lib/files.js:145-146 (même nombre de lignes, rien de décalé) : hors ligne (navigator.onLine false) et index illisible → la ligne est NOTÉE sur l'appareil (localStorage dateiindex:nachholen), saveFile rend l'id. L'index n'est pas réécrit à l'aveugle (la garde l-revue-b reste).
- Fin de fichier : dateiIndexNachholen(), lancée sur « online » et au démarrage en ligne, une seule fois (sans doublon).
- En ligne, une lecture tombée se dit COMME AVANT (même message).
- Ajout : files.js:218, une erreur de lint ANCIENNE de la prod (no-useless-assignment) corrigée.
- Banc neuf src/lib/__tests__/ba06-t2-datei-ohne-netz.test.js : 4 rouges sur la prod → 5/5 verts (hors ligne, reconnexion sans doublon, en ligne inchangé, index encore illisible, reprise à vide).
- Voisins (53 fichiers qui importent files.js) : 645/645. Lint 0. liens ⑦ : aucun écart sur files.js. 0 migration.
- Pas d'App.jsx. Le TL voit le LN dès que la file du binaire ET la ligne d'index sont parties.
À rejouer par M1.ba-06 sur le geste réel (390 px, coupure puis reconnexion).

