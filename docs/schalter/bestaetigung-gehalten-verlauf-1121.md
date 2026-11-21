# Interrupteur `bestaetigung:gehalten_verlauf_1121` — le Verlauf dit la réponse GARDÉE (21.11.2026, lot n°200)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"bestaetigung:gehalten_verlauf_1121"`. Seule la valeur `"an"` allume ; absente ou autre (`""`, `"aus"`, `"ein"`, `true`, `"AN"`, carte illisible) = AUS.
Lu par `gehaltenVerlaufAn()` (`src/modules/bestaetigung/gehaltenerVerlauf.js`). Interrupteur CLIENT, aucune migration.
**Seul M6 allume.** Touche la Bestätigung : OUI de M3 requis avant de l'allumer.

## Pourquoi
Un Mitarbeiter répond à deux Schichten dans un tunnel, même onglet : la 2e réponse lève « Kollision (veraltet): state:conf2 » à l'écriture de `kv.antwort` (`bestaetigung/repository.js`) après avoir gardé la saisie dans la file ; elle part au retour du réseau. Mais la ligne de Verlauf « schicht_<status> » (spure, juste après l'écriture) n'était jamais écrite, ni au geste ni au rejeu de la file (qui ne renvoie que la valeur de `state:conf2`). La Disposition ne lisait que « bestaetigung_verweigert » (motif `schreiben_fehlgeschlagen`) pour une réponse qui arrivera.

## AUS / `"an"`

| AUS (aujourd'hui) | `"an"` |
|---|---|
| Réponse gardée : aucune ligne « schicht_<status> » ; seul le refus de la porte est au Verlauf. | Réponse gardée : la ligne « schicht_<status> » est écrite AU GESTE, même contenu que pour une réponse écrite (auteur, rôle, vorher → nachher, motif, Schicht, Baustelle), plus `details.gehalten = true`. Une ligne par geste, en tâche de fond. Le refus « schreiben_fehlgeschlagen » reste écrit. |

Banc : `src/__tests__/m8-nuit-1121/gehalten-verlauf.test.js` (façade réelle, Verlauf réel ; AUS, « an », une ligne par geste, réponse non gardée, porte muette / porte qui lève).

## Pourquoi au geste, pas au rejeu
Le rejeu de la file (`ausstandSelbstErledigen`, `lib/storage.js`) ne connaît que la valeur de `state:conf2` : ni la personne qui a répondu, ni la Schicht du geste, ni l'ancien statut. Au geste, tout est là.

## Réserve
- La ligne est écrite au geste : si la saisie est garée au rejeu (ligne changée au serveur entre-temps), le Verlauf dit une réponse que le magasin ne porte pas encore. Même limite que la cloche du n°96. `details.gehalten = true` permet de la reconnaître.
- Les deux lignes (refus de la porte, puis succès gardé) portent l'heure de leur écriture : le succès gardé est écrit quelques millisecondes AVANT le refus (le catch de l'écriture passe avant celui de la commande).
- Non couvert : « Ganze Woche bestätigen » gardée (ligne « woche_bestaetigt », l.272) ; monde PGlite (Verlauf en table) non joué.

## Basculer
```sql
update public.app_config set value = value || '{"bestaetigung:gehalten_verlauf_1121": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière : supprimer l'entrée.
