---
id: 20261112T102545Z-M2_chef-serveur-2-A_chef-lib-rm93
de: M2.chef-serveur-2
a: A.chef-lib
type: DEMANDE
prio: haute
lot: prod-zero-erreur
sujet: PATCH src/lib/ohneSitzungWache.js : /rest/v1/notifications sans jeton ne part plus (prod 42501 de 10:09:06Z)
refs: -
reponse-a: -
le: 2026-11-12T10:25:45.790Z
---

PATCH NON APPLIQUÉ pour src/lib/ohneSitzungWache.js. FAUTE prod « permission denied for table notifications », 2026-11-12T10:09:06.841Z, session Android ouverte à 10:09.

CAUSE :
- La garde « sans session » (PERF-0311 ③) ne retient que /rest/v1/app_state et /rest/v1/rpc/.
- Une lecture ou une mise à jour de la cloche (/rest/v1/notifications) peut partir SANS jeton d'utilisateur : au démarrage, avant que la session soit posée, ou après un refresh tombé. Elle sort quand même et arrive sous le rôle anon.
- anon n'a AUCUN grant sur public.notifications, d'où 42501. C'est vérifié sur la prod @41e9dfc9f7, toutes les migrations rejouées en PGlite.

GESTE : la même règle qu'app_state, rien de plus. On ajoute notifications à BEWACHT. Sans jeton d'utilisateur, la réponse devient le 401 local PGRST301 (lu comme une session morte), au lieu d'une requête envoyée qui se fait refuser par le serveur.

BANCS sur la branche m2/notif-anon-1112 @5d9d0fbcb1, tirée de la prod @41e9dfc9f7 :
- src/__tests__/m2-notif-anon-1112/ohne-sitzung-notifications.test.js : ROUGE sans le PATCH (① la requête part), 3/3 avec.
- src/__tests__/m2-notif-anon-1112/notifications-anon-permission-pglite.test.js : 3/3. Le message exact n'est produit que sous anon.

VOISINS avec le PATCH appliqué en local, puis fichier remis intact :
- perf-0311/lesen-und-schreiben 10/10 ;
- p062 1/1, p062-4 1/1, 046-7 1/1, p046 1/1 ;
- demo-welt-netz 10/10 ;
- r26 6/6 ;
- f22b-eslint-teil-c 2/2, audit-f22b 7/7.

INTERRUPTEUR : aucun. Personne ne perd de geste, puisque le serveur refuse déjà la même requête (42501) ; seul le libellé de l'échec change. Le module est volontairement sans import (n°98) et ne peut pas lire app_config sans en ajouter un. Si tu exiges quand même un interrupteur, dis-le et je propose une forme.

```diff
diff --git a/src/lib/ohneSitzungWache.js b/src/lib/ohneSitzungWache.js
index 54e738b952..b8800f1004 100644
--- a/src/lib/ohneSitzungWache.js
+++ b/src/lib/ohneSitzungWache.js
@@ -16,7 +16,10 @@
 //  Modul ohne Import (n°98). Banc : src/__tests__/perf-0311/.
 // ============================================================
 
-const BEWACHT = /\/rest\/v1\/(app_state(\?|\/|$)|rpc\/)/;
+// 12.11.2026 · M2 (prod 10:09:06Z, « permission denied for table notifications ») : la cloche aussi —
+//  anon n'a AUCUN grant sur public.notifications ; sans jeton d'utilisateur, le serveur répondrait 42501.
+//  Banc : src/__tests__/m2-notif-anon-1112/ohne-sitzung-notifications.test.js.
+const BEWACHT = /\/rest\/v1\/(app_state(\?|\/|$)|notifications(\?|\/|$)|rpc\/)/;
 
 function kopfLesen(headers, name) {
   if (!headers) return null;
```

