-- =============================================================================
-- 20261223637000 · SRV2-SCHNELL (23.12.2026, compte 4, demandé par COORD4) — LES FICHIERS QUITTENT app_state, UN PETIT RENVOI RESTE.
-- ÉCRITE SEULEMENT : COORD2 la pose. Poser la migration ne déplace RIEN : tant que la clé `dateien:zeiger_1223` n'est pas « an » ET que personne ne lance
-- kv_dateien_auslagern, aucune ligne ne change.
--
-- CONSTAT : 148 des 202 Mo d'app_state sont des fichiers (file:*). Chacun est aussi, octet pour octet, dans le stockage (bucket kv-dateien, « dual »).
-- CE QUI EST PRÉPARÉ : kv_dateien_auslagern(p_max, p_alter) remplace la valeur d'un vieux fichier par un renvoi
--     { name, type, sha256, … (tout sauf data), "ausgelagert": { sha256, bytes, groesse, inhalt } }
--   seulement si l'objet du stockage est PROUVÉ identique : même taille ET même md5 (eTag) que la valeur, empreinte sha256 du suivi inchangée.
--   Le moindre doute : la ligne reste entière. Rien n'est effacé : les octets restent dans le stockage.
-- LECTURE : l'application (lib/dateienSpeicher.js, même livraison) suit le renvoi et vérifie l'empreinte ; ln-mail et lexoffice-tankbeleg lisent déjà le
--   stockage quand « data » manque. LES DROITS NE CHANGENT PAS : l'objet se lit par la même règle que la ligne (kv_dateien_lesbar).
-- PROTECTION : un compte n'écrit jamais un renvoi, n'écrase pas un renvoi par un fichier sans contenu, n'écrase pas l'objet d'un renvoi.
-- RETOUR DES DONNÉES : scripts/w2-kv/dateien-zeiger.mjs --zurueck relit chaque objet et le remet par kv_dateien_zurueckholen, qui vérifie l'empreinte.
-- À SAVOIR AVANT DE LANCER : une sauvegarde de la BASE ne contient plus ces octets ; le stockage doit avoir la sienne.
-- ORDRE : 1. application avec ce lot chez tout le monde ; 2. dateien_file = storage, quelques jours ; 3. cette migration ; 4. clé ; 5. script, à blanc d'abord.
-- ROLLBACK : supabase/rollback/20261223637000_dateien_zeiger_1223_inverse.sql (refuse tant qu'il reste un renvoi)
-- BANC : src/__tests__/srv2-schnell2-1223/dateien-zeiger.test.js
-- =============================================================================
create or replace function public.kv_datei_zeiger(p_value text)
 returns jsonb language plpgsql immutable set search_path to ''
as $f$
declare v jsonb;
begin
  -- octet_length ne déplie pas une grande valeur : un vrai fichier coûte une comparaison
  if p_value is null or octet_length(p_value) > 4096 or strpos(p_value, '"ausgelagert"') = 0 then return null; end if;
  v := p_value::jsonb -> 'ausgelagert';
  if jsonb_typeof(v) = 'object' and (v ->> 'sha256') ~ '^[0-9a-f]{64}$' and (v ->> 'bytes') ~ '^[0-9]{1,9}$' and not (p_value::jsonb ? 'data') then return v; end if;
  return null;
exception when others then return null;
end;
$f$;
revoke all on function public.kv_datei_zeiger(text) from public, anon;
grant execute on function public.kv_datei_zeiger(text) to authenticated, service_role;

create or replace function public.kv_dateien_zeiger_garde()
 returns trigger language plpgsql security definer set search_path to ''
as $f$
begin
  if coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') not in ('authenticated', 'anon') then return new; end if;   -- service_role, tâches, reprise d'une sauvegarde
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then return new; end if;
  if public.kv_datei_zeiger(new.value) is not null then
    raise exception 'Der Inhalt dieser Datei liegt im Dateispeicher. Bitte die Seite neu laden und die Datei noch einmal wählen.' using errcode = '23514';
  end if;
  if tg_op = 'UPDATE' and public.kv_datei_zeiger(old.value) is not null and coalesce(new.value, 'null') <> 'null'
     and jsonb_typeof(new.value::jsonb) = 'object' and coalesce(new.value::jsonb ->> 'data', '') = '' then
    raise exception 'Die Datei wurde ohne Inhalt gesendet. Die vorhandene Datei bleibt.' using errcode = '23514';
  end if;
  return new;
end;
$f$;
revoke all on function public.kv_dateien_zeiger_garde() from public, anon, authenticated;
drop trigger if exists trg_12_kv_dateien_zeiger_garde on public.app_state;
create trigger trg_12_kv_dateien_zeiger_garde before insert or update of value on public.app_state
  for each row when (new.key ~ '^(demo:)?file:') execute function public.kv_dateien_zeiger_garde();

-- la sonde des gardes (dokumente_wache_probe) porte le jumeau de chaque garde d'app_state
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then perform public.dokumente_probe_wachen_angleichen(); end if;
end
$probe$;

create or replace function public.kv_dateien_auslagern(p_max integer default 0, p_alter interval default interval '30 days')
 returns jsonb language plpgsql volatile security definer set search_path to ''
as $f$
declare
  z record; v_obj jsonb; v_wert text; v_neu text; v_js jsonb;
  v_da boolean; v_etag text; v_groesse bigint; v_name text;
  r jsonb := '{"geprueft":0,"moeglich":0,"bytes":0,"ausgelagert":0,"schon_zeiger":0,"ohne_objekt":0,"andere_groesse":0,"anderer_inhalt":0,"stand_anders":0,"keine_datei":0}';
begin
  if p_max is null or p_max < 0 or p_max > 200 then raise exception 'p_max : 0 (nur zählen) bis 200' using errcode = '22023'; end if;
  if p_alter is null or p_alter < interval '14 days' then raise exception 'p_alter : mindestens 14 Tage' using errcode = '22023'; end if;
  if to_regclass('storage.objects') is null then raise exception 'Kein Dateispeicher' using errcode = '55000'; end if;
  if p_max > 0 and (coalesce((select c.value ->> 'dateien:zeiger_1223' from public.app_config c where c.key = 'read_from'), '') <> 'an'
                    or coalesce((select c.value ->> 'dateien_file' from public.app_config c where c.key = 'read_from'), '') <> 'storage') then
    raise exception 'Erst dateien_file = storage und dateien:zeiger_1223 = an' using errcode = '55000';
  end if;
  -- la forme de la ligne change, pas le fichier : aucun déclencheur (cloche, version, heure, suivi), que l'essai à blanc vérifie aussi
  perform set_config('session_replication_role', 'replica', true);
  for z in select a.key, a.updated_at from public.app_state a
            where a.key like 'file:%' and a.value is not null and a.value <> 'null' and a.updated_at < now() - p_alter order by a.key loop
    exit when p_max > 0 and (r ->> 'ausgelagert')::int >= p_max;
    v_wert := null;
    if p_max > 0 then select a.value into v_wert from public.app_state a where a.key = z.key and a.updated_at = z.updated_at for update skip locked;
    else select a.value into v_wert from public.app_state a where a.key = z.key; end if;
    continue when v_wert is null;
    v_name := 'geprueft'; r := jsonb_set(r, array[v_name], to_jsonb((r ->> v_name)::bigint + 1));
    if public.kv_datei_zeiger(v_wert) is not null then v_name := 'schon_zeiger';
    else
      execute 'select o.metadata from storage.objects o where o.bucket_id = ''kv-dateien'' and o.name = $1' into v_obj using z.key;
      v_etag := btrim(coalesce(v_obj ->> 'eTag', ''), '"'); v_js := null;
      begin v_js := v_wert::jsonb; exception when others then v_js := null; end;
      v_name := case
        when jsonb_typeof(v_js) is distinct from 'object' or coalesce(v_js ->> 'data', '') = '' or v_js ? 'ausgelagert' or octet_length((v_js - 'data')::text) > 3000 then 'keine_datei'
        when v_obj is null then 'ohne_objekt'
        when (v_obj ->> 'size') is distinct from octet_length(v_wert)::text then 'andere_groesse'
        when v_etag <> md5(v_wert) then 'anderer_inhalt'
        when not exists (select 1 from public.kv_dateien_stand s where s.key = z.key and s.sha256 = encode(sha256(convert_to(v_wert, 'UTF8')), 'hex')) then 'stand_anders'
        else 'moeglich' end;
    end if;
    r := jsonb_set(r, array[v_name], to_jsonb((r ->> v_name)::bigint + 1));
    continue when v_name <> 'moeglich';
    r := jsonb_set(r, '{bytes}', to_jsonb((r ->> 'bytes')::bigint + octet_length(v_wert)));
    continue when p_max = 0;
    select h.groesse into v_groesse from public.app_state_datei_kopf h where h.key = z.key;
    v_neu := ((v_js - 'data') || jsonb_build_object('ausgelagert', jsonb_strip_nulls(jsonb_build_object(
      'sha256', encode(sha256(convert_to(v_wert, 'UTF8')), 'hex'), 'bytes', octet_length(v_wert), 'groesse', v_groesse,
      'inhalt', public.tankbeleg_doppel_sha(substr(z.key, 6)), 'am', now()))))::text;
    if public.kv_datei_zeiger(v_neu) is null then raise exception 'Zeiger ungültig'; end if;
    update public.app_state a set value = v_neu where a.key = z.key;
    update public.app_state_datei_kopf h set laenge = octet_length(v_neu) where h.key = z.key;   -- la longueur de la LIGNE ; nom, type et taille du fichier restent
    r := jsonb_set(r, '{ausgelagert}', to_jsonb((r ->> 'ausgelagert')::bigint + 1));
  end loop;
  perform set_config('session_replication_role', 'origin', true);
  return r;
end;
$f$;
revoke all on function public.kv_dateien_auslagern(integer, interval) from public, anon, authenticated;
grant execute on function public.kv_dateien_auslagern(integer, interval) to service_role;

create or replace function public.kv_dateien_zurueckholen(p_key text, p_text text)
 returns text language plpgsql volatile security definer set search_path to ''
as $f$
declare v_z jsonb;
begin
  select public.kv_datei_zeiger(a.value) into v_z from public.app_state a where a.key = p_key for update;
  if v_z is null then return 'kein_zeiger'; end if;
  if p_text is null or encode(sha256(convert_to(p_text, 'UTF8')), 'hex') <> v_z ->> 'sha256' or octet_length(p_text) <> (v_z ->> 'bytes')::int then return 'anderer_inhalt'; end if;
  perform set_config('session_replication_role', 'replica', true);
  update public.app_state a set value = p_text where a.key = p_key;
  update public.app_state_datei_kopf h set laenge = octet_length(p_text) where h.key = p_key;
  perform set_config('session_replication_role', 'origin', true);
  return 'zurueck';
end;
$f$;
revoke all on function public.kv_dateien_zurueckholen(text, text) from public, anon, authenticated;
grant execute on function public.kv_dateien_zurueckholen(text, text) to service_role;

do $m637$
declare
  v_oid regprocedure := to_regprocedure('public.kv_dateien_stand_folgen()');
  v_md5 text := (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = v_oid);
  v_def text;
begin
  if v_md5 = 'a95bba035122548c73f299462fb0a340' then return; end if;   -- déjà posé
  if v_md5 is distinct from 'f4052855e52edd6ccdfd4e9dbe111e45' then raise exception '20261223637000 : public.kv_dateien_stand_folgen() n''est pas le corps attendu (md5 %), rien n''est posé', v_md5; end if;
  v_def := replace(pg_catalog.pg_get_functiondef(v_oid), E'\r', '');
  execute replace(v_def, $a637$case when new.value is null then null else encode(sha256(convert_to(new.value, 'UTF8')), 'hex') end,
          octet_length(new.value), new.updated_at)$a637$, $b637$case when new.value is null then null else coalesce(public.kv_datei_zeiger(new.value) ->> 'sha256', encode(sha256(convert_to(new.value, 'UTF8')), 'hex')) end,   -- 637000 : un renvoi garde l'empreinte du contenu
          coalesce((public.kv_datei_zeiger(new.value) ->> 'bytes')::integer, octet_length(new.value)), new.updated_at)$b637$);
