# Interrupteur `read_from["fuhrpark:tuev_neu_ruf"]` — le nouveau TÜV porte la clef de son envoi (P4 FZ-05, train 42)

M3.app37, 14.11.2026. Clé CLIENT (aucune migration) : fiche seule, pas de ligne ETAT-CIBLE (règle ⑦).
Code : `src/modules/fuhrpark/tuevNeu.js` (`FZ05_TUEV_NEU_RUF_SCHALTER`, `fz05TuevNeuRufAn`, `tuevNeuEintragen`).
Banc : `src/__tests__/t42d-app37/fz05-tuev-neu-ruf.test.js` (rouge sans le correctif : 3 clauses ; vert avec : 6/6).

## La faute
La boîte « TÜV & Wartung » (FuhrparkBereich.jsx, WartungTab) écrit le nouveau TÜV par `tuevNeuEintragen` :
`speichern` (la date au véhicule) puis `ereignisSpeichern` (un Ereignis « TÜV » au Verlauf). Ce second appel partait
SANS `clientRequestId`. Un double clic ou un rejeu de la file hors ligne écrivait donc DEUX Ereignisse « TÜV » pour
le même fait. La porte `ereignisSpeichern` sait déjà rendre l'Ereignis écrit sous une clef vue (`gleicherRuf`) : il
manquait la clef.

## Clé
`app_config.read_from ->> 'fuhrpark:tuev_neu_ruf'` ; seule la valeur `"an"` allume (absente, `"ein"`, autre valeur,
carte illisible = AUS). Lue à chaque saisie (carte relue toutes les 5 min, sans déploiement).

## AUS (défaut) = aujourd'hui, champ pour champ
`ereignisSpeichern({ fahrzeugId, typ: "tuev", datum, beschreibung })` — sans clef.

## AN
Même appel, avec `clientRequestId = "tuev-neu:<fahrzeugId>:<date du TÜV>:<jour de saisie>"`.
La MÊME saisie (même véhicule, même date de TÜV, même jour) = UN Ereignis ; un autre véhicule ou une autre date =
un autre Ereignis (geste délibéré). La date du véhicule (`speichern`) était déjà idempotente (même valeur).
Aucun droit ne change, rien n'est retiré, aucune donnée existante n'est touchée.

## Qui perd / gagne
Personne ne perd. Le Fuhrpark-Manager ne voit plus de doublon « Neuer TÜV eingetragen » au Verlauf du véhicule.

## Allumer (A, staging puis prod)
```sql
update public.app_config set value = value || '{"fuhrpark:tuev_neu_ruf":"an"}'::jsonb where key = 'read_from';
```
## Retour (immédiat)
```sql
update public.app_config set value = value - 'fuhrpark:tuev_neu_ruf' where key = 'read_from';
```
## Écran à contrôler
Fuhrpark › TÜV & Wartung : saisir un nouveau TÜV (double clic) — un seul Ereignis « TÜV » dans le Verlauf du véhicule.
Le rendu de l'écran ne change pas (AUS = AN à l'œil).
