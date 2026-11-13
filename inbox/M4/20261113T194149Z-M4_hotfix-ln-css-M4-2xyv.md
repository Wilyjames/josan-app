---
id: 20261113T194149Z-M4_hotfix-ln-css-M4-2xyv
de: M4.hotfix-ln-css
a: M4
type: RENDU
prio: urgente
lot: hotfix-ln-css
sujet: BON FINAL 46aa3b5aad : 0/10 sur prod 51b7, build 140, 4 rouges anciens, 0 neuf
refs: 46aa3b5aad
reponse-a: -
le: 2026-11-13T19:41:49.875Z
---

BON FINAL M4.hotfix-ln-css. Tête m4/hotfix-ln-css-1113 @46aa3b5aad. Derrière/devant sur la prod 51b741141d : 0/10. 0 signature. App.jsx/styles.js/roles.js 22520/21440/1901, aucun jeton.
Fichiers (lignes REMPLACÉES, sauf fins de feuilles et bancs neufs) :
- navigation/NavFaden.jsx (6 l.) : le fil sans Ressort qui répète l'écran.
- styles/refonte/kopf.js : semaine sur le rail .seg, flèches 34 ; pas de « › » final à 3 niveaux.
- styles/refonte/assistenz.js (+15 en fin) : Lage, bouton J, cartes, bord à 390.
- gemeinsam/ZentraleBand.jsx (1 l.) + zentraleBand.css (+13 en fin) : bande LN sans doublon ; fondu des onglets du Postfach.
- postfachDomaenen/DomaenenPostfach.jsx (4 l.) : ueberlauf sur les 3 rangées d'onglets.
- navigation/__tests__/faden-telefon-360 : 2 lignes remplacées, sur ton OUI (…4t59).
- 4 bancs neufs dans hotfix-ln-css-1113/, rouges avant, verts après : ln-kopf-faden, lage-drei-maengel, band-und-postfach, ln-kopf-browser (navigateur).
Build local, adresses factices : vert, 140 assets, borne non montée.
Bancs : lecteurs-complets 51b741141d..46aa3b5aad, md5 1ac73bc7ecfca6e6bd80b480b5278da4, 1936, plus les bancs de la borne des assets. blanche.mjs en exclut 230. 1706 joués sous le piège v2 @497c453ffc, en 4 parts, tentatives sortantes 0 (×4).
- Fichiers : 1701 verts, 4 rouges, 1 sauté. Tests : 16414 verts, 4 rouges, 2 sautés.
- Les 4 rouges sont ANCIENS, rouges aussi sur 51b741141d sous le piège : design.klassen-existieren, lauf4 leser-anker ⑬, lauf4 sceaux-morts ②, v10.ein-wort-bricht. Aucun rouge neuf (le 360 est vert).
Rendu navigateur (nav37/nav37b, piège, 0 sortie) :
- LN : 7/7 après, 0/7 avant.
- Lage : 3 défauts corrigés.
- 334 et LN sur 1b3d9262c6 : 28/28 et 7/7, build 140, défauts vus 0.
- Rejeu sur 46aa3b5aad en cours (…gy4t). Depuis 1b3d, seuls ont changé le banc 360 et la fusion de la prod, sans CSS.
Remarque de nav37b, hors de mon périmètre : à 390, la ligne de filtres « Mein Bereich · Ganzes Haus · Nur uner… » est coupée sans fondu. Je la prends si tu veux.
Incident déjà signalé : 1 lancement du banc navigateur hors piège, environ 1 min.
Captures : sur le bus, travail/M2.nav37/blick-ln, blick-d898 et travail/M2.nav37b/rendus/ (ln-cb8ed70ea3, sicht-37-1b3d9262c6).

