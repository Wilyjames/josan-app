# concept:v2_modell_1218 — V2 · le modèle complété (Lot F de LISTE-RESTE §3.F ; plan 1217, fenêtre V2)

**Clé** : `read_from["concept:v2_modell_1218"] = "an"` — AUS par défaut. Lue par `src/modules/v2/modell/schalter.js` (`v2ModellAn`).
Les moteurs de `src/modules/v2/modell/` sont PURS et ne lisent aucune clé. Aujourd'hui, aucun lecteur ni écran ne les appelle :
clé AUS, absente ou autre chose que « an » → app identique à l'octet. Un lecteur réel (anschluss) ou un écran qui s'en servira
devra passer par `v2ModellAn()`.

**Rückweg** : clé absente ou ≠ "an" → les formes du kern (`kern/vertrag.js`, non modifié) seules, comme avant.

**Profil** : kein Bildschirm — was später daraus gezeigt wird, läuft über den Rechtefilter der V2 (`src/modules/v2/anschluss/sicht.js`).

## F1 — la demande, le chantier, la version du besoin (`modell/auftrag.js`)
Concept 2 (question 1), 5.1, 7.6, 7.7, 15 ; étude V2·1 E1-041, 163, 164, 276 ; étude V2·2 E2-298.
- **Nature de la demande** : feste Bestellung · Vertragsrahmen · angefragt · Hypothese. Une nature absente reste « Art unbekannt » :
  ni protégée ni inventée, elle devient une hypothèse visible et une question (`mandatAusAuftraegen`, forme lue par `ziel/mandat.js`).
- **Source**, **priorité contractuelle** (1 = la plus haute ; absente → « Priorität nicht angegeben »), **état commercial** tel que la
  source le dit (absent → « nicht gelesen »), **créneaux alternatifs admis** (`zulaessigeSegmente` : le créneau demandé d'abord).
- **Volumes fermes et exploratoires séparés** par unité (`volumenGetrennt`) : fest · im Vertragsrahmen · erkundend · Art unbekannt ;
  aucune somme ne mélange deux classes.
- **Chantier** : lieu (absent → « Ort nicht bekannt – Fahrten nicht berechenbar »), horaires d'accès par jour de la semaine en heure de
  Berlin, fenêtres qui traversent minuit, changement d'heure compris (`zugangPruefen` : ja / nein + morceaux hors accès / unbekannt si
  non lus — jamais « toujours ouvert »).
- **Vacation** : pauses dans la vacation, sans recouvrement ; minutes travaillées (pauses invalides → « nicht gemessen ») ; **version du
  besoin** (`bedarfVersion`, empreinte FNV du contenu utile, ordre indifférent ; `bedarfGeaendert`).

## F2 — UN seul solveur (`src/modules/v2/ziel/loeser.js`)
Concept 7.2 ⑥, 7.5, 7.6 ; étude V2·1 §16 Lot F « unifier les solveurs ». Le parcours avec retour arrière (postes rares d'abord,
borne de nœuds, arrêt, poste vide permis ou non, coupe par borne) existe une fois. `personal/motor.js`, `ziel/suche.js` et
`resilienz/ersatz.js` en sont trois adaptateurs : chacun garde son juge, sa règle de conflit et son critère (8.2).
`ressourcen/zuteilung.js` (chemins augmentants) reste la brique de couplage, ce n'est pas une recherche exhaustive.
**Banc d'équivalence** `ziel/__tests__/loeser-1218.test.js` : 3 × 300 mondes tirés au hasard (graine fixe), ancien code figé
(`ziel/__tests__/alt/`) ↔ nouveau : sorties identiques, nœuds compris, recherches interrompues comprises ; trois mutants détectés.
Ce sous-lot ne dépend pas de la clé : résultats identiques à l'octet, la clé AUS ne change donc rien.

## F3 — LV et projet (`modell/lv.js`)
Concept 5.1, 6.1, 7.3 ; E1-162, 200, 206, 259. Position LV (quantité, unité, validité, avenants ; un avenant d'une autre unité
n'est jamais ajouté) ; **conversion d'unités documentée, datée et signalée** (sans règle → « nicht umrechenbar », jamais un
facteur implicite) ; maillon 1 *Beauftragt* en trois colonnes (fest · Schätzung verteilt · aus dem Plan) ; maillon 7 *Bilanz* :
appels rattachés aux positions, le reste « zu klären » ; **contrainte Projet** (`projektPruefen`) : bon lot (lu par
`dossier/lesen/projekte.js`, « mehrdeutig » jamais deviné), validité, conditions confirmées, quantité libre consommée dans
l'ordre de la priorité contractuelle (F1) ; trois états du kern.

## F4 — ressources (`modell/ressourcen.js`)
Concept 5.1, 7.3, 8.4 ; E1-254 à 258, 261. **Matériel par n° d'inventaire** (défectueux, réservé ailleurs, retour + contrôle +
transport trop tard : jamais pris ; ailleurs → transport à confirmer) ; **source de la durée de trajet** (mesurée > Planwert,
la plus récente ; sinon « Fahrzeit nicht gemessen ») et « rechtzeitig » (préparation + trajet) ; **nuits réservées inutilisées**
(arrivée incluse, départ exclu ; la convention « bis » de l'Unterkunft reste à confirmer avec le module) ; **préférences**
(continuité, compétence rare, nuits vides, km, charge) appliquées SEULEMENT entre solutions d'obligations égales
(`nachPraeferenz`) ; non mesuré → en dernier.

## Pas encore (sous-lots suivants)
F5 : le reste de §3.F (messwert étendu et « alternd », angleichen, gewinnKombiniert, cause/coïncidence/récurrence,
« wenn ja / wenn nein », borne du manque, correspondance d'identité d'un bloc déplacé, information qui départage).
Personne n'appelle encore F1, F3 ni F4 : leur branchement dans les verdicts (personal, szenario/gesamt) et les écrans attend la clé.
Les lecteurs réels (anschluss) qui rempliront ces formes depuis les données de l'app ne sont pas dans ce lot : aucune source de l'app
ne porte aujourd'hui la nature de la demande ni les horaires d'accès.

Rien n'est écrit, envoyé ni affecté. Aucune migration. Paie : rien lu.
