-- =============================================================================
-- sondes-38.sql — A.mig, 13.11.2026. FILE-38 v2 (sondes v3, 14.11 : corps comparés SANS les \r) = a/train38-1113 @4f6290473c (+ 432530), 24 migrations. LECTURE SEULE. Générée (gen-sondes-38.py) : ne pas l'éditer à la main.
-- Base = copie locale de la PROD @46b5f01613 (arbre coord/train-ecrans-5 rejoué, sans 20261105030100 jamais posée ; 6 corps CRLF de la prod),
--  PG16 local ; UNE adaptation locale de la référence seulement (20261105090100 : « set expression » PG17 → drop/add de la colonne générée,
--  même résultat ; aucun objet de la FILE-38 n'y touche). Privilèges par défaut RÉELS de Supabase : postgres + service_role (pas anon, pas authenticated).
-- Pose locale : 24/24 sans erreur, une transaction par fichier, ordre des numéros ; deux constructions = empreinte identique.
-- v3 : la prod porte rechnung_zuordnen / rechnung_zeitraum_zuordnen en CRLF (même texte que la référence, md5 dc354b7b / e93a4843) : 432860 les RECRÉE, donc sans effet ;
--  les md5 F sont pris sur replace(prosrc, chr(13), '') pour que AVANT ne crie plus sur ces fins de ligne. Rejoué : prod simulée CRLF → AVANT 0, APRÈS 0.
-- AUSSI rejouée APRÈS 432670 (hotfix tank, n°4) : mêmes 78 objets, même état APRÈS. 432670 avant ou après la FILE-38 : indifférent.
-- 78 objets changent ou naissent (F fonction md5(prosrc) + proacl, T déclencheur, R table rls + acl, P politique). acl vérifiée pour les objets NEUFS.
-- ATTENDU : GARDES toutes vraies (sinon ON NE POSE PAS) ; AVANT ecarts = 0 ; APRÈS ecarts = 0 ; ANON 0 ; APP_STATE AVANT + 4 (97 → 101, ou 98 → 102 si 432670 déjà posée) ;
--  SANS_CLASSE prod : 1 avant (audit_g6_nz_sicherung_20261104), 0 après ; AUDIT_G6 : table là avant ET après, inchangée ; REGISTRE 0 → 24.
-- =============================================================================
-- GARDES (avant la pose ; une seule fausse = on ne pose pas, prévenir A.mig)
select 'GARDES_38' as sonde,
  (select count(*) from supabase_migrations.schema_migrations where version in ('20261113432320', '20261113432330', '20261113432370', '20261113432530', '20261113432540', '20261113432580', '20261113432600', '20261113432630', '20261113432690', '20261113432700', '20261113432710', '20261113432750', '20261113432770', '20261113432800', '20261113432810', '20261113432820', '20261113432830', '20261113432840', '20261113432850', '20261113432860', '20261113432870', '20261113432880', '20261113432890', '20261113432910')) = 0 as aucune_deja_posee,
  (select count(*) from supabase_migrations.schema_migrations where version in ('20261113432610','20261113432650','20261113432660')) = 3 as hotfixes_poses,
  not exists (select 1 from supabase_migrations.schema_migrations where version in ('20261113432640','20261112418450','20261112401800','20261112401810','20261112401820','20261113431440','20261113432350','20261113432410')) as anciens_numeros_absents,
  (select count(*) from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal)
    = 97 + (select count(*) from supabase_migrations.schema_migrations where version = '20261113432670') as app_state_97_ou_98,
  (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.app_state_schreibbar(text)')) = '3bd9779b3e974f9655ffb16e113e8f09' as schreibbar_prod_3bd9779b,
  to_regclass('public.audit_g6_nz_sicherung_20261104') is not null as audit_g6_la;

-- AVANT (prod @46b5f01613 attendue ; audit_g6 vérifiée à part)
with soll(k, o, m, acl) as (values
  ('F', 'a3_fahrzeug_notiz_schalten(boolean)', null, null),
  ('F', 'a3_fahrzeug_notiz_schalter_folgen()', null, null),
  ('F', 'abwesenheit_aenderung_nach_genehmigung_an()', null, null),
  ('F', 'app_state_antraege_ma_garde()', '9a35e59a8dcb3506688e21e8c5252ab1', null),
  ('F', 'app_state_datei_waise_an()', null, null),
  ('F', 'app_state_datei_waise_demarque_trg()', null, null),
  ('F', 'app_state_datei_waise_urteil(text)', null, null),
  ('F', 'app_state_datei_waisen_berechnen()', null, null),
  ('F', 'app_state_eigen_schreiben(text,text,bigint)', 'cb63e3edfa9c0938c82d2dd916db3295', null),
  ('F', 'app_state_fileindex_dispo_an()', null, null),
  ('F', 'app_state_fileindex_dispo_schreib_urteil(text)', null, null),
  ('F', 'app_state_fileindex_dispo_sicht(text,jsonb)', null, null),
  ('F', 'app_state_fileindex_dispo_urteil(text)', null, null),
  ('F', 'app_state_fuhrpark_dispo_sicht(jsonb)', null, null),
  ('F', 'app_state_fuhrpark_garde(jsonb,jsonb)', null, null),
  ('F', 'app_state_fuhrpark_schaden_garde()', null, null),
  ('F', 'app_state_lesbar(text)', '72ecdaf9685a11c83615622047a6b7c2', null),
  ('F', 'app_state_ma_projektion(text,text,jsonb)', 'd504d020b93e6c1c0ab477b207641469', null),
  ('F', 'app_state_ma_schreib_urteil(text)', null, null),
  ('F', 'app_state_ma_wochen_kurz(text,text[],text,text)', '49059d83aaf430675c3df293e78fe6ac', null),
  ('F', 'app_state_ma_zellen_an()', null, null),
  ('F', 'app_state_ma_zellen_ausloeser()', null, null),
  ('F', 'app_state_ma_zellen_nachfuellen()', null, null),
  ('F', 'app_state_ma_zellen_setzen(text,text,bigint)', null, null),
  ('F', 'app_state_schreibbar(text)', '3bd9779b3e974f9655ffb16e113e8f09', null),
  ('F', 'buero_tag_nicht_doppelt()', 'd79918d3013d5d300faf2b0c335156ed', null),
  ('F', 'fuehrerscheine_planung()', null, null),
  ('F', 'fuhrpark_fs_an()', null, null),
  ('F', 'fuhrpark_fs_anwenden()', null, null),
  ('F', 'fuhrpark_fs_kosten()', null, null),
  ('F', 'fuhrpark_fs_kostenfelder()', null, null),
  ('F', 'fuhrpark_fs_voll()', null, null),
  ('F', 'fuhrpark_schaden_genutzt(jsonb,text,text[])', null, null),
  ('F', 'fuhrpark_schaden_melden(jsonb)', null, null),
  ('F', 'josan_lernen_garde(text)', 'c9fa93ee7331cfd3e1aef94776750408', null),
  ('F', 'kvs_ist(text,text,bigint,text)', 'af67fd5b998865d1d159f345d1d5dd46', null),
  ('F', 'kvs_kaskaden(text,text,bigint,text)', '70322170317111d474b41fdc4177bb33', null),
  ('F', 'kvs_notifstatus_eintraege(text)', '6bcbf3ec34b5ae28e14bd9409989f240', null),
  ('F', 'kvs_verwaltung(text,text,bigint,text)', '41289d7edcb5341f2e7564aa8112b313', null),
  ('F', 'notification_upsert(uuid,text,notification_prioritaet,text,text,jsonb,text,uuid,boolean)', '786fd280b816b6fff7745e2fdd967119', null),
  ('F', 'plan_woche_schreiben(text,jsonb,jsonb)', '5a41f7879a31c93846c5740f43448a25', null),
  ('F', 'rechnung_zeitraum_zuordnen(uuid,date,date,text)', '141196f33154d1e76fc4c64e7dc6f19c', null),
  ('F', 'rechnung_zuordnen(uuid,uuid,numeric,text)', '054ac9caaf1262bf6f999b8c6dc7935e', null),
  ('F', 'reprise_durchfuehrung_aus_kv()', '68f606a47ee2dc8dc89bc26e56b0a60e', null),
  ('F', 'reprise_lohn_buero_aus_kv(text)', '06dbc16f28ac7c9d21dfb6fc60f6625c', null),
  ('F', 'reprise_material_aus_kv()', 'e4b37f6b7ac878c82ea02daf92213fff', null),
  ('F', 'sicherung_archiv_leeren(uuid,text)', null, null),
  ('F', 'sicherung_aufbewahrung_markieren(date)', null, null),
  ('F', 'sicherung_export_buendel()', null, null),
  ('F', 'sicherung_export_plan()', null, null),
  ('F', 'sicherung_export_scheibe(text,tid,integer)', null, null),
  ('F', 'sicherung_export_tabellen()', null, null),
  ('F', 'sicherung_nacht_abschluss(date,text)', null, null),
  ('F', 'sicherung_r2_bestaetigen(date,text)', null, null),
  ('F', 'sicherung_tabelle_fingerabdruck(text)', null, null),
  ('F', 'sicherung_tabellen_schreiben_intern(uuid)', null, null),
  ('F', 'sicherung_taeglich(date)', null, null),
  ('F', 'smart_dauerauftrag_setzen(text,text,jsonb,text)', 'e45c0b1a1f19c9dccbe7870d23d8b195', null),
  ('F', 'smart_relais_lage()', '75028a5f3a75ba11f6d6c75e164110ec', null),
  ('F', 'uebernahme_antraege()', 'c404690e87034a7b4cafa53477808dfd', null),
  ('F', 'uebernahme_ln_und_rechnungen_zuruecknehmen()', '84e7be645679f16bc1d6e5d31ad57455', null),
  ('F', 'uebernahme_plan_woche(text)', 'db0bd598fd67d4fa98b5aa496482e652', null),
  ('F', 'uebernahme_verwaltung()', '2ba49b9bb0803fc2f972e994313c16ff', null),
  ('F', 'uebernahme_zuruecknehmen()', '3d9396eaadd9f04efe1d3cf229ab2d4f', null),
  ('F', 'uk_fristen_glocken(date)', '6c3e63f35d4860fbbc72408d25c0f637', null),
  ('P', 'fahrzeug_kosten.fahrzeug_kosten_select', '3db8e7e441a896f88629491482f3c8e6', null),
  ('P', 'fuehrerscheine.fuehrerscheine_select', '0c43f7c7e40c7b36fb9c2af5a85fdfed', null),
  ('R', 'app_state_datei_waise', null, null),
  ('R', 'app_state_ma_zellen', null, null),
  ('R', 'app_state_ma_zellen_stand', null, null),
  ('R', 'fuhrpark_fs_vorher', null, null),
  ('T', 'app_config.trg_95_a3_fahrzeug_notiz_schalter', null, null),
  ('T', 'app_state.trg_15f_app_state_fuhrpark_schaden', null, null),
  ('T', 'app_state.trg_97_app_state_datei_waise_demarque', null, null),
  ('T', 'app_state.trg_98_ma_zellen', null, null),
  ('T', 'app_state.trg_98_ma_zellen_weg', null, null),
  ('T', 'dokumente_wache_probe.probe_trg_15f_app_state_fuhrpark_schaden', null, null)
), ist as (
  select 'F'::text k, p.oid::regprocedure::text o, md5(replace(p.prosrc, chr(13), '')) m,
         coalesce((select string_agg(regexp_replace(x, '=([a-zA-Z*]*)m([a-zA-Z*]*)/', '=\1\2/'), ',' order by x collate "C") from unnest(p.proacl::text[]) x), '') acl
    from pg_proc p where p.pronamespace = 'public'::regnamespace
  union all
  select 'T', c.relname || '.' || t.tgname, md5(pg_get_triggerdef(t.oid)), ''
    from pg_trigger t join pg_class c on c.oid = t.tgrelid where c.relnamespace = 'public'::regnamespace and not t.tgisinternal
  union all
  select 'R', c.relname, c.relrowsecurity::text,
         coalesce((select string_agg(regexp_replace(x, '=([a-zA-Z*]*)m([a-zA-Z*]*)/', '=\1\2/'), ',' order by x collate "C") from unnest(c.relacl::text[]) x), '')
    from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
  union all
  select 'V', c.relname, md5(pg_get_viewdef(c.oid)), ''
    from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('v', 'm')
  union all
  select 'P', pl.tablename || '.' || pl.policyname, md5(coalesce(pl.qual, '') || '|' || coalesce(pl.with_check, '') || '|' || pl.cmd || '|' || array_to_string(pl.roles, ',')), ''
    from pg_policies pl where pl.schemaname = 'public'
)
select 'AVANT_38' as sonde,
       count(*) filter (where s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) as ok,
       count(*) filter (where not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl))) as ecarts,
       string_agg(case when not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) then s.k || ':' || s.o end, ' ; ' order by s.k || ':' || s.o collate "C") as liste
  from soll s left join ist i on i.k = s.k and i.o = s.o;


