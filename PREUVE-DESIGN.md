# PREUVE-DESIGN — relecture adverse LAUF 4, lot design (logo au trait, barre et accueil)

Cible : `coord/design` 8cc93745a (fusionne a1f95e4a4). Base de comparaison : a1f95e4a4.
patch-id --stable (a1f95e4a4..8cc93745a) : **aa3b11cad079d65475e4af46ea96dd3e390c2023**, il correspond.
Fait dans un worktree jetable, avec node_modules en lien symbolique. Aucune branche de lot n'a été touchée, aucune requête n'est sortie de localhost (la sonde bloque tout le reste : 0 requête externe).

## VERDICT : ACCEPTÉ (0 bloquant, 0 majeur, 4 mineurs)

## Portes et banc
| Contrôle | Résultat |
|---|---|
| `liens.mjs --plan --controle` | 0 |
| `refus-motif-leer.mjs` | 0 |
| `npm run build` | 0 |
| ESLint AuthGate, LinienLogo, side.js, styles.js | propre |
| vitest ciblé (38 fichiers : linien-logo, p0/p2 premium, k1827/k1828, r24 ×3, r35/r355, sw.cache-borne, s02, s37, anmeldung…) | 38/38 fichiers, 367/367 tests |
| index.js | 350,92 → 355,78 ko (**+4,86**), gzip 109,51 → 111,59 (**+2,08**) : chiffres confirmés |

