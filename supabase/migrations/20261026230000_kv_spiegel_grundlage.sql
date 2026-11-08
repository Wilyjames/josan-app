-- =============================================================================
-- KV → TABLES, LE SOCLE DU MIROIR (Audit Welle 2, plan KV, gabarit ①–⑥)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, pg_stat depuis le 22.10.2026) : les
-- lectures de app_state par clé = 53 % du temps de la base ; state:dokumente
-- (6,4 Mo, v4647), plan:praesenz:* (v9448), state:dispoprofiles (v7198) sont
-- réécrits EN ENTIER à chaque geste.
--
-- CE QUE CE FICHIER POSE (et rien d'autre) — le gabarit ③, « double écriture
-- derrière un interrupteur » :
--  ① kv_spiegel_quellen : quelle clé (ou quel préfixe) alimente quel domaine,
--     et par quelle fonction ; une ligne par étape du plan, posée par la
--     migration de l'étape.
--  ② kv_spiegel_an(domaine) : l'interrupteur, lu dans app_config
--     'kv_spiegel' = { "<domaine>": "an" }. ABSENT = ÉTEINT : aucune ligne
--     app_config n'est posée ici, le comportement d'aujourd'hui ne change pas.
--  ③ UNE SEULE PAIRE de déclencheurs sur app_state, trg_95_kv_spiegel (insert/
--     update) et trg_95_kv_spiegel_weg (delete), que kv_spiegel_ausloeser_bauen()
--     reconstruit depuis le registre ① à la fin de chaque étape. Leur clause
--     WHEN ne compare la clé qu'à des CONSTANTES (`key in (…)`, `left(key, n)
--     = '…'`) : une clé non miroitée ne paie ni appel de fonction ni événement
--     AFTER. Une clé miroitée appelle kv_spiegel_trg(), qui lit l'interrupteur
--     (app_config par sa clé primaire) et rend la main s'il est coupé.
--     Mesuré : scripts/w2-kv/trigger-messung.mjs, résultats dans KV-PLAN.md.
--     Le miroir ne fait JAMAIS échouer l'écriture du KV — toute erreur va dans
--     kv_spiegel_fehler (② du gabarit : on observe).
--  ④ kv_eintraege / kv_aenderungen : lire une valeur KV comme des entrées
--     (liste d'objets à `id`, ou objet indexé), et le diff ancien → nouveau.
--  ⑤ kv_spiegel_angleichen(domaine, anwenden) : le BACKFILL, idempotent ;
--     sans `anwenden` il ne fait que mesurer la parité. Révoqué de tous les
--     rôles d'API : seul le propriétaire (SQL de déploiement) l'appelle.
--     NON EXÉCUTÉ par cette migration.
--
-- ORDRE DE MISE EN ROUTE D'UN DOMAINE (docs/deploy-2026-10-26/supabase/KV-PLAN.md) :
--   1. app_config.kv_spiegel.<domaine> = 'an'   (le miroir suit chaque écriture)
--   2. select kv_spiegel_angleichen('<domaine>', true)   (rattrape l'existant)
--   3. select kv_spiegel_angleichen('<domaine>', false)  → 0 écart exigé
--   puis observation, puis seulement la bascule de lecture (read_from).
--
-- ROLLBACK :
--   update app_config set value = value - '<domaine>' where key = 'kv_spiegel';  (coupe le miroir)
--   -- ou tout retirer :
--   drop function if exists public.kv_spiegel_angleichen(text, boolean);
--   drop function if exists public.kv_spiegel_trg() cascade;   -- emporte la paire trg_95_kv_spiegel*
--   drop function if exists public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kv_aenderungen(text, text, text);
--   drop function if exists public.kv_eintraege(text, text);
--   drop function if exists public.kv_lesbar(text, text);
--   drop function if exists public.kv_spiegel_an(text);
--   drop function if exists public.kv_ts(text);
--   delete from public.tabellen_klassen where tabelle in ('kv_spiegel_quellen', 'kv_spiegel_fehler');
--   drop table if exists public.kv_spiegel_fehler;
--   drop table if exists public.kv_spiegel_quellen;
-- =============================================================================

-- ① --------------------------------------------------------------------------
create table if not exists public.kv_spiegel_quellen (
  domaene    text primary key check (domaene ~ '^[a-z][a-z0-9_]{0,39}$'),
  schluessel text not null,                  -- la clé exacte, ou le préfixe si praefix
  praefix    boolean not null default false,
  funktion   text not null check (funktion ~ '^kvs_[a-z0-9_]{1,50}$'),
  paritaet   text not null check (paritaet ~ '^kvs_[a-z0-9_]{1,50}$'),
  weitere_schluessel text[] not null default '{}',   -- d'autres clés exactes du même domaine
  angelegt_am timestamptz not null default now()
);
alter table public.kv_spiegel_quellen enable row level security;
revoke all on public.kv_spiegel_quellen from public, anon, authenticated;

create table if not exists public.kv_spiegel_fehler (
  id          bigserial primary key,
  am          timestamptz not null default now(),
  domaene     text not null,
  schluessel  text,
  kv_version  bigint,
  eintrag     text,                          -- empreinte de l'id (jamais la valeur)
  sqlstate    text,
  meldung     text
);
create index if not exists kv_spiegel_fehler_am_idx on public.kv_spiegel_fehler (domaene, am desc);
alter table public.kv_spiegel_fehler enable row level security;
revoke all on public.kv_spiegel_fehler from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values
  ('kv_spiegel_quellen', 'referenz',
   'Plan KV (Audit W2, 26.10.2026) : quelle cle du KV alimente quelle table, et par quelle fonction. Un reglage du schema, pose par les migrations : il survit a la sortie d usine.'),
  ('kv_spiegel_fehler', 'system',
   'Plan KV (Audit W2, 26.10.2026) : le temoin des miroirs KV vers tables qui ont echoue (domaine, cle, version, sqlstate ; jamais la valeur). Pur diagnostic, il se vide avec le magasin.')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

-- ② --------------------------------------------------------------------------
create or replace function public.kv_spiegel_an(p_domaene text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select (c.value ->> p_domaene) = 'an' from public.app_config c where c.key = 'kv_spiegel'), false)
$$;
revoke all on function public.kv_spiegel_an(text) from public, anon;
grant execute on function public.kv_spiegel_an(text) to authenticated, service_role;

-- Un horodatage du KV qui n'en est pas un devient NULL, jamais une erreur.
create or replace function public.kv_ts(p text)
returns timestamptz
language plpgsql
stable
set search_path = public, pg_temp
as $$
begin
  if p is null or p = '' then return null; end if;
  return p::timestamptz;
exception when others then
  return null;
end;
$$;

-- ④ --------------------------------------------------------------------------
-- 'liste' : un tableau d'objets portant `id` ; un id en double garde sa PREMIÈRE
-- occurrence (celle que les lecteurs du KV trouvent en premier).
-- 'objekt' : un objet indexé, la clé est l'id.
create or replace function public.kv_eintraege(p_text text, p_form text)
returns table (eintrag_id text, daten jsonb)
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  j jsonb;
begin
  if p_text is null then return; end if;
  j := p_text::jsonb;
  if p_form = 'liste' then
    if jsonb_typeof(j) <> 'array' then
      raise exception 'kv_eintraege : liste attendue, % lue', jsonb_typeof(j) using errcode = '22023';
    end if;
    return query
      select distinct on (x.i) x.i, x.e
        from (select e ->> 'id' as i, e, o
                from jsonb_array_elements(j) with ordinality as t(e, o)
               where jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> '') x
       order by x.i, x.o;
  elsif p_form = 'objekt' then
    if jsonb_typeof(j) <> 'object' then
      raise exception 'kv_eintraege : objet attendu, % lu', jsonb_typeof(j) using errcode = '22023';
    end if;
    return query select k, v from jsonb_each(j) as t(k, v);
  else
    raise exception 'kv_eintraege : forme inconnue %', p_form using errcode = '22023';
  end if;
end;
$$;

-- La valeur se lit-elle dans cette forme ? Sert aux parités : une clé
-- illisible se COMPTE (unlesbar), elle n'arrête pas la mesure.
create or replace function public.kv_lesbar(p_text text, p_form text)
returns boolean
language plpgsql
immutable
set search_path = public, pg_temp
as $$
begin
  if p_text is null then return false; end if;
  return case p_form when 'liste' then jsonb_typeof(p_text::jsonb) = 'array'
                     when 'objekt' then jsonb_typeof(p_text::jsonb) = 'object'
                     else false end;
exception when others then
  return false;
end;
$$;

-- Ce qui a changé entre deux valeurs : les entrées neuves ou changées (weg =
-- false, daten = la nouvelle) et les entrées disparues (weg = true).
create or replace function public.kv_aenderungen(p_alt text, p_neu text, p_form text)
returns table (eintrag_id text, daten jsonb, weg boolean)
language sql
immutable
set search_path = public, pg_temp
as $$
  with a as materialized (select * from public.kv_eintraege(p_alt, p_form)),
       n as materialized (select * from public.kv_eintraege(p_neu, p_form))
  select n.eintrag_id, n.daten, false
    from n left join a on a.eintrag_id = n.eintrag_id
   where a.daten is distinct from n.daten
  union all
  select a.eintrag_id, null::jsonb, true
    from a
   where not exists (select 1 from n where n.eintrag_id = a.eintrag_id)
$$;

-- ③ --------------------------------------------------------------------------
-- Le domaine se retrouve par la clé dans le registre ; la fonction du domaine
-- reçoit (alt, neu, version, clé) ; alt NULL veut dire « tout aligner sur
-- neu » (insertion de la clé, backfill). Une erreur ne remonte JAMAIS à
-- l'écriture du KV.
create or replace function public.kv_spiegel_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom  text;
  v_fn   text;
  v_alt  text;
  v_neu  text;
  v_ver  bigint;
  v_key  text;
begin
  if tg_op = 'DELETE' then
    v_key := old.key; v_alt := old.value; v_neu := null; v_ver := old.version;
  elsif tg_op = 'INSERT' then
    v_key := new.key; v_alt := null; v_neu := new.value; v_ver := new.version;
  else
    if new.value is not distinct from old.value then return null; end if;
    v_key := new.key; v_alt := old.value; v_neu := new.value; v_ver := new.version;
  end if;
  select q.domaene, q.funktion into v_dom, v_fn
    from public.kv_spiegel_quellen q
   where (not q.praefix and q.schluessel = v_key)
      or v_key = any (q.weitere_schluessel)
      or (q.praefix and left(v_key, length(q.schluessel)) = q.schluessel)
   order by q.praefix, q.domaene
   limit 1;
  if v_fn is null or not public.kv_spiegel_an(v_dom) then return null; end if;
  begin
    execute format('select public.%I($1, $2, $3, $4)', v_fn) using v_alt, v_neu, v_ver, v_key;
  exception when others then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values (v_dom, v_key, v_ver, sqlstate, left(sqlerrm, 500));
  end;
  return null;
end;
$$;
revoke all on function public.kv_spiegel_trg() from public, anon, authenticated;

-- La paire de déclencheurs, reconstruite depuis le registre : la clause WHEN
-- n'est faite QUE de constantes (aucun appel de fonction, aucune lecture de
-- table) — c'est elle que paie CHAQUE écriture du KV.
create or replace function public.kv_spiegel_ausloeser_bauen()
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_exakt text[];
  v_praef text[];
  v_teile text[];
  v_bed   text;
begin
  select coalesce(array_agg(distinct k order by k), '{}') into v_exakt
    from (select q.schluessel k from public.kv_spiegel_quellen q where not q.praefix
          union select unnest(q.weitere_schluessel) from public.kv_spiegel_quellen q) x;
  select coalesce(array_agg(distinct q.schluessel order by q.schluessel), '{}') into v_praef
    from public.kv_spiegel_quellen q where q.praefix;
  drop trigger if exists trg_95_kv_spiegel on public.app_state;
  drop trigger if exists trg_95_kv_spiegel_weg on public.app_state;
  if cardinality(v_exakt) + cardinality(v_praef) = 0 then return null; end if;
  v_teile := '{}';
  if cardinality(v_exakt) > 0 then
    v_teile := v_teile || format('%%1$s.key in (%s)',
      (select string_agg(quote_literal(k), ', ') from unnest(v_exakt) k));
  end if;
  v_teile := v_teile || coalesce((select array_agg(format('left(%%1$s.key, %s) = %s', length(p), quote_literal(p)))
                                    from unnest(v_praef) p), '{}');
  v_bed := array_to_string(v_teile, ' or ');
  execute format('create trigger trg_95_kv_spiegel after insert or update on public.app_state '
                 'for each row when (%s) execute function public.kv_spiegel_trg()', format(v_bed, 'new'));
  execute format('create trigger trg_95_kv_spiegel_weg after delete on public.app_state '
                 'for each row when (%s) execute function public.kv_spiegel_trg()', format(v_bed, 'old'));
  return format(v_bed, 'new');
end;
$$;
revoke all on function public.kv_spiegel_ausloeser_bauen() from public, anon, authenticated, service_role;

-- ⑤ --------------------------------------------------------------------------
create or replace function public.kv_spiegel_angleichen(p_domaene text, p_anwenden boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  q      public.kv_spiegel_quellen;
  z      record;
  v_n    int := 0;
  v_unl  int := 0;
  v_par  jsonb;
begin
  select * into q from public.kv_spiegel_quellen where domaene = p_domaene;
  if not found then
    raise exception 'kv_spiegel_angleichen : domaine inconnu %', p_domaene using errcode = '22023';
  end if;
  if p_anwenden then
    for z in
      select a.key, a.value, a.version from public.app_state a
       where (not q.praefix and a.key = q.schluessel)
          or (q.praefix and left(a.key, length(q.schluessel)) = q.schluessel)
    loop
      begin
        execute format('select public.%I($1, $2, $3, $4)', q.funktion) using null::text, z.value, z.version, z.key;
        v_n := v_n + 1;
      exception when others then
        v_unl := v_unl + 1;
        insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
        values (p_domaene, z.key, z.version, sqlstate, left(sqlerrm, 500));
      end;
    end loop;
  end if;
  execute format('select public.%I()', q.paritaet) into v_par;
  return jsonb_build_object('domaene', p_domaene, 'angewendet', p_anwenden, 'schluessel_gelesen', v_n,
                            'schluessel_unlesbar', v_unl,
                            'paritaet', v_par);
end;
$$;
revoke all on function public.kv_spiegel_angleichen(text, boolean) from public, anon, authenticated, service_role;