-- APRES (après la FILE-38)
with soll(k, o, m, acl) as (values
  ('F', 'a3_fahrzeug_notiz_schalten(boolean)', 'a3c9586739542a8682aa12338a1dd1bc', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'a3_fahrzeug_notiz_schalter_folgen()', 'acd9db25c836b52e262bdd772e6d38d7', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'abwesenheit_aenderung_nach_genehmigung_an()', 'ec41b3d65be30f55682ac0ef058ca207', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_antraege_ma_garde()', '4d87fd436d91533d9e02054b7f2ab13a', null),
  ('F', 'app_state_datei_waise_an()', '742998d90fdf6c6b656fa601ddc4e485', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_datei_waise_demarque_trg()', '2eb8c15e4d5b1d53bdbfa4dac9b2d2cc', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_datei_waise_urteil(text)', 'fdca88f7b5aa1374ddf047cbcb9e8d5e', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_datei_waisen_berechnen()', 'f2c7b11c61666200f3afc105acea3592', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_eigen_schreiben(text,text,bigint)', '5082c6aa55ccd2657b090240700b0602', null),
  ('F', 'app_state_fileindex_dispo_an()', 'f4d986f833fc82955ce14e144cb10a85', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_fileindex_dispo_schreib_urteil(text)', '7c905e0a53338a007dc93d1a22b9759c', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_fileindex_dispo_sicht(text,jsonb)', '8dda98e06c2cd5de2fd3c62c4db5021b', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_fileindex_dispo_urteil(text)', 'bf7f74ce97c4de443f9e89e8337f043e', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_fuhrpark_dispo_sicht(jsonb)', '0bfc4ace55f1ba44d8aceb202d6a3f8b', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_fuhrpark_garde(jsonb,jsonb)', '0451b4c952c397637a4719dcd47d4414', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_fuhrpark_schaden_garde()', 'ccc43fc2455910f67383d63d3a0c537b', 'postgres=X/postgres'),
  ('F', 'app_state_lesbar(text)', '3c5580b7a97cf68c1b8897ee60657436', null),
  ('F', 'app_state_ma_projektion(text,text,jsonb)', 'c0370324ade9509a00d998bb52870053', null),
  ('F', 'app_state_ma_schreib_urteil(text)', '6e8a520335801d46e8fa9a86ba9e7bc1', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_ma_wochen_kurz(text,text[],text,text)', 'b812a8a0eb94c83751808908eebda62f', null),
  ('F', 'app_state_ma_zellen_an()', 'f12c2a2cb35ecc7826883dd558d241b8', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_ma_zellen_ausloeser()', 'bcf18bc0f8fd591be9adfa37d6908a12', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_ma_zellen_nachfuellen()', 'a111bf6253f1e88b323b61da844f4480', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_ma_zellen_setzen(text,text,bigint)', '2b90246fe74c605ac621edfaa2ad289d', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'app_state_schreibbar(text)', 'd0756439460fb96e1fbb170b8b06e04c', null),
  ('F', 'buero_tag_nicht_doppelt()', '3d81ce2c4b456f241ad51969a8229553', null),
  ('F', 'fuehrerscheine_planung()', '9cc06bc7ed16d166a5d5ea4d63c8397b', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'fuhrpark_fs_an()', 'd3c1e3378fffdcbd3c63e9eb85134075', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'fuhrpark_fs_anwenden()', 'abe9fd17b2eab73148008686b83ceb61', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'fuhrpark_fs_kosten()', '4fea9d05be1594fb604569ffe94c1868', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'fuhrpark_fs_kostenfelder()', 'cc2a2df9880b224161cd71a56d8b3146', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'fuhrpark_fs_voll()', 'f349a39d6d3cda96922154ec480b483f', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'fuhrpark_schaden_genutzt(jsonb,text,text[])', '2bd1e995d22c6b8f16c3074564466dbf', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'fuhrpark_schaden_melden(jsonb)', 'c99468b85fc002bce45fd9299bd20a30', 'authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres'),
  ('F', 'josan_lernen_garde(text)', '7ba411d94de4c7670a145152720f9ca7', null),
  ('F', 'kvs_ist(text,text,bigint,text)', 'd8ce64063a14d39ce183aba0133a1dc7', null),
  ('F', 'kvs_kaskaden(text,text,bigint,text)', '42f34261bf7ea9e5c96f30d401591c5c', null),
  ('F', 'kvs_notifstatus_eintraege(text)', '3b7a2e189bd1ebd6d66dc5ad87a3341e', null),
  ('F', 'kvs_verwaltung(text,text,bigint,text)', 'd6e8364fcc741b11b673adf25be2bc7e', null),
  ('F', 'notification_upsert(uuid,text,notification_prioritaet,text,text,jsonb,text,uuid,boolean)', '2f7b7005664285e9e9996d99b9191a1e', null),
  ('F', 'plan_woche_schreiben(text,jsonb,jsonb)', '0936e6b75c56a2a525d30a86b1a94a26', null),
  ('F', 'rechnung_zeitraum_zuordnen(uuid,date,date,text)', 'e0d088fb9fdc4e93ae32c5b0a9f01ce5', null),
  ('F', 'rechnung_zuordnen(uuid,uuid,numeric,text)', '543fc316d2712ca43fcb730c770aae48', null),
  ('F', 'reprise_durchfuehrung_aus_kv()', 'b033ad5a54551246b2b5f0d4469a2367', null),
  ('F', 'reprise_lohn_buero_aus_kv(text)', '01214c6ef67f4859facaa420bc1408d6', null),
  ('F', 'reprise_material_aus_kv()', '12e61359cc05c1ed5ca742c6ef9451d4', null),
  ('F', 'sicherung_archiv_leeren(uuid,text)', 'a5a2cce62d99466eb34922c69c6eec1e', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'sicherung_aufbewahrung_markieren(date)', '8523ab058275d11ffc79dda44374e0b5', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'sicherung_export_buendel()', 'ba89e37ff80fa16fd11201709a75021a', 'postgres=X/postgres,service_role=X/postgres,sicherung_robot=X/postgres'),
  ('F', 'sicherung_export_plan()', 'd72fee7b3bccf6365970c4658c5b1dfb', 'postgres=X/postgres,service_role=X/postgres,sicherung_robot=X/postgres'),
  ('F', 'sicherung_export_scheibe(text,tid,integer)', '790b855d6359c2bb2148bd79610daf5e', 'postgres=X/postgres,service_role=X/postgres,sicherung_robot=X/postgres'),
  ('F', 'sicherung_export_tabellen()', '2fe780a8ea004425995186e0038d047c', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'sicherung_nacht_abschluss(date,text)', '4564211f4b4e40357f73d8208545645d', 'postgres=X/postgres,service_role=X/postgres,sicherung_robot=X/postgres'),
  ('F', 'sicherung_r2_bestaetigen(date,text)', '564c8b7e75b7b45f77743950d873e3b2', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'sicherung_tabelle_fingerabdruck(text)', '2cf5edae6836ef53feaf652c53c2642a', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'sicherung_tabellen_schreiben_intern(uuid)', '4f710472ad5ae741078b45a11b73f356', 'postgres=X/postgres,service_role=X/postgres'),
  ('F', 'sicherung_taeglich(date)', '89cfbd41beb6c1dff7994d4785fce72c', 'postgres=X/postgres,service_role=X/postgres,sicherung_robot=X/postgres'),
  ('F', 'smart_dauerauftrag_setzen(text,text,jsonb,text)', '59a9db6b22907b2a095657ec724b3305', null),
  ('F', 'smart_relais_lage()', '6f93526e78eae8b6d77f7a2b11c9b940', null),
  ('F', 'uebernahme_antraege()', '022a56d8e3cfa8bc2c6d9f8a668cad9c', null),
  ('F', 'uebernahme_ln_und_rechnungen_zuruecknehmen()', '71e9fd604a7e549fd06880a89aef45f1', null),
  ('F', 'uebernahme_plan_woche(text)', 'ad2c214314b2f0d1564558dc8136c061', null),
  ('F', 'uebernahme_verwaltung()', '46e251cd99a04ec6ad39dcdc00006360', null),
  ('F', 'uebernahme_zuruecknehmen()', 'af613cfdc684ccb6aa698e4a4b2a623a', null),
  ('F', 'uk_fristen_glocken(date)', 'c768e71639fb795938f983f2dfd1a5e1', null),
  ('P', 'fahrzeug_kosten.fahrzeug_kosten_select', 'eff639e35bd1b2f23e0288dc48346884', null),
  ('P', 'fuehrerscheine.fuehrerscheine_select', 'ed6bccdaff885bc81490840c0ec6bad8', null),
  ('R', 'app_state_datei_waise', 'true', 'postgres=arwdDxt/postgres,service_role=arwdDxt/postgres'),
  ('R', 'app_state_ma_zellen', 'true', 'postgres=arwdDxt/postgres,service_role=arwdDxt/postgres'),
  ('R', 'app_state_ma_zellen_stand', 'true', 'postgres=arwdDxt/postgres,service_role=arwdDxt/postgres'),
  ('R', 'fuhrpark_fs_vorher', 'true', 'postgres=arwdDxt/postgres,service_role=arwdDxt/postgres'),
  ('T', 'app_config.trg_95_a3_fahrzeug_notiz_schalter', 'c2904f2b0a87faaa7476f3e6be4cb2ac', null),
  ('T', 'app_state.trg_15f_app_state_fuhrpark_schaden', '0062b6bcebef1b47a0cd4ce4b308d54e', null),
  ('T', 'app_state.trg_97_app_state_datei_waise_demarque', '010683406f566e20e9dde019afd44e82', null),
  ('T', 'app_state.trg_98_ma_zellen', 'ce63823935c767d9ed45c4ba674f4c18', null),
  ('T', 'app_state.trg_98_ma_zellen_weg', '6ad6bea85e0262f549e6a860a24fecd8', null),
  ('T', 'dokumente_wache_probe.probe_trg_15f_app_state_fuhrpark_schaden', 'e20102329fbbfedfe921034f6c5f67bb', null)
), ist as (
  select 'F'::text k, p.oid::regprocedure::text o, md5(replace(p.prosrc, chr(13), '')) m,
         coalesce((select string_agg(regexp_replace(x, '=([a-zA-Z*]*)m([a-zA-Z*]*)/', '=\1\2/'), ',' order by x collate "C") from unnest(p.proacl::text[]) x), '') acl
    from pg_proc p where p.pronamespace = 'public'::regnamespace
  union all
  select 'T', c.relname || '.' || t.tgname, md5(pg_get_triggerdef(t.oid)), ''
    from pg_trigger t join pg_class c on c.oid = t.tgrelid where c.relnamespace = 'public'::regnamespace and not t.tgisinternal
  union all
  select 'R', c.relname, c.relrowsecurity::text,
         coalesce((select string_agg(regexp_replace(x, '=([a-zA-Z*]*)m([a-zA-Z*]*)/', '=\1\2/'), ',' order by x collate "C") from unnest(c.relacl::text[]) x), '')
    from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
  union all
  select 'V', c.relname, md5(pg_get_viewdef(c.oid)), ''
    from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('v', 'm')
  union all
  select 'P', pl.tablename || '.' || pl.policyname, md5(coalesce(pl.qual, '') || '|' || coalesce(pl.with_check, '') || '|' || pl.cmd || '|' || array_to_string(pl.roles, ',')), ''
    from pg_policies pl where pl.schemaname = 'public'
)
select 'APRES_38' as sonde,
       count(*) filter (where s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) as ok,
       count(*) filter (where not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl))) as ecarts,
       string_agg(case when not (s.m is not distinct from i.m and (s.acl is null or s.acl is not distinct from i.acl)) then s.k || ':' || s.o end, ' ; ' order by s.k || ':' || s.o collate "C") as liste
  from soll s left join ist i on i.k = s.k and i.o = s.o;


-- AUDIT_G6 (432630 v3 : en prod le bloc ne fait rien) : avant ET après = rls true, 4 colonnes, droits postgres + service_role seulement
select 'AUDIT_G6' as sonde, c.relrowsecurity as rls, c.relforcerowsecurity as force,
       (select string_agg(attname || ':' || format_type(atttypid, atttypmod), ',' order by attnum) from pg_attribute where attrelid = c.oid and attnum > 0 and not attisdropped) as colonnes,
       has_table_privilege('anon', c.oid, 'select') as anon_lit, has_table_privilege('authenticated', c.oid, 'select') as auth_lit,
       (select klasse from public.tabellen_klassen where tabelle = c.relname) as klasse
  from pg_class c where c.oid = to_regclass('public.audit_g6_nz_sicherung_20261104');
-- attendu : t | f | id:uuid,gemeldet_mitarbeiter_id:uuid,abgerechnet_mitarbeiter_id:uuid,gesichert_am:timestamp with time zone | f | f | (null avant ; system après)

-- ANON : aucune fonction NEUVE du 38 exécutable par anon (attendu 0)
select 'ANON_38' as sonde, count(*) filter (where has_function_privilege('anon', p.oid, 'execute')) as anon_neuves,
       string_agg(p.oid::regprocedure::text, ' ; ') filter (where has_function_privilege('anon', p.oid, 'execute')) as liste
  from pg_proc p where p.pronamespace = 'public'::regnamespace and p.oid::regprocedure::text in ('a3_fahrzeug_notiz_schalten(boolean)', 'a3_fahrzeug_notiz_schalter_folgen()', 'abwesenheit_aenderung_nach_genehmigung_an()', 'app_state_datei_waise_an()', 'app_state_datei_waise_demarque_trg()', 'app_state_datei_waise_urteil(text)', 'app_state_datei_waisen_berechnen()', 'app_state_fileindex_dispo_an()', 'app_state_fileindex_dispo_schreib_urteil(text)', 'app_state_fileindex_dispo_sicht(text,jsonb)', 'app_state_fileindex_dispo_urteil(text)', 'app_state_fuhrpark_dispo_sicht(jsonb)', 'app_state_fuhrpark_garde(jsonb,jsonb)', 'app_state_fuhrpark_schaden_garde()', 'app_state_ma_schreib_urteil(text)', 'app_state_ma_zellen_an()', 'app_state_ma_zellen_ausloeser()', 'app_state_ma_zellen_nachfuellen()', 'app_state_ma_zellen_setzen(text,text,bigint)', 'fuehrerscheine_planung()', 'fuhrpark_fs_an()', 'fuhrpark_fs_anwenden()', 'fuhrpark_fs_kosten()', 'fuhrpark_fs_kostenfelder()', 'fuhrpark_fs_voll()', 'fuhrpark_schaden_genutzt(jsonb,text,text[])', 'fuhrpark_schaden_melden(jsonb)', 'sicherung_archiv_leeren(uuid,text)', 'sicherung_aufbewahrung_markieren(date)', 'sicherung_export_buendel()', 'sicherung_export_plan()', 'sicherung_export_scheibe(text,tid,integer)', 'sicherung_export_tabellen()', 'sicherung_nacht_abschluss(date,text)', 'sicherung_r2_bestaetigen(date,text)', 'sicherung_tabelle_fingerabdruck(text)', 'sicherung_tabellen_schreiben_intern(uuid)', 'sicherung_taeglich(date)');

-- APP_STATE : AVANT + 4 (432330 trg_15f, 432750 trg_97, 432580 trg_98 ×2) : 97 → 101, ou 98 → 102 si 432670 posée avant
select 'APP_STATE_38' as sonde, count(*) as declencheurs, 101 + (select count(*) from supabase_migrations.schema_migrations where version = '20261113432670') as attendu_apres from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal;

-- SANS_CLASSE : prod avant = 1 (audit_g6_nz_sicherung_20261104), après = 0
select 'SANS_CLASSE_38' as sonde, count(*) as tables, string_agg(c.relname, ' ; ') as liste
  from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not c.relispartition
   and c.relname not in (select tabelle from public.tabellen_klassen);

-- INTERRUPTEURS : la FILE-38 n'allume rien. Valeurs de read_from à comparer AVANT / APRÈS (doivent être identiques).
select 'READ_FROM_38' as sonde, md5(coalesce((select value::text from public.app_config where key = 'read_from'), '')) as empreinte_read_from;

-- REGISTRE : 0 avant ; 24 après
select 'REGISTRE_38' as sonde, count(*) as inscrites, 24 as attendues
  from supabase_migrations.schema_migrations where version in ('20261113432320', '20261113432330', '20261113432370', '20261113432530', '20261113432540', '20261113432580', '20261113432600', '20261113432630', '20261113432690', '20261113432700', '20261113432710', '20261113432750', '20261113432770', '20261113432800', '20261113432810', '20261113432820', '20261113432830', '20261113432840', '20261113432850', '20261113432860', '20261113432870', '20261113432880', '20261113432890', '20261113432910');

-- =============================================================================
-- STAGING SEULEMENT (v3, 14.11) — le staging s'est arrêté sur 432870 (greffe 07 : motif absent) parce que
-- uebernahme_zuruecknehmen et uebernahme_ln_und_rechnungen_zuruecknehmen y sont en CRLF (= texte de la prod + \r).
-- RÉPARATION_STAGING (lecture) : attendu AVANT réparation : t|t|t|t ; APRÈS réparation : f|f|t|t
select 'REPARATION_STAGING_38' as sonde,
  (select position(chr(13) in prosrc) > 0 from pg_proc where oid = to_regprocedure('public.uebernahme_zuruecknehmen()'))                    as zuruecknehmen_crlf,
  (select position(chr(13) in prosrc) > 0 from pg_proc where oid = to_regprocedure('public.uebernahme_ln_und_rechnungen_zuruecknehmen()'))  as ln_und_rechnungen_crlf,
  (select md5(replace(prosrc, chr(13), '')) = '3d9396eaadd9f04efe1d3cf229ab2d4f' from pg_proc where oid = to_regprocedure('public.uebernahme_zuruecknehmen()'))                   as zuruecknehmen_texte_prod,
  (select md5(replace(prosrc, chr(13), '')) = '84e7be645679f16bc1d6e5d31ad57455' from pg_proc where oid = to_regprocedure('public.uebernahme_ln_und_rechnungen_zuruecknehmen()')) as ln_und_rechnungen_texte_prod;
-- GESTE DE RÉPARATION (staging seulement, M4, PAS une migration, ne touche aucune migration posée) — seulement si les 2 dernières colonnes sont vraies :
--   do $$ declare r record; begin
--     for r in select p.oid from pg_proc p where p.pronamespace = 'public'::regnamespace
--               and p.proname in ('uebernahme_zuruecknehmen', 'uebernahme_ln_und_rechnungen_zuruecknehmen')
--               and position(chr(13) in p.prosrc) > 0 loop
--       execute replace(pg_get_functiondef(r.oid), chr(13), '');
--     end loop; end $$;
-- Puis : poser 432870, 432880, 432890, 432910 (ordre FILE-38) ; APRES_38 → ecarts 0 ; REGISTRE_38 → 24.
-- Testé sur copie locale : staging simulé (2 corps en CRLF) → échec 432870 identique ; réparation → md5 3d9396ea / 84e7be64 ;
--  suite posée ; état final = référence (0 objet différent).
