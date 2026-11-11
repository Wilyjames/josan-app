# RAPPORT — A.u-styles-prep (branche a/u-styles-prep-1111)

Poste : préparateur CSS. Écrit les remplacements exacts pour `src/styles.js` / `src/styles/` dans `PATCHS-STYLES/<faute>.md`, sans jamais toucher ces feuilles ; A.u-styles applique.
Base : origin/claude/coord-trains-27-28-pamhni @2a8b95bc09 + `git merge origin/a/fix-styles-1111` @8886bbb4b0 (avance rapide).

## Fait
- **HOTFIX-TEAM-1** (ordre de Wilfrid, CSS Team Dispo) — `PATCHS-STYLES/HOTFIX-TEAM-1.md`, PRÊT, remis à A.u-styles : `styles.js:12680`, la cale `.mobbar-platz` (64 px) reste sous Team en plein écran au téléphone (page qui défile dans le vide, 7 onglets, 390 et 360).
- Tour local de Team (vite `?dev=dispo`, 7 onglets, 390 / 360 / 1440 / 1900, plein écran et intégré). Tout le reste est dans dispoteam, envoyé à M1.t-dispoteam sur le bus :
  - A (…6hw7) : après « ← Zurück », Team garde la hauteur et les marges EN LIGNE du plein écran (`useResthoehe`, KommTeam.jsx:361-414) → page qui défile de 57 px, bande disparue, boutons du haut ivoire sur blanc, saisie coupée = la capture de Wilfrid. Preuve : un `resize` simulé remet 923 px / −36 px à 1900.
  - B…E (…8j8c, rectificatif …ed8j) : bouton « übernehmen » à x=0, Anfragen rogné sans ellipse, titre du fil coupé à 390, volet droit sans rapport avec l'onglet.
- **Six bancs écrits et poussés, fiches PAS encore écrites** (corrections exactes ci-dessous, jouées sur une copie hors dépôt) :

