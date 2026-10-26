-- =============================================================================
-- PLAN KV, ÉTAPE 4 — plan:praesenz:<tag> → plan_praesenz (une ligne par page ouverte)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 26.10.2026) : 11 clés plan:praesenz:*,
-- 9 448 versions depuis le 22.10 — le battement de 30 s de chaque planificateur
-- (data/repositories/planung.js, PRAESENZ_TTL_MS = 90 s) réécrit l'objet de la
-- semaine ENTIER, donc se dispute la ligne avec le collègue qui bat en même
-- temps. La valeur est presque toujours vide : c'est une présence vive, pas
-- une donnée.
--
-- LA TABLE : une ligne par (semaine, page). `sitzung` est l'identité d'une
-- PAGE (« sz-… », aucune donnée de personne n'y entre) ; `name` et `kasten`
-- sont ceux que la page annonce, `bis` la fin de validité (le KV la porte en
-- millisecondes). Classe `system` : une présence ne survit à rien.
-- Lecture : la même règle que la clé du KV (app_state_lesbar). Écriture : le
-- miroir seul (aucune policy d'écriture), tant que l'application écrit le KV.
--
-- ROLLBACK :
--   drop trigger if exists trg_95_kvs_praesenz on public.app_state;
--   drop trigger if exists trg_95_kvs_praesenz_weg on public.app_state;
--   delete from public.kv_spiegel_quellen where domaene = 'praesenz';
--   drop function if exists public.kvs_praesenz_paritaet();
--   drop function if exists public.kvs_praesenz(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'plan_praesenz';
--   drop table if exists public.plan_praesenz;
-- =============================================================================

create table if not exists public.plan_praesenz (
  tag         text not null,
  sitzung     text not null,
  name        text,
  kasten      text,
  seit        timestamptz,
  bis         timestamptz,
  daten       jsonb not null,
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (tag, sitzung)
);
create index if not exists plan_praesenz_bis_idx on public.plan_praesenz (tag, bis);
alter table public.plan_praesenz enable row level security;
revoke all on public.plan_praesenz from public, anon, authenticated;
grant select on public.plan_praesenz to authenticated;
drop policy if exists plan_praesenz_lesen on public.plan_praesenz;
create policy plan_praesenz_lesen on public.plan_praesenz for select to authenticated
  using ((select public.app_state_lesbar('plan:praesenz:')));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('plan_praesenz', 'system',
  'Plan KV etape 4 (Audit W2, 26.10.2026) : qui planifie quelle semaine EN CE MOMENT, une ligne par page ouverte. '
  'Une presence vive de 90 s, pas une donnee : elle ne se sauvegarde pas et ne survit a rien.',
  'plan:praesenz:')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

create or replace function public.kvs_praesenz(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_tag    text := substr(p_key, length('plan:praesenz:') + 1);
  r        record;
  v_bis    numeric;
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
begin
  if p_neu is null then
    -- la clé disparaît : la semaine n'a plus personne
    delete from public.plan_praesenz where tag = v_tag and coalesce(kv_version, 0) <= coalesce(p_version, 0);
    get diagnostics v_weg = row_count;
    return jsonb_build_object('geschrieben', 0, 'entfernt', v_weg, 'fehler', 0);
  end if;
  for r in select * from public.kv_aenderungen(p_alt, p_neu, 'objekt') loop
    if r.weg then
      delete from public.plan_praesenz
       where tag = v_tag and sitzung = r.eintrag_id and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    begin
      if jsonb_typeof(r.daten) <> 'object' then
        raise exception 'entrée de présence qui n''est pas un objet' using errcode = '22023';
      end if;
      v_bis := case when jsonb_typeof(r.daten -> 'bis') = 'number' then (r.daten ->> 'bis')::numeric end;
      insert into public.plan_praesenz as t (tag, sitzung, name, kasten, seit, bis, daten, kv_version, updated_at)
      values (v_tag, r.eintrag_id, r.daten ->> 'name', r.daten ->> 'kasten', public.kv_ts(r.daten ->> 'seit'),
              case when v_bis is not null then to_timestamp(v_bis / 1000.0) end, r.daten, p_version, now())
      on conflict (tag, sitzung) do update set
        name = excluded.name, kasten = excluded.kasten, seit = excluded.seit, bis = excluded.bis,
        daten = excluded.daten, kv_version = excluded.kv_version, updated_at = now()
      where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0)
        and t.daten is distinct from excluded.daten;
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('praesenz', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_alt is null then
    delete from public.plan_praesenz t
     where t.tag = v_tag and coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv_eintraege(p_neu, 'objekt') n where n.eintrag_id = t.sitzung);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_praesenz(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_praesenz_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kv as (
    select substr(a.key, length('plan:praesenz:') + 1) tag, e.eintrag_id, e.daten
      from public.app_state a, public.kv_eintraege(a.value, 'objekt') e
     where left(a.key, length('plan:praesenz:')) = 'plan:praesenz:' and public.kv_lesbar(a.value, 'objekt')
  ), t as (select tag, sitzung, daten from public.plan_praesenz)
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a
                  where left(a.key, length('plan:praesenz:')) = 'plan:praesenz:' and not public.kv_lesbar(a.value, 'objekt')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.tag = kv.tag and t.sitzung = kv.eintrag_id)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.tag = t.tag and kv.eintrag_id = t.sitzung)),
    'abweichend', (select count(*) from kv join t on t.tag = kv.tag and t.sitzung = kv.eintrag_id where t.daten is distinct from kv.daten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'praesenz' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_praesenz_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('praesenz', 'plan:praesenz:', true, 'kvs_praesenz', 'kvs_praesenz_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

drop trigger if exists trg_95_kvs_praesenz on public.app_state;
create trigger trg_95_kvs_praesenz
  after insert or update on public.app_state
  for each row when (left(new.key, 14) = 'plan:praesenz:')
  execute function public.kv_spiegel_trg('praesenz');
drop trigger if exists trg_95_kvs_praesenz_weg on public.app_state;
create trigger trg_95_kvs_praesenz_weg
  after delete on public.app_state
  for each row when (left(old.key, 14) = 'plan:praesenz:')
  execute function public.kv_spiegel_trg('praesenz');

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'plan_praesenz') then
    alter publication supabase_realtime add table public.plan_praesenz;
  end if;
end $$;
