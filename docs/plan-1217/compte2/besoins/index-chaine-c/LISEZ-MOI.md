# index-chaine-c — patchs rebasés sur la tête 492ef8c0d9 (lot I130c C2-INDEX-BESOINS-3, compte 2, 19.12.2026)

Tête : `reprise/pose-1218-n-essai` @ **492ef8c0d9** (relevée au départ du lot). Arbre jetable (worktree détaché dans le
scratchpad), jamais poussé. Chaque banc lancé seul, `--maxWorkers=1`, en TZ=UTC et en TZ=Europe/Berlin ; grep
`failed|skipped|:: *$` vide sur les verts. Paie jamais ouverte.

## 1. Les quatre patchs « ne s'applique plus » (ls-p2, ls-p5n, reg-01, ap-05o)

| patch | sur 492ef8c0d9 | décision | preuve |
|---|---|---|---|
| **ls-p2** | conflit (`V2Ausfuehrung.jsx:16`) | **SANS OBJET** | A61 (f7ce901c0b, C1) a retiré l'import de `lib/vernetzung/ausfuehren.js` de `V2Ausfuehrung.jsx` : les gestes passent par `kern/appTor.js` (`appTorTeil("vernetzungGesten")`, déposés par `ausfuehren.js` l.126). L'effet de P2 (l'écran ne tire plus l'exécuteur) est atteint. `git show 492ef8c0d9:src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx \| grep -c 'from ".*vernetzung/ausfuehren.js"'` = 0. L'exécuteur reste chargé par `ZwillingAuftraege.jsx` (zone vernetzung) et par `geteilt` au démarrage : c'était déjà le cas (P2 était « neutre dans l'app », LISEZ-MOI langsam). |
| **ls-p5n** | conflit (`appDaten.jsx:128`, `innenMotor.jsx:10`) | **REBASÉ** : `ls-p5n-sur-492e.patch` (ZONE PLANSPIEL : texte du patch, prouvé dans l'arbre jetable) | même effet, mêmes lignes : `import("./innenAnsichten.js")` après `innenMotorBauen` (l.141) ; `innenEintrag` ajouté à l'import d'`innen.js` (qui porte déjà `INNEN_MODULE`, `innenDomaeneAn`) ; le bloc « la vue part avec son lecteur » après la ligne `was(r)` (l.143), donc APRÈS le retour « ablauf » d'ABLÄUFE 1218. **Banc neuf** `host/__tests__/innen-parallel-p5n-1219.test.jsx` : tête nue **1/2** (① rouge : `ansichtLaden` pas appelé pendant la lecture) → avec le patch **2/2**, UTC et Berlin. Avec le patch : innen-1218 13/13, innen-motor-1218 22/22, keine-paie 460/460, garde-statique 4/4, garde-aus-octet 5/5, -live 5/5, -baustellen 6/6, -design 6/6 (UTC et Berlin). 0 lookbehind. |
| **reg-01** | conflit (les 2 fiches) | **SANS OBJET** | C1 a posé les deux lignes `**Profil**` (276014a48f) : `concept-v2-parallel-1218.md` l.5, `concept-v2-vertraege-echt-1218.md` l.5. **pilot-173-174 est rouge sur 492ef8c0d9 (16/17) pour une AUTRE cause** : ① « liste exacte » — 119 fiches `concept-v2-*` contre 75 clés dans `v2/pilot/plan.js` (SCHLUESSEL). BESOIN COMPTE 1. |
| **ap-05o** | conflit (planspiel-ablauf-innen, dispo-import-alias) | **REFAIT** : `ap-05o-sur-492e.patch` (proposition, facultatif) | Les 7 constats revérifiés sur la tête. **Deux ne tiennent plus** : `planspiel:liste_1218` est lu par `host/appDaten.jsx:142` (`listeAn`, monte `liste/schicht.js`) et `planspiel:ablauf_innen_1218` par `host/innen.js:44` (`INNEN_SCHALTER.ablauf`, lu par le moteur via `innenDomaeneAn`) → vraie ligne Profil (Planspiel-Reiter, `PLANSPIEL_PROFILE`, Mitarbeiter : nichts). Les 5 autres tiennent (zwilling-verteilung : seul `katalogErsetzt`/`verteilungDarf`/`VERTEILUNG_TEXT` importés, jamais `verteilungAn` ; dispo-import-alias : `wocheErsetzenPlan.js:396`, scripts seulement ; homonyme, quartal-sprung, ma-status : aucun lecteur). Fiches sans `**Profil** : ` : 1285 → **1278**. |

## 2. audit-10-4

`reprise/c2-seul-audit-10-4-1219b` : son code (4cf7d4cb31, suite R1 R2 R3 B-A1) **est dans la tête** (merge-base). Restent
2 commits de fichiers générés : 20f47e88bd (fichenIndex.json) **ne se cherry-pick plus** (conflit), 102cf1cfe6 en dépend.
Version 1219c = régénération par LEURS scripts sur la tête : `zwilling-fichen-index.mjs` et `messung-schalter-manifest.mjs`
→ **0 diff** ; `messung-schalter-manifest.mjs --pruefen` : « aktuell », code 0. **Rien à livrer** : la tête porte déjà les
deux générés à jour. `audit-10-4` 21/21 et `audit-10-4-suite` 13/13 (UTC et Berlin) sur la tête nue. **a104-01** s'applique
sur la tête nue (`git apply --check`), sans fusion de branche.

## 3. Montages

`reprise/c2-int-montages-1219` @ 7cd71a8bd9 (#196) **est entièrement dans l'essai** : `git log 492ef8c0d9..7cd71a8bd9` = 0
commit ; fusion `274c4ce780 pose n essai : fusion 196 (7cd71a8bd9)`. Donc **rpn-01m** (et non rpn-01) est la version à
poser. Le banc maxalter-band 3/4 → 4/4 est confié à I145 : non refait ici.

## 4. rt-02

**SANS OBJET sur 492ef8c0d9** (et `rt-02-zeitband-fusion.diff` aussi) : C1 a posé l'exception `v2/quellen/widerspruchLage.js`
(575491ec67) À CÔTÉ de celle de `ansicht/zeit/V2ZeitBand.jsx` (zeitband 940368998b) sur la ligne ⑥ de
`zeit-audit13-1219.test.js` (l.100) : c'est exactement la version fusionnée prouvée par I130. zeit-audit13-1219 **10/10**
UTC et Berlin sur la tête nue.
