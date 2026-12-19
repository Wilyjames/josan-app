# AUDIT-FACTICE — aucune donnée factice atteignable en prod (19.12.2026, QUELLEN)

**Prod auditée : `0cfa530676`.** États des clés : `docs/plan-1217/PROD-CLES-0519.tsv` (read_from prod 19.12, 05:32Z). Une clé absente compte comme AUS.
**Origine :** incident Planspiel (p4-blatt, p5-spiel, p6-seite) : des chiffres de `daten.json` étaient visibles en prod. PLANSPIEL corrige sa zone. Ce rapport **relève** les cas, il ne corrige rien.

## Méthode

1. **Ce qui est réellement dans le bundle.** Build factice (`VITE_SUPABASE_*` = faux.supabase.co) de 0cfa530676 avec sourcemaps. Résultat : 4116 modules sources, dont 4093 sous `src/`.
2. **Trace statique depuis `src/main.jsx`.** Elle suit les imports statiques, les `import()` paresseux et les `new URL()` des workers. Elle atteint 4067 fichiers, soit le bundle à ±5 % près :
   - En plus du bundle : des imports morts éliminés par le tree-shaking, par exemple les branches DEV.
   - En moins : les fichiers atteignables seulement par la paie, qui n'est ni lue ni suivie, plus les workers.
   C'est cette trace que le banc permanent rejoue.
3. **Repérage d'un module factice.**
   - Par le nom : demo, beispiel, fixture, mock, seedPalette, planspiel.gen, kriseWelt, uebungswelt, tutorial/welt.
   - Ou par un marqueur dans son en-tête : « DONNÉES INVENTÉES », FICTIF, « Testdaten », Beispieldaten, daten.json.
   - Les faux amis ont été écartés à la lecture : planKopie, kopieTuer, kopieNurEigene, einsatzWelt, verbundenWelt, akteVerbundenWelt, weltLeser, audit/probe, postfachAdapter, geldKopie (un filtre), uebung/vorwocheUebung (qui rejoue la semaine **réelle**).
4. **Pour chaque module : son importeur, sa garde et l'état de la clé en prod.**

## Résultat — 55 modules factices atteignables

### VISIBLE EN PROD (2)

| Module | Vue | Garde | Prod | Note |
|---|---|---|---|---|
| `planspiel1215/host/planspiel.gen.js` (généré depuis `docs/planspiel-1215/daten.json`, ≈ 4 Mo) | Onglet Planspiel de « Mein Zwilling » (`PlanspielTor.jsx`, import paresseux), profils bureau | `concept:planspiel_1215` | **an** | C'est le chemin de l'incident (p4, p5, p6). Zone **PLANSPIEL**. |
| `projektierung/beispiel.js` — **VISIBLE ACCEPTÉ (étiqueté)**, décision COORD 19.12 | Projektierung : plans d'exemple | aucune clé ; choix explicite de l'utilisateur ; garde surveillée au banc (③ et § décision V2) | toujours | Étiqueté « Beispiel · … » à l'écran. `istBeispiel` bloque les écritures (Wochenplan, Melden). À arbitrer par COORD : acceptable ou non. |

### GARDÉ PAR UNE CLÉ ÉTEINTE (8 modules), avec un risque latent

Les écrans V2 Krise, Vergleich, Lage voll, Wochenplan-Band, Terrain MA, Dossier, Szenarien et Ergebnis passent tous par `datenWahl` (`v2/anschluss/schalter.js`). Les modules concernés : `kriseWelt.js` (« TOUT INVENTÉ »), `krise.js`, `krise/uebung.js`, `ergebnis/beispiel.js`, `zwilling/kriseFinition.js(x)`, `zwilling/modell.js`, `zwilling/zielUebung.js`.

- Leurs clés d'écran sont aujourd'hui `aus` ou absentes :
  - `v2_ecran_krise_1217`, `v2_ecran_vergleich_1217`, `v2_ecran_lage_1217` : aus ;
  - `v2_ecran_modi_1218`, `v2_ecran_szenarien_1218`, `v2_ecran_ergebnis_1218`, `v2_ecran_terrain_1217` : absentes.
