-- Z1, contrôle avant et après 20261224005200, 005300 et 005400 (lecture seule).
-- Avant la pose : 18 fois « vorher ». Après : 18 fois « nachher ». « anders » = un autre corps : la migration le laisse tel quel, me le dire.
select w.sig, case when p.oid is null then 'fehlt' when md5(replace(p.prosrc, E'\r', '')) = w.vorher then 'vorher' when md5(replace(p.prosrc, E'\r', '')) = w.nachher then 'nachher' else 'anders ' || md5(p.prosrc) end stand
  from (values
  ('public.aktuelle_rollen_enum()', '65231b5fc0f652e990d835805d3b8139', '6f90514e2750823a6a1d37fe1c64edff'),
  ('public.app_state_ma_sitzung()', '20647e9f1c90d152f3e8e6d278a071eb', 'f636c3ab2844f7677ff46a410ee5655b'),
  ('public.fix_vertretung_recht_1217_an()', '51179299f47a52a2d1cbc154d8f11e97', 'db340fca48f7d74bfca289705aedd5be'),
  ('public.fix_vertretung_rollen_dazu(uuid,text,text[])', '9c7ca604acc54f0362ad974bea01ca98', '8b7509b63b04492e41a1195c0a855389'),
  ('public.hat_recht(text)', 'c7527736758e2ff3ee29349cd0c5d2ec', '91a5bc64cf99a30c04c62935e93e8814'),
  ('public.hat_recht_fuer(uuid,text)', '0cf2700d08363d6070c6d953dbe3abce', '06cf81b0e42de66b8d94f6849a62fd33'),
  ('public.rolle_aus_drole(text,text)', '072118b1fe50d485a30a0cb525569916', '9f785127e10d7b8ea284357f0094a006'),
  ('public._dispo_dispomsgs_testkonto_zu(text)', '04e6159836fbd977821ab8a5bba65b7c', 'e792add6e3882aeca7b064a3ae0bd72b'),
  ('public.app_state_datei_waise_urteil(text)', 'fdca88f7b5aa1374ddf047cbcb9e8d5e', 'a248ce521667d6d8b85332a85876e67b'),
  ('public.app_state_lesbar(text)', '760f76c932ef562314e77d7a5167ea65', '6f40140ff693d8bc42d8e3f0b510bf17'),
  ('public.app_state_lese_recht(text)', 'c7ba3ac461b704ca0d2cbf90dfc4ff46', 'be4b3f4282aaadcb673c0f79ddca03f0'),
  ('public.app_state_lese_rest_recht(text)', 'e7adbd21c342785b527eb366c02c5792', 'b979286595fc5bd0daaef3ea3794baee'),
  ('public.app_state_lese_rest_urteil(text)', 'cddc14f4492cfae008c2e8c0bcec083d', 'b1d91369036816633c85ebef163b38db'),
  ('public.app_state_lese_urteil(text)', 'bbc6a5cfe587b60176d159ce8da47fa7', 'dd3524623d370019ceece4c9c1ac4ab5'),
  ('public.app_state_lohn_enger(text)', '86d6cf8924629a33ee2ab252cb65831c', '0554118bfb6c98430e8dfe7d148632d1'),
  ('public.app_state_ma_lese_urteil(text)', '3c06f54997b32002aff819a1cf6b767c', 'df3e9d39e3a107c6d8726010a4e2e89d'),
  ('public.app_state_ma_lesen_urteil(text)', 'f3cae3f9093bf031e3a6fc0e96314e55', '7f0eb1ae73660c744fdbe2ce270a763c'),
  ('public.c15_tuer_zu(text)', 'ff6526cb69183fc7e9e321151a34997a', '8cd67ede58f9d14ac62da71e7bf791f7')
  ) w(sig, vorher, nachher) left join pg_proc p on p.oid = to_regprocedure(w.sig) order by 2, 1;
