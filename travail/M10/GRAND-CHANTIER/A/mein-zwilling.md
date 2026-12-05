# Lot « Mein digitaler Zwilling » — clé `zwilling:mein_zwilling_1205` (R17, 05.12)

Demande : M10 → M40 (05.12 09:37Z, 09:38Z), mission M3 → R17 11:25Z, arbitrages M3 11:40Z, GO App.jsx M3 11:43Z.
Arbitrage App.jsx : M3 13:20Z, voie A (couche `_patchStand`). Relecture : **M11** (à la place de RC, M3 13:09Z), puis revue renforcée des droits par M3.
Branche `m10/mein-zwilling-1205` @ **8425b97434**. Elle contient la prod **train22 e3873c04c0** exacte, fusionnée par merge.

Les commits :
- d6ab2bc750 — le lot (sur train20 c64e02ad4e) ;
- 5b850fb88a — réépinglage sur train20, défait par la fusion qui suit ;
- 9066558f27 — **fusion de la prod train21 2a6dfe85c4** (merge). Deux conflits :
  - la liste NACH de vertretung-pglite : union des deux listes, triée, sans doublon (169) ;
  - la ligne `app` de `_patchStand` : celle de la prod est reprise.
  Le reste est l'arbre automatique ;
- 5269569b33 — réépinglage sur train21, **annulé par revert b910aa8e33** ;
- d45d943ebc — corrections après la passe UTC : garde du module avant la clé (Audit H), feuille sous la couche design, registres du module ;
- 5ad40ad319 — **couche MEINZWILLING** (voie A) ;
- ca471a768e — lauf4 régénéré par générateur ;
- 7c9be3a2b9 — la fiche de la clé mise à jour (doc seule).
- d6fe764984 — **fusion de la prod train22 e3873c04c0** (merge, demande M3 13:36Z). Conflits :
  - NACH de vertretung : union triée (170) ;
  - manifest-abweichungen : 101100 de la prod + 112300 du lot ;
  - ETAT-CIBLE.md : la ligne zurueck_garde de la prod + celle du lot ;
  - LIENS-LAUF-4 et LIENS-PLAN : ceux de la prod, régénérés au commit suivant.
  App.jsx : toujours 2 lignes face à e3873c04c0 ;
- d2cf5ab701 — lauf4 régénéré par générateur sur train22 ;
- 8425b97434 — `tb-ersatz-bericht-tag` ⑪ recompose aussi la couche MEINZWILLING (troisième banc qui énumère les couches à la main ; + `MZ(app.basisZeilen)` après MOBILB, même lecteur d'extrait, rien d'autre). Rouge trouvé par la passe complète. **Signalé à M3**.

Clé **serveur et client**. AUS (absente, « aus », toute autre valeur, module éteint) = l'app d'hier.

## Ce que fait le lot
- **Serveur** — `supabase/migrations/20261205112300_tagesbericht_mein_zwilling.sql` : une fonction, `public.tagesbericht_mein_zwilling_lesen() returns jsonb`.
  - Elle est `stable security definer`, avec `search_path ''`. Les droits : revoke public/anon, grant authenticated/service_role.
  - **D'abord le garde commun du module**, `tagesbericht_konto()` (Audit H, h-ma-naht ①) : Mitarbeiter, anonyme, sans profil, inactif ou module éteint → 42501, clé ou pas. **Puis** sous AUS : 55000 avant toute autre lecture. Un compte Büro ou Leitung sans fonction ce jour reçoit l'état vide.
  - Fonctions du jour : `tagesbericht_auftrag_traeger`, haupt ou remplaçant désigné par D1.
  - **Schritte** : étapes ouvertes de ces fonctions, **sans paie ni geld**. L'exclusion passe par le juge `netz_schutz_klasse_von` (Ablauf parent compris) et par les lignes de `netz_schutz_klassen`.
  - **Aufträge** : `tagesbericht_auftrag_sicht` (G1).
  - **Signale** : signaux actifs de mes fonctions, sans Lohn (`tagesbericht_vorrat_ist_lohn`) ni paie/geld.
  - **Vertretung** : qui je remplace sur 14 jours, avec le nom affiché du titulaire ; qui me remplace (rang, nom affiché, « heute »).
  - Aucune table de paie n'est lue, rien n'est écrit.
  - Inverse : `supabase/rollback/20261205112300_tagesbericht_mein_zwilling_inverse.sql` (55000 tant que la clé est an).
  - md5 des corps : migration **`5dda2701b2af2864492a4c7b1ad6027e`** (après le correctif 42501, approuvé par M3 ; avant : bf59a17e…), inverse `1efe4904e7c4ee7c249653a7f50d6478`.
