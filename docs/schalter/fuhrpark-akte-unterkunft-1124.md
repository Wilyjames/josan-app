# `fuhrpark:akte_unterkunft_1124` — l'Unterkunft du détenteur dans l'Akte du véhicule

**Lot** n°1065f Fuhrpark lot 2 (24.11.2026) · branche `m8/lot-1124-fuhrpark-lot2` · base `95d7347405`
**État livré** ÉTEINT. Client seul, **aucune migration**, aucun droit neuf.
Décision M8 (délégation du propriétaire, ordre 18.11 : « lien avec Wochenplan, Tank, Unterkunft ») ;
sujet « Unterkunft » du plan `fuhrpark-fahrzeug-akte-lot2-plan.md`.

## Ce que fait la clé

| | AUS (absente, autre valeur, carte illisible) | AN |
|---|---|---|
| Tête de l'Akte (sous `fuhrpark:fahrzeug_akte`) | 4 tuiles, au mot près | pour un profil qui a déjà la vue `unterkunft` : 5e tuile « Unterkunft des Fahrers » = la maison du détenteur aujourd'hui (Berlin), et sous elle « nom · du → au » ; « kein Fahrer », « keine Unterkunft », ou « nicht gemessen » (lecture pas encore faite / en erreur) |
| Profil sans la vue `unterkunft` | — | rien : pas de tuile, aucune lecture |

Ni loyer, ni montant, ni Vertrag : le nom de la maison et les dates du séjour seulement.

## D'où viennent les données

- Le détenteur : celui du dernier protocole valable (`halterLautProtokoll`) ; après une Rückgabe, personne ;
  sans aucun protocole, celui du dossier (`fahrzeug.mitarbeiterId`).
- La maison : `maUnterkunftAm(unterkuenfte, maId | nom, jour)` (`unterkunft/logic.js`, par l'id puis par le
  nom, comme `SchichtUnterkunftAnzeige`), sur `state:unterkunft` lu par le chemin client existant
  `unterkunftRepository.liste()` (query `UNTERKUNFT_QK`, partagée avec les autres écrans).

## Droits

La tuile (et donc la lecture) n'existe que si la vue `unterkunft` est au menu VIVANT du profil
(`ansichtenVon`, = `ansicht.unterkunft`). En prod (24.11, lecture seule) parmi ceux qui ouvrent l'Akte :
administrator, einsatzleiter, qualitaetsmanagement. Fuhrpark, Kraftstoff, Geschäftsführung (pas
`ansicht.unterkunft` en prod) : rien. Le serveur reste seul juge de ce qu'il rend de `state:unterkunft`.

## Lecteurs de la clé

`src/modules/fuhrpark/akteLot2.js#akteUnterkunftAn/#akteUnterkunftSichtbar`, lu par
`components/FahrzeugAkte.jsx#FahrzeugAkteSheet` (monte `#AkteUnterkunftKachel`).

## Banc

`src/modules/fuhrpark/__tests__/n1065f-fuhrpark-lot2.test.js` (② : AUS = markup inchangé, sans droit = rien, AN = maison du détenteur, sans montant).

## Allumer

```sql
update public.app_config set value = value || '{"fuhrpark:akte_unterkunft_1124":"an"}'::jsonb where key = 'read_from';
```

## Retour

```sql
update public.app_config set value = value || '{"fuhrpark:akte_unterkunft_1124":"aus"}'::jsonb where key = 'read_from';
```
Ne jamais retirer la clé, jamais de DELETE.