-- 005400 : après, « work_mem=32MB » deux fois
select oid::regprocedure sig, proconfig from pg_proc where oid in (to_regprocedure('public.kv_zeilen_lesen(text[])'), to_regprocedure('public.kv_tabellen_lesen(text[])'));
-- 006000 : avant « vorher », après « nachher »
select case md5(replace(prosrc, E'\r', '')) when '7dfcd8ee76c25a6a4d0c7b730f3dfe98' then 'vorher' when '3f7f59b06f971525cbc4324a127a9386' then 'nachher' else 'anders ' || md5(prosrc) end stand from pg_proc where oid = to_regprocedure('public.verlauf_seite_brut(text,timestamp with time zone,timestamp with time zone,text,timestamp with time zone,bigint,integer)');
-- 006200 : avant « vorher », après « nachher »
select case md5(replace(prosrc, E'\r', '')) when 'b40d70113234e67e8b6e89b32b00fb81' then 'vorher' when 'd2ddfded0bbdd37bc1af2baf80395acf' then 'nachher' else 'anders ' || md5(prosrc) end stand from pg_proc where oid = to_regprocedure('public.plan_wochen_lesen_1222(text[])');
-- 006600 : après, « true, true, false »
select to_regprocedure('public.kv_zeilen_neu_lesen(text[],text[])') is not null da, has_function_privilege('authenticated', 'public.kv_zeilen_neu_lesen(text[],text[])', 'execute') app, has_function_privilege('authenticated', 'public.kv_zeilen_lesestand(text)', 'execute') aide;

-- 006900 : avant « vorher », après « nachher »
select case md5(replace(prosrc, E'\r', '')) when '51b4715c34a2828a0958f0a8c2791898' then 'vorher' when '016fb42e308f08f537c03faa91308451' then 'nachher' else 'anders ' || md5(prosrc) end stand from pg_proc where oid = to_regprocedure('public.oeffnung_buendel_lesen(jsonb)');

-- 008000 : avant « vorher », après « nachher »
select case md5(replace(prosrc, E'\r', '')) when '30f09c4cf73bb70cfb0faf537c79e3f3' then 'vorher' when '182f6be18eb342e1488cca5df6af80a1' then 'nachher' else 'anders ' || md5(prosrc) end stand from pg_proc where oid = to_regprocedure('public.verlauf_direkt_verdeckt(text,jsonb)');

-- 007500 : cinq fois « vorher » avant, cinq fois « nachher » après
select w.f, case md5(replace(p.prosrc, E'\r', '')) when w.a then 'vorher' when w.n then 'nachher' else 'anders ' || md5(p.prosrc) end stand from (values
  ('public.app_state_eigen_ist(jsonb,jsonb,text[],text,jsonb,text)', 'a24ae9d2345fb8b9fda3ef8cc4f2a14a', 'fb08d7957f0ca36376241da6281cb196'),
  ('public.app_state_eigen_lesen_sql(jsonb,text,jsonb,integer)', '7e3d822e37f5fbe09a40d0c1127a702c', 'c80ee6313fbdb554e97371d140a22338'),
  ('public.app_state_ma_ich(jsonb,text[],text[],text,text)', '3f89b3d2b483f55fc1b8a3532a8b56d5', '93c1399e74b4895bd80da13133acd6bf'),
  ('public.app_state_ma_wkarte_sicht(text,jsonb,text,text,boolean)', 'fb91a5514e39e1e3add13f9d90dde941', '0aad802125ace1972b21879906dc36f3'),
  ('public.app_state_ohne_mein(jsonb,jsonb,text[],text)', '4a23ac90408620ff0ba4b6e2eeec2491', 'fc9a1b4ec16cc3bd7cd618f213c6ea2e')
) w(f, a, n) left join pg_proc p on p.oid = to_regprocedure(w.f) order by 1;

