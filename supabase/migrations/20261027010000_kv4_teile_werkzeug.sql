-- =============================================================================
-- PLAN KV, LOT 4 — L'OUTIL COMMUN DES MIROIRS « UNE LIGNE PAR ENTITÉ »
-- =============================================================================
-- Le socle (20261026230000_kv_spiegel_grundlage) sait lire UNE forme par clé :
-- une liste d'objets à `id` ou un objet indexé, à la racine de la valeur. Les
-- clés du lot 4 (chat, LN, Akten, Qualis, WA, Notation, Koordination…)
-- portent souvent PLUSIEURS collections sous des chemins (`{ eintraege: [] }`,
-- `{ todos: [], ziele: [] }`, `{ messages: [] }`), ou une valeur unique par
-- clé (`geo:<empreinte>`). Ce fichier pose, une fois, ce que chaque domaine
-- du lot 4 réutilise au lieu de le recopier :
--
--  ① kv4_teile(texte, spec) : les entités d'une valeur KV selon une
--     SPÉCIFICATION, tableau de parties { teil, pfad, form, id } :
--       form 'liste'  : tableau d'objets ; l'identité est le champ `id`, ou
--                       celui que nomme la partie (`"id": "nummer"`), ou
--                       plusieurs champs joints par « | »
--                       (`"id": ["abIso", "baremId"]`) ; un id en double
--                       garde sa PREMIÈRE occurrence (comme kv_eintraege) ;
--                       un élément sans identité n'est PAS inventé, il se
--                       compte (kv4_ohne_id) ;
--       form 'objekt' : objet indexé, la clé est l'identité ;
--       form 'objekt2': objet d'objets (« <mois> » → « <homme> » → valeur) ;
--                       l'identité est « <clé1>|<clé2> » ; une valeur de
--                       premier niveau qui n'est pas un objet se compte
--                       (kv4_ohne_id) ;
--       form 'objektliste' : objet de listes de valeurs simples (« <semaine>_<nom> »
--                       → [horodatages]) ; l'identité est « <clé>|<valeur> » ;
--                       une valeur en double compte une fois ; ce qui n'est
--                       ni une liste ni une valeur simple se compte (kv4_ohne_id) ;
--       form 'wert'   : la valeur entière est UNE entité (identité '') ;
--     un chemin absent ou JSON null = aucune entité (la clé pas encore
--     remplie, ou vidée par la sortie d'usine) ; un chemin présent dans une
--     autre forme = erreur (22023), que le miroir range dans
--     kv_spiegel_fehler sans jamais bloquer l'écriture du KV.
--  ② kv4_spiegeln(domaine, table, spec, alt, neu, version, clé) : le diff
--     alt → neu appliqué à une table de forme commune
--       (quelle = la clé KV, teil, eintrag_id, daten, kv_version, updated_at),
--     entité par entité ; une copie plus vieille n'écrase jamais une plus
--     récente (kv_version) ; une entité refusée est notée et n'arrête pas
--     les autres ; alt NULL (insertion, backfill) = aligner toute la clé.
--  ③ kv4_paritaet(domaine, table, spec, clé, préfixe) : KV ↔ table, comptes
--     seulement (jamais une valeur) ; la table n'est lue que pour les
--     lignes de CETTE clé (ou de ce préfixe) : plusieurs domaines peuvent
--     partager une table (state:msgs et chat:konv:* → chat_kv_nachrichten).
-- Les noms de tables passent par format('%I') et ne viennent que des
-- fonctions kvs_* des migrations ; aucune de ces fonctions n'est ouverte aux
-- rôles d'API.
--
-- ROLLBACK (après les domaines du lot 4) :
--   drop function if exists public.kv4_paritaet(text, text, jsonb, text, boolean);
--   drop function if exists public.kv4_spiegeln(text, text, jsonb, text, text, bigint, text);
--   drop function if exists public.kv4_ohne_id(text, jsonb);
--   drop function if exists public.kv4_lesbar(text, jsonb);
--   drop function if exists public.kv4_teile(text, jsonb);
-- =============================================================================

-- L'identité d'un élément de liste : un champ (`"id": "nummer"`), ou plusieurs
-- joints par « | » (`"id": ["abIso", "baremId"]`) ; NULL si l'un manque.
create or replace function public.kv4_id(p_e jsonb, p_idspec jsonb)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when jsonb_typeof(p_e) <> 'object' then null
    when p_idspec is null or jsonb_typeof(p_idspec) = 'null' then nullif(p_e ->> 'id', '')
    when jsonb_typeof(p_idspec) = 'string' then nullif(p_e ->> (p_idspec #>> '{}'), '')
    when jsonb_typeof(p_idspec) = 'array' then
      case when bool_and(coalesce(p_e ->> f, '') <> '') then string_agg(p_e ->> f, '|' order by o) end
  end
  from (select f, o from jsonb_array_elements_text(case when jsonb_typeof(p_idspec) = 'array' then p_idspec else '[""]'::jsonb end)
                 with ordinality as x(f, o)) z
$$;
revoke all on function public.kv4_id(jsonb, jsonb) from public, anon, authenticated;

create or replace function public.kv4_teile(p_text text, p_spec jsonb)
returns table (teil text, eintrag_id text, daten jsonb)
language plpgsql
immutable
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  j    jsonb;
  s    jsonb;
  w    jsonb;
  pf   text[];
begin
  if p_text is null then return; end if;
  j := p_text::jsonb;
  if jsonb_typeof(j) = 'null' then return; end if;
  for s in select x from jsonb_array_elements(p_spec) x loop
    pf := array(select jsonb_array_elements_text(coalesce(s -> 'pfad', '[]'::jsonb)));
    if cardinality(pf) = 0 then
      w := j;
    elsif jsonb_typeof(j) = 'object' then
      w := j #> pf;
    else
      raise exception 'kv4_teile : objet attendu à la racine, % lu', jsonb_typeof(j) using errcode = '22023';
    end if;
    if w is null or jsonb_typeof(w) = 'null' then continue; end if;
    if s ->> 'form' = 'wert' then
      return query select s ->> 'teil', ''::text, w;
    elsif s ->> 'form' = 'liste' then
      if jsonb_typeof(w) <> 'array' then
        raise exception 'kv4_teile : liste attendue sous %, % lu', s ->> 'teil', jsonb_typeof(w) using errcode = '22023';
      end if;
      return query
        select distinct on (x.i) s ->> 'teil', x.i, x.e
          from (select public.kv4_id(e, s -> 'id') as i, e, o
                  from jsonb_array_elements(w) with ordinality as t(e, o)) x
         where x.i is not null
         order by x.i, x.o;
    elsif s ->> 'form' = 'objekt' then
      if jsonb_typeof(w) <> 'object' then
        raise exception 'kv4_teile : objet attendu sous %, % lu', s ->> 'teil', jsonb_typeof(w) using errcode = '22023';
      end if;
      return query select s ->> 'teil', k, v from jsonb_each(w) as t(k, v);
    elsif s ->> 'form' = 'objekt2' then
      if jsonb_typeof(w) <> 'object' then
        raise exception 'kv4_teile : objet attendu sous %, % lu', s ->> 'teil', jsonb_typeof(w) using errcode = '22023';
      end if;
      return query
        select s ->> 'teil', a.k || '|' || b.k, b.v
          from jsonb_each(w) as a(k, v),
               jsonb_each(case when jsonb_typeof(a.v) = 'object' then a.v else '{}'::jsonb end) as b(k, v);
    elsif s ->> 'form' = 'objektliste' then
      if jsonb_typeof(w) <> 'object' then
        raise exception 'kv4_teile : objet attendu sous %, % lu', s ->> 'teil', jsonb_typeof(w) using errcode = '22023';
      end if;
      return query
        select distinct on (a.k, b.v #>> '{}') s ->> 'teil', a.k || '|' || (b.v #>> '{}'), b.v
          from jsonb_each(w) as a(k, v),
               jsonb_array_elements(case when jsonb_typeof(a.v) = 'array' then a.v else '[]'::jsonb end)
                 with ordinality as b(v, o)
         where jsonb_typeof(b.v) in ('string', 'number', 'boolean')
         order by a.k, b.v #>> '{}', b.o;
    else
      raise exception 'kv4_teile : forme inconnue %', s ->> 'form' using errcode = '22023';
    end if;
  end loop;
end;
$$;
revoke all on function public.kv4_teile(text, jsonb) from public, anon, authenticated;

create or replace function public.kv4_lesbar(p_text text, p_spec jsonb)
returns boolean
language plpgsql
immutable
set search_path = public, pg_temp
as $$
begin
  if p_text is null then return false; end if;
  perform count(*) from public.kv4_teile(p_text, p_spec);
  return true;
exception when others then
  return false;
end;
$$;
revoke all on function public.kv4_lesbar(text, jsonb) from public, anon, authenticated;

-- Les éléments de liste qu'aucune identité ne porte : ils restent au KV, la
-- parité les compte au lieu de les taire.
create or replace function public.kv4_ohne_id(p_text text, p_spec jsonb)
returns integer
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  j  jsonb;
  s  jsonb;
  w  jsonb;
  n  int := 0;
begin
  if not public.kv4_lesbar(p_text, p_spec) then return 0; end if;
  j := p_text::jsonb;
  if jsonb_typeof(j) = 'null' then return 0; end if;
  for s in select x from jsonb_array_elements(p_spec) x where x ->> 'form' in ('liste', 'objekt2', 'objektliste') loop
    w := case when jsonb_array_length(coalesce(s -> 'pfad', '[]'::jsonb)) = 0 then j
              else j #> array(select jsonb_array_elements_text(s -> 'pfad')) end;
    if s ->> 'form' = 'objektliste' then
      if w is null or jsonb_typeof(w) <> 'object' then continue; end if;
      n := n + (select count(*) from jsonb_each(w) e where jsonb_typeof(e.value) <> 'array')
             + (select count(*) from jsonb_each(w) e,
                     jsonb_array_elements(case when jsonb_typeof(e.value) = 'array' then e.value else '[]'::jsonb end) x
                 where jsonb_typeof(x) not in ('string', 'number', 'boolean'));
      continue;
    end if;
    if s ->> 'form' = 'objekt2' then
      if w is null or jsonb_typeof(w) <> 'object' then continue; end if;
      n := n + (select count(*) from jsonb_each(w) e where jsonb_typeof(e.value) <> 'object');
      continue;
    end if;
    if w is null or jsonb_typeof(w) <> 'array' then continue; end if;
    n := n + (select count(*) from jsonb_array_elements(w) e where public.kv4_id(e, s -> 'id') is null);
  end loop;
  return n;
end;
$$;
revoke all on function public.kv4_ohne_id(text, jsonb) from public, anon, authenticated;

create or replace function public.kv4_spiegeln(p_domaene text, p_tabelle text, p_spec jsonb,
                                               p_alt text, p_neu text, p_version bigint, p_key text)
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
  v_n      int;
begin
  if p_neu is null then
    -- la clé a disparu du KV : ses lignes partent (jamais une plus récente)
    execute format('delete from public.%I where quelle = $1 and coalesce(kv_version, 0) <= coalesce($2, 0)', p_tabelle)
      using p_key, p_version;
    get diagnostics v_weg = row_count;
    return jsonb_build_object('geschrieben', 0, 'entfernt', v_weg, 'fehler', 0);
  end if;
  for r in
    with a as materialized (select * from public.kv4_teile(p_alt, p_spec)),
         n as materialized (select * from public.kv4_teile(p_neu, p_spec))
    select n.teil, n.eintrag_id, n.daten, false as weg
      from n left join a on a.teil = n.teil and a.eintrag_id = n.eintrag_id
     where a.daten is distinct from n.daten
    union all
    select a.teil, a.eintrag_id, null::jsonb, true
      from a
     where not exists (select 1 from n where n.teil = a.teil and n.eintrag_id = a.eintrag_id)
  loop
    begin
      if r.weg then
        execute format('delete from public.%I where quelle = $1 and teil = $2 and eintrag_id = $3 '
                       'and coalesce(kv_version, 0) <= coalesce($4, 0)', p_tabelle)
          using p_key, r.teil, r.eintrag_id, p_version;
        v_weg := v_weg + 1;
      else
        execute format('insert into public.%I as t (quelle, teil, eintrag_id, daten, kv_version, updated_at) '
                       'values ($1, $2, $3, $4, $5, now()) '
                       'on conflict (quelle, teil, eintrag_id) do update set '
                       '  daten = excluded.daten, kv_version = excluded.kv_version, updated_at = now() '
                       'where coalesce(t.kv_version, 0) <= coalesce(excluded.kv_version, 0) '
                       '  and t.daten is distinct from excluded.daten', p_tabelle)
          using p_key, r.teil, r.eintrag_id, r.daten, p_version;
        v_schr := v_schr + 1;
      end if;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values (p_domaene, p_key, p_version, left(md5(r.teil || '|' || r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if p_alt is null then
    -- aligner toute la clé : ce que la table garde et que le KV n'a plus
    execute format('delete from public.%I t where t.quelle = $1 and coalesce(t.kv_version, 0) <= coalesce($2, 0) '
                   'and not exists (select 1 from public.kv4_teile($3, $4) n '
                   '                 where n.teil = t.teil and n.eintrag_id = t.eintrag_id)', p_tabelle)
      using p_key, p_version, p_neu, p_spec;
    get diagnostics v_n = row_count;
    v_weg := v_weg + v_n;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kv4_spiegeln(text, text, jsonb, text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kv4_paritaet(p_domaene text, p_tabelle text, p_spec jsonb,
                                               p_schluessel text, p_praefix boolean)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v jsonb;
begin
  execute format($f$
    with q as (
      select a.key, a.value from public.app_state a
       where (not $1 and a.key = $2) or ($1 and left(a.key, length($2)) = $2)
    ), kv as (
      select q.key as quelle, e.teil, e.eintrag_id, e.daten
        from q, public.kv4_teile(q.value, $3) e
       where public.kv4_lesbar(q.value, $3)
    ), t as (
      select quelle, teil, eintrag_id, daten from public.%I
       where (not $1 and quelle = $2) or ($1 and left(quelle, length($2)) = $2)
    )
    select jsonb_build_object(
      'schluessel', (select count(*) from q),
      'unlesbar', (select count(*) from q where not public.kv4_lesbar(q.value, $3)),
      'ohne_id', (select coalesce(sum(public.kv4_ohne_id(q.value, $3)), 0) from q),
      'kv', (select count(*) from kv),
      'tabelle', (select count(*) from t),
      'fehlt', (select count(*) from kv where not exists (select 1 from t
                 where t.quelle = kv.quelle and t.teil = kv.teil and t.eintrag_id = kv.eintrag_id)),
      'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv
                 where kv.quelle = t.quelle and kv.teil = t.teil and kv.eintrag_id = t.eintrag_id)),
      'abweichend', (select count(*) from kv join t on t.quelle = kv.quelle and t.teil = kv.teil
                      and t.eintrag_id = kv.eintrag_id where t.daten is distinct from kv.daten),
      'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                      where f.domaene = $4 and f.am > now() - interval '24 hours'))
  $f$, p_tabelle) into v using p_praefix, p_schluessel, p_spec, p_domaene;
  return v;
end;
$$;
revoke all on function public.kv4_paritaet(text, text, jsonb, text, boolean) from public, anon, authenticated;
