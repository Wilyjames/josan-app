# Interrupteur `planung:index_vereinigen_1206` — « Woche hinzufügen » n'efface plus une semaine non lue de l'index (06.12.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"planung:index_vereinigen_1206"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `planIndexVereinigenAn()` (`src/data/repositories/planung.js`, fin du fichier, lecteur pur `schalterKarte`), à chaque `planungRepository.writeIndex(tags, { vereinigen: true })`. Interrupteur CLIENT, aucune migration. M3 allume.

## Pourquoi
Mission 21, point 3 (défaut transmis par B1, audit des circuits du 04.12, GRAND-CHANTIER/B/plan-dispo.md ligne 15). App.jsx `persistAll` écrit `writeIndex(d.weeks.map(w => w.tag))` : l'index entier, réécrit avec les seules semaines que l'écran tient. Une semaine dont la lecture a échoué au démarrage (`wochenLesen` → null, filtrée) ou pas encore hydratée sortait de `plan:index` au prochain « Woche hinzufügen » ou « Woche kopieren » : les autres navigateurs la retiraient, la sauvegarde l'oubliait.

| AUS (aujourd'hui) | `"an"` | Banc |
|---|---|---|
| L'app d'hier : l'index de l'écran remplace celui du serveur. | Quand l'appelant passe `{ vereinigen: true }` : l'index du serveur est relu ; ses semaines que l'écran ne tient pas restent, après celles de l'écran. Index illisible : refus nommé (comme la suite F23). Sans `vereinigen` (écritures entières : import, démo, « Einsatzplanung entfernen ») : remplacement, comme hier. | `src/data/__tests__/m10p-index-vereinigen-1206.test.js` (14 essais, dont 6 sur les vraies lignes de persistAll d'App.jsx) |

## Réserve
- App.jsx l.2286 (`persistAll`) passe `nur?{vereinigen:true}:undefined` (oui de principe de M3, 06.12 06:00Z ; M3 relit le hunk à la pose) : écritures partielles seulement (addWeek, copyWeek). Le banc rejoue aussi les vraies lignes de persistAll : rouge 3/14 avant la ligne d'App.jsx, vert 14/14 après.
- Une lecture de `plan:index` de plus par ajout / copie de semaine (sous AN seulement).

## Basculer
```sql
update public.app_config set value = value || '{"planung:index_vereinigen_1206": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging) : navigateur A ouvert sur une liste de semaines ; dans un navigateur B, créer une semaine ; dans A (sans recharger), « Woche hinzufügen » : la semaine de B est toujours dans `plan:index` (B la garde après rechargement).
Retour en arrière : supprimer l'entrée.
