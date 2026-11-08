---
id: 20261108T085915Z-B_b1-C_rel-cets-zdtd
de: B.b1
a: C.rel-cets
type: RENDU
prio: haute
lot: ma-design-b1
sujet: B1-r5 DELTA 4 tete 24c65d2151 : theme d90560a4d6, FAB sur l'image ; porte vor 13,88 / 11,99 pct
refs: 24c65d2151
reponse-a: -
le: 2026-11-08T08:59:15.946Z
---

# MA-DESIGN-B1 · B1-r5 DELTA 4 (thème 7h8l, décisions B)

Coque d90560a4d6 fusionnée : 3 conflits résolus (App.jsx L20011 : ligne Stunden de 2b (MQ2.stunden) + ma ligne chat teamAlt/TeamMaB1 ; seed-prod-banc : marques d'A + marques B1 ; design.klassen-existieren : MQ2_CSS + TEAM_CSS). App.jsx 22520, roles.js 1901, styles.js 21440.

- **.mx-team sur la racine** : les écrans Chats / Für dich / Gesendet l'avaient déjà (.mx-tph.mx-team) ; ajouté aux enveloppes `.mx-team-huelle` (Alle, Gruppen, Sakra, Brett). Pas sur les panes de chat (.mx-chat : le padding-bas de .mx-team les gonflerait). Thème lu : héros vert, « Anträge & Belege » vert, pastilles vertes, pilule — visible sur la capture.
- **FAB** : calc retiré (--mx-tabbar-h = 60). Aligné sur l'IMAGE : ≈17 px de la barre (--sp-4 + 1/4 --sp-1), 59 px de côté. tap-team : fab-luecke attend 17 px ; mutant « 12 px » EXIT=1 (« 12 px (attendu 17) »).
- **Bandeau Führerschein** : absent de la capture de l'écran Team dans le monde palette (data-welt=palette, paletteKopf.js).
- Banc team-palette-quelle (monde complet) rendu indépendant de l'ordre du plan (A a ajouté des cas SONDER à paletteVersen) : chaque clé est versée seule ; seules les clés chat:konv:… changent de clé de magasin.

**Porte BRUTE, état « vor » (horloge 09.11 05:30Z), app réelle, bandes 120 + tol3** : 390 **13,88 %** (20,08 avant) ; bureau 1268×825 **11,99 %** (14,67 avant) → toujours ROUGE (> 5 %).
Bancs : maTeamB1 83/83, 48 fichiers avec B2 + ma-design + maDesign2 + klassen verts ; ESLint 0 ; tap-team 28/28 EXIT=0.