-- 20261224009100 (planspiel_lesungen_schnell_1224) : trois corps en place, la fonction et la table de repères fermées. Attendu : quatre lignes « ok ».
select w.n as quoi, case when exists (select 1 from pg_proc p where p.proname = w.n and p.pronamespace = 'public'::regnamespace and md5(replace(p.prosrc, E'\r', '')) = w.h) then 'ok' else 'FEHLT' end as stand
  from (values
  ('planspiel_buendel_teile_1224_lesen', '59c3002ac1dc9d4b599c212ae4e48456'),
  ('zwilling_messung_q_notenpunkte', 'ad4544951b6fb7ff904bbda915e28906'),
  ('zwilling_stufe5_lesen', 'a7691edfbb610a1eaf6257005911b7f5')) w(n, h)
union all
select 'planspiel_teile_kurz_1224', case when not has_function_privilege('anon', 'public.planspiel_teile_kurz_1224(text,text[])', 'execute')
         and not has_table_privilege('authenticated', 'public.planspiel_teile_stand_1224', 'select') then 'ok' else 'FEHLT' end;

-- 20261224010000 (oeffnung_wochen_index_1224) : la part « wochen » cherche par la clé. Attendu : une ligne « ok ».
select case when position('any (array(select ''plan:week:'' || x' in p.prosrc) > 0 then 'ok' else 'FEHLT' end as oeffnung_wochen
  from pg_proc p where p.oid = to_regprocedure('public.oeffnung_buendel_lesen(jsonb)');

-- 20261224010100 (oeffnung_teil_nur_wo_noetig_1224) : la part propre seulement là où la ligne est refusée. Attendu : une ligne « ok ».
select case when position('20261224010100' in p.prosrc) > 0 then 'ok' else 'FEHLT' end as oeffnung_teil
  from pg_proc p where p.oid = to_regprocedure('public.oeffnung_buendel_lesen(jsonb)');

-- 20261224010800 (schutz_abdruck_schluessel_1224) : l'empreinte ne prend que les clés lues. Attendu : deux lignes « ok ».
select p.proname, case when position('20261224010800' in p.prosrc) > 0 then 'ok' else 'FEHLT' end as stand
  from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('netz_schutz_abdruck_1223', 'netz_schutz_karte_1223') order by 1;

-- 20261224010900 (oeffnung_wochen_kopie_1224) : attendu « ok, ok » ; puis combien de copies différentes ont été notées (attendu : 0 ; aucune semaine nommée).
select case when position('20261224010900' in pg_get_functiondef('public.oeffnung_buendel_lesen(jsonb)'::regprocedure)) > 0 then 'ok' else 'FEHLT' end as porte,
       case when to_regprocedure('public.oeffnung_wochen_kopie_1224(text[])') is not null and to_regclass('public.oeffnung_woche_gleich_1224') is not null then 'ok' else 'FEHLT' end as neu,
       (select count(*) from public.kv_lese_abweichungen where domaene = 'plan') as copies_differentes;

-- 20261224011200 (oeffnung_kleine_teile_1224) : attendu deux lignes « ok ».
select p.proname, case when position('20261224011200' in p.prosrc) > 0 then 'ok' else 'FEHLT' end as stand
  from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('n3_traeger_ohne_recht', 'zwilling_vertreten_von') order by 1;

-- Z1 · 20261224011800 : attendu « true »
select position('mitarbeiter as materialized (' in pg_get_functiondef('public.zwilling_ersatz_optionen(text,integer,integer,integer)'::regprocedure)) > 0 as z1_011800;

-- Z1 · 20261224013700 (une cloche-liste) : attendu « true, true, true, true » ; déjà_dits : autour du nombre de papiers déjà sonnés, jamais 0.
select position('dok_ablauf_sagen_1224(v_neu)' in pg_get_functiondef('public.dokumente_ablauf_pruefen()'::regprocedure)) > 0 as minuit,
       position('glocke_empfaenger' in pg_get_functiondef('public.dokumente_ablauf_pruefen()'::regprocedure)) = 0 as plus_une_par_papier,
       position('dok_ablauf_buendeln_1224' in pg_get_functiondef('public.glocke_senden(jsonb)'::regprocedure)) > 0 as envoi,
       position('dok_ablauf_listen_geregelt_1224' in pg_get_functiondef('public.dok_glocken_geregelt_1224(uuid,timestamptz)'::regprocedure)) > 0 as retrait,
       (select count(*) from public.dok_ablauf_gesagt_1224) as deja_dits;
