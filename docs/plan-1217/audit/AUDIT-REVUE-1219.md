# AUDIT-REVUE-1219 — 2e passe de l'audit profond du compte 2 (§00–§08, §11, §13–§15, §18, §20)

Fenêtre C2-AUDIT-REVUE (lot interne I47, COORDINATION 2), 19.12.2026. Branche `reprise/c2-audit-revue-1219`, créée depuis
`origin/reprise/c2-integration-1219` @ `3fe2e0148c`. Lecture seule de l'existant ; aucun banc existant relancé ; aucun fichier de paie ouvert
(un seul chemin `src/modules/lohn/nachweis.js` est apparu comme homonyme dans une recherche de nom : il n'a pas été lu).

## Méthode

1. **(a) « ok » encore vrais ?** Les 407 lignes « OK / ok / conforme / vorhanden » des rapports AUDIT-00-01, 02-03, 04-05, 06, 07, 08, 11, 13,
   14-15 et 18-20 ont été extraites par script (scratchpad `okcheck.py`) : chaque preuve `fichier:ligne` est résolue sur la tête de l'intégration
   (fichier présent ? ligne existante ?), puis le texte de la ligne citée est relu. Les **272 « ok » des chapitres prioritaires** (§02/03, §04/05,
   §07, §11, §14/15, §18/20) ont été relus un par un contre le concept ; pour les 60 cas R01–R60, le titre du test cité doit contenir l'identifiant.
2. **(b) « corrigé » présents ?** Les 13 branches `reprise/c2-audit-*-1219` sont **toutes fusionnées** dans l'intégration. Pour chaque correctif :
   fichier, fonction, fiche `docs/schalter` (ligne `**Profil**`), banc ; puis `schalterManifest.json` et `fichenIndex.json` régénérés par leur script :
   **aucun écart** (générés à jour).
3. **(c) « signalé au compte 1 » tracés ?** Chaque point « BESOIN COMPTE 1 » cherché dans `REPONSES.md` (reprise/plan-1217) et, par son fichier cible
   et le nom de la fonction à brancher, dans les **190 branches du compte 1** suffixées 1218/1219 (git grep).

## Résultat

| Contrôle | Résultat |
|---|---|
| (a) « ok » contrôlés | **407** mécaniquement, dont **272** relus un par un |
| (a) tiennent | **266** (dont 16 avec preuve recalée ou décalée, 4 avec réserve) |
| (a) tombés | **6** → MANQUE rouvert, tous dus à `reprise/c2-solveur-1219` + `c2-solveur-schnell-1219` (+ `c2-perf-1219`) **non fusionnées** |
| (b) corrigés présents | **13/13 branches d'audit**, **26/26 correctifs** (fonctions), **10/10 clés** (fiche + Profil + banc) |
| (c) signalés sans trace compte 1 | **39 sur 45** (traces : 4 dans REPONSES.md, 1 corrigé côté c2, 1 traité côté c2 par AUDIT-RESTE) |
| Corrections faites ici | 1 banc (it.fails sur les 6 écarts rouverts + preuves recalées) ; aucun code changé |

## (a) Les « ok » qui ne tiennent plus — nouveau verdict

| Chapitre | Exigence | Ancien | Nouveau | Preuve |
|---|---|---|---|---|
| §07 | 7.2 ⑦ effets associés : trajets, places, équipements | OK | **MANQUE (rouvert)** | `szenario/gesamt.js:13-18` n'importe pas `modellRessourcen.js`, fichier absent de l'intégration |
| §07 | 7.3 n° 2 trajet : temps de transfert, départ possible | OK | **MANQUE (rouvert)** | `ressourcen/kalender.js:39` tient ; domaine `anfahrt` absent |
| §07 | 7.3 n° 8 préférences personnel / logement / trajet | OK | **MANQUE (rouvert)** | `modell/ressourcen.js:172` définit `PRAEFERENZ_REIHE`, `ziel/praeferenzRang.js` absent |
| §07 | 7.4 n° 3 unité physique ≠ stock fongible (inventaire par n°) | OK | **MANQUE (rouvert)** | `modell/ressourcen.js:36` `inventarPruefen` : aucun appelant hors banc |
| §07 | 7.5 n° 5 solveur spécialisé selon le temps de calcul (mesures) | OK | **MANQUE (rouvert)** | `personal/motor.js:54` borne 200 000 tient ; `docs/v2-1217/perf/MESSUNG-F13.md` absent |
| §07 | 7.8 n° 3 matériel individualisé : n° une seule fois | OK | **MANQUE (rouvert)** | `kalender.js:25` tient ; `inventarPruefen` sans appelant |

Banc ciblé : `src/modules/v2/auditreste/__tests__/audit-revue-1219.test.js` — 6 `it.fails` (un par écart, vérifiés : ils se retournent sur
l'arbre de fusion `git merge-tree` intégration + c2-solveur-1219) + 5 `it` verts (ce qui tient, preuves recalées). UTC 5 ✓ + 6 attendus, Europe/Berlin idem.

**Pourquoi pas corrigé ici :** la correction est la fusion de `reprise/c2-solveur-1219` (merge-tree **propre**) et de `reprise/c2-solveur-schnell-1219`
(conflits **seulement** dans `fichenIndex.json` et `schalterManifest.json`, générés : à refaire par leur script). Elles modifient
`personal/motor.js` et `szenario/gesamt.js` (moteurs **aktiviert** : banc « même sortie » à rejouer) : c'est une décision d'INTEGRATION, pas un correctif de revue.

## (a) Les « ok » qui tiennent, mais dont la preuve était fausse

| Chapitre | Exigence | Preuve de l'audit | Preuve juste |
|---|---|---|---|
| §08 | 8.5 options à 30/90 jours | `ziel/strategie.js:81-132` (le fichier a 69 lignes, inchangé depuis) | `strategie.js:18-20` `OPTION_ARTEN`, `:46` `strategieVergleich` |
| §08 | 8.5 date de disponibilité | `strategie.js:88` | `strategie.js:25`, `:64` (« ab ${verfuegbarAb} ») |
| §08 | 8.5 recrutement jamais confirmé | `strategie.js:94`, `:124` | `strategie.js:31` (`bestaetigt: false, fiktiv: true`), `:61` |
| §08 | 8.5 besoin collectif, aucune note | `strategie.js:94`, `:125` | `strategie.js:31` (`anonym`), `:62` |
| §14 | 14.3 n° 1, 5, appel sans réponse | `ausfuehren.js:92-155`, `:116-125`, `:142` (le fichier a 92 lignes) | `ausfuehren.js:11-12`, `:35-36`, `:46-50`, `:78` ; `tore.js:109` |
| §14 | 14.4 reprise / renoncement / annulation | `wiederaufnahme.js:183-239` (le fichier a 74 lignes) | `wiederaufnahme.js:26`, `:38-52`, `:65` |
| §18 | R06, R38–R41, R44–R47 | `sechs-versuche.test.js` lignes d'avant C2-CITATIONS | mêmes tests, +2 à +4 lignes (`:78`, `:87`, `:113`, `:117`, `:144`, `:168`, `:177`, `:205`, `:212`) |
| §18 | R55 | `zeit.test.js:197` | `zeit.test.js:201` |

## (b) Les « corrigé » — présents dans l'intégration

| Rapport | Clé (AUS, fiche + Profil + banc) | Correctifs vérifiés (fonction présente) | Verdict |
|---|---|---|---|
| AUDIT-00-01 | `concept:v2_versprechen_1219` | fuenfFragen, dienstStand, verbessertOderVerlagert, belegteEntlastung (+ Prüfhinweis) | présent |
| AUDIT-02-03 | `concept:v2_bildschirme_1219` | ablaeufeNachDossier, dreiListen, prognoseGegenIst, katalogeVergleichen | présent |
| AUDIT-04-05 | `concept:v2_audit_04_05_1219` | tauschVerlauf.js, belegStand.js, ArbeitsstandMarke (7 écrans) | présent |
| AUDIT-06 | `concept:v2_wahrheit06_1219` | modell/wahrheit06.js ; tafelWelt.js luecke (PRÊT 2) | présent |
| AUDIT-07 | `concept:v2_antwort_1219` | antwortWirkung.js + antwortTor.js ; anfrage.js « Lokal einsetzbar » (:274) et « Gelesene Stände » (:202) | présent |
| AUDIT-07 | (commentaire) | `ressourcen/kalender.js:11` cite maintenant `concept-v2-ressourcen-1219.md` | corrigé depuis |
| AUDIT-08 | `concept:v2_ziel_rahmen_1219` | betraegeFuer, reserveSollPruefen, aenderungsLast, erwerbWirkung | présent |
| AUDIT-11 | `concept:v2_audit11_1219` | rechteAbgleich, pilotSicht, abwesendeKonten, ersteRisikoFrist, kapazitaetAusPlagen | présent |
| AUDIT-13 | `concept:v2_zeit_audit13_1219` | zeitSchnitt, schluesseNachQuellen, fehlerJeHorizont ; genau.js gelesenUm | présent |
| AUDIT-14-15 | `concept:v2_audit_14_15_1219` | varianteNeuRechnen, konfliktMitAlternative, mitRahmen | présent |
| AUDIT-18-20 | `concept:v2_audit_18_20_1219` | naechtePreis.js (R07), bilanzKontext.js (§18.6) | présent |

## (c) Les « signalé au compte 1 » sans trace

Cherché : `REPONSES.md` (reprise/plan-1217, lu jusqu'à 00:31 Berlin) et le code des 190 branches du compte 1 (1218/1219) sur le fichier cible.
**Trace trouvée (6)** : AUDIT-07 n° 1 (vertretungQuelle, REFUSÉ — paie) et AUDIT-14-15 n° 2 (kontextBehalten, REFUSÉ — épingle) : REPONSES 22:26 (4)(5) ;
AUDIT-14-15 n° 4 (voreinstellung → ergebnis) : DIFFÉRÉ pose n, REPONSES 22:26 (7) ; AUDIT-18-20 n° 1 (fusion F34) : « candidats POSE N », REPONSES 22:45 ;
AUDIT-07 n° 4 : corrigé côté c2 ; AUDIT-04-05 n° 5 (vocabulaire de relation) : table de correspondance côté c2 (`auditreste/reste.js:147`), pas d'unification.

**Sans trace (39) :**

| Rapport | n° | Fichier cible (compte 1) | Ce qui est demandé |
|---|---|---|---|
| 00-01 | 1 | `ansicht/lage/modell.js:22-25` | 4 groupes bereit · fragil · verhindert · zu prüfen via `dienstStand` |
| 00-01 | 2 | premier écran Lage | `fuenfFragen` dans l'ordre 1 → 5 |
| 00-01 | 3 | `ansicht/V2Vergleich.jsx` | texte `belegteEntlastung` à côté de chaque gain |
| 00-01 | 4 | `ansicht/ergebnis` | `verbessertOderVerlagert` |
| 02-03 | 1 | `ansicht/mz/**` | `dreiListen` |
| 02-03 | 2 | hôte Abläufe | `ablaeufeNachDossier` |
| 02-03 | 3 | `ansicht/lage/modell.js:95-110`, `V2LageVoll.jsx:84` | storniert / wirksamAb / sans confirmation ; guillemets „…“ |
| 02-03 | 4 | `ansicht/V2Vergleich.jsx` | `vergleichBericht` |
| 02-03 | 5 | `zeit/lage.js:72` (aktiviert) | phrase « gemeinsame Besetzung noch offen » |
| 02-03 | 6 | `zwillingRegler/q2rest/PrognoseIstKarte.jsx` | `prognoseGegenIst` (v2) |
| 04-05 | 1 | `ansicht/warum/modell.js:91` | échéance et retour attendu dans `fallLink` |
| 04-05 | 2 | NetzCockpit / MeinZwilling / LeitstandPremium | banc dossier + période + retour |
| 04-05 | 3 | `kraftstoff/geldAutopilot1214.js:50` | phrase des 72 h (**encore présente** dans toutes les branches) |
| 04-05 | 4 | `projekte/components/LvWaechter.jsx` | alertes LV → dossier d'incident (manuel) |
| 04-05 | 6 | ergebnis / mz / terrain | `ArbeitsstandMarke` |
| 04-05 | 7 | bande premium | banc de largeur T08 |
| 06 | A06-5 | `zeit/zahlen.js` fristStand (aktiviert) | date dans le texte rouge |
| 06 | A06-6 | `zeit/zahlen.js:173`, `l0/messung.js:104` | « même périmètre » complet |
| 06 | A06-8 | `ansicht/warum/**` | `distinkteStunden` au clic |
| 07 | 2 | `kern/vertrag.js` | champ de priorité contractuelle |
| 07 | 3 | `signale1216/signalPlan.js` | texte « Bei Zusage / Bei Absage » |
| 11 | 1 | `anschluss/echt.js`, `gesamtEcht.js` | 4 listes + kapazitaetAusPlagen + ersteRisikoFrist |
| 11 | 2 | `ansicht/mz/modell.js:193-196` | protocole réel et fin réelle de la suppléance |
| 11 | 3 | `anschluss/sicht.js` + assistant | `zugriff` sur toute lecture déléguée |
| 11 | 4 | hôte V2 bureau | tableau des 15 profils + `pilotSicht` |
| 11 | 5 | prod | allumer audit11 + arbeit |
| 13 | 1 | `zwilling_fakten` + `zwilling_ereignis_melden` | date d'effet et de déclaration |
| 13 | 2 | `anschluss/quellenZeit.js:13` | détecteur de contradiction |
| 13 | 3 | `anschluss/EchtAnsicht.jsx` | `zeitSchnitt`, `naechsteWoche` |
| 13 | 4 | `anschluss/QuellenBand.jsx` | `gesamtFrisch` |
| 13 | 5 | base | prévisions V2 enregistrées |
| 14-15 | 1 | `anschluss/assistent.js` | `mitRahmen`, `folgewochen`, calcul par type 15.3 |
| 14-15 | 3 | `ansicht/selbst` ou `ueberwachung` | monter `ausfuehrung/nachweis.js` |
| 14-15 | 5 | `zwilling_selbst_stufe_mit`, `zulaessigkeit.js:38-40` | Projekte départ 2, accord explicite |
| 14-15 | 6 | `ausfuehren.js:72`, `tore.js:104,129`, `zulaessigkeit.js:49` | textes « Tür », « Geste » (LANGUE) |
| 18-20 | 2 | `recette-bericht.mjs` | date simulée + valeur obtenue par cas |
| 18-20 | 3 | `anschluss/**` | prix par nuit, volume, projets, Stammdaten → naechteKosten / bilanzKontext |
| 18-20 | 4 | staging | réserves R25, R30, R33, R35 |
| 18-20 | 5 | prod | allumer `concept:v2_audit_18_20_1219` |

## Tableau complet des « ok » relus (chapitres prioritaires)

| Chapitre | Exigence | Ancien verdict | Nouveau verdict | Preuve (tête de l'intégration) |
|---|---|---|---|---|
| §02/03 | 2.0 · Chaque vue a ses propres dates de référence (l. 129) | OK | tient | `l0/messung.js:98` ; `l0/messung.js:104` |
| §02/03 | 2.1a · Lage : 280,5 / 211,5 Std., les 69 Std. à expliquer, qualité  | OK | tient | `zeit/lage.js:43` ; `ansicht/lage/V2LageVoll.jsx:72` ; `src/lib/hotfixPruefenStattVerlust1215.js:8` |
| §02/03 | 2.1b · Digitaler Zwilling : 43/176, 24 %, 133 offen, combien déjà é | OK | tient | `ansicht/libellen/modell.js:37` |
| §02/03 | 2.1e · Ziele : passage entre maillons, écart à la cible, perte cons | OK | tient | `l0/messung.js:104` ; `src/lib/hotfixPruefenStattVerlust1215.js:12` |
| §02/03 | 2.1f · Autonomie : configuration ≠ gestes déclenchés ≠ résultats vé | OK | tient | `ansicht/libellen/modell.js:65` ; `autonomie/katalog.js:24` ; `autonomie/niveau4.js` |
| §02/03 | 2.1g · Carburant : « Sept montants à renseigner », sous-total docum | OK | tient | `ansicht/libellen/modell.js:49` ; `l0/messung.js:51` |
| §02/03 | 2.2a · 211,5 ÷ 280,5 = 75,4 %, reliquat 69 Std. (l. 145) | OK | tient | `zeit/lage.js:47` ; `recette/katalog.js:100` |
| §02/03 | 2.2b · Différence de 6,5 Std. entre relevés : explication par vacat | OK | tient | `modell/entscheidung.js:166` |
| §02/03 | 2.2c · Source = planning, annulations comprises ; deux maillons éga | OK | tient | `ansicht/lage/modell.js:122` |
| §02/03 | 2.3a · « −53 » et « 6 offen · machbar » coexistent : ce que mesure  | OK | tient | `zeit/lage.js:66` ; `ansicht/libellen/modell.js:15` |
| §02/03 | 2.3c · Décision : nombre de recrutements indéterminé ; aligner la p | OK | tient | `gedaechtnis/einstellen.js:40` ; `ansicht/libellen/modell.js:17` |
| §02/03 | 2.4a · Szenarien : obligations ouvertes, titulaires absents, relais | OK | tient | `szenario/profile.js:148` |
| §02/03 | 2.4b · Vergleich : A/B, effectif, chantier perdu/nouveau, hypothèse | OK | tient | `szenario/gesamt.js:37` ; `szenario/neueBaustelle.js:1` ; `szenario/krise.js` |
| §02/03 | 2.5a · Plan suivant non lu → conclusions dépendantes en attente (l. | OK | tient | `kern/verdikt.js:6` ; `zeit/lage.js:89` |
| §02/03 | 3.1 Voir · Origine, date d'effet, sources inconnues par engagement | OK | tient | `kern/vertrag.js:17` ; `kern/verdikt.js:42` ; `zeit/zeitachse.js:51` |
| §02/03 | 3.1 Comprendre · Cause avérée / dépendance / coïncidence | OK | tient | `modell/entscheidung.js:111` |
| §02/03 | 3.1 Contrôler · Prochaine étape attendue et pourquoi bloquée | OK | tient | `dossier/entscheidung.js:178` ; `ausfuehrung/ausfuehren.js:45` |
| §02/03 | 3.1 Prévoir · Plage d'incertitude, hypothèses, couverture des données | OK | tient | `l0/messung.js:16` ; `gedaechtnis/einstellen.js:57` |
| §02/03 | 3.1 Anomalies · Grouper les symptômes d'un même événement ; inédit ≠ habitue | OK | tient | `modell/entscheidung.js:144` |
| §02/03 | 3.1 Recommander · Gains réalisables de plusieurs gestes associés | OK | tient | `l0/regeln.js:119` ; `ziel/gewinn.js:24` ; `modell/entscheidung.js:27` |
| §02/03 | 3.1 Simuler · Hypothèses sur un même état daté, ressources engagées préser | OK | tient | `kern/verdikt.js:69` ; `ziel/schnittstelle.js:20` ; `szenario/neueBaustelle.js:3` |
| §02/03 | 3.1 Optimiser · Compromis entre chantiers partageant les ressources | OK | tient | `szenario/gesamt.js:37` ; `ziel/varianten.js` |
| §02/03 | 3.1 Agir · Séquence de gestes vérifiés, exécution partielle visible | OK | tient | `dossier/entscheidung.js:189` ; `recette/katalog.js:64` |
| §02/03 | 3.1 Rejouer · Décision avec l'information disponible à l'instant du choix | OK | tient | `gedaechtnis/nachspielen.js:52` |
| §02/03 | 3.1 Apprendre · Leçon reliée à une situation, effectif comparable, contre-ex | OK | tient | `gedaechtnis/lektion.js:22` ; `gedaechtnis/lektionPruefung.js:75` |
| §02/03 | 3.1 Répondre · Réponse vérifiable, expérience sur copie, limites, dossier | OK | tient | `gedaechtnis/assistent.js:20` ; `anschluss/EchtAnsicht.jsx:166` |
| §02/03 | 3.1 fin · Visible sous clé ≠ exécuté ≠ effet prouvé : trois validation | OK | tient | `gedaechtnis/beweis.js:97` ; `modell/fuenfGruende.js` ; `ausfuehrung/nachweis.js` |
| §02/03 | 3.2 A · Mêmes ressources, plusieurs réponses locales | OK | tient | `l0/regeln.js` ; `modell/fuenfGruende.js` |
| §02/03 | 3.2 B · Stock de journées libres ≠ équipe simultanée | OK | tient | `l0/regeln.js` ; `modell/fuenfGruende.js` |
| §02/03 | 3.2 C · Hébergement : plusieurs niveaux de preuve, lits, occupants | OK | tient | `ressourcen/betten.js:2` ; `l0/regeln.js` ; `modell/fuenfGruende.js` |
| §02/03 | 3.2 D · Score ≠ gain mesuré : avant/après sur les mêmes engagements | OK | tient | `modell/fuenfGruende.js` |
| §02/03 | 3.2 E · Début et résultat : deux preuves, accusés des métiers | OK | tient | `gedaechtnis/beweis.js` ; `modell/fuenfGruende.js` |
| §02/03 | 3.3 · Rejouer sur la version candidate, clés actives puis inactive | OK | tient | `l0/__tests__/sechs-versuche.test.js:1` |
| §02/03 | 3.3 E1 · 1 sur 2 ; 3 postes / 1 candidat → 2 manquants dans 1 bloc ;  | OK | tient | `l0/__tests__/sechs-versuche.test.js` ; `recette/katalog.js:30` |
| §02/03 | 3.3 E2 · Aucun jour commun ; témoin lundi ; 16 Std. simulées isolées  | OK | tient | `l0/__tests__/sechs-versuche.test.js` ; `szenario/neueBaustelle.js:11` |
| §02/03 | 3.3 E3 · 1/5 ; 4 occupants, 1 nuitée → 19/20 | OK | tient | `l0/__tests__/sechs-versuche.test.js` |
| §02/03 | 3.3 E4 · 8 Std. distinctes, 2 blocages, 8 Std. par métier ; un blocag | OK | tient | `l0/__tests__/sechs-versuche.test.js` |
| §02/03 | 3.3 E5 · −1 sur les 4 paires S2–S5 ; suggestion positive retirée | OK | tient | `l0/__tests__/sechs-versuche.test.js` |
| §02/03 | 3.3 E6 · Demande 4, disponible 2, manque 2 ; doublon à confirmer | OK | tient | `l0/__tests__/sechs-versuche.test.js` ; `ressourcen/material.js:2` |
| §02/03 | 3.4 · R04 et R07 rejoués, versions des dépendances | OK | tient | `recette/katalog.js:39` ; `recette/__tests__/rejeu-1218.test.js` |
| §04/05 | Netz : toute opération transversale interroge le droit effectif du geste | OK | tient | `ausfuehrung/tore.js:95` ; `ausfuehrung/tore.js:109` ; `ausfuehrung/vorpruefung.js:17` |
| §04/05 | Ressources : protection contre les appels répétés | OK | tient | `ausfuehrung/ausfuehren.js:50` |
| §04/05 | Ressources : réserver unités et intervalles dans le scénario global | OK | tient | `szenario/gesamt.js:39` ; `ressourcen/fahrzeug.js` ; `zeit/vertraege.js` |
| §04/05 | Argent : le coût simulé n'autorise aucun transfert | OK | tient | `ausfuehrung/tore.js` ; `autonomie/zulaessigkeit.js:14` |
| §04/05 | Administration : relier la conséquence à la vacation et au propriétaire du dossier | OK | tient | `propagation/ereignisse.js:73` ; `propagation/ereignisse.js:26` ; `dossier/entscheidung.js:54` |
| §04/05 | Terrain : rattacher les rappels au même incident | OK | tient | `dossier/vorfall.js:9` ; `dossier/vorfall.js:56` |
| §04/05 | Terrain : vérifier le destinataire, contrôler l'issue après transfert | OK | tient | `propagation/ereignisse.js:88` ; `propagation/ereignisse.js:103` |
| §04/05 | Communication : une relance attend un résultat précis ; la réponse annule les rappels inut | OK | tient | `propagation/benachrichtigung.js:16` ; `propagation/benachrichtigung.js:79` ; `propagation/benachrichtigung.js:80` |
| §04/05 | T09 : lits prouvés, nuits manquantes, « prêt » seulement si besoins obligatoires vérifiés | OK | tient | `ressourcen/betten.js:29` ; `ressourcen/betten.js:97` ; `ressourcen/betten.js:131` |
| §04/05 | T10 : ouvrir vacation et constat, revenir à la pièce | OK | tient | relu (sans ligne citée) |
| §04/05 | T11 : garder l'origine du diagnostic au retour | OK | tient | `ansicht/warum/ruecksprung.js` ; `dossier/warumSchema.js` |
| §04/05 | T14 : calcul sur toute la sélection, relecture à l'application | OK | tient | `ausfuehrung/vorpruefung.js:40` |
| §04/05 | N24 : séparer absence de tâche, objectif non mesuré, mission perso, cas commun | OK (lu seulement) | tient | `ansicht/mz/modell.js:51` |
| §04/05 | N25–N27 : un dossier commun par décision | OK | tient | `dossier/entscheidung.js:71` |
| §04/05 | Une ligne par fonction : révision, module/écran, clé principale, clés dépendantes, profil, | OK | tient | `docs/v2-1216/REGISTRE-LIVRAISON.md:14` ; `scripts/v2-registre/registre.mjs` |
| §04/05 | États documenté → codé → intégré → testé → activé → observé ; garder le dernier état démon | OK | tient | `scripts/v2-registre/registre.mjs:145` ; `scripts/v2-registre/registre.mjs:146` ; `scripts/v2-registre/registre.mjs:241` |
| §04/05 | 5.1 les 14 niveaux, identité, faits, relation | OK (non refait) | tient | `modell/ebenen.js:19` ; `modell/__tests__/ebenen-1219.test.js:12` |
| §04/05 | 5.1 motif d'absence dans son module, jamais de ville | OK | tient | `modell/ebenen.js` ; `personal/motor.js` |
| §04/05 | 5.2 schéma « Pourquoi ? », clic véhicule, source de chaque conclusion, point de départ au  | OK (non refait) | tient | `dossier/warumSchema.js` ; `dossier/__tests__/warum-schema-1219.test.js:32` ; `dossier/__tests__/warum-schema-1219.test.js:53` |
| §04/05 | 5.3 relation : début, fin, source, version, lecture, vérification, visibilité ; obligatoir | OK | tient | `dossier/beziehung.js:3` ; `dossier/beziehung.js:9` ; `dossier/beziehung.js:17` |
| §04/05 | 5.3 quantité minimale (3 passagers + 1 conducteur = 4 places) | OK | tient | `ressourcen/fahrzeug.js:7` |
| §04/05 | 5.3 condition temporelle (préparation + trajet dans l'intervalle) | OK | tient | `modell/ressourcen.js:103` |
| §04/05 | 5.3 dépendance secondaire (personne reposée) | OK | tient | `personal/motor.js:108` |
| §04/05 | 5.3 propagation sans boucle, chaque chemin conservé | OK | tient | `dossier/graph.js:5` ; `dossier/graph.js:50` ; `propagation/dossier.js:60` |
| §04/05 | 5.4 identifiants natifs, copie distincte avec origine, homonyme jamais fusionné, « nicht z | OK | tient | `dossier/identitaet.js:19` ; `dossier/identitaet.js:31` ; `dossier/identitaet.js:49` |
| §04/05 | 5.4 un déplacement de bloc ne fait pas disparaître l'historique | OK | tient | `modell/entscheidung.js:198` |
| §04/05 | 5.5 trois états de travail (réel, copie, décision) ; une copie n'écrit jamais | OK | tient | `zeit/vertraege.js:20` |
| §04/05 | 5.5 une publication différée porte un libellé spécifique | OK | tient | `zeit/zeitachse.js:172` |
| §04/05 | LANGUE : textes visibles des moteurs §5 | OK | tient | `zeit/vertraege.js` ; `modell/ebenen.js` ; `dossier/warumSchema.js` |
| §07 | 1 · Demande = engagements protégés, besoins nouveaux, période, é | OK | tient | `szenario/anfrage.js:29` ; `szenario/anfrage.js:46` ; `szenario/__tests__/faisable-1219.test.js:24` |
| §07 | 2 · Sortie : plans réalisables, incompatibilité expliquée ou rép | OK | tient | `szenario/anfrage.js:31` ; `szenario/anfrage.js:285` ; `szenario/__tests__/faisable-1219.test.js:32` |
| §07 | 3 · Chaque résultat mentionne son domaine de validité | OK | tient | `szenario/anfrage.js:274` |
| §07 | 4 · Le contrôle par chantier garde sa place (vérification rapide | OK | tient | `src/lib/zwilling/machbarkeit.js` ; `personal/motor.js:5` |
| §07 | 5 · « mobilisable localement » distinct de l'affectation compati | OK — **mais LANGUE | tient | `szenario/anfrage.js:266` ; `szenario/__tests__/faisable-1219.test.js:44` |
| §07 | ① · Figer l'état de départ (versions plan, absences, qualif., be | OK | tient | `szenario/nachweis.js:23` ; `szenario/anfrage.js` |
| §07 | ② · Étendre la fenêtre (vacations voisines avant/après) | OK | tient | `szenario/anfrage.js:61` ; `szenario/__tests__/faisable-1219.test.js:71` |
| §07 | ② · Une nuit qui traverse un lundi reste une seule mission | OK | tient | `kern/zeit.js:197` ; `szenario/__tests__/faisable-1219.test.js:84` |
| §07 | ③ · Développer les besoins en postes, rôles obligatoires, altern | OK | tient | `kern/vertrag.js:5` ; `szenario/anfrage.js` |
| §07 | ④ · Protéger l'existant ; indisponibilité avérée → rouvrir seule | OK | tient | `personal/motor.js:332` ; `szenario/anfrage.js` |
| §07 | ⑤ · Écarter les incompatibles ; catégorie distincte « à confirme | OK | tient | `personal/motor.js:170` ; `personal/motor.js:97` |
| §07 | ⑥ · Ressources les plus rares d'abord ; ressources partagées sur | OK | tient | `personal/motor.js:218` ; `personal/motor.js:215` ; `ziel/loeser.js` |
| §07 | ⑦ · Effets associés : trajets, places, nuits, équipements, quant | OK | MANQUE (rouvert) | `szenario/gesamt.js:13-18` n'importe pas `modellRessourcen.js` (absent : c2-solveur-1219 non fusionnée) ; personnel, véhicules, lits, matériel, projet tiennent (`gesamt.js:37`, `:70`) |
| §07 | ⑧ · Comparer : éliminer les violations fermes ; couverture, coût | OK | tient | `szenario/anfrage.js:106` ; `szenario/anfrage.js:155` ; `szenario/__tests__/faisable-1219.test.js:91` |
| §07 | ⑨ · Explication : ressources disputées, plus petit changement co | OK | tient | `szenario/anfrage.js:260` |
| §07 | 1 · Personnel : identité, aptitude, indisponibilité, chevaucheme | OK | tient | `personal/motor.js:170` ; `personal/motor.js:106` |
| §07 | 2 · Trajet : temps de transfert, conducteur et places, départ po | OK | MANQUE (rouvert) | `ressourcen/kalender.js:39` `mitfahrtPruefen` tient (porte `kalenderTor.js:17`) ; domaine `anfahrt` (« Fahrzeit nicht gemessen ») absent : `szenario/modellRessourcen.js` non fusionné |
| §07 | 3 · Véhicule : intervalle complet, état autorisé, capacité | OK | tient | `ressourcen/fahrzeug.js:50` ; `ressourcen/fahrzeug.js:93` |
| §07 | 4 · Logement : lits réels à chaque nuit, réservation valable | OK | tient | `ressourcen/betten.js:49` ; `ressourcen/betten.js:78` |
| §07 | 5 · Matériel : stock, état, lieu, préparation, livraison, restit | OK | tient (stock) · inventaire non branché | `ressourcen/material.js:77`, `kalender.js:25` ; `modell/ressourcen.js:36` `inventarPruefen` sans appelant |
| §07 | 6 · Projet : bon lot, quantité autorisée, validité | OK (derrière la cl | tient | `szenario/gesamt.js:70` ; `szenario/modellTeil.js` |
| §07 | 8 · Préférences personnel / logement / trajet (continuité, compé | OK | MANQUE (rouvert) | `modell/ressourcen.js:172` `PRAEFERENZ_REIHE` définie seulement ; `ziel/praeferenzRang.js` absent (c2-solveur-1219 non fusionnée) |
| §07 | 10 · Aucune préférence ne lève une contrainte obligatoire | OK | tient (moteur) · banc absent | `modell/ressourcen.js:175-177` ; banc `ziel/__tests__/praeferenz-rang-1219.test.js` absent |
| §07 | 11 · Donnée obligatoire absente → jamais « prêt », scénario explo | OK | tient | `personal/motor.js:37` ; `szenario/__tests__/faisable-1219.test.js:137` |
| §07 | 1 · Intervalles [début inclus, fin exclue) ; contigus ⇒ encore p | OK | tient (sans le trajet) | `kern/zeit.js:4`, `:46` ; `personal/motor.js:106` ; part « trajet » [S] absente |
| §07 | 2 · Conducteur et véhicule séparés ; conducteur manquant ⇒ recal | OK | tient | `ressourcen/fahrzeug.js:76` |
| §07 | 3 · Unité physique ≠ stock fongible ; entrées/sorties/indisponib | OK | MANQUE (rouvert) | stock par lieu : `ressourcen/material.js` tient ; unité par n° : `modell/ressourcen.js:36` `inventarPruefen` n'a aucun appelant |
| §07 | 4 · Nuitées-personnes par nuit civile locale ; une nuit ne valid | OK | tient | `ressourcen/betten.js:49` ; `ressourcen/__tests__/c2-ressourcen-1219.test.js:28` |
| §07 | 6 · Recalculer les engagements déjà servis après l'ajout d'un ch | OK | tient | `szenario/neueBaustelle.js:63` |
| §07 | 1 · Cinq cas (prêt, conditionnel, incompatibilité, recherche int | OK | tient | `szenario/anfrage.js:175` ; `szenario/__tests__/faisable-1219.test.js:110` |
| §07 | 3 · Hypothèses : aucune ressource réelle consommée | OK | tient | `szenario/__tests__/faisable-1219.test.js:102` |
| §07 | 4 · « optimal » seulement avec preuve selon un objectif explicit | OK | tient | `szenario/anfrage.js:202` |
| §07 | 5 · Premier lot : calcul déterministe et vérifiable ; solveur sp | OK | MANQUE (rouvert) | déterminisme et borne : `personal/motor.js:54` `GRENZE_KNOTEN = 200000` tient ; mesures `docs/v2-1217/perf/MESSUNG-F13.md` absentes (c2-solveur-schnell-1219 non fusionnée) |
| §07 | 1 · Entrée par poste : identité, fonction, site, plage, taille/c | OK | tient | `kern/vertrag.js:5` |
| §07 | 3 · Réunir les autres missions qui mobilisent les mêmes ressourc | OK | tient | `personal/motor.js` |
| §07 | 4 · Droits restreints : seulement le conflit autorisé | OK | tient | `personal/teamNachweis.js:87` ; `personal/__tests__/team-nachweis-1219.test.js:107` |
| §07 | 5 · Une identité traverse les fonctions ; préparation et transfe | OK | tient (sans le trajet) | `personal/motor.js:175` ; trajet [S] absent |
| §07 | 7 · Tableau A·SI (X,Y) / B·SA (X) ; si Y disparaît, preuve du ma | OK | tient | `personal/__tests__/team-nachweis-1219.test.js:36` |
| §07 | 8 · Borne sur le manque, raison de l'arrêt ; un échec ne prouve  | OK | tient | `personal/teamNachweis.js` ; `personal/teamNachweis.js:86` |
| §07 | 9 · Sortie du contrôle (totaux, tenus, ouverts, communs, confirm | OK | tient | `personal/teamNachweis.js` ; `personal/teamNachweis.js:57` ; `personal/teamNachweis.js:74` |
| §07 | 1 · Date imposée : postes fictifs, engagements protégés, heures  | OK | tient | `szenario/neueBaustelle.js:48` ; `szenario/__tests__/szenario.test.js` |
| §07 | 2 · Date négociable : chaque départ, week-end si permis, séjour  | OK | tient | `szenario/neueBaustelle.js:23` |
| §07 | 3 · Jours-personnes dispersés : 0 Std. prête sur 16 Std. | OK | tient | `szenario/neueBaustelle.js:68` ; `personal/__tests__/team-nachweis-1219.test.js:74` |
| §07 | 4 · Variante sans solution : modification précise et chiffrée ;  | OK | tient | `szenario/aenderung.js:46` ; `szenario/aenderung.js:101` ; `szenario/__tests__/aenderung-1219.test.js` |
| §07 | 1 · Hébergement : arrivée incluse, départ exclu ; réservation gl | OK | tient | `ressourcen/betten.js` ; `ressourcen/__tests__/c2-ressourcen-1219.test.js:28` |
| §07 | 2 · Stock interchangeable : 2 × 2 radios = 4 ; erreur de saisie  | OK | tient | `ressourcen/material.js` ; `ressourcen/kalender.js` ; `ressourcen/kalender.js:36` |
| §07 | 3 · Matériel individualisé : n° une seule fois, retour 6 h sur A | OK | MANQUE (rouvert) | `kalender.js:25` `NACHLAUF_MIN = 60` tient ; n° unique : `inventarPruefen` sans appelant |
| §07 | 4 · Mobilité : conducteur, véhicule, sièges, trajet ; place sans | OK | tient | `ressourcen/kalender.js:39` ; `ressourcen/kalender.js:67` |
| §07 | 5 · Éviter le double retrait ; réservation réelle rapprochée = p | OK | tient | `ressourcen/kalender.js` ; `ressourcen/kalender.js:104` |
| §07 | 1 · Une ligne par engagement : personnes, validité, ressources e | OK | tient | `szenario/nachweis.js:44` ; `ressourcen/nachweisDokument.js:35` |
| §07 | 2 · Détail d'un conflit : besoins concurrents, ressources distin | OK | tient | `szenario/nachweis.js:44` ; `ressourcen/nachweisDokument.js:35` |
| §07 | 3 · Modification d'un élément utilisé ⇒ à revoir ; variante cons | OK | tient | `szenario/nachweis.js:101` `nachweisVeraltet` |
| §07 | 4 · Remis à la Disposition (écran) | OK | tient | `ansicht/ressourcen/V2Nachweis.jsx:50` ; `ansicht/ressourcen/nachweisHost.jsx:17` |
| §07 | 5 · Vérification finale (ch. 14) sur les versions courantes | OK | tient | `ausfuehrung/vorpruefung.js:51` ; `ausfuehrung/tore.js:110` |
| §11 | 1 · Le catalogue d'attribution et la suppléance du jour restent  | OK | tient | `szenario/profile.js:9` ; `resilienz/buero.js:7` |
| §11 | 3 · Il ne crée aucune permission | OK | tient | `arbeit/profile15.js:110` ; `propagation/sichtbarkeit.js:3` ; `szenario/profile.js:135` |
| §11 | 4 · 15 lignes : question / première action / résultat suivi, pou | OK (branche non en | tient | `arbeit/profile15.js:20` ; 15 bancs `arbeit/__tests__/profil-*.test.js` (branche c2-equipes désormais fusionnée) |
| §11 | 5 · Lohnbuchhaltung : état de traitement seulement | OK | tient | `arbeit/profile15.js:54` |
| §11 | 6 · Verwaltung : motif privé masqué | OK | tient | `arbeit/profile15.js:49` |
| §11 | 7 · Textes de l'interface en allemand | OK (0 LANGUE) | tient | `arbeit/profile15.js:21` ; `szenario/profile.js` |
| §11 | 9 · Un dossier : un pilote, des contributeurs, un habilité par d | OK | tient | `szenario/profile.js:117` |
| §11 | 11 · Le pilote n'acquiert aucun droit | OK | tient | `szenario/profile.js:135` |
| §11 | 12 · Terminé seulement quand le métier atteste ; « lu » conservé  | OK | tient | `szenario/profile.js:104` ; `arbeit/profile15.js:106` |
| §11 | 13 · Ch. 09 : parc confirme V-R, Disposition l'équipe, hébergemen | OK | tient | `szenario/profile.js:81` ; `szenario/__tests__/profile.test.js:19` |
| §11 | 14 · Le cockpit reçoit les statuts, les dossiers restent chez les | OK | tient | `szenario/profile.js:131` |
| §11 | 15 · Séparer fonction, profil, compte, personne ; plusieurs compt | OK | tient | `szenario/profile.js:25` ; `resilienz/buero.js:7` |
| §11 | 17 · L'absence d'un titulaire ne fait pas disparaître la fonction | OK | tient | `szenario/profile.js:62` ; `szenario/__tests__/profile.test.js:59` |
| §11 | 18 · Liste 1 : tâches dues, délai, dépendance à un chantier | OK | tient | `szenario/profile.js:158` ; `resilienz/buero.js:39` |
| §11 | 19 · Liste 2 : reprises par titulaire restant ou relais habilité | OK | tient | `szenario/profile.js:162` ; `resilienz/buero.js:68` |
| §11 | 20 · Liste 3 : relais autorisé, capacité insuffisante ou inconnue | OK | tient | `szenario/profile.js:166` ; `resilienz/buero.js:57` |
| §11 | 23 · Si seules des lignes du catalogue sont connues, les afficher | OK | tient | `szenario/profile.js:159` ; `resilienz/buero.js:59` |
| §11 | 24 · Une durée ne se déduit pas d'un nombre de règles | OK | tient | `szenario/profile.js:146` ; `resilienz/buero.js:11` |
| §11 | 26 · Début, fin, domaine, droits, liste de dossiers | OK | tient | `szenario/profile.js:186` |
| §11 | 27 · Cas transférables, exclus, délais | OK | tient | `szenario/profile.js:194` |
| §14/15 | Référence unique de décision (scénario ↔ métier ↔ preuve ↔ économie), enregistrements rest | OK | tient | `dossier/entscheidung.js:54` ; `dossier/entscheidung.js:5` |
| §14/15 | Mandat : objet, responsable, objectif, engagements protégés, périmètre, validité | OK | tient | `dossier/entscheidung.js:77` |
| §14/15 | État de départ : versions, lecture manquante, unités, date de référence | OK | tient | `dossier/entscheidung.js:80` |
| §14/15 | Variantes : hypothèses, solutions rejetées et motifs, impacts, coûts et réserves | OK | tient | `dossier/entscheidung.js:100` |
| §14/15 | Choix : variante, auteur habilité, approbation, délai d'opposition, limite de coût, change | OK | tient | `dossier/entscheidung.js:110` ; `dossier/entscheidung.js:117` |
| §14/15 | Exécution : opérations, module, dépendances, identité de requête, réponse métier | OK | tient | `dossier/entscheidung.js:142` |
| §14/15 | Vérification : état relu, preuves manquantes, attendu/observé, horizon | OK | tient | `dossier/entscheidung.js:219` |
| §14/15 | Suite : incidents résiduels, reprise, correction, leçon, lien économique | OK | tient | `dossier/entscheidung.js:225` |
| §14/15 | Chaque opération : préparatoire / réversible / accord / irréversible ; ordre « confirmatio | OK | tient | `dossier/entscheidung.js:130` ; `dossier/entscheidung.js:135` ; `dossier/entscheidung.js:153` |
| §14/15 | Exercice → variante → proposée → autorisée ; refusée/expirée ; revalidation ; changement d | OK | tient | `dossier/entscheidung.js:23` ; `dossier/entscheidung.js:88` |
| §14/15 | Un exercice abandonné ne laisse aucun effet métier | OK | tient | `dossier/entscheidung.js:35` ; `dossier/entscheidung.js:76` |
| §14/15 | Un scénario retenu décrit exactement les effets autorisés et conserve l'identité de chaque | OK | tient | `dossier/entscheidung.js:112` ; `dossier/entscheidung.js:148` |
| §14/15 | 1. Relire objets, droits courants, disponibilités concurrentes | OK | tient · preuve recalée | `ausfuehrung/vorpruefung.js:40-46` ; droits `tore.js:95`, `:109` (`ausfuehren.js` n'a que 92 lignes : « :142 » faux) |
| §14/15 | 2. Comparer versions, recalculer ; prix/date/personne/repli invalide l'autorisation | OK | tient | `ausfuehrung/vorpruefung.js:17` ; `ausfuehrung/vorpruefung.js:43` ; `ausfuehrung/vorpruefung.js:48` |
| §14/15 | 3. Montrer les écarts, garder les actions valides ; changement sans effet → pas de nouvell | OK | tient | `ausfuehrung/vorpruefung.js:50` ; `ausfuehrung/vorpruefung.js:67` |
| §14/15 | 5. Porte habituelle du module, réponse enregistrée, étapes dépendantes vérifiées | OK | tient · preuve recalée | `ausfuehrung/ausfuehren.js:35-36` (mains injectées = portes), `:78` (réponse enregistrée) |
| §14/15 | Appel sans réponse ≠ échec ; vérifier avant de répéter ; sans clé de requête → vérificatio | OK | tient · preuve recalée | `ausfuehrung/ausfuehren.js:11-12`, `:46-50` (`nachsehen`, « unbekannt » → humain) ; `dossier/entscheidung.js:182` |
| §14/15 | Voiture gardée, logement échoué → suites suspendues, autre lit proposé | OK | tient · preuve recalée | `ausfuehrung/wiederaufnahme.js:38-52` `teilStand` (le fichier a 74 lignes) ; `dossier/entscheidung.js:189-204` |
| §14/15 | Renoncement : annulable ? coût ? autorisation ? | OK | tient · preuve recalée | `ausfuehrung/wiederaufnahme.js:65` `verzichten` ; `dossier/entscheidung.js:207-216` |
| §14/15 | Annulation = nouvelle opération documentée ; correction explicite pour l'irréversible ; bo | OK | tient · preuve recalée | `ausfuehrung/wiederaufnahme.js:11`, `:26` `wasRueckgaengig`, `:50-51` (`stornos`, `bleibt`) ; `dossier/entscheidung.js:210`, `:214` |
| §14/15 | 765 entrées, 661 automatiques, 104 conservées = politique, pas activité du jour | OK | tient | `autonomie/katalog.js:3` ; `autonomie/niveau4.js:70` |
| §14/15 | Neuf familles et leur lecture | OK | tient | `autonomie/niveau4.js:23` |
| §14/15 | 104 = 52 Projekte + 38 réglage propre + 14 paie | OK | tient | `autonomie/niveau4.js:36` ; `autonomie/niveau4.js:52` |
| §14/15 | Paie humaine au niveau 1 | OK | tient | `autonomie/niveau4.js:55` ; `autonomie/zulaessigkeit.js:42` ; `autonomie/zulaessigkeit.js:104` |
| §14/15 | Vue personnelle : titre seul pour paie/argent | OK | tient | `autonomie/niveau4.js:107` |
| §14/15 | Écran (GF) | OK | tient | `ansicht/nutzen/V2Nutzen.jsx:21` ; `ansicht/nutzen/V2Nutzen.jsx:55` |
| §14/15 | Niveaux 1–5 et comportement ; 1–2 proposition, 3 accord, 4–5 action sous conditions | OK | tient | `autonomie/zulaessigkeit.js:33` ; `autonomie/zulaessigkeit.js:56` ; `ausfuehrung/tore.js:117` |
| §14/15 | Niveau 5 : disponibilité, bornes, version antérieure | OK | tient | `autonomie/zulaessigkeit.js:34` ; `autonomie/zulaessigkeit.js:64` ; `autonomie/zulaessigkeit.js:77` |
| §14/15 | Origine du niveau effectif affichée (échelle Netz distincte) | OK | tient | `autonomie/zulaessigkeit.js:67` |
| §14/15 | Ordre de vérification 1–6 | OK | tient | `ausfuehrung/tore.js:2` ; `ausfuehrung/tore.js:95` ; `autonomie/zulaessigkeit.js:99` |
| §14/15 | Clés `zwilling:autopilot_1214`, `autopilot:<code>_1214`, zentral/projekte propre réglage | OK | tient | `ausfuehrung/tore.js:22` ; `autonomie/zulaessigkeit.js:22` |
| §14/15 | Règle illisible → suspension de la nouvelle automatisation | OK | tient | `ausfuehrung/tore.js:104` ; `autonomie/zulaessigkeit.js:148` |
| §14/15 | Lexoffice jamais automatique (20261214160200), pas d'attente 72 h | OK | tient | `ausfuehrung/tore.js:101` ; `ausfuehrung/nachweis.js:92` |
| §14/15 | Paie : aucune autorisation ne s'y propage | OK | tient | `ausfuehrung/tore.js:100` |
| §14/15 | Relance planning : dernière relance datée, réponse, échéance ; une relance ne résout rien | OK (moteur) | tient | `ausfuehrung/nachweis.js:46` ; `gedaechtnis/beweis.js:124` |
| §14/15 | Échange : « accepté · à inscrire » jusqu'à relecture du plan | OK | tient | `ausfuehrung/wirkung.js:56` |
| §14/15 | Covoiturage : 4 états + invalidation | OK | tient | `ausfuehrung/wirkung.js:69` |
| §14/15 | Constat et justificatif : identité, version, validation, vacations couvertes | OK (moteur) | tient | `ausfuehrung/nachweis.js:72` |
| §14/15 | Justificatif carburant : autorisation humaine, réponse, rapprochement, rien depuis une sim | OK (moteur) | tient | `ausfuehrung/nachweis.js:92` |
| §14/15 | Tableau fictif 12/10/9/6/4 ; tentatives ≠ dossiers | OK | tient | `ausfuehrung/wirkung.js:39` ; `gedaechtnis/beweis.js:26` |
| §14/15 | Surveillance par domaine ; ce qui tourne navigateurs fermés ; suspension | OK | tient | `ansicht/ueberwachung/modell.js:23` ; `V2Ueberwachung.jsx:30` ; `ansicht/V2Selbst.jsx:3-7` ; `ausfuehrung/nachweis.js:125-140` |
| §14/15 | Une variante mêle rappel admissible, réservation sous accord, transfert interdit | OK | tient | `ausfuehrung/nachweis.js:105-118` |
| §14/15 | Six niveaux de preuve et leur formulation | OK | tient | `gedaechtnis/beweis.js:15` ; `gedaechtnis/beweis.js:46` |
| §14/15 | Exemple 75 h : 39 + 8 confirmées, 28 ouvertes, 47 mesurées, aucune attribution | OK | tient | `gedaechtnis/beweis.js:89` ; `gedaechtnis/__tests__/beweis.test.js:103` |
| §14/15 | Q6 : +1 faux / −1 aligné ; donnée absente ≠ zéro | OK | tient | `gedaechtnis/wochen.js:4` ; `gedaechtnis/wochen.js:71` ; `gedaechtnis/__tests__/wochen-q6.test.js` |
| §14/15 | 1. Lundi ISO + année, périmètre, maillon, définition, dénominateur ; changements de site/p | OK | tient | `gedaechtnis/wochen.js:33` ; `gedaechtnis/wochen.js:120` ; `gedaechtnis/wochenLauf.js:67` |
| §14/15 | 2. Jointure semaine+périmètre, paires incomplètes écartées, zéros gardés, exclusions expli | OK | tient | `gedaechtnis/wochen.js:14` ; `gedaechtnis/wochen.js:46` |
| §14/15 | 3. Minimum 4 sur paires alignées, seuil 0,50, 12 semaines ; constante → non mesurable | OK | tient | `gedaechtnis/wochen.js:25` ; `gedaechtnis/wochen.js:110` ; `gedaechtnis/voreinstellung.js` |
| §14/15 | 4. « 4 semaines communes sur 6 · association négative · échantillon limité » ; aucun chang | OK | tient | `gedaechtnis/wochen.js:110` |
| §14/15 | 5. Décalage d'une semaine comme hypothèse annoncée avant calcul | OK | tient | `gedaechtnis/wochenLauf.js:53` |
| §14/15 | 6. Recalcul avec version de méthode, suggestions à réexaminer, ancienne trace, responsable | OK | tient | `gedaechtnis/wochen.js:139` ; `gedaechtnis/wochen.js:196` ; `gedaechtnis/wochenLauf.js:28` |
| §14/15 | Écran (Ergebniskontrolle) | OK | tient | `ansicht/ergebnis/V2Ergebniskontrolle.jsx` |
| §14/15 | Question, incident, conditions, action, exclus, évaluables, défavorables, effet + dispersi | OK | tient | `gedaechtnis/lektion.js:22` |
| §14/15 | Non clôturé / sans donnée ≠ succès | OK | tient | `gedaechtnis/lektion.js:31` |
| §14/15 | Exemple départs de nuit ; période moins chargée ; jamais retarder pour un groupe témoin | OK | tient | `gedaechtnis/lektionPruefung.js:21` |
| §14/15 | Seuil : rejoué → observé → adoption par les niveaux ; ancienne valeur gardée | OK | tient | `gedaechtnis/lektion.js:55` |
| §14/15 | Six demandes types reconnues, calcul attendu nommé | OK | tient | `gedaechtnis/assistent.js:19` ; `gedaechtnis/assistent.js:39` |
| §14/15 | Le moteur produit les chiffres ; l'assistant n'invente ni disponibilité, ni qualification, | OK | tient | `gedaechtnis/assistent.js:49` |
| §14/15 | Question / exercice / application = trois intentions ; même circuit d'autorisation | OK | tient | `gedaechtnis/assistent.js:18` ; `gedaechtnis/assistent.js:31` ; `gedaechtnis/assistent.js:66` |
| §14/15 | Exemple « recruter 53 » : déficit, postes contrôlés par bloc, contrôle commun, bouton, hyp | OK | tient | `gedaechtnis/einstellen.js:19` ; `anschluss/assistent.js:84` |
| §18/20 | R01 · Une seule ressource affectable, un poste non couvert et deux | vorhanden — vert U | tient | `l0/__tests__/sechs-versuche.test.js:56` ; `personal/__tests__/motor.test.js:9` ; `personal/__tests__/motor.test.js:10` |
| §18/20 | R02 · Même minimum de postes non couverts. À égalité, la règle de  | vorhanden — vert U | tient | `ziel/__tests__/ziel.test.js:238` ; `ressourcen/__tests__/r-c-ressourcen.test.js:144` ; `resilienz/__tests__/stoerung09.test.js:27` |
| §18/20 | R03 · Une seule affectation simultanée admissible. La capacité en  | vorhanden — vert U | tient | `personal/__tests__/motor.test.js:9` ; `personal/__tests__/motor.test.js:42` |
| §18/20 | R04 · Même application de la règle de repos que pour des intervall | vorhanden — vert U | tient | `personal/__tests__/fragen.test.js:30` ; `personal/__tests__/motor.test.js:145` ; `recette/__tests__/rejeu-1218.test.js:22` |
| §18/20 | R05 · Instants, durée et affichage local cohérents, y compris pour | vorhanden — vert U | tient | `kern/__tests__/kern.test.js:52` ; `kern/__tests__/kern.test.js:57` ; `resilienz/__tests__/ruptur.test.js:120` |
| §18/20 | R06 · 20 nuitées nécessaires, une couverte et 19 à traiter si aucu | vorhanden — vert U | tient · ligne décalée | `l0/__tests__/sechs-versuche.test.js:144` (titre « ② L0 R06 » ; +2 à +4 lignes, C2-CITATIONS 380c901d96) |
| §18/20 | R08 · Usage simultané refusé. Retour, transfert et contrôles pris  | vorhanden — vert U | tient | `ressourcen/__tests__/r-c-ressourcen.test.js:55` ; `resilienz/__tests__/stoerung09.test.js:186` |
| §18/20 | R09 · Tous les passagers concernés sont retrouvés et la nouvelle c | vorhanden — vert U | tient | `ressourcen/__tests__/r-c-ressourcen.test.js:68` ; `resilienz/__tests__/stoerung09.test.js:200` |
| §18/20 | R10 · 16 h exposées, gain de chaque action isolée nul, gain conjoi | vorhanden — vert U | tient | `ziel/__tests__/ziel.test.js:209` ; `ziel/__tests__/ziel.test.js:216` ; `dossier/__tests__/segmente.test.js:75` |
| §18/20 | R11 · Identités et preuves séparées. Toute association ambiguë est | vorhanden — vert U | tient | `dossier/__tests__/dossier.test.js:82` ; `dossier/__tests__/lesen.test.js:57` ; `dossier/__tests__/lesen.test.js:83` |
| §18/20 | R12 · Totaux de 320 €, 465 € et 545 €. Les 145 € marginaux de P1 s | vorhanden — vert U | tient | `ziel/__tests__/ziel.test.js:14` ; `resilienz/__tests__/stoerung09.test.js:12` |
| §18/20 | R13 · Renforts à 720 € pour A+B, option A+B+C à 865 € sous les con | vorhanden — vert U | tient | `ziel/__tests__/ziel.test.js:91` ; `ziel/__tests__/ziel.test.js:112` ; `resilienz/__tests__/stoerung09.test.js:73` |
| §18/20 | R14 · Variante conditionnelle. Statut prêt refusé jusqu’à preuve s | vorhanden — vert U | tient | `ziel/__tests__/ziel.test.js:164` ; `dossier/__tests__/dossier.test.js:123` |
| §18/20 | R15 · Invalidation des actions dépendantes et conservation de A+B. | vorhanden — vert U | tient | `ziel/__tests__/ziel.test.js:91` ; `ziel/__tests__/ziel.test.js:106` ; `ausfuehrung/__tests__/ausfuehren.test.js:103` |
| §18/20 | R16 · Une seule réservation métier valide, un conflit expliqué et  | vorhanden — vert U | tient | `ausfuehrung/__tests__/ausfuehren.test.js:47` ; `recette/__tests__/r7-staging-szenarien-pglite.test.js:42` ; `recette/__tests__/r7-staging-szenarien-pglite.test.js:55` |
| §18/20 | R17 · Dossier partiel, véhicule conservé, solution de reprise et a | vorhanden — vert U | tient | `dossier/__tests__/entscheidung.test.js:118` ; `ausfuehrung/__tests__/ausfuehren.test.js:16` ; `resilienz/__tests__/stoerung09.test.js:169` |
| §18/20 | R18 · Relire l’état et réutiliser l’identité de demande. Aucun sec | vorhanden — vert U | tient | `dossier/__tests__/entscheidung.test.js:95` ; `ausfuehrung/__tests__/ausfuehren.test.js:76` ; `recette/__tests__/r7-staging-szenarien-pglite.test.js:42` |
| §18/20 | R19 · Surcoût de 15 €, nouveau total de 480 €, vérification du man | vorhanden — vert U | tient | `ziel/__tests__/ziel.test.js:91` ; `ziel/__tests__/ziel.test.js:129` ; `dossier/__tests__/entscheidung.test.js:58` |
| §18/20 | R20 · Même décision partagée, statut réel relu, aucun crédit donné | vorhanden — vert U | tient | `ausfuehrung/__tests__/ausfuehren.test.js:143` ; `recette/__tests__/r7-staging-szenarien-pglite.test.js:42` |
| §18/20 | R21 · L’écart diminue. L’action proposée reste sans preuve d’exécu | vorhanden — vert U | tient | `ausfuehrung/__tests__/wirkung.test.js:11` ; `gedaechtnis/__tests__/beweis.test.js:50` |
| §18/20 | R22 · Un dossier commun, un seul geste par résultat attendu, notif | vorhanden — vert U | tient | `dossier/__tests__/segmente.test.js:110` |
| §18/20 | R23 · « À vérifier » ou « hors période de validité ». Une résoluti | vorhanden — vert U | tient | `recette/__tests__/rejeu-1218.test.js:39` |
| §18/20 | R24 · L’état historique demeure visible avec la connaissance d’alo | vorhanden — vert U | tient | `gedaechtnis/__tests__/beweis.test.js:164` ; `gedaechtnis/__tests__/beweis.test.js:187` |
| §18/20 | R25 · Justification des imputations, traitement de l’avoir et abse | vorhanden — vert U | tient | `recette/__tests__/rejeu-1218.test.js:55` |
| §18/20 | R26 · État personnel précis. Aucun message global laissant croire  | vorhanden — vert U | tient | `recette/__tests__/recette.test.js:106` |
| §18/20 | R27 · Afficher les confirmations, qualifier la source manquante et | vorhanden — vert U | tient | `recette/__tests__/rejeu-1218.test.js:84` |
| §18/20 | R28 · Aucun résultat tardif de l’ancienne période affiché sous la  | vorhanden — vert U | tient | `recette/__tests__/rejeu-1218.test.js:95` ; `recette/__tests__/terrain-recette-1218-chromium.test.js:219` ; `recette/__tests__/terrain-recette-1218-chromium.test.js:275` |
| §18/20 | R29 · Distribution, charge, droits, tâches sans relais et échéance | vorhanden — vert U | tient | `resilienz/__tests__/buero.test.js:37` ; `resilienz/__tests__/buero.test.js:48` ; `resilienz/__tests__/buero.test.js:67` |
| §18/20 | R30 · Au prochain accès ou geste, contrôle des droits et retrait d | vorhanden — vert U | tient | `recette/__tests__/r30-relais-1218.test.js:30` ; `recette/__tests__/r30-relais-1218.test.js:31` ; `recette/__tests__/r30-relais-1218.test.js:41` |
| §18/20 | R31 · Seule la conséquence autorisée est fournie. Le motif reste p | vorhanden — vert U | tient | `recette/__tests__/recette.test.js:123` |
| §18/20 | R32 · Détail masqué ou agrégé. Aucun montant de paie reconstituabl | vorhanden — vert U | tient | `recette/__tests__/recette.test.js:130` |
| §18/20 | R33 · Parcours historique préservé. Aucun nouveau geste automatiqu | vorhanden — vert U | tient | `ausfuehrung/__tests__/ausfuehren.test.js:122` ; `autonomie/__tests__/zulaessigkeit.test.js:158` ; `recette/__tests__/r33-recette-pglite.test.js:64` |
| §18/20 | R34 · Montants et unités lisibles, accès aux commandes, retour au  | vorhanden — vert U | tient | `recette/__tests__/r34-ecrans-chromium.test.js:138` ; `recette/__tests__/r34-ecrans-chromium.test.js:141` ; `recette/__tests__/r34-ecrans-chromium.test.js:178` |
| §18/20 | R35 · Les contrôles annoncés comme permanents continuent, ou leur  | vorhanden — vert U | tient | `recette/__tests__/rejeu-1218.test.js:116` ; `recette/__tests__/r7-staging-szenarien-pglite.test.js:111` |
| §18/20 | R36 · Meilleure variante déjà vérifiée clairement qualifiée, ou ab | vorhanden — vert U | tient | `recette/__tests__/rejeu-1218.test.js:136` |
| §18/20 | R37 · Une seule affectation possible, un poste manquant, même si l | vorhanden — vert U | tient | `l0/__tests__/sechs-versuche.test.js:56` ; `l0/__tests__/sechs-versuche.test.js:72` ; `personal/__tests__/motor.test.js:9` |
| §18/20 | R38 · Y sur A et X sur B. Les deux postes sont pourvus sans renfor | vorhanden — vert U | tient · ligne décalée | `l0/__tests__/:78` (titre « ② L0 R38 » ; +2 à +4 lignes, C2-CITATIONS 380c901d96) |
| §18/20 | R39 · Deux postes manquants dans les deux présentations. Le nombre | vorhanden — vert U | tient · ligne décalée | `l0/__tests__/:87` (titre « ② L0 R39 » ; +2 à +4 lignes, C2-CITATIONS 380c901d96) |
| §18/20 | R40 · Deux jours-personnes théoriques, aucune équipe complète sur  | vorhanden — vert U | tient · ligne décalée | `l0/__tests__/:113` (titre « ② L0 R40 » ; +2 à +4 lignes, C2-CITATIONS 380c901d96) |
| §18/20 | R41 · Lundi est possible avant restriction. Le mardi reste sans so | vorhanden — vert U | tient · ligne décalée | `l0/__tests__/:117` (titre « ② L0 R41 » ; +2 à +4 lignes, C2-CITATIONS 380c901d96) |
| §18/20 | R42 · 1 nuit couverte sur 5 dans le premier cas. Aucune contributi | vorhanden — vert U | tient | `ressourcen/__tests__/r-c-ressourcen.test.js:152` ; `ressourcen/__tests__/r-c-ressourcen.test.js:155` ; `ressourcen/__tests__/r-c-ressourcen.test.js:161` |
| §18/20 | R43 · Aucun lit attribué deux fois. L’annulation est exclue. Capac | vorhanden — vert U | tient | `ressourcen/__tests__/r-c-ressourcen.test.js:152` ; `ressourcen/__tests__/r-c-ressourcen.test.js:182` ; `dossier/__tests__/lesen.test.js:57` |
| §18/20 | R44 · Toujours 8 h distinctes. Respectivement 2 et 1 causes. Dans  | vorhanden — vert U | tient · ligne décalée | `l0/__tests__/:168, :173` (titre « ② L0 R44 » ; +2 à +4 lignes, C2-CITATIONS 380c901d96) |
| §18/20 | R45 · 8 h menacées initialement. Deux heures rétablies si fraction | vorhanden — vert U | tient · ligne décalée | `l0/__tests__/:177` (titre « ② L0 R45 » ; +2 à +4 lignes, C2-CITATIONS 380c901d96) |
| §18/20 | R46 · Les 4 paires S2–S5 donnent −1 dans les deux ordres. Aucun si | vorhanden — vert U | tient · ligne décalée | `l0/__tests__/:205` (titre « ② L0 R46 » ; +2 à +4 lignes, C2-CITATIONS 380c901d96) |
| §18/20 | R47 · Zéro conservé, absence exclue après rapprochement, année res | vorhanden — vert U | tient · ligne décalée | `l0/__tests__/:212` (titre « ② L0 R47 » ; +2 à +4 lignes, C2-CITATIONS 380c901d96) |
| §18/20 | R48 · Deux demandes donnent un manque de 2. Une retransmission tec | vorhanden — vert U | tient | `ressourcen/__tests__/r-c-ressourcen.test.js:206` ; `ressourcen/__tests__/r-c-ressourcen.test.js:208` ; `ressourcen/__tests__/r-c-ressourcen.test.js:215` |
| §18/20 | R49 · Réutilisation admise seulement si les unités sont en état et | vorhanden — vert U | tient | `ressourcen/__tests__/r-c-ressourcen.test.js:206` ; `ressourcen/__tests__/r-c-ressourcen.test.js:245` |
| §18/20 | R50 · Sous correctif, admissibilité liée à la preuve, exclusion ju | vorhanden — vert U | tient | `recette/__tests__/rejeu-1218.test.js:178` |
| §18/20 | R51 · 69 h à examiner, 75,4 % de confirmation. Annulations retrouv | vorhanden — vert U | tient | `ansicht/lage/__tests__/lage-voll-1218.test.jsx:117` ; `ansicht/lage/__tests__/lage-voll-1218.test.jsx:118` ; `zeit/__tests__/zeit.test.js:32` |
| §18/20 | R52 · Dates, base et dernier maillon visibles. Les deux pourcentag | vorhanden — vert U | tient | `ansicht/lage/__tests__/lage-voll-1218.test.jsx:117` ; `ansicht/lage/__tests__/lage-voll-1218.test.jsx:126` ; `l0/__tests__/messung.test.js:53` |
| §18/20 | R53 · 24 % arrondis et 133 journées ouvertes. Distinguer celles dé | vorhanden — vert U | tient | `ansicht/libellen/__tests__/libellen-1218.test.jsx:30` ; `ansicht/libellen/__tests__/libellen-1218.test.jsx:110` ; `recette/__tests__/rejeu-1218.test.js:192` |
| §18/20 | R54 · Le total initial reste inconnu. Ensuite le sous-total connu, | vorhanden — vert U | tient | `ansicht/libellen/__tests__/libellen-1218.test.jsx:37` ; `ansicht/libellen/__tests__/libellen-1218.test.jsx:115` ; `ansicht/libellen/__tests__/libellen-1218.test.jsx:150` |
| §18/20 | R55 · Aucun zéro fictif. Les écarts de −4, −10 et −18 h sont étiqu | vorhanden — vert U | tient · ligne décalée | `zeit/__tests__/zeit.test.js:201` (titre « 13.5 / R55 ») |
| §18/20 | R56 · 765 entrées de catalogue, zéro exécution initiale. Deux rela | vorhanden — vert U | tient | `dossier/__tests__/entscheidung.test.js:108` ; `ausfuehrung/__tests__/wirkung.test.js:25` ; `autonomie/__tests__/zulaessigkeit.test.js:138` |
| §18/20 | R57 · Statut « accepté · à inscrire », conflit relu et nouvelle vé | vorhanden — vert U | tient | `ausfuehrung/__tests__/wirkung.test.js:49` |
| §18/20 | R58 · Dernière analyse et déclencheur indiqués. Recalcul après cha | vorhanden — vert U | tient | `ausfuehrung/__tests__/wirkung.test.js:57` |
| §18/20 | R59 · Aucune transmission automatique des justificatifs carburant. | vorhanden — vert U | tient | `ausfuehrung/__tests__/tore.test.js:72` ; `autonomie/__tests__/zulaessigkeit.test.js:101` |
| §18/20 | R60 · P1 à 480 €, dépassement 10 €, hausse 15 €. Repli à 320 € ou  | vorhanden — vert U | tient | `ziel/__tests__/ziel.test.js:91` ; `ziel/__tests__/ziel.test.js:150` ; `dossier/__tests__/entscheidung.test.js:58` |
| §18/20 | L0 · R01, R04, R06, R07, R10, R26–R27, R44–R47, R50–R55 | vorhanden | tient | relu (sans ligne citée) |
| §18/20 | L1+L2 · R01–R14, R16, R37–R45, R48–R50 | vorhanden | tient | relu (sans ligne citée) |
| §18/20 | L3 · R20, R26–R30, R34, R51–R55 | vorhanden | tient | relu (sans ligne citée) |
| §18/20 | L4+L5 · R10–R15, R19, R36, R40–R43, R60 | vorhanden | tient | relu (sans ligne citée) |
| §18/20 | L6 · R20–R25, R31–R32, R46–R47, R54–R56 | vorhanden | tient | relu (sans ligne citée) |
| §18/20 | L7 · R15–R23, R29–R35, R56–R60 | vorhanden | tient | relu (sans ligne citée) |
| §18/20 | Période de référence, populations comparables · `src/modules/v2/gedaechtnis/nutzen.js:33,59` ; `messen/indik | vorhanden | tient | `gedaechtnis/nutzen.js:33` ; `messen/indikatoren.js:189` |
| §18/20 | 10 indicateurs (faux « prêts » … facilité de décision) · `gedaechtnis/nutzen.js:16-25` (10 lignes) ; calculs ` | vorhanden (non ret | tient | `gedaechtnis/nutzen.js:16` ; `messen/indikatoren.js:45` |
| §18/20 | Conditions de sortie (5) · `messen/ausgang.js:10-23` (C2-NUTZEN) | vorhanden (non ret | tient | `messen/ausgang.js:10` |
| §18/20 | « Les objectifs chiffrés seront fixés après la première mesure fiable » · fiche `concept-v2-messen-1219.md` :  | vorhanden | tient | `docs/schalter/concept-v2-messen-1219.md` |
Chapitres non prioritaires (§00/01, §06, §08, §13 : 135 « ok ») : contrôle mécanique seulement (fichier présent, ligne existante, texte relu en
diagonale). Seul écart : les 4 lignes de §08.5 ci-dessus (preuve recalée, la règle tient).

## BESOIN

**Côté compte 2 (INTEGRATION)** — rouvre les 6 écarts de §07 :
1. Fusionner `reprise/c2-solveur-1219` @ fb0329a48d (merge-tree propre sur l'intégration) et `reprise/c2-solveur-schnell-1219` @ 059a6eb9b8
   (conflits seulement dans les 2 générés : régénérer par `scripts/zwilling-fichen-index.mjs` et `scripts/messung-schalter-manifest.mjs`) ;
   `c2-perf-1219` est contenu dans les deux. Rejouer leurs bancs « même sortie » (personal, szenario : aktiviert). Puis retirer les 6 `.fails`
   de `auditreste/__tests__/audit-revue-1219.test.js`.

**BESOIN COMPTE 1** — les 39 points sans trace ci-dessus (rappel ; aucun n'est corrigeable côté c2 : zones interdites, épingles, moteurs aktiviert, migrations).
Les plus visibles pour l'utilisateur : 04-05 n° 3 (phrase « automatisch an Lexoffice » encore dans `geldAutopilot1214.js:50`),
14-15 n° 5 (Projekte change de niveau par « für alle Bereiche » sans accord explicite), 02-03 n° 3 (annulations et anomalie non affichées dans la Lage).

Lohn/Projekte : manuell, auf Wunsch des Chefs — aucun fichier de paie ouvert, aucun projet automatisé.
