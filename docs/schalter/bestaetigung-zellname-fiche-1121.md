# Interrupteur `bestaetigung:zellname_fiche_1121` — la cellule au maId dont le nom n'est pas celui de la fiche (21.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"bestaetigung:zellname_fiche_1121"`. Seule la valeur `"an"` allume ; absente ou autre (`""`, `"aus"`, `"ein"`, `true`, `"AN"`) = AUS.
Lu par `zellnameFicheAn()` (`src/modules/bestaetigung/zellnameFiche.js`). Interrupteur CLIENT, aucune migration, aucun droit serveur changé.
**Seul M6 allume.**

## Pourquoi
CONF2-2 (n°138) : le client confirme sous `wKey(tag, nom de la cellule)` ; le serveur compare le suffixe de la clé au nom du COMPTE (règle `endet:_{name}`). Une cellule qui porte le maId du Mitarbeiter et un nom écrit autrement que sa fiche (« Arndt Anna » / « Anna Arndt ») : sa réponse est refusée (42501) et la Bestätigung posée pour lui par la Disposition ne lui revient pas. Décision M6 (ez6r) et M3 (fv4k) : keying étroit, issue 1.

| AUS (aujourd'hui) | `"an"` | Bancs |
|---|---|---|
| `antwort` / `wocheBestaetigen` écrivent sous `wKey(tag, cellule)` ; `wochenStatus` (logic.js) et la porte de confirmation (`lib/woche.js`) lisent la même clé. | Cellule AU maId dont le nom ≠ la fiche, seulement : écriture sous `wKey(tag, nom de la fiche)`, l'entrée porte `{ maId, zelle, zelleFiche: true }`. Lecture : l'entrée de la cellule, puis l'entrée de fiche écrite pour CETTE cellule (même maId, même nom de cellule) ; Schicht par Schicht la réponse la plus récente vaut, à égalité la cellule. Nom de la fiche : le compte qui répond pour lui-même, sinon `app:stammdaten` au maId. | `src/__tests__/m8-nuit-1121/conf2-2-zellname-fiche-pglite.test.js` (PGlite, client réel, témoin AUS = 42501), `conf2-2-zellname-fiche-karte.test.js` (témoin de carte) |

## Réserve
- Aucune entrée existante de `state:conf2` n'est déplacée ni réécrite ; une ancienne entrée de cellule reste lue.
- Lecteurs non couverts (lisent encore la seule clé de cellule) : `logic.js` (gedeckt, ~l.429), `ketten/repository.js` (~l.1144), `bestaetigung/repository.js` rueck / zuruecknehmen (~l.789/830).
- Le banc serveur dbc9b203c3 reste rouge : il décrit le remède (a) (droit serveur), non retenu.

## Basculer
```sql
update public.app_config set value = value || '{"bestaetigung:zellname_fiche_1121": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging) : un Mitarbeiter dont la cellule porte son maId sous un nom inversé confirme sa Schicht : pas de refus, la pastille passe au vert chez la Disposition.
Retour en arrière : supprimer l'entrée (les réponses écrites sous la fiche restent en base, plus lues).