-- le lendemain : cloches par jour et par type, sans nom. Attendu : au plus une « dokument_ablauf_liste » par compte du bureau.
select (created_at at time zone 'Europe/Berlin')::date as jour, typ, count(*) as cloches, count(distinct empfaenger_id) as comptes
  from public.notifications where typ in ('dokument_ablauf', 'dokument_ablauf_liste', 'eskalation_dokument_ablauf') and created_at > now() - interval '3 days' group by 1, 2 order by 1 desc, 2;

-- Z1 · 20261224015000 (cloches déjà posées) : avant et après la pose, sans nom. Attendu après : ouvertes_non_lues 0 ou 1 par compte, une liste par compte qui en avait plusieurs.
select row_number() over (order by count(*) desc) as compte, count(*) filter (where typ = 'dokument_ablauf') as ouvertes_non_lues, count(*) filter (where typ = 'dokument_ablauf_liste') as listes
  from public.notifications where typ in ('dokument_ablauf', 'dokument_ablauf_liste') and an = 'dispo:verwaltung' and quelle_id like 'dok-ablauf%' and zurueckgezogen_am is null and gelesen_am is null group by empfaenger_id;
-- Z1 · 20261224015100 (escalade) : attendu « true, true, 2 »
select position('dok_eskalation_sagen_1224(v_erst, v_esk)' in pg_get_functiondef('public.erinnerungen_verarbeiten()'::regprocedure)) > 0 as escalade,
       position('eskalation_dokument_ablauf_liste' in pg_get_functiondef('public.dok_ablauf_listen_geregelt_1224(timestamptz)'::regprocedure)) > 0 as retrait,
       (select count(*) from public.signal_namen_1223() where typ like '%dokument_ablauf_liste') as noms;
-- ce que le 31.12. aurait sonné : rappels ouverts de papiers, par jour et étape
select naechste_am::date as jour, stufe, count(*) as rappels, count(distinct ref_id) as papiers from public.erinnerungen where aktiv and typ = 'dokument_ablauf' group by 1, 2 order by 1, 2 limit 10;

