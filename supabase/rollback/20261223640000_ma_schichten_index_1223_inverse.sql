-- RETOUR de 20261223640000 : les trois fonctions d'avant, puis les deux colonnes de l'index.
set local lock_timeout = '5s';
CREATE OR REPLACE FUNCTION public.app_state_ma_schichten_sicht(p_praefix text, p_tags text[], p_id text, p_name text)
 RETURNS TABLE(tag text, montag date, bi integer, d integer, pi integer, name text, maid text, funktion text, zweit text, nk text, eigen boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
#variable_conflict use_column
declare
  -- = die Zeilen von app_state_ma_wochen_zellen(p_praefix, p_tags, p_id, p_name) (dieselbe
  -- Vielfachheit), deren Schicht (tag, bi, d) eine EIGENE Zelle trägt — genau die, die die
  -- Projektoren lesen (eigene Zellen ; Kollegen derselben Schicht) —, + nk = namensschluessel(name),
  -- je verschiedenem Namen einmal gerechnet.
  -- Nur die Blöcke werden zerlegt, die eine eigene Zelle tragen KÖNNEN : eine eigene Zelle nennt
  -- die id (maid = btrim(…) = p_id) oder einen Namen mit nk = p_name — dann steht die id bzw.
  -- jedes Wort von p_name im Text der Personen des Blocks (klein geschrieben). Das gilt sicher nur
  -- für eine id ohne JSON-Escape und einen Namen aus druckbarem ASCII ohne " und \ ; sonst
  -- werden alle Blöcke zerlegt (wie vorher). Die anderen Blöcke bleiben als '{}' an ihrer
  -- Stelle (bi bleibt der Index).
  v_id_ok   boolean := p_id is not null and p_id !~ '["\\[:cntrl:]]';
  v_name_ok boolean := p_name is not null and p_name ~ '^[ -~]+$' and p_name !~ '["\\]';
  v_alle    boolean := (p_id is not null and not v_id_ok) or (p_name is not null and not v_name_ok);
  v_worte   text[] := case when v_name_ok then array(select w from unnest(string_to_array(p_name, ' ')) w where w <> '') end;
begin
  return query
  with roh as materialized (
         select t, public.app_state_ma_json(s.value) as j
           from unnest(coalesce(p_tags, '{}'::text[])) t
           join public.app_state s on s.key = coalesce(p_praefix, '') || 'plan:week:' || t),
       w as materialized (
         select roh.t,
                (case when (roh.j ->> 'monday') ~ '^\d{4}-\d{2}-\d{2}T'
                      then ((roh.j ->> 'monday')::timestamptz at time zone 'Europe/Berlin')::date end) as montag,
                case when v_alle or jsonb_typeof(roh.j -> 'blocks') is distinct from 'array' then roh.j
                     else jsonb_build_object('blocks', (
                       select coalesce(jsonb_agg(case
                                when jsonb_typeof(b.blk -> 'p') = 'array'
                                     and ((v_id_ok and strpos((b.blk -> 'p')::text, p_id) > 0)
                                          or (v_name_ok and cardinality(v_worte) > 0
                                              and not exists (select 1 from unnest(v_worte) x(wort)
                                                               where strpos(lower((b.blk -> 'p')::text), x.wort) = 0)))
                                then jsonb_build_object('p', b.blk -> 'p') else '{}'::jsonb end order by b.nr), '[]'::jsonb)
                         from jsonb_array_elements(roh.j -> 'blocks') with ordinality b(blk, nr))) end as j
           from roh),
       z as materialized (
         select w.t, w.montag, c.bi, c.d, c.pi, c.name, c.maid, c.funktion, c.zweit
           from w cross join lateral public.app_state_ma_woche_zellen(w.j) c),
       n as materialized (
         select x.name, public.app_state_ma_namensschluessel(x.name) as nk from (select distinct z.name from z) x),
       ze as materialized (
         select z.t, z.montag, z.bi, z.d, z.pi, z.name, z.maid, z.funktion, z.zweit, n.nk,
                case when z.maid is not null then p_id is not null and z.maid = p_id else (p_id is not null and z.maid = p_id) or (p_name is not null and n.nk = p_name) end as eigen  /* DROITS-FUITES B1 tour 2 ① */
           from z left join n on n.name = z.name),
       slot as materialized (select distinct ze.t, ze.bi, ze.d from ze where ze.eigen)
  select ze.t, ze.montag, ze.bi, ze.d, ze.pi, ze.name, ze.maid, ze.funktion, ze.zweit, ze.nk, ze.eigen
    from ze join slot on slot.t = ze.t and slot.bi = ze.bi and slot.d = ze.d;
end;
$function$;

CREATE OR REPLACE FUNCTION public.app_state_ma_nahe_sicht(p_praefix text)
 RETURNS text[]
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  -- = app_state_ma_nahe_wochen(p_praefix), der Montag je Woche EINMAL gesucht
  select coalesce(array_agg(substr(s.key, length(coalesce(p_praefix, '') || 'plan:week:') + 1)), '{}')
    from public.app_state s
    cross join lateral (select public.app_state_ma_montag_sicht(s.value) as m offset 0) x
   where s.key like coalesce(p_praefix, '') || 'plan:week:%'
     and (case when x.m is null then false
               else x.m::date between public.server_heute() - 43 and public.server_heute() + 57 end);
$function$;

CREATE OR REPLACE FUNCTION public.app_state_ma_zellen_setzen(p_key text, p_value text, p_version bigint)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  delete from public.app_state_ma_zellen where key = p_key;
  insert into public.app_state_ma_zellen (key, bi, d, pi, name, maid, funktion, zweit, nk)
    select p_key, c.bi, c.d, c.pi, c.name, c.maid, c.funktion, c.zweit, public.app_state_ma_namensschluessel(c.name)
      from public.app_state_ma_woche_zellen(public.app_state_ma_json(p_value)) c;
  insert into public.app_state_ma_zellen_stand (key, version) values (p_key, p_version)
    on conflict (key) do update set version = excluded.version;
end;
$function$;

alter table public.app_state_ma_zellen_stand drop column if exists montag_roh, drop column if exists montag_sicht;
