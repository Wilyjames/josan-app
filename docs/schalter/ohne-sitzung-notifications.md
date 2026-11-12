# Garde sans session — `/rest/v1/notifications` (SANS interrupteur)

**Fichier :** `src/lib/ohneSitzungWache.js`. On ajoute `notifications` à `BEWACHT`, à côté de `app_state` et de `rpc/`. PATCH posé par A.chef-lib.

**Interrupteur :** aucun, sur décision de M2 du 12.11.2026 à 10:27Z.

## Motif

En prod, le 12.11.2026 à 10:09:06Z, une session Android venait de s'ouvrir quand une requête sur la cloche a reçu « permission denied for table notifications » (42501).

Une requête REST sur `notifications` peut partir sans jeton d'utilisateur : au démarrage, avant que la session soit posée, ou après un refresh tombé. Elle arrive alors sous le rôle `anon`, qui n'a **aucun grant** sur `public.notifications`.

## Ce que fait la garde

Sans jeton d'utilisateur, la requête ne part pas. Le client reçoit le 401 local `PGRST301`, qui se lit comme une session morte (`istSitzungTot`). C'est déjà la règle pour `app_state` et les RPC, depuis PERF-0311 ③.

Avec un jeton d'utilisateur, rien ne change.

## Pourquoi pas d'interrupteur

- **Personne ne perd de geste.** Sans session, le serveur refuse déjà la même requête (42501). Seul le libellé de l'échec change, et la requête ne quitte plus l'appareil.
- **Un interrupteur ne pourrait pas jouer son rôle.** `read_from` vit dans `app_config`, qui n'a pas de grant pour anon. Sans session, il est illisible : un interrupteur vaudrait AUS justement au démarrage, c'est-à-dire dans le cas visé.
- **La règle du module l'interdit.** Le module est sans import (n°98).

## Bancs

Sur la branche `m2/notif-anon-1112` :

- `src/__tests__/m2-notif-anon-1112/ohne-sitzung-notifications.test.js` : ROUGE sans le PATCH (① la requête part), 3/3 avec.
- `src/__tests__/m2-notif-anon-1112/notifications-anon-permission-pglite.test.js` : 3/3. Il établit que le message exact n'est rendu qu'au rôle anon : authenticated ne le reçoit jamais en lecture ni en mise à jour, aucune fonction invoker n'est en cause, et la table est hors de la publication realtime.

## Retour arrière

Retirer `notifications(\?|\/|$)|` de `BEWACHT`, puis redéployer le client. Rien à défaire côté serveur.
