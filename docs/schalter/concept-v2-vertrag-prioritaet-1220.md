# concept:v2_vertrag_prioritaet_1220 — V2 · Priorité contractuelle par poste (compte 3, lot 21, 20.12.2026)

**Clé** : `read_from["concept:v2_vertrag_prioritaet_1220"] = "an"` — AUS par défaut (absente). Lue par le client seulement
(`src/modules/v2/modell/schalter.js`, `vertragPrioritaetAn`), branchée dans la porte de la preuve d'équipe
`teamPruefen` (`src/modules/v2/personal/equipe.js`), elle-même derrière `concept:v2_equipe_1219`.

**Profil** : kein Bildschirm (moteur). Aucun écran de l'app n'importe `personal/equipe.js` aujourd'hui : aucun changement
visuel, aucune capture. Aucun nom de personne dans la liste des postes, aucun montant, aucun motif d'absence.

**Retour (Rückweg)** : clé absente ou ≠ "an" → `teamPruefen` rend la sortie d'hier, le même objet (pas de champ
`prioritaet`). `kern/vertrag.js` n'est pas touché ; les fonctions ajoutées (modell/auftrag.js) ne sont appelées que sous la clé.
Banc `src/modules/v2/kern/__tests__/vertrag-prioritaet-1220.test.js` : AUS = toEqual + JSON pour absent, « aus », « AN »,
« true », « », « ein ». Aucune écriture, aucune migration.

## Pourquoi — concept §7.6
« Chaque besoin contient une identité, la fonction, le site, la plage horaire, la taille et la composition minimale de
l'équipe, les créneaux alternatifs admis et sa priorité contractuelle. Une ligne « 3 SI » donne trois postes à pourvoir. »
La priorité n'existait qu'au niveau de l'Auftrag (modell/auftrag.js), jamais par poste.

## Ce que fait la clé
- `postenPrioritaet(bedarf, auftrag)` (modell/auftrag.js, pur) : un poste par place (« 3 SI » = 3 postes), sa priorité :
  celle du poste, sinon du Bedarf, sinon de l'Auftrag du même engagement ; absente → « Vertragliche Priorität nicht
  hinterlegt » (jamais inventée). `pruefePostenPrioritaet` : entier ≥ 1.
- `postenNachPrioritaet(bedarfe, auftraege)` (modell/auftrag.js) : tous les postes rangés — priorité 1 d'abord, « nicht
  hinterlegt » à la fin, à égalité la commande ferme d'abord ; l'ordre d'entrée ne change rien. Index en Map.
- `teamPruefen(eingabe, { erlaubteBaustellen })` AN : la sortie d'hier + `prioritaet`, limitée aux chantiers autorisés.

## Empfehlung
**aus** tant qu'aucune source ne porte la priorité contractuelle : allumée, chaque poste dit « nicht hinterlegt ».
Lohn/Projekte : manuell, auf Wunsch des Chefs.

## BESOIN COORD2
La priorité contractuelle n'existe dans AUCUNE donnée lue par l'app (`modell/schalter.js modellLesung` : `auftraege: null`,
aucun lecteur de la nature de la demande ; Projekte restent manuels). Il faut décider d'où elle vient (saisie du bureau par
Auftrag ou par poste, ou lecture d'un contrat) ; un champ nouveau en base = une migration à écrire après cette décision.
Aucun SQL écrit ici : le stockage dépend de cette décision.

## À allumer avec
`concept:v2_equipe_1219` (porte de `teamPruefen`).

## Écarts
- `kern/vertrag.js` (liste du lot) N'EST PAS touché : le banc `auditreste/__tests__/audit-reste-1219.test.jsx` exige
  « kern/vertrag.js n'est pas modifié (aucune mention de prioritaet) » et la liste des fichiers du kern est figée
  (kern.test.js). La forme par poste vit dans `modell/auftrag.js`, qui complète déjà les formes du kern sans les modifier.
- Fichier hors liste du lot touché : `src/modules/v2/personal/equipe.js` (la porte), car `modell/auftrag.js` ne lit aucune
  clé (règle de son en-tête) ; clé posée dans `modell/schalter.js`.
- Ordre de la solution commune (motor.js) inchangé : la priorité est rendue, pas encore utilisée pour choisir quel poste
  laisser ouvert en cas de manque (moteur aktiviert, hors lot).

## Fichiers
`src/modules/v2/modell/auftrag.js` (ajout en fin),
`src/modules/v2/modell/schalter.js` (ajout), `src/modules/v2/personal/equipe.js`, `src/modules/v2/pilot/plan.js` (1 ligne),
cette fiche, le banc. fichenIndex et schalterManifest : régénérés par leur script, commit séparé.

## Bancs
`src/modules/v2/kern/__tests__/vertrag-prioritaet-1220.test.js` — UTC et Europe/Berlin.
