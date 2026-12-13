# Rouge — tranche 0 sur 8 (branche z1/rouge-t0-1213)

Base : `z1/zwilling-fusion-1213` @ f8a23b79e8. Liste : `/tmp/sh_00` (1430 fichiers de test, tirés de 60650ad04d,
sans les bancs « browser »). Bancs EXÉCUTÉS par paquets de 50, en `TZ=UTC` puis en `TZ=Europe/Berlin`.

## Rouges trouvés

| Fichier | Test | Cause |
|---|---|---|
| `src/__tests__/design.schrift-einheitlich.test.js` | « aucun écran ne pose une taille hors de l'échelle » (75 écarts) | Les écrans récents du Zwilling (`zwillingRegler/etape5`, `raccord7`, `components`) et trois écrans `projekte` écrivaient des tailles de texte en pixels bruts (`font-size:12.5px`, `14px`, `18px`, `20px`…) au lieu des paliers de l'échelle commune `var(--fs-*)`. Le code était faux, pas le banc. |

Aucun autre rouge dans les 1430 fichiers, ni en UTC ni en Berlin. Aucun rouge de délai dépassé.

## Correction

Commit **0b6a59a8ed** — chaque `font-size:Npx` remplacé par le palier de l'échelle (même règle que le banc
« le texte courant n'a pas bougé de plus d'un demi-pixel ») : 10→`--fs-xxs`, 11/11.5→`--fs-xs`, 12/12.5→`--fs-sm`,
13/13.5/14→`--fs-md`, 15→`--fs-lg`, 17/18→`--fs-xl`, 19/20→`--fs-2xl`, 22→`--fs-3xl`. Rien d'autre ne change
(74 lignes modifiées, 0 ajoutée, 0 retirée) :

- `src/modules/projekte/components/LnStandKarte.jsx` : 25, 31, 33, 38, 46, 55
- `src/modules/projekte/components/SollLvMatrix.jsx` : 60, 94
- `src/modules/projekte/lnVersand/LnVersandVorschauVoll.jsx` : 43
- `src/modules/zwillingRegler/components/StundenKette.jsx` : 40, 45, 73
- `src/modules/zwillingRegler/components/VerteilungRegler.jsx` : 59
- `src/modules/zwillingRegler/etape5/ImpaktVorschau.jsx` : 28, 34, 36, 39, 41, 45, 47, 53
- `src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx` : 35, 38, 41, 46, 55, 58, 63, 66, 69
- `src/modules/zwillingRegler/etape5/ZwillingStimme.jsx` : 17, 22
- `src/modules/zwillingRegler/raccord7/MaZwilling.jsx` : 28, 30, 33, 36, 47, 49, 51, 56
- `src/modules/zwillingRegler/raccord7/StimmeGesamt.jsx` : 17, 22, 25
- `src/modules/zwillingRegler/raccord7/ZwillingAccueil.jsx` : 32, 39, 45, 49

Bancs qui citent ces fichiers (grep), repassés avec le banc du design dans les deux fuseaux : 12 fichiers,
765 tests verts en UTC et en Berlin (`audit-schirm-rendu`, `lot5-aus-prod`, `n301-…`, `entete-alle-1058-c`,
`ln-stand-massgeblich-1211`, `soll-lv-gruppen-1212`, `impakt-1213`, `katalog-verteilung-1213-schirm`,
`modul-band-1213`, `raccord7-1213`, `stundenkette-1213-schirm`).

Non touché : paie (lohn), App.jsx, AssistentFrage.jsx, styles.js, roles.js, AuthGate.jsx, CSS commune, KATALOG,
migrations, clés interdites.

## Ce qui reste rouge

Rien. 11 tests sont « sautés » d'origine, par condition d'environnement (pas par moi, pas des rouges) :
- `audit2-serveur/sql3-gruppe-anlegen-einmal-pglite.test.js` (1) : branche « fonction absente » ;
- `datenschutz/noms-3ef-privat-hors-depot.test.js`, `noms-3g-generes-hors-depot.test.js` (2) : seulement sur la machine qui porte `privat/` ;
- `fp-audit-1208/motif-buehne.test.js` (8) : captures d'écran, hors de ce banc.

## Compteurs finaux (liste entière, après correction)

| Fuseau | Fichiers | Verts | Rouges | Sautés | Total |
|---|---|---|---|---|---|
| UTC | 1430 | 12554 | 0 | 11 | 12565 |
| Europe/Berlin | 1430 | 12554 | 0 | 11 | 12565 |

(Premier passage UTC, avant correction : 12553 verts, 1 rouge, 11 sautés.)
