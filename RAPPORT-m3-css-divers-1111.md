# RAPPORT — m3/css-divers-1111 (poste M3.css-divers, wagon W4-divers)

Branche créée depuis `origin/coord/train-ecrans-5` @f2390e145f (11.11). Balayage : `origin/m3/css-balayage-1111` (défauts `wagon = W4-divers`).
Mesure : sonde `scripts/m3-css/sonde.mjs` (admin + dispo, clair + sombre, 320/768/1440, 11 écrans) avant/après, photos `foto.mjs`, banc navigateur.

## 1. Corrigé dans les feuilles de module (sous-wagon 1, G2)

| Défaut (balayage) | Correctif | Avant | Après |
|---|---|---|---|
| dispoteam.leiste `.dt-ueber` « Team online » (wa, durchfuehrung, … à 320) | `dispoteam/components/dispoTeamLeiste.css` (le sur-titre va à la ligne) | +24 px | 0 px |
| verlauf `.vlf-wandel em` « → » | `verlauf/components/verlaufLesbar.css` (`--akzent-tx`) | 2,36:1 clair | 6,70 clair / 8,63 sombre |
| verlauf `.vlf-zeit.w150` à 320 | idem (retour à la ligne ≤ 400 px) | +3 px | 0 px |
| ln `.ln-card-tag` (sombre) | `ln/components/lnLesbar.css` (`--tx-muted`) | 2,99:1 | 6,86:1 |
| ln `.ln-bereich-zahl` du bereich actif (sombre, ≤ 412) | idem (encre de nuit sur or) | 1,53:1 | 5,90:1 |
| ln `.kpi .kv` « 0/19 » (clair, seuil 3) | `src/components/KpiKachel.jsx` : C.prim → C.primDeep pour le chiffre et l'icône, comme la Kpi de App.jsx:920 | 2,36:1 | 5,05 clair / 6,89 sombre |
| durchfuehrung `.pk-leer` | `durchfuehrung/components/praesenzLesbar.css` (`--tx-muted`) | 2,64 clair / 3,86 sombre | 5,78 clair / 6,86 sombre |
| bestaetigungen/medizinisch `.empty-ic` (seuil 3) | `verwaltung/components/leerLesbar.css` (voile .45 → .85) | 1,94 clair / 2,90 sombre | 4,15 clair / 4,98 sombre |
| diagnose `.dg-mini-l` (768–1440) | `diagnose/components/diagnoseLesbar.css` (colonnes ≥ 176 px dès 600 px, césure) | +5…+25 px | 0 px |

Correction des messages de commit : 20aa980a6a (durchfuehrung) et 4dfbbc362b (verwaltung) ont clair/sombre inversés, 2f201720c5 (KpiKachel) dit 6,89 : c'est 6,89 sombre et 5,05 clair. Les chiffres justes sont ceux du tableau.

Chaque feuille est importée par un composant du module qui n'est pris par aucun poste vivant (DispoTeamLeiste, VerlaufView, LnBereiche, PraesenzKontrolle, BestaetigungenTab, SystemLupe). DiagnoseView.jsx est pris par M1.ba-08 : la feuille de la diagnose passe donc par SystemLupe.jsx, importé de façon statique par DiagnoseView. Aucun `:has()`, aucune classe neuve.
Sonde après : ces 9 signatures tombent à 0, et la sonde ne voit **aucun défaut neuf** sur les 11 écrans.

## 2. FAUTE css-divers (fichiers du compte A)
Patch : `m3-css-divers/FAUTE-css-divers.patch` (remplacements seuls, `git apply --check` OK sur f2390e145f ; wc -l inchangé).
Banc : `src/__tests__/css-divers-1111/faute-css-divers-browser.test.js.rouge`. Il est ROUGE 6/6 sur la prod et VERT 6/6 avec le patch posé (mesuré en local, puis fichiers de A remis).

