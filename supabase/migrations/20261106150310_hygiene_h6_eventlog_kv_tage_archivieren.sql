-- =============================================================================
-- HYGIÈNE BASE · POINT 6 (suite) — LES ARCHIVES DU JOURNAL DANS LE KV :
-- UNE COPIE VÉRIFIÉE HORS D'app_state. RIEN N'EST RETIRÉ DU KV.
-- =============================================================================
-- CONSTAT : les 121 clés state:eventlog_archiv_tag_* pèsent ≈ 40 Mo des 85 Mo
--  logiques du KV (8-analyse §2.1, §3.1). Leur dernière écriture date du 02.11 :
--  le journal v2 est sur table depuis. Le Verlauf les lit encore
--  (src/lib/verlauf.js:318, :1092). Les sortir d'app_state est donc une décision
--  à part, à prendre après eventlog_kv_paritaet() et la bascule du lecteur.
--  Ce fichier prépare seulement la « photo avant » de cette décision.
--
-- WAS :
--  ① archiv.eventlog_kv_tage : clé, valeur (texte, à l'octet), octets, md5,
--     version et updated_at relevés dans app_state, archiviert_am.
--  ② public.eventlog_kv_tage_archivieren(p_anwenden boolean default false)
--     · p_anwenden = false (défaut) : rien n'est écrit, la fonction rend ce
--       qu'elle copierait ;
--     · p_anwenden = true : elle copie chaque clé neuve ou changée (md5
--       différent). Une clé déjà copiée à l'identique n'est pas réécrite.
--     · dans les deux cas, elle rend la parité après coup : clés du KV
--       absentes de l'archive ou de md5 différent (doit valoir 0 après une copie).
--     Elle n'écrit JAMAIS dans app_state. Aucun DELETE, ni dans le KV ni dans
--     l'archive (une clé disparue du KV reste dans l'archive).
--  Réservée à service_role et postgres. Aucun cron : c'est le coordinateur qui la lance.
--
-- NICHT GEÄNDERT : app_state, le Verlauf, event_log, s2-aufbewahrung.
-- REJOUABLE : if not exists, create or replace.
-- ROLLBACK : drop function if exists public.eventlog_kv_tage_archivieren(boolean);
--            drop table if exists archiv.eventlog_kv_tage;   -- la copie seulement
-- Banc : src/__tests__/hygiene-base/h6-aufbewahrung-register-pglite.test.js
-- =============================================================================

create schema if not exists archiv;

create table if not exists archiv.eventlog_kv_tage (
  key            text primary key,
  value          text,
  octets         bigint not null,
  md5            text not null,
  kv_version     bigint,
  kv_updated_at  timestamptz,
  archiviert_am  timestamptz not null default now()
);
alter table archiv.eventlog_kv_tage enable row level security;
revoke all on archiv.eventlog_kv_tage from public;
do $do$ begin
  execute 'revoke all on archiv.eventlog_kv_tage from anon, authenticated';
exception when undefined_object then null; end $do$;
comment on table archiv.eventlog_kv_tage is
  'HYGIÈNE BASE point 6 : copie à l''octet (md5) des clés state:eventlog_archiv_tag_* d''app_state. Le KV n''est pas touché.';

create or replace function public.eventlog_kv_tage_archivieren(p_anwenden boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_kv int; v_kv_octets bigint; v_neu int; v_geaendert int; v_kopiert int := 0; v_fehlt int;
  v_hat_version boolean := exists (select 1 from pg_attribute
    where attrelid = 'public.app_state'::regclass and attname = 'version' and not attisdropped);
begin
  create temp table if not exists _ekt_quelle (key text primary key, value text, md5 text, kv_version bigint, kv_updated_at timestamptz) on commit drop;
  truncate _ekt_quelle;
  execute format($q$
    insert into _ekt_quelle
    select a.key, a.value, md5(coalesce(a.value, '')), %s, a.updated_at
    from public.app_state a where a.key like 'state:eventlog\_archiv\_tag\_%%'$q$,
    case when v_hat_version then 'a.version::bigint' else 'null::bigint' end);

  select count(*), coalesce(sum(octet_length(value)), 0) into v_kv, v_kv_octets from _ekt_quelle;
  select count(*) into v_neu from _ekt_quelle q where not exists (select 1 from archiv.eventlog_kv_tage e where e.key = q.key);
  select count(*) into v_geaendert from _ekt_quelle q join archiv.eventlog_kv_tage e using (key) where e.md5 <> q.md5;

  if p_anwenden then
    insert into archiv.eventlog_kv_tage as e (key, value, octets, md5, kv_version, kv_updated_at, archiviert_am)
    select q.key, q.value, octet_length(coalesce(q.value, '')), q.md5, q.kv_version, q.kv_updated_at, now()
    from _ekt_quelle q
    on conflict (key) do update set
      value = excluded.value, octets = excluded.octets, md5 = excluded.md5,
      kv_version = excluded.kv_version, kv_updated_at = excluded.kv_updated_at, archiviert_am = excluded.archiviert_am
    where e.md5 is distinct from excluded.md5;
    get diagnostics v_kopiert = row_count;
  end if;

  select count(*) into v_fehlt from _ekt_quelle q
   where not exists (select 1 from archiv.eventlog_kv_tage e where e.key = q.key and e.md5 = q.md5);

  return jsonb_build_object(
    'angewendet', p_anwenden, 'kv_schluessel', v_kv, 'kv_octets', v_kv_octets,
    'neu', v_neu, 'geaendert', v_geaendert, 'kopiert', v_kopiert,
    'nicht_gesichert', v_fehlt,
    'archiv_schluessel', (select count(*) from archiv.eventlog_kv_tage));
end;
$$;
revoke all on function public.eventlog_kv_tage_archivieren(boolean) from public;
do $do$ begin
  execute 'revoke all on function public.eventlog_kv_tage_archivieren(boolean) from anon, authenticated';
  execute 'grant execute on function public.eventlog_kv_tage_archivieren(boolean) to service_role';
exception when undefined_object then null; end $do$;
