# AUDIT PROFOND — concept V2 §16 (architecture de transition) · fenêtre V2 · 18.12.2026

Concept : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` de `origin/reprise/pose-1217-l` (lignes citées : l. NNN).
Code : pose l (`21031e1076`). Lu ligne par ligne ; chaque phrase du concept → son code, ou l'écart. **§16.5 (droits,
confidentialité, audit) n'est pas traité ici : il est chez QUELLEN.**

Classes, comme l'audit TERRAIN :
- **OUBLI** : le concept le demande, le code l'a presque, un détail manque.
- **ERREUR** : le code dit ou fait autre chose que ce qu'il annonce.
- **MANQUE** : rien dans le code.
- **Couvert** : trouvé, avec la preuve.

Corrigé ici sous la clé `concept:v2_audit16_1218` (AUS) ; banc `src/modules/v2/anschluss/__tests__/audit16-1218.test.js` (11/11, UTC et Berlin).

Méthode des preuves « sans appelant » : on cherche dans `src/` (hors `__tests__`) le nom exporté, ou l'import du dossier. « Aucun appelant »
veut dire que seul un banc l'exécute : le moteur existe, l'app ne s'en sert pas.

## §16.1 Architecture fonctionnelle (l. 1188-1210)

| Concept | Constat | Classe | Où |
|---|---|---|---|
| l. 1191 « Modules métier et événements autorisés » → « Lecture datée et provenance » | Couvert : un lecteur unique prend l'état que l'app a DÉJÀ chargé. Chaque source y est « gelesen » ou « nicht gelesen », avec sa version (empreinte si la source n'en porte pas) et sa raison. Le registre des sources donne pour chacune l'endroit où l'app la tient. | Couvert | `src/modules/v2/anschluss/lesen.js:1-16`, `quellen.js:1-9`, `fingerabdruck.js:1-8` |
| l. 1195 « Objets et relations temporelles ←── File commune et historique » | Objets et relations datés : couverts. La **file commune** (zwilling_fakten, événements du serveur) et l'**historique** (Verlauf) n'entrent pas dans la V2 : aucun fichier de `src/modules/v2` ne lit `zwilling_fakten` ni `lib/verlauf`. Même constat que TERRAIN (A3 : moteur prêt, branchement L1). | MANQUE (→ L1 TERRAIN) | `zeit/zeitachse.js`, `zeit/vertraege.js:41` ; grep `zwilling_fakten`, `lib/verlauf` dans `src/modules/v2` : 0 |
| l. 1197-1201 « État constaté » / « Variantes isolées » | Couvert : l'état constaté est un seul calcul par version (`lauf`) ; une variante est une copie qui n'écrit pas (`ARBEITSSTAENDE.kopie.schreibt = false`). | Couvert | `anschluss/echt.js:66-88`, `zeit/vertraege.js:20-24` |
| l. 1203 « Mêmes règles métier » | Couvert pour la V2 : un seul kern de verdicts pour tous les moteurs. Les règles des métiers (Fuhrpark, Material, Unterkunft, `wochePruefen`) sont **injectées**, pas copiées : la V2 ne les importe pas, car elles tirent la paie. Deux copies avouées : `ressourcen/zuteilung.js` = `paar1215.js`, et la règle des clés dans `ausfuehrung/tore.js`. La seconde est tenue par un banc « mêmes constantes que la source » ; la première n'a pas ce banc. | Couvert / OUBLI (banc d'égalité pour zuteilung) | `anschluss/werkzeugTor.js:1-10`, `ressourcen/zuteilung.js:2-6`, `ausfuehrung/tore.js:13-16` |
| l. 1205 « Faisabilité et comparaison » | Couvert (moteur Personal, recherche commune, Vergleich P0/P1). | Couvert | `personal/motor.js`, `ziel/suche.js`, `anschluss/rechnen.js` (Vergleich P1) |
| l. 1207 « Dossier et choix sous autorisation » | Couvert (dossier d'entrée, portes 14.6, niveaux d'autonomie). | Couvert | `dossier/entscheidung.js`, `ausfuehrung/tore.js`, `autonomie/zulaessigkeit.js` |
| l. 1208 « Opérations métier existantes » | Le moteur d'exécution V2 (`ausfuehren`, `menschAntwort`, `teilStand`, `alternativePlanen`, `wasRueckgaengig`) n'a **aucun appelant** dans l'app. Les actes partent par le Netz / la Vernetzung, ce qui est conforme à 16.2 l. 1222 (« sans dupliquer les exécuteurs »). Le passage « choix V2 → opération métier » n'existe donc pas encore. | MANQUE (lot G1) | import de `v2/ausfuehrung` hors du dossier : seulement `wirkung.js` (textes) et `vorpruefung.js` |
| l. 1209 « Relecture et mesure du résultat » | Couvert à l'écran (Ergebniskontrolle, six Beweisstufen, Wochenkette, Lektion) sur l'exemple ; mesures réelles derrière `concept:v2_echte_daten_1217`. | Couvert | `ansicht/ergebnis/V2Ergebniskontrolle.jsx`, `gedaechtnis/beweis.js`, `gedaechtnis/lektion.js` |

## §16.2 Où construire chaque responsabilité (l. 1214-1223)

| Concept | Constat | Classe | Où |
|---|---|---|---|
| l. 1216 Origine, versions, faits : « état daté et explicite des lecteurs, incluant la réponse absente » | Couvert : « nicht gelesen » par source, jamais un vide ; version par source. `zwilling_fakten` non lu (voir 16.1). | Couvert / MANQUE (fakten) | `anschluss/lesen.js:9-12`, `datenFehlen.js` |
| l. 1217 Commande et besoins : « identité stable du besoin, volume ferme, période, validité et nature de la source » | Couvert par le modèle (demande, chantier, version du besoin ; volumes fermes et exploratoires séparés). | Couvert | `modell/auftrag.js:1-5`, `zeit/vertraege.js:43-49` |
| l. 1218 Candidats : « affectation globale des candidats admissibles avec motifs d'exclusion » | Couvert (moteur Personal : ce que `machbarkeit` ne fait pas ; recherche commune 1 ressource × 1 instant = 1 slot). | Couvert | `personal/motor.js:1-8`, `ziel/suche.js:1-12` |
| l. 1219 Conditions de terrain : « capacités consommées par intervalle et **disponibilité après restitution** » | Capacité par intervalle : couverte (`slotUeberbucht`, recherche commune). **Disponibilité après restitution : absente.** Aucun temps de remise en service (nettoyage d'un lit, retour d'un véhicule, retour de matériel) dans `ressourcen/`, `resilienz/` ou `ziel/`. Le matériel le dit lui-même : « Rückgabe, Prüfung und Transport nicht erfasst ». **Moteur corrigé B2** (clé AUS). Reste : aucun lecteur ne fournit le `nachlauf`. | MANQUE → moteur corrigé ; branchement G4 | `ressourcen/material.js:31` ; `anschluss/audit16.js#slotBelegung` |
| l. 1220 Scénarios : « référence commune, état contrefactuel, comparaison nette, recherche par objectif » | Couvert (même base ou différence signalée ; recherche par objectif). Les briques citées (`leitstand/simulator`, `VergleichPremium`, `impakt`) ne sont pas réutilisées : la V2 a ses moteurs, et `impakt.js` cite 16.2 de son côté. Choix du concept (« à étudier en premier ») : pas un écart. | Couvert | `zeit/vertraege.js:75-79` (`gleicheBasis`), `ziel/suche.js`, `ziel/varianten.js` ; `src/lib/impakt.js:21,68` |
| l. 1221 Chaîne et prévision : « populations mesurées, échéances et dédoublonnage des unités exposées » | Couvert (unités, « nicht gemessen » jamais 0, heures distinctes ; Wochenkette ; rejeu des corrections). | Couvert | `l0/messung.js:1-6`, `zeit/ketteWoche.js`, `gedaechtnis/nachspielen.js:1-16` |
| l. 1222 Attribution et actes : « plan de gestes ordonnés et suivi du résultat, **sans dupliquer les exécuteurs** » | Plan de gestes et portes : couverts. Pas de duplication : la V2 passe par une main injectée (la porte du module). Mais aucune main n'est branchée (voir 16.1 l. 1208). | Couvert / MANQUE (G1) | `ausfuehrung/ausfuehren.js:1-20`, `ausfuehrung/tore.js` |
| l. 1223 Résultat opérationnel et économique : « références entre décision, opération réalisée, quantité et preuve économique » | Moteur couvert (facture, avoir et encaissement par vacation, sans double comptage). Aucune lecture réelle de factures n'y arrive (F8, compte 2, déjà noté par TERRAIN). | Couvert (moteur) | `gedaechtnis/wirtschaft.js:1-10` |