| faute | fichier:ligne | AVANT → APRÈS (1 ligne pour 1) |
|---|---|---|
| FIX-STYLES-ANYWHERE | styles.js:871 et :2805 | `overflow-wrap:anywhere` → `overflow-wrap:break-word` (`.antr-detail`, `.kf-item-g`) |
| P007-2 | styles/ma-app.js:1615 **et** scripts/maquette/palette-zu-modul.cjs:639 (même texte) | à la fin de la ligne, ajouter `.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra,.mx-team-gruppe,.mx-team-alle) .mx-bb{max-width:100%;box-sizing:border-box}.maapp :is(.mx-team-gruppe,.mx-team-alle) .mx-txt{overflow-wrap:break-word}` (pas d'`anywhere`) |
| 026-2 | styles.js:14305 | ` overflow-wrap:break-word}` → ` overflow-wrap:break-word}@media(max-width:820px){.nwahl-refus{max-width:min(22rem,80vw)}}` |
| 023-F3 | styles/scrollFein.js:86 | `.content .sec-b:has(>.drow)>.drow{…}` → `.content .sec-b:has(>.drow)>.drow,.content .sec-b:has(>.drow)>:first-child{scroll-snap-align:start}` |
| P035-2 | styles/refonte/kommunikation.js:221 | à la fin de la ligne : `.rf-komm-antr .antrag-btns>button:disabled{opacity:.45;cursor:not-allowed;box-shadow:none}` |
| 051-F6 | styles.js:3045 | à la fin de la ligne : `.kf-lt-form>label.kf-k{white-space:normal}` |

## Trouvé
- **a/fix-styles-1111 @8886bbb4b0 rend ROUGE** `src/__tests__/v10.ein-wort-bricht-nicht-in-der-mitte.test.js` (« + .antr-detail, + .kf-item-g », ordre de Wilfrid du 13.09 : pas d'`anywhere` sur du texte). Avec `break-word` : ce banc + parcours-005 / 065 / 092 = 7 fichiers, 28 tests, code 0. Dit au chef, transmis à A.
- **`src/styles/ma-app.js` est GÉNÉRÉ** par `scripts/maquette/palette-zu-modul.cjs` (banc `maDesign2/__tests__/mq2-generator-regen.test.js`, « octet pour octet ») : toute ligne changée doit l'être aussi dans le générateur. Personne du bloc uniques n'écrit dans scripts/maquette/ : RENDU « FAUTE » au propriétaire du générateur À ÉCRIRE.
- Le rapport 007 proposait `anywhere` pour P007-2 : écarté (e451f88a2 l'avait déjà retiré de cette ligne).

## Bancs (codes nus) — `src/__tests__/u-styles-prep-1111/`, feuille jugée = `U_STYLES_PREP_SRC` (défaut : `src` du dépôt)
| banc | sur le dépôt | sur la copie corrigée |
|---|---|---|
| hotfix-team-1-mobbar-platz-vollbild | 1 (3 rouges / 6) | 0 (6) |
| p026-2-refus-motif-telefon | 1 (2 / 4) | 0 (4) |
| p023-f3-kraftstoff-kasten-schnapp | 1 (4 / 5) | 0 (5) |
| p007-2-blase-langes-wort | 1 (12 / 14) | 0 (14) |
| p035-2-antrag-knopf-gesperrt | 1 (4 / 4) | 0 (4) |
| p051-f6-grund-label | 1 (2 / 5) | 0 (5) |
| fix-styles-anywhere-zwei-regeln | 1 (2 / 8) | 0 (8) |
- `npx eslint src/__tests__/u-styles-prep-1111/` → 0.
- 73 bancs voisins sur la copie corrigée : 72 verts, 1 rouge = mq2-generator-regen (P007-2 sans la ligne du générateur) ; vert une fois la ligne 639 du générateur changée aussi.
- Rejeu large (322 bancs qui lisent les feuilles) lancé sur la copie corrigée : résultat NON LU (à rejouer).

## Écartées (détail dans PATCHS-STYLES/INDEX.md)
P061-5, les six de fix-styles, F91, F16, P070-07 (déjà a/rev-papierkorb-1111 a53999bf60), P062-6 (ln), P029-5 (unterkunft), 098 (statistik), P007-3 (dépend d'OfflineLeiste.jsx).

## Les trois `wc -l` (jamais touchés)
src/legacy/App.jsx 22520 · src/styles.js 21440 · src/lib/roles.js 1901

## POINT D'ARRÊT (11.11 ~08:35Z, relève demandée par le chef)
1. Écrire les six fiches `PATCHS-STYLES/<faute>.md` à partir du tableau ci-dessus — d'abord FIX-STYLES-ANYWHERE et P007-2 (attendues par A.u-styles) — et mettre INDEX.md à jour (les cinq « en cours » + FIX-STYLES-ANYWHERE).
2. RENDU « FAUTE P007-2 » au propriétaire de `scripts/maquette/palette-zu-modul.cjs:639`, et le dire au chef.
3. Partage du chef : ce poste relit 051–100 (sauf 090) + Vidéo ; A.u-styles relit 001–050 → 026-2, 023-F3, P007-2, P035-2 sont dans SA moitié : vérifier avec elle avant de rendre (elle a un P007-2 à elle). Vérifier chaque faute sur origin/a/u-styles-1111 avant de la prendre.
4. Refabriquer la copie corrigée hors dépôt (worktree du scratchpad, perdu avec la session), rejouer les 7 bancs et les voisins.
5. Reste du hotfix Team : fils, Anträge, Anfragen au téléphone déjà vus (rien pour styles.js) ; 1440 / 1900 à finir. Parcours 071–100 non relus en détail au-delà du tri par mots-clés.
6. Après le deploy du train 30 : `git merge origin/coord/train-ecrans-5` (jamais rebase), re-vérifier les numéros de ligne.