- **Risque 1 :** `concept:v2_echte_daten_1217` est **absente** en prod. Allumer n'importe quelle clé d'écran V2 montre donc la **copie inventée**, prix « Testdaten » compris. C'est arrivé au hotfix5, quand vergleich et krise ont été mis AN.
- **Risque 2 :** même avec `v2_echte_daten_1217` AN, `datenWahl` **retombe sur la copie inventée** si la lecture réelle rend `null` ou lève (`schalter.js` l.19 et l.22). Le bandeau `KopieBand` le signale, mais la copie s'affiche quand même. Proposition à arbitrer, zone V2 : sous echte_daten AN, une lecture tombée devrait dire « nicht gelesen », jamais montrer la copie.

### GARDÉ PAR LE MODE DÉMO EXPLICITE (29)

Le mode démo s'active par `sessionStorage josan_demo = "1"` (avec la classe `demoact` et la barre démo) ou par le compte `__devDemo` du harnais DEV. Tout le semis est sous `if(!(demoOn||account.__devDemo)||data)return;` (App.jsx). Les repositories passent par `demoAktiv()`, soit `DEMO || harnischOhneNetz()`, ce dernier en DEV seulement.

Modules : `lib/demoData.js`, `demoSchichtenDev.js`, `demoWeltOktober.js`, `demoWeltRest.js`, `lib/demo/*.demodata.js` (14), `paletteUnterschriften.demoData.js`, `saatSitzung.js`, `antraege/demoSonstige.js`, `tagesbericht/{demo,auftragDemo,vorratDemo}.js`, `tutorial/welt.js`, `TutorialHost.jsx`, `TutorialStart.jsx`, `leitstand/uebungswelt.js`, `leitstand/simulator.js` (mode training seulement, étiqueté « Übung: mit Beispieldaten gerechnet, lässt sich nie übernehmen. »).

### DEV seulement, morts en prod (8)

`lib/demo/kommWelt.js`, `lib/demoWeltNetz.js`, `ma-design/seedPalette.js`, `maDesign2/seedPalette.{chat,plan}.js`, `maTeamB1/seedPalette.maTeamB1.js`, `maTeamB2/seedPalette.maTeamB2.js`, `maTabbarB2/demoDaten.js`. Garde : `import.meta.env.DEV`.

### Jamais affichés comme données (8)

- **Moteurs purs** (aucune donnée, « Testdaten » n'y est que la source admise d'un prix *fourni en entrée*) : `v2/personal/fragen.js`, `v2/resilienz/{kosten,modell}.js`, `v2/szenario/krise.js`, `v2/ziel/kosten.js`.
- **Outillage du master** : `demo/global.js`, `demo/neuerSpeicher.js`, `demo/werksResetSicher.js`.
  - La démo globale (`planung:globale_demo_kv` an) est une **photo du réel** dans l'espace `demo:` : aucune donnée n'y est inventée.
  - Son drapeau durable n'est pas dans read_from : son état n'a pas été lu.

## Banc permanent

`src/__tests__/quellen-factice/factice-erreichbar-1219.test.js` : 57 tests, verts en UTC et Europe/Berlin.

- ① Un module factice **nouveau**, atteignable depuis `src/main.jsx` et absent de `REGISTRE`, fait passer le banc au **rouge**. Le message nomme le module et ses importeurs.
  - Témoin mutant vérifié : un `zahlenDemo.js` importé par ProjektierungBereich fait passer le banc au rouge.
- ② Le registre ne fait que **rétrécir** : une entrée qui n'est plus atteignable ou plus factice fait passer le banc au rouge. Corriger un cas SICHTBAR veut donc dire retirer son entrée.
- ③ Chaque garde nommée est vérifiée, au motif près :
  - App.jsx, `josan_demo` et le semis ;
  - les `if (!v2…An()) return null` ;
  - le repli de `datenWahl` ;
  - `import.meta.env.DEV` ;
  - l'étiquette « Beispiel » ;
  - `planspiel.gen.js` importé **seulement** de façon paresseuse, et seulement par PlanspielTor ;
  - les copies V2 importées seulement sous `src/modules/v2/`.

**Limites déclarées :**
- La trace est statique et volontairement sur-approximée.
- Les fichiers de paie ne sont ni lus ni suivis : ce qui n'est atteignable qu'à travers eux n'est pas vu.
- L'état des clés en prod n'est pas lu par le banc (le TSV est sur le bus). Il est figé dans ce rapport.

