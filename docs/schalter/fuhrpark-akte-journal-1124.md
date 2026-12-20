# `fuhrpark:akte_journal_1124` — l'onglet « Journal » de l'Akte du véhicule

**Lot** n°1065f Fuhrpark lot 2 (24.11.2026) · branche `m8/lot-1124-fuhrpark-lot2` · base `95d7347405`
**État livré** ÉTEINT. Client seul, **aucune migration**, aucun droit neuf, aucune grant serveur.
Décision M8 (délégation du propriétaire, ordre 18.11 11:23–11:34Z : « historique complet par voiture ») ;
sujet « Journal d'audit DANS l'Akte » du plan `fuhrpark-fahrzeug-akte-lot2-plan.md`.

## Ce que fait la clé

| | AUS (absente, autre valeur, carte illisible) | AN |
|---|---|---|
| Akte du véhicule (sous `fuhrpark:fahrzeug_akte`) | l'Akte d'aujourd'hui, au mot près | pour un profil qui lit DÉJÀ le Verlauf : deux onglets « Akte » / « Journal » ; « Journal » = les entrées du journal d'audit (domaine `fuhrpark`) qui portent ce véhicule, la plus récente d'abord : heure, action, auteur, avant → après, motif |
| Profil sans la vue `verlauf` | — | rien : pas d'onglet, aucune lecture |

## D'où viennent les données

`verlaufListe("fuhrpark")` (`src/lib/verlauf.js`), lu au clic de l'onglet (query `["eventlog","fuhrpark"]`),
filtré par `details.fahrzeugId` = id du véhicule, ou `ref` = id du véhicule (entrées qui visent le
véhicule lui-même : `fahrzeug_angelegt/geaendert`, `zuordnung_*`, `zuordnung_nach_protokoll_offen`).
Aucun montant affiché : un « … € » devient « ••• » (le masque des montants n'est pas branché dans l'Akte).

**Paie exclue (revue M3 r9i9, 24.11), quel que soit le profil, avant tout rendu** (`akteLot2.js#journalLohnVerdeckt`) :
toute entrée du domaine `lohn`, toute action qui contient `lohnabzug`, et la Richtigstellung d'une telle entrée.
Actions réelles mesurées dans `src` : `fuhrpark_lohnabzug_vorgeschlagen`, `fuhrpark_lohnabzug_zurueckgezogen`
(fuhrpark/abzugTuer.js, domaine fuhrpark) ; `fuhrpark_lohnabzug_bestaetigt`, `fuhrpark_lohnabzug_abgelehnt`
(lohn/fuhrparkAbzug.js, domaine lohn) ; `lohnabzug_vorgeschlagen`, `lohnabzug_bestaetigt`, `lohnabzug_abgelehnt`,
`lohnabzug_storniert` (kraftstoff/repository.js, domaine kraftstoff).

## Droits

L'onglet n'existe que si la vue `verlauf` est au menu VIVANT du profil (`ansichtenVon`, = `ansicht.verlauf`
de la matrice ; même garde que l'écran Verlauf de `App.jsx`, `allow.includes("verlauf")`). En prod (24.11,
lecture seule) : administrator, geschaeftsfuehrung, qualitaetsmanagement, teamleiter — parmi eux, ceux qui
ouvrent l'Akte (vue `fzprotokoll`). Le Fuhrpark-Manager n'a pas la vue Verlauf : il ne voit pas l'onglet.
Le serveur reste seul juge de ce que `verlauf_seite` rend.

## Lecteurs de la clé

`src/modules/fuhrpark/akteLot2.js#akteJournalAn/#akteJournalSichtbar`, lu par
`components/FahrzeugAkte.jsx#FahrzeugAkteSheet` (onglets) et `#AkteJournal`.

## Banc

`src/modules/fuhrpark/__tests__/n1065f-fuhrpark-lot2.test.js` (① : AUS = markup inchangé, sans droit = rien, AN = journal filtré).

## Allumer

```sql
update public.app_config set value = value || '{"fuhrpark:akte_journal_1124":"an"}'::jsonb where key = 'read_from';
```

## Retour

```sql
update public.app_config set value = value || '{"fuhrpark:akte_journal_1124":"aus"}'::jsonb where key = 'read_from';
```
Ne jamais retirer la clé, jamais de DELETE.
