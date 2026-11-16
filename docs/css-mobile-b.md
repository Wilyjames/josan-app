# B.css-mobile (LAUF 4) — disposition mobile du bureau, hors MA et KOMM

Base : `origin/coord/train-ecrans-1` c2ca804547 · branche `coord/css-mobile-b` · 08.11.2026.
Mesure : app en **dev local** (`vite`, `?demo=dispo`), Chromium et Playwright préinstallés, contexte tactile (`isMobile`, `hasTouch`).
Les captures restent locales (scratchpad de session) et ne sont pas commitées.

## Couverture

| Profil | Vues du menu | Formats | Thèmes |
|---|---|---|---|
| Administrator (master) | 68 | 320×568, 360×640, 390×844, 414×896, 568×320, 844×390 | clair + sombre |
| Teamleiter | 36 | 360×640 | clair |
| Einsatzleitung | 37 | 360×640 | clair |
| Lohnbuchhaltung | 24 | 360×640 | clair |
| Geschäftsführung, Unterkunft, Fahrgemeinschaft, Verwaltung, LN-Management, Statistiker, Projektmanager, Kraftstoff, Fuhrpark, Materialwirtschaft, Qualitätsmanagement | 16 à 68 chacun | 360×640 (contrôle après correction) | clair + sombre |
| Administrator (contrôle après correction) | 68 | 320×568 clair, 844×390 sombre | — |

Les 16 profils du sélecteur sont couverts.

Contrôles par vue : défilement horizontal de la page, élément qui sort de l'écran hors d'un défileur, tableau plus large que son parent sans défileur, texte coupé (scrollWidth > clientWidth sans ellipse), cible tactile sous 44 px, contraste du texte en sombre (4,5:1, ou 3:1 pour le grand texte).

## Tableau des défauts

