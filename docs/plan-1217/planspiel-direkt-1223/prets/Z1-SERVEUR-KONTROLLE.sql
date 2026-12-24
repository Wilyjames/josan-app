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
