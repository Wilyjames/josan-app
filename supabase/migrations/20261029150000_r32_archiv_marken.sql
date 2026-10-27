-- =============================================================================
-- R3.2 (27.10.2026) — LA RECHERCHE DANS L'ARCHIVE DU VERLAUF SANS REGEX
-- =============================================================================
-- BEFUND (Staging, pg_stat_statements, relevé du Deploy-Agent) :
--   select key, value from app_state
--    where key like 'state:eventlog_archiv%' and value ~ '<jeton>|<jeton>…'
--   109 appels, moyenne 808 ms. Herkunft : src/supabase.js getPraefixMit
--   (W2 P16), appelé par verlauf.js richtigstellungsArchivGezielt — la marque
--   de rectification du Wochenplan, deux lectures à chaque ouverture.
--   Sous RLS, le LIKE n'est pas leakproof (cf. D01) : app_state_lesbar sur
--   toute la table, puis la regex DÉTOASTE et parcourt chaque tranche de
--   l'archive (Prod au 21.10 : 216 lignes, 13 Mo).
--
-- CE QUI CHANGE (aucun droit, aucun résultat ne change) :
--   ① eventlog_archiv_marken (quelle, marke) : pour chaque clé de la famille
--     de l'archive, les `aktion` et `id` de ses entrées — ce sur quoi
--     l'unique appelant trie. Une ligne marke = '' dit « clé indexée » ;
--     marke = '*' dit « valeur illisible » (toujours candidate). Tenue par
--     un déclencheur sur app_state, limité aux clés « …eventlog_archiv… » ;
--   ② app_state_praefix_marken : la même famille (bornes leakproof de D01),
--     ne rend que les clés marquées par un jeton, plus toute clé non indexée
--     ou illisible — un SUR-ENSEMBLE, comme le contrat de getPraefixMit.
--     SECURITY INVOKER : la RLS de app_state s'applique ; les candidates
--     (archiv_marken_kandidaten) ne sont que des clés que l'appelant lit.
--   Le client (fin de src/supabase.js) l'appelle et retombe sur la regex si
--   elle manque (PGRST202).
--
-- ROLLBACK :
--   drop trigger if exists trg_97_archiv_marken on public.app_state;
--   drop trigger if exists trg_97_archiv_marken_weg on public.app_state;
--   drop function if exists public.app_state_praefix_marken(text, text[], text, integer);
--   drop function if exists public.archiv_marken_kandidaten(text, text[], text);
--   drop function if exists public.archiv_marken_trg();
--   drop function if exists public.archiv_marken_aus(text);
--   delete from public.tabellen_klassen where tabelle = 'eventlog_archiv_marken';
--   drop table if exists public.eventlog_archiv_marken;
--   (le client retombe seul sur la regex)
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.eventlog_archiv_marken (
  quelle  text not null,   -- la clé KV (state:eventlog_archiv, …_tag_<jour>[__<heure>])
  marke   text not null,   -- une aktion ou un id d'entrée ; '' = indexée ; '*' = illisible
  primary key (quelle, marke)
);
create index if not exists eventlog_archiv_marken_marke_idx on public.eventlog_archiv_marken (marke, quelle);
alter table public.eventlog_archiv_marken enable row level security;
revoke all on public.eventlog_archiv_marken from public, anon, authenticated;
grant select on public.eventlog_archiv_marken to authenticated;
drop policy if exists eventlog_archiv_marken_lesen on public.eventlog_archiv_marken;
-- Lecture : la règle de la clé d'origine. Écriture : le déclencheur seul.
create policy eventlog_archiv_marken_lesen on public.eventlog_archiv_marken for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('eventlog_archiv_marken', 'betrieb',
   'R3.2 (27.10.2026) : index des tranches de l archive du Verlauf (aktion et id de leurs entrees). '
   'Suit les cles state:eventlog_archiv* par declencheur (videes par la sortie d usine : la table aussi).',
   'state:eventlog_archiv')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- Les marques d'une valeur : '' toujours ; aktion et id de chaque entrée d'un
-- tableau ; '*' si la valeur n'est pas un tableau JSON lisible.
create or replace function public.archiv_marken_aus(p_value text)
returns text[]
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v jsonb;
  r text[];
begin
  if p_value is null then return array['']; end if;
  begin
    v := p_value::jsonb;
  exception when others then
    return array['', '*'];
  end;
  if jsonb_typeof(v) <> 'array' then return array['', '*']; end if;
  select array_agg(distinct m) into r from (
    select '' as m
    union all select e ->> 'aktion' from jsonb_array_elements(v) e where jsonb_typeof(e) = 'object' and e ? 'aktion'
    union all select e ->> 'id'     from jsonb_array_elements(v) e where jsonb_typeof(e) = 'object' and e ? 'id'
  ) x where m is not null;
  return r;
