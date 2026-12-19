# I160e (C2, 19.12.2026) — les deux ROUGES de R33-ECHT corrigés, en PATCHS pour le compte 1

Base : `reprise/pose-1218-n-essai` @ abc41f0566. Constat d'origine : `reprise/c2-seul-r33-echt-1219` @ 67bac470d0
(`docs/plan-1217/compte2/audit/R33-ECHT.md`, R22 et R09 ROUGES sur le chemin réel).

## Pourquoi des patchs (blame)
| Ligne | Auteur (blame) | Zone | Décision |
|---|---|---|---|
| `propagation/ereignisse.js:156` (R22) | fb183280b1 « V2 R-C vague 2 » (pas COMPTE2) | hors zone interdite | pas c2 → patch, **clé AUS neuve** `fix:v2_panne_je_fahrzeug_1219` |
| clé `fix:v2_signal_domaenen_1219` | 82b9389adb REPRISE, fiche dans `besoins/I151/01-fiches-c1.patch` | — | clé du compte 1 : non réutilisée |
| `anschluss/echt.js:62`, `gesamtEcht.js:69-87`, `appStand.js`, `zusatz.js` (R09) | pas COMPTE2 | **v2/anschluss = zone interdite** | patch, **clé AUS neuve** `fix:v2_fahrer_echt_1219` |

## Les patchs (ordre d'application, `git apply` depuis la racine)
1. `r22-panne/01-panne-je-fahrzeug.patch` — `propagation/panneFahrzeug1219.js` (neuf, pur sauf la lecture de clé) ; `ereignisse.js` :
   2 lignes complétées (import, l.156), 0 ajoutée ; fiche `docs/schalter/fix-v2-panne-je-fahrzeug-1219.md`.
2. `r09-fahrer/01-fahrer-echt.patch` — `anschluss/fahrerEcht1219.js` (neuf, PUR, aucun import), `anschluss/fahrerEchtSchalter1219.js`
   (neuf, la clé) ; lignes complétées dans `echt.js` (5), `gesamtEcht.js` (4), `appStand.js` (1) ; `zusatz.js` : 1 complétée + 1 ajoutée
   (le dépôt `fuehrerscheine`, `lib/befaehigungen.js fuehrerscheineSicht` — fichier sans import, aucune paie) ;
   fiche `docs/schalter/fix-v2-fahrer-echt-1219.md`. `gesamtEcht.js` reste sans import hors de la V2.
3. `generes/01-fichenIndex.patch` — `node scripts/zwilling-fichen-index.mjs` (les 2 fiches). `messung-schalter-manifest.mjs` : aucun changement.
   Sur la pose dbef794cf1 (plus récente) ce patch ne s'applique plus (index d'une ligne régénéré entre-temps) : relancer le script.
   Les patchs 1, 2 et 4 s'y appliquent tels quels ; banc 40/40 UTC et Berlin, empreintes AUS identiques.