| # | Écran | Largeur | Thème | Défaut | Fichier:ligne | Capture (locale) | État |
|---|---|---|---|---|---|---|---|
| 1 | toutes les vues (bande des modules `.zentrale-glied`, 128 boutons) | 320–414 | les deux | cible à 40 px de haut | `src/styles/refonte/szene.js:198` (« TÉLÉPHONE AU DOIGT … 40 px »), `:180` | `cap/p1.png` | **corrigé** |
| 2 | Berichte, Aufgaben, Ziele, Cockpit, Ereignisse, Dokumente, System-Health… (`.linkbtn`) | 320–414 | les deux | cible à 40 px | `src/styles/refonte/basis.js:92` | — | **corrigé** |
| 3 | Unterkunft, Fahrgemeinschaft, Material (Bereiche, `btn-ghost`, `btn-dark`, `btn-prim`, `seg2`) | 320–414 | les deux | cibles de 30 à 40 px | `src/styles/refonte/logistik.js:55-56`, `szene.js:180` | — | **corrigé** |
| 4 | Stammdaten, Speicher, Mein Konto (`btn-ghost`, `btn-addp`, `filebtn`) | 320–414 | les deux | cibles de 28 à 40 px | `src/styles/refonte/verwaltung.js:80-84` et ses règles sans @media | — | **corrigé** |
| 5 | LN (`btn-mini`, `btn-prim`, `.warn-gross .linkbtn`) | 320–414 | les deux | cibles de 28 à 40 px | `src/styles/refonte/ln.js:216` et ses règles sans @media | — | **corrigé** |
| 6 | toutes les vues, téléphone couché | 568×320, 844×390 | les deux | la règle « 44 px » de la maison (`≤ 820 px`) ne s'applique plus ; les règles de bureau (min-width 431, 621, 641, 821) posent 28 à 38 px (Lage 43 boutons, Aufgaben 47, Dokumente 26, Stammdaten 19, Lohn 3…) | `src/styles.js:4855`, `styles.js:13028`, `refonte/lohn.js` (min-width:821), `refonte/fuhrpark.js` (min-width:641) | — | **corrigé** |
| 7 | toutes les vues (bandeau de la cloche, « 9 neue Benachrichtigungen ») | toutes | sombre | contraste 2,58:1 : `--tx-gold` (#6F5926) n'a pas de valeur sombre, et le bandeau devient #151B24 | `src/styles.js:2475` (règle), `:2567` (fond sombre) | — | **corrigé** |
| 8 | même bandeau, croix `.nbell-ruf-x` | toutes | sombre | contraste 2,99:1 (`C.slate`) | `src/styles.js:2477` | — | **corrigé** |
| 9 | System-Health : cartes et bilan (`.dg-card-top`, `.dg-gesamt`) | toutes | sombre | fond pâle en ligne (`C.*Soft`) sous un texte clair, de 1,17 à 2,03:1 | `src/modules/diagnose/components/DiagnoseView.jsx:151`, `:1145` | — | **corrigé** |
| 10 | System-Health : KPI du journal (`.kv`) | toutes | sombre | encre fixe (`C.ink`, `C.red`, `C.amber`, `C.slate`) sur la carte sombre, de 1,2 à 2,8:1 | `src/modules/diagnose/components/DiagnoseView.jsx:1522-1525` | — | **corrigé** |
| 11 | Fahrgemeinschaft, Entscheidungen, LN, Fahrzeugpostfach, Lohnabrechnungen (titre de l'en-tête) | 320 | les deux | un titre d'un seul mot plus long que sa place (104 px) est coupé net (« Lohnabrechnur ») | `src/styles/mobilFein.js:78` | `cap/mainbar-320.png` | **corrigé** (décision B) : sous 360 px la loupe se replie dans ☰, où « Suche » existe déjà (44 px). Le titre gagne 52 px, sans aucune césure (clause 270 ③) |
| 12 | Berichte, Dokumentation, Datencenter, Lohn, Bilanz, Stammdaten, Audit-Mappe, Verlauf… (champs `input.inp`, `select`, `.jw-knopf`) | 844×390 | les deux | champs et bouton « Josan denkt mit » de 32 à 40 px en paysage | règles de bureau (min-width ≥ 621 px) | — | **corrigé** |
| 13 | LN (et toute tête de module) : geste principal survolé, y compris le survol qui reste après un tap | toutes | sombre | `[data-theme=dark] .shell .btn-dark:hover:not(:disabled)` (0,5,0) battait le survol du geste doré (0,4,1) : fond gris sous une encre foncée, 1,89:1 (« 5 Rückgaben prüfen ») | `src/styles/zentraleV2.js:46` | — | **corrigé** |
| 14 | Anträge, Mitteilungen, Abwesenheiten, Bestätigungen, Baustellen-Postfach, Durchführung (sous `.rf-komm*`) | 844×390, et Durchführung à 360 | les deux | cibles de 23 à 40 px (`.rf-komm .btn-ghost.sm` 32, `.antrag-btns>button.ok` 32, `.mz-filter-chip` 30, `.ca-btn.ca-sm` 23) | `src/styles/refonte/kommunikation.js` | — | **hors champ (KOMM, A)**, signalé à B |
| — | Kraftstoff : lien dans une phrase d'avertissement (`.warn-gross>.linkbtn`, `display:inline`, 21 px) | 360 | les deux | — | `.shell .warn-gross:has(>.warn-ic)>.linkbtn` | — | **exception admise** (lien dans le texte), voulue par la maison |

Aucun défilement horizontal de page, aucun élément hors écran et aucun tableau sans défileur, sur les 6 formats et les 68 vues du master, en clair comme en sombre.

Faux positifs écartés : le contraste de `chip-pick` et `uke-mehr` (Unterkunft, 3,3 à 4,3:1) était mesuré pendant la transition de 0,2 s du thème ; relu au repos, il est à plus de 8:1.
Autres faux positifs : `.mod-bereich-unter`, `.zentrale-glied-u` et `h3.kst-sr` sont des libellés pour lecteur d'écran (boîte de 1×1 px), donc ni coupés ni contrastés à l'écran. Les contrastes à 1,31:1 du premier passage à 360 px venaient d'une lecture fautive des couleurs `color(srgb …)` par la sonde, corrigée dès le passage suivant.

Hors champ, signalé à B (écrans de A) : rien de mesuré, car `showroom` (Team/Kommunikation) et `wa` ne présentaient ni débordement ni contraste en défaut ; leurs cibles ne sont pas touchées par les corrections ci-dessus (exclusion `rf-komm*`, `dt-tab*`, `.dispoteam`, et `kommunikation.js` et `maapp.js` hors de la reprise).

## Corrections

- **Cibles en portrait (1 à 5)** : `src/styles/refonte/telefonZiel.js` relit les feuilles de la refonte (sauf `kommunikation.js` et `maapp.js`). Chaque règle qui donne à un geste une hauteur en px sous 44 sur téléphone y est reprise avec le même sélecteur, à `var(--tap)`, dans un bloc `@media (max-width:820px),(pointer:coarse) and (max-height:500px)` posé en dernier (`refonte/index.js`). Le bureau ne change pas.
- **Titre à 320 (11)** : `mobilFein.js`, `@media (max-width:359px)` replie `.mainbar-tools>.nbell-wrap+.mbt` (la loupe).
- **Survol sombre (13)** : `zentraleV2.js`, le survol crème du geste principal, avec la bonne spécificité.
- **Cibles en paysage (6, 12)** : la loi du pouce de la maison s'applique aussi au téléphone couché (`styles.js:4855`, même ligne). Le bloc `TELEFON_QUER_CSS` (`pointer:coarse` et hauteur ≤ 500 px) met `min-height:var(--tap)!important` sur les gestes et les champs de `.shell .main`, hors messagerie et Dispo-Team.
- **Contraste sombre (7 à 10)** :
  - `[data-theme=dark] .nbell-ruf-k` passe à `var(--akzent-tx)` et `.nbell-ruf-x` à `var(--tx-muted)` (`styles.js:2567`, même ligne) ;
  - les cartes de System-Health prennent `var(--flaeche-hoch)` en sombre (`refonte/verwaltung.js`) ;
  - le KPI de System-Health reprend `kvFarbe` du Kpi de la maison (light-dark).
- Aucune couleur ni taille en dur ajoutée, seulement des jetons. Les nombres de lignes sont tenus : `styles.js` 21440, `App.jsx` 22520, `qualitaet.js` 178.

## Bancs et mutants

| Banc | Après | Mutant (serveur figé sur la base, ou code retiré) |
|---|---|---|
| `src/styles/refonte/__tests__/css-mobile-b-tap.test.js` (statique) | 9/9 verts | bloc retiré de `index.js` → 1 rouge, EXIT=1 |
| `scripts/css-mobil/bureau-ziel-44.mjs` (navigateur, 360×640 et 844×390, 20 vues, champs compris) | 0 rouge, EXIT=0 | base : 1391 rouges, EXIT=1 (`bureau-ziel-44-vorher.json`) |
| `scripts/css-mobil/bureau-kontrast-dunkel.mjs` (navigateur, sombre, 320×568 et 844×390, avec le survol de la tête LN) | 0 rouge, EXIT=0 | base : rouges, EXIT=1 (`bureau-kontrast-dunkel-vorher.json`) |
| `scripts/css-mobil/bureau-titel-320.mjs` (titres à 320 et 360, loupe repliée, « Suche » du tiroir libre et ≥ 44 px) | 0 rouge, EXIT=0 | base : 6 rouges, EXIT=1 (`bureau-titel-320-vorher.json`) |

## État

08.11 · défauts 1 à 13 corrigés, bancs verts et mutants rouges ; 14 est hors champ (KOMM) et signalé. Non couverts par la sonde : le fond des feuilles et modales, et le recouvrement par l'en-tête collant. Ils se contrôlent à l'ouverture de chaque dialogue, à faire dans un lot suivant.
