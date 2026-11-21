# Interrupteur `bestaetigung:gehalten_chatzeile_1121` — le refus GARDÉ écrit sa ligne de chat « ✕ ABGELEHNT » (21.11.2026, lot n°198)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"bestaetigung:gehalten_chatzeile_1121"`. Seule la valeur `"an"` allume ; absente ou autre (`""`, `"aus"`, `"ein"`, `true`, `"AN"`, carte illisible) = AUS.
Lu par `gehaltenChatzeileAn()` (`src/modules/bestaetigung/kollisionGehalten.js`). Interrupteur CLIENT, aucune migration.
**Seul M6 allume.** Touche la Bestätigung : OUI de M3 requis avant de l'allumer.

## Pourquoi
`MaPlan.jsx`, geste `antworte` : la ligne « ✕ ABGELEHNT · <Baustelle> · <Tag> <Datum>: <Grund> » (`state:msgs`, `rd:false`, `rm:true` : « à traiter » au Postfach de la Disposition) est ajoutée APRÈS l'écriture réussie de la réponse. Un refus donné hors ligne et GARDÉ en file (« Kollision (veraltet) », n°72) passe par le `catch` : la Disposition n'avait jamais ce message (depuis le n°96 elle a la cloche).

## AUS / `"an"`

| AUS (aujourd'hui) | `"an"` |
|---|---|
| Refus gardé : phrase d'attente, aucune ligne de chat. | Refus gardé : la MÊME ligne qu'en ligne est ajoutée à `state:msgs` (elle part avec la file du magasin), puis la phrase d'attente. « bestätigt » / « unsicher » gardés, Kollision non gardée, refus du serveur : aucune ligne, comme aujourd'hui. |

Banc : `src/__tests__/m8-nuit-1121/gehalten-chatzeile.test.js` (geste `antworte` exécuté depuis la source de MaPlan.jsx, vrai juge de la réponse gardée ; témoin des cartes). t36 : delta nommé `src/__tests__/t36/_n198-maplan.js`.

## Réserve
- La ligne est écrite au geste : si la saisie gardée est garée au rejeu, la Disposition lit un refus que le magasin ne porte pas encore (comme la cloche du n°96).
- Non couvert : la cloche du Mitarbeiter (`legacy/App.jsx`, `onEntscheidung`) n'écrit AUCUNE ligne de chat, même en ligne (constat, non demandé) ; « Ganze Woche » n'a pas de refus.

## Basculer
```sql
update public.app_config set value = value || '{"bestaetigung:gehalten_chatzeile_1121": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière : supprimer l'entrée.