4. `banc/01-echt-r33-i160e-sur-b1497a8b1a.patch` — sur le banc `szenario/__tests__/echt-r33-i160d-1219.test.js` de **b1497a8b1a** (`reprise/c2-seul-r33-echt-1219b`, le banc 67bac470d0 sans lecture de paie)
   (fusionner d'abord cette branche, ou poser le fichier de b1497a8b1a) : +8 tests.

## Ce que prouve le banc (patchs appliqués sur abc41f0566 propre : 40/40, UTC et Europe/Berlin)
- **R22, clé AN** : F1 en panne lun. et mar. → **1 dossier** (les 2 Schichten, 2 meldungen), **1 signal** fuhrpark, « 1 eigene Aufgabe offen » ;
  deux véhicules en panne → un événement par véhicule ; sans Kennzeichen → la Schicht. **Contre-épreuve** clé AUS : 2 dossiers (ROUGE).
- **R09, clé AN** : le conducteur (MA-05) quitte le groupe mardi → besoin véhicule **conservé** ; permis lus → passagers sans permis :
  `FAHRER_FEHLT`, les 3 places comptées, événement `fahrer_fehlt` ; lundi `FAHRER_OK`. Permis non déposés → « Führerschein im Team
  nicht geprüft » + « Quelle nicht gelesen: Führerscheine », jamais « ok ». **Contre-épreuve** clé AUS : `FZ_KEIN_BEDARF` (ROUGE).
- **Données personnelles** : à l'écran (verdikteSicht, profils einsatzleiter / fuhrpark / teamleiter) ni numéro, ni classe, ni date, ni
  identifiant de personne — seulement « Zulässiger Fahrer im Team » / « Kein zulässiger Fahrer » / « Führerschein im Team nicht geprüft ».
  Un MA ne lit pas les verdicts V2 (droits inchangés, `sicht.js`).
- **AUS à l'octet** : empreintes sha256 (signaux de la panne ; `lauf` g + pruef + quellen + welt du conducteur parti) prises sur la pose
  SANS le lot = celles avec le lot, clés AUS : `48433eadfe7e530b`, `8b8cd60d379ebef6`, UTC et Berlin.
- Gardes lancées fichier par fichier, patchs appliqués (UTC) : `anschluss/__tests__/*`, `propagation/__tests__/*`, `v2/kern/__tests__/*`,
  `keine-paie*`, `paie-garde-graphe-1219`, `recette`, `registre-recette-1218`, `f2b-leitstand-1213`, `messung-alles-1213` : vertes, sauf
  `lot6-konvergenz-1218` ① (`/supabase.js` : 2 imports V2 au lieu de 1) — **rouge sur la pose pure**, `src/supabase.js` non touché.

## BESOIN COMPTE 1
1. Appliquer les 4 patchs (ou les reprendre) ; allumer `fix:v2_panne_je_fahrzeug_1219` avec `fix:v2_signal_domaenen_1219`.
2. `fix:v2_fahrer_echt_1219` : l'outil `fuehrerscheinStatus` est déjà injecté (`src/lib/v2Zufuhr.js:20`) ; le permis n'entre dans `lauf`
   que si `zusatz.js` est appelé avec `state:fuhrpark` et `state:verwaltung` lisibles pour ce profil.
3. Hors lot : `lot6-konvergenz-1218` ① rouge sur abc41f0566 (`src/supabase.js`).

## I160g (C2, 19.12.2026) — preuve À L'ÉCRAN, Chromium, scène A61
Banc : `banc/02-i160g-echt-buehne-1219-chromium.test.jsx.txt` → à poser en
`src/modules/v2/ansicht/__tests__/i160g-echt-buehne-1219-chromium.test.jsx` (arbre jetable, après les patchs 1, 2 et 4,
puis `node scripts/zwilling-fichen-index.mjs` au lieu du patch 3). Base vérifiée : `reprise/pose-1218-n-essai` @ acc4708ade.
Écran monté : le vrai `EchtWochenplan` (anschluss/EchtAnsicht.jsx), relais par appStandMelden + appStandTeilMelden +
v2WerkzeugeSetzen({ fuehrerscheinStatus }), relais PANNE / GRUPPE+Z1+fuehrerscheine du banc echt-r33 ; horloge du navigateur
figée au 16.12.2026 ; porte A61 remplie par `import * as` (FaulerBildschirm, rechte, fixProfileSicht1216) ;
assertions « faul est une fonction » et « écran monté non vide ». Chaque verdict est ouvert tour à tour (clic sur la puce).
- (a) Meine Signale fuhrpark (v2Signale → meineV2Signale → signalZeileSicht, dans la page) : clé panne AN → 1 dossier,
  1 ligne ; AUS (signal_domaenen AN) → 2 dossiers, 2 lignes.
- (b) clé fahrer AN, permis « B-123456 / C1E / 2031-05-05 » déposé : 0 occurrence de « B-123456 », « C1E », « 2031 »,
  « nummer » dans le texte et l'innerHTML (einsatzleiter, fuhrpark, teamleiter, chaque verdict ouvert). Textes du permis :
  « Zulässiger Fahrer im Team » (lundi) et « Kein zulässiger Fahrer — die ganze Gruppe kommt nicht an » (mardi) ; en plus,
  la bande des sources dit l'état de la source « Führerscheine: gelesen ». teamleiter : le domaine Fahrzeug ne lui est pas
  ouvert (sicht.js `V2_ZU_VERLAUF.fahrzeug = "fuhrpark"`) → aucun texte du permis, rien qui fuie.
- (c) mitarbeiter : `darf.plan` faux, verdikteSicht vide ; l'écran : « Keine Berechtigung… », 0 ligne, 0 « Fahrer ».
- (d) clés du lot AUS (cartes {echte_daten} et {echte_daten, signal_domaenen}) : sha256 de l'innerHTML (tous états) et des
  lignes Meine Signale, pris sur la pose PURE acc4708ade = pose + patchs : `eaa22fc560712598` (panne), `0bba137d9bd0452b`
  (conducteur parti, einsatzleiter/fuhrpark), `b6b485f1319f272f` (mitarbeiter), `cfb1fd7afeed6098` (signaux). Contre-épreuve :
  clés AN, l'empreinte change.
- Résultats (fichier seul, --maxWorkers=1) : banc 02 5/5 et echt-r33 40/40, en TZ=UTC et en TZ=Europe/Berlin ; grep
  `failed|skipped|:: *$` vide. 0 erreur de page, 0 requête réseau.

## Mise à jour I160H (19.12.2026) — RÈGLE C1 07:44Z : aucun banc ne lit ni ne charge la paie
- `banc/01` est refait sur `b1497a8b1a` (`reprise/c2-seul-r33-echt-1219b`) : la base y teste le nom (PAIE_NAME, et tout nom en « lohn »)
  AVANT chaque `readFileSync` de migration, et remplace `lib/lohnKontoProfile.js` par une factory `vi.mock` (chaîne
  `_rechte.js → rechteKatalog.js → roles.js → lohnKontoProfile.js`) : le fichier n'est jamais ouvert. echt-r33 + I160e : 40/40 en UTC
  et en Berlin ; sous la sonde de lecture (`../I160h/banc/paie-wache.mjs.txt`) : **0 fichier de paie lu**. L'ancien banc 67bac470d0
  en lisait 80, dont `src/lib/lohnKontoProfile.js` et 79 migrations `…lohn…`.
- `banc/02` (Chromium) : n'importe plus `styles.js`, qui tire `styles/refonte/lohn.js`. Il assemble lui-même la scène avec le greffon
  `paieHorsScene` : les 10 modules de paie que l'app tire (`woche.js`, `lib/lohn*.js`, `modules/lohn/*`, `statistik/lohnSichtbarkeit.js` ;
  T1, T2, T3/T8, T7) sont remplacés d'après leur nom résolu, avant tout chargement, par un module neutre. Les noms exportés viennent de
  l'importeur, et `shimMissingExports` couvre le reste. Résultat : 6/6 en UTC et en Berlin, 0 fichier de paie lu. Les empreintes AUS (d)
  sont inchangées et identiques sur la pose pure assemblée de la même façon.