- **Client** :
  - `tagesbericht/schalter.js` : `meinZwillingAn()`, la vue `mein_zwilling` pour tout profil Büro (Leitung comprise), l'entrée « Mein digitaler Zwilling » après « Mein Tagesbericht », le bit 32 de la repeinte ;
  - `repository.js` : `meinZwillingLesen()` ;
  - `components/MeinZwilling.jsx` : 4 cartes, ou un état vide propre ; un échec de lecture affiche « nicht gelesen », jamais une liste vide. Les gestes sont ceux d'aujourd'hui (weitergeben, übernehmen) ;
  - `index.js` exporte `MeinZwilling` (le morceau du module, chargé à la demande) ;
  - CSS en fin de `styles/tagesbericht.js`, **tout sous `.tb-modul[data-design]`**, jetons `--tbd-*`, aucune longueur en dur. L'écran porte `data-design="ja"`, comme MeinTagesbericht.
- **App.jsx** — couche **MEINZWILLING** (arbitrage M3 13:20Z), fiche `docs/tagesbericht/MEINZWILLING-APP-PATCH.md`, posée après MOBILB.
  - Exactement 2 lignes diffèrent face à la prod e3873c04c0 (`git diff e3873c04c0 8425b97434 -- src/legacy/App.jsx`). App.jsx garde ses 22520 lignes.
  - l.719 : `…SchwarzesBrett.jsx")),MeinZwilling=faul(()=>import("../modules/tagesbericht/index.js").then((m)=>({default:m.MeinZwilling})));`. C'est le morceau qui existe déjà, à la demande, sans import en dur de `components/`. La déclaration est la même `const` : le format extrait veut un « après » qui ne contienne pas l'« avant ».
  - l.6129 : `…Nur Dispo/Leitung. */view==="mein_zwilling"&&<MeinZwilling/>}`. L'expression est dans le conteneur du commentaire ; hors de la vue, elle vaut `false` et ne rend rien.
  - `_patchStand` : SCHICHTEN et GENANNT reçoivent `MEINZWILLING: [719, 6129]`. `basisSha256` = **celui de la prod** (`ca1f37a2…`), donc aucun réépinglage. **« gesetzt », 0 fehler**.
  - app-kopplung : **+ l.719** dans la liste des lignes qui nomment le module. **Signalé à M3** : la recomposition « base + couches = fichier vivant » d'app-kopplung (②, avec la liste des lignes qui diffèrent) et celle d'erfassungs-stand énumèrent les couches à la main. Elles reçoivent `meinzwilling` (et `tb-ersatz-bericht-tag` ⑪, 8425b97434), comme MOBILB, F2FLOTTE et GESPRAECH2 avant elle. Le garde n'est pas affaibli : il vérifie aussi la couche.
- **Registres** : manifest-abweichungen (20261205112300), ETAT-CIBLE.json/.md, NACH de vertretung-pglite, fiche `docs/schalter/zwilling-mein-zwilling-1205.md`.

