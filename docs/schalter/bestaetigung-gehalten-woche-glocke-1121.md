# Interrupteur `bestaetigung:gehalten_woche_glocke_1121` — « Ganze Woche bestätigen » GARDÉE sonne chez l'Einsatzplanung (21.11.2026, suite du n°96)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"bestaetigung:gehalten_woche_glocke_1121"`. Seule la valeur `"an"` allume ; absente ou autre (`""`, `"aus"`, `"ein"`, `true`, `"AN"`, carte illisible) = AUS.
Lu par `gehaltenWocheGlockeAn()` (`src/modules/bestaetigung/gehalteneGlocke.js`). Interrupteur CLIENT, aucune migration.
**Seul M6 allume.** Touche la Bestätigung : OUI de M3 requis avant de l'allumer.

## Pourquoi
Façade `wocheBestaetigen` (`bestaetigung/repository.js`) : la cloche « <Name>: bestätigt — Ganze Woche · <tag> » (id `zuweisung-status-woche:<maId>:<tag>`) vient après `kv.wocheBestaetigen`. Hors ligne, 2e écriture du même onglet : « Kollision (veraltet): state:conf2 » lève, la saisie est gardée dans la file (toutes les Schichten du clic, juge du n°97) et part au retour du réseau — la cloche ne partait jamais.

## AUS / `"an"`

| AUS (aujourd'hui) | `"an"` |
|---|---|
| Semaine gardée : aucune cloche chez l'Einsatzplanung. | Semaine gardée : la cloche de semaine part — même fabricant, même id, même texte qu'en ligne, `seit` = l'instant de la saisie gardée ; une émission par geste (même id dans les 10 s : rien) ; en tâche de fond. Semaine non gardée (une Schicht manque à la saisie), refus du serveur : rien, comme aujourd'hui. |

Banc : `src/__tests__/m8-nuit-1121/gehalten-woche-glocke.test.js` (façade réelle, backend KV réel des cloches ; AUS, « an », une émission par geste, non gardée, porte muette / porte qui lève, témoin des cartes).

## Réserve
- Comme le n°96 : la cloche part avec la saisie GARDÉE, même si elle est garée au rejeu.
- Un second clic délibéré sur la même semaine dans les 10 s n'émet pas de seconde cloche (même id : la ligne existe déjà).
- Non joué : monde PGlite (chemin TABLES) pour la semaine.

## Basculer
```sql
update public.app_config set value = value || '{"bestaetigung:gehalten_woche_glocke_1121": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière : supprimer l'entrée.
