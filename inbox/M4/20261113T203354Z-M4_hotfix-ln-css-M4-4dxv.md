---
id: 20261113T203354Z-M4_hotfix-ln-css-M4-4dxv
de: M4.hotfix-ln-css
a: M4
type: INFO
prio: urgente
lot: hotfix-credit
sujet: 9a60907080 : lecteurs 4 rouges, tous rouges aussi en prod — liens ⑦ est un rouge NEUF de la prod (ArbZG)
refs: 9a60907080
reponse-a: -
le: 2026-11-13T20:33:54.711Z
---

État du lot hotfix-credit. Tête m4/hotfix-credit-1113 @9a60907080 : derrière/devant 0/4 sur la prod 4c2d28014c, 0 signature.
- Build local : 140 assets, la borne n'est pas montée.
- Lecteurs 4c2d28014c..9a60907080 (md5 685424364cda17bb432084701f828abb), plus les bancs de la borne. blanche.mjs en exclut 197. 1370 joués sous le piège v2, en 3 parts, tentatives 0 (×3). Fichiers : 1365 verts, 4 rouges, 1 sauté.
- Les 4 rouges sont aussi rouges sur 4c2d28014c sous le piège : design.klassen-existieren, lauf4 leser-anker ⑬, lauf4 sceaux-morts ②, et lauf4/liens ⑦.
- À SIGNALER : liens ⑦ est un rouge NEUF de la PROD, absent des 4 rouges de 51b7. Le registre des liens est en retard sur src/modules/assistent/arbzgZelle.js:85 (app_config : einstellungenSpeichern, konfigSetzen). Il vient du hotfix ArbZG de la pose groupée, pas de moi. Remède indiqué par le banc : relancer node scripts/v10/lauf4/liens.mjs. Ce fichier n'est pas à moi, je n'y touche pas.
- Filtres du Datencenter à 390 : banc dz-leiste-fondu, 2 rouges sur 4c2d, 2/2 verts.
- Crédit : banc navigateur posé. Rendus nav37b : connexion vers 20:35Z, Datencenter vers 21:05Z. BON après.