end;
$$;
revoke all on function public.archiv_marken_aus(text) from public, anon, authenticated;

create or replace function public.archiv_marken_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if tg_op = 'DELETE' then
    delete from public.eventlog_archiv_marken where quelle = old.key;
    return null;
  end if;
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then
    return null;
  end if;
  delete from public.eventlog_archiv_marken where quelle = new.key;
  begin
    insert into public.eventlog_archiv_marken (quelle, marke)
    select new.key, m from unnest(public.archiv_marken_aus(new.value)) m
    on conflict do nothing;
  exception when others then
    -- jamais d'écriture du KV refusée pour l'index : la clé reste candidate
    insert into public.eventlog_archiv_marken (quelle, marke) values (new.key, ''), (new.key, '*')
    on conflict do nothing;
  end;
  return null;
end;
$$;
revoke all on function public.archiv_marken_trg() from public, anon, authenticated;

drop trigger if exists trg_97_archiv_marken on public.app_state;
create trigger trg_97_archiv_marken
  after insert or update of value on public.app_state
  for each row when (new.key like '%eventlog_archiv%')
  execute function public.archiv_marken_trg();
drop trigger if exists trg_97_archiv_marken_weg on public.app_state;
create trigger trg_97_archiv_marken_weg
  after delete on public.app_state
  for each row when (old.key like '%eventlog_archiv%')
  execute function public.archiv_marken_trg();

-- reprise : les clés déjà là (rejouable)
delete from public.eventlog_archiv_marken m
 where not exists (select 1 from public.app_state a where a.key = m.quelle);
insert into public.eventlog_archiv_marken (quelle, marke)
select a.key, m from public.app_state a, unnest(public.archiv_marken_aus(a.value)) m
 where a.key like '%eventlog_archiv%'
   and not exists (select 1 from public.eventlog_archiv_marken x where x.quelle = a.key)
on conflict do nothing;

-- ② ---------------------------------------------------------------------------
-- Les clés candidates de la famille : marquées par un jeton, illisibles ('*'),
-- ou pas encore indexées (aucune marque '') — et que l'appelant LIT
-- (app_state_lesbar, une fois par clé). SECURITY DEFINER pour ne pas payer la
-- RLS des marques ligne à ligne ; rien ne sort qu'une clé lisible.
create or replace function public.archiv_marken_kandidaten(p_praefix text, p_jetons text[], p_nach text default null)
returns setof text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  -- materialized : app_state_lesbar (≈ 0,3 ms) ne s'évalue que sur les candidates, jamais sur la famille
  with c as materialized (
    select m.quelle as k
      from public.eventlog_archiv_marken m
     where (m.marke = any (coalesce(p_jetons, '{}'::text[])) or m.marke = '*')
       and m.quelle ~>=~ p_praefix and m.quelle ~<~ (p_praefix || chr(1114111))
    union
    select a.key
      from public.app_state a
     where a.key ~>=~ p_praefix and a.key ~<~ (p_praefix || chr(1114111))
       and not exists (select 1 from public.eventlog_archiv_marken m where m.quelle = a.key and m.marke = '')
  )
  select k from c
   where p_praefix is not null and p_praefix <> ''
     and (p_nach is null or k ~>~ p_nach)
     and public.app_state_lesbar(k)
$$;
revoke all on function public.archiv_marken_kandidaten(text, text[], text) from public, anon;
grant execute on function public.archiv_marken_kandidaten(text, text[], text) to authenticated, service_role;

create or replace function public.app_state_praefix_marken(p_praefix text, p_jetons text[], p_nach text default null,
                                                           p_limit integer default 20000)
returns table (key text, value text)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select a.key, a.value
    from public.app_state a
   where a.key = any (array(select public.archiv_marken_kandidaten(p_praefix, p_jetons, p_nach)))
     and a.key ~>=~ p_praefix
     and a.key ~<~ (p_praefix || chr(1114111))
   order by a.key
   limit greatest(coalesce(p_limit, 20000), 0)
$$;
revoke all on function public.app_state_praefix_marken(text, text[], text, integer) from public, anon;
grant execute on function public.app_state_praefix_marken(text, text[], text, integer) to authenticated, service_role;

comment on function public.app_state_praefix_marken(text, text[], text, integer) is
  'R3.2 : lecture par préfixe des seules tranches de l''archive qui portent un jeton (aktion/id), sur-ensemble ; remplace la regex de getPraefixMit.';
