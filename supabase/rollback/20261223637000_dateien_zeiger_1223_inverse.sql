-- INVERSE de 20261223637000 : les cinq fonctions reprennent leur corps d'avant à l'octet, les quatre neuves et le déclencheur sont retirés. Idempotent.
-- REFUSE tant qu'il reste un renvoi : d'abord node scripts/w2-kv/dateien-zeiger.mjs --ref <ref> --zurueck --ja, sinon ces fichiers ne s'ouvriraient plus.
do $m637$
declare v_n bigint;
begin
  if to_regprocedure('public.kv_datei_zeiger(text)') is null then return; end if;
  execute 'select count(*) from public.app_state a where a.key ~ ''^(demo:)?file:'' and public.kv_datei_zeiger(a.value) is not null' into v_n;
  if v_n > 0 then raise exception '20261223637000 : % Dateien liegen nur im Dateispeicher, erst zurückholen (scripts/w2-kv/dateien-zeiger.mjs --zurueck)', v_n; end if;
end
$m637$;
do $m637$
declare
  v_oid regprocedure := to_regprocedure('public.kv_dateien_schreibbar(text)');
  v_md5 text := (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = v_oid);
  v_def text;
begin
  if v_md5 = '74b273871349051f63d4bf8130733136' then return; end if;   -- déjà retiré
  if v_md5 is distinct from '4d84ccf2dad5d9aa5717857e62848134' then raise exception '20261223637000 : public.kv_dateien_schreibbar(text) n''est pas le corps attendu (md5 %), rien n''est posé', v_md5; end if;
  v_def := replace(pg_catalog.pg_get_functiondef(v_oid), E'\r', '');
  execute replace(v_def, $a637$         and public.kv_dateien_foto_urteil(p_name)
         and not exists (select 1 from public.app_state z where z.key = p_name and public.kv_datei_zeiger(z.value) is not null);   -- 637000 : l'objet est alors le seul contenu, un poste ne l'écrase pas$a637$, $b637$         and public.kv_dateien_foto_urteil(p_name);$b637$);
end
$m637$;
do $m637$
declare
  v_oid regprocedure := to_regprocedure('public.tankbeleg_doppel_sha(text)');
  v_md5 text := (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = v_oid);
  v_def text;
begin
  if v_md5 = 'f4044bccd5b732211b794fc0698f53a3' then return; end if;   -- déjà retiré
  if v_md5 is distinct from 'fb4ddee620dc5d51b7102cceec29cf12' then raise exception '20261223637000 : public.tankbeleg_doppel_sha(text) n''est pas le corps attendu (md5 %), rien n''est posé', v_md5; end if;
  v_def := replace(pg_catalog.pg_get_functiondef(v_oid), E'\r', '');
  execute replace(v_def, $a637$  if d is null then return (select public.kv_datei_zeiger(s.value) ->> 'inhalt' from public.app_state s where s.key = 'file:' || p_datei); end if;   -- 637000 : l'empreinte prise avant le renvoi
  if position($a637$, $b637$  if d is null or position($b637$);
end
$m637$;
do $m637$
declare
  v_oid regprocedure := to_regprocedure('public.kv_dateien_paritaet()');
  v_md5 text := (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = v_oid);
  v_def text;
begin
  if v_md5 = 'be4f715b368bd419e8cc9d4d11749740' then return; end if;   -- déjà retiré
  if v_md5 is distinct from '8c34b27fd702bdef9eb702261fdd2a64' then raise exception '20261223637000 : public.kv_dateien_paritaet() n''est pas le corps attendu (md5 %), rien n''est posé', v_md5; end if;
  v_def := replace(pg_catalog.pg_get_functiondef(v_oid), E'\r', '');
  execute replace(v_def, $a637$else coalesce(public.kv_datei_zeiger(a.value) ->> 'sha256', encode(sha256(convert_to(a.value, 'UTF8')), 'hex')) end),   -- 637000$a637$, $b637$else encode(sha256(convert_to(a.value, 'UTF8')), 'hex') end),$b637$);
end
$m637$;
do $m637$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_datei_kopf_setzen(text,text,bigint,timestamptz)');
  v_md5 text := (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = v_oid);
  v_def text;
begin
  if v_md5 = '3f530add769e9171422cda3683435353' then return; end if;   -- déjà retiré
  if v_md5 is distinct from 'c62c9cbcbd58ba0aae87577a07b942b8' then raise exception '20261223637000 : public.app_state_datei_kopf_setzen(text,text,bigint,timestamptz) n''est pas le corps attendu (md5 %), rien n''est posé', v_md5; end if;
  v_def := replace(pg_catalog.pg_get_functiondef(v_oid), E'\r', '');
  execute replace(v_def, $a637$case when v_o then coalesce((public.kv_datei_zeiger(p_value) ->> 'groesse')::bigint, v_l) end, case when v_o then v_w ->> 'sha256' end)   -- 637000 : un renvoi garde la taille du contenu$a637$, $b637$case when v_o then v_l end, case when v_o then v_w ->> 'sha256' end)$b637$);
end
$m637$;
do $m637$
declare
  v_oid regprocedure := to_regprocedure('public.kv_dateien_stand_folgen()');
  v_md5 text := (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = v_oid);
  v_def text;
begin
  if v_md5 = 'f4052855e52edd6ccdfd4e9dbe111e45' then return; end if;   -- déjà retiré
  if v_md5 is distinct from 'a95bba035122548c73f299462fb0a340' then raise exception '20261223637000 : public.kv_dateien_stand_folgen() n''est pas le corps attendu (md5 %), rien n''est posé', v_md5; end if;
  v_def := replace(pg_catalog.pg_get_functiondef(v_oid), E'\r', '');
  execute replace(v_def, $a637$case when new.value is null then null else coalesce(public.kv_datei_zeiger(new.value) ->> 'sha256', encode(sha256(convert_to(new.value, 'UTF8')), 'hex')) end,   -- 637000 : un renvoi garde l'empreinte du contenu
          coalesce((public.kv_datei_zeiger(new.value) ->> 'bytes')::integer, octet_length(new.value)), new.updated_at)$a637$, $b637$case when new.value is null then null else encode(sha256(convert_to(new.value, 'UTF8')), 'hex') end,
          octet_length(new.value), new.updated_at)$b637$);
end
$m637$;
drop trigger if exists trg_12_kv_dateien_zeiger_garde on public.app_state;

-- la sonde des gardes (dokumente_wache_probe) porte le jumeau de chaque garde d'app_state
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then perform public.dokumente_probe_wachen_angleichen(); end if;
end
$probe$;
drop function if exists public.kv_dateien_zeiger_garde();
drop function if exists public.kv_dateien_zurueckholen(text, text);
drop function if exists public.kv_dateien_auslagern(integer, interval);
drop function if exists public.kv_datei_zeiger(text);
