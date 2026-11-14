# Interrupteur `read_from["abwesenheit:kollision_zukunft_abgelehnt"] = "an"` (P3 P48 = P1 P44, train 41)

14.11.2026, M1.allumage (couloir C-PLAN-b repris). Interrupteur **client**, lu par
`src/modules/bestaetigung/absenz.js` (`zukunftAbgelehntAn()`). **AUS partout** (aucune entrée).
Aucune migration ne lit cette clé : elle n'entre pas dans `ETAT-CIBLE.json` (règle du banc T12).
Banc : `src/modules/bestaetigung/__tests__/p48-abwesenheit-zukunft-abgelehnt.test.js`.

## Ce que l'interrupteur change
Quand une absence accordée (Urlaub, Krank) ou une Nicht-Verfügbarkeit percute une Zuweisung déjà
**bestätigt**, `rueckRepository.abwesenheitAbgleichen` la repasse aujourd'hui en « pendeln »
(*noch unsicher*) — **le jour passé comme le jour à venir**.

AN, le jour **strictement à venir** passe en **`abgelehnt`** au lieu de `pendeln` :

| le jour du conflit | AUS (défaut) | AN |
|---|---|---|
| passé | `pendeln` | `pendeln` |
| aujourd'hui | `pendeln` | `pendeln` |
| à venir | `pendeln` | **`abgelehnt`** |

Et le motif, le planungs_fall et les deux cloches disent le **même mot** que l'entrée :
« noch unsicher » pour un `pendeln`, « abgesagt » pour un `abgelehnt`. Le motif écrit change
de nature : `— Zuweisung erneut prüfen` **demande** quelque chose ; `— Einsatz abgesagt, Ersatz
einplanen` **constate**. La trace de Verlauf (`abwesenheit_abgeglichen`) cesse d'annoncer
`nachher: "pendeln"` en dur : elle dit les statuts réellement écrits.

## Pourquoi
Pour un jour **passé**, « noch unsicher » est juste : l'Einsatzleitung tranche après coup (S053) —
l'homme est peut-être venu quand même. Pour un jour **à venir**, c'est une question dont la réponse
est déjà connue : l'homme ne viendra pas. La Schicht restait à moitié promise, elle ne tombait pas
dans la liste des `abgelehnte` du board, et personne ne cherchait de remplaçant.

Le **jour même** reste `pendeln` : la journée est commencée, l'Einsatzleitung a pu faire venir
quelqu'un. Les deux bornes se lisent du même côté — le **jour ISO de Berlin** (`berlinTag`) — pour
qu'une Schicht ne change pas d'avis entre 23 h et 1 h.

## Ce que l'interrupteur NE change pas
La **détection** du conflit (`abwesenheitsKonflikte`), la garde du **mois clos** (PS-05 : un mois
clos n'est jamais touché, fail-closed), le dédoublonnage des fälle ouverts, le routage des cloches,
et tout ce qui concerne un jour passé ou le jour même. Aucune lecture neuve, aucun droit touché.
Une date illisible ne décide rien : le statut reste `pendeln`.

## Allumer
```sql
update public.app_config set value = value || '{"abwesenheit:kollision_zukunft_abgelehnt": "an"}'::jsonb where key = 'read_from';
```
Le cache se relit seul (5 min), sans redéploiement. Toute autre valeur, et l'absence, valent AUS.
Ordre : staging, observation, puis prod.

## Observer
Une Schicht à venir dont l'homme est absent tombe-t-elle bien dans les « abgelehnte » du board ?
La Disposition cherche-t-elle un remplaçant plus tôt ? Un seul faux « abgesagt » suffit à repasser AUS.

## Retour
```sql
update public.app_config set value = value - 'abwesenheit:kollision_zukunft_abgelehnt' where key = 'read_from';
```
Immédiat, sans deploy, sans migration. Les entrées DÉJÀ écrites en `abgelehnt` restent telles quelles
— c'est un statut que l'app connaît depuis toujours, et l'Einsatzleitung le reprend à la main comme
n'importe quel refus.

## Limites connues
- Le retour n'annule pas les bascules déjà faites (voir ci-dessus).
- La frontière est le **jour**, pas l'heure : une Schicht de nuit à cheval sur deux jours est jugée
  sur son jour de plan.