## §16.3 Contrats de données conceptuels (l. 1227-1238)

Les contrats existent en mémoire, sans migration, comme le veut l. 1227 : `zeit/vertraege.js`. Champ par champ contre la colonne « Champs indispensables » :

| Ensemble (l.) | Demandé par le concept, absent du contrat | Règle d'intégrité | Classe | Où |
|---|---|---|---|---|
| Fait (l. 1231) | qualité, visibilité | « une correction renvoie à la valeur remplacée » : couverte (`korrigiert`) | OUBLI → corrigé B1 | `zeit/vertraege.js:26-31` |
| Relation (l. 1232) | multiplicité ; la preuve n'est que la `quelle` | « une relation périmée ne justifie pas une nouvelle affectation » : couverte (`relationGiltAm`). Aucun appelant hors glossaire. | OUBLI → corrigé B1 | `zeit/vertraege.js:33-41` |
| Engagement (l. 1233) | projet, poste, échéance | « volumes fermes et exploratoires séparés » : couverte | OUBLI → corrigé B1 | `zeit/vertraege.js:43-49` |
| Créneau (l. 1234) | temps de remise en service | « somme des réservations ≤ capacité au même instant » : couverte, **sans** remise en service | OUBLI → corrigé B1 + B2 | `zeit/vertraege.js:51-66` |
| Scénario (l. 1235) | hypothèses, variante parente (la parente existe dans `zeitachse.js:191`, pas dans le contrat) | « même base ou différences signalées » : couverte (`gleicheBasis`) | OUBLI → corrigé B1 | `zeit/vertraege.js:68-79` |
| Résultat (l. 1236) | contraintes satisfaites/manquantes, coûts par poste, réserves, incertitudes | « la synthèse se réconcilie avec le détail » : vérifiée pour les **minutes seulement**, pas pour les coûts | OUBLI → corrigé B1 (champs) ; réconciliation des coûts : G5 | `zeit/vertraege.js:81-86` |
| Décision et opération (l. 1237) | réponse, reprise | « reçue deux fois → un seul effet » : couverte (`operationEinmal`) **mais sans appelant** ; l'exécuteur réel repose sur la clé de requête de la porte | OUBLI → corrigé B1 | `zeit/vertraege.js:88-99` ; `ausfuehrung/ausfuehren.js:4-6` |
| Mesure et leçon (l. 1238) | données absentes, événements concurrents, référence économique | « compléter sans réécrire la prévision » : couverte (`messungErgaenzen`) **mais sans appelant** | OUBLI → corrigé B1 | `zeit/vertraege.js:101-108` |

