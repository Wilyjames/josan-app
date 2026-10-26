-- =============================================================================
-- PLAN KV, ÉTAPE 5 — state:dispoprofiles → dispo_profile (une ligne par accès)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 26.10.2026) : state:dispoprofiles,
-- 2,4 Ko, 7 198 versions depuis le 22.10 — un objet indexé par l'adresse de
-- l'accès Disposition (nom, téléphone, anniversaire… : legacy/App.jsx), que
-- chaque modification d'UN profil réécrit en entier pour tous.
--
-- LA TABLE : une ligne par accès. `email` est la clé du KV telle quelle ;
-- `drole` et `name` sont lus de l'entrée pour être interrogeables, `daten`
-- garde l'entrée entière (rien ne se perd). Classe `referenz` : la sortie
-- d'usine GARDE ces profils (lib/backup.js, behaltenKeys).
-- Lecture : la même règle que la clé du KV (app_state_lesbar). Écriture : le
-- miroir seul (aucune policy d'écriture), tant que l'application écrit le KV.
-- La parité ne rend que des comptes : aucune adresse ne sort.
--
-- ROLLBACK :
--   drop trigger if exists trg_95_kvs_dispoprofile on public.app_state;
--   drop trigger if exists trg_95_kvs_dispoprofile_weg on public.app_state;
--   delete from public.kv_spiegel_quellen where domaene = 'dispoprofile';
--   drop function if exists public.kvs_dispoprofile_paritaet();
--   drop function if exists public.kvs_dispoprofile(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'dispo_profile';
--   drop table if exists public.dispo_profile;
-- =============================================================================

create table if not exists public.dispo_profile (
  email       text primary key,
  drole       text,
  name        text,
  daten       jsonb not null,
  kv_version  bigint,
  updated_at  timestamptz not null default now()
);
alter table public.dispo_profile enable row level security;
revoke all on public.dispo_profile from public, anon, authenticated;
grant select on public.dispo_profile to authenticated;
drop policy if exists dispo_profile_lesen on public.dispo_profile;
create policy dispo_profile_lesen on public.dispo_profile for select to authenticated
  using ((select public.app_state_lesbar('state:dispoprofiles')));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('dispo_profile', 'referenz',
  'Plan KV etape 5 (Audit W2, 26.10.2026) : les profils des acces Disposition, une ligne par acces. '
  'La sortie d usine les garde (lib/backup.js, behaltenKeys), comme la cle dont ils viennent.',
  'state:dispoprofiles')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

create or replace function public.kvs_dispoprofile(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r        record;
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
begin
  if p_neu is null then
    delete from public.dispo_profile where coalesce(kv_version, 0) <= coalesce(p_version, 0);
    get diagnostics v_weg = row_count;
    return jsonb_build_object('geschrieben', 0, 'entfernt', v_weg, 'fehler', 0);
  end if;
  for r in select * from public.kv_aenderungen(p_alt, p_neu, 'objekt') loop
    if r.weg then
      delete from public.dispo_profile
       where email = r.eintrag_id and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    begin
      if jsonb_typeof(r.daten) <> 'object' then
        raise exception 'profil qui n''est pas un objet' using errcode = '22023';
      end if;
      insert into public.dispo_profile as t (email, drole, name, daten, kv_version, updated_at)
      values (r.eintrag_id, r.daten ->> 'drole', r.daten ->> 'name', r.daten, p_version, now())
      on conflict (email) do update set
        drole = excluded.drole, name = excluded.name, daten = excluded.daten,
        kv_version = excluded.kv_version, updated_at = now()
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('dispoprofile', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_alt is null then
    delete from public.dispo_profile t
     where coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv_eintraege(p_neu, 'objekt') n where n.eintrag_id = t.email);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_dispoprofile(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_dispoprofile_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kv as (
    select e.eintrag_id, e.daten
      from public.app_state a, public.kv_eintraege(a.value, 'objekt') e
     where a.key = 'state:dispoprofiles' and public.kv_lesbar(a.value, 'objekt')
  ), t as (select email, daten from public.dispo_profile)
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:dispoprofiles' and not public.kv_lesbar(a.value, 'objekt')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.email = kv.eintrag_id)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.eintrag_id = t.email)),
    'abweichend', (select count(*) from kv join t on t.email = kv.eintrag_id where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'dispoprofile' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_dispoprofile_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('dispoprofile', 'state:dispoprofiles', false, 'kvs_dispoprofile', 'kvs_dispoprofile_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

drop trigger if exists trg_95_kvs_dispoprofile on public.app_state;
create trigger trg_95_kvs_dispoprofile
  after insert or update on public.app_state
  for each row when (new.key = 'state:dispoprofiles')
  execute function public.kv_spiegel_trg('dispoprofile');
drop trigger if exists trg_95_kvs_dispoprofile_weg on public.app_state;
create trigger trg_95_kvs_dispoprofile_weg
  after delete on public.app_state
  for each row when (old.key = 'state:dispoprofiles')
  execute function public.kv_spiegel_trg('dispoprofile');

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'dispo_profile') then
    alter publication supabase_realtime add table public.dispo_profile;
  end if;
end $$;