## Conditions de M3 (11:43Z, puis 13:20Z) — tenues
- **140 assets** : build factice D70 sur d2cf5ab701 (8425b97434 ne change qu'un banc) (les 4 `VITE_SUPABASE_*` à des valeurs factices). `dist/assets` = 140 et `MAX_ASSETS = 140` dans sw.js. L'écran est dans le morceau `tagesbericht` existant.
  - Le grep de dist/ ne trouve aucune URL de projet ni aucune clé. Le seul motif `eyJ…` est un en-tête JWE constant de la lib sharepoint, déjà présent avant.
  - Rien de dist/ n'est commité.
- **AUS : aucun chargement visible, ni RPC ni effet** :
  - sous AUS, la vue `mein_zwilling` n'est ni dans le menu ni dans la navigation (banc client ①), donc `<MeinZwilling/>` ne se monte jamais ;
  - le morceau ne se charge qu'au montage ;
  - la lecture ne part que d'un `useEffect` du composant monté.
- **App.jsx = exactement 2 lignes** face à la prod e3873c04c0 (M11 le vérifie). Aucun réépinglage : la couche porte les lignes, et le réépinglage a été annulé par revert.

## Bancs neufs
- `src/__tests__/m10-mein-zwilling-1205/mein-zwilling-pglite.test.js` (**10**) :
  - droits par rôle : titulaire présent ou absent, remplaçant que D1 désigne (mercredi figé), remplaçant qui ne porte pas, Mitarbeiter 42501 clé ou pas, sans fonction (GF, Statistiker, Master : état vide), anon, inactif, sans profil, module éteint ;
  - paie/geld exclus (étape, Ablauf, signal) ;
  - propriétés de la fonction, rien d'écrit ;
  - **⑦ aucune table de paie lue** : analyse statique du corps, puis le même appel avec toutes les tables de paie renommées (transaction annulée), qui donne la même réponse ;
  - l'inverse ;
  - `MZ_ROT=1` (sans la migration) : rouge.
- `src/modules/tagesbericht/__tests__/mein-zwilling-1205.test.jsx` (**11**) : menu, navigation et repeinte sous AUS = hier ; sous AN, l'entrée Büro ; l'écran ; l'état vide ; l'échec.
- `src/__tests__/m10-mein-zwilling-1205/mein-zwilling-browser.test.js` (**13**, Chromium) :
  - 3 profils × 390/1280 × clair/sombre : pas de débord, au plus 2 graisses par carte, bord ≥ 8 px, contraste ≥ 4.5, pas de héros ;
  - les gestes, cliqués pour de vrai.
- Captures : `captures-mein-zwilling/` (12 png, échelle 2, données inventées, **refaites sous la couche design**), regardées.

## Bancs rejoués (`--maxWorkers=1`, flock, UTC puis Berlin)
Passe complète sur d2cf5ab701 (`npx vitest run --maxWorkers=1`, toute la liste de 5192 fichiers, sous `flock /tmp/banc.lock`, UTC puis Europe/Berlin) :
- **UTC** : 5192 fichiers, 16045 tests, 15844 verts, 7 rouges, 194 sautés ;
- **Europe/Berlin** : 5192 fichiers, 16045 tests, 16023 verts, 7 rouges, 15 sautés.

Les rouges, classés :
- **causé, corrigé** : `todo/__tests__/tb-ersatz-bericht-tag.test.jsx` ⑪ (UTC et Berlin). La recomposition « base + couches = App.jsx » ne connaissait pas MEINZWILLING → 8425b97434. Rejoué seul, vert en UTC et en Berlin ;
- **hérité** : `t36/e2-stammdaten-gleiches-dom` (4, UTC et Berlin), rouge identique sur la prod 2a6dfe85c4 sans le lot ;
- **à la charge, verts rejoués seuls** :
  - `netz-eskalation-deckel-1204-pglite` ⑤ (mesure de temps, UTC) ;
  - `netz-steuerung-tempo-1204-browser` ① (tâche > 100 ms sous CPU ×4, Berlin) ;
  - `lauf4/liens` ④ (UTC, erreur de pile à la collecte) ;
  - `audit-g3/aud-d10-301` ④ (Berlin, ENOENT sur un fichier temporaire `.tb-ersatz-basis-*` qu'un autre banc écrivait puis retirait pendant le parcours du dossier) ;
- **attendus en UTC** : `lauf4/banc-befunde`, `banc-doublon`, `banc-last`, `banc-spielen` exigent `TZ=Europe/Berlin`. En Berlin : 4 fichiers, 182/182.

Rejeux seuls sur **8425b97434**, en UTC puis en Berlin :
- tb-ersatz-bericht-tag + liens + aud-d10-301 + netz-eskalation-deckel : 4 fichiers, 72/72 ;
- netz-steuerung-tempo-browser + les 2 bancs m10-mein-zwilling-1205 + app-kopplung + erfassungs-stand : 5 fichiers, 84/84.

**Aucun rouge causé ne reste.**

## Liste de recouvrement
- Fichiers communs avec d'autres lots du jour : `src/legacy/App.jsx` (l.719, 6129), `tagesbericht/index.js`, `tagesbericht/schalter.js`, `styles/tagesbericht.js` (bloc en fin), `_patchStand.js`, `app-kopplung.test.js`, `erfassungs-stand.test.jsx`, `todo/__tests__/tb-ersatz-bericht-tag.test.jsx`, `repository.test.js`, `tagesbericht-basis-pglite.test.js`, les 3 fichiers lauf4 régénérés, manifest-abweichungen.json, ETAT-CIBLE.json/.md, vertretung-pglite.test.js (NACH).
- App.jsx est porté par la couche MEINZWILLING. Une fusion qui touche les l.719 ou 6129 devra se poser sur l'« après » de la couche. Une fusion ailleurs dans App.jsx suit la règle de la maison (empreinte de la base reconstruite).

## Clés à allumer après la pose
- `zwilling:mein_zwilling_1205` = `an` (avec `tagesbericht:modul` an ; `tagesbericht:ablauf`, `tagesbericht:auftrag`, `tagesbericht:vertretung` règlent leurs cartes). GO M3 et accord de la propriétaire :
  `update public.app_config set value = value || '{"zwilling:mein_zwilling_1205":"an"}'::jsonb where key = 'read_from';`
- Retour : `update public.app_config set value = value - 'zwilling:mein_zwilling_1205' where key = 'read_from';`

## Reste à faire (hors lot, arbitrage M3 11:40Z)
- **App Mitarbeiter** (src/ma) : rien dans ce lot. M3 le dit à la propriétaire.