-- Z1 · 20261224015200 et 20261224015300 : attendu « true » ; puis par compte : einzeln 0 (ou 1), kopien 0, listen 0 ou 1 (2 seulement si une liste du jour, d'autres papiers, est arrivée entre-temps).
select position('dok_eskalation_sagen_1224(v_erst, v_esk)' in pg_get_functiondef('public.erinnerungen_verarbeiten()'::regprocedure)) > 0 as escalade;
select row_number() over (order by count(*) desc) as compte, count(*) filter (where typ = 'dokument_ablauf' and quelle_id like 'dok-ablauf:%') as einzeln, count(*) filter (where typ = 'dokument_ablauf' and quelle_id like '%:sv2:%') as kopien,
       count(*) filter (where typ = 'dokument_ablauf_liste') as listen
  from public.notifications where typ in ('dokument_ablauf', 'dokument_ablauf_liste') and an not like 'ma:%' and zurueckgezogen_am is null and gelesen_am is null group by empfaenger_id;
-- Z1 · quels corps de production ont des fins de ligne Windows (des noms de fonctions seulement) : une ancre de plusieurs lignes n'y prend pas.
select p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and position(E'\r' in p.prosrc) > 0 order by 1;
-- Z1 · 20261224013400 : attendu « true »
select position('app_state_eigen_da_1224' in pg_get_functiondef('public.planspiel_lese_sicht_1223(text[],text[])'::regprocedure)) > 0 as z1_013400;

-- Z1 · 20261224015500 : attendu 0 partout dans « einzeln » ; sinon la forme de ce qui reste, sans texte ni nom.
select case when quelle_id is null then 'ohne' when quelle_id ~ '^[0-9a-f]{8}-[0-9a-f-]{27}$' then 'uuid' when quelle_id like 'dok-ablauf:%' then 'dok-ablauf' when quelle_id like '%:sv2:%' then 'sv2' else 'andere' end as form,
       ref_id is not null as mit_ref, text ~ 'läuft in \d{1,4} Tagen ab' as mit_tagen, split_part(an, ':', 1) as an, count(*) as einzeln, count(distinct empfaenger_id) as comptes, min(created_at)::date as von, max(created_at)::date as bis
  from public.notifications where typ = 'dokument_ablauf' and an not like 'ma:%' and zurueckgezogen_am is null and gelesen_am is null group by 1, 2, 3, 4 order by 5 desc;

-- Z1 · 20261224011900 : attendu « 4, true »
select (select count(*) from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('netz_traeger_tage_1223', 'planspiel_kom_lesen', 'v2_erinnerungen_zurueckgezogen', 'planspiel_tagesberichte_kurz_1223') and position('20261224011900' in p.prosrc) > 0) as fonctions,
       to_regclass('public.notifications_zurueck_1224_idx') is not null as index;

-- Z1 · 20261224015700 : attendu « true »
select exists (select 1 from public.signal_namen_1223() where typ = 'krank_tag_gearbeitet') as name_da;

-- Z1 · 20261224016000 : attendu trois fois « true »
select (select count(*) = 3 from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('zwilling_erinnern_1224', 'zwilling_erinnert_lesen_1224', 'zwilling_erinnern_zurueck_1224')) as portes,
  position('zwilling_erinnert_erledigt_1224' in pg_get_functiondef('public.glocke_zurueckziehen(text[])'::regprocedure)) > 0 as sortie_reglee,
  not has_table_privilege('authenticated', 'public.zwilling_erinnert_1224', 'select') as table_fermee;

-- Z1 · 20261224015800 : attendu « 12 », puis quatre fois « true » (les deux dernières : les voies rapides du Verlauf et du Vertretungsplan restent ouvertes)
select (select count(*) from pg_proc p where p.pronamespace = 'public'::regnamespace and position('/* Z1 20261224015800 ' in p.prosrc) > 0) as gardent_leur_plan,
  position('20261224015800' in pg_get_functiondef('public.tagesbericht_zu_vertreten(uuid,date,date)'::regprocedure)) > 0 as vertretung,
  position('20261224015800' in pg_get_functiondef('public.v2_erinnerungen_zurueckgezogen(date,date)'::regprocedure)) > 0 as cloches,
  public.netz_traeger_tage_1223(current_date - 30, current_date, now() - interval '30 days') is not null as verlauf_rapide,
  public.tagesbericht_traeger_tage_1224(current_date, current_date + 13) is not null as plan_rapide;

-- Z1 · 20261224016400 : attendu « 6 », puis « true »
select (select count(*) from pg_proc p where p.pronamespace = 'public'::regnamespace and position('20261224016400' in p.prosrc) > 0) as einmal,
  has_function_privilege('authenticated', 'public.planspiel_zeilen_vergleich_alle_1225(text[])', 'execute') and not has_function_privilege('anon', 'public.planspiel_zeilen_vergleich_alle_1225(text[])', 'execute') as rechte;

-- Z1 · 20261224016500, 016600, 016700 : attendu « 2 », « true », « Ersatz jetzt entscheiden »
select (select count(*) from pg_proc p where p.pronamespace = 'public'::regnamespace and position('20261224016500' in p.prosrc) > 0) as faecher,
  (select position('20261224016600' in p.prosrc) > 0 from pg_proc p where p.oid = 'public.signale_v2_vor_einfuegen()'::regprocedure) as berlin,
  (select n.name from public.signal_namen_1223() n where n.typ = 'ersatz_eilt') as name;

-- Z1 · 20261224017400 : attendu « false » (droits de l'appelant), « s » ou « v », anon « false », authenticated « true »
select p.prosecdef, p.provolatile, has_function_privilege('anon', p.oid, 'execute') as anon, has_function_privilege('authenticated', p.oid, 'execute') as angemeldet from pg_proc p where p.proname = 'nur_neues_lesen_1225' and p.pronamespace = 'public'::regnamespace;
