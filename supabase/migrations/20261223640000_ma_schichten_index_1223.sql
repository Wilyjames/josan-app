-- 20261223640000 (23.12.2026) C2-VITESSE-SERVEUR, point 4 : LES LECTURES D'UN MITARBEITER PASSENT PAR L'INDEX DES CELLULES.
--  AVANT : app_state_ma_schichten_sicht relisait, reparsait et redécoupait toutes les semaines du plan pour CHAQUE clé lue
--  (state:anwesen, state:psaq, state:ln, state:antraege, app:stammdaten), alors que l'index app_state_ma_zellen
--  (20261113432580, interrupteur ma_wochen_index) porte déjà ces cellules et ne servait qu'à app_state_ma_wochen_kurz.
--  LE GESTE : ① deux colonnes à l'état de l'index (le lundi de la semaine, dans ses deux lectures d'avant) ;
--  ② schichten_sicht et nahe_sicht lisent l'index quand sa version = celle de la ligne ; sinon le chemin d'avant, à l'identique.
--  INTERRUPTEUR : ma_wochen_index, celui de l'index. Éteint : le chemin d'avant partout.
--  Aucune donnée métier touchée, aucun droit changé ; seules les lignes d'état de l'index reçoivent leur lundi.
--  RETOUR : supabase/rollback/20261223640000_ma_schichten_index_1223_inverse.sql.
set local lock_timeout = '5s';
do $c2$
declare
  v_fremd text;
begin
  if exists (select 1 from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = 'app_state_ma_schichten_sicht' and position('20261223640000' in p.prosrc) > 0) then return; end if;   -- déjà posée
  -- GARDE : tout ou rien. Un corps inattendu (md5) : rien n'est posé, avec un avertissement.
  select string_agg(w.n, ', ') into v_fremd
    from (values ('app_state_ma_schichten_sicht', '1ec720530194b282b220856586e719fc'),
           ('app_state_ma_nahe_sicht', '92f8d8aabb41e734a1ba298f0e58cd37'),
           ('app_state_ma_zellen_setzen', '2b90246fe74c605ac621edfaa2ad289d')) w(n, m)
    left join pg_catalog.pg_proc p on p.pronamespace = 'public'::regnamespace and p.proname = w.n
   where md5(replace(p.prosrc, E'\r', '')) is distinct from w.m;
  if to_regprocedure('public.app_state_ma_json(text)') is null or to_regprocedure('public.app_state_ma_montag_sicht(text)') is null then
    v_fremd := concat_ws(', ', v_fremd, 'app_state_ma_json ou app_state_ma_montag_sicht absente');
  end if;
  if v_fremd is not null then
    raise warning '20261223640000 : corps inattendu (%), rien n''est posé', v_fremd;
    return;
  end if;
  execute $c2neu$alter table public.app_state_ma_zellen_stand add column if not exists montag_roh text, add column if not exists montag_sicht text$c2neu$;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.app_state_ma_zellen_setzen(p_key text, p_value text, p_version bigint)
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
  insert into public.app_state_ma_zellen_stand (key, version, montag_roh, montag_sicht)
    values (p_key, p_version, public.app_state_ma_json(p_value) ->> 'monday', public.app_state_ma_montag_sicht(p_value))
    on conflict (key) do update set version = excluded.version, montag_roh = excluded.montag_roh, montag_sicht = excluded.montag_sicht;
end;
$function$$c2neu$;
  execute $c2neu$update public.app_state_ma_zellen_stand st
     set montag_roh = public.app_state_ma_json(s.value) ->> 'monday', montag_sicht = public.app_state_ma_montag_sicht(s.value)
    from public.app_state s where s.key = st.key and s.version = st.version$c2neu$;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.app_state_ma_nahe_sicht(p_praefix text)
 RETURNS text[]
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  -- = app_state_ma_nahe_wochen(p_praefix), der Montag je Woche EINMAL gesucht
  select coalesce(array_agg(substr(s.key, length(coalesce(p_praefix, '') || 'plan:week:') + 1)), '{}')
    from public.app_state s
    left join public.app_state_ma_zellen_stand st on st.key = s.key and st.version = s.version and public.app_state_ma_zellen_an()
    cross join lateral (select case when st.key is not null then st.montag_sicht else public.app_state_ma_montag_sicht(s.value) end as m offset 0) x
   where s.key like coalesce(p_praefix, '') || 'plan:week:%'
     and (case when x.m is null then false
               else x.m::date between public.server_heute() - 43 and public.server_heute() + 57 end);
$function$$c2neu$;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.app_state_ma_schichten_sicht(p_praefix text, p_tags text[], p_id text, p_name text)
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
  v_rest    text[] := coalesce(p_tags, '{}'::text[]);
  v_idx     text[] := '{}'::text[];
begin
  -- 20261223640000 : une semaine dont l'index des cellules (app_state_ma_zellen, 20261113432580) a EXACTEMENT
  -- la version de la ligne est lue dans l'index : ni lecture du texte, ni découpe. Les autres : le chemin d'avant.
  -- p_tags garde ses doublons (même multiplicité).
  if cardinality(v_rest) > 0 and public.app_state_ma_zellen_an() then
    select coalesce(array_agg(u.t) filter (where u.da), '{}'::text[]), coalesce(array_agg(u.t) filter (where not u.da), '{}'::text[])
      into v_idx, v_rest
      from (select t.t, exists (select 1 from public.app_state s
                                  join public.app_state_ma_zellen_stand st on st.key = s.key and st.version = s.version
                                 where s.key = coalesce(p_praefix, '') || 'plan:week:' || t.t) as da
              from unnest(v_rest) t(t)) u;
  end if;
  if cardinality(v_idx) > 0 then
    return query
    with eig as materialized (   -- les Schichten (key, bi, d) où une cellule est à elle, par l'index (maid) ou (nk)
           select y.key, y.bi, y.d from public.app_state_ma_zellen y where p_id is not null and y.maid = p_id
           union
           select y.key, y.bi, y.d from public.app_state_ma_zellen y where p_name is not null and y.nk = p_name and y.maid is null)
    select t.t, case when st.montag_roh ~ '^\d{4}-\d{2}-\d{2}T'
                     then (st.montag_roh::timestamptz at time zone 'Europe/Berlin')::date end,
           z.bi, z.d, z.pi, z.name, z.maid, z.funktion, z.zweit, z.nk,
           case when z.maid is not null then p_id is not null and z.maid = p_id else (p_id is not null and z.maid = p_id) or (p_name is not null and z.nk = p_name) end
      from unnest(v_idx) t(t)
      join eig on eig.key = coalesce(p_praefix, '') || 'plan:week:' || t.t
      join public.app_state_ma_zellen_stand st on st.key = eig.key
      join public.app_state_ma_zellen z on z.key = eig.key and z.bi = eig.bi and z.d = eig.d;
  end if;
  if cardinality(v_rest) = 0 then return; end if;
  return query
  with roh as materialized (
         select t, public.app_state_ma_json(s.value) as j
           from unnest(v_rest) t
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
$function$$c2neu$;
end
$c2$;