end
$m637$;
do $m637$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_datei_kopf_setzen(text,text,bigint,timestamptz)');
  v_md5 text := (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = v_oid);
  v_def text;
begin
  if v_md5 = 'c62c9cbcbd58ba0aae87577a07b942b8' then return; end if;   -- déjà posé
  if v_md5 is distinct from '3f530add769e9171422cda3683435353' then raise exception '20261223637000 : public.app_state_datei_kopf_setzen(text,text,bigint,timestamptz) n''est pas le corps attendu (md5 %), rien n''est posé', v_md5; end if;
  v_def := replace(pg_catalog.pg_get_functiondef(v_oid), E'\r', '');
  execute replace(v_def, $a637$case when v_o then v_l end, case when v_o then v_w ->> 'sha256' end)$a637$, $b637$case when v_o then coalesce((public.kv_datei_zeiger(p_value) ->> 'groesse')::bigint, v_l) end, case when v_o then v_w ->> 'sha256' end)   -- 637000 : un renvoi garde la taille du contenu$b637$);
end
$m637$;
do $m637$
declare
  v_oid regprocedure := to_regprocedure('public.kv_dateien_paritaet()');
  v_md5 text := (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = v_oid);
  v_def text;
begin
  if v_md5 = '8c34b27fd702bdef9eb702261fdd2a64' then return; end if;   -- déjà posé
  if v_md5 is distinct from 'be4f715b368bd419e8cc9d4d11749740' then raise exception '20261223637000 : public.kv_dateien_paritaet() n''est pas le corps attendu (md5 %), rien n''est posé', v_md5; end if;
  v_def := replace(pg_catalog.pg_get_functiondef(v_oid), E'\r', '');
  execute replace(v_def, $a637$else encode(sha256(convert_to(a.value, 'UTF8')), 'hex') end),$a637$, $b637$else coalesce(public.kv_datei_zeiger(a.value) ->> 'sha256', encode(sha256(convert_to(a.value, 'UTF8')), 'hex')) end),   -- 637000$b637$);
