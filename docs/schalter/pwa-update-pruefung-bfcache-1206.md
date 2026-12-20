# Interrupteur `pwa:update_pruefung_bfcache_1206` — la vérification du worker survit au bfcache (06.12.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"pwa:update_pruefung_bfcache_1206"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu une fois au chargement de la page par `src/main.jsx` (`schalterAn`, data/backendFlag.js), passé à `pagehideWache()` (`src/modules/pwa/bfcachePruefung.js`). Interrupteur CLIENT, aucune migration. M3 allume.

## Pourquoi
Mission 21, point 8 (défaut transmis par B5, audit des circuits du 04.12, GRAND-CHANTIER/B/echtzeit-nav.md ligne 4). L'écouteur `pagehide` (`{ once: true }`) de main.jsx coupait la vérification `reg.update()` (toutes les 60 s et au retour au premier plan) à chaque pagehide, y compris à l'entrée au bfcache (`e.persisted`). Une PWA restaurée du bfcache (iOS surtout) ne redemandait plus jamais le worker : le chemin « neue-version » ne servait plus, seule la Versionswache (index.html toutes les 5 min) rattrapait.
Prouvé par le banc, qui exécute les vraies lignes de main.jsx : sur la base 4673161e5a, après pagehide `persisted` puis pageshow `persisted`, 0 vérification en 2 minutes (rouge 2/7).

| AUS (aujourd'hui) | `"an"` | Banc |
|---|---|---|
| L'app d'hier : `{ once: true }`, le premier pagehide coupe tout, bfcache compris. | Un pagehide `persisted` (entrée au bfcache) ne coupe rien ; un pageshow `persisted` vérifie tout de suite ; un pagehide non `persisted` (vraie fermeture) coupe tout, comme hier. | `src/modules/pwa/__tests__/m10p-bfcache-update-pruefung-1206.test.js` (7 essais : lignes trouvées, témoin, AUS = défaut, AN, AN deux allers-retours, AN fermeture, la garde seule) |

## Réserve
- Lue au chargement : une bascule vaut à partir du chargement suivant de la page.
- Aucun écran ne change ; seul le nombre de requêtes `reg.update()` d'une page restaurée revient à celui d'une page neuve.

## Basculer
```sql
update public.app_config set value = value || '{"pwa:update_pruefung_bfcache_1206": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging, iPhone ou Chrome avec bfcache) : ouvrir l'app, aller sur un autre site, revenir par « Retour » (restauration bfcache) : l'onglet Réseau montre une requête `sw.js` tout de suite, puis chaque minute.
Retour en arrière : supprimer l'entrée.
