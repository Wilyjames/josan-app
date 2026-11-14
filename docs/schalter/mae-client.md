# Interrupteur `read_from["mae:client"] = "an"` (LAUF 4 · D5, ma-erreichbarkeit, part client)

14.11.2026. Interrupteur **client**, lu par `src/modules/bestaetigung/maeClient.js` (`maeClientAn()`).
État : **AUS partout** (aucune entrée) — STANDARD AUS, décidé par M4 le 13.11 à 19:47Z.
Aucune migration ne lit cette clé : elle n'entre donc **pas** dans `docs/schalter/ETAT-CIBLE.json`
(règle du banc T12 : une clé purement client n'y figure pas).

Numéros de ligne relevés sur le **candidat 41-v2 @ef7531a740** ; le code n'est pas dans le gel 39.

## Was — ce que l'interrupteur change
AUS, c'est **l'app du 38 à l'identique** : même nom, mêmes clés, aucune trace de refus en plus.
AN, le client cesse de désigner les gens par leur NOM seul et se sert de leur `maId` :

| endroit | AUS (aujourd'hui) | AN |
|---|---|---|
| `bestaetigung/hooks.js:57` `werFuer` | le nom seul | `{ name, maId }` — la session d'abord |
| `bestaetigung/hooks.js:115` | la projection seule | la projection **et** la cellule |
| `bestaetigung/hooks.js:141-143` | un seul `wocheBestaetigen`, par nom | **une écriture par CELLULE** (`wocheNachZellenBestaetigen`), chacune sous sa clé conf2 |
| `ma/MaPlan.jsx:206` | `gleicherName(e.name, name)` | `istMeineSchicht(e, me, name)` — le `maId` d'abord |
| `ma/MaPlan.jsx:233` | le hook ne reçoit pas de `maId` | le `maId` de la session va au hook |
| `legacy/App.jsx:7237` | la semaine telle quelle | `planAusschluss({ statusMap, antraege, freigaben })` |
| `legacy/App.jsx:12830` | `weekEinsaetze(...)` | `personenKanon(...)` — les homonymes se séparent |
| `legacy/App.jsx:19580` | `maByName(stammdaten, name)` | `meineFiche(stammdaten, name, konto.mitarbeiter_id)` |
| `einsatzsteuerung/planSenden.js:336, 848, 947, 965` | l'envoi **et la lecture** du 38 | l'envoi exact par cellule ; `state:conf2` lu par `sitzungsLesung` |
| `einsatzsteuerung/PlanSendenKnopf.jsx:41`, `useWaOhne.js:23` | le bouton d'hier | le bouton qui sait qui n'a pas reçu |
| `verlauf/ablehnungProtokoll.js:14` | rien n'est écrit | le refus s'inscrit au Verlauf |

Le fil commun : **deux homonymes cessent de partager une identité**. C'est aussi ce que vise
`ma:homonym_kein_namensrueckfall` (A22) du côté de la clé conf2 ; les deux clés sont indépendantes
et peuvent s'allumer séparément.

## Einschalten
```sql
update public.app_config set value = value || '{"mae:client": "an"}'::jsonb where key = 'read_from';
```
Le cache se relit seul (5 min), sans redéploiement. Toute autre valeur, et l'absence, valent AUS.
Ordre : staging, observation, puis prod.

## Observer
Un salarié voit-il exactement ses Schichten (et pas celles de son homonyme) ? « Plan senden »
compte-t-il les bons destinataires ? Un refus laisse-t-il une ligne de Verlauf ? Un seul écart
suffit à repasser AUS.

## Rücksprung
```sql
update public.app_config set value = value - 'mae:client' where key = 'read_from';
```
Immédiat, sans deploy, sans migration : retirer la valeur rend l'app du 38.

## Limites connues
- La clé ne touche **que le client**. Les gardes serveur ne la lisent pas.
- Sans `maId` sur la session (compte non relié à sa fiche), `werFuer` rend le nom seul : AN se
  comporte alors comme AUS pour cette session, sans erreur.
