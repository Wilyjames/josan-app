# PROD-L-CHAINE — les correctifs du compte 2 visant la prod, prouvés ENSEMBLE (C2-PROD-L-CHAINE, lot interne I50)

Écrit le 19.12.2026 par la fenêtre C2-PROD-L-CHAINE (COORDINATION 2, compte 2). Branche `reprise/c2-prod-l-chaine-1219`,
depuis `origin/reprise/pose-1217-l` @ **975579de5c**. Ce document est le seul fichier ajouté, avec le banc de chaîne en `.txt` à côté :
documents seulement. Aucune migration n'a été jouée ailleurs que dans pglite. Ni prod ni staging, aucune clé `read_from` posée.
Aucun fichier de paie ouvert. Aucun fichier épinglé touché.

Déjà là (non refait) : la preuve, patch par patch, de chaque correctif (LISEZ-MOI de `c2-patchs-js-1219` et `c2-patchs-sql-1219`).
Le `git apply --check` de 01, 04 et 06 sur la pose l, fait par la COORDINATION 2.

Ajouté :
- la preuve que les cinq patchs tiennent **ensemble**, dans l'ordre, sur la prod exacte et sur la tête de pose l ;
- la preuve que l'app ne change pas tant que leurs clés sont AUS, sauf 06 (voir §3) ;
- la chaîne aller → inverse → aller des deux migrations, comparée à l'octet ;
- F44 joué sur le monde pose l ;
- le build factice de l'arbre combiné.

## 1. Bases

| Arbre | Sha | Rôle |
|---|---|---|
| tête de `reprise/pose-1217-l` | `975579de5c` | base de la branche. **Ne contient PAS le hotfix iOS.** |
| prod exacte | `f2434b4a77` (`reprise/hotfix-lookbehind-1218`) | enfant direct de 975579de5c : `sicht.js` sans lookbehind (+ banc `sicht-ohne-lookbehind-1218`). **Arbre de preuve principal**, validé par la COORDINATION 2. |

Le compte 1 doit savoir ceci : poser les correctifs sur `pose-1217-l` telle quelle ferait **perdre le hotfix iOS**. La base de pose est `f2434b4a77`, ou `pose-1217-l` + le hotfix.

## 2. Patchs × état

Paquets trouvés (point (3) du brief) : `git ls-remote` des 123 branches `reprise/c2-*`, puis lecture des LISEZ-MOI sous
`docs/plan-1217/compte2/besoins/**`. Six dossiers ont un LISEZ-MOI. Seuls `js-correctifs` (01) et `sql-correctifs/pose-l` (04l, 05l) visent la pose l ou la prod :
- `manifeste-v2` (pose m) : cite la prod seulement pour dire que des clés y sont déjà « an » ;
- `nurselbst` (proposition pour PLANSPIEL-3, pose m ou n) ;
- `pose-m-bloquant` (pose m) ;
- `pose-n` (pose n).

Ces quatre-là sont **sans objet** pour la pose l.

Application avec `git am`, dans l'ordre, auteur COMPTE2. Empreinte = sha256 (12 premiers caractères) du `.patch`.