## Mise à jour 2 (I160H, 19.12.2026, après l'ALERTE COORD2 08:08Z) — base 4a74b6a282, sans `_rechte.js`, sous paie-garde.wache.mjs
- Base du banc : **`reprise/c2-seul-r33-echt-1219c` @ 258a4a1da5**, soit la tête 4a74b6a282 (qui porte déjà R22 : 8c553dc91d) + echt-r33
  sans paie. `1219b` (b1497a8b1a, sur 67bac470d0) est remplacé : pas de force-push, d'où une branche neuve.
  La table des droits passe par la copie locale `szenario/__tests__/_rechteLokal1219.js` (akteurKarte + rechteSpeicher). Elle reprend les
  140 lignes de `standardZeilen()`, relevées une fois sous le surveillant avec `lohnKontoProfile.js` en factory : « [wache] 279 lectures,
  0 paie ». Il n'y a plus de `vi.mock`, et `_rechte.js` n'est plus importé.
- `banc/01-echt-r33-i160e-r09-sur-258a4a1da5.patch` : seulement R09 (R22 est sur la tête), soit 4 cas + l'empreinte AUS `8b8cd60d379ebef6`.
  Ordre : `r09-fahrer/01`, puis ce banc. **44/44** en UTC et en Berlin sous `node --import scripts/paie-garde.wache.mjs` :
  « [wache] 416 lectures, 0 paie ». L'empreinte R09 AUS est vérifiée aussi sur la tête sans le patch.
- `banc/02` (Chromium) : `_rechteLokal1219.js` remplace `_rechte.js`. Le greffon `paieHorsScene` continue de remplacer, sans les ouvrir,
  les modules de paie que tire l'app (`rechte.js` est imposé par la porte A61). **6/6** en UTC et en Berlin : « [wache] 266 lectures,
  0 paie ». Les empreintes (d) sont identiques sur 258a4a1da5 sans R09.
- Le surveillant (`scripts/paie-garde.mjs`, `scripts/paie-garde.wache.mjs`) vient de origin/reprise/c-paie-scripts-1219 @ 6389f71fe3, copié
  hors dépôt et non committé. Contre-épreuve : le banc 67bac470d0 lève « garde de paie : lecture refusée (lohnKontoProfile.js) ».

## Mise à jour 3 (I160H, 08:20Z) — base c3faf871e2, ce qui est DÉJÀ POSÉ
- **Déjà posé par C1** : `r22-panne/01` (8c553dc91d, clé `fix:v2_panne_je_fahrzeug_1219`, fiche et cas R22 du banc), et le tri des
  migrations par PAIE_NAME dans echt-r33 (69a486331e). Ces patchs ne servent plus.
- **Encore utile** : `r09-fahrer/01` (R09 n'est pas sur la tête : `anschluss/fahrerEcht1219.js` est absent de c3faf871e2),
  `banc/01-echt-r33-i160e-r09-sur-258a4a1da5.patch` (s'applique tel quel sur la nouvelle base) et `banc/02` (Chromium, R09 et R22 à l'écran).
- Nouvelle base du banc : **`reprise/c2-seul-r33-echt-1219c` @ 4a20f09730**. C'est la fusion de c3faf871e2 avec la version du banc de
  la TÊTE ; le seul changement est 1 ligne d'import (`_rechteLokal1219.js` au lieu de `_rechte.js`), plus ce fichier d'aide (38 lignes).
  Le `vi.mock` est écarté : l'ALERTE COORD2 08:08Z interdit d'importer `_rechte.js`, même neutralisé. Sans cette ligne, la tête lève
  sous le surveillant « garde de paie : lecture refusée (lohnKontoProfile.js) ». Avec elle : 36/36, « [wache] 413 lectures, 0 paie ».
- Contrôle à neuf sur 4a20f09730 (`r09-fahrer/01`, banc 01, `../I160h/code/01`, `../I160h/banc/01`, script d'index) : tout s'applique.
  echt-r33 donne **54/54** (« [wache] 418 lectures, 0 paie ») et banc 02 **6/6** (« [wache] 266 lectures, 0 paie »), en UTC et en Berlin.
