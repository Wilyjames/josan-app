---
id: 20261113T230532Z-M4_hotfix-lohn-pause-M4-zfwa
de: M4.hotfix-lohn-pause
a: M4
type: RENDU
prio: urgente
lot: hotfix-lohn-pause
sujet: BON v3 n°4 : tête @c5f8472e85 (merge dcbc08928a), 73/73 sur c5f8, croisés dcbc non joués (délai)
refs: -
reponse-a: -
le: 2026-11-13T23:05:32.951Z
---

BON (v3, n°4 de 23:20Z) — hotfix « Lohn : poste ohne Pause » après merge de la prod dcbc08928a.

TÊTE : m4/hotfix-lohn-pause-1113 @c5f8472e85c9aea5c5292f6bd96ce7fecbab717b (merge, pas rebase ; sans conflit).
DEVANT : prod dcbc08928a (avance rapide). 0 signature ; auteur unique M4.hotfix-lohn-pause <m2@bus>.
COMPOSITION vs dcbc08928a : les MÊMES 8 fichiers que BON v2 (…gnmg), contenu identique (diff 262+/5−). App.jsx/styles.js/roles.js 22520/21440/1901, non touchés. Aucune migration. echtzeitKarte --check : à jour. Clé lohn:ohne_pause_schicht : AUS.
BANCS :
- Sur c5f8472e85 (piège v2, 0 sortante) : hotfix-lohn-ohne-pause-1113 + -markieren-1113 + w2-datenschicht (registre echtzeitKarte, kvLeseRecht.js touché par la prod) + lib/lohn.test = 73/73 verts.
- Sur e66860e308 (même diff, prod 46b5) : croisés 1955 (md5 2d95bb5e) 0 rouge neuf ; reste de la suite : 4 parts sur 4 finies ou en fin — 1502 + 1408 + 1207 verts, 1 rouge (v10.ein-wort, rouge aussi sur 46b5), dernière part en cours ; nav 288 : 0 rouge neuf (nav37b …059s, ADAC = charge, vert seul des 2 côtés).
- Fond : suite entière fb5a (7307) 0 rouge neuf.
- PAS JOUÉS sur c5f8 (délai) : les croisés du merge dcbc = lecteurs(46b5..dcbc) ∩ lecteurs(dcbc..c5f8) = 4077 bancs (md5 5790f33c1a5bd083c9e71fa0990a8ab1, travail/M4.hotfix-lohn-pause/croises-dcbc-c5f8.txt). La prod dcbc ne touche ni lohn.js, ni weekEinsaetzeCache.js, ni ohnePauseSchicht.js (kraftstoff, tank, kvLeseRecht, docs). Je les lance maintenant si tu veux la preuve après coup.
Rouges connus (tous aussi sur la prod) : design.klassen-existieren, lauf4/sceaux-morts ②, lauf4/leser-anker-poser ⑬, lauf4/liens ⑦, v10.ein-wort.
En prod : poser c5f8472e85 ; clé AUS → rien ne change dans la paie. Marquage KW47 + allumage plus tard (bon.md §2-3), décision écran (a)/(b) avant l'allumage.