| # | Fichier:ligne | Texte exact → correction | Avant → après |
|---|---|---|---|
| F1 | src/styles.js:4877 | `.wax-tagst.st-offen{opacity:.65}` → `{opacity:1}` | wa « offen » 2,76 clair / 3,70 sombre → 5,85 / 8,37 |
| F1 | src/styles/refonte/kommunikation.js:176 | `…st-offen{background:var(--st-warn-fl);color:var(--st-warn)}` → `color:var(--akzent-tx)` | (avec F1) |
| F2 | src/styles.js:5324 | `[data-theme=dark] .tbl td.rot{color:#E39A96}` → `[data-theme=dark] .tbl td.rot,[data-theme=dark] .wchip .edp-del{color:#E39A96}` | finanzen × sombre 1,86 → 6,89 |
| F3 | src/styles.js:6086 | `.kpi-row>.kv{min-width:0}` → idem + `@media(min-width:541px) and (max-width:820px){:where(.kpi-row)>.kv{white-space:normal;overflow-wrap:break-word;font-size:clamp(15px,4.6vw,22px);line-height:1.12}}` (même règle que le ≤ 540 de :3596) | finanzen « 9.700,00 € » +8 → 0 ; verlauf « unbekannt » +3 → 0 |
| F4 | src/styles.js:4883 | `var(--slate)` → `var(--tx-muted)` (.fuss-fremd) | var non définie → définie |
| F4 | src/styles.js:13619 | `var(--t-basis)` → `var(--t-text)` (.ze-abr-vor b) | idem |
| F4 | src/styles.js:18249, 18280, 18295 | `var(--line-soft)` → `var(--linie-weich)` (.vb-kopf:hover, .vb-zeile, .vb-geh:hover) | idem (la sonde n'en nommait qu'une) |
| F4 | src/styles/maPremium.js:126 | `var(--st-err)` → `var(--st-gefahr)` (.cak-ic.ton-kraftstoff) | idem |

Lot :has de M3 : aucun de ces fichiers n'est dans le lot (`styles.js:4877/5324/6086/4883/13619/18249…` ≠ :17297/:17308 ; kommunikation.js et maPremium.js hors lot ; maPremium.js est dans la liste « NE LES DEMANDE PAS toi-même » : c'est le chef qui passe la demande).

## 3. Constats (non corrigés)
- **postfach `td.r > span` ✓ / — (sombre 2,34:1)** : couleur en ligne `C.green`/`C.amber` dans `src/modules/dateien/components/BaustellenPostfach.jsx:1318-1319`. Le fichier est pris (M1.ba-06-postfach-ln, M1.ba-06-verwaltung, M2.train33-candidat-2, a/lot-g-p002-5-verdict) : je n'y écris pas. Correction proposée : `color: lesbar(t.ln ? C.green : C.red)` / `lesbar(t.re ? C.green : C.amber)` (src/lib/farbeLesbar.js).
- **ueberwachung `.kf-item-d` (2,64 clair)** : rendu dans `[data-anker="kraftstoff-abweichungen"]` (KraftstoffAbweichungen.jsx). C'est le module kraftstoff : **EXCLU** (M1.zero-responsive). La règle elle-même est dans styles.js:2804 (`.kf-item-d{…color:${C.slate2}}`), partagée par 10 composants.
- **Faux positif** : aucun. Toutes les signatures G2 ont été vues à l'œil ou mesurées.
- Vu en passant (hors wagon) : verlauf 320, la puce « Automatische Prüfung · System » déborde de sa carte (photo).

## 4. Bancs
- `src/__tests__/css-divers-1111/css-divers-browser.test.js` : 12 cas (Chromium + vite, ?dev=dispo&welt=komm, aucune requête hors 127.0.0.1). ROUGE 10/12 sur la prod (le verlauf sombre est déjà bon et le KpiKachel sombre aussi : ils restent comme gardes), VERT 12/12.
- `…/faute-css-divers-browser.test.js.rouge` : 6 cas, rouge 6/6 sur la prod, vert 6/6 patch posé.
- Contrôles : voir §5.

## 5. Contrôles
(voir RENDU : build, eslint, gate-sweep, kontrollen, diagnose, wortlaut/design/v10, hotfix-*, suites des modules)

## POINT D'ARRÊT
Sous-wagon 1 (G2) livré : 8 commits, tête poussée. La suite, c'est le sous-wagon 2 (G3 : ef-info, ln wchip, st-nav lohnmonat, kat-marke smart). J'attends le verdict du chef sur le RENDU 1.
