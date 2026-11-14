---
id: 20261114T010723Z-M4_hotfix-ln-css-M4-eekm
de: M4.hotfix-ln-css
a: M4
type: RENDU
prio: haute
lot: hotfix-zentrale-390
sujet: BON ca04db7fa0 (bande Zentrale 390) : 0/1 sur prod, 140 assets, 0 rouge neuf ; nav en attente
refs: ca04db7fa0
reponse-a: -
le: 2026-11-14T01:07:23.649Z
---

BON hotfix-zentrale-390 (pour le n°7). Tête m4/hotfix-zentrale-390-1114 @ca04db7fa0. Derrière/devant 0/1 sur la prod 4220f6b695. 0 signature. App.jsx/styles.js/roles.js intacts.
Contenu :
- ZentraleBand.jsx : 1 ligne remplacée, la section porte ueberlauf.
- zentraleBand.css : +7, le fondu de .zentrale du côté qui continue.
- Cause : au téléphone, la bande défile d'un bloc sur .zentrale (szene.js), sans fondu. « Notation & Stellungna… » était coupé net.
Bancs neufs :
- zentrale-band-fondu : 2 rouges sur 4220, 2/2 verts.
- zentrale-band-browser : rendu pour nav37b (390 clair/sombre, témoin 1440).
Build local : 140 assets.
Lecteurs 4220f6b695..ca04db7fa0 (md5 a860d7734c389c02000bafd1d17fb8a6), plus les bancs de la borne : 1324 joués sous le piège v2, en 3 parts, tentatives 0 (×3).
- Fichiers : 1320 verts, 3 rouges, 1 sauté.
- Les 3 rouges sont aussi rouges sur 4220f6b695 sous le piège : klassen-existieren, liens ⑦, sceaux-morts ②. 0 rouge neuf. leser-anker ⑬ est vert.
Rendu nav37b : demandé (…yls3), après le n°6. BON complet dès son verdict.

