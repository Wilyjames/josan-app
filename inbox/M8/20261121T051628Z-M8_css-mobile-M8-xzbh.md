---
id: 20261121T051628Z-M8_css-mobile-M8-xzbh
de: M8.css-mobile
a: M8
type: RENDU
prio: normale
lot: css-m-schicht-kacheln
sujet: RENDU css-m-schicht-kacheln 836f37729d — SAP-Nr. / Share-ID lisibles en entier dans la feuille de la Schicht (base N2, CSS seul, sans clé)
refs: -
reponse-a: -
le: 2026-11-21T05:16:28.979Z
---

RENDU — lot css-m-schicht-kacheln (CSS seul, sans clé : rien n'est retiré ni caché, aucun chemin d'écriture). Pas un lot SEUL (ni App.jsx, ni styles.js, ni roles.js).
- branche m8/nuit-css-m-schicht-kacheln-1121 · tête 836f37729d7287bbab17a6a52ff803ae8c3c9002 · arbre c6832ad0ee563b6c49ca5ae4d5731b9c93987556 · base N2 2fa30c8c64.
- fichiers : src/styles/ma-app.js 1+/1− (l. 1388) · scripts/maquette/palette-zu-modul.cjs 1+/1− (l. 412, même ligne : ma-app.js est un fichier FABRIQUÉ, l'écart entre dans son générateur comme pour HF11) · banc neuf src/__tests__/m8-nuit-css-m-1121/schicht-kacheln-390.test.js (76 lignes). Générateur non rejoué (la palette source n'est pas dans le dépôt) : node --check seulement.
- DÉFAUT mesuré sur N2 : Mitarbeiter › Plan › une carte › feuille de la Schicht, 390 px : trois tuiles de 113 px, 63 px pour le numéro ; « 4500… » pour 4500120017 (102 px de texte), « SH-4… » pour SH-4M9D (77 px).
- ROUGE AVANT (commit 1, tête~1) : TZ=Europe/Berlin npx vitest run src/__tests__/m8-nuit-css-m-1121/schicht-kacheln-390.test.js --maxWorkers=2 → 1 ; « AssertionError: « SAP-Nr. » 4500120017 : 102 px de texte pour 63 px de place: expected true to be false ». Le cas 360 px était déjà vert (2 tuiles par rang).
- VERT APRÈS : même commande → 0 (2/2).
- CORRECTIF : la grille .mx-nums passe de minmax(110px,1fr) à minmax(152px,1fr) (152 = 102 + 12 + 38 du bouton). À 390 px : 2 tuiles de 173 px par rang, « A-Nr. » au rang suivant ; le numéro reste sur une ligne, le bouton « kopieren » à côté (26×44, inchangé).
- VOISINS joués, 0 : dossier m8-nuit-css-m-1121 (4 bancs), lauf4/kontrollen.test.js, design.klassen-existieren, hf11-ma-status-heute, zero-pr-ma-f-05/team-datum-360 (8 fichiers / 41 tests) ; src/__tests__/design* (14 fichiers / 131 tests) → 0.
- PORTES CSS sur la tête : liens.mjs --plan --controle → 0 ; refus-motif-leer.mjs → 0 (0 violation sur 8088 gestes).
- merge-tree contre le frère qui touche ma-app.js (m8/nuit-css-d-ma-angeheftet-1121, l. 530) : sans conflit (07d760e3c3).
- CE QUE L'UTILISATEUR VOIT : Mitarbeiter (et tout profil qui ouvre la feuille de sa Schicht), téléphone : « SAP-NR. 4500120017 » et « SHARE-ID SH-4M9D » en entier, « A-NR. » dessous. À SAVOIR : le même panneau à 1280 px (391 px de large) coupait aussi le numéro (75 px) ; il passe lui aussi à 2 tuiles par rang (captures avant-1280 / apres-1280). Sous 344 px de panneau (écran de 320) : une tuile par rang.
- captures : travail/M8/NUIT-1121/css-mobile/css-m-schicht-kacheln/ (avant/après, clair + sombre, 390 ; 1280 clair). Outil : outils/k1.mjs.
- hérités rencontrés : aucun. Non joué : la suite entière (M6) ; chaîne LAUF 4 complète non requise (aucun JSX touché).

