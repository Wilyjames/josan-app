---
name: buero-paie-separee
description: "Wortlaut n°143 — le Büro est une paie complète et séparée : deux Nachweise, deux exports, deux AZK"
metadata: 
  node_type: memory
  type: project
  originSessionId: c6eb57e6-cbe5-4594-8fa1-53886f240898
  modified: 2026-08-10T02:14:58.695Z
---

Dicté le 09.08.2026 pendant le test final, consigné au Wortlaut sous le
**n°143** (`docs/ANFORDERUNGEN-WORTLAUT.md`).

> « bureau c est le abrechnung des gens qui travaille au bureau … il ne vont pas
> au chantier »
> « mais un mitarbeiter qui trabaille au bureau peu aussi aller au baustelle..
> mais dans ce cas il a deux nachweis independant l un de l autre »
> « l azk doit etre independant.. c est deux procedsure differentes »
> « azk bureau pour bureau.. azk baustelle pour baustelle »

**Le Büro n'est PAS une catégorie d'absence.** C'est la paie du personnel de
bureau, qui ne va jamais au chantier. Son Nachweis se remplit comme celui d'un
homme de chantier — Urlaub, Krank, AZK, Feiertag, damier, Grundlohn — seule
l'**origine des heures** change.

## Ce qui a été livré (déployé, 5 tests + 14 mesures)

- **Deux Nachweise indépendants.** Le moteur n'a pas bougé : `NachweisTab` lui
  donne deux jeux de sources **disjoints**. Baustelle = Einsätze + absences,
  sans une heure de bureau. Büro = jours validés seuls, sans un chantier.
  Sélecteur visible seulement pour qui fait les deux.
- **L'export DATEV du bureau**, séparé (`bueroCsvDatev`, Lohnart **1010**,
  **1011** si salaire fixe). Avant : `berechneLohnMonat` ne part que des
  Einsätze → le personnel de bureau **n'existait pas** dans le CSV ni le DATEV
  envoyés au Steuerberater.
- **Deux AZK.** `sollStunden` sur `nachweisMonat` (le Büro se juge sur ses
  Konditionen, pas sur le contrat chantier — 16 h contre 168 h donnaient
  **−152 h** de compte-temps) ; `azkMerkKey` sépare les mémoires
  (`maId|monat` = chantier, `maId|buero|monat` = bureau) ; `azkVormonatAuto` et
  `azkJournalFuer` remontent le temps avec les seules sources de leur domaine.
- **Les deux PDF ne se confondent plus** : titre et nom de fichier portent leur
  marque, seulement pour qui a réellement deux documents (le gabarit du n°98
  reste intact pour les autres).
- **Colonne « Gesamt » retirée** : deux paies indépendantes ne s'additionnent
  pas.

## Le piège que les tests gardent

**Un jour d'Urlaub est UN jour.** Il reste au Nachweis Baustelle et n'apparaît
pas dans le Büro — le porter dans les deux le paierait deux fois. Pour qui ne
fait **que** du bureau, il n'y a pas de Nachweis Baustelle : ses absences
reviennent à son document Büro.

Voir [[test-final-termine]] et [[wortlaut-fait-foi]].
