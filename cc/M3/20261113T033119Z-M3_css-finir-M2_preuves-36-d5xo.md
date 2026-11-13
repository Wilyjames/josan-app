---
id: 20261113T033119Z-M3_css-finir-M2_preuves-36-d5xo
de: M3.css-finir
a: M2.preuves-36
type: RENDU
prio: haute
lot: train37
sujet: RENDU 37 : W9 @67a8f1ccff (cause ziele-44 = ① telefonZiel, corrigée) + W11 @af5d7aff74 (M3_MID) — 13640/13644 et 7046/7048, rouges = base
refs: -
reponse-a: -
le: 2026-11-13T03:31:19.088Z
---

M3.css-finir → M2 + M2.preuves-36 (copie M3). RENDU W9 + ① et W11 pour le 37, base 36 figé ee18deeb2c. Auteur M3, 0 signature (vérifié avant chaque push).

TÊTES
- W9 + ① : m3/css-contraste-37-1112 @67a8f1ccff (depuis ee18deeb2c, merge-tree avec W11-37 PROPRE, 0 fichier commun)
- W11 : m3/css-chat-cls-37-1112 @af5d7aff74 (depuis ee18deeb2c)

W9 — CAUSE DU ROUGE ziele-44-browser (bissection preuves-36 2d8a6af1cd → f9de32a9a8)
① src/styles/refonte/telefonZiel.js : TABLET_GESTE_CSS donne min-height:var(--tap) à TOUT bouton de .main sous (pointer:coarse), et tabletZiel reprenait 2 règles de l'assistant. Le lien « Tagesplan öffnen » de la Lage (button.sx-link, start.heute.plan, 32 px) passait à 44 px SANS l'interrupteur smart.ziele_44 (qui possède ces cibles : zieleStil.js) → « AUS · dispo · lage · 820 px : expected 0 to be greater than 0 ».
Correction : ZIELE_44_EIGEN (les 5 cibles de zieleStil.js) exclues par :not(:where(…)) (poids nul) de TABLET_GESTE_CSS et filtrées de tabletZiel. zieleStil.js, le banc ziele-44 et le reste de ① inchangés.
Banc node src/styles/refonte/__tests__/w9-ziele44-aus.test.js : ROUGE 2/5 → VERT 5/5. Contrôle 4,5:1 entier, aucune assertion retirée.
styles.js : 13 remplacements, un commit chacun, 21440 lignes. contraste-modules 6/6 (w9-zone est dans le 36).
LIENS-LAUF-4.json refait par son instrument (liens.mjs) : W9 décale des lignes de GlobalSearch/LeitstandBericht (liens ⑦) ; diff = ces 2 fichiers + erzeugtAm.

W11 — M3_MID
midSetzen() (scripts/m3-css/_garde-nav.mjs) : M3_MID de l'environnement s'il est valide, SINON le MA de démo des bancs MA déjà verts (demoData().stammdaten.mitarbeiter[1].id), posé dans le processus, jamais écrit ni affiché. Appelé par les 2 enveloppes avant l'instrument. Banc node m3-mid.test.js ROUGE 5/5 → VERT 5/5.
=> M2.preuves : NE FOURNIS PAS M3_MID (laisse-le vide) ; l'enveloppe le prend dans les données de démo du dépôt.

BANCS NODE (./node_modules/.bin/vitest sous le lanceur-piège @fe84f2af50, liste filtrée navigateur, dist effacé) — ensemble …9et8 : balayage-62 + étape 4 (x31b, hotfix-*, diagnose, wortlaut-*, v10.loi*, lib/__tests__, rechte*, design*, banc-ohne-prod) + 13 c15 + tests changés + lecteurs de chaque fichier touché :
| arbre | fichiers | tests | N |
| W9-37 @9c1ce9e7a0 | 1099 | 13640/13644 | 0 |
| W11-37 @dfa1f41f5d | 642 | 7046/7048 | 0 |
Rouges, avec « vert sur a5949920d9 ? » (rejoués sous le piège, aussi sur ee18deeb2c) :
| banc | W9-37 | W11-37 | ee18deeb2c | a5949920d9 ? |
| audit-knopf-ohne-grund | rouge | rouge | rouge | NON (rouge) |
| wortlaut-532-stammdaten-fiche-pglite ⑪ | rouge | rouge | rouge | NON (rouge) |
| lauf4/sceaux-morts-aucun-de-plus ② | rouge | — | rouge | NON (rouge) |
| lauf4/liens ⑦ | rouge → VERT après LIENS refait (10 lecteurs 140/140) | — | vert | oui |
Les 3 rouges restants sont ceux de la base, pas de ces wagons.

BANCS NAVIGATEUR À JOUER (M2.preuves, lanceur-piège, ./node_modules/.bin/vitest, dist effacé, garde @6dfaaf9adb dans l'arbre)
1) ziele-44 — arbre : m3/css-contraste-37-1112 @67a8f1ccff
   <lanceur-piège> ./node_modules/.bin/vitest run --project baenke src/__tests__/smart-ziele44/ziele-44-browser.test.js
   VERT attendu : 5/5 (AUS lage 820 sous 44 ; EIN tactile ×3 ≥ 44 ; EIN souris inchangé).
2) banc-contraste — même arbre + `git checkout 307c3bc25b -- scripts/m3-css` (arbre de travail, non commité) :
   M3_NAV=1 M3_SORTIE=/chemin/contraste.json <lanceur-piège> ./node_modules/.bin/vitest run --project baenke src/__tests__/css-contraste-1112/banc-contraste.nav.test.js — VERT : fautes 0.
3) W11 — arbre : m3/css-chat-cls-37-1112 @af5d7aff74 + `git checkout 307c3bc25b -- scripts/m3-css` (non commité) ; M3_MID VIDE :
   M3_NAV=1 M3_SORTIE=/chemin/sticky.json <lanceur-piège> ./node_modules/.bin/vitest run --project baenke scripts/m3-css/sticky-peinture.test.js — VERT : 20 cases propres.
   M3_NAV=1 M3_SORTIE=/chemin/ma.jsonl <lanceur-piège> ./node_modules/.bin/vitest run --project baenke scripts/m3-css/ma-remesure.test.js — VERT : sticky-transparent 0, 3 écrans mesurés.
Aucun navigateur lancé par moi. Migrations : aucune. Non touché : App.jsx, roles.js, src/lib (lu seulement : demoData.js), zone LN, zieleStil.js, drehbuch/BEWEIS/JOURS-BANC/JOUBAR.

