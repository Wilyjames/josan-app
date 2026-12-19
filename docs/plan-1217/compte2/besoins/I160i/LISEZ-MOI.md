# I160i · C2-PAIE-BANCS-C1 — 7 bancs qui lisaient ou chargeaient la paie sous wache

Compte 2, 19.12.2026. Relais de la fenêtre I160h. Ces bancs ne sont pas à nous : **patchs seulement**, pour C1.
Aucun fichier de paie n'a été ouvert. Les chaînes d'import ont été trouvées par un marcheur BFS qui teste le NOM (PAIE_NAME + `/lohn/i`)
sur le chemin résolu AVANT toute lecture ; il ne lit jamais un chemin de paie.

Base : `origin/reprise/pose-1218-n-essai` @ `7f29601cca`.
Surveillant : `scripts/paie-garde.wache.mjs` + `scripts/paie-garde.mjs` de `origin/reprise/c-paie-scripts-1219` @ `6389f71fe3`, copiés
hors dépôt (non committés). Commande :
`TZ=<UTC|Europe/Berlin> node --import $SCRATCH/wache/paie-garde.wache.mjs node_modules/.bin/vitest run <fichier> --maxWorkers=1`

## DÉCISION PAIE C1 08:00Z (voie a) — ce qu'il faut appliquer

Le chargement TRANSITIF de la paie par l'app est toléré. Reste interdit : un banc qui LIT lui-même un fichier de paie. Reclassement,
prouvé par l'espion fs ci-dessous :

| banc | lecture DIRECTE de paie ? | patch |
|---|---|---|
| audit-19-g, zeit, antwort-wirkung-1219, verstehen-1219 | **oui** (marcheur de src/ : `readFileSync` sur LohnAusgleichHinweis.jsx / lohn-01-…rouge.test.js) | **À APPLIQUER** (`*/01-paie-name-avant-stat.patch`) |
| ecrans-echt-1218, 4-prognose-ist-pglite, glossar-a30-chromium | non : la pile de la lecture refusée sous wache est dans l'app (`src/lib/roles.js:1` ← `data/backendFlag.js` ; `lib/planungsAssistent.js:19` ← `hotfixAbdeckung1214.js` ; `styles/refonte/index.js:18` ← `styles/qualitaet.js`) | **sans patch** (transitif, toléré). Les patchs `ecrans-echt-1218/01`, `prognose-ist-pglite/01`, `glossar-a30/01` restent ici, FACULTATIFS (zéro chargement de paie, prouvé plus bas sous wache) |

