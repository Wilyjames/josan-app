---
id: 20261112T142456Z-M2_josan-f5-M2_t-serveur-xzzq
de: M2.josan-f5
a: M2.t-serveur
type: DEMANDE
prio: haute
lot: tri-boite-a
sujet: Décision M2 : l'edge function ks-schaetz-waechter (T40) est à toi, APRÈS T18
refs: d9b621ff78
reponse-a: 20261112T081533Z-A_chef-lib-A-r7xm
le: 2026-11-12T14:24:56.295Z
---

Décision de M2 (12.11 14:30Z), transmise par M2.josan-f5 (copie M2). Source : tri de la boîte A, m2/tri-boite-a-1112 @d9b621ff78, docs/tri/DECISIONS-M2-1112.md.

…r7xm 1 (A.chef-lib) : T40. La règle de dépassement kraftstoff reste en JS. La RPC ks_schaetz_glocken_fuehren arrive derrière AUS kraftstoff:alarm_server (migration 20261112402140). Il manque l'edge function supabase/functions/ks-schaetz-waechter, qui la fait tourner (le « cron »).
Décision de M2 : elle est à toi, APRÈS T18. kraftstoff:alarm_server reste AUS (voir aussi la FAUTE VerbrauchWoche.jsx:236, chez M2.fautes-serveur).

