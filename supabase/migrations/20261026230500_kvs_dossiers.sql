-- =============================================================================
-- PLAN KV, ÉTAPE 7 — state:dossiers → dossiers (une ligne par dossier)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 26.10.2026) : state:dossiers, 14 Ko,
-- 3 dossiers, 3 759 versions depuis le 22.10 — chaque geste sur un dossier
-- (modules/smart/dossierRepository.js) réécrit les trois.
--
-- LA TABLE : une ligne par dossier (`id` du KV), `nr`, `woche`, `stand`,
-- `version` lus de l'entrée pour être interrogeables, `daten` = l'entrée
-- entière. Classe `referenz` : la sortie d'usine ne touche pas
-- state:dossiers (modules/demo/global.js), la table la suit (garde wache2). Lecture : la règle de la clé du KV. Écriture : le miroir seul.
--
-- ROLLBACK :
--   drop trigger if exists trg_95_kvs_dossiers on public.app_state;
--   drop trigger if exists trg_95_kvs_dossiers_weg on public.app_state;
--   delete from public.kv_spiegel_quellen where domaene = 'dossiers';
--   drop function if exists public.kvs_dossiers_paritaet();
--   drop function if exists public.kvs_dossiers(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'dossiers';
--   drop table if exists public.dossiers;
-- =============================================================================

create table if not exists public.dossiers (
  id          text primary key,
  nr          text,
  woche       text,
  stand       text,
  version     integer,
  daten       jsonb not null,
  kv_version  bigint,
  updated_at  timestamptz not null default now()
);
alter table public.dossiers enable row level security;
revoke all on public.dossiers from public, anon, authenticated;
grant select on public.dossiers to authenticated;
drop policy if exists dossiers_lesen on public.dossiers;
create policy dossiers_lesen on public.dossiers for select to authenticated
  using ((select public.app_state_lesbar('state:dossiers')));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('dossiers', 'referenz',
  'Plan KV etape 7 (Audit W2, 26.10.2026) : les dossiers du module smart, une ligne par dossier. La sortie d usine '
  'ne touche pas state:dossiers : la table garde ce que la cle garde.',
  'state:dossiers')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

create or replace function public.kvs_dossiers(p_alt text, p_neu text, p_version bigint, p_key text)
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
  for r in select * from public.kv_aenderungen(p_alt, p_neu, 'liste') loop
    if r.weg then
      delete from public.dossiers where id = r.eintrag_id and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    begin
      insert into public.dossiers as t (id, nr, woche, stand, version, daten, kv_version, updated_at)
      values (r.eintrag_id, r.daten ->> 'nr', r.daten ->> 'woche',
              case when jsonb_typeof(r.daten -> 'stand') = 'string' then r.daten ->> 'stand' end,
              case when jsonb_typeof(r.daten -> 'version') = 'number' then (r.daten ->> 'version')::numeric::int end,
              r.daten, p_version, now())
      on conflict (id) do update set
        nr = excluded.nr, woche = excluded.woche, stand = excluded.stand, version = excluded.version,
        daten = excluded.daten, kv_version = excluded.kv_version, updated_at = now()
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('dossiers', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_alt is null then
    delete from public.dossiers t
     where coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv_eintraege(p_neu, 'liste') n where n.eintrag_id = t.id);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_dossiers(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_dossiers_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kv as (
    select e.eintrag_id, e.daten
      from public.app_state a, public.kv_eintraege(a.value, 'liste') e
     where a.key = 'state:dossiers' and public.kv_lesbar(a.value, 'liste')
  ), t as (select id, daten from public.dossiers)
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:dossiers' and not public.kv_lesbar(a.value, 'liste')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.id = kv.eintrag_id)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.eintrag_id = t.id)),
    'abweichend', (select count(*) from kv join t on t.id = kv.eintrag_id where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'dossiers' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_dossiers_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('dossiers', 'state:dossiers', false, 'kvs_dossiers', 'kvs_dossiers_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

drop trigger if exists trg_95_kvs_dossiers on public.app_state;
create trigger trg_95_kvs_dossiers
  after insert or update on public.app_state
  for each row when (new.key = 'state:dossiers')
  execute function public.kv_spiegel_trg('dossiers');
drop trigger if exists trg_95_kvs_dossiers_weg on public.app_state;
create trigger trg_95_kvs_dossiers_weg
  after delete on public.app_state
  for each row when (old.key = 'state:dossiers')
  execute function public.kv_spiegel_trg('dossiers');

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'dossiers') then
    alter publication supabase_realtime add table public.dossiers;
  end if;
end $$;