### Espion fs (`spion-fs.mjs.txt`, lanceur `spion-fs.sh.txt` ; à copier près de `paie-garde.mjs` 6389f71fe3, NON committé en .mjs)
`node --import spion.mjs`, `SPION_BANC=<nom du fichier>` : toute lecture (readFileSync, readFile, openSync, createReadStream,
promises.readFile) dont la PILE contient le banc LÈVE `PaieGelesen` AVANT la lecture si le chemin est de la paie (`istPaie`) ;
les processus fils lancés par le banc sont vérifiés sur leurs arguments. Une lecture de paie hors pile du banc (chargement de l'app) est
seulement comptée. Limite : rolldown lit en natif ; ses lectures ne sont pas vues (glossar : 1 lecture transitive vue, celle de vitest).

Fenêtre `date -u` : Sat Dec 19 08:42:19 UTC 2026 → Sat Dec 19 08:43:45 UTC 2026, base 7f29601cca.

| banc | état | UTC | Europe/Berlin |
|---|---|---|---|
| ecrans-echt-1218 | SANS patch | 22/22 · `[spion] 98 lectures directes du banc, 0 paie directe ; 41 lectures de paie transitives (app)` | idem |
| 4-prognose-ist-pglite | SANS patch | 7/7 · `[spion] 3288 lectures directes du banc, 0 paie directe ; 35 lectures de paie transitives (app)` | idem |
| glossar-a30-chromium | SANS patch | 4/4 · `[spion] 2 lectures directes du banc, 0 paie directe ; 1 lectures de paie transitives (app)` | idem |
| audit-19-g | avec patch | 8/8 · `[spion] 4389 lectures directes du banc, 0 paie directe ; 0 …` | idem |
| zeit | avec patch | 33/33 · `[spion] 4029 lectures directes du banc, 0 paie directe ; 0 …` | idem |
| antwort-wirkung-1219 | avec patch | 9/9 · `[spion] 4374 lectures directes du banc, 0 paie directe ; 0 …` | idem |
| verstehen-1219 | avec patch | 17/17 · `[spion] 16365 lectures directes du banc, 0 paie directe ; 0 …` | idem |

Contre-épreuve espion, SANS patch (UTC) : audit-19-g 1 rouge/7 · zeit 1 rouge/32 · antwort 1 rouge/8 → `lecture refusée
(LohnAusgleichHinweis.jsx)` ; verstehen 1 rouge/16 → `lecture refusée (lohn-01-mindestgrund-feld-andere-minuten.rouge.test.js)`.
(La ligne « 0 paie directe » de ces journaux compte les lectures FAITES : la lecture de paie a été refusée avant d'avoir lieu.)

## État avant (base 7f29601cca, sans patch, sous wache) — aucun n'était déjà corrigé

| banc | dernier commit sur le fichier | sous wache, sans patch |
|---|---|---|
| `src/modules/v2/anschluss/__tests__/ecrans-echt-1218.test.jsx` | fddf4d352f | fichier rouge, `lecture refusée (lohnKontoProfile.js)`, 0 test exécuté |
| `src/__tests__/n3-q2-1213/4-prognose-ist-pglite.test.js` | eef554c0ae | fichier rouge, `lecture refusée (lohn.js)`, 0 test exécuté |
| `src/modules/v2/ansicht/glossar/__tests__/glossar-a30-chromium.test.js` | 9855818ce0 | fichier rouge, `lecture refusée (lohn.js)`, 0 test exécuté |
| `src/modules/v2/zeit/__tests__/audit-19-g.test.js` | e7277e3c01 | 1 rouge / 7 verts, `lecture refusée (LohnAusgleichHinweis.jsx)` |
| `src/modules/v2/zeit/__tests__/zeit.test.js` | ad570cf45f | 1 rouge / 32 verts, `lecture refusée (LohnAusgleichHinweis.jsx)` |
| `src/modules/v2/personal/__tests__/antwort-wirkung-1219.test.js` | a4b2a8a97d | 1 rouge / 8 verts, `lecture refusée (LohnAusgleichHinweis.jsx)` |
| `src/modules/v2/modell/__tests__/verstehen-1219.test.js` | 12383c8145 | 1 rouge / 16 verts, `lecture refusée (lohn-01-mindestgrund-feld-andere-minuten.rouge.test.js)` |

## Les patchs (un dossier par banc, `git apply` sur 7f29601cca)

### Famille A — bancs qui PARCOURENT src/ (règle C1 07:44Z : nom testé AVANT stat ou lecture)
`antwort-wirkung/01`, `audit-19-g/01`, `zeit/01`, `verstehen/01` : import de `PAIE_NAME` depuis
`docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs` (source unique) et un `istPaie(p)` = `PAIE_NAME` sur le chemin relatif à la racine
**ou** `/(^|\/)lohn/i` (PAIE_NAME est sensible à la casse : `LohnAusgleichHinweis.jsx` ne le déclenche pas seul). Le marcheur saute
l'entrée AVANT `statSync` : un dossier de paie (`src/modules/lohn`) n'est jamais descendu, un fichier de paie jamais lu.
Aucune assertion touchée. Effet : la paie sort du périmètre de ces gardes (« non vérifiable sans la paie »), comme ailleurs.
`zeit/01` couvre aussi le 2e marcheur (§20 / ADAPTATION) : il ne lisait aucun fichier de paie aujourd'hui, mais parcourt src/.
Aucun de ces bancs n'appelle `git grep` : PAIE_AUSSCHLUSS n'a pas lieu d'y être.

### Famille B — bancs qui CHARGENT la paie (COORD 07:58Z §4 : aucun module de paie ni woche.js ne s'exécute)
- `ecrans-echt-1218/01` : trois `vi.mock` à factory (rien n'est chargé), noms relevés chez les IMPORTEURS :
  - `lib/lohnKontoProfile.js` → `{ kontoProfile, istLohnRecht }` (remède (b) ; `lib/roles.js` importe `kontoProfile`, via
    `_rechte.js → rechteKatalog.js → roles.js`). `_rechte.js` reste importé : la table des droits est toujours celle du code.
  - `zwillingRegler/verhalten/AppZwilling.jsx` → `{ PlanZwilling }` (importé par `planHost.jsx` ; AppZwilling tire `lib/woche.js` et
    36 modules de paie) et `v2/ansicht/libellen/PlanAbdeckung.jsx` → `{ PlanMitAbdeckung }` (→ `pont.gen.js` → repositories → paie).
    Bouchons `() => null` : le seul banc qui rend `PlanHost` (② « le relais du Wochenplan… ») n'affirme que le dépôt fait par
    `planHost.jsx` lui-même (`appStandMelden`) ; le rendu de ces deux hôtes n'est lu par aucune assertion. Les gardes ⑤ lisent
    toujours le TEXTE d'AppZwilling.jsx (fichier épinglé, hors paie).
  - Marcheur, coupé à AppZwilling.jsx et PlanAbdeckung.jsx : 318 modules, 1 seule paie atteinte, `lohnKontoProfile.js` (factory).
    Sans coupe : 1430 modules, 37 paies atteintes.
- `prognose-ist-pglite/01` : le banc ne prenait à `prognoseIst.js` (→ `q2/abwesenheitPrognose.js` → `lib/woche.js`) et à
  `etape6/vorausblick.js` (→ `hotfixAbdeckung1214.js` → `planungsAssistent.js` → `lib/lohn.js`) que trois aides de date pures
  (`montagVon`, `isoJahrVon`, `kwVon`, + `plusTage`). **Copie locale à l'octet**, et `beforeAll` vérifie sur le TEXTE des deux
  sources (hors paie) que chaque ligne copiée y figure telle quelle : une divergence fait tomber tout le fichier (aucun test ajouté).
- `glossar-a30/01` :
  - `vi.mock("styles/refonte/lohn.js", () => ({ REFONTE_LOHN_CSS: "" }))` — nom relevé sur `styles/refonte/index.js:18`. La page
    garde toute la feuille `css` sauf la part « Lohn » des écrans de paie (contenu non vérifiable sans la paie ; aucun écran de la
    Lage ne la lit). Mieux que « pas de feuille du tout » (I160e banc/02) : les mesures de largeur restent faites sous la vraie feuille.
  - `buendeln` local = celui de `mod-gemeinsam-1111/_chromium.js` (mêmes options, même repli jamais silencieux, même `einSkript`)
    + le greffon **`paieHorsScene`** copié du remède (c) (`I160e/banc/02` sur `origin/reprise/c2-besoins-i160h-1219` @ `b538bce972`)
    et `shimMissingExports`. rolldown lit en natif (hors wache) : c'est pourquoi la paie est remplacée au `resolveId`, PAR LE NOM,
    avant tout `load`.

## Preuves (arbre jetable `git worktree` sur 7f29601cca, les 7 patchs appliqués par `git apply`)

Fenêtre de preuve : `date -u` = Sat Dec 19 08:35:36 UTC 2026 → Sat Dec 19 08:36:36 UTC 2026.

| banc | UTC | Europe/Berlin | sans patch (Berlin) |
|---|---|---|---|
| ecrans-echt-1218 | 22/22, `[wache] 549 lectures, 0 paie` | 22/22, `[wache] 549 lectures, 0 paie` | lève `lohnKontoProfile.js` |
| 4-prognose-ist-pglite | 7/7, `[wache] 270 lectures, 0 paie` | 7/7, `[wache] 270 lectures, 0 paie` | lève `lohn.js` |
| glossar-a30-chromium | 4/4, `[wache] 338 lectures, 0 paie` | 4/4, `[wache] 338 lectures, 0 paie` | lève `lohn.js` |
| audit-19-g | 8/8, `[wache] 276 lectures, 0 paie` | 8/8, `[wache] 276 lectures, 0 paie` | lève `LohnAusgleichHinweis.jsx` |
| zeit | 33/33, `[wache] 298 lectures, 0 paie` | 33/33, `[wache] 298 lectures, 0 paie` | lève `LohnAusgleichHinweis.jsx` |
| antwort-wirkung-1219 | 9/9, `[wache] 280 lectures, 0 paie` | 9/9, `[wache] 280 lectures, 0 paie` | lève `LohnAusgleichHinweis.jsx` |
| verstehen-1219 | 17/17, `[wache] 290 lectures, 0 paie` | 17/17, `[wache] 290 lectures, 0 paie` | lève `lohn-01-…rouge.test.js` |

`grep -E 'failed|skipped'` sur les 14 journaux avec patch : 0 ligne.
Mêmes comptes qu'avant : pour les 4 bancs qui tournaient en partie, le total est inchangé (8, 33, 9, 17) ; pour les 3 qui ne
chargeaient pas, le total = les `it(` du fichier (ecrans : 17 + une boucle de 5 = 22 ; prognose : 7 ; glossar : 2 boucles × 2 = 4).
Aucun test ajouté, retiré, sauté ni affaibli.

## Hors lot, non traité
`src/modules/v2/anschluss/__tests__/ecrans-echt-1218-chromium.test.js` (même nom, banc Chromium) : non demandé, non lancé.
