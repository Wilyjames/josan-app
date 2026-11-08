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
| Material | — | le balayage est tombé en timeout au choix du profil ; ses vues sont des vues du master, couvertes par le master | — |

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
| 11 | Fahrgemeinschaft, Entscheidungen, LN, Fahrzeugpostfach, Lohnabrechnungen (titre de l'en-tête) | 320 | les deux | un titre d'un seul mot plus long que sa place (104 px) est coupé net (« Lohnabrechnur ») | `src/styles/mobilFein.js:78`, `src/styles/cssSweep0411.js:43` | `cap/mainbar-320.png` | **restant, décision** : la clause 270 ③ interdit la césure du titre. Remède proposé : sous 360 px, replier un geste de plus de la barre (la loupe) dans le tiroir ☰, comme ⑨ l'a fait pour Tutorial et Abmelden. Constat : `scripts/css-mobil/bureau-titel-320.mjs` (5 rouges, tous à 320 px, 0 à 360 px) |

Aucun défilement horizontal de page, aucun élément hors écran et aucun tableau sans défileur, sur les 6 formats et les 68 vues du master, en clair comme en sombre.

Faux positifs écartés : `.mod-bereich-unter`, `.zentrale-glied-u` et `h3.kst-sr` sont des libellés pour lecteur d'écran (boîte de 1×1 px), donc ni coupés ni contrastés à l'écran. Les contrastes à 1,31:1 du premier passage à 360 px venaient d'une lecture fautive des couleurs `color(srgb …)` par la sonde, corrigée dès le passage suivant.

Hors champ, signalé à B (écrans de A) : rien de mesuré, car `showroom` (Team/Kommunikation) et `wa` ne présentaient ni débordement ni contraste en défaut ; leurs cibles ne sont pas touchées par les corrections ci-dessus (exclusion `rf-komm*`, `dt-tab*`, `.dispoteam`, et `kommunikation.js` et `maapp.js` hors de la reprise).

## Corrections

- **Cibles en portrait (1 à 5)** : `src/styles/refonte/telefonZiel.js` relit les feuilles de la refonte (sauf `kommunikation.js` et `maapp.js`). Chaque règle qui donne à un geste une hauteur en px sous 44 sur téléphone y est reprise avec le même sélecteur, à `var(--tap)`, dans un bloc `@media (max-width:820px),(pointer:coarse) and (max-height:500px)` posé en dernier (`refonte/index.js`). Le bureau ne change pas.
- **Cibles en paysage (6)** : la loi du pouce de la maison s'applique aussi au téléphone couché (`styles.js:4855`, même ligne). Le bloc `TELEFON_QUER_CSS` (`pointer:coarse` et hauteur ≤ 500 px) met `min-height:var(--tap)!important` sur les gestes de `.shell`, hors messagerie et Dispo-Team.
- **Contraste sombre (7 à 10)** :
  - `[data-theme=dark] .nbell-ruf-k` passe à `var(--akzent-tx)` et `.nbell-ruf-x` à `var(--tx-muted)` (`styles.js:2567`, même ligne) ;
  - les cartes de System-Health prennent `var(--flaeche-hoch)` en sombre (`refonte/verwaltung.js`) ;
  - le KPI de System-Health reprend `kvFarbe` du Kpi de la maison (light-dark).
- Aucune couleur ni taille en dur ajoutée, seulement des jetons. Les nombres de lignes sont tenus : `styles.js` 21440, `App.jsx` 22520, `qualitaet.js` 178.

## Bancs et mutants

| Banc | Après | Mutant (serveur figé sur la base, ou code retiré) |
|---|---|---|
| `src/styles/refonte/__tests__/css-mobile-b-tap.test.js` (statique) | 9/9 verts | bloc retiré de `index.js` → 1 rouge, EXIT=1 |
| `scripts/css-mobil/bureau-ziel-44.mjs` (navigateur, 360×640 et 844×390, 14 vues) | 0 rouge, EXIT=0 | base : 685 rouges, EXIT=1 (`bureau-ziel-44-vorher.json`) |
| `scripts/css-mobil/bureau-kontrast-dunkel.mjs` (navigateur, sombre, 320×568 et 844×390) | 0 rouge, EXIT=0 | base : 32 rouges, EXIT=1 (`bureau-kontrast-dunkel-vorher.json`) |
| `scripts/css-mobil/bureau-titel-320.mjs` (constat du défaut 11) | 5 rouges, EXIT=1 (restant, décision) | — |

## État

08.11 · tableau dressé et défauts 1 à 10 corrigés et bancs verts ; le défaut 11 attend une décision.
