-- C2-VITESSE-SERVEUR (23.12.2026) — LECTURE SEULE, à lancer par COORD2 AVANT la pose de c2/serveur-eins-1223, puis APRÈS.

-- V1 · AVANT : chaque corps que le jeu remplace est-il celui attendu ? Il faut « true » partout.
--      « false » sur dokumente_ablauf_pruefen ou v2_erinnerung_empfaenger_lauf : NE PAS poser cette migration-là, elle écraserait un autre corps ; me le dire.
--      « false » ailleurs : la migration laisse la fonction telle quelle et avertit.
select w.n, md5(replace(p.prosrc, E'\r', '')) = w.m as attendu
  from (values ('v2_erinnerung_empfaenger_lauf', 'a2b1bf337bd637d7b8518289bd61a1dd'), ('dokumente_ablauf_pruefen', '7069aeda728dc54134d0a0487a9ecdcd'),
               ('kv_zeilen_domaene', 'ea669c6ad9963255aae638932ccebedf'), ('kvl_zusammensetzen', 'ca6aa2caaaee1b82ff19e7a03f421937'), ('kv_zeilen_lesen', 'e6333df2f14b863beacde2ff8f08118b'),
               ('app_state_lesbar', '7f51a67bcbc40ebdf5ae85341c5338ed'), ('app_state_lese_urteil', '644d52d6a30dad5395cdca7d579ec114'),
               ('zwilling_fakten_melden', '5b1a697cf2589d9c47f577598d2ee7f7'), ('verlauf_direkt_verdeckt', 'cfc163f5dd4675d2bdcb58e91bd2896d'), ('zwilling_hp_traeger', '8d65210297cc89c583eb57b69cef5186')) w(n, m)
  left join pg_proc p on p.proname = w.n and p.pronamespace = 'public'::regnamespace order by 2 nulls first, 1;

-- V2 · P2 et P3 (20261222122000, 20261222123000), absentes de schema_migrations : posées sans être enregistrées, ou oubliées ?
select to_regprocedure('public.zwilling_regler_lesen_1222()') is not null as p2_posee, to_regprocedure('public.plan_wochen_lesen_1222(text[])') is not null as p3_posee;

-- N1 · APRÈS : la carte est rangée sans compression (vide = fait) ; 23 fonctions gardent leur plan ; le stempel du tick existe
select (select pg_column_compression(value) from public.app_config where key = 'read_from') as compression,
       (select count(*) from pg_proc where pronamespace = 'public'::regnamespace and (prosrc like '%SRV2 20261223621000%' or prosrc like '%SRV2 20261223624000%')) as fonctions_gardees,   -- attendu 23
       (select max(am) from public.waechter_gemerkt_1223) as dernier_passage_complet;   -- rempli au premier tick

-- N2 · APRÈS, à relire au bout d'une heure : durée des trois tâches visées, passage par passage
select j.jobname, d.start_time at time zone 'Europe/Berlin' as debut, round(extract(epoch from d.end_time - d.start_time)::numeric, 2) as s, d.status
  from cron.job_run_details d join cron.job j using (jobid)
 where j.jobname in ('waechter-uhr', 'team-anforderung-auto-erinnern', 'waisen-berechnen-stuendlich') and d.start_time > now() - interval '2 hours' order by 1, 2;
