# `fuhrpark:akte_wochenplan_1124` — les lignes du Wochenplan arrivent enfin dans l'Akte (correctif du lot 1)

**Lot** n°1065f Fuhrpark lot 2 (24.11.2026) · branche `m8/lot-1124-fuhrpark-lot2` · base `95d7347405`
**État livré** ÉTEINT. Client seul, **aucune migration**, aucune lecture neuve, aucun droit neuf.
Décision M8 (délégation du propriétaire, ordre 18.11 : « lien Wochenplan / planification MA »).

## Le défaut (lot 1, `fuhrpark:fahrzeug_akte`)

`FahrzeugAkteSheet` appelle `fahrtenJeFahrzeug` avec `mitarbeiter: []`. Or `fahrtenJeFahrzeug` relie un
Einsatz « mit Auto » au véhicule par l'id du MA, trouvé PAR SON NOM dans cette liste : liste vide, aucun
id, aucune ligne. Résultat mesuré : la chronique n'a jamais de ligne « Wochenplan (mit Auto) », et
« Wochenplan und Tank gegen Protokoll » ne montre que les Tank-Anfragen.

## Pourquoi une clé neuve

`fuhrpark:fahrzeug_akte` est déjà `"an"` en prod : corriger sous cette clé changerait l'écran d'aujourd'hui
sans bascule. Le correctif a donc SA clé.

## Ce que fait la clé

| | AUS (absente, autre valeur, carte illisible) | AN |
|---|---|---|
| Akte du véhicule | celle d'aujourd'hui, au mot près (`mitarbeiter: []`) | `fahrtenJeFahrzeug` reçoit le personnel du plan (`data.stammdaten.mitarbeiter`, la même liste que la cloche `fuhrpark:glocke_ohne_uebergabe_1124`) : les Einsätze « mit Auto » rattachés au véhicule (Zuordnung du jour, sinon dossier) entrent dans la chronique (filtre « Wochenplan ») et dans « Wochenplan und Tank gegen Protokoll » (« geplant X · Fahrzeug bei Y », « ohne Übergabe-Protokoll ») |

## D'où viennent les données

`data` (le Wochenplan que l'Akte reçoit déjà) : `planEinsaetze(data)` et `data.stammdaten.mitarbeiter`.
Aucune requête de plus.

## Lecteurs de la clé

`src/modules/fuhrpark/akteLot2.js#akteWochenplanAn/#akteMitarbeiter`, lu par
`components/FahrzeugAkte.jsx#FahrzeugAkteSheet`.

## Banc

`src/modules/fuhrpark/__tests__/n1065f-fuhrpark-lot2.test.js` (④ : AUS = markup d'aujourd'hui, AN = lignes du Wochenplan et écart plan ↔ protocole).

## Allumer

```sql
update public.app_config set value = value || '{"fuhrpark:akte_wochenplan_1124":"an"}'::jsonb where key = 'read_from';
```

## Retour

```sql
update public.app_config set value = value || '{"fuhrpark:akte_wochenplan_1124":"aus"}'::jsonb where key = 'read_from';
```
Ne jamais retirer la clé, jamais de DELETE.