end
$m637$;
do $m637$
declare
  v_oid regprocedure := to_regprocedure('public.tankbeleg_doppel_sha(text)');
  v_md5 text := (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = v_oid);
  v_def text;
begin
  if v_md5 = 'fb4ddee620dc5d51b7102cceec29cf12' then return; end if;   -- déjà posé
  if v_md5 is distinct from 'f4044bccd5b732211b794fc0698f53a3' then raise exception '20261223637000 : public.tankbeleg_doppel_sha(text) n''est pas le corps attendu (md5 %), rien n''est posé', v_md5; end if;
  v_def := replace(pg_catalog.pg_get_functiondef(v_oid), E'\r', '');
  execute replace(v_def, $a637$  if d is null or position($a637$, $b637$  if d is null then return (select public.kv_datei_zeiger(s.value) ->> 'inhalt' from public.app_state s where s.key = 'file:' || p_datei); end if;   -- 637000 : l'empreinte prise avant le renvoi
  if position($b637$);
end
$m637$;
do $m637$
declare
  v_oid regprocedure := to_regprocedure('public.kv_dateien_schreibbar(text)');
  v_md5 text := (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = v_oid);
  v_def text;
begin
  if v_md5 = '4d84ccf2dad5d9aa5717857e62848134' then return; end if;   -- déjà posé
  if v_md5 is distinct from '74b273871349051f63d4bf8130733136' then raise exception '20261223637000 : public.kv_dateien_schreibbar(text) n''est pas le corps attendu (md5 %), rien n''est posé', v_md5; end if;
  v_def := replace(pg_catalog.pg_get_functiondef(v_oid), E'\r', '');
  execute replace(v_def, $a637$         and public.kv_dateien_foto_urteil(p_name);$a637$, $b637$         and public.kv_dateien_foto_urteil(p_name)
         and not exists (select 1 from public.app_state z where z.key = p_name and public.kv_datei_zeiger(z.value) is not null);   -- 637000 : l'objet est alors le seul contenu, un poste ne l'écrase pas$b637$);
end
$m637$;
