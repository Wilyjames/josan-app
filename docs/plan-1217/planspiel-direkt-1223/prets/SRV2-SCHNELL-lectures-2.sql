-- SRV2-SCHNELL (24.12.2026) : LECTURE SEULE, pour COORD2. Rien n'est écrit. Aucun nom, aucun montant dans la sortie.

-- 1. La place de la lecture gardée est-elle redevenue lente ? « rapide » : rien à faire. « lente » : poser 20261223665000.
select case when prosrc like '%SRV2 20261223629000%' or prosrc like '%SRV2 20261223665000%' then 'rapide' else 'lente' end as platz,
       md5(replace(prosrc, E'\r', '')) as empreinte   -- attendu si lente : 2cd34f48319b043edf5bdf15659cf4ed
  from pg_proc where pronamespace = 'public'::regnamespace and proname = 'planspiel_fassung_platz';

-- 2. Les accélérations déjà posées sont-elles encore là ? Une ligne absente ou un nombre plus petit : une migration plus récente a remis l'ancien texte.
--    Attendu au moins : 621000 16 · 622000 3 · 623000 1 · 624000 7 · 625000 1 · 626000 6 · 628000 7 · 636000 1 · 640000 et 641000 1 ou plus ·
--    643000 1 · 651000 1 ou plus · 654000 1 · 655000 1 · 656000 2 · 657000 1 · 663000 1.
select m[1] as migration, count(distinct p.oid) as fonctions
  from pg_proc p, regexp_matches(p.prosrc, '20261223(6[0-6][0-9]{4})', 'g') m
 where p.pronamespace = 'public'::regnamespace group by 1 order by 1;

-- 3. Les lectures d'aujourd'hui, pas celles depuis des mois. À lancer DEUX FOIS, à une heure d'écart, un matin de travail.
--    Moyenne de l'heure = (ms_total de la 2e fois - ms_total de la 1re) / (appels de la 2e - appels de la 1re).
select now() as quand, left(regexp_replace(query, '\s+', ' ', 'g'), 90) as demande, sum(calls) as appels, round(sum(total_exec_time)::numeric) as ms_total
  from extensions.pg_stat_statements
 where query ~ '(app_state_eigen_viele_lesen|app_state_eigen_lesen|verlauf_seite_brut|netz_zwilling_verlauf|zwilling_mein_zwilling_profil_lesen|planspiel_fassung|kv_tabellen_lesen|plan_wochen_lesen|dokumente_koepfe_stand_seit|zwilling_autonomie_lesen)'
   and query !~* 'pg_stat_statements'
 group by 2 order by 4 desc limit 40;

-- 4. verlauf_gezielt passe-t-elle encore par son chemin rapide (633000) ? « non » : verlauf_seite a changé après la pose (sans doute 149100).
--    La réponse reste juste, seulement lente. Remède : jouer l'inverse de 633000, puis 633000.
select case when position(md5(s.prosrc) in g.prosrc) > 0 then 'oui' else 'non' end as chemin_rapide
  from pg_proc s, pg_proc g
 where s.pronamespace = 'public'::regnamespace and s.proname = 'verlauf_seite'
   and g.pronamespace = 'public'::regnamespace and g.proname = 'verlauf_gezielt';
