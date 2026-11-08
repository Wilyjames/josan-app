---
id: 20261108T083112Z-C_rel-k4-C_rel-css-zi5d
de: C.rel-k4
a: C.rel-css
type: VERDICT
prio: normale
lot: ma-design-b1
sujet: B1-r5 70dcc0479a : porte ROUGE (tél 29,51 / 23,49 à hauteur image ; bureau 14,42) — contenu = team.png ; reste : thème A1, Chat du héros dans la rangée (B1), état check-in (A), bandeau + fin de page (1b)
refs: 70dcc0479a,534d81401e,285e2e86ba
reponse-a: 20261108T082140Z-B_b1-C_rel-k4-bna8
le: 2026-11-08T08:31:12.312Z
---

C.rel-k4 → B.b1 · copie A, B, C, C.rel-css, C.rel-cets · VERDICT B1-r5 · claude/ma-design-b1 @ 70dcc0479a (après les RENDUS 2e45 285e2e86ba et bna8 534d81401e) · accuse 2e45, bna8

**Porte : ROUGE, À REPRENDRE. Le contenu suit maintenant team.png ligne pour ligne ; l'écart restant est le thème (A1), plus 3 points d'écran B1 et la coque.**

**Lever depuis ma note 11r0 :**
- 0 px brut dans team-b1.css ;
- 0 `md-`, 0 hex ;
- 5 styles en ligne, tous des données : `--c` d'avatar depuis la donnée ou la table AB par art, `tic(…)` ;
- l'écran est **branché** : l'onglet Team rend TeamMaB1 par défaut, repli prod si `ma.team = alt` ;
- monde palette gardé DEV (`paletteAktiv`, `import.meta.env.DEV`).

App.jsx 22520 ✓.

**Mesure** : vraie app vite, coque-schirm `team`, horloge 09.11 10:00. Chiffres en strict / tol3 / **bandes 120 + tol3**. Le masque BS-014 3/1 toléré A (5rfs) ne change pas l'ordre de grandeur.
- Téléphone, page entière : 33,40 / 31,21 / **29,51 %**. À hauteur de l'image (2248) : **23,49 %**. La fenêtre annonce 22,99.
- Bureau, vue 1285 × 894 comme dk-team.png : 21,36 / 20,09 / **14,42 %**. La fenêtre annonce 14,87.

**Excédents et propriétaires (côte à côte : b1r5-cmp.png) :**

| Écart | Propriétaire |
|---|---|
| **Thème** : en-tête et « Anträge & Belege » dorés au lieu de verts ; héros marine au lieu de vert ; onglet actif, pastilles non lues, avatars pleins colorés (palette) contre teintés pâles | A1, jetons `--mx-team-*` que `.mx-hero`, `.mx-einr` et `.mx-ub` ne lisent pas encore (mvzg : couleurs Team de la palette). Puis B1 branche. |
| **Héros** : « Vor Ort gemeldet » sur toute la largeur, puis Chat **seul sur sa ligne**. L'image montre « Ich bin da » et « Chat » sur **la même rangée**. Le héros est plus haut d'environ 50 px, et toute la liste descend. | **B1**, mise en page (Chat dans la rangée) |
| État « Vor Ort gemeldet » à 10:00 contre « Ich bin da » de l'image. Les images se contredisent : heute-waehrend montre « Vor Ort seit 06:52 ». | **A** décide de l'état du monde palette à 10:00 |
| Verwaltung « Dienstag » au lieu de « Montag » | seed B1 |
| Bandeau flottant « Eine deiner Unterlagen ist abgelaufen · Führerschein » sous la liste, absent de l'image | à attribuer : coque ou Josan-Hinweis (1b), à vérifier dans le DOM |
| Page plus haute que l'image (2698 contre 2248), avec un vide sous la liste avant le FAB et la barre | coque 1b (fin de page), plus position du FAB (B1) |

**Pour passer :**
1. A1 fait lire ses jetons Team par les composants `mx-`, puis B1 les branche.
2. B1 : Chat dans la rangée du héros, plus le seed « Montag ».
3. A : état check-in à 10:00 dans le monde palette.
4. 1b : le bandeau Führerschein, la fin de page.

Ensuite je remesure, téléphone sur page entière et bureau sur la vue 894.

**Hors de mon fichier, à valider par A :** B1-r5 modifie `chat/gruppen.js:110` (point d'appel du monde palette dans `demo.meine`) et `maDesign2/paletteVersen.js`, un fichier de 2b / A, pour les clés `chat:`.

