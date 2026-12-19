# concept:v2_modell_1218 — V2 · le modèle complété (Lot F de LISTE-RESTE §3.F ; plan 1217, fenêtre V2)

**Profil** : kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen).

**Clé** : `read_from["concept:v2_modell_1218"] = "an"` — AUS par défaut. Lue par `src/modules/v2/modell/schalter.js` (`v2ModellAn`).
Les moteurs de `src/modules/v2/modell/` sont PURS et ne lisent aucune clé. La clé est lue à UN endroit :
`src/modules/v2/anschluss/echt.js` (`lauf`) ; AN → il pose `welt.modell` (`modellLesung`) et `szenario/gesamt.js` appelle
`szenario/modellTeil.js` (F1 + F3). Clé AUS, absente ou autre chose que « an » → `welt.modell` absent → sortie identique à l'octet
(banc `szenario/__tests__/gesamt-modell-1218.test.js` : 200 mondes contre le témoin figé, et le calcul réel clé absente/aus/ja).

**⚠ Ne PAS allumer** tant que les lecteurs réels du projet et des LV (Projektzuordnung par Schicht, positions, appels)
n'existent pas : clé AN sans eux → domaine `projekt` « zu bestätigen » partout → plus aucune Schicht « bereit » (ordre COORD 18:36).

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

## F5 — valeurs et aide à la décision (`modell/messung.js`, `modell/entscheidung.js`)
Concept 4.1, 5.3, 6.2–6.6, 7.4, 7.5, 7.7 ; E1-100, 103, 190, 210, 211, 215, 225, 227, 232, 268, 281, 303.
- **Cinq natures** (gemessen, geschätzt, Prognose, Simulation, nicht gemessen) avec ce que chacune exige ; ce qui manque est listé.
- **Fraîcheur** : frisch · alternd · veraltet · nicht gelesen · widersprüchlich · keine Berechtigung ; seuils donnés par l'appelant.
- **Deux populations** : une base changée n'est jamais montrée comme une amélioration.
- **Coûts** : fehlend / geschätzt / gebunden / festgestellt ; une « Teilsumme » est dite.
- **Dernière condition à lever** sur `gewinnKombiniert` ; **wenn ja / wenn nein** par candidat incertain.
- **Borne établie du manque** (Hall) et texte d'arrêt (« keine Unmöglichkeit bewiesen ») ; **information qui départage** les variantes.
- **Comprendre** : cause avec chemin / dépendance commune / coïncidence (graphe du dossier) ; inédit ou récurrent.
- **Reliquat** ventilé (späte Korrektur, anderes Zeitfenster, Zustand ausgeschlossen, ohne Kennung, nicht erklärt — jamais forcé).
- **Identité d'un bloc déplacé** : sid, sinon signature unique, sinon à rapprocher.

## Branchement dans gesamtPruefen (F1 + F3, ordre COORD 18:33)
- **F1** : un Auftrag lu fixe la protection (commande ferme → protégée ; demandée, enveloppe, hypothèse → non) ; sans Auftrag
  lisible, la protection du plan reste telle quelle et le mandat porte la question « Art der Anfrage nicht gelesen ».
- **F3** : un domaine de plus, `projekt`, dans `jeEngagement[].domaene` ; le verdict d'engagement est le plus défavorable.
- **Lecteurs réels : aucun aujourd'hui.** Clé AN, `modellLesung` rend donc tout à null : chaque engagement a
  `projekt` « zu bestätigen » (« Projektzuordnung nicht gelesen », « keine LV-Position angegeben ») et ne peut plus être
  « bereit » ; le personnel et la protection ne changent pas. Les verdicts des écrans (`verdiktGesamt`, domaines de Schicht)
  ne montrent pas encore `projekt`.

## Pas encore
F4 et F5 ne sont appelés par personne ; F1 et F3 seulement par gesamtPruefen, clé AN. Les lecteurs réels (anschluss) et les
écrans attendent une décision de la coordination. Aucune source de l'app ne porte aujourd'hui la nature
de la demande, les horaires d'accès, les LV-Abrufe par position ni les numéros d'inventaire réservés : les lecteurs restent à écrire.
Non repris de §3.F : « résultat attendu » et « conditions » de l'unité de décision (E1-037), les 4 états du maillon 4 et le
maillon 5 (E1-203/204, lecteurs), le choix « économie ou réserve » du décideur (E1-305, écran).

Rien n'est écrit, envoyé ni affecté. Aucune migration. Paie : rien lu.

## Voreinstellung (§2bis, compte 2, C2-EINSTELLEN-A, 19.12.2026)
**Empfehlung: an** pour les seuils ci-dessous — **mais l'avertissement plus haut reste** : la clé ne s'allume qu'avec les lecteurs Projekt/LV
(Projekte : manuell, auf Wunsch des Chefs). Fichier voisin `src/modules/v2/modell/voreinstellung.js` (`frischeEingestellt`,
`wiederkehrEingestellt`, `rechtzeitigEingestellt`). Clé AUS → aucun fichier de l'app n'importe ce fichier
(banc `modell/__tests__/voreinstellung-1219.test.js`, concept 6.2 · 13.1).

| Réglage | Valeur | Source |
|---|---|---|
| frisch (Frische) | ≤ 30 Min. | `zwillingRegler/conceptReste/frische.js:22` REGELKREIS_FRISCH_MIN |
| veraltet | ab 24 Std. (dazwischen « wird alt ») | `zwillingRegler/stundenKette.js:115` FRISCH_STUNDEN ; concept 13.1 « Prochaines 24 h » |
| Wiederkehr-Fenster | 28 Tage | `koordination/logic.js:2396` WIEDERKEHR_TAGE |
| Vorbereitung vor der Fahrt | 0 Min. | `modell/ressourcen.js:103` (déjà réglé ; keine Vorbereitungszeit gemessen) |

Signal : aucun nouveau. Lohn/Projekte : manuell, auf Wunsch des Chefs.
