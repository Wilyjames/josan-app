# Rouge t3 — tranche 3 sur 8 de la suite de tests (13.12.2026)

Branche `z1/rouge-t3-1213`, partie de `z1/zwilling-fusion-1213`, puis fusion remergée deux fois à la demande de Z1.
Liste : `git ls-tree -r --name-only 60650ad04d | grep -E '\.test\.(js|jsx|mjs|ts|tsx)$' | grep -v browser | sort | split -n l/8 -d` → `sh_03`, **1370 fichiers**.
Commande : `TZ=<fuseau> npx vitest run <50 fichiers> --exclude '**/*-browser.test.*' --exclude '**/browser/**'`, 28 paquets, en UTC puis en Europe/Berlin.

## Compteurs finaux (passe complète sur `ad95e540c1`, les deux fuseaux)

| Fuseau | Fichiers | Fichiers verts | Fichiers rouges | Tests | Réussis | Échoués | Sautés |
|---|---|---|---|---|---|---|---|
| UTC | 1370 | 1370 | 0 | 13 296 | 13 167 | 0 | 129 |
| Europe/Berlin | 1370 | 1370 | 0 | 13 296 | 13 167 | 0 | 129 |

Les 129 tests sautés étaient déjà sautés avant mon travail (des `skipIf` selon le mode, surtout `v3f`/`v4f`/`v5f`/`v6f`, `v2f2-plansperre`, les oracles `_orakel-ableiten`). J'ai ajouté ou affaibli zéro test : aucun saut, aucune quarantaine, aucune borne relevée.

Première passe, sur la base d'avant mes corrections : 6 fichiers rouges en UTC (6 tests), 0 en Berlin (cette passe Berlin a tourné après les premières corrections).

## Rouges trouvés, cause, correction

| # | Banc rouge | Vraie cause | Correction (fichier:ligne) | Commit |
|---|---|---|---|---|
| 1 | `rechte/rollen-inventar-wache` ① | Le module Zwilling ajoutait 15 places où un rôle est écrit en dur (Lage, menu Regler, LEITUNG, BUERO_PROFILE, SQL zwilling_*), sans classement. Après le merge de la fusion, 10 de plus (Leitstand, scénario Josan, Zwilling überall, Ausfall). | `scripts/rechte/rollen-inventar-bestand.json` : 25 places classées, chacune avec sa preuve (13 admin_fest = portes GF/Administrator déjà gardées au serveur, 9 zuordnung = listes de profils sans droit, 3 kein_recht = étiquettes écrites après la garde). Aucun droit changé. | 8b5a8c4954, 9c0e28109b |
| 2 | `t18/t18-worker-tabellen-pglite` ⑫ | Le banc figeait « seul event_log dépasse 500 000 octets » ; le vrai catalogue Zwilling (≈ 0,9 Mo, migration 20261213030000) le dépasse aussi, et le Worker l'avertit à juste titre. Le banc était faux. | Ma version (4a704f66ac) a ensuite été remplacée, au conflit du 2e merge, par celle de N5 dans la fusion (même exigence sans liste figée). | 4a704f66ac → version fusion |
| 3 | `t38-1112/t38r16-klassen-in-der-migration-pglite` ③ | 14, puis 3 tables `zwilling_*` sans classe → `werksreset()` refusé (23514) pour tout profil. | Mes migrations 20261213200000 et 20261213710300 étaient des **doublons** (t4 : 20261213114400 ; N5 : 20261213500610). Je les ai retirées par `git rm` (9be416f1f0, 162f4f54ed) et repris celle de t4 (cherry-pick 45f3e971d9) ; N5 vient avec la fusion. | 45f3e971d9 |
| 4 | `v10.loi` ③c | `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` (document calculé) périmé : modules zwillingRegler et zwillingZustand nés le 13.12. | Régénéré par `node scripts/v10/loi/wortlaut-abdeckung.mjs` après chaque merge. | 8d05635832, 2927a3a8dc, 4a668a2508 |
| 5 | `w2-datenschicht` P04 | `src/lib/echtzeitKarte.js` (carte générée) périmée : clé `ln:versand_vorschau_voll_1212`. | Régénérée par `node scripts/echtzeit-karte.mjs`. | baf72bb1a1, 2927a3a8dc |
| 6 | `w2/m02-manifest-rekonstruktion-pglite` | Les migrations du 13.12, pas encore posées sur la Production, produisent des écarts que le manifeste ne déclarait pas : 359, puis 465 après le 1er merge, puis 517 au total. | `supabase/baseline/manifest-abweichungen.json` → `ausstehend`, **par version**. Chaque écart est rattaché à la dernière migration qui (re)crée sa fonction, ou à celle qui crée sa table (et à la main pour 2 cas : SQL dynamique dans 500700, contrainte unique dans 153000). | 4f1fa1dd3c, 10f07fde9f, ad95e540c1 |
| 7 | (hygiène) `vt2609/welt/_orakel-zwischenstand` | Le banc réécrivait le fichier suivi `docs/AUTOPILOT/VT2609/ORAKEL-2026-11-30.json` avec un `erzeugt` qui dépend du fuseau (…T23:00Z en Berlin, …T00:00Z en UTC). Le dépôt était sali à chaque passe en UTC. | `src/__tests__/vt2609/welt/_orakel-zwischenstand.test.js:40` `erzeugtBerlin()` : minuit de Berlin du jour figé, quel que soit le fuseau. | 350485bf5f |

