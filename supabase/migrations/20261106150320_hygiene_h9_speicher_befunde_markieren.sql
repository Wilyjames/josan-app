-- =============================================================================
-- HYGIÈNE BASE · POINT 9 (8-analyse §3.2, §4a et §6 prio 9) — LE STOCKAGE :
-- ON MARQUE CE QUI EST EN TROP. RIEN N'EST SUPPRIMÉ.
-- =============================================================================
-- CONSTAT (audit en lecture seule du 06.11.2026) :
--  · 1 objet du bucket kv-dateien sans clé app_state du même nom (6,6 Ko) ;
--  · 2 clés file: hors de state:fileindex (884 Ko), 1 clé file: vide ;
--  · 12 clés file: partagent 4 tailles identiques (≈ 15,6 Mo) : doublons
--    probables, à confirmer par md5 ;
--  · read_from.dateien = 'dual' : 39 Mo de file: dans le KV ET dans le bucket.
--
-- RÈGLE DU LOT : jamais de DELETE ni de purge sans décision. On marque, avec
--  une photo avant. La purge des file: du KV (quand dateien = 'bucket') reste un
--  RAPPORT À BLANC : elle sera une décision à part.
--
-- WAS :
--  ① archiv.speicher_befunde : une ligne par constat (objet, motif, octets,
--     md5, doublon_de, erstmals / zuletzt gesehen, vorhanden, entscheidung
--     'offen' par défaut). Motifs :
--       objekt_ohne_kv  : objet de kv-dateien sans clé app_state ;
--       file_ohne_index : clé file: non vide, absente de state:fileindex ;
--       file_leer       : clé file: vide ;
--       doublon         : clé file: dont le md5 est celui d'une autre clé
--                         (doublon_de = la plus ancienne du groupe, puis la plus petite clé) ;
--       kv_auch_im_bucket : clé file:/foto: dont l'objet de même nom et de même
--                         taille existe dans kv-dateien (la candidate à la future purge du KV).
--                         Taille absente ou différente : pas candidate (relecture 06.11, R3).
--     Le marquage n'écrit jamais entscheidung ni notiz.
--  ② public.speicher_befund_markieren(p_anwenden boolean default false)
--     · false : rien n'est écrit, la fonction rend les comptes par motif ;
--     · true  : elle met le registre à jour (upsert, et vorhanden = false pour
--       ce qui a disparu). Elle ne touche ni app_state ni storage.objects.
--     Dans les deux cas : read_from.dateien, et 'purge_kv_moeglich' (vrai
--     seulement si dateien = 'bucket'), à titre d'information.
--  Réservée à service_role et postgres. Aucun cron.
--  Aucun contenu n'est relevé : seulement des noms de clé ou d'objet, des tailles et des md5.
--
-- NICHT GEÄNDERT : app_state, storage.objects, state:fileindex, read_from.
-- REJOUABLE : if not exists, create or replace.
-- ROLLBACK : drop function if exists public.speicher_befund_markieren(boolean);
--            drop table if exists archiv.speicher_befunde;
-- Banc : src/__tests__/hygiene-base/h6-aufbewahrung-register-pglite.test.js
-- =============================================================================

create schema if not exists archiv;

create table if not exists archiv.speicher_befunde (
  objekt           text not null,                 -- clé app_state, ou bucket/objet
  motiv            text not null check (motiv in ('objekt_ohne_kv', 'file_ohne_index', 'file_leer', 'doublon', 'kv_auch_im_bucket')),
  octets           bigint not null default 0,
  md5              text,
  doublon_de       text,
  erstmals_gesehen timestamptz not null default now(),
  zuletzt_gesehen  timestamptz not null default now(),
  vorhanden        boolean not null default true,
  entscheidung     text not null default 'offen'
                   check (entscheidung in ('offen', 'behalten', 'loeschen_freigegeben')),
  notiz            text,
  primary key (objekt, motiv)
);
alter table archiv.speicher_befunde enable row level security;
revoke all on archiv.speicher_befunde from public;
do $do$ begin
  execute 'revoke all on archiv.speicher_befunde from anon, authenticated';
exception when undefined_object then null; end $do$;
comment on table archiv.speicher_befunde is
  'HYGIÈNE BASE point 9 : constats de stockage (orphelins, hors index, doublons, copie KV et bucket). Aucune suppression ; entscheidung est posée à la main.';