**Vue d'ensemble 16.3.** Hors bancs, les contrats ne sont presque jamais appelés :
- `pruefeRelation`, `pruefeSlot`, `slotUeberbucht`, `pruefeSzenario`, `pruefeResultat`, `operationEinmal`, `messungErgaenzen`, `pruefeMessung` et `neuBewerten` : **aucun appelant** ;
- `pruefeFakt`, `pruefeEngagement`, `pruefeOperation` et `relationGiltAm` : seulement nommés dans le glossaire (`zeit/glossar.js:9-20`).

Les moteurs construisent leurs objets sans passer par ces contrats. Les faire vérifier à l'entrée des moteurs serait le lot G5.

## §16.4 Calcul et performance (l. 1242-1248)

| Concept | Constat | Classe | Où |
|---|---|---|---|
| l. 1242 « contrôle final des disponibilités concurrentes et des droits : la voie métier faisant autorité » | Couvert : la V2 ne décide pas en dernier. Validation juste avant (`vorAnwendung`), porte du module, conflit « belegt » rendu par la porte. | Couvert | `ausfuehrung/vorpruefung.js:1-5`, `ausfuehrung/ausfuehren.js:13-15` |
| l. 1242 « les calculs volumineux doivent pouvoir se poursuivre **sans bloquer la navigation** » | Le calcul est découpé en étapes, avec la main rendue entre deux étapes, mais une étape tourne d'un seul bloc. Mesuré sur une semaine réaliste (30 Baustellen, 148 Schichten) : l'étape « Plan prüfen » bloque **869 ms en médiane, 1133 ms au p95** ; sur une semaine double, 2900 ms au p95. Pendant ce temps la page ne répond pas et « Abbrechen » n'agit pas. | ERREUR (objectif non tenu, mesuré) → lot G2 | `docs/v2-1217/perf/MESSUNG-16-4.md` (table, « längster Block ») ; `anschluss/rechnen.js:37-60` |
| l. 1244 « ne recalculer que les objets potentiellement modifiés ; réutiliser les calculs stables pour une même version » | Réutilisation par version : couverte (cache de 4 entrées par références des sources et par jour ; relecture 2-6 ms). **Recalcul partiel : absent.** Toute source changée relance la semaine entière. `aenderungenErkennen`, `invalidierung`, `neuRechnenNoetig` et `ergebnisGilt` existent mais n'ont **aucun appelant** ; seul `rechnungsId` sert. | OUBLI → lot G2 | `anschluss/echt.js:57-88` ; `anschluss/neuberechnen.js:37,49,71,141` |
| l. 1245 « élargir la recherche aux autres sites… un filtre d'écran ne peut masquer un conflit » | Couvert : le calcul porte toujours sur la semaine entière, J−1 … J+1 ; une vue filtre après coup (`fuerBaustelle`). | Couvert | `anschluss/lage.js:9-10,50` ; `echt.js:63-75` |
| l. 1246 « demande plus récente → ignorer le résultat tardif ; identifiant de calcul et version de sa base » | Couvert : `neueAnfrage` (« veraltet »), `rechnungsId` = empreinte de la base, `kopf.basis` dans chaque Lage. | Couvert | `anschluss/rechnen.js:22-28,54-56` ; `anschluss/lage.js:21-30` |
| l. 1247 « interruption, estimation de progression, réponse partielle explicitement qualifiée » | Couvert : « n von m · … », « Abbrechen », « Teilergebnis: … nicht gerechnet », jamais 0 ; « Weiter rechnen ». Limite : l'interruption n'agit qu'entre deux étapes (voir l. 1242). | Couvert | `anschluss/Fortschritt.jsx:1-8`, `rechnen.js:44-56` |
| l. 1248 « médiane et 95e percentile sur un jeu représentatif ; < 300 ms local ; premier résultat < 5 s » | Mesuré (fichier généré, monde inventé, 20 passages). Premier résultat < 5 s : tenu (1133 ms au p95, semaine réaliste). Interaction locale via le cache < 300 ms : tenu (6 ms). **Mesuré dans Node, pas sur un téléphone** : le banc Chromium ×4 de `scripts/v2-ziel/perf.mjs` couvre la recherche, pas le chemin des écrans. | Couvert / OUBLI (mesure sur appareil → G2) | `scripts/v2-mess/messen.mjs:1-7` ; `scripts/v2-ziel/perf.mjs:1-9` |

