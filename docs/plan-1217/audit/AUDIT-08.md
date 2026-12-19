# AUDIT-08 · Le jumeau inversé et la résilience (concept §08)

Fenêtre C2-AUDIT-08 (compte 2, lot F23), 19.12.2026. Branche `reprise/c2-audit-08-1219`, créée depuis `origin/reprise/pose-1217-l` (6a43136fc0).
Concept lu : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` l. 568–627 (8.1 à 8.5), ligne par ligne.
Code lu : `pose-1217-l` (ziel/, resilienz/, szenario/), `reprise/c2-inverse-1219`, `reprise/c2-ecran-choix-1219`, `reprise/c2-krise-1219`, `reprise/c2-integration-1219`, `reprise/c2-maquette-1219`.
Règle §0bis : rien n'a été relancé de ce qui existait ; seuls le banc nouveau et `ziel/__tests__/reinheit.test.js` (dont la cible a grandi d'un fichier) ont tourné.

Registre au départ : 8.1 codiert · 8.2 codiert · 8.3 aktiviert · 8.4 aktiviert · 8.5 codiert.

Verdicts : **ok** = l'exigence est tenue (preuve) · **OUBLI** = rien n'existe · **ERREUR** = le code fait autre chose · **MANQUE** = partiel · **LANGUE** = texte non allemand à l'écran.

## 8.1 · Partir du résultat recherché

| Exigence (concept) | Preuve (fichier:ligne) | Verdict |
|---|---|---|
| Le jumeau inversé répond à « que faudrait-il faire pour atteindre ce résultat ? » | `src/modules/v2/ziel/varianten.js:216` `zielSuche(mandat, zustand)` | ok |
| « Les deux utilisent les mêmes règles et le même état de départ » | même solveur : `ziel/loeser.js`, appelé par `ziel/suche.js:25`, `personal/motor.js:41` (simulateur direct via `szenario/gesamt.js:13`) et `resilienz/ersatz.js:7` ; mais deux formats d'entrée (`zustand` de ziel, `Welt` de szenario) et aucun banc ne rejoue le même état dans les deux sens | MANQUE (non corrigé : lot de banc croisé proposé) |
| Exemple de la direction : chantier supplémentaire sur quatre semaines, engagements confirmés gardés | `ziel/__tests__/_welt4wochen.js` ; `ziel/__tests__/vague2.test.js:62` (rejeu C9, 4 semaines) ; `ansicht/inverse/strategieWelt.js:8` (c2-inverse) | ok |
| « … conserver une solution de repli lors de la nuit la plus tendue » | la perturbation doit être donnée par le mandat (`ziel/mandat.js:53-57`) ; le moteur ne cherche pas lui-même la nuit la plus tendue | MANQUE (non corrigé : voir « Lots proposés ») |
| « Montrer le coût additionnel connu et les éléments qui empêchent encore une réponse ferme » | `varianten.js:140` (`mehrGegenReferenz`), `:142` (`abhaengigkeiten`), `:379-403` (`entscheidendeAnnahmen`) ; banc `ziel.test.js:21`, `:57` | ok |
| Champ « Objectif » (périmètre, volume, date, unité) | `mandat.js:30-37` (`ziel.neue` = engagements, chacun avec segment et postes) ; volume `varianten.js:326` (`zielMinuten`) | ok |
| Champ « Engagements protégés » | `mandat.js:25-29` ; respect : `varianten.js:64`, `:296-305` (solutions rejetées « Verletzt die feste Zusage ») | ok |
| Champ « Leviers admis » (réorganisation, renfort externe, client, location, formation future, autre ressource) | `ziel/schnittstelle.js:33-41` (`HEBEL` : intern, verstaerkung, kunde_aendern, miete, schulung, bett_zukauf, material_zukauf) ; filtre `suche.js:70` | ok |
| Champ « Contraintes » (fonctions indispensables, plafonds approuvés, déplacement, capacités, dates, droits) | postes `pflicht` dans l'engagement ; plafond `mandat.js:46-51` + `kosten.js:50` ; déplacement, capacités, droits : juge R-B/R-C `rbPruefer.js`, sinon `PRUEFER_LIMIT` affiché (`schnittstelle.js:43`) | ok |
| Champ « Robustesse recherchée » | `mandat.js:53-57` ; `varianten.js:154` `uebersteht` ; banc `ziel.test.js:44` | ok |
| Champ « Destinataires » : décideur, confirmateurs, **personnes autorisées à voir les montants** | `mandat.js:59-60` pose la question ; `betraegeSehen` (doc `mandat.js:15`) n'était lu nulle part : tout lecteur du résultat voyait les montants | **OUBLI → corrigé** : `ziel/rahmen.js` `betraegeFuer` (clé `concept:v2_ziel_rahmen_1219`) |
| « Une valeur manquante devient une hypothèse visible ou une question ciblée » | `mandat.js:20-60` (`annahmen`, `fragen`) ; banc `ziel.test.js:259-273` | ok |
| « La proposition la plus utile peut être la demande d'information qui départagera les solutions » | `mandat.js` `fragen[].entscheidet` ; `varianten.js:379-403` (hypothèses qui changent le résultat) | ok |
| Un mandat saisi à l'écran sur les données réelles | écrans `ansicht/choix/Choix.jsx` (c2-ecran-choix) et `ansicht/inverse/StrategieGF.jsx` (c2-inverse) : sur Übungswelt fictive seulement ; `ziel/lesen/realZustand.js:86` existe mais aucun écran ne l'appelle | MANQUE (non corrigé : raccord réel, même famille que F28) |

## 8.2 · Ordre recommandé pour l'arbitrage

| Exigence | Preuve | Verdict |
|---|---|---|
| ① obligations et droits ② engagements fermes ③ volume tenable | `varianten.js:26-33` (`RANGFOLGE`), `:63-65` (`rang`) ; seules les solutions admissibles existent (`suche.js:67-86`) | ok |
| ④ « Préserver la réserve **définie par la direction** » | `rang` compte les ressources de réserve libres (`varianten.js:49`, `:66`) ; aucune réserve fixée par la direction n'existe dans le mandat | **MANQUE → corrigé** : `rahmen.js` `reserveSollPruefen` (défaut 1, source concept 8.1) |
| ⑤ coûts connus puis coûts incertains | `varianten.js:67-70` ; `kosten.js:23-40` (« nicht gemessen », jamais 0) | ok, mais voir ERREUR ci-dessous |
| ⑥ « changements tardifs, **kilomètres, notifications** et charge induite » | `varianten.js:71` : seulement changements + dépendances ouvertes | **MANQUE → corrigé** : `rahmen.js` `aenderungsLast` (personnes à prévenir ; kilomètres « nicht gemessen ») |
| « Le décideur peut choisir la priorité entre économie et réserve » | `ziel/abwaegung.js:50-85` (c2-inverse, pas encore dans la pose) ; écran `ansicht/choix/Choix.jsx:59` (c2-ecran-choix) | ok (en attente de pose) |
| « Le système garde la règle de classement de chaque comparaison » | `abwaegung.js:68-74` (`vergleiche[].kriterium`) | ok (en attente de pose) |
| Cohérence des deux classements : avec `vorrang = reserve` (la proposition), `abwaegen` doit redonner l'ordre de `zielSuche` | `rang` (`varianten.js:66-70`) : réserve = nombre libre, coût = montant connu AVANT la complétude ; `abwaegen` (`abwaegung.js:38-43`) : réserve = d'abord `widersteht`, coût = complétude AVANT montant. Deux variantes « 100 € + 1 prix inconnu » et « 300 € complet » sont classées dans l'ordre inverse par les deux moteurs | **ERREUR** (non corrigée ici : `abwaegung.js` est sur c2-inverse, et `rang` ne doit pas changer de sortie ; voir « BESOIN ») |
| Présenter référence, variante économe, variante résistante | `varianten.js:35`, `:272-287` ; banc `ziel.test.js:16` | ok |
| Deux variantes identiques ne sont pas présentées comme différentes | `varianten.js:280-284` ; banc `ziel.test.js:238-250` | ok |
| Cible impossible : maximum démontré, contraintes, concessions | `varianten.js:326-361` ; banc `ziel.test.js:81` | ok |

## 8.3 · Mesurer la fragilité

| Mesure | Preuve | Verdict |
|---|---|---|
| Remplaçants indépendants (y compris ressources secondaires) | `resilienz/fragilitaet.js:29` `entfernen` (repli indépendant, véhicule, lit) ; banc `resilienz/__tests__/ruptur.test.js:41-42` | ok |
| Point unique de rupture | `fragilitaet.js:110-124` `einzelpunkte` ; banc `stoerung09.test.js:103` | ok |
| Réserve réellement mobilisable | `fragilitaet.js:127-145` `reserve` ; banc `stoerung09.test.js:114-117` | ok |
| Marge de temps (dernier instant utile − heure courante) | `resilienz/letzterMoment.js:64` | ok |
| Capacité de suppléance | `resilienz/buero.js:33` `bueroAbwesenheit` ; banc `buero.test.js` | ok |
| Effet d'une acquisition : heures rendues possibles **et coût restant à instruire** | heures : `ziel/gewinn.js:24-46` ; coût : seulement dans le niveau stratégique (`strategie.js:122`), pas dans `gewinnRechnen` | **MANQUE → corrigé** : `rahmen.js` `erwerbWirkung` |
| Réserve nominale de deux personnes vs ressource commune (véhicule, logement, qualification) | `resilienz/modell.js:77` `gemeinsameAbhaengigkeit` ; banc `stoerung09.test.js:133-137`, `ruptur.test.js:41` | ok |
| Une vue de ces mesures | aucun écran n'importe `einzelpunkte`, `reserve`, `entfernen` (toutes branches `reprise/*`) | OUBLI (signalé : écran, voir « Lots proposés ») |

## 8.4 · Protéger les options qui vont expirer

| Exigence | Preuve | Verdict |
|---|---|---|
| Repartir du début de service, déduire préparation, trajet, validations, marge | `letzterMoment.js:43-52` | ok |
| Deux activités parallèles suivent la plus longue | `letzterMoment.js:25` | ok |
| Une fin de devis/réservation peut imposer une échéance plus tôt | `letzterMoment.js:59-63` | ok |
| Exemple chiffré : 22 h, 30 min + 75 min → 20 h 15 ; renfort qui expire à 18 h → décision 18 h | banc `resilienz/__tests__/letzterMoment.test.js:12-24` | ok |
| « La vue distingue la limite de décision du départ physique » | moteur : `entscheidungBis` / `spaetesterStart` / `abfahrt` (`letzterMoment.js:53-71`) ; aucun écran ne l'affiche (seul `ansicht/krise/uebung.js:97` écrit une échéance fixe « spätestens Dienstbeginn ») | OUBLI (même lot d'écran que 8.3) |

## 8.5 · Un niveau stratégique pour la direction

| Exigence | Preuve | Verdict |
|---|---|---|
| À 30 ou 90 jours : recrutement, formation de volontaires, location longue, réorganisation | `ziel/strategie.js:18-20`, `:46-69` ; écran `ansicht/inverse/StrategieGF.jsx:17-31` (c2-inverse, GF seulement) | ok |
| Date de disponibilité réaliste et hypothèses modifiables | `strategie.js:25`, `:64` ; `StrategieGF.jsx:44-48` (boutons « 7 Tage früher/später », « eine mehr/weniger ») | ok |
| Un recrutement envisagé ne rejoint jamais les effectifs confirmés | `strategie.js:31`, `:61` ; banc `vague2.test.js:143` | ok |
| Qualifications : besoin collectif, aucune note individuelle | `strategie.js:31`, `:62` ; banc `vague2.test.js:148` | ok |
| Sur l'état réel de l'entreprise | écran sur Übungswelt fictive seulement (`ansicht/inverse/strategieWelt.js`) | MANQUE (non corrigé : raccord réel, même famille que F28) |

## LANGUE

Chaînes allemandes relues dans `ziel/*.js`, `resilienz/*.js`, `ansicht/inverse/StrategieGF.jsx`, `ansicht/choix/Choix.jsx` : aucun mot français à l'écran. **0 écart.**

## Bilan

| Classe | Nombre | Corrigés ici |
|---|---|---|
| OUBLI | 2 | 1 (montants par destinataire) |
| ERREUR | 1 | 0 |
| MANQUE | 7 | 3 (réserve fixée, charge induite, coût d'une acquisition) |
| LANGUE | 0 | 0 |

## Ce qui a été ajouté (clé AUS)

- `src/modules/v2/ziel/rahmen.js` — `betraegeFuer`, `reserveSollPruefen`, `aenderungsLast`, `erwerbWirkung`. Pur, lit seulement les résultats de `zielSuche`/`gewinnRechnen`, qui ne changent pas. Aucun écran ne l'importe.
- Clé `concept:v2_ziel_rahmen_1219`, fiche `docs/schalter/concept-v2-ziel-rahmen-1219.md` (**Profil** + « Empfehlung: an » + valeurs par défaut et sources), `fichenIndex.json` régénéré par `scripts/zwilling-fichen-index.mjs`.
- Banc `src/modules/v2/ziel/__tests__/rahmen-audit08-1219.test.js` (concept 8.1, 8.2, 8.3 ; 10 cas ; preuve « aucun importeur » = clé AUS identique à l'octet).
- Aucune migration (le concept n'en exige pas pour ces écarts).

## Lots proposés (non faits ici)

1. **Écran « Fristen und Fragilität »** (8.3 + 8.4) : afficher `letzterMoment` (Entscheidung bis / Losgehen / Abfahrt séparés), `einzelpunkte`, `reserve`, monté par un fichier voisin d'un hôte V2, clé AUS.
2. **Nuit la plus tendue** (8.1) : trouver automatiquement la nuit à plus faible réserve (`resilienz.reserve` par nuit) et la proposer comme perturbation du mandat.
3. **Banc croisé direct ↔ inversé** (8.1) : même état de départ dans `szenario` et `ziel`, même couverture.
4. **Jumeau inversé et Strategie sur données réelles** (8.1, 8.5) : brancher `ziel/lesen/realZustand.js` sur les écrans choix/inverse (« nicht gelesen » si une source manque).
