-- =============================================================================
--  A.mig · 12.11.2026 · SONDES DU 34 APRÈS POSE (staging d'abord, puis prod) — à jouer par le poseur SEUL.
--  LECTURE SEULE : aucun DDL, aucune écriture (un SELECT).
--  Commande :
--    node scripts/v10/balayage/sql-mondes.mjs staging    "$(cat docs/a-mig-34/sondes-34.sql)"
--    node scripts/v10/balayage/sql-mondes.mjs production "$(cat docs/a-mig-34/sondes-34.sql)"
--  Résultat : une ligne par sonde (sonde, ok, detail). ATTENDU : ok = true partout.
--  « corps » = md5(prosrc) attendu, mesuré sur PG16 local (prod 33a + FILE-34). Un écart de corps
--  sur une fonction GREFFÉE peut venir d'un corps de prod qui différait déjà avant (espaces) : à lire, pas à rejeter d'office.
--  Prouvé sur PG16 local : base n28 (prod 33a + FILE-34) → tout vrai sauf « registre » (psql local n'inscrit pas
--  les versions) ; base p33a (sans le 34) → faux.
-- =============================================================================
with
reg as (select v, exists (select 1 from supabase_migrations.schema_migrations m where m.version = v) ok
          from unnest(array['20261111104000','20261111104100','20261111104200','20261111429000','20261111429100','20261111429200','20261111429300','20261111429320','20261111429400','20261111429410','20261111429420','20261111429430','20261111429440','20261111429500','20261111429520','20261111429530','20261111429700','20261111429810','20261111429820','20261111429840','20261111429850','20261111429942','20261111429944','20261111431000','20261112402100','20261112402110','20261112402130','20261112418401']) v),
fn(sig, corps, acl) as (values
  ('antraege_form_check_an()', 'cf302cbe0087a17d86027c21a9ed9f4e', 'postgres=X/postgres,service_role=X/postgres'),
  ('antraege_form_tag_ok(text)', 'd800d90b58b7743c693984380513d98b', 'postgres=X/postgres,service_role=X/postgres'),
  ('antraege_form_verstoesse(jsonb,jsonb)', '6c780fba7f8b818da596e2802f848483', 'postgres=X/postgres,service_role=X/postgres'),
  ('app_state_antraege_form_garde()', 'b1780ed7a8dcf2faf74b2fb5e12b70b8', 'postgres=X/postgres,service_role=X/postgres'),
  ('app_state_eigen_spec_von(text)', '6f1b3ef9d4e77748c16f290ed5f33ee5', 'postgres=X/postgres,service_role=X/postgres'),
  ('app_state_journal_nur_anhaengen()', '766bed1f196b7807508c45eaddd7efc9', 'postgres=X/postgres,service_role=X/postgres'),
  ('app_state_key_unveraenderlich()', '7da636d0dbb547796c3f12a010519c78', 'postgres=X/postgres,service_role=X/postgres'),
  ('app_state_key_unveraenderlich_ein()', 'c60b0858a8c1a8194151689d859b0aaa', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('app_state_lesbar(text)', '91f229eb75076c671ecab0d624509449', 'postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres'),
  ('app_state_lese_rest_recht(text)', 'cbd715ab44b17a7e7029dab62cfe4e4d', 'postgres=X/postgres,service_role=X/postgres'),
  ('app_state_lese_rest_urteil(text)', 'cddc14f4492cfae008c2e8c0bcec083d', 'postgres=X/postgres,service_role=X/postgres'),
  ('app_state_ma_eintrag_eigen(jsonb,jsonb,text,text,jsonb)', '43f15e6f991782177d17b540e630a7cc', 'postgres=X/postgres,service_role=X/postgres'),
  ('app_state_tausch_entscheiden_garde()', '7c981dd27d7e2bd5d14505867922eca1', 'postgres=X/postgres,service_role=X/postgres'),
  ('app_state_vorschuss_garde()', '812e830323ced97dfefd9b8bbca71f1c', 'postgres=X/postgres,service_role=X/postgres'),
  ('arbzg_ausnahme_setzen(uuid,date,text,text)', '84b7e02d33d641c65c4057e7cbcd851d', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('arbzg_schicht_tor()', 'c911ca363d70857f5a581489e45ae073', 'postgres=X/postgres,service_role=X/postgres'),
  ('arbzg_streng_an()', 'b0350f153503017446aff77cb73ea769', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('arbzg_tag_befund(uuid,date)', 'd7aa1dd445054ad045b32639fdd76840', 'postgres=X/postgres,service_role=X/postgres'),
  ('arbzg_tag_pruefen(uuid,date)', '1e7bb570e6a57190c45ce0d2d5abd5f1', 'postgres=X/postgres,service_role=X/postgres'),
  ('arbzg_zuweisung_tor()', '532b83f780d7d231fca2f9784ae20d82', 'postgres=X/postgres,service_role=X/postgres'),
  ('bestaetigung_stellvertretend_nur_app_an()', '234c96abd71478b8e87a412c39d9e44e', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('buero_kv_monat_geschlossen(text,text)', 'b94a7b015a119e91615200d6b3c84861', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('d5_regeln_pruefen(text,jsonb,jsonb)', 'bc49eeea15e819e9ac59bac0ecc126d5', 'postgres=X/postgres,service_role=X/postgres'),
  ('d5_rf2_archiv_an()', '2951d91e6c88e1d722a88edd2cc7ec13', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('feld_merge_an(text)', '64a1ebd274e3596b064bdfff26e67baa', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('kraftstoff_beleg_geldfelder_fest_an()', '218b69c2f8245b7e51a3c26ec20708e8', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('kraftstoff_beleg_geldfelder_pruefen(jsonb,jsonb)', 'cbf3494a8fc19924edcd04d6698ad2a5', 'postgres=X/postgres,service_role=X/postgres'),
  ('kraftstoff_ma_doppel_lesen_an()', 'b72c1378d22064c3b0701a05eee960f3', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('kraftstoff_ma_doppel_spec(text,jsonb)', '1fa19a43d8232347856a7ab63a063e9e', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('kv_feld_merge_drei(jsonb,text,text,jsonb)', '87f0b8dfb27cb40294e855c5086bd9e4', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('kv_feld_merge_hinweis_buchen(text,text,text,text[],uuid)', 'e768f4cad40a1e9a31fa36c197fdbaa2', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('kv_feld_merge_hinweise_gesehen(bigint)', '1ee30779cbb0326ce52a604677a91506', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('kv_feld_merge_hinweise_lesen(timestamp with time zone)', '7e691e5e6db277606141606c30092116', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('kv_feld_merge_letzter(text,text,text)', '4441ccbcf111f12fd451ab6a33099dd2', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('kv_feld_merge_regel(text,text)', 'dc796c5147ac8b90cd25314c4216c3ad', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('kv_zeilen_setzen_felder(text,jsonb,jsonb)', 'f917b4426646be59ac20ee5d5c1e371b', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('lohn_ma_uuid(text)', '2de751c3072bdcb48d5ce95dd6d38859', 'postgres=X/postgres,service_role=X/postgres'),
  ('lohn_monat_geschlossen_serveur_an()', 'e23d526db7343bbf93ef1ed335e343ec', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('lohn_monat_listen_garde()', '36637107a6e07dea26fb98cdc4d5a4ad', 'postgres=X/postgres,service_role=X/postgres'),
  ('lohn_monat_nachweis_garde()', '168c1711330f9489a0025cabcc2e97af', 'postgres=X/postgres,service_role=X/postgres'),
  ('lohn_monatsabschluss_garde_an()', 'a381e53b71cbe09a6b9d1a2d582c2b3f', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('lohnabzug_folgemonat_an()', 'f3f18a09edcc7cd98c8af5df3162fbcb', 'postgres=X/postgres,service_role=X/postgres'),
  ('lohnabzug_folgemonat_ok(jsonb,jsonb,text)', '16125c765ee2d6d413d2551e39ac3672', 'postgres=X/postgres,service_role=X/postgres'),
  ('lohndroits_kraftstoff_konto_garde()', '6a85172fcaabbd9e4055b336d1664632', 'postgres=X/postgres,service_role=X/postgres'),
  ('lohndroits_lohnabzug_monat_garde()', '61e0bcfee52cf249459c028830bd86ed', 'postgres=X/postgres,service_role=X/postgres'),
  ('lohnmonat_geschlossen(text,text)', '4c3a5ac022bd140ab297759a4afaa6f6', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('lohnmonat_geschlossen_ab(text,text)', '5ba9915492b954bcc595f1306e9903d8', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('lohnmonat_schluessel_spricht(text,text)', '1cdea362880ed24b9873f8c9482ae18a', 'postgres=X/postgres,service_role=X/postgres'),
  ('material_rueckgabe_einreichen(jsonb,jsonb)', 'a1c9e855f9f4ed41c249ff941aae7296', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('material_uebergabe_beantworten(text,jsonb,jsonb,jsonb)', '7c1aa553959d1cbcfcce17d8034306e0', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('material_verlust_nachtraeglich(jsonb,jsonb)', '08a50d0a9ca0fc3c7ad9823c23c927c0', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('mitarbeiter_delete_zu()', '02cff968e81bf0f774b9cd0cd0e1cbda', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('monatsabschluss_oeffnen_pruefen(text,text,text,text,text)', 'a74f0e632599421f3fc0760090208b30', 'postgres=X/postgres,service_role=X/postgres'),
  ('notify_auto_taeglich(date)', '701ddcceea184f008e28193cca728d03', 'postgres=X/postgres,service_role=X/postgres'),
  ('notify_auto_taeglich_soll(date)', '39e67a5906386650ca087e81e860d299', 'postgres=X/postgres,service_role=X/postgres'),
  ('papierkorb_wiederherstellen_innen(uuid)', 'd7dca9760507562519a647fc15b0bfd2', 'postgres=X/postgres,service_role=X/postgres'),
  ('papierkorb_wiederherstellen_innen_vor_t21(uuid)', 'b2b067077d2d6e8635bbaebcb54d1065', 'postgres=X/postgres,service_role=X/postgres'),
  ('plan_woche_archivieren(text,text)', '860419cd3da3a41038fd07e1504bd26e', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('t21_plan_index_lesen()', 'c77fed09f8bc1beea82648befd8d1705', 'postgres=X/postgres,service_role=X/postgres'),
  ('t21_verlauf(text,text,uuid,text,text)', '7d6db86cf6b720ab10d687d576fdb9a3', 'postgres=X/postgres,service_role=X/postgres'),
  ('tausch_nur_entscheider_an()', 'c043ee22536a996b99bcb336ab89a342', 'postgres=X/postgres,service_role=X/postgres'),
  ('team_buendel_lesen(jsonb)', 'e768ad5ce8c372bd49bed0d189d01329', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres'),
  ('vorschuss_ist_eigen(jsonb,text[],text)', '3672ba290443d28064b8efb2fd0dba9d', 'postgres=X/postgres,service_role=X/postgres'),
  ('vorschuss_nicht_selbst_an()', 'f61b3241c2ce8ed25abd27c41a2d1e1c', 'postgres=X/postgres,service_role=X/postgres'),
  ('vorschuss_selbst_ids()', '78c50dfd222e4b83ab612a2154251bca', 'postgres=X/postgres,service_role=X/postgres'),
  ('werksreset_tabellen(text,text,boolean)', '7e5c11a609eafd5fb8eb8a7ce3ca2ff5', 'postgres=X/postgres,service_role=X/postgres,authenticated=X/postgres')),
fnr as (select f.sig, p.oid is not null ok_da, md5(p.prosrc) = f.corps ok_corps, coalesce(array_to_string(p.proacl, ','), '') = f.acl ok_acl
          from fn f left join pg_proc p on p.oid = to_regprocedure(f.sig)),
tg(n) as (values ('app_state.trg_000_app_state_key_unveraenderlich'), ('app_state.trg_17_app_state_antraege_form'), ('app_state.trg_17_app_state_tausch_entscheiden'), ('app_state.trg_17_lohn_monat_listen'), ('app_state.trg_17_lohn_monat_nachweis'), ('dokumente_wache_probe.probe_trg_000_app_state_key_unveraenderlich'), ('dokumente_wache_probe.probe_trg_17_app_state_antraege_form'), ('dokumente_wache_probe.probe_trg_17_app_state_tausch_entscheiden'), ('dokumente_wache_probe.probe_trg_17_lohn_monat_listen'), ('dokumente_wache_probe.probe_trg_17_lohn_monat_nachweis'), ('schichten.arbzg_schicht_tor'), ('zuweisungen.arbzg_zuweisung_tor')),
tgr as (select tg.n, exists (select 1 from pg_trigger t join pg_class c on c.oid = t.tgrelid
                                 where not t.tgisinternal and c.relname || '.' || t.tgname = tg.n) ok from tg),
po(n, h) as (values ('arbzg_ausnahmen.arbzg_ausnahmen_lesen', '90dcf5e46ea22796ffb6e70583b94e68'), ('mitarbeiter.mitarbeiter_delete_zu', '0e3f90e4084b66cabc748d80808fbaf1'), ('schicht_bestaetigungen.schicht_bestaetigungen_ad5_aendern', '924d109b9e3422a8a468a25ab52d544d'), ('schicht_bestaetigungen.schicht_bestaetigungen_ad5_einfuegen', '0c3e097cc64a1f1d54c969c898e14ca2'), ('wochen_bestaetigungen.wochen_bestaetigungen_ad5_aendern', 'ec67467bece8332984ac85b111fca836'), ('wochen_bestaetigungen.wochen_bestaetigungen_ad5_einfuegen', '341bc0595d3206a834e9efc2d247f610')),
por as (select po.n, exists (select 1 from pg_policies x where x.schemaname = 'public' and x.tablename || '.' || x.policyname = po.n
                                 and md5(coalesce(x.qual, '') || coalesce(x.with_check, '')) = po.h) ok from po)
select 'registre : 28 versions du 34' sonde, bool_and(ok) ok, coalesce(string_agg(v, ' ') filter (where not ok), '') detail from reg
union all select 'fonctions présentes (' || count(*) || ')', bool_and(ok_da), coalesce(string_agg(sig, ' ; ') filter (where not ok_da), '') from fnr
union all select 'droits EXECUTE identiques', bool_and(ok_acl), coalesce(string_agg(sig, ' ; ') filter (where ok_da and not ok_acl), '') from fnr
union all select 'corps identiques (md5 prosrc)', bool_and(ok_corps), coalesce(string_agg(sig, ' ; ') filter (where ok_da and not ok_corps), '') from fnr
union all select 'déclencheurs neufs (' || count(*) || ')', bool_and(ok), coalesce(string_agg(n, ' ; ') filter (where not ok), '') from tgr
union all select 'policies (' || count(*) || ')', bool_and(ok), coalesce(string_agg(n, ' ; ') filter (where not ok), '') from por
union all select 'app_state : 82 déclencheurs', count(*) = 82, count(*)::text
  from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal;
