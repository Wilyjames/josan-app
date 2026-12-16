# HOTFIX-WOCHENPLAN — rapport (15.12.2026)

Base : `reprise/lager-pose-1215` @ 8483d8f83e (la prod). Branche : `reprise/hotfix-wochenplan-1215`.
Commit du code : **d8e03c9e2f** (le rapport suit dans le commit d'après). Deux clés client, livrées **AUS** :
`hotfix:wochenplan_karten_1215`, `hotfix:rund_um_die_uhr_1215`. Pas de deploy, aucune écriture staging ni prod.

Demande (captures téléphone, Wochenplan KW 51) : « le css est affreux même sur le desktop » ; « l'info est essentielle,
mais on ne doit pas trop souffrir pour arriver au planning ».

## 1. hotfix:wochenplan_karten_1215 — les cartes du Zwilling

- **Avant** : 4 cartes empilées (Abdeckung, Uhrzeit fehlt, Ablauf, Gewohnheit). Au téléphone, le point est seul sur sa
  ligne (`.zer-t` en `flex:1 1 20rem`), la phrase est en gras (650), il y a deux pilules en pleine largeur (2.5 à 2.6rem).
- **Après** : UNE carte calme (`.zwk`) qui regroupe les lignes, avec un filet 1px entre elles. Sur chaque ligne :
  - le point et la phrase sur la même ligne (grille), phrase en poids normal ;
  - au plus un bouton d'action à droite ; « Details » devient un lien texte ;
  - seuls les gestes passent à la ligne. Au téléphone, une ligne qui a un bouton d'action range ses gestes sous la
    phrase ; une ligne qui n'a que « Details » le garde à droite.
- **Toute l'information reste** : banc ④, sur 6 mondes × 2 cartes de clés, le HTML AN moins l'habit (la section et sa
  feuille) est égal au HTML AUS, à l'octet. Le contexte (« 5 Personen haben … ») se lisait seulement sur desktop ; il
  se lit maintenant aussi au téléphone. Le sur-titre se tait au téléphone, comme aujourd'hui : il reste dans
  l'aria-label et dans le détail.
- **Hauteur avant le planning** (`[data-anker=plan]`, captures) :
  - 1440 : 41.09 → 37.69 rem ;
  - 390 : 69.57 → 69.76 rem. C'est la même hauteur, mais avec le contexte en plus ; avant, il était caché.
- **Décision** : `EinsatzRuhig1215.jsx` n'est pas modifié. Le nouvel habit est une feuille préfixée `.zwk`, posée par la
  carte. Raisons : le banc uhrzeit-lesen épingle ce fichier, et AUS ne peut pas bouger.
- **Décision** : les Ausfälle (panneaux entiers « Ersatz nach Wirkung ») ne sont pas des lignes du Zwilling. Ils
  restent des panneaux, juste sous la carte. Avant, ils étaient entre Abdeckung et Ablauf.
- **Hypothèse** : la carte de prod prise est la plus récente du dépôt (`gewohnheit-ruhig-1215/fixtures/carte-prod-d1215.json`).
  La forme « 4 lignes » suppose aussi `hotfix:gewohnheit_ruhig_1215` et `hotfix:uhrzeit_lesen_1215` AN. Le banc couvre
  les deux cartes : prod seule, et prod avec ces deux clés.

## 2. hotfix:rund_um_die_uhr_1215 — la couverture 24 Std.

- **La règle vérifiée** : le hotfix 1121 (commit e8d19c155b, `src/__tests__/hotfix-1121/wochenplan-deckung-nur-rund.test.js`)
  dit « deux équipes parallèles ne sont pas une Überlappung ». Mais il ne l'appliquait qu'en coupant le calcul pour les
  lignes SANS Nacht. Une ligne rund um die Uhr gardait le calcul brut : deux équipes Tag 07–18 en parallèle y donnaient
  « Überlappung 07:00–18:00 » chaque jour. C'est un **faux constat**.
- **La correction, sous la clé** (`tagesDeckungParallel`) :
  - sont parallèles : les Kästen de la même Spur (leur union couvre la tranche) et les Kästen aux heures identiques ;
  - restent signalés : le chevauchement de deux tranches différentes et tout trou ;
  - on ne juge pas une ligne où moins de deux Kästen portent une heure ;
  - une ligne sans Nacht n'est toujours pas jugée (comme en 1121).
- **Chiffres avant / après** (banc ③, Baustelles inventées) :

  | Forme | Avant | Après | Ce qui reste |
  |---|---|---|---|
  | Mühlberg : MO–SO rund um die Uhr ; 3 équipes Tag en semaine, 2 le week-end ; Nacht 18:00–06:30 en semaine, 19:00–07:00 le week-end | **19** (12 « Überlappung 07:00–18:00 », 7 Lücken) | **7** | les 7 trous réels (Mo–Fr 06:30–07:00, Sa–So 18:00–19:00) |
  | Kaiserlei : Früh en 2 équipes, Spät, Nacht ; le jeudi, la Spät commence à 13:30 | **6** (5 « Überlappung 06:00–14:00 », 1 réelle) | **1** | « Do Überlappung 13:30–14:00 » |
  | Cas minimal : 2 équipes parallèles | — | 0 constat | — |
  | Cas minimal : vrai chevauchement F/S | — | 1 constat | — |
  | Cas minimal : trou | — | 1 constat | — |
  | Cas minimal : Nacht qui déborde sur le Tag du lendemain | — | 1 constat | — |

- **L'affichage** :
  - UN résumé replié dans le bandeau, par exemple « ⚠ 7 Hinweise zur 24-Std.-Abdeckung ». Le nombre est le nombre de
    constats listés dessous (un par Lücke ou Überlappung et par jour). Le title, l'aria-label et `data-zahl` disent le
    même nombre (banc ⑤).
  - Déplié : « 7 Lücken an 7 Tagen. Parallele Teams (gleiche Schicht oder gleiche Uhrzeit) zählen nicht als
    Überlappung. », puis une ligne par jour.
- **L'en-tête jamais caché** :
  - le saut « Baustellen ▾ » (`zuLinie`) arrête l'en-tête sous la barre des jours et sous la rangée des jours qui
    collent (`zuLinieFrei`) ;
  - mesuré dans l'app réelle sur Bergfeld (`sprung` dans mesures.json) :
    - AUS : nom à 93 px, la barre colle jusqu'à 153 px → **caché** (1440) ; nom à 142 px, barre jusqu'à 189 px →
      **caché** (390) ;
    - AN : nom à 180 px, barre jusqu'à 161 px → **visible** (1440) ; nom à 207 px, barre jusqu'à 189 px → **visible**
      (390) ;
  - le bandeau replié passe de 43.4 à 22.9 rem au téléphone (9.3 → 5.9 rem en 1440).

## Fichiers

- **Neufs** :
  - `src/lib/hotfixWochenplanKarten1215.js` ;
  - `src/modules/zwillingRegler/verhalten/WochenplanKarten1215.jsx` ;
  - `src/lib/hotfixRundUmDieUhr1215.js` ;
  - `src/modules/wochenplan/RundDeckung1215.jsx` ;
  - `docs/schalter/hotfix-wochenplan-karten-1215.md` et `docs/schalter/hotfix-rund-um-die-uhr-1215.md` ;
  - `scripts/hotfix-wochenplan-1215/captures.mjs` et `aus-vergleich.mjs` ;
  - le banc `src/__tests__/hotfix-wochenplan-1215/` (`hotfix-wochenplan-1215.test.jsx` et `rueckbau.js`).
- **Lignes complétées, aucune ajoutée** :
  - `src/legacy/App.jsx` : l.10 (import), `zuLinie`, l'étiquette de couverture. Toujours 22520 lignes ; le bloc
    WORTLAUT 489 et la ligne `const deckung=` (1121) sont intacts ;
  - `AppZwilling.jsx` : l.38 et l.123 (202 lignes) ;
  - `src/lib/schichtSpuren.js` : `intervall` et `hm` exportées.
- **Générés par script** :
  - `fichenIndex.json` (`node scripts/zwilling-fichen-index.mjs`) ;
  - `schalterManifest.json` (`node scripts/messung-schalter-manifest.mjs`, puis `--pruefen` vert) ;
  - `echtzeit-karte.mjs --check` : vert, rien à régénérer.
- **Bancs anciens complétés** :
  - qui : einsatz-ruhig, gewohnheit-ruhig, uhrzeit-lesen, chiffres-einsatz, lager-zuordnen ;
  - pourquoi : ils exigeaient « App.jsx = leur base, à l'octet » ;
  - ce qui change : ils comparent App.jsx SANS les 3 compléments de ce lot (`rueckbau.js`) ;
  - ce qu'ils gardent : tout le reste du fichier est encore vérifié octet pour octet.
- **Intouchés** : la paie (lohn.js, lohnsaetze.js, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx),
  AssistentFrage.jsx, styles.js, EinsatzRuhig1215.jsx, ZwillingBefund.jsx (131) et les lignes épinglées : LeitstandPremium
  236, NetzCockpit 716, KommTeam 1270, BandPremium 91, ModulBand 195, AppZwilling 202, MeinZwilling 266, LagerAbgleich 236.

## Bancs

- `src/__tests__/hotfix-wochenplan-1215/hotfix-wochenplan-1215.test.jsx` : 15 tests.
  - **① Les clés** : seul « an » allume, chaque clé pour soi.
  - **② AUS** :
    - PlanZwilling est rendu contre AppZwilling.jsx de 8483d8f83e : 48 rendus identiques à l'octet ;
    - `tagesDeckung` est égale à celle d'aujourd'hui sur 4 000 jours tirés au sort, pour 4 valeurs éteintes ;
    - App.jsx sans ses 3 compléments est égal à la base, à l'octet.
  - **③ La règle parallèle / chevauchement** : Mühlberg, Kaiserlei et les cas minimaux.
  - **④ AN, karten** : une carte, rien perdu.
  - **⑤ AN, rund** : un résumé, le même nombre partout.
  - **⑥ Règles du dépôt** : épinglages, paie, px, #000, « h », fiches et générés.
- **Rouge avant** : le même banc posé sur un arbre de travail à 8483d8f83e donne **14 rouges sur 15**. Le seul vert est
  ②a, l'égalité AUS, triviale à la base.
- **Vert après** : 15/15 en TZ=UTC et en TZ=Europe/Berlin.
- **Bancs voisins**, 54 fichiers : les 39 bancs du 15.12 plus tout banc qui lit schichtSpuren, tagesDeckung,
  AppZwilling, PlanZwilling, fichenIndex ou schalterManifest, dont hotfix-1121.
  - UTC : 1263 verts, 1 skip.
  - Europe/Berlin : 1262 verts, 1 rouge, 1 skip. Le rouge est `k713-1215-browser` (vue Lage, Chromium) :
    `waitForSelector` a dépassé ses 90 s sous la charge du lot parallèle. Relancé seul en Berlin : 2/2 verts.
  - Pendant un premier passage UTC, `hf-ma-sicht-1129/b6bis-wa-leser-garde` a vu un « nouveau lecteur de state:wa ».
    C'était la copie temporaire `.basis-*-AppZwilling.jsx` qu'un banc pose pendant qu'un autre parcourt `src`. Ce
    croisement existait déjà avec le banc einsatz-ruhig. Le banc est vert seul, et vert au passage final.
- **`npm run build`** : vert, avec les adresses factices du hook. `distPruefen(dist)` → [] (0 hôte Supabase réel).
  `dist` a été supprimé ensuite.
  - Note : un premier build lancé avec l'environnement brut portait 2 hôtes Supabase réels. Il a été supprimé et
    rebâti en factice. Rien n'est sorti du conteneur.
  - Le nom de domaine du site apparaît dans `dist` comme texte (liens), exactement comme à la base.

## Captures — `docs/captures/hotfix-wochenplan-1215/` (relues)

- **Données** :
  - entièrement inventées : les semaines du monde démo sont remplacées par Bergfeld Nord, Hafenkante Süd et Ostring
    Mitte (« (erfunden) ») et par « Kunde Muster (erfunden) » ;
  - aucun lieu ni client réel ;
  - horloge figée au 15.12.2026, 14:30 Berlin ; aucune requête hors 127.0.0.1.
- **Formats** : 390 et 1440, clair et sombre, clé AUS et clé AN.
- **Fichiers par format** :
  - `-aus.png` et `-an.png` : la vue ;
  - `-karten.png` : les cartes du Zwilling, amenées en haut ;
  - `-bergfeld.png` : après le saut « Baustellen ▾ » ;
  - `-an-bergfeld-offen.png` : le résumé déplié ;
  - `-an-details-offen.png` : les détails des cartes ouverts (clair).
- **Mesures** : `mesures.json`.
- **Contraste AA**, mesuré dans le navigateur (texte neuf, fond effectif) :
  - clair : 5.78 à 16.34 ;
  - sombre : 6.34 à 13.21 ;
  - minimum 5.78 (contexte en clair), donc ≥ 4.5 partout.
- **AUS = prod, à l'écran** : le `<main>` AUS de la tête est égal à celui servi depuis 8483d8f83e, à l'octet, sur les
  4 formats (`aus-vergleich.mjs`). Deux bruits sont neutralisés, et seulement eux :
  - `style=""` laissé par la capture Playwright ;
  - le compteur « +N » du JosanBand, déjà connu pour bouger d'un cran à chaque ouverture, à la base aussi.

## Règles

- Pas de `<select>`, pas de champ date ni time dans le neuf.
- rem seulement, filets 1px ; pas de #000 ; crème et or (jetons de l'app).
- « Std. », pas « h » ; tutoiement : aucune phrase neuve ne s'adresse à l'utilisateur.
- Aucun nom réel, aucun secret, aucune variable d'environnement imprimée.
- `git add` fichier par fichier ; pas de stash, pas de `--no-verify`, pas de force-push, pas de PR.
