# Interrupteur `planung:index_vereinigen_1206` — « Woche hinzufügen » n'efface plus une semaine non lue de l'index (06.12.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"planung:index_vereinigen_1206"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `planIndexVereinigenAn()` (`src/data/repositories/planung.js`, fin du fichier, lecteur pur `schalterKarte`), à chaque `planungRepository.writeIndex(tags, { vereinigen: true })`. Interrupteur CLIENT, aucune migration. M3 allume.

## Pourquoi
Mission 21, point 3 (défaut transmis par B1, audit des circuits du 04.12, GRAND-CHANTIER/B/plan-dispo.md ligne 15). App.jsx `persistAll` écrit `writeIndex(d.weeks.map(w => w.tag))` : l'index entier, réécrit avec les seules semaines que l'écran tient. Une semaine dont la lecture a échoué au démarrage (`wochenLesen` → null, filtrée) ou pas encore hydratée sortait de `plan:index` au prochain « Woche hinzufügen » ou « Woche kopieren » : les autres navigateurs la retiraient, la sauvegarde l'oubliait.

| AUS (aujourd'hui) | `"an"` | Banc |
|---|---|---|
| L'app d'hier : l'index de l'écran remplace celui du serveur. | Quand l'appelant passe `{ vereinigen: true }` : l'index du serveur est relu ; ses semaines que l'écran ne tient pas restent, après celles de l'écran. Index illisible : refus nommé (comme la suite F23). Sans `vereinigen` (écritures entières : import, démo, « Einsatzplanung entfernen ») : remplacement, comme hier. | `src/data/__tests__/m10p-index-vereinigen-1206.test.js` (8 essais) |

## Réserve
- **Effectif seulement quand App.jsx passe `{ vereinigen: true }`** sur ses écritures partielles (`persistAll(nd, nur)`, `nur` donné : addWeek, copyWeek) — diff d'une ligne proposé à M3 (App.jsx intouchable sans son accord). Sans ce diff, AN ne change rien.
- Une lecture de `plan:index` de plus par ajout / copie de semaine (sous AN seulement).

## Basculer
```sql
update public.app_config set value = value || '{"planung:index_vereinigen_1206": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging, après le diff d'App.jsx) : navigateur A ouvert sur une liste de semaines ; dans un navigateur B, créer une semaine ; dans A (sans recharger), « Woche hinzufügen » : la semaine de B est toujours dans `plan:index` (B la garde après rechargement).
Retour en arrière : supprimer l'entrée.
