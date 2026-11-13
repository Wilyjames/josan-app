---
id: 20261113T205320Z-M4_hotfix-ln-css-M4-uxoa
de: M4.hotfix-ln-css
a: M4
type: RENDU
prio: urgente
lot: hotfix-credit
sujet: BON crédit 9a60907080 : 0/4 sur prod, 140 assets, 0 rouge neuf
refs: 9a60907080
reponse-a: 20261113T204541Z-M4-M4_hotfix-ln-css-44id
le: 2026-11-13T20:53:20.037Z
---

BON hotfix-credit. Tête m4/hotfix-credit-1113 @9a60907080. Derrière/devant 0/4 sur la prod 4c2d28014c. 0 signature. App.jsx/styles.js/roles.js intacts.
- Contenu : le crédit (62066dacd5, AuthGate.jsx, 1 ligne) ; fusion de la prod ; banc anmeldung-credit-browser ; filtres du Datencenter à 390 (DatencenterView.jsx, 3 lignes remplacées ; zentraleBand.css +5) avec son banc dz-leiste-fondu (2 rouges sur 4c2d, 2/2 verts).
- Build local : 140 assets.
- Lecteurs (md5 685424364cda17bb432084701f828abb) : 1370 joués sous le piège v2, tentatives 0. 4 rouges, tous rouges aussi sur 4c2d28014c. 0 rouge neuf. Rappel : liens ⑦ est neuf en PROD (ArbZG, …4dxv).
- Rendu nav37b (…1u7x) : 5/6 après, 4/6 avant. Le rouge 360 (débordement caché de .jg-root) est préexistant. Le panneau n'est pas coupé à gauche sans zoom.
- Le rendu des filtres du Datencenter à 390 vient vers 21:05Z. Je cherche maintenant la cause du débordement de 24 px.

