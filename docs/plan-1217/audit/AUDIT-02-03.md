# AUDIT PROFOND · concept §02 (ce que montrent les écrans) et §03 (le socle existant et ses limites)

Fenêtre C2-AUDIT-02-03 (lot F19, COORDINATION 2), 19.12.2026. Branche `reprise/c2-audit-02-03-1219`, partie de `origin/reprise/pose-1217-l` @ 6a43136fc0.
Concept : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md`, lignes 127–236.
Branches lues : `pose-1217-l` (base) ; `reprise/c2-modell-1219` (3.2), `reprise/c2-niveau4-1219` (2.1 Autonomie), `reprise/c2-vergleich-1219`, `reprise/c2-solveur-1219`, `reprise/c2-audit-00-01-1219` (format), `reprise/v2-recette-l-1218`.
Registre (`docs/v2-1216/REGISTRE-LIVRAISON.md:61-69`) : 2.1–2.5, 3.1, 3.4 **getestet** ; 3.2, 3.3 **codiert**. Rien de getestet n'est modifié ; aucun banc existant relancé (§0bis).

Verdicts : **OK** (présent) · **OUBLI** (rien n'existe) · **ERREUR** (le code fait autre chose) · **MANQUE** (partiel) · **LANGUE** (texte non allemand à l'écran).
Chemins relatifs à `src/modules/v2/` sauf mention.

## §02 · Ce que montrent les écrans

| # | Exigence (ligne du concept) | Preuve (fichier:ligne) | Verdict |
|---|---|---|---|
| 2.0 | Chaque vue a ses propres dates de référence (l. 129) | `l0/messung.js:98` `fenster`, `:104` `gleicheBasis` (R52 vert) | OK |
| 2.1a | Lage : 280,5 / 211,5 Std., les 69 Std. à expliquer, qualité des mesures (l. 135) | `zeit/lage.js:43-57` `bestaetigungsLuecke` ; `ansicht/lage/V2LageVoll.jsx:72-84` ; `src/lib/hotfixPruefenStattVerlust1215.js:8-12` (« zu prüfen », jamais « Verlust ») | OK |
| 2.1b | Digitaler Zwilling : 43/176, 24 %, 133 offen, combien déjà échues (l. 136) | `ansicht/libellen/modell.js:37-43` `berichteLibell` (« schon fällig », R53) | OK |
| 2.1c | Entscheidungen & Abläufe : regrouper les étapes par dossier, compter processus, étapes, décisions séparément (l. 137) | rien (ni `zwillingRegler/ablaeufeNeu`, ni v2) | **OUBLI → corrigé (moteur)** : `bildschirme/bildschirme.js` `ablaeufeNachDossier` ; écran : BESOIN COMPTE 1 |
| 2.1d | Mein digitaler Zwilling : « mes obligations échues », « blocages partagés qui demandent mon aide », « autres cas visibles » (l. 138) | `ansicht/mz/modell.js:205-224` (propres + `imBlick` : deux catégories) ; `ansicht/libellen/modell.js:72-77` `mzLibell` (deux comptes) | **MANQUE → corrigé (moteur)** : `bildschirme/bildschirme.js` `dreiListen` ; écran `ansicht/mz/**` = zone V2-MZ : BESOIN COMPTE 1 |
| 2.1e | Ziele : passage entre maillons, écart à la cible, perte constatée séparés ; « Aligner avec Lage » (l. 139) | `l0/messung.js:104-114` `gleicheBasis`, `abweichungen` (R52, R55 : écarts jamais additionnés) ; `src/lib/hotfixPruefenStattVerlust1215.js:12-15` | OK |
| 2.1f | Autonomie : configuration ≠ gestes déclenchés ≠ résultats vérifiés (l. 140) | `ansicht/libellen/modell.js:65-68` (« Einstellung, nicht Ergebnis ») ; `autonomie/katalog.js:24` (R56) ; `reprise/c2-niveau4-1219:autonomie/niveau4.js`, `ausfuehrung/nachweis.js:72,105` | OK |
| 2.1g | Carburant : « Sept montants à renseigner », sous-total documenté (l. 141) | `ansicht/libellen/modell.js:49-56` `kraftstoffLibell` ; `l0/messung.js:51` (R54) | OK |
| 2.2a | 211,5 ÷ 280,5 = 75,4 %, reliquat 69 Std. (l. 145) | `zeit/lage.js:47-52` ; R51 (`recette/katalog.js:100`) | OK |
| 2.2b | Différence de 6,5 Std. entre relevés : explication par vacation et version (l. 145) | `modell/entscheidung.js:166-172` `restErklaeren` (motifs par Schicht, reste « nicht erklärt ») | OK |
| 2.2c | Source = planning, annulations comprises ; deux maillons égaux ≠ commande indépendante couverte (l. 147) | `ansicht/lage/modell.js:122` `bedarfsDeckung({ quelleUnabhaengig: false })` → « Basis Plan » | OK |
| 2.2d | Bannière + « Voir les vacations · Filtrer les échéances dépassées · Retrouver les annulations » (l. 149-151) | `ansicht/lage/V2LageVoll.jsx:76-78` (« Offene Schichten », « Überfällige ») ; annulations : renvoi vers l'écran V1 « Schichten prüfen » (`:84`) | **MANQUE (écran)** — BESOIN COMPTE 1 |
| 2.2e | Chaque vacation selon son dernier état ; annulée sort du besoin net à sa date d'effet, reste visible en réconciliation (l. 153) | moteur `zeit/lage.js:44,53` (`storniert`, `wirksamAb`) ; écran `ansicht/lage/modell.js:95-110` `offeneSchichten` ne transmet ni l'état « storniert » ni la date d'effet | **MANQUE (écran)** — BESOIN COMPTE 1 |
| 2.2f | Vacation travaillée sans confirmation préalable → anomalie explicite (l. 153) | moteur `zeit/lage.js:55` (« gearbeitet ohne vorherige Bestätigung ») ; non affichée par `V2LageVoll.jsx` | **MANQUE (écran)** — BESOIN COMPTE 1 |
| 2.2g | Texte de l'écran en allemand | `ansicht/lage/V2LageVoll.jsx:84` : guillemets français « Schichten prüfen » dans une phrase allemande | **LANGUE** — BESOIN COMPTE 1 (écran V2-TERRAIN) |
| 2.3a | « −53 » et « 6 offen · machbar » coexistent : ce que mesure chacun, ce qui manque (l. 157-161) | `zeit/lage.js:66-79` `deckungUndMachbarkeit` ; `ansicht/libellen/modell.js:15-34` | OK |
| 2.3b | Le texte « gemeinsame Besetzung noch offen » quand le contrôle commun n'est pas passé | `zeit/lage.js:72` le dit dès que `gemeinsam` manque, alors qu'en prod le contrôle commun tourne (`hotfix:machbarkeit_paar_1215` AN ; `ansicht/libellen/modell.js:22-26` le corrige déjà). Seul appelant : `gedaechtnis/einstellen.js:48`, qui passe toujours `gemeinsam` → aucun effet visible aujourd'hui | **ERREUR latente** — non corrigée : `zeit` est **aktiviert** (PROMPT §3 : ne change jamais de résultat) ; signalée |
| 2.3c | Décision : nombre de recrutements indéterminé ; aligner la période, capacité incertaine, besoins simultanés ; manques par date, lieu, qualification (l. 163) | `gedaechtnis/einstellen.js:40-60` (« Anzahl … unbestimmt », « Begründet Verstärkung: Tag · Baustelle · fehlt … », « Annahme: … ») ; `ansicht/libellen/modell.js:17-20` (`unsicher`, « Nach Tag aufteilen ») | OK |
| 2.4a | Szenarien : obligations ouvertes, titulaires absents, relais autorisé et sa disponibilité avant échéance (l. 167) | `szenario/profile.js:148-160` `bueroZwilling` (fällig, übernommen, knapp, ohne, nicht gemessen) | OK |
| 2.4b | Vergleich : A/B, effectif, chantier perdu/nouveau, hypothèses, événements, scénarios mixtes (l. 168) | `szenario/gesamt.js:37` ; `szenario/neueBaustelle.js:1-12` ; `szenario/krise.js` ; `ansicht/V2Vergleich.jsx` | OK |
| 2.4c | Chaque résultat : objets recalculés, inchangés, sources non lues (l. 168) | moteur `zeit/lage.js:82` `vergleichBericht` — **aucun appelant** dans `src` | **MANQUE (écran)** — BESOIN COMPTE 1 (`ansicht/V2Vergleich.jsx`) |
| 2.4d | Prognose gegen Ist : séparément contre un plan relu plus tard et contre l'exécution documentée ; dire lequel est disponible (l. 169) | `src/modules/zwillingRegler/q2rest/prognoseIst.js:5-10` : contre l'Ist du plan seulement | **MANQUE → corrigé (moteur)** : `bildschirme/bildschirme.js` `prognoseGegenIst` |
| 2.5a | Plan suivant non lu → conclusions dépendantes en attente (l. 173) | `kern/verdikt.js:6,66` (règle 1 : jamais « bereit » avec une source non lue) ; `zeit/lage.js:89` `abhaengigeSchluesse` | OK |
| 2.5b | 1 535 / 3 116 / 765 : unités, filtres et dates diffèrent ; comparer les identifiants avant un taux (l. 175) | rien (seul `autonomie/katalog.js:13` garde le témoin) | **OUBLI → corrigé (moteur)** : `bildschirme/bildschirme.js` `katalogeVergleichen` |

## §03 · Le socle existant et ses limites

| # | Exigence | Preuve (fichier:ligne) | Verdict |
|---|---|---|---|
| 3.1 Voir | Origine, date d'effet, sources inconnues par engagement | `kern/vertrag.js:17` ; `kern/verdikt.js:42` ; `zeit/zeitachse.js:51-61` (fait daté, `wissenAm`) | OK |
| 3.1 Comprendre | Cause avérée / dépendance / coïncidence | `modell/entscheidung.js:111-134` `zusammenhang` | OK |
| 3.1 Contrôler | Prochaine étape attendue et pourquoi bloquée | `dossier/entscheidung.js:178` `naechsterSchritt` ; `ausfuehrung/ausfuehren.js:45-63` | OK |
| 3.1 Prévoir | Plage d'incertitude, hypothèses, couverture des données | `l0/messung.js:16` (gemessen · geschätzt · prognose · simuliert · nicht gemessen) ; `gedaechtnis/einstellen.js:57` (« Annahme: … nicht als sicher gezählt ») | OK |
| 3.1 Anomalies | Grouper les symptômes d'un même événement ; inédit ≠ habituel non résolu | `modell/entscheidung.js:144-155` `wiederkehr` (« neu » / « wiederkehrend ») | OK |
| 3.1 Recommander | Gains réalisables de plusieurs gestes associés | `l0/regeln.js:119-148` (`gewinn`, `gewinnAlle`) ; `ziel/gewinn.js:24` ; `modell/entscheidung.js:27-34` | OK |
| 3.1 Simuler | Hypothèses sur un même état daté, ressources engagées préservées | `kern/verdikt.js:69` (`kopie: true`) ; `ziel/schnittstelle.js:20` (`bestehend`) ; `szenario/neueBaustelle.js:3` (engagements protégés) | OK |
| 3.1 Optimiser | Compromis entre chantiers partageant les ressources | `szenario/gesamt.js:37` ; `ziel/varianten.js` | OK |
| 3.1 Agir | Séquence de gestes vérifiés, exécution partielle visible | `dossier/entscheidung.js:189` `ausfuehrungsStand` ; R17 (`recette/katalog.js:64`) | OK |
| 3.1 Rejouer | Décision avec l'information disponible à l'instant du choix | `gedaechtnis/nachspielen.js:52,75` `wertZumZeitpunkt`, `wocheZumZeitpunkt` | OK |
| 3.1 Apprendre | Leçon reliée à une situation, effectif comparable, contre-exemples | `gedaechtnis/lektion.js:22,55` ; `gedaechtnis/lektionPruefung.js:75` | OK |
| 3.1 Répondre | Réponse vérifiable, expérience sur copie, limites, dossier | `gedaechtnis/assistent.js:20-22` (calcul nommé par question) ; `anschluss/EchtAnsicht.jsx:166` (« Simulation · keine Änderungen ») | OK |
| 3.1 fin | Visible sous clé ≠ exécuté ≠ effet prouvé : trois validations | `gedaechtnis/beweis.js:97` ; `reprise/c2-modell-1219:modell/fuenfGruende.js` `grundE` ; `reprise/c2-niveau4-1219:ausfuehrung/nachweis.js` | OK |
| 3.2 A | Mêmes ressources, plusieurs réponses locales | `l0/regeln.js` `postenEinmal` ; `reprise/c2-modell-1219:modell/fuenfGruende.js` `grundA` | OK |
| 3.2 B | Stock de journées libres ≠ équipe simultanée | `l0/regeln.js` `gemeinsameTage` ; `fuenfGruende.js` `grundB` | OK |
| 3.2 C | Hébergement : plusieurs niveaux de preuve, lits, occupants | `ressourcen/betten.js:2` ; `l0/regeln.js` `naechteDecken` ; `fuenfGruende.js` `grundC` | OK |
| 3.2 D | Score ≠ gain mesuré : avant/après sur les mêmes engagements | `fuenfGruende.js` `grundD` (« Gewinn nicht gemessen » si engagements différents) | OK |
| 3.2 E | Début et résultat : deux preuves, accusés des métiers | `gedaechtnis/beweis.js` `hebelBewerten` ; `fuenfGruende.js` `grundE` | OK |
| 3.3 | Rejouer sur la version candidate, clés actives puis inactives | `l0/__tests__/sechs-versuche.test.js:1-8` (① AUS, ② L0, ③ PROD clés AN) | OK |
| 3.3 E1 | 1 sur 2 ; 3 postes / 1 candidat → 2 manquants dans 1 bloc ; SI/SA doublement qualifié | `sechs-versuche.test.js` « a » (R01, R37, R39) ; `recette/katalog.js:30` | OK |
| 3.3 E2 | Aucun jour commun ; témoin lundi ; 16 Std. simulées isolées du plan | `sechs-versuche.test.js` « b » (R40, R41) ; `szenario/neueBaustelle.js:11` (copie, plan inchangé) | OK |
| 3.3 E3 | 1/5 ; 4 occupants, 1 nuitée → 19/20 | `sechs-versuche.test.js` « c » (R42, R06, R43) | OK |
| 3.3 E4 | 8 Std. distinctes, 2 blocages, 8 Std. par métier ; un blocage levé laisse 8 Std. | `sechs-versuche.test.js` « d » (R44, R45) | OK |
| 3.3 E5 | −1 sur les 4 paires S2–S5 ; suggestion positive retirée | `sechs-versuche.test.js` « e » (R46 : « keine Wirkung belegt ») | OK |
| 3.3 E6 | Demande 4, disponible 2, manque 2 ; doublon à confirmer | `sechs-versuche.test.js` « f » ; `ressourcen/material.js:2` | OK |
| 3.4 | R04 et R07 rejoués, versions des dépendances | getestet (`recette/katalog.js:39-42`, `recette/__tests__/rejeu-1218.test.js`) — non touché | OK |

## Bilan

- **Écarts : 2 OUBLI · 1 ERREUR · 6 MANQUE · 1 LANGUE** (10).
- **Corrigés dans cette fenêtre : 4** (2 OUBLI, 2 MANQUE) — moteur pur `src/modules/v2/bildschirme/bildschirme.js`, clé `concept:v2_bildschirme_1219` (AUS, **Empfehlung: an**), fiche `docs/schalter/concept-v2-bildschirme-1219.md`, banc `src/modules/v2/bildschirme/__tests__/bildschirme-1219.test.js` (12 tests, UTC 12/12 et Europe/Berlin 12/12, contrôle `failed|skipped|:: *$` vide). `fichenIndex.json` régénéré par `scripts/zwilling-fichen-index.mjs`.
- **Signalés (non corrigeables ici)** : 4 MANQUE d'écran, 1 LANGUE, 1 ERREUR latente — voir ci-dessous.
- Migrations : aucune (le concept n'en exige pas pour ces chapitres). Aucun signal créé.

## BESOIN COMPTE 1

1. `src/modules/v2/ansicht/mz/**` (V2-MZ) — monter `dreiListen` (2.1d) : trois listes séparées dans Mein digitaler Zwilling, sous `concept:v2_bildschirme_1219`.
2. Écran Abläufe (hôte V1 « Entscheidungen & Abläufe ») — monter `ablaeufeNachDossier` (2.1c) par un fichier voisin.
3. `src/modules/v2/ansicht/lage/modell.js:95-110` + `V2LageVoll.jsx` (V2-TERRAIN) — passer `storniert`/`wirksamAb` et `ohne_bestaetigung_gearbeitet` à `bestaetigungsLuecke`, afficher les annulations (geste « Stornierungen ») et l'anomalie (2.2d–f) ; remplacer « … » par „…“ (`:84`, 2.2g).
4. `src/modules/v2/ansicht/V2Vergleich.jsx` — afficher `vergleichBericht` (`zeit/lage.js:82`) sous chaque résultat (2.4c).
5. `src/modules/v2/zeit/lage.js:72` (zeit **aktiviert**) — la phrase « gemeinsame Besetzung noch offen » sans contrôle commun devrait suivre `machbarkeitLibell` (paar) ; sans effet aujourd'hui (seul appelant passe `gemeinsam`) : à corriger seulement avec un banc « même sortie ».
6. Écran Prognose gegen Ist (`zwillingRegler/q2rest/PrognoseIstKarte.jsx`) — monter `prognoseGegenIst` (2.4d) par un fichier voisin quand l'exécution documentée est lue.