## §16.6 Compatibilité et réversibilité (l. 1258-1262)

| Concept | Constat | Classe | Où |
|---|---|---|---|
| l. 1260 « garder les règles métiers dans leurs modules ; adaptateurs de lecture et calculs purs testables sur données fictives » | Couvert : outils des métiers injectés ; moteurs purs ; mondes inventés (`grosseWelt.js`, `_echtWelt.js`). Deux copies de règle, voir 16.1 l. 1203. | Couvert | `anschluss/werkzeugTor.js`, `anschluss/mess/grosseWelt.js:1-5` |
| l. 1260 « comparer les résultats actuels et V2 en parallèle, sans nouvelle écriture, sur la même population » | Couvert : la réponse V1 (`wochePruefen`) est calculée dans le même passage, sur la même semaine, et montrée à côté (`v1`). `schreibt: false`. | Couvert | `anschluss/echt.js:83` (`v1Machbarkeit`) ; `anschluss/lage.js:26` (`v1`) |
| l. 1262 « derrière des interrupteurs identifiés, avec désactivation vérifiée » | Couvert : chaque écran et moteur a sa clé AUS et sa fiche. Bancs AUS octet pour octet (ex. Ergebnis ①, gardes Planspiel ⑦). | Couvert | `docs/schalter/concept-v2-*.md` ; `ansicht/ergebnis/__tests__/ergebnis-1218.test.jsx` |
| l. 1262 « une désactivation retire les nouvelles propositions et empêche les nouveaux départs ; ni annuler une prestation, ni faire disparaître les décisions lancées ; reprise des dossiers ouverts » | Moteur couvert : clé AUS → rien de nouveau ne part, la vérification de ce qui est parti reste possible, rien n'est annulé. **Mais aucun dossier V2 n'est conservé nulle part** (« aucune table V2 », l'appelant garde le dossier « où il veut ») et aucun appelant n'existe : la reprise d'un dossier ouvert après un AUS puis un AN n'a pas de support. Aujourd'hui sans effet, puisque rien ne part par la V2 (16.1 l. 1208). Bloquant dès G1. | MANQUE (avec G1) | `ausfuehrung/ausfuehren.js:8,41-53` |

## §16.7 Raccordements précis (l. 1266-1275)

| Concept | Constat | Classe | Où |
|---|---|---|---|
| l. 1268 Besoins et personnes → consommateurs *Deckung, Machbarkeit, Disposition, projets, Vergleich* | Information nouvelle couverte (poste, candidat stable, motif, certitude). Convergence : seuls les écrans V2, Mein Zwilling et Josan lisent le calcul commun (`VERBRAUCHER`, 3 entrées). Deckung, Disposition et Projekte calculent encore de leur côté, ce qui est voulu pendant la transition (16.6 l. 1260 « en parallèle »). | Couvert (V2) / convergence V1 ouverte → G3 | `anschluss/lage.js:56-60` |
| l. 1269 Chantier hypothétique | Couvert par le moteur (`szenario/neueBaustelle.js`). Consommateur « étude de projet » non branché. | Couvert (moteur) | `szenario/neueBaustelle.js` |
| l. 1270 Ressources : « besoin normalisé, intervalle, quantité consommée, réservation rapprochée et **date de réemploi** » | Tout sauf la date de réemploi (= remise en service, voir 16.2 l. 1219). | OUBLI → B2 (moteur), G4 | `ressourcen/*.js` |
| l. 1271 Impact → *Lage, Ziele, fiches d'alerte, vue personnelle, assistant* | Lage, vue personnelle (Meine Signale) et assistant : couverts par le calcul commun. Ziele et fiches d'alerte : pas dans `VERBRAUCHER`. | Couvert partiel → G3 | `anschluss/lage.js:56-60` |
| l. 1272 Historique : « semaine, périmètre, version, paires retenues et exclues, qualité » | Couvert (Wochenkette, rejeu des corrections, exclusions nommées dans Ergebnis/Lektion). | Couvert | `gedaechtnis/kette.js`, `gedaechtnis/nachspielen.js`, `ansicht/ergebnis/V2Ergebniskontrolle.jsx:131` |
| l. 1273 Action et résultat : « identité du dossier, geste et version, réponse métier, preuve de relecture, résultat à l'échéance » | Moteur couvert (dossier, `schluessel`, `nachsehen`, `wirkung.js`). Pas de branchement (G1). | Couvert (moteur) / MANQUE (G1) | `ausfuehrung/ausfuehren.js`, `ausfuehrung/wirkung.js` |
| l. 1275 « chaque résultat renvoie sa date de référence, sa fenêtre, ses sources manquantes et l'identité de sa variante » | Couvert : `lageKopf` = { datum, von, bis, fehlend, variante, rechnungsId, basis }. | Couvert | `anschluss/lage.js:21-30` |
| l. 1275 « les vues reçoivent uniquement le détail que leur lecteur est autorisé à voir » | Relève de 16.5 (QUELLEN). | — | — |
| l. 1275 « un filtre d'affichage ne libère aucune ressource consommée hors écran » | Couvert (voir 16.4 l. 1245). | Couvert | `anschluss/lage.js:9-10` |

## §16.8 Quand recalculer et quand demander un nouvel accord (l. 1279-1289)

| Concept | Constat | Classe | Où |
|---|---|---|---|
| l. 1281-1285, les 5 lignes du tableau | Moteur couvert, ligne par ligne (`ZEILEN_168`) : changement détecté objet par objet, invalidation minimale (voisins à moins du repos légal, sites en concurrence), accord relu par `vorAnwendung`. **Aucun appelant** de `aenderungenErkennen`, `invalidierung`, `freigabePruefen` ou `ausgangAus` : dans l'app, un changement ne déclenche que le recalcul complet (16.4), jamais la question « nouvel accord ? ». | MANQUE (branchement) → G2 | `anschluss/neuberechnen.js:1-20,27,71,141,211` |
| l. 1279-1285 (doublon) | **Deux** moteurs 16.8 : `zeit/vertraege.js#neuBewerten` (5 cas, sans appelant) et `anschluss/neuberechnen.js` (le plus complet). Leurs noms de lignes diffèrent (`zeit_oder_quali` / `zeit_quali`, `bett_oder_bestand` / `bestand`…). Le premier annonce la règle 16.8 sans être celle qu'on utiliserait. | ERREUR (doublon divergent) → G2 : garder un seul moteur | `zeit/vertraege.js:113-136` ; `anschluss/neuberechnen.js:27` |
| l. 1283 « publier une révision datée ; conserver le constat connu lors de la décision » | Couvert (rejeu : valeur connue à l'instant du choix, corrections postérieures ; piège `geschrieben_am` réécrit traité). | Couvert | `gedaechtnis/nachspielen.js:1-16` |
| l. 1289 « l'essai de concurrence : deux copies de même version ; après la première réservation réelle en recette, la seconde retrouve le conflit à la source » | Couvert pour le **Wochenplan** : PGlite, base entière, deux comptes, la vraie porte `plan_woche_schreiben` avec l'empreinte lue (R16), plus une contre-épreuve. Le script de recette staging existe (`scripts/v2-recette-staging/`). | Couvert (Wochenplan) | `src/modules/v2/recette/__tests__/r7-staging-szenarien-pglite.test.js:1-8,42-55` |
| l. 1289 « une clé de requête protège contre la répétition du même geste » | Couvert (R18 dans le même banc ; `operationEinmal`, `schluessel` de la porte). | Couvert | idem ; `ausfuehrung/ausfuehren.js:4-6` |
| l. 1289 « l'exclusivité de la ressource doit aussi être garantie pour deux demandes **différentes** » | Prouvé pour la semaine de plan (une seule écriture sur la même lecture). **Non prouvé pour un lit, un véhicule ou un article** demandés par deux demandes différentes : aucun banc V2 ne joue deux réservations concurrentes sur une même ressource. | OUBLI → G6 | `recette/katalog.js:63` (R16 = « Deux variantes sur la même unité », prouvé par le banc du plan) |

## Corrigé dans ce lot (clé `concept:v2_audit16_1218`, AUS)

- **B1** (16.3) : `vertragPruefen(art, o)` vérifie aussi les champs du concept qui manquaient (tableau 16.3 ci-dessus).
- **B2** (16.3 Créneau, 16.2 « disponibilité après restitution », 16.7 « date de réemploi ») : `slotBelegung` occupe le créneau jusqu'à la fin de
  la réservation plus sa remise en service. Inconnue : la fin d'origine est gardée et le résultat le compte.
- AUS : exactement les fonctions d'origine de `zeit/vertraege.js` (banc : mêmes objets pour les 8 ensembles, complets ou vides).
- Mutants rouges (6/6) : AUS ignoré (B1), AUS ignoré (B2), un champ du concept oublié, remise en service ignorée, null accepté partout, clé AN par défaut.

## Gros écarts → lots proposés

| Lot | Contenu | Concept | Taille |
|---|---|---|---|
| **G1** | Brancher le passage « choix V2 → opération métier » : une main par geste, la porte du module existante, garder le dossier (où ? une table, ou le Verlauf) pour qu'un AUS puis AN reprenne les dossiers ouverts. | l. 1208, 1222, 1262, 1273 | 8-12 Std., 1 migration probable (persistance du dossier) |
| **G2** | Calcul sans bloquer : sortir « Plan prüfen » du fil principal (Worker) **ou** brancher `aenderungenErkennen` + `invalidierung` pour ne recalculer que les objets touchés ; brancher `freigabePruefen` sur le dossier ouvert ; retirer le doublon `zeit/vertraege.js#neuBewerten` (ou le faire déléguer). Remesurer sur téléphone (Chromium ×4, chemin des écrans). | l. 1242, 1244, 1248, 1281-1285 | 8-10 Std. |
| **G3** | Convergence des consommateurs V1 vers le calcul commun (`VERBRAUCHER`) : Ziele, fiches d'alerte, Deckung, Disposition, Projekte. À la fin de la transition, pas avant (16.6 « en parallèle »). | l. 1268, 1271 | par écran, 2-4 Std. chacun |
| **G4** | Lire le temps de remise en service des ressources (lit, véhicule, matériel : Rückgabe, Prüfung, Transport) et le passer à `slotBelegung` / la recherche commune. | l. 1219, 1234, 1270 | 4-6 Std. (+ donnée métier à définir avec les modules) |
| **G5** | Faire passer les objets des moteurs par les contrats 16.3 (au moins Résultat : réconcilier les **coûts** comme les minutes). | l. 1227-1238 | 3-4 Std. |
| **G6** | Banc de concurrence par ressource : deux demandes différentes sur le même lit, le même véhicule ou le même article (PGlite puis recette staging). | l. 1289 | 3-4 Std. |
| — | Banc d'égalité `ressourcen/zuteilung.js` = `paar1215.js#zuteilen`, comme celui de `tore.js` pour les clés. | l. 1203 | 1 Std. |

## Suite G5 (fenêtre V2, clé `concept:v2_vertraege_echt_1218`, AUS) — les contrats 16.3 sur leurs vrais appelants

Branché :
- **`v2Lage`** (le calcul commun de tous les écrans) porte `vertrag`. Chaque engagement réel de la semaine montrée passe par le contrat
  « Engagement », et chaque source lue par le contrat « Fait », complets (B1). Le résultat donne des comptes par champ, sans nom ni montant.
  Code : `src/modules/v2/anschluss/vertragEcht.js`, `anschluss/lage.js`.
- **`varianteRechnen`** (Vergleich) porte `abgleich` : le total des coûts est recalculé depuis ses postes (règle d'intégrité du Résultat,
  l. 1236). Le résultat est un mot, jamais un montant ; un prix manquant → « nicht gemessen ». Code : `ansicht/vergleich.js`.

Constat sur les engagements réels (monde de banc `_echtWelt.js`, de même forme que l'app) : six champs du contrat ne sont portés par
**aucun** engagement. Ils sont **nicht erfasst**, rien n'est inventé à leur place :

| Champ du contrat 16.3 (l. 1233) | Dans l'app | État |
|---|---|---|
| `nachfrage` (demande) | aucun lien Schicht → Auftrag dans le Wochenplan | nicht erfasst |
| `prioritaet` (priorité) | aucune priorité contractuelle par Schicht | nicht erfasst |
| `kommerziell` (état commercial) | non porté par le Wochenplan | nicht erfasst |
| `projekt` (projet) | non porté par la Schicht (la Baustelle oui) | nicht erfasst |
| `frist` (échéance) | non portée | nicht erfasst |
| `volumen` (volume ferme / exploratoire) | non porté (seuls les postes et l'horaire) | nicht erfasst |

Portés : identité, Baustelle, période, postes (fonctions). Les relier (modell/auftrag.js, Projektierung) est un lot à part ; G5 ne fait que
le dire.

## F30 · Remise en service d'une ressource (compte 2, C2-RESSOURCE-RETOUR, 19.12.2026) — lot G4, partie moteur

Branche `reprise/c2-ressource-retour-1219` (depuis `origin/reprise/pose-1217-l`, avec ce rapport fusionné). Clé `concept:v2_ressource_rueckkehr_1219` (AUS),
fiche `docs/schalter/concept-v2-ressource-rueckkehr-1219.md`, moteur `src/modules/v2/ressourcen/rueckkehr.js`, banc
`src/modules/v2/ressourcen/__tests__/rueckkehr-1219.test.js` (14/14, UTC et Europe/Berlin ; 4 mutants rouges).

**État des lieux (déjà là, non refait)**

| Ressource | Ce qui existait | Où |
|---|---|---|
| Véhicule | Une panne met le véhicule en « werkstatt » et l'Ereignis « erledigt » le remet « verfuegbar », **seulement** sous `business:fz_panne_werkstatt_1213` et seulement au moment du geste. Le lecteur V2 ne voit que le statut du moment : un véhicule réparé alors que la clé était AUS, ou réparé avant la clé, reste « werkstatt » pour la V2. Aucune date de retour d'atelier dans l'app. | `fuhrpark/panneWerkstatt1213.js`, `fuhrpark/repository.js` (panneStatusSetzen), `v2/ressourcen/lesen/fahrzeugeLesen.js:5-7` |
| Matériel | Les retours déjà saisis (Rückgabe, `defekt_erledigt` « repariert ») sont comptés par `artikelStand`. Les pièces encore dehors sur une autre Baustelle : « Rückgabe, Prüfung und Transport nicht erfasst » (R49). | `material/logic.js#artikelStand`, `v2/ressourcen/material.js:31` |
| Personne | Les jours d'absence sont jugés un par un (`abwesenheitAm`, seule l'existence compte) : le calcul la reprend déjà le jour où elle n'est plus absente. Rien ne DIT qu'elle est de retour. | `v2/personal/lesen/personenLesen.js:12-13,69` |
| Créneau | Temps de remise en service sur un créneau : `slotBelegung` (B2 de cet audit), sans lecteur qui fournit le `nachlauf`. | `v2/anschluss/audit16.js` |

**Ajouté (clé AUS)**

| Concept | Ajout | Classe avant → après |
|---|---|---|
| 16.2 l. 1219 « disponibilité après restitution » ; 16.7 l. 1270 « date de réemploi » | `rueckkehrErkennen` : détecte dans les sources déjà lues (lecture seule) le véhicule réparé (statut « werkstatt » posé par une panne « erledigt », la règle même du Fuhrpark), le matériel qui revient (fin du plan sur sa Baustelle + contrôle et transport) et la personne « wieder da » (premier jour non absent après un jour absent). | MANQUE → codiert |
| 16.3 l. 1234 « temps de remise en service » ; 5 l. 309 ; 7.8 l. 555 | Valeurs posées : véhicule 0 min (contrôle au départ, `fuhrpark/logic.js` Werkstatt), matériel 1 Tag (contrôle et transfert, granularité du module Material), personne 0 min. | OUBLI → codiert |
| 16.6 l. 1260 « en parallèle, sans nouvelle écriture » | `mitRueckkehr` : une COPIE des entrées de `fahrzeugePruefen`, `materialPruefen` et des personnes ; la ressource est de nouveau disponible à partir de sa date de retour. Banc : les entrées ne changent pas ; FZ-1 réparé passe « nicht_moeglich » → « bereit » ; 2 Funkgeräte de B servent A le 17.12, pas le 16.12. | — |
| 5 l. 307 « le motif d'absence reste dans le module autorisé » | Texte unique « wieder da ab TT.MM.JJJJ » ; l'objet rendu par le juge d'absence n'est jamais lu (banc : ni type ni motif dans le résultat). | Couvert |
| 16.6 l. 1262 « désactivation vérifiée » | AUS : aucune détection, l'entrée ressort (même référence) ; moteurs aktiviert : même sortie qu'avant ; aucun fichier de l'app n'importe le moteur. | Couvert |

Ce qui ne se détecte pas (dit, pas inventé) : « werkstatt » mis à la main → « In der Werkstatt — Rückkehr nicht gelesen » (jamais libéré) ; pièce dehors sans
jour prévu sur sa Baustelle → « draußen — Rückgabe nicht gelesen ». Logement (lit libéré, nettoyage) : non traité ici (les Belegungen datées le font déjà jour par jour).

**Reste pour le compte 1 (zones du §3)** : brancher `rueckkehrErkennen` + `mitRueckkehr` dans le calcul commun (`v2/anschluss/echt.js`, lecteurs du Fuhrpark :
`fahrzeugeRoh` et `ereignisse`) ; ajouter le type de signal `ressource_zurueck` dans `signale1216/signalPlan.js` (einsatzleiter, fuhrpark ; digest ; 1 Werktag) ;
passer `nachlauf` à `slotBelegung` (B2). Garder la date « erledigt » d'une panne (aujourd'hui seulement dans le Verlauf) donnerait une date de retour exacte.
