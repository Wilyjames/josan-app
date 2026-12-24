with w(n, sig, soll) as (values
 ('649000','public.netz_plan_server_fakten(date)','d413d4b2745b25086fa1547151f91175'),
 ('649000','public.netz_plan_unterkunft_fehlt(jsonb,text,jsonb)','7ff87a50b8201b88c2c8badb1d30b931'),
 ('652000','public.netz_eskalation_lesen()','f786337ffe9f13742b7b99263e53d3e6'),
 ('653000','public.dokumente_ablauf_pruefen()','2371deda84c0c661a5231d892cb9e238'),
 ('653000','public.waechter_rechnung_stand_1223(text)','4ffffd85e04f879ce60fd501e9222851'),
 ('654000','public.v2_conf2_version_geprueft(jsonb)','a97eadb09b1ab7db66bf789b6f819472'),
 ('655000','public.zwilling_frist_wirkung(text, numeric, integer, text)','5cfa88871585d45429380bedc00a0fb4'),
 ('656000','public.kvl_zusammensetzen(jsonb, jsonb, boolean, jsonb)','fddf2e4c7be48ef2805df3b2b4d40029'),
 ('656000','public.kvl_form(jsonb, jsonb, jsonb)','6af062d3a86bf4887f743cbf29ce5f76'),
 ('657000','public.dokumente_ma_kaesten(boolean)','573e379e772bf1295cfd99bf78f0c493'))
select string_agg(w.n || ' ' || split_part(split_part(w.sig,'.',2),'(',1) || ' ' || case when p.oid is null then 'FEHLT' when md5(replace(replace(p.prosrc, E'\r', ''), '([1-9]|[1-3][0-9]|40)', case when w.n='652000' then '[1-8]' else '([1-9]|[1-3][0-9]|40)' end)) = w.soll then 'passt' when position('20261223'||w.n in p.prosrc)>0 then 'schon da' else 'ANDERS' end, ' ; ' order by w.n) from w left join pg_proc p on p.oid = to_regprocedure(w.sig)
