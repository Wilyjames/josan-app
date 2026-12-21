# RENDU · train10 (M3, branche m3/tb-train10, base f54f4570cd = la prod)

Trois retouches de STRUCTURE validées par la propriétaire. Tout le JSX neuf est sous la clé `tagesbericht:design`
(`designAn()` / `tagesberichtDesignAn()`, comme les lots heute et design3). Le CSS est dans `src/styles/tagesbericht.js`,
bloc « M3 · train10 », sous `.tb-modul[data-design]`, sur les jetons `--tbd-*` et `--fs-*`, police `var(--jf)`. Aucun hex,
aucun `!important`, aucun `z-index`, aucun sticky, aucun style en ligne. Aucune migration, aucun SQL, aucune RPC, aucune
requête neuve : tout se lit par les hooks existants (`useTeam`, et les chiffres de `teamKennzahlen` déjà calculés).

## Fait

### T1 · Kalender › Jahr, vue resserrée (≤ 1024)
- `TeamKalender` : quand la période couvre plus de deux mois (Jahr), la liste du téléphone (365 jours par personne) est
  remplacée par **douze mini-cartes de mois** pour toute l'équipe (`ul.tb-tk-jahr`, `button.tb-tk-monat`) :
  - le nom du mois et la quote à droite, teintée selon le niveau (≥ 90 vert, 70 à 89 ambre, < 70 rouge doux, « — » muted
    quand aucun jour n'est encore dû) ;
  - une jauge fine de la même teinte (largeur par pas de 5 %, posée par la feuille via `data-fuell`) ;
  - « n erfasst · m offen » (ou « kein Soll ») ;
  - le mois en cours porte le filet or de 2 px en haut (`data-heute`).
- Un tap ouvre le mois : `onMonatWaehlen(jahr, monat)` → `TagesberichteTeam` passe la période à Monat, ancre au 1er.
- Grille de 2 colonnes au téléphone, 4 de 641 à 1024. La légende des jours se tait sous la vue Jahr. Au bureau (≥ 1025)
  rien ne change : la grille personnes × jours.
- Les chiffres viennent des cases déjà calculées (`sollTage`, `tagErfasst`) ; un champ `soll` est ajouté aux cases.
- **390 : 13 336 px → 1 333 px** de haut (pleine page), soit moins de deux écrans (2 × 844).

### T2 · Lesen au téléphone : « Aa » (≤ 640)
- `PersonLeser` (clé design, et seulement si `matchMedia("(max-width: 640px)")` répond vrai) pose un bouton « Aa »
  (`.tb-lz-aa`, 44 px, `aria-expanded`, `aria-label` « Schrift und Größe ») à droite de la ligne « ‹ Andere Person ».
  Il ouvre la même paire Schrift / Größe (`SchriftWahl`) juste dessous, sur la largeur du rapport ; Échap la referme.
- La barre Schrift / Größe du panneau se tait au téléphone. Plus aucune rangée seule, avec ou sans personne choisie.
- Mesure DOM à 390 (Lesen › Tag) : « ‹ Andere Person » x 16, Aa x 322, sur la même ligne (y 280) ; ouvert, le volet est
  en x 16, y 332, 358 × 44. Pleine page : 2 230 → 2 178 px ; Lesen sans personne : 1 085 → 1 033 px.
- Bureau et tablette (≥ 641), rendu serveur et bancs (sans matchMedia) : rien ne change, la barre de train9 reste.

### T3 · Status-Spiegel, colonne « Verteilung »
- Sous la clé design, la mini-barre disparaît. La cellule dit la **part dominante en texte** : « 78 % Büro »
  (`span.tb-cp-sp-anteil`, `data-status`). Le reste de la répartition (« Homeoffice 17 %, Urlaub 4 % ») est lu par le
  lecteur d'écran seulement ; aucun statut : un tiret muted. Égalité : l'ordre de STATUS.
- Choix : le texte plutôt que des pastilles, car la charte dit pour les tableaux « la couleur sert uniquement à un vrai
  écart, en texte, sans pastille ». La colonne reste à 10 % de la table, sans défilement à 1440.
- Clé AUS : `Balken` d'hier, inchangé (`balkenTeile` exporté comme avant ; `dominanz` exporté pour le banc).

## Empreintes remesurées (clé design AN seulement)
Seules les empreintes **« team cockpit » sous la clé design** changent, parce que le Status-Spiegel est dans le Cockpit :
- `fixtures/signale-aus-empreintes.json` (bancs `signale-ansicht` ① et `app2-signale-montage` ②) : les quatre empreintes
  du Cockpit des cartes « Modul + Design… » (elles servent aussi de « team vertretung » quand Vertretung est éteinte, d'où
  16 lignes) ;
- `kompakt-aus-empreintes` : « team cockpit » des deux cartes « saisie an… ».

Valeurs relevées par ces bancs eux-mêmes ; une note dans chaque fichier. Kalender (Monat) et Lesen ne bougent dans aucune
empreinte existante (aucun banc ne rend Jahr ; Aa n'apparaît pas sans matchMedia). Aucune empreinte « aus » touchée : les
bancs `*-aus-empreintes` restent verts sans remesure.

## Banc neuf : `src/modules/tagesbericht/__tests__/train10.test.jsx` (9 tests)
- Clé AUS : Kalender Jahr et Monat, Lesen (personne, choix) et Spiegel = les empreintes prises par ce banc sur
  f54f4570cd (fichiers de la base remis le temps de la mesure), téléphone simulé ou non ; aucune classe neuve.
- ① 12 mini-cartes dans l'ordre, niveaux, jauge par pas de 5 %, aucun style en ligne ; le tap appelle
  `onMonatWaehlen(2026, 3)` ; Monat garde la liste.
- ② Aa dans `.tb-lz-zurueck`, fermé puis ouvert (Schrift / Größe dessous) ; aucun Aa sans téléphone ; la feuille tait
  la barre du panneau au téléphone.
- ③ `dominanz` (78 % Büro, reste, égalité, vide) ; clé AN : aucune `tb-spiegel-balken`, une part par ligne et le total.

## Bancs
`timeout 1500 npx vitest run src/modules/tagesbericht src/__tests__/design.schrift-einheitlich.test.js src/__tests__/styles`
: 134 fichiers verts, 2789 tests verts, 1 ignoré (passage à 07:10Z, sur l'état final).

## Captures (`docs/tagesbericht/captures-train10/`)
Avant (f54f4570cd) et après, à 390 et 1440 : Kalender › Jahr, Lesen (sans personne), Lesen › Tag, Cockpit. Pleine page,
souris hors de l'écran, démo `?demo=dispo`, Administrator, clés de la prod ; 1440 réduites de moitié, 128 couleurs.
Sonde de l'outil : aucune page ne déborde, avant comme après. Outil : copie de `resp/tools/cap.mjs` (chemin de
`createRequire` remis sur ce worktree), port 5317.

## Reste
- Kalender › Jahr au téléphone : vue d'équipe ; le détail par personne s'ouvre dans le mois (un tap).
- Lesen : le volet Aa se rend sous la ligne (il pousse le rapport de 52 px tant qu'il est ouvert) — un menu flottant
  demanderait un plan forcé (`z-index`), interdit par la feuille.
- Restes antérieurs non touchés : la réserve de la barre collante dans Mein › Tag ; Lernen ≥ 1280 en 3n+2.

droits : document de travail ; données de démo seulement ; aucun nom réel
