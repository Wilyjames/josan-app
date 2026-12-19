# I164 — C2-CONSTATS-REPLI : les constats d'I149e tranchés (19.12.2026)

Branche `reprise/c2-seul-constats-repli-1219-b`, sur la tête d'essai `reprise/pose-1218-n-essai` @ a2b2f83018 (I149e et I159
y sont déjà ; première livraison sur 9cceb27ef3 : `reprise/c2-seul-constats-repli-1219` @ 9469863761, remplacée par celle-ci). Règle C1 : echte_daten AN → sans source « nicht gelesen » / « nicht
gemessen », jamais un faux « réel », jamais un zéro ni une affirmation favorable inventés.
Règle de tri : auteur du code (git blame) COMPTE2 hors zone interdite → correctif c2 ; sinon (Claude/REPRISE = compte 1, ou
zone interdite) → patch ici. Aucun fichier de paie ouvert ; aucun fichier épinglé touché ; aucune migration.

## Verdicts

| Point | Ligne (blame) | Verdict | Où |
|---|---|---|---|
| §5.5 (b) faux « Real festgestellt » + « kein Einsatz » | `ansicht/terrain/V2TerrainLeitung.jsx:51` (COMPTE2 a5ebd876d5) / `:87` (REPRISE dae89c97e9) | **CORRIGÉ c2** | clé `fix:v2_constats_repli_1219` |
| §7.7 (h) « 0 Std. von 19 Std. möglich » | `szenario/neueBaustelle.js:87` (Claude 307762086e) | **BESOIN C1** | `01-neueBaustelle.patch` |
| §7.7 (h) « … möglich, unter Bedingung » sans source | `szenario/aenderung.js:67` (COMPTE2 2a8daad3a8) | **CORRIGÉ c2** à la porte `szenario/equipe.js` (`aenderungBeziffern`, COMPTE2) ; moteur inchangé | clé `fix:v2_constats_repli_1219` |
| §7.7 (h) « alle Posten sind gemeinsam besetzbar » sur 0 poste | `personal/teamNachweis.js:150` (COMPTE2 2a8daad3a8) | **CORRIGÉ c2** à la porte `personal/equipe.js` (`teamPruefen`, COMPTE2) ; moteur inchangé | clé `fix:v2_constats_repli_1219` |
| « 0 Std. von 0 Std. bereit » | `personal/motor.js:499` (Claude 5ba56ad8a9) | **BESOIN C1** | `02-motor-summe.patch` |
| (a) « kein Zusammenhang » si relations non lues | `modell/entscheidung.js:133` (REPRISE f29976eb86), appelé par `modell/verstehen.js:61` (COMPTE2 14185a0fbb) | **BESOIN (patch)** : la garde `modell/__tests__/verstehen-1219` exige verstehen PUR (rien hors de v2, donc aucune clé) et qu'aucun fichier de src ne l'importe : aucun écran ne le montre aujourd'hui. Option pure `nichtGelesenSagen` (absente = hier) | `05-verstehen.patch` |
| (d) maillons 1-5 et 7 « nicht gemessen » | `ansicht/lage/modell.js:89` (REPRISE 80e7c451c1) | **RÉSERVE JUSTE** | — |
| (g) « Antwort offen » si Verfügbarkeit non lue | `personal/lesen/personenLesen.js:75` (Claude 823a7b9398) : **RÉSERVE JUSTE** ; texte `personal/antwortWirkung.js:88` (COMPTE2 a4b2a8a97d) : **CORRIGÉ c2** à la porte `personal/antwortTor.js` (COMPTE2) ; moteur inchangé | clé `fix:v2_constats_repli_1219` |
| (e) §6.5 « zu prüfen: keine Frist bekannt » | `zeit/zahlen.js:152` (Claude 8865ff3eb3) | **RÉSERVE JUSTE** | — |
| `geschuetzt` non recopié | `anschluss/lesen.js:126` (REPRISE 918983f5fe, zone interdite v2/anschluss) | **BESOIN C1** | `03-lesen-geschuetzt-funktionen.patch` |
| qualifications lues pour les seules fonctions du plan | `personal/lesen/quellen.js:32` (Claude 5ba56ad8a9) | **BESOIN C1** | `03-lesen-geschuetzt-funktionen.patch` |
| (f) écran choix | `ansicht/choix/choixWelt.js:31`/`:72` | **déjà fait** par I159 (`Choix.jsx`, `fix:v2_sans_kopie_1219`, f2827ad686) : même défaut (l'Übung fictive montée sous le Vergleich réel) — rien refait ici | — |
| `datenWahl` | `anschluss/schalter.js:16-19` | traité par I160b — rien fait ici | — |

### Réserves justes — preuves
- **(d) `lage/modell.js:89`** : sans chaîne lue, chaque maillon 1-5 et 7 dit « nicht gemessen », `gemessen: false`, aucune
  valeur en Std. ni zéro (`wert: gem ? … : "nicht gemessen"`). La règle C1 admet « nicht gemessen » ; un maillon est une
  mesure, et « nicht gemessen » est exact aussi quand la chaîne existe mais ce maillon n'a pas été mesuré. Le maillon 6 dit
  « nicht gelesen » parce qu'il n'est JAMAIS lu (paie, « kein Lohn im Zwilling »). Rien de favorable, rien d'inventé.
- **(g) `personenLesen.js:75`** : quand la Verfügbarkeit n'est pas lue, la personne est mise « unsicher » : jamais comptée
  sûre (le banc I149e le prouve : 0 Std. prêtes, aucune Zusage ne rend « bereit »). C'est la lecture prudente que demande
  la règle ; seul le TEXTE affiché (« Antwort offen ») était faux — corrigé dans antwortWirkung.js (c2).
- **(e) `zahlen.js:152`** : sans échéance, « zu prüfen: keine Frist bekannt », ton neutre, jamais rouge ni vert
  (`fristStand`). Ce n'est ni un zéro ni une affirmation favorable : la phrase dit exactement que l'échéance n'est pas
  connue, et demande une vérification. Le banc I149e (§6.5, scène « source manquante ») le prouve.

## Patchs C1 (clé proposée `fix:v2_repli_c1_1219`, AUS)
À appliquer dans l'ordre sur 9cceb27ef3 (`git apply --check` vert pour chacun) :
- `00-cle-c1.patch` — `src/modules/v2/repli/c1Schalter.js` (`repliC1An` = la clé ET echte_daten) + fiche `docs/schalter/fix-v2-repli-c1-1219.md`.
  La clé n'est lue QUE par `anschluss/lesen.js` : les moteurs restent purs (gardes `ziel/reinheit`, `verstehen-1219`),
  le lecteur leur passe `repli: true` dans `eingabe` et `welt.personal`. Aucune ligne déplacée avant `neueBaustelle.js:23`
  (garde `szenario/voreinstellung-1219`).
- `01-neueBaustelle.patch` — `welt.personal.repli` et source non lue → « <Tag>: nicht gemessen – Daten nicht gelesen: … (verlangt 19 Std.). ».
- `02-motor-summe.patch` — paramètre `repli` ; `summe.text` sans source → « Daten nicht gelesen: … – Posten: nicht gelesen » (ou « bereit: nicht gemessen (von N Std.) »).
- `03-lesen-geschuetzt-funktionen.patch` — seul lecteur de la clé : pose `repli: true` ; `welt.engagements` garde `geschuetzt` ; option `zusatzFunktionen` (anschlussLesen →
  personalEingabeAusApp) : les qualifications d'un chantier nouveau hors plan sont lues. L'écran 7.7 doit passer les
  fonctions de la Vorlage (aucun écran ne le fait encore : à brancher par C1).
- `04-banc-preuve.patch` — `src/__tests__/i164-c1-beweis/c1-beweis.test.js` : 13/13 UTC, 13/13 Berlin (arbre jetable) ;
  ① réel (AUS = AN), ② source manquante (« nicht gelesen », plus de zéro), ③ Kopie (inchangée), AUS à l'octet ; verstehen.
- `05-verstehen.patch` — option pure `nichtGelesenSagen` (réserve a) ; l'écran qui branchera verstehen passe `repliAn()`.

## Correctif c2 (sur la branche)
Clé `fix:v2_constats_repli_1219` (fiche `docs/schalter/fix-v2-constats-repli-1219.md`), lue par `src/modules/v2/repli/schalter.js`,
appelé par l'écran terrain et les trois portes (`szenario/equipe.js`, `personal/equipe.js`, `personal/antwortTor.js`) ;
les relectures sont pures (`repli/texte.js`) et les moteurs `aenderung.js`, `teamNachweis.js`, `antwortWirkung.js` ne changent pas.
Banc `src/__tests__/c2-constats-repli-1219/constats-repli-1219.test.jsx` : 17/17 UTC, 17/17 Berlin (terrain, aenderung,
teamNachweis, antwort : ① réel = sortie de la clé AUS, ② source manquante, ③ Kopie forcée ; clé AUS à l'octet ; deux clés nécessaires).
Contre-épreuve : les 4 fichiers d'app (écran terrain + 3 portes) remis à 9cceb27ef3, bancs gardés → 6 rouges (toutes les
scènes ②) et le « CONSTAT I159 » corrigé rouge ; remis → vert, fichiers identiques à l'octet (sha1).
Le test « CONSTAT I159 » d'I149e (`echt-i149e-vergleich-1219.test.jsx`) passe au vert sous la clé AN, et sa contre-épreuve
(clé AUS → le constat d'origine) est ajoutée : 13/13 UTC, 13/13 Berlin.

## Gardes (chaque fichier seul, --maxWorkers=1, TZ=UTC et TZ=Europe/Berlin)
- Branche : 112 fichiers (tout banc qui importe un fichier touché + 71 bancs de pureté + aus-octet-global, garde-hôtes,
  octet-de-commande, cycles) : tous verts sauf 4, **rouges à l'identique sur la tête d'essai propre 9cceb27ef3** :
  `v2/__tests__/c2-cles-2bis-1219` et `v2/ansicht/__tests__/c2-recette-an-1219-chromium` (fiche `ma-sicht-nur-ich-1219.md`
  d'I156, préfixe « ma- » inconnu des deux bancs), `v2/anschluss/__tests__/anschluss-lesen-1217` (`vertretungSicht1219.js`,
  `kern/appTor.js` « nennt supabase »), `v2/autonomie/__tests__/zulaessigkeit` (`__tests__/a23-1219/selbst-zahlen-gezaehlt.test.js`
  importe le lot).
- Arbre jetable (patchs C1 appliqués) : 105 fichiers, mêmes rouges préexistants seulement ; `vt2609/welt/_orakel-ableiten`
  est « skipped » par construction (`describe.skipIf(MODUS…)`, générateur hors banc), à l'identique sur la tête.
- Build factice (toutes les VITE_SUPABASE_* = https://faux.supabase.co) : 169 assets, seul hôte supabase : faux.supabase.co.

## Relivraison sur a2b2f83018 (règle C1 06:35Z)
- `git diff a2b2f83018 HEAD` fichier par fichier : seuls les fichiers du lot ; 0 ligne « lohn » retirée.
- `v2/__tests__/c2-cles-2bis-1219.test.js` : version de la tête gardée (borne --since, garde /^lohn/), + la clé
  `fix:v2_constats_repli_1219` seule (65 → 66) ; `fichenIndex.json` régénéré par `scripts/zwilling-fichen-index.mjs` (+ la clé seule).
  Reste rouge comme sur la tête propre : la fiche `fix-assistent-ma-abwesend-1219.md` (I150e) n'est pas dans la liste.
- 61 fichiers × UTC/Berlin (bancs du lot, aus-octet-global, recettes Chromium 24/24 et 6/6) : tous verts sauf ce rouge préexistant.
- 71 bancs de pureté × UTC/Berlin : verts sauf 3, rouges à l'identique sur la tête propre a2b2f83018 : `arbeit/schalter-reinheit`
  (`c2-regles-ecran-app-1219` importe v2/arbeit), `gedaechtnis/reinheit` (`c2-echt-r-serie-1219` importe le lot),
  `architektur-16-1-2` (arête « propagation », sortie identique à celle de la tête ; `repli` n'y apparaît pas).
- Build factice : 170 assets, seul hôte faux.supabase.co. Patchs C1 : s'appliquent sur a2b2f83018, preuve 13/13 UTC, 13/13 Berlin.

## Hors lot, vu en passant (non corrigé)
- `szenario/aenderung.js` `annahmenAB` : son texte « A: N Std. bereit, … » est chiffré sans regarder les sources ; sans source,
  il peut dire « 0 Std. bereit » (règle 1 du moteur). Même famille que (h) ; non joué ici, à vérifier dans un lot suivant.
