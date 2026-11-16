-- =============================================================================
-- Vormals Nummer 20261030360000 (Datei ext28_dateien_paritaet auf ext/storage-vorbereitung @ a3d36f7dc); umnummeriert fuer S1, da diese Nummer vor schon eingespielten Prod-Migrationen laege. Inhalt unveraendert.
-- EXT-28 · STORAGE-UMZUG (Teil 1) — LA PARITÉ KV ↔ EMPREINTE ↔ BUCKET, LUE
-- CÔTÉ SERVEUR, EN LECTURE SEULE.
-- =============================================================================
-- POURQUOI. Le chemin W4 (20261027030000 bucket kv-dateien, 20261027104400
-- kv_dateien_stand) est posé, coupé (`read_from.dateien = kv`). Avant chaque
-- interrupteur (`dual`, puis `storage`, par famille `file` / `foto`), le
-- Deploy-Agent doit pouvoir PROUVER, sans lire une seule valeur, que :
--   · chaque clé file:/foto: du KV a son empreinte (`ohne_stand = 0`) ;
--   · chaque empreinte est celle de la valeur KV d'aujourd'hui (`abweichend = 0`) ;
--   · aucune empreinte ne survit à sa clé (`stand_waisen = 0`) ;
--   · le bucket porte un objet par clé (`objekte`, `ohne_objekt`) et aucun
--     objet sans clé (`objekte_ohne_kv`) — quand le schéma storage existe.
-- Le contenu des objets ne se hache pas ici (il n'est pas dans la base) :
-- c'est `dateien-uebernahme.mjs --pruefen` qui relit et compare octet par octet.
--
-- CE QUI EST POSÉ. Une fonction, `kv_dateien_paritaet()` → jsonb, une entrée
-- par famille (`file`, `foto`, `demo:file`, `demo:foto`). Uniquement des
-- compteurs : aucune clé, aucune valeur, aucun nom. STABLE, security definer,
-- exécutable par service_role SEULEMENT (ni authenticated, ni anon) : elle
-- compte au-delà de la RLS, elle ne s'offre donc pas aux comptes.
-- Rien n'est écrit, rien n'est effacé, aucun droit ne change.
--
-- REJOUABLE : `create or replace`, révocations et grants idempotents.
--
-- ROLLBACK :
--   drop function if exists public.kv_dateien_paritaet();
-- =============================================================================

create or replace function public.kv_dateien_paritaet()
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_aus     jsonb := '{}'::jsonb;
  v_familie text;
  v_muster  text;
  v_kv      jsonb;
  v_obj     jsonb := null;
  v_storage boolean := to_regclass('storage.objects') is not null;
begin
  foreach v_familie in array array['file', 'foto', 'demo:file', 'demo:foto'] loop
    v_muster := '^' || v_familie || ':';
    select jsonb_build_object(
             'kv_zeilen',    (select count(*) from public.app_state a where a.key ~ v_muster),
             'kv_null',      (select count(*) from public.app_state a
                               where a.key ~ v_muster and (a.value is null or a.value = 'null')),
             'kv_bytes',     (select coalesce(sum(octet_length(a.value)), 0) from public.app_state a where a.key ~ v_muster),
             'stand_zeilen', (select count(*) from public.kv_dateien_stand s where s.key ~ v_muster),
             'ohne_stand',   (select count(*) from public.app_state a
                               where a.key ~ v_muster
                                 and not exists (select 1 from public.kv_dateien_stand s where s.key = a.key)),
             'abweichend',   (select count(*) from public.app_state a
                                join public.kv_dateien_stand s on s.key = a.key
                               where a.key ~ v_muster
                                 and s.sha256 is distinct from
                                     case when a.value is null then null
                                          else encode(sha256(convert_to(a.value, 'UTF8')), 'hex') end),
             'stand_waisen', (select count(*) from public.kv_dateien_stand s
                               where s.key ~ v_muster
                                 and not exists (select 1 from public.app_state a where a.key = s.key)))
      into v_kv;
    if v_storage then
      execute $q$
        select jsonb_build_object(
                 'objekte',         (select count(*) from storage.objects o
                                      where o.bucket_id = 'kv-dateien' and o.name ~ $1),
                 'ohne_objekt',     (select count(*) from public.app_state a
                                      where a.key ~ $1
                                        and not exists (select 1 from storage.objects o
                                                         where o.bucket_id = 'kv-dateien' and o.name = a.key)),
                 'objekte_ohne_kv', (select count(*) from storage.objects o
                                      where o.bucket_id = 'kv-dateien' and o.name ~ $1
                                        and not exists (select 1 from public.app_state a where a.key = o.name)))
      $q$ into v_obj using v_muster;
      v_kv := v_kv || v_obj;
    end if;
    v_aus := v_aus || jsonb_build_object(v_familie, v_kv);
  end loop;
  return v_aus || jsonb_build_object('storage_schema', v_storage);
end;
$$;
comment on function public.kv_dateien_paritaet() is
  'EXT-28 : compteurs de parité KV ↔ kv_dateien_stand ↔ bucket kv-dateien par famille (file, foto, demo:file, demo:foto). Lecture seule, aucune clé ni valeur, service_role seulement.';

revoke all on function public.kv_dateien_paritaet() from public, anon, authenticated;
grant execute on function public.kv_dateien_paritaet() to service_role;
