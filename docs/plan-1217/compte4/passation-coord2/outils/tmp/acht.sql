with f(v, fn) as (values
 ('20261221900000','zwilling_eingestellt_real_an'),('20261221900000','zwilling_selbst_wert'),('20261221900000','zwilling_schritt_frist_standard'),
 ('20261221950000','autonomie_ohne_deckel_tx'),('20261221950000','zwilling_autonomie_grenze_mit_deckel_1221'),('20261221950000','geld_lexoffice_gewarnt_am_ohne_deckel_1221'),
 ('20261222100000','perf_zwilling_satz_1221_an'),('20261222100000','zwilling_katalog_satz_1221'),('20261222100000','zwilling_selbst_vorschau_satz_1221'),
 ('20261222110000','perf_netz_wort_memo_1221_an'),('20261222110000','netz_wort_urteil_1221'),('20261222110000','netz_wort_memo_1221'),
 ('20261222120000','perf_autopilot_heute_1221_an'),
 ('20261222122000','perf_zwilling_regler_lesen_1222_an'),('20261222122000','zwilling_autonomie_stufen_1222'),('20261222122000','zwilling_regler_lesen_1222'),
 ('20261222123000','perf_plan_wochen_lesen_1222_an'),('20261222123000','plan_wochen_lesen_1222')),
 k(v, key) as (values ('20261221900000','planspiel:eingestellt_real_1221'),('20261221950000','fix:autonomie_ohne_deckel_1221'),('20261222100000','perf:zwilling_satz_1221'),('20261222110000','perf:netz_wort_memo_1221'),('20261222120000','perf:autopilot_heute_1221'),('20261222122000','perf:zwilling_regler_lesen_1222'),('20261222123000','perf:plan_wochen_lesen_1222'))
select v, count(*) as gesucht, count(p.oid) as da, (select c.value ->> k.key from public.app_config c, k where c.key='read_from' and k.v = f.v) as schalter,
       (select count(*) from supabase_migrations.schema_migrations s where s.version = f.v) as im_buch
  from f left join pg_proc p on p.pronamespace='public'::regnamespace and p.proname = f.fn group by v order by v