| # | Patch (branche @ sha) | Empreinte | Vise (LISEZ-MOI) | sur `f2434b4a77` (prod) | sur `975579de5c` (pose l) | Clé | AUS : l'app change ? |
|---|---|---|---|---|---|---|---|
| 1 | `01-F39-B3-betrag-text` (`c2-patchs-js-1219` @ 9822f93cfb) | 816b1d20a5da | pose m **et** pose l | s'applique | s'applique | `fix:v2_geld_sicht_1218` (`ohneGeldTief` : `if (!an() …) return x`) | **non** : la regex n'est lue que clé AN |
| 2 | `04-ZUGANG-dossierwarum-0px` (idem) | ed48edbb111e | pose m (s'applique aussi sur l) | s'applique | s'applique | `concept:v2_warum_1218` (`DossierWarum` : `if (!warumAn()) return null`) | **non** (`warum-dossier-aus-1218`, empreintes AUS, vert) |
| 3 | `04l-F39-B1-ueberwachung-puls-sur-pose-l` (`c2-patchs-sql-1219` @ 9e19230f4c) | c956a217f882 | pose l (prod) | s'applique | s'applique | serveur, sans clé : `zwilling_ueberwachung_stand` (lue seulement par l'écran V2 Überwachung, clé `concept:v2_ueberwachung_1218`) | non côté écran tant que la clé V2 est AUS ; la fonction rend en plus les groupes mesurés sans fait |
| 4 | `05l-F39-B2-marken-serverzeit-sur-pose-l` (idem) | 1abc70c23d5d | pose l, après 04l | s'applique | s'applique | serveur, sans clé : déclencheur `v2_signal_marken_vorwaerts` (écrit seulement par `SignalMarken`/`marken.js`, clés V2) | aucune ligne n'est écrite tant que les marques V2 sont AUS |
| 5 | `06-ZUGANG-einstellen-kontrast-marge` (`c2-patchs-js-1219`) | 1b24bc94976e | pose m (s'applique aussi sur l) | s'applique | s'applique | **aucune clé propre** : seulement `concept:planspiel_1215`, **« an » en prod** | **OUI** (voir §3) |
| — | `07-F44-ereignis-frist-vorwaerts` (`c2-patchs-sql-1219`) | 3a98e0405431 | pose n | **conflit** (bancs `g6-inverse-gardes`, `vertretung-pglite` ; `chat-ereignis-503600-pglite` absent) | idem | serveur, sans clé | hors chaîne l (voir §5) |
| — | `02`, `03`/`03b`, `05`, `07`, `08` (JS) ; `01`–`06` SQL non « l » | — | pose m ou n | sans objet | sans objet | — | — |

Ordre réellement joué : 01 → 04 → 06 → 04l → 05l (celui du brief). Aucun fichier n'est commun à deux patchs JS. 04l et 05l touchent tous deux `vertretung-pglite.test.js`
(lignes NACH, l'une après l'autre) : ils s'appliquent en chaîne sans reprise.

Contrôles du diff combiné (`f2434b4a77..HEAD`) :
- aucun `<select>`, aucun lookbehind ajouté (01 n'utilise qu'un lookahead `(?!\p{L})` et `\b`), aucune longueur en px ajoutée (04 et 06 remplacent `0` par `"0rem"`) ;
- aucun fichier épinglé ni de paie dans le diff ;
- aucun des trois fichiers JS touchés n'importe un module de paie.

## 3. 06 : bug pur, changement visible en prod

**Classement : bug pur, changement visible en prod. Décision du compte 1 : appliquer tel quel, ou sous clé.**
Aucune clé n'a été ajoutée ici.

- `src/modules/planspiel1215/host/einstellen/Einstellen.jsx` est monté par `host/appDaten.jsx:104`, onglet « Einstellen » d'une fiche.
- Ce montage ne dépend que de `concept:planspiel_1215`, déjà « an » en prod (`ALLUMAGE-ORDRE.md:67`, branche `c2-allumage-ordre-1219`).
- Effet visible : les petits textes passent du gris `#9a9183` (2.64:1 sur `#f4ecd8`) à `#6b6252` (5.10:1, AA). Les marges `0` → `"0rem"` donnent le même rendu.
- Pas de nouvelle fonction. C'est la seule ligne du tableau qui change l'app clés AUS.

## 4. Bancs

Chaque fichier lancé seul : `npx vitest run <fichier> --maxWorkers=1`, une fois en `TZ=UTC`, une fois en `TZ=Europe/Berlin`. Verdict lu au code de sortie.
Le banc de relecture F39 en `it` (`bancs/geld-sicht-relecture.test.js.txt` → `src/__tests__/c2-relecture-pose-l/`) est copié dans l'arbre jetable seulement.

### Arbre combiné sur la prod exacte (`f2434b4a77` + 01, 04, 06, 04l, 05l) : 30 fichiers × 2 fuseaux = 60 passages, 60 codes 0

`grep -E 'failed|skipped|:: *$'` sur les 60 journaux : **vide**.

| Groupe | Fichier (tests verts, identiques UTC / Berlin) |
|---|---|
| 01 F39 B3 | geld-sicht-relecture 6 · geld-sicht-1218 4 · sicht-1218 17 · sicht-ohne-lookbehind-1218 2 |
| iOS | hf-ios/garde-statique 3 · hf-ios/regex-ohne-lookbehind 16 · hf-ios/zahl-h-ohne-lookbehind 4 · hf-ios/kompat-polyfills 9 · (`compat-ios-build-1218` : **n'existe pas** dans la pose l ; `lookbehind-gleich-1218` et `schutz-16-5-1218`, cités par le LISEZ-MOI JS, n'existent que dans la pose m) |
| 04 Warum | warum-1218 14 · warum-c2-1218 9 · warum-dossier-1218 24 · **warum-dossier-aus-1218 4** (empreintes clé AUS inchangées) · warum-1218-chromium 4 |
| 06 Einstellen | einstellen-1215 25 · einstellen-autopilot-netz-a3-1217 4 · einstellen-soll-a2-1217 6 |
| 04l / 05l | c2-patchs-sql/f39-b1-ueberwachung-pglite 3 · c2-patchs-sql/f39-b2-marken-pglite 3 · ueberwachung-r8 7 · ueberwachung-r8-pglite 7 · ueberwachung-r8-ansicht 7 · ueberwachung-r8-chromium 7 · signal-marken-1218-pglite 5 · signal-zustaende-1218 15 |
| gardes | v2/keine-paie 194 · design.klassen-existieren 7 · tagesbericht/vertretung-pglite (NACH) 24 · wache1-jede-tabelle-sagt-ihre-klasse 9 · g6-inverse-gardes-1204-pglite 10 · w4/migrationen-versionen-eindeutig 1 |

### Arbre combiné sur la tête de pose l (`975579de5c` + les mêmes cinq)

Mêmes fichiers, sauf `sicht-ohne-lookbehind-1218` qui n'existe pas sans le hotfix. Cela fait 29 fichiers × 2 fuseaux = 58 passages : 56 codes 0, 2 codes 1. Le `grep` ne montre que les 2 journaux de `hf-ios/garde-statique`, en UTC et en Berlin (1 failed, 2 passed). Les comptes des autres fichiers sont les mêmes que sur l'arbre prod.

Seul rouge : `hf-ios/garde-statique` ① « aucun lookbehind dans src », sur `src/modules/v2/anschluss/sicht.js:87` (`NIE = /(?<!\p{L})…`).
C'est un **rouge préexistant de la pose l** : la ligne est la même sur 975579de5c nu, et le hotfix f2434b4a77 la corrige.
Le patch 01 touche la ligne 118, sans lookbehind. Sur l'arbre prod, ce banc est vert.

## 5. Migrations : chaîne aller → inverse → aller (pglite)

Banc jetable `PROD-L-CHAINE/chaine-l-pglite.test.js.txt`, à côté de ce rapport. Il a été joué dans l'arbre combiné prod, puis retiré.
Il compare par `pg_get_functiondef` + `proacl` + `prosecdef` (et `pg_get_triggerdef` pour le déclencheur des marques).
Monde : `weltAufbauen({ ohne: [506203, 506204] })` (toutes les migrations de l'arbre, sauf ces deux-là) = état E0 de la prod.

| Pas | Attendu | Résultat |
|---|---|---|
| E0 → aller 506203 → E3 → aller 506204 → E4 | E3 ≠ E0, E4 ≠ E3 | ok |
| inverse 506204 | = E3 à l'octet | ok |
| inverse 506203 | = E0 à l'octet (corps de 20261218200000 et de 20261218170000) | ok |
| aller 506203, 506204 | = E3, puis E4 à l'octet | ok |
| second tour inverse 04 → inverse 03 → aller 03 → aller 04 | E0, puis E4 | ok |
| monde complet de l'arbre combiné (`weltAufbauen()`) | = E4 | ok |
| **F44** `506206` (pris dans le patch 07, hors de l'arbre) sur le monde pose l complet : aller → inverse → aller | l'inverse rend `zwilling_ereignis_melden` (+ ACL) à l'octet, tel que la prod l'a (dernière définition : 20261213730700) | ok |

2 tests, 2 verts, UTC et Berlin. `grep` vide.

## 6. Build factice de l'arbre combiné (prod + cinq patchs)

- **Piège trouvé.** Le conteneur cloud définit `VITE_SUPABASE_URL_PRODUKTION`, `VITE_SUPABASE_KEY_PRODUKTION`, `VITE_SUPABASE_URL_STAGING` et `VITE_SUPABASE_KEY_STAGING`.
  `src/supabase.js:42` les préfère à `VITE_SUPABASE_URL`.
  Un build « factice » qui ne pose que `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` embarque donc les **deux hôtes réels** (prod et staging), sur la prod nue comme sur l'arbre patché.
- Build refait avec les **six** variables à `https://faux.supabase.co` / `faux` :
  - `npx vite build` : code 0 ;
  - 142 assets (≤ 400) ;
  - seul hôte `*.supabase.co` : `faux.supabase.co` ;
  - 0 hôte réel et 0 clé publiable dans `dist/`.
- **À corriger dans les consignes de build factice** : poser aussi les quatre variables `_PRODUKTION` / `_STAGING`.

## 7. Risques prod

1. **06 visible sans clé** : voir §3. Le risque est faible (couleur et contraste seulement), mais c'est un changement d'écran en prod.
2. **Hotfix iOS** : appliquer sur `pose-1217-l` sans `f2434b4a77` remettrait le lookbehind de `sicht.js:87`, et l'app planterait au chargement sur iOS < 16.4. Base de pose : `f2434b4a77`.
3. **04l / 05l sont des changements serveur sans clé.** Ils agissent dès la migration, mais seuls des écrans et des écrivains sous clé V2 les lisent ou les écrivent.
   - 04l : la surveillance liste en plus les groupes mesurés sans fait. Mêmes droits (`42501` pour un MA, prouvé par f39-b1).
   - 05l : une marque qui naît prend `now()` de la base. Les marques déjà posées gardent leur date, aucune donnée n'est touchée.
   - Inverses : à l'octet (§5).
4. **Numéros de migration** : 20261219506203 et 506204 sont dans la plage du compte 2. Le compte 1 peut les renuméroter. Les lignes NACH et SANS_AUCH sont dans les patchs, et `migrationen-versionen-eindeutig` est vert.
5. **F44 (porte `melden`)** : voir ci-dessous.

### F44 (porte `zwilling_ereignis_melden`) : touche-t-il la prod ?

**Oui, si on le pose.**
- `zwilling_ereignis_melden` est une porte en service en prod (dernière définition 20261213730700, présente dans la pose l).
- Elle est appelée sans clé V2 par `zwillingZustand/laden.js`, `zwillingZustand/n3Emittenten1213.js`, `zwillingRegler/anker.js`, `zwillingRegler/q6/AusfallUebernehmen.jsx`, `zwillingRegler/conceptReste/reglerReste.js`, `v2/propagation/ereignisse.js` et `planspiel1215/host/planspiel.gen.js`.
- La migration 506206 change son comportement pour **toutes les sortes**, sans clé :
  - la frist ne recule plus ;
  - le titre suit la frist retenue ;
  - un fait fermé ne se rouvre que si la frist avance ;
  - corriger une frist vers le passé ne passe plus par cette porte.

Le patch 07 **ne s'applique pas** sur la pose l : ses bancs-registres sont écrits pour la pose n, et `chat-ereignis-503600-pglite` n'existe pas en l.
Le **SQL seul** se joue sur le monde pose l, et son inverse rend le corps de prod à l'octet (§5).
Il ne fait pas partie de la chaîne l. Pour le poser en prod, il faut une variante `07l` (lignes NACH et SANS_AUCH de la pose l) : **BESOIN COMPTE 1**.

## 8. Ordre recommandé (sur `f2434b4a77`)

1. `01-F39-B3-betrag-text` (JS, sous `fix:v2_geld_sicht_1218`) ;
2. `04-ZUGANG-dossierwarum-0px` (JS, sous `concept:v2_warum_1218`) ;
3. `pose-l/04l-F39-B1-ueberwachung-puls` (migration 506203 + inverse) ;
4. `pose-l/05l-F39-B2-marken-serverzeit` (migration 506204 + inverse, après 04l) ;
5. relancer les bancs du §4 ;
6. **à part, en dernier, sur décision du compte 1** : `06-ZUGANG-einstellen-kontrast-marge`. C'est un bug pur, visible en prod sans clé. Il est indépendant des quatre autres : aucun fichier commun, prouvé dans la même chaîne.

Hors chaîne l : `07-F44` (pose n, variante l à écrire), et tout le reste des paquets m et n.

## 9. Règles tenues

- Paie : aucun fichier `lohn*`, `woche.js`, `AbwesenheitenView.jsx`, `vertretungQuelle.js` ni `lohnPruefung.js` ouvert.
  `_welt.js` (outil de banc existant) rejoue de lui-même une migration `ld7_lohnfreigabe` en construisant le monde. Elle n'a pas été lue.
- Épinglés : aucun dans le diff. Zones interdites : lues seulement, dans des arbres jetables.
- Git : commit `COMPTE2 <compte2@bus>`, fichiers nommés un à un. Ni `add -A`, ni stash, ni `--no-verify`, ni force-push, ni PR.
