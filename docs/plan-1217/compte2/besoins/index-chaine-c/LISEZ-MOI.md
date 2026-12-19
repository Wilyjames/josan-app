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

## 5. Conflits de la chaîne sur 492ef8c0d9, triés (bancs sur la tête NUE, UTC et Berlin)

| patch | conflit | décision | preuve |
|---|---|---|---|
| rt-01 | lot6-konvergenz-1218.test.js | **SANS OBJET** | lot6-konvergenz-1218 10/10 |
| dc-01 | `_paieCode.js` (banc) | **SANS OBJET** | chiffres-einsatz-1215 20/20 |
| ct-01 | Choix.jsx, choixWelt.js | **SANS OBJET** | faisable-1219 19/19, c2-maquette-choix 5/5 |
| lbg-01 | ohne-lookbehind.cjs, ficheSaeubern.js | **SANS OBJET** | lookbehind-gen-gleich-1219 5/5 |
| af-01 / ae-01 | anschluss/signale.js | **SANS OBJET** | C1 3f95ea3634 (#149 = audit-final-reste/01) a monté `signaleNachAudit12` ; avec **ae-01b seul** : audit12-1219 15/16 → **16/16** |
| af-02 | QuellenBand.jsx | **SANS OBJET** | son banc `besoin-i120-quellen-zustaendig-1219` est déjà dans la tête, 3/3 |
| fc-01 / fc-02 / fc-03 | fermeture-1219.test.jsx | **SANS OBJET** | C1 a réépinglé le banc (b7c2aaa57c) : fermeture-1219 12/12 |
| ff-01 | — | **SANS OBJET** | `git apply -R --check` passe après la fusion de `c2-int-fristen-fragil-1219b` (V2Krise déjà dans la tête) |
| n2-02b | keine-paie.test.js | **REFAIT** `n2-02b-sur-492e.patch` | après n2-02 : keine-paie 460/462 → **462/462** |
| rn-02h | vertretung-pglite (NACH), SelbstFaelle.jsx | **REFAIT** `rn02-af04-sur-492e.patch` | NACH : 506300, 506301 après 503600 (610000 de C1 conservé). SelbstFaelle passe désormais par `faelle.js#rueckFehlerText` (A44) : PT409 y est ajouté (zone selbst : texte du patch, prouvé dans l'arbre jetable) et le banc pt409 ③ lit la fonction. wortlaut-532-stammdaten-fiche 16/17 → **17/17**, pt409 4/4, dossier-r6 6/6, erinnerung-506301 11/11, vertretung 24/24, selbst-rueck-recht-a44 9/9 |
| fr-01r | perf-planspiel-vorladen-1219.md | **REFAIT** `fr-01-sur-492e.patch` | la fiche réécrite par C1 reçoit le bloc en fin ; planspiel-liste / ablauf-innen : vraie ligne Profil (ils ont un lecteur). pruefen : fiches -1219 en manque 16 → 5 |
| ap-05oc | dispo-import-alias (après fp-03) | **REFAIT** : après fr-01c, réduit à 4 fiches (alias, homonyme, quartal-sprung, ma-status) — fr-01c porte les 3 autres | — |
| lg2-01 | scripts/lib/chunk-plan.mjs | **À REBASER** (lot d'origine, C2-LANGSAM-GETEILT) | VITESSE 4 MZ (1629017257, `perf:mz_schnell_1218`) a changé le fichier ; la preuve « dist identique » est à refaire |
| kpj-01 | EntscheidungAnlegen.jsx, V2Pilot.jsx, zweiterStand.js, keine-paie(-jsx).test.js | **SANS OBJET** (COORDINATION 2) | remplacé par `reprise/c2-seul-keine-paie-jsx-492` @7077bda172 ; keine-paie 460/460 sur la tête |
| pnl-01 | `_paieCode.js` | **SANS OBJET** (COORDINATION 2) | refusé par QUELLEN (#200), qui a retenu #174 |

**g6-inverse-gardes-1204-pglite est rouge sur la tête NUE (9/10)** : ② « restées après la chaîne = BLEIBEN » (29 contre 30).
Préexistant, pas dû à rn-02c. BESOIN COMPTE 1.

## 6. Chaîne prouvée (outil `scripts/c2-besoins/chaine.mjs <worktree> 492ef8c0d9`)

Arbre 1, dans l'ordre, **0 conflit** : ls-p1, ls-p1g, **ls-p5nc**, ls-p4n, ls-p7, gc-01, n2-02 (3way), **n2-02bc**, rpp-03 (3way),
fp-00, fp-01, fp-02 (`--exclude` des 5 fiches conformes), fp-03, ap-01, ap-03, rt2-01, rn-01, **rn-02c**, sm-01, sm-02, ap-05s,
**fr-01c**, fr-03 (3way), **ap-05oc**, af-03, a104-01.
Arbre 2, au-dessus : montages (déjà dans la tête) → rpn-01m ; zyklus-traeger (déjà) → ae-01b ; a54-appelants (déjà) → a54-01,
a54-02 ; a06-6 (déjà) → a54-03 ; **c2-seul-appelants-a-1219b fusionnée** → aa-01 ; **c2-int-fristen-fragil-1219b fusionnée**
(fichenIndex.json refait par son script ; vertretung-pglite côté chaîne : la branche n'y ajoute que 610000, déjà dans la tête
par 3ecfe388fe) → ff-01 déjà posé. Fin : `zwilling-fichen-index.mjs` et `messung-schalter-manifest.mjs` relancés.

**ABANDONNÉS** (décision I151b, COORDINATION 2) : sqln-01 … sqln-07 et sql-06 (5062xx / 506205) — leur inverse retirerait la garde
570000. Hors chaîne.

## 7. Chaîne FINALE (après les décisions de la coordination 2 et les sorties I151 / I151b)

Arbre 1 (0 conflit) : ls-p1, ls-p1g, ls-p5nc, ls-p4n, ls-p7, gc-01, n2-02 (3way), n2-02bc, rpp-03 (3way), fp-00, fp-01, fp-02
(`--exclude` 5 fiches), fp-03, ap-01, ap-03, rt2-01, rn-01, rn-02c, sm-01, sm-02, ap-05s, **i151-01** (I151, 14 fiches -1219,
a53 compris : remplace fr-03), **fr-01c** (`--exclude` de ses 10 fiches -1219), ap-05oc, af-03, a104-01, **fr-04**.
Arbre 2 : montages → rpn-01m ; zyklus → ae-01b ; a54-appelants → a54-01, a54-02 ; a06-6 → a54-03 ; appelants-a (fusionnée)
→ aa-01 ; fristen-fragil-1219b (fusionnée ; fichenIndex refait par son script, vertretung côté chaîne) → ff-01 (déjà posé)
→ **ff-rt2** (neuf : `fristenHost.jsx` importe `../appFaul.js`, que rt2-01 sort de kern — sans lui fristen-8-3-8-4 ne charge plus).

Bancs sur la chaîne finale (UTC et Berlin, chacun seul) : keine-paie 462/462, vertretung-pglite 24/24, wortlaut-532-stammdaten-fiche
17/17, pt409 4/4, audit12-1219 16/16, zeit-audit13 10/10, innen-parallel-p5n 2/2, garde-statique 4/4, maxalter-band 4/4,
fristen-8-3-8-4 11/11, kreuz-8-1 7/7, audit-10-4 21/21, **c2-fichen/pruefen 7/7** (avec fr-04 ; 6/7 sans).
Build factice (toutes les `VITE_SUPABASE_*` = https://faux.supabase.co, TZ=Europe/Berlin) : code 0, **199 fichiers** dans dist,
seul hôte supabase : faux.supabase.co.

Hors chaîne : **i151b-01** = doublon de la partie NACH de rn-02c (l'un OU l'autre) ; i151b-02/03/04 ABANDONNÉS (contre-épreuve) ;
lg2-01 À REBASER (lot d'origine). **Rouges PRÉEXISTANTS de la tête nue (BESOIN COMPTE 1)** : g6-inverse-gardes 9/10 (BLEIBEN 29
contre 30) ; kern.test 19/20 (« bleibt im Kern » : appTor.js, aussi sur la chaîne) ; pilot-173-174 16/17 (119 fiches concept-v2
contre 75 clés du plan) ; keine-paie-jsx-1219 rouge 3 (repris par `c2-seul-keine-paie-jsx-492`, COORDINATION 2).

## 8. Hors index à la fin du lot (sortis pendant la dernière régénération ; à recenser par la fenêtre suivante)

- `besoins/I150/1/01a-kern-porte-vers-src-app-tor.patch` @reprise/c2-besoins-rouges-tete-4-1219 fb0bca13fe
- `besoins/I150/1/01b-montages-chemins-app-tor-apres-3.patch` @reprise/c2-besoins-rouges-tete-4-1219 fb0bca13fe
- `besoins/I150/1/02-forme-b-exemption-nommee.patch` @reprise/c2-besoins-rouges-tete-4-1219 fb0bca13fe
- `besoins/I150/3/01-montages-liste-nommee.patch` @reprise/c2-besoins-rouges-tete-4-1219 fb0bca13fe
- `besoins/I150/4/01-ergebnis-hors-bancs.patch` @reprise/c2-besoins-rouges-tete-4-1219 fb0bca13fe
- `besoins/I150/5/01-tafel-8ee063b7cc.patch` @reprise/c2-besoins-rouges-tete-4-1219 fb0bca13fe
- `besoins/I151c/01-sicht-ma-delta-chefin-recht.patch` @reprise/c2-seul-assistent-ma-1219 c581f67611
- `besoins/I145c/00-signalplan-un-git-log.patch` @reprise/plan-1217 465c07e7ba
- `besoins/I145c/01-signalplan-apres-ziel-haus.patch` @reprise/plan-1217 465c07e7ba
