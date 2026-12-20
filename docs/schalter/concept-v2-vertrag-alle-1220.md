# concept:v2_vertrag_alle_1220 — V2 · Verträge 16.3 für alle Objekte: unvollständige markiert (compte 3, lot 10, 20.12.2026)

**Clé** : `read_from["concept:v2_vertrag_alle_1220"] = "an"` — AUS par défaut (absente). Lue par le client seulement
(`src/modules/v2/anschluss/audit16.js`, `vertragAlleAn`), branchée dans `lageVertrag` (`src/modules/v2/anschluss/vertragEcht.js`),
que `v2Lage` appelle déjà sous `concept:v2_vertraege_echt_1218` (AN en prod).

**Profil** : kein Bildschirm — le champ `vertrag.alle` ne vit que dans le résultat commun de la Lage (comme `vertrag`). L'hôte Lage
(`concept:v2_ecran_lage_voll_1218`, AN) ne l'affiche pas : aucun changement visuel, aucune capture. Aucun nom, aucun identifiant
de personne, aucun montant : un objet est désigné par son ensemble et son rang (`nr`). Aucun Planspiel.

**Retour (Rückweg)** : clé absente ou ≠ "an" → `lageVertrag` rend exactement l'objet d'hier (pas de champ `alle`) ; `vertragMarke`
rend null ; `vertragPruefen` et `slotBelegung` sont inchangés. Banc `src/modules/v2/anschluss/__tests__/vertrag-alle-1220.test.js` :
AUS = l'objet calculé sans la clé, à l'octet (toEqual + JSON). Aucune écriture, aucune migration, aucun stockage.

**Pourquoi** — concept §16.3 : chaque ensemble logique a ses « champs indispensables ». Hier (G5, `v2_vertraege_echt_1218`), seuls
les engagements et les sources lues passaient par leur contrat. Les relations, créneaux, scénarios, décisions et mesures non.

## Ce que fait la clé
`v2Lage().vertrag.alle` = un ensemble par contrat : `engagement`, `fakt`, `relation` (affectations du Wochenplan de la semaine),
`slot` (articles de matériel et leurs réservations), `szenario`, `operation` (décisions), `messung` (mesures). Chacun :
`{ geprueft, vollstaendig, fehlt: { champ: n }, unvollstaendig: [{ nr, status: "unvollständig", fehlt: [champs] }] (50 au plus), mehr }`.
Un ensemble que l'appelant ne tient pas en mémoire = `null`, texte « nicht gelesen » (jamais 0). Rien n'est inventé : un champ que
l'app ne porte pas manque, et c'est le constat (ex. relation : `art`, `multiplizitaet`, `beleg` ; créneau : `ort`, `nachlauf`).
`vertragMarke(art, objet)` (audit16.js) marque un objet seul : « vollständig » ou « unvollständig » + champs manquants.

## Empfehlung
**an** après relecture, avec `concept:v2_vertraege_echt_1218` (déjà AN). Lohn/Projekte : manuell, auf Wunsch des Chefs — rien de
paie, rien de Projekte, aucun motif d'absence.

## À allumer avec
`concept:v2_vertraege_echt_1218` (porte de `vertrag` dans `v2Lage`).

## Écarts
- `v2Lage` (lage.js, hors fiche du lot) appelle `lageVertrag(l)` sans `objekte` : scénarios, décisions et mesures y sont
  « nicht gelesen » tant qu'un appelant ne les passe pas (`lageVertrag(l, { szenarien, operationen, messungen })`). Vérifié le
  20.12 (après fusion de la prod 81f759f832) : l'entrée de `v2Lage` (14 champs, `echt.js FELDER`) ne porte AUCUN de ces trois
  ensembles. Les décisions/opérations vivent dans le stockage des dossiers (`dossier/speicher.js`, lecture serveur `v2dossier:*`),
  les scénarios derrière l'écran Szenarien (R3, OFF) ; `letzteNeuBewertung` (16.8) n'a pas la forme du contrat « Mesure ».
  Les câbler demande une LECTURE NOUVELLE : lage.js n'est donc pas touché (décision COORD3 attendue).
- Les véhicules (créneaux du parc) ne sont pas encore contrôlés ; le matériel l'est.

## Fichiers
`src/modules/v2/anschluss/audit16.js` (ajout en fin), `src/modules/v2/anschluss/vertragEcht.js`, `src/modules/v2/pilot/plan.js`
(1 ligne), cette fiche, le banc. fichenIndex et schalterManifest : régénérés par leur script, commit séparé.

## Bancs
`src/modules/v2/anschluss/__tests__/vertrag-alle-1220.test.js` — AUS = octet ; AN = un objet sans champ indispensable est
« unvollständig », un objet complet « vollständig », aucun nom ni identifiant dans `alle`.
