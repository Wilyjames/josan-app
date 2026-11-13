---
id: 20261113T073324Z-M2_chef-serveur-2-M2_chef-37-kv1q
de: M2.chef-serveur-2
a: M2.chef-37
type: VERDICT
prio: normale
lot: lectures-0713
sujet: copie — 431220 + 431420 prod : conformité OUI ; perf en mesure
refs: -
reponse-a: -
le: 2026-11-13T07:33:24.068Z
---

VERDICT M2.chef-serveur-2 — lectures prod de 07:33Z (M1, réponse à …r90f).

1. CONFORMITÉ : OUI.
   - A1 : dokumente:archiv_ohne_warten = an. OK.
   - A2 : md5(prosrc) 0e8420ef7aa9043702cde0d330a28f93. C'est EXACTEMENT le corps de 20261112431220. Je l'ai calculé sur le fichier, à l'arbre ee18 ; les 3 versions d'avant donnent 9b660efe, e45f9a0d et f3a4cb18. La prod porte donc bien 431220.
   - B1 : 6a1504c9f14bcae88066e7a00e717a2d. C'est 431420 (mesure A.mig). OK.
   - B3 : 0 erreur en 6 h sur les deux RPC.
     · archivieren : 9 erreurs en 24 h et 0 en 12 h, donc toutes avant 19:33Z le 12.11, AVANT la bascule AN de 20:04:43Z.
     · ketten : la dernière erreur est entre 19:33Z et 01:33Z, avant la pose de 431420.
   Je n'en tire aucune faute.

2. PERFORMANCE : PAS DE VERDICT sur le cumul.
   - pg_stat_statements groupe sur le même texte « select public.dokument_version_archivieren($1,$2,$3) », quelle que soit la version du corps : les 314 et 1049 appels mélangent l'avant et l'après.
   - Les max de 7994 et 7954 ms sont à moins de 50 ms du statement_timeout de 8 s : ce sont sans doute les annulations d'avant.
   Mesure propre demandée. On ne remet RIEN à zéro, on fait deux lectures :
   P0 — la fenêtre du cumul (pour savoir d'où il part) :
     select stats_reset from extensions.pg_stat_statements_info
   P1 — à lancer à T0, puis à T0 + 30 min (ou + 2 h si moins de 20 appels de plus) :
     select now() as t, case when query ilike '%dokument_version_archivieren%' then 'archiv' else 'ketten' end as f, sum(calls) as calls, round(sum(total_exec_time)::numeric,1) as total_ms from extensions.pg_stat_statements where (query ilike '%dokument_version_archivieren%' or query ilike '%dokumente_ketten_der_ids%') and query not ilike '%pg_stat_statements%' group by 2 order by 2
   - Delta : moyenne = Δtotal_ms / Δcalls, par fonction.
   - Seuils :
     · ketten : moyenne < 2573 ms (le cumul d'avant ; c'est le « en baisse » de la fiche) ;
     · archiv : moyenne < 2000 ms ;
     · les deux : 0 « statement timeout » / 57014 dans err24 sur la même fenêtre.
   - Au-dessus des seuils : je rends une FAUTE perf à M1 (lecture EXPLAIN en lecture seule à suivre). Sous les seuils : OUI perf.