create or replace function public.speicher_befund_markieren(p_anwenden boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_jetzt timestamptz := now();
  v_storage boolean := to_regclass('storage.objects') is not null;
  v_read_from jsonb;
  v_zaehler jsonb;
begin
  create temp table if not exists _sb (objekt text, motiv text, octets bigint, md5 text, doublon_de text) on commit drop;
  truncate _sb;

  -- l'index des pièces : les chaînes de state:fileindex (même lecture que Q4.03 de l'audit 7)
  create temp table if not exists _sb_fi (id text primary key) on commit drop;
  truncate _sb_fi;
  insert into _sb_fi
  select distinct r[1] from public.app_state a, regexp_matches(coalesce(a.value, ''), '"((?:[^"\\]|\\.)*)"', 'g') r
  where a.key = 'state:fileindex'
  on conflict do nothing;

  create temp table if not exists _sb_file (key text primary key, octets bigint, md5 text, updated_at timestamptz, leer boolean) on commit drop;
  truncate _sb_file;
  insert into _sb_file
  select a.key, coalesce(octet_length(a.value), 0), md5(coalesce(a.value, '')), a.updated_at,
         a.value is null or btrim(a.value) in ('', 'null', '""')
  from public.app_state a where a.key like 'file:%' or a.key like 'foto:%';

  -- file_leer, file_ohne_index
  insert into _sb select key, 'file_leer', octets, null, null from _sb_file where leer and key like 'file:%';
  insert into _sb select f.key, 'file_ohne_index', f.octets, f.md5, null from _sb_file f
   where not f.leer and f.key like 'file:%' and not exists (select 1 from _sb_fi i where i.id = substr(f.key, 6));

  -- doublon : même md5, non vide ; la référence est la plus ancienne, puis la plus petite clé
  insert into _sb
  select f.key, 'doublon', f.octets, f.md5, g.ref
  from _sb_file f
  join (select distinct on (md5) md5, key as ref from _sb_file where not leer and key like 'file:%'
        order by md5, updated_at nulls last, key) g using (md5)
  where not f.leer and f.key like 'file:%' and f.key <> g.ref;

  if v_storage then
    execute $q$
      insert into _sb
      select o.bucket_id || '/' || o.name, 'objekt_ohne_kv',
             coalesce(case when o.metadata ->> 'size' ~ '^[0-9]+$' then (o.metadata ->> 'size')::bigint end, 0), null, null
      from storage.objects o
      where o.bucket_id = 'kv-dateien' and not exists (select 1 from public.app_state a where a.key = o.name)$q$;
    execute $q$
      insert into _sb
      select f.key, 'kv_auch_im_bucket', f.octets, f.md5, null
      from _sb_file f
      where not f.leer and exists (select 1 from storage.objects o where o.bucket_id = 'kv-dateien' and o.name = f.key
        -- relecture 06.11 (R3) : MÊME TAILLE aussi. Un objet périmé (envoi du bucket raté en mode dual)
        -- ne fait pas d'une clé KV une candidate à la purge. Le bucket ne porte pas de sha256 ;
        -- son eTag n'est pas le md5 du texte du KV, donc on compare la taille, à l'octet.
        and case when o.metadata ->> 'size' ~ '^[0-9]+$' then (o.metadata ->> 'size')::bigint end = f.octets)$q$;
  end if;

  select jsonb_object_agg(motiv, jsonb_build_object('anzahl', n, 'octets', o)) into v_zaehler
  from (select motiv, count(*) n, sum(octets) o from _sb group by motiv) z;

  if p_anwenden then
    insert into archiv.speicher_befunde as b (objekt, motiv, octets, md5, doublon_de, zuletzt_gesehen, vorhanden)
    select objekt, motiv, octets, md5, doublon_de, v_jetzt, true from _sb
    on conflict (objekt, motiv) do update set
      octets = excluded.octets, md5 = excluded.md5, doublon_de = excluded.doublon_de,
      zuletzt_gesehen = excluded.zuletzt_gesehen, vorhanden = true;
    update archiv.speicher_befunde b set vorhanden = false
     where b.vorhanden and not exists (select 1 from _sb s where s.objekt = b.objekt and s.motiv = b.motiv);
  end if;

  if to_regclass('public.app_config') is not null then
    execute $q$select c.value -> 'dateien' from public.app_config c where c.key = 'read_from'$q$ into v_read_from;
  end if;

  return jsonb_build_object(
    'angewendet', p_anwenden, 'storage', v_storage,
    'motive', coalesce(v_zaehler, '{}'::jsonb),
    'read_from_dateien', v_read_from,
    'purge_kv_moeglich', coalesce(v_read_from #>> '{}', '') = 'bucket',
    'register', (select count(*) from archiv.speicher_befunde where vorhanden));
end;
$$;
revoke all on function public.speicher_befund_markieren(boolean) from public;
do $do$ begin
  execute 'revoke all on function public.speicher_befund_markieren(boolean) from anon, authenticated';
  execute 'grant execute on function public.speicher_befund_markieren(boolean) to service_role';
exception when undefined_object then null; end $do$;