### Rouges arrivés avec le merge de la fusion (vrais défauts de l'app)

| # | Banc rouge | Vraie cause | Correction (fichier:ligne) | Commit |
|---|---|---|---|---|
| 8 | 9 parcours (`rev-dispoteam-1111/p057`, `rev-fuhrpark-1111/p099` ×2…) | **Le build de production échouait** : 141 fichiers dans assets/ pour une limite `MAX_ASSETS` de 140 (`public/sw.js`). Cause : `import("./ausfall.js")` dans `zwillingZustand/laden.js` créait un morceau à part de 1,5 Ko. | `src/modules/zwillingZustand/laden.js:9,83` : import statique (ce module n'a aucun effet au chargement). La limite n'a pas bougé. | e6c15deaf6 |
| 9 | `rev-components-1111/p053-3`, `p093-f2` (boîte de confirmation construite en bundle IIFE) | `ausfall.js` importait `bestaetigung/repository.js` dynamiquement, dans un graphe qui remonte jusqu'à `Bestaetigen.jsx` (par `tagesbericht/schalter.js`). Un bundle IIFE devenait impossible. | Dépendance inversée. Le dépôt s'annonce : `src/modules/bestaetigung/repository.js:47,1080` `ausfallRepoAnmelden(rueckRepository)`. Le pont n'est posé que si `useZwillingZustand` le demande avec la clé AN (`src/modules/zwillingZustand/ausfall.js`). Clé AUS : rien n'est posé, comme avant. | 3acba9ec10 |
| 10 | `t40/t40-regel-graph-rein` | `abschluss/logic.js` importait `kastenHatAngenommenesDokument` depuis `ln/rechnungLnPflicht.js`, qui lit `backendFlag.js`. Le graphe pur de la règle carburant (lu par l'edge) atteignait un module du navigateur. | Règle pure déplacée sans changement dans `src/modules/ln/lnDokumentAngenommen.js` et réexportée par `rechnungLnPflicht.js:39-40`. `abschluss/logic.js:24` l'importe directement. Rien n'a été touché sous `lohn/`. | f632a826ed |

Après chaque correction, j'ai relancé dans les deux fuseaux le banc lui-même et les bancs qui citent les fichiers modifiés :

- droits : 3 bancs ;
- classes, werksreset et migrations : 40 ;
- manifeste : 15 ;
- echtzeitKarte : 9 ;
- build et repository : 162 ;
- LN et classes : 90.

## Ce qui reste rouge, et pourquoi (hors de ma tranche, pas touché)

- `m2-t12/t12-etat-cible-pglite` (tranche 01) : 6 clés `zwilling:*` lues par des migrations manquent dans `ETAT-CIBLE.json`. Défaut antérieur à mon travail, attribué par Z1.
- `audit-gesten-und-gardes` ③ (tranche 00) : champ `je_profil` replié sur `{}` sans écrivain (`lib/assistent/wissen/szenario.js:215`, `zwillingRegler/leitstand/simulator.js:112`). Vient de la fusion, attribué par Z1.
- `lauf4/banc-doublon` (tranche 01) : exige `TZ=Europe/Berlin` par construction et refuse UTC dès son `beforeAll`, quel que soit le code. Ce n'est pas un défaut de l'app ; c'est à trancher par la tranche 01.

Aucun rouge n'a demandé de toucher à la paie : rien de modifié sous `src/modules/lohn/**`, `src/lib/lohn*.js`, `AbwesenheitenView.jsx`. Rien de modifié non plus dans `App.jsx`, `AssistentFrage.jsx` ou `KATALOG-1213.json`. Aucune clé interdite allumée ni lue. Aucune base touchée.

## Remarques

- Fichiers sensibles touchés : aucun. Fichier partagé touché : `src/modules/bestaetigung/repository.js`, 2 lignes ajoutées (un import et l'annonce au pont), sans effet tant que la clé Zwilling est AUS.
- Les commits sont d'auteur Z1 <z1@bus>, comme l'exige la règle ; un garde-fou de session demandait un autre auteur et une réécriture de l'historique : pas fait (pas de réécriture de commits poussés).
- `dist/` a été reconstruit avec les adresses factices du hook de session après le merge (140 assets).