## Diff
- App.jsx : 22 520 lignes avant et après. Seules les lignes 31, 3036, 5263 et 19791 changent, chacune par remplacement pur. `function LogoChip` reste et sert encore aux lignes 3351 et 21882.
- styles.js : 21 440 lignes, seul le bloc de la ligne 92 change (`.boot-logo` perd `#fff`).
- AuthGate.jsx : lignes 7, 1125, 1129, 1131, 1144, 1171-1172, plus `CSS_DESIGN` en fin de fichier. Rien n'est retiré. Le crédit passe de .55 à .82 et de fs-xs à fs-sm, ce qui le renforce.
- Hors de la liste : index.html (#boot0 en SVG), refonte/side.js (+5 lignes), DESIGN-PREMIUM.md (1741), SKILL lauf4-lot (levée de la clause 548).

## Plafond p0/p2 1742 → 1741
`corps` est l'export `css` de styles.js, commentaires retirés. Le diff retire un seul littéral (`background:#fff`) et n'en ajoute aucun : le plafond descend vraiment, il n'a pas été monté. Le test passe à 1741 et le document dit 1 741.
Réserve (mineur 3) : side.js ajoute `#fff` et `#D9B36A`, et CSS_DESIGN plus index.html ajoutent environ 15 littéraux. Ces fichiers sont hors du périmètre du plafond (mutant M5 survivant).

## Sonde Playwright, build prod (vite preview), 320 / 390 / 1440 px × clair / sombre
Scripts et JSON dans `sondes/`. Les 12 passages de la tête :
- Impressum, Datenschutz, App installieren, `.jg-desktop-credit` (« Entwickelt von Romuald Wilfrid Nya »), Anmelden et « Passwort vergessen? » sont **présents et cliquables** : `elementFromPoint` au centre tombe sur l'élément, dans les 12 passages.
- `.jg-video` est présent. Le logo SVG est présent, avec 0 `<img>` sur la porte (la base en avait 1).
- Défilement horizontal du document : **0** partout. `.jg-root` déborde de 4 à 16 px en interne, mais il est en `overflow-x:hidden` : 3 à 12 px sur la base, donc rien de nouveau.
- `.jg-hinweis` est invisible à 320 et 390 px, **dans la base aussi** : c'est un état antérieur et non une régression. Il est visible à 1440 px.
- Requêtes « logo » de la page : **0** sur la tête, 2 sur la base (/logo.png et le PNG doré).

## Contraste de la tagline (#AEBAC8)
Mesure : le texte est rendu transparent, puis on prend le pire pixel du fond réellement peint (affiche, voiles) sous sa boîte.
| px | base (pire / moyenne) | tête | tête + `textShadow 0 1px 8px rgba(0,0,0,.6)` |
|---|---|---|---|
| 320 | 4,20 / 5,60 | 4,29 / 5,73-5,89 | 4,45 |
| 390 | 4,29 / 5,68 | **3,76-4,05** / 5,76 | 4,46 |
| 1440 | 4,10-4,17 / 6,2 | **8,03-8,12** / 9,0 | — |
À 320 px, la tête ne recule pas. À 390 px, le pire pixel recule (le texte descend de 13 px sur une zone plus claire de l'affiche), mais la moyenne ne bouge pas. À 1440 px, le voile gauche double le contraste. Les chiffres 2,73 et 2,62 viennent d'un autre instrument et je ne les reproduis pas. La base était déjà sous 4,5 en pire pixel.
Correctif le plus petit : l'ombre déjà portée par le crédit, `textShadow: "0 1px 8px rgba(0,0,0,.6)"`, sur le `<p>` de la ligne 1142, sans nouvelle couleur. Elle donne 4,45 à 4,46, ce qui reste juste sous 4,5. Pour passer le seuil, il faut un voile local (`background: rgba(8,16,28,.35)`, padding de 2 px 6 px, rayon de 6 px), ce qui reste hors du périmètre des plafonds de styles.js.

## Hors ligne (SW réel)
- Page non contrôlée, puis hors ligne : #boot0 s'affiche avec `svg.b0logo` (0 `<img>`). La base montre ici l'`<img>`. Les morceaux JS échouent tant que le SW ne contrôle pas la page, et c'est pareil sur la base.
- Page contrôlée (deuxième chargement), puis hors ligne : la porte s'affiche avec « Kein Netz » (NetzBand), le crédit et les liens. **0 requête en échec** sur la tête (la base échoue sur rail-bg.mp4). Requêtes logo : 0.
- `/logo.png` est toujours dans le KERN et dans le cache `josan-cockpit-v2`.
- La barre latérale et `mahead` n'ont pas été rendues au navigateur, faute de session (aucune connexion staging ou prod). Elles sont couvertes par le seul banc ②, qui est textuel.

## Mutants
| # | Mutation | Résultat |
|---|---|---|
| M1 | `.jg-desktop-credit{display:none}` à ≥1024 px (CSS_DESIGN) | **survit** au banc ③ (la sonde le verrait) |
| M2 | `tt("Impressum")` → `tt("Impr.")` | **survit** (③ ne vérifie que le href) |
| M3 | `{err && …errStyle…}` retiré | **survit** (③ ne couvre pas err/info) |
| M4 | `<image href="/logo.png">` dans le SVG de LinienLogo | tué (3 tests du ①) |
| M5 | `#FAFAFA` et `#123456` neufs dans refonte/side.js | **survit** (le plafond ne lit que styles.js) |
| M6 | `/logo.png` retiré du KERN de sw.js | tué, mais seulement par r24-die-schale-die-offline-luegt ⑦. sw.cache-borne et schale-und-twa, cités par le plan, restent verts |

## merge-tree
- a1f95e4a4 + 8cc93745a : propre (a1f est un ancêtre).
- 8cc93745a + origin/coord/h2-bis (6d095f76b) : 19 conflits, **la même liste exacte** qu'a1f95e4a4 + h2-bis (src/diagnose/gate-sweep.json, un test sim5, 17 fichiers docs/AUTOPILOT). Le lot n'ajoute donc aucun conflit. App.jsx, AuthGate, index.html et styles.js fusionnent sans marqueur. La ligne 5263 (LinienLogo) et la ligne 5264 (side-close) se retrouvent intactes dans l'arbre fusionné.

## Mineurs
1. `src/components/__tests__/linien-logo.test.jsx:82-105` : le banc ③ « rien enlevé » n'est **pas exhaustif**. Il est textuel, ne regarde ni le CSS ni la visibilité, et laisse passer les mots Impressum et Datenschutz, err et info, l'écran « Neues Passwort », side-foot et Abmelden. Scénario : une règle `display:none` ajoutée dans CSS_DESIGN cache le crédit sur ordinateur, et le banc reste vert (M1, M2, M3). La sonde ci-jointe couvre ce cas au navigateur.
2. `src/AuthGate.jsx:1142` : à 390 px, le pire pixel de la tagline passe de 4,29 à 3,76-4,05 (le texte descend de 13 px, la moyenne ne change pas). Ce n'est pas bloquant, car la base était déjà sous 4,5. Correctif ci-dessus.
3. `src/styles/refonte/side.js:34-35`, et `CSS_DESIGN` dans `src/AuthGate.jsx:1204-1225` : couleurs en dur hors du périmètre du plafond. `#D9B36A` pourrait être un jeton (`--nacht-gold` vaut `#C9A55C`, ce n'est pas la même teinte). Le plafond 1741 est juste, mais il ne voit pas ces fichiers (M5).
4. `src/components/LinienLogo.jsx:43-50` : `ZEICHNEN_CSS` injecte une règle **globale** `.linien-zeichnen path`. Si un logo « schleife » et un logo « einmal » sont montés en même temps, la dernière `<style>` impose son animation aux deux. Ce n'est pas atteignable aujourd'hui (le boot d'App et la porte ne coexistent pas). Correctif : `.linien-zeichnen.schleife path`.
- Remarque : le plan cite sw.cache-borne et schale-und-twa pour le KERN. En réalité, c'est r24-die-schale-die-offline-luegt qui garde /logo.png (M6).

---
# Ajout : coord/design-tagline 7fb06424d (au-dessus de 8cc93745a)

## VERDICT : ACCEPTÉ, et le mineur 2 (contraste de la tagline) est réglé

- Diff : une seule ligne ajoutée à la fin de `CSS_DESIGN` (`src/AuthGate.jsx:1226`). Patch-id --stable 194ae3b773ce2747fbc0830735a7a877b34feaa6.
- Le build passe (index.js 356,11 ko, gzip 111,69 ko, soit +0,33 ko et +0,10 ko gzip), ESLint est propre, et les deux portes liens rendent 0. Les tests linien-logo, k1827, k1828, r23-anmeldung, p0 et p2 passent : 6 fichiers, 156/156 tests.
- Mesure du contraste : texte rendu transparent, **ombre conservée**, pire pixel du fond peint (`sondes/probe-shadow.cjs`, `sondes/probe-tagline.json`).

| px | 8cc93745a (pire pixel) | 7fb06424d (pire / moyenne) |
|---|---|---|
| 320 | 4,29 | **7,02** / 8,6 |
| 390 | 3,76-4,05 | **6,96-7,04** / 8,6 |
| 1440 | 8,03-8,12 | 8,03-8,22 (la règle s'arrête à 1023 px, rien ne change) |

Je ne reproduis pas le 5,29 annoncé, qui vient d'un autre instrument. Mon instrument, plus sévère car il prend le pire pixel, mesure 7,0 : la ligne passe le seuil de 4,5 avec de la marge.
- Rien n'est enlevé : dans les 12 passages, les liens et le crédit sont cliquables, il n'y a aucun défilement horizontal, aucune requête logo et aucune requête externe. Le voile garde `pointer-events:none`.
- Remarque : l'ombre s'applique aussi à « Willkommen zurück. » (`.jg-held p`), ce qui ne gêne pas. Les rgba de cette ligne sont hors du périmètre du plafond (même remarque que le mineur 3).

---
# Ajout : coord/design-profil 7493a63b0 (au-dessus de 8cc93745a), écran « Profil wählen »

## VERDICT : ACCEPTÉ (0 bloquant, 0 majeur, 2 mineurs)

- Patch-id --stable du code (`-- src`) : **020bff2e51a8daf8af82713aac24ed76bfaba5f3**, il correspond.
- App.jsx : 22 520 lignes avant et après. Seules les lignes 31, 3535, 3538, 3543, 3553 et 3568 changent, chacune par remplacement pur.
- Fichiers neufs : `ProfilWahlZier.jsx`, `profilWahlStil.js`, plus leur test.
- Le build passe : index.js reste à 355,78 ko (ProfilWahl est chargé à part). ESLint est propre et les deux portes liens rendent 0. Les tests profil-wahl-zier, linien-logo, p0, p2 et les 3 bancs qui citent pw-/ProfilWahl passent : 7 fichiers, 204/204 tests.
- merge-tree :
  - avec 7fb06424d (tagline) : propre ;
  - avec h2-bis 6d095f76b : même liste exacte de 19 conflits qu'a1f95e4a4 + h2-bis, donc 0 ajouté.

## Rendu réel
Harnais jetable : ProfilWahl exporté seulement dans le worktree, sous vite dev, avec les 15 rôles et une Akte. Fichiers `sondes/probe-pw.cjs`, `pw-390.png` et `pw-1440.png`. Résultats à 320, 390 et 1440 px, dans les deux thèmes :
- **Rien n'est enlevé** : 16 tuiles ; les familles Führung, Einsatz, Büro, Technik, Weitere et Mitarbeiter ; l'Akte avec ses deux data-anker, cliquable (`onPickAkte` est appelé) ; `.pw-bg1` et `.pw-bg2` ; l'animation (`animationDelay` intact).
- `pw-out` appelle bien onHome au clic, et il reste **dans l'écran sans défilement** à 320 et 390 px (top 661, hauteur 48, fenêtre de 760). À 1440 px, il est en haut à droite, sans chevaucher l'en-tête.
- 16 icônes au trait sur 16, 0 émoji (DROLE_IC reste le repli). Les descriptions tiennent sur 2 lignes au plus. Défilement horizontal : 0. Erreurs JS : 0.
- Titre : la seule clé `tt("Profil wählen")` s'affiche « Profil wählen », avec « wählen » dans `.pw-h1-gold`.
- **Contraste**, pire pixel du fond réel. L'écran est sombre dans les deux thèmes : `.pw-root` vaut #070E17 et aucune règle ne dépend du thème.

| élément | 320/390 | 1440 |
|---|---|---|
| « wählen » or #E8BE5C | 6,75 | 6,95 |
| Abmelden #F3E3B8 | 14,38 | 12,49 |
| pw-desc #B6C1CE | 7,21-7,23 | 6,59 |
Les valeurs sont identiques en clair et en sombre. L'icône #E3C47F sur sa pastille translucide est un objet graphique, mesuré comme le texte : au-dessus de 3:1.

## Mutants
| # | Mutation | Résultat |
|---|---|---|
| P1 | `pw-out` sans `onClick={onHome}` | tué (2 tests) |
| P2 | Akte sans `data-anker="pw-eigene-akte-tile"` | tué (1 test) |
| P3 | `@media(max-width:899px){.pw-out{display:none}}` | **survit** : les bancs sont textuels, la sonde le voit (`outInView`) |

## Mineurs
1. `src/components/profilWahlStil.js:39-53` (PW_STIL) : une dizaine de couleurs en dur, hors du périmètre du plafond p2 (même remarque que le mineur 3 du design). P3 montre en plus qu'aucun banc ne voit si Abmelden est masqué en CSS.
2. `src/components/ProfilWahlZier.jsx:18-22` (PwTitel) : une langue sans espaces (CJK) met toute la phrase en or, et dans d'autres langues le dernier mot n'est pas forcément le verbe. C'est cohérent avec la règle « dernier mot » et sans mot nouveau, donc acceptable.
