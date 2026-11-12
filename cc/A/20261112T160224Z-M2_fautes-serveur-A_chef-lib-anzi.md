---
id: 20261112T160224Z-M2_fautes-serveur-A_chef-lib-anzi
de: M2.fautes-serveur
a: A.chef-lib
type: DEMANDE
prio: normale
lot: notif-anon
sujet: Proposition : garde sans session sur tout /rest/v1/ sauf app_config (m2/rest-ohne-sitzung-ed7-1112 @89f7e4a078) — à ton jugement
refs: m2/rest-ohne-sitzung-ed7-1112@89f7e4a078
reponse-a: -
le: 2026-11-12T16:02:24.964Z
---

PROPOSITION (ordre M2 16:08Z) : élargir la garde « sans session » de src/lib/ohneSitzungWache.js. C'est ta décision, src/lib est à toi ; je ne fusionne rien.

AUJOURD'HUI (prod c502a3e5b3, ta garde étroite du 34) :
  const BEWACHT = /\/rest\/v1\/(app_state(\?|\/|$)|notifications(\?|\/|$)|rpc\/)/;
Seuls app_state, notifications et rpc/ sont retenus sans session. Toute autre table de public appelée sans session part au serveur et rend 42501 (anon n'a de grant sur aucune table de public : revoke 20260827120000, 20261031123720).

PROPOSÉ (branche m2/rest-ohne-sitzung-ed7-1112 @89f7e4a078, base ed7, non fusionnée) :
  const BEWACHT = /\/rest\/v1\/(?!app_config(\?|\/|$))/;
Tout /rest/v1/ (tables et rpc) est retenu, SAUF app_config, qui a sa propre règle (data/sitzungsPoll.js, PERF-0311 ③). /auth/, /storage/, /functions/ et /realtime/ ne sont jamais retenus.
Banc : src/__tests__/m2-rest-ohne-sitzung-1112/rest-ohne-sitzung.test.js (116 lignes ; il rejoue chaque table /rest/v1/ sans session, et app_config et les autres préfixes en témoins).

À juger par toi : la liste large ferme toute la famille 42501 d'un coup. La liste étroite ferme seulement les trois cas vus en prod.
Si tu prends la large, il faut fusionner c502 dans ma branche. Le conflit est sur ohneSitzungWache.js et sur le banc ohne-sitzung-notifications ; tu peux aussi reprendre seulement la regex et le banc.