**Incident de méthode, déclaré à COORD :** un premier grep de contenu sur les 4116 modules du bundle est passé une fois sur des fichiers de paie (`src/lib/lohn*`, `src/modules/lohn/**`). Seuls des noms ont été imprimés. Le filtre PAIE a été appliqué ensuite partout, banc compris.

## DÉCISIONS COORD (19.12)

- **V2 · `projektierung/beispiel.js` : ACCEPTÉ.** Ces exemples sont étiquetés « Beispiel · … », en lecture seule, et c'est l'utilisateur qui les choisit : rien n'est présenté comme réel. Le banc le surveille :
  - chaque exemple est reconnu par `istBeispiel`, avec un numéro `XX0-00-0000n`, et le reste quand un dossier est créé à partir de lui ;
  - le préfixe « Beispiel · » est présent aux deux lignes de l'en-tête ;
  - `istBeispiel` bloque Wochenplan, Melden et `updateWeek`, et met la saisie en lecture seule.
  Si l'une de ces conditions tombe, le banc passe au rouge.
- **V1 · `planspiel.gen.js` :** zone PLANSPIEL, où la clé `fix:planspiel_keine_fakezahlen_1219` est en cours. Ici, on relève seulement. Quand le chemin sera débranché, l'entrée SICHTBAR sortira du REGISTRE (②).
- **G1 :** réglé par hotfix7 (TERRAIN). Une fois hotfix7 PRÊT, le banc prouvera que `datenWahl` ne rend **jamais** la copie quand `echte_daten` est AN, même si la lecture réelle rend `null` ou lève. **Ajout à venir, en attente de hotfix7.**
- **G2 :** `concept:v2_ecran_modi_1218` et `concept:v2_ecran_szenarien_1218` restent absentes ou « aus » tant que leur lecture n'est pas réelle. Le banc vérifie :
  - que `V2Zwilling.jsx` n'a toujours aucune lecture réelle ;
  - qu'aucune migration et aucune source de l'app (hors tests) n'allume ces clés.
- **Déclaration paie :** notée par COORD, le filtre est en place. Clos.

## Mise à jour 19.12 — essai B (tête 636e18005b)

Le banc a été mesuré sur la prod. Sur l'essai, il était à 58/63. Il est maintenant **vert sur la prod (63/63) et sur la tête de l'essai (69/69)**, en UTC et en Europe/Berlin.

- **(1) Krise :** la garde de `V2Krise.jsx` a été renommée sur l'essai.
  - Avant : `v2KriseAn()`.
  - Après : `v2SichtbarFuerIch(V2_ECRAN_KRISE)`, même clé `concept:v2_ecran_krise_1217`, plus un filtre par profil.
  - Le banc accepte l'une ou l'autre forme, sans en affaiblir aucune.
- **(2) `planspiel.gen.js`, 2ᵉ importeur sur l'essai : `host/codeVorladen1219.js`** (VITESSE 4, `perf:planspiel_vorladen_1219`, **absente en prod**).
  - L'import est **paresseux** : `import("./planspiel.gen.js")`.
  - Il n'est planifié que si `perf:planspiel_vorladen_1219` est AN, **et** `planspielAn()`, **et** le profil est du bureau. Il précharge le **code**, rien n'est dessiné : la ville reste rendue par PlanspielTor.
  - **Pas un défaut.** Il est déclaré dans la liste fermée des importeurs, avec sa garde.
  - Un import statique, ou un importeur non déclaré, fait passer le banc au rouge (mutant vérifié).
- **(3) Deux nouveaux modules sur la copie inventée, classés SCHLUESSEL :**
  - `v2/ansicht/fristen/fristenBild.js` : sous V2Krise **et** `concept:v2_fristen_fragil_1219` (absente en prod) ;
  - `v2/ansicht/ressourcen/V2Nachweis.jsx` : sous V2Krise **et** `concept:v2_ressourcen_1219` (absente en prod).
  - Avec `echte_daten` AN, aucun des deux ne montre la copie : `echt ? null : …`, soit « nicht gelesen ». C'est vérifié au motif.
- **Règle ② précisée :** une entrée dont le fichier n'existe pas encore sur la base (entrée posée pour l'essai, lue sur la prod) est ignorée. Un fichier présent mais qui n'est plus atteignable ou plus factice fait toujours passer le banc au rouge.
- **Témoin Beispiel :** il est rendu indépendant du registre courant. Il prouve qu'un module synthétique non classé est vu.
