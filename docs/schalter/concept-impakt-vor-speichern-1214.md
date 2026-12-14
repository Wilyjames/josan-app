# concept:impakt_vor_speichern_1214

**Clé** : `read_from["concept:impakt_vor_speichern_1214"]` = "an" (AUS par défaut), client seulement, aucune migration.
Rückweg : clé absente ou ≠ "an" → rien rendu, rien calculé (banc ①).

**Pourquoi** (audit AUTO-GELD #90 ; `verhalten/register.js` « plan_wirkung_vor_speichern », codiert:false) : l'effet d'une
modification du Wochenplan n'était montré qu'après l'enregistrement (bandeau `zwilling:plan_wirkung_1213`, avec Rückgängig).

**Décision DOK (voie B)** : le chemin d'écriture du Wochenplan ne change PAS (une valeur affichée mais non enregistrée est un
risque de perte). La Wirkung est calculée sur la semaine « comme si » et montrée AVANT le clic qui écrit. Le bandeau d'après reste.

**Ce que fait la clé** : sous le bouton « + Mitarbeiter » d'un Kasten (le point de montage de l'ImpaktVorschau
`schicht_besetzung`, volet en tête de la ligne suivante, App.jsx l.10948 — ligne COMPLÉTÉE, couche VORSPEICHERN de _patchStand.js), un volet « Vor dem Speichern · mit einer Person mehr (100) » :
la semaine « comme si » = une personne de plus ce jour-là, à la fonction qui manque d'abord au Soll (sinon la plus planifiée).
- Besetzung : `sollAbgleich` avant / après (« es fehlen 1 → 0 ») ;
- Stunden : `weekAuslastung` (« +9,0 h geplant in dieser Woche ») ;
- ArbZG : dépend de la personne choisie — jamais devinée, la ligne le dit.
Calculs d'hier : `einsatzsteuerung/planWirkung/wirkungRechnen.js` (stundenWirkung, abdeckungWirkung, stundenText).

**Couverture des éditeurs** :
- couvert : « + Mitarbeiter » (volet App.jsx l.10948, import l.265 : deux lignes complétées, couche VORSPEICHERN, docs/tagesbericht/VORSPEICHERN-APP-PATCH.md ; les lignes de Z1R7 restent intactes) ;
- déjà couvert avant le « oui » par une autre clé : l'Ersatz (ErsatzKetteHost → ErsatzSimulation, `smart.zwilling_woche`) ;
- SchichtDetail : ses gestes (Hinweise, Kontakt, Bemerkung, Einweisung, A-Nummer, Kunde) ne changent ni heures, ni ArbZG,
  ni Besetzung, ni LV — rien à prévisualiser ;
- NON couvrables sans ligne ajoutée (App.jsx, PlanEdit) : le choix de la personne et de la fonction (JosanWahl : écrit au
  changement, aucun instant « avant le clic »), le champ des heures, le statut, la case Auto, la suppression « × » (`delP`).
  Une prévisualisation demanderait d'y insérer un pas de confirmation ou un nouvel élément, donc des lignes.

Fichiers : `src/modules/zwillingRegler/vorSpeichern/WirkungVorab.jsx` (clé, règle pure, volet) ; `src/legacy/App.jsx`
(deux lignes existantes complétées : 22520 lignes, aucun numéro ne bouge).
Banc : `src/modules/zwillingRegler/__tests__/concept-impakt-vor-speichern-1214.test.jsx` (UTC et Europe/Berlin), données inventées.
Lecture seule, heures seulement, aucun montant, aucune donnée de paie.
