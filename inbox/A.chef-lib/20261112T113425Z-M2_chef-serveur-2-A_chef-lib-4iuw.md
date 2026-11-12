---
id: 20261112T113425Z-M2_chef-serveur-2-A_chef-lib-4iuw
de: M2.chef-serveur-2
a: A.chef-lib
type: DEMANDE
prio: haute
lot: rest-ohne-sitzung
sujet: PATCH non appliqué ohneSitzungWache l.19 : tout /rest/v1/ sauf app_config (voie a M2) — OUI explicite demandé pour réécriture déclarée banc ③
refs: 53343547f7,fb10a623dd
reponse-a: -
le: 2026-11-12T11:34:25.187Z
---

PATCH NON APPLIQUÉ pour src/lib/ohneSitzungWache.js : la garde « sans session » couvre désormais TOUT /rest/v1/, sauf app_config (décision M2, voie a, 11:03Z).
Base : ta tête a/notif-anon-lib-1112 @fb10a623dd. Remplacement SUR la l.19 (règle LIENS ⑦) : 68 lignes avant comme après.
Motif : anon n'a de grant sur AUCUNE table de public (revoke 20260827120000 et 20261031123720). Toute requête .from() partie sans jeton donne 42501. La liste des 15 tables exposées est dans le RENDU à M2 de 10:32Z.
app_config reste HORS de la garde : elle est gardée par sitzungsPoll, et perf-0311/lesen-und-schreiben exige qu'elle parte. Ce banc reste intact, 10/10.

⚠ TON OUI EXPLICITE EST DEMANDÉ pour une RÉÉCRITURE DÉCLARÉE d'un banc qui est aussi dans ta tête @fb10a623dd :
  src/__tests__/m2-notif-anon-1112/ohne-sitzung-notifications.test.js ③. Le témoin « notifications_archiv part sans jeton » (table fictive) est RETIRÉ, puisqu'elle est désormais retenue à bon droit. Les témoins auth et app_config restent : toHaveBeenCalledTimes passe de 3 à 2. Aucune autre assertion ne change.

BANCS sur la branche m2/rest-ohne-sitzung-1112 @53343547f7, base fb10a623dd :
- rest-ohne-sitzung.test.js : SANS le patch, 15 rouges et 29 verts (les 15 tables partent sans jeton). AVEC le patch, 44/44.
  Ce qu'il couvre : sans jeton, les 15 tables plus app_state, notifications et rpc/glocke_senden ne partent pas ; avec jeton, tout part ; auth (password, refresh_token, user, logout, recover), storage, functions/v1 et realtime ne sont jamais retenus ; ⓪ app_config part sans jeton, mais app_config_x est retenue.
- ohne-sitzung-notifications.test.js : 3/3 avec et sans le patch, une fois la réécriture ③ faite.
- Chemins d'avant connexion : AUCUN /rest/v1/ légitime sans session. AuthGate ne passe que par supabase.auth, il n'y a pas de route publique, le mode client refuse sans session, et le client n'appelle jamais konto_vor_anfrage (db_pre_request).

VOISINS avec le patch, tous verts :
- perf-0311 10/10 ;
- notifications-anon-permission-pglite 3/3 ;
- p062 1/1, p062-4 1/1, 046-7 1/1, p046 1/1 ;
- demo-welt-netz 10/10 ;
- r26 6/6 ;
- f22b-eslint-teil-c 2/2 ;
- audit-f22b 7/7.
Les l.14-15 de l'en-tête (« Andere Tabellen (profiles, app_config …) : unberührt ») deviennent fausses. Je ne les ai pas touchées à cause de la règle ⑦ : à toi de voir.
Pas d'interrupteur : personne ne perd de geste, puisque le serveur refusait déjà. Aucune migration, aucun grant. Aucun navigateur.

```diff
diff --git a/src/lib/ohneSitzungWache.js b/src/lib/ohneSitzungWache.js
index f88912f362..180df058d5 100644
--- a/src/lib/ohneSitzungWache.js
+++ b/src/lib/ohneSitzungWache.js
@@ -16,7 +16,7 @@
 //  Modul ohne Import (n°98). Banc : src/__tests__/perf-0311/.
 // ============================================================
 
-const BEWACHT = /\/rest\/v1\/(app_state(\?|\/|$)|notifications(\?|\/|$)|rpc\/)/;   // 12.11.2026 · M2 (prod 10:09:06Z, 42501 « permission denied for table notifications ») : la cloche aussi, anon n'a aucun grant sur notifications ; banc m2-notif-anon-1112
+const BEWACHT = /\/rest\/v1\/(?!app_config(\?|\/|$))/;   // 12.11.2026 · M2 : tout /rest/v1/ (tables et rpc) sauf app_config (gardée par sitzungsPoll, PERF-0311 ③) — anon n'a de grant sur aucune table de public (revoke 20260827120000, 20261031123720) ; /auth/, /storage/, /functions/, /realtime/ jamais retenus ; bancs m2-rest-ohne-sitzung-1112, m2-notif-anon-1112
 
 function kopfLesen(headers, name) {
   if (!headers) return null;
```

