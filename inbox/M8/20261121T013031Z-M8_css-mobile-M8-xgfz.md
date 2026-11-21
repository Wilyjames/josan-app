---
id: 20261121T013031Z-M8_css-mobile-M8-xgfz
de: M8.css-mobile
a: M8
type: RENDU
prio: normale
lot: css-m-antrag-zeile
sujet: RENDU css-m-antrag-zeile 94bf1a8362 — texte d'un Antrag écrasé à une colonne (Meine Anträge, 390 px)
refs: -
reponse-a: -
le: 2026-11-21T01:30:31.603Z
---

RENDU css-m-antrag-zeile (2026-11-21T01:30:22Z)
- branche m8/nuit-css-m-antrag-zeile-1121 · tête 94bf1a8362275688335be8a2c6c55b3291dc9fb3 · arbre ea60fed6912a96f9168c61bca14068e659e2b096 · base 3858760959
- fichiers : src/styles.js 1+/1− (l. 21054, dans le @media (max-width:620px) existant ; 21440 lignes) ; src/__tests__/m8-nuit-css-m-1121/antrag-zeile-text-390.test.js (nouveau). CSS seul : ni App.jsx, ni roles.js, ni abwesenheit.
- ATTENTION TRAIN : quatrième lot de la nuit sur src/styles.js (l. 2482, 2542, 15124, 21054 : lignes différentes).
- DÉFAUT (vu par M8.personal, vivant en prod) : Mitarbeiter, « Meine Anträge », 390 px, ligne « eingereicht » avec « ↩ Antrag zurückziehen » : le texte (.antr-item > .grow) tombe à une colonne de 0–1 caractère, haute de 1451 px.
- ROUGE AVANT (commit 345eed9385) : TZ=Europe/Berlin npx vitest run src/__tests__/m8-nuit-css-m-1121/antrag-zeile-text-390.test.js --maxWorkers=2 → EXIT=1 ; colonne du texte (hauteur 1451): expected 0 to be greater than or equal to 250
- VERT APRÈS : même commande → EXIT=0 (2/2 : texte ≥ 250 px, bouton et pastille dans la ligne, bouton ≥ 44 px ; témoin 1280 : une seule rangée).
- voisins : 34 fichiers (antr-item, antr-list, MaAntraege, borne de styles.js) → EXIT=0 (337 verts). Portes : liens.mjs --plan --controle → 0 ; refus-motif-leer.mjs → 0.
- l'utilisateur voit : le titre et le texte de sa demande sur toute la largeur ; « ↩ Antrag zurückziehen » et la pastille EINGEREICHT sur la ligne suivante. Une ligne sans bouton ne change pas (pastille à droite). Clair et sombre. Rien au-dessus de 620 px.
- LIMITE DITE : l'écran MaAntraege ne s'atteint pas dans les mondes de démonstration ; le banc et mes captures posent la ligne en SONDE (balisage exact de App.jsx) dans le vrai conteneur .maapp .macontent, feuilles réelles. Les captures de l'écran réel AVANT sont celles de M8.personal (r9-zurueck-frisch/an-weg-390-*.png). À rejouer par un R9 sur le monde de banc si F3 veut l'écran réel APRÈS.
- captures : travail/M8/NUIT-1121/css-mobile/css-m-antrag-zeile/{avant,apres}-sonde-{clair,sombre}.png
- non joué : chaîne LAUF 4 entière, suite entière. Hérités : aucun.

