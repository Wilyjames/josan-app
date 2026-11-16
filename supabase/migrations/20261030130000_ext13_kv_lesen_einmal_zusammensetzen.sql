-- =============================================================================
--  20261030130000 · EXT-13 (1/2) — LE CHEMIN TABLES DE LA PORTE EN UN PASSAGE :
--  material, conf2/conf, fuelreq, fuhrpark, notation (C2/C3), et tout domaine
--  « kv4 ».
--
--  MESURÉ (Staging, tables, Deploy-Agent) : kv_tabellen_lesen material
--  75–134 ms (281 entrées, 250 Ko), fuelreq 33–46 ms, fuhrpark 22–24 ms ;
--  au KV Ø 7,8 ms. Le Tor de la bascule en Production : < 20 ms Ø par appel.
--  PGlite, monde à la taille de Prod (src/__tests__/w4/_ext13-welten.js) :
--  material 45–48 ms, fuelreq 32–34, conf2 17–21, notation 18–20, fuhrpark 17.
--
--  LA CAUSE (EXPLAIN, composants mesurés un à un) : kvl_zusammensetzen relit
--  la valeur ENTIÈRE pour chaque partie. kvl_zeilen pose toutes les lignes de
--  la clé dans un jsonb ({t, i, d} par ligne, une copie de la valeur), puis
--  kvl_teil déroule ce jsonb une fois par partie de la spécification (9 pour
--  material, 10 pour fuelreq et fuhrpark) : 10 copies de 300 Ko pour en
--  garder une. kvl_zeilen seule : 7 ms ; la recomposition : 38 ms de plus.
--
--  CE QUI CHANGE (la valeur rendue NE change PAS, octet pour octet ; rien
--  n'est écrit) :
--   · kvl_quelle_sql / kvl_wert_sql / kvl_wert_text : la même recomposition
--     (mêmes formes liste | objekt | wert, même ordre « o », même tri des
--     identités hors « o », même reste « r », même « w ») en UNE requête
--     groupée : les lignes de la clé lues une fois, une agrégation par partie
--     (FILTER), écrite directement dans le texte canonique de jsonb — sans
--     tableau intermédiaire ni jsonb rebâti puis resérialisé. PGlite, Prod :
--     material 46 → 11 ms, fuelreq 32 → 8, conf2 17 → 9, notation 16 → 5.
--     Domaines couverts : lignes « kv4 » (table de forme commune) et fuhrpark
--     (fuhrpark_kv_eintraege + fahrzeuge). Tout autre domaine, une forme hors
--     des trois, une partie sans clé : l'ancien chemin, tel quel.
--   · kv_tabellen_lesen : la porte de 20261027110600, à l'identique, sauf la
--     recomposition des chemins « tables » et « dual » (celle-ci).
--
--  CE QUI NE CHANGE PAS : le Schreibpfad (app_state, trg_95 kv_spiegel_trg,
--  trg_96 kv_lese_form), les miroirs, les droits (app_state_lesbar, la part
--  eigen du Mitarbeiter — appelée telle quelle), read_from (rien ne bascule
--  ici), kvl_zusammensetzen / kvl_zeilen (kv_lese_paritaet les garde).
--
--  Rejouable : create or replace. Bancs : ext13-lesepfad-paritaet-pglite.
--  ROLLBACK :
--    rejouer kv_tabellen_lesen de 20261027110600 (create or replace) ;
--    drop function if exists public.kvl_wert_text(text, text, jsonb, jsonb);
--    drop function if exists public.kvl_wert_sql(text);
--    drop function if exists public.kvl_quelle_sql(text);
-- =============================================================================

-- Les lignes d'un domaine en SQL ($1 = la clé) : teil, eintrag_id, daten, et
-- zv = (table, ctid, xmin) — l'identité de la VERSION de la ligne. NULL : le
-- domaine n'a pas de chemin groupé (lignes « eigen » hors fuhrpark, une forme
-- hors liste | objekt | wert, une partie sans clé) : l'ancien chemin. Le nom
-- de table ne vient que du registre (migration), comme kvl_zeilen.
create or replace function public.kvl_quelle_sql(p_domaene text)
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case
    when q.zeilen = 'kv4' then
      format('select t.teil, t.eintrag_id, t.daten, t.tableoid::text || '':'' || t.ctid::text || '':'' || t.xmin::text as zv '
             'from public.%I t where t.quelle = $1', q.tabelle)
    when q.domaene = 'fuhrpark' then
      'select t.teil, t.eintrag_id, t.daten, t.tableoid::text || '':'' || t.ctid::text || '':'' || t.xmin::text as zv '
      'from public.fuhrpark_kv_eintraege t where t.quelle = $1 '
      'union all '
      'select ''fahrzeuge'', f.source_key, f.daten, f.tableoid::text || '':'' || f.ctid::text || '':'' || f.xmin::text '
      'from public.fahrzeuge f where f.daten is not null'
  end
  from public.kv_lese_quellen q
 where q.domaene = p_domaene
   and not exists (select 1 from jsonb_array_elements(q.spec) s
                    where coalesce(s ->> 'form', '') not in ('liste', 'objekt', 'wert'))
   -- plusieurs parties : chacune nomme sa clé (une clé nulle faisait lever l'ancien chemin)
   and not exists (select 1 from jsonb_array_elements(q.spec) s
                    where jsonb_array_length(q.spec) > 1 and s -> 'pfad' ->> 0 is null)
$$;
revoke all on function public.kvl_quelle_sql(text) from public, anon, authenticated;

-- La recomposition groupée, en SQL : $1 = la clé, $2 = la spécification,
-- $3 = la forme ; une ligne, une colonne « wert » : le TEXTE que rendait
-- kvl_zusammensetzen(...)::text (20261027060000), écrit directement dans la
-- sortie canonique de jsonb — « [a, b] », « {"k": v} », clés par longueur
-- puis octets :
--   liste  : les entrées par l'ordre « o » de la partie, puis l'identité (C) ;
--   objekt : { identité : entrée } ;
--   wert   : la ligne de la partie ;
--   une seule partie à la racine : elle, ou sa valeur vide ; sinon l'objet
--   { pfad[0] : partie } des parties présentes (la dernière de la spec
--   l'emporte) ; puis le reste « r » quand les deux sont des objets (r l'emporte).
-- (« w » et la clé absente se jugent avant : kvl_wert_text.)
create or replace function public.kvl_wert_sql(p_quelle text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select format($f$
    with s as (
      select x.n, coalesce(x.e ->> 'teil', '') as teil, x.e ->> 'teil' as oteil, x.e ->> 'form' as form, x.e -> 'pfad' ->> 0 as p0
        from jsonb_array_elements($2) with ordinality x(e, n)
    ), z as (%s),
    o as (
      select t.key as teil, e.v as i, e.n
        from jsonb_each(case when jsonb_typeof($3 -> 'o') = 'object' then $3 -> 'o' else '{}'::jsonb end) t,
             jsonb_array_elements_text(case when jsonb_typeof(t.value) = 'array' then t.value else '[]'::jsonb end) with ordinality e(v, n)
    ), t as materialized (
      select s.n, s.p0,
             coalesce('[' || string_agg(z.daten::text, ', ' order by coalesce(o.n, 2147483647), z.eintrag_id collate "C")
                               filter (where s.form = 'liste') || ']',
                      '{' || string_agg(to_jsonb(z.eintrag_id)::text || ': ' || z.daten::text, ', '
                                        order by octet_length(z.eintrag_id), z.eintrag_id collate "C")
                               filter (where s.form = 'objekt') || '}',
                      (array_agg(z.daten::text) filter (where s.form = 'wert'))[1]) as w
        from s join z on coalesce(z.teil, '') = s.teil
        left join o on o.teil = s.oteil and o.i = z.eintrag_id
       group by s.n, s.p0
    ), r as (
      select case when jsonb_typeof($3 -> 'r') = 'object' then $3 -> 'r' end as r
    )
    select case
      when jsonb_array_length($2) = 1 and jsonb_array_length(coalesce($2 -> 0 -> 'pfad', '[]'::jsonb)) = 0 then
        (select case when r.r is null then a.v
                     when jsonb_typeof(a.v::jsonb) = 'object' then (a.v::jsonb || r.r)::text   -- rare : partie racine + reste
                     else a.v end
           from (select coalesce((select t.w from t),
                                 case $2 -> 0 ->> 'form' when 'liste' then '[]' when 'wert' then 'null' else '{}' end) as v) a, r)
      else
        (select '{' || coalesce(string_agg(to_jsonb(p.k)::text || ': ' || p.v, ', ' order by octet_length(p.k), p.k collate "C"), '') || '}'
           from (select * from (select distinct on (t.p0) t.p0 as k, t.w as v from t
                                 where t.w is not null and not coalesce((select r.r ? t.p0 from r), false)
                                 order by t.p0, t.n desc) d
                 union all
                 select e.key, e.value::text from r, jsonb_each(r.r) e) p)
    end as wert
  $f$, p_quelle)
$$;
revoke all on function public.kvl_wert_sql(text) from public, anon, authenticated;

-- La valeur recomposée, en texte : kvl_zusammensetzen(spec, kvl_zeilen(d, k), true, form)::text.
create or replace function public.kvl_wert_text(p_domaene text, p_key text, p_spec jsonb, p_form jsonb)
returns text
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_src  text;
  v_wert text;
begin
  if jsonb_typeof(p_form) = 'object' and p_form ? 'w' then return (p_form -> 'w')::text; end if;
  v_src := public.kvl_quelle_sql(p_domaene);
  if v_src is null then
    return public.kvl_zusammensetzen(p_spec, public.kvl_zeilen(p_domaene, p_key), true, p_form)::text;
  end if;
  execute public.kvl_wert_sql(v_src) into v_wert using p_key, p_spec, p_form;
  return v_wert;
end;
$$;
revoke all on function public.kvl_wert_text(text, text, jsonb, jsonb) from public, anon, authenticated;

-- la porte (20261027110600), recomposition en un passage pour tables et dual -----
create or replace function public.kv_tabellen_lesen(p_keys text[])
returns table (key text, value text, version bigint, da boolean, quelle text, abweichung text)
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  k       text;
  d       text;
  q       public.kv_lese_quellen;
  f       public.kv_lese_form;
  v_rf    jsonb;
  v_ver   bigint;
  v_leer  boolean;
  v_bytes integer;
  v_wert  text;
  modus   text;
  grund   text;
  rek     text;
  art     text;
  teil    jsonb;
begin
  if coalesce(cardinality(p_keys), 0) > 60 then
    raise exception 'kv_tabellen_lesen : trop de clés (%)', cardinality(p_keys) using errcode = '22023';
  end if;
  -- 27.10.2026 perf : read_from une fois par appel
  v_rf := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  foreach k in array coalesce(p_keys, '{}'::text[]) loop
    if k is null then continue; end if;
    -- LA décision de la RLS du KV, clé par clé. Refusée : la PART du compte
    -- (app_state_eigen_lesen) dans la même requête, quelle = 'eigen'. Clé sans
    -- part : da faux. Erreur de la part : aucune ligne, le client relit.
    if not public.app_state_lesbar(k) then
      begin
        teil := public.app_state_eigen_lesen(k);
        key := k; version := null; abweichung := null;
        if teil is not null and teil ->> 'value' is not null then
          value := teil ->> 'value'; version := (teil ->> 'version')::bigint; da := true; quelle := 'eigen';
        else
          value := null; da := false; quelle := 'verweigert';
        end if;
        return next;
      exception when others then
        null;   -- pas de ligne : le chemin ordinaire du client relit (et dit l'erreur)
      end;
      continue;
    end if;
    -- 27.10.2026 perf : version et taille sans détoaster la valeur (elle n'est lue que si on la rend)
    select s.version, s.value is null, octet_length(s.value) into v_ver, v_leer, v_bytes
      from public.app_state s where s.key = k;
    -- clé absente mais lisible : une ligne da = false
    if not found then
      key := k; value := null; version := null; da := false; quelle := 'kv'; abweichung := null; return next;
      continue;
    end if;
    d := public.kvl_domaene(k);
    modus := case when d is null then 'kv' else coalesce(v_rf ->> ('kvs:' || d), 'kv') end;
    grund := null;
    if modus in ('dual', 'tables') then
      select * into q from public.kv_lese_quellen where domaene = d;
      select * into f from public.kv_lese_form where schluessel = k;
      -- repli sur le KV, dans la même requête : miroir éteint, erreur de miroir
      -- depuis la quittance, valeur trop grosse, forme absente ou d'une autre version
      if not public.kv_spiegel_an(q.spiegel) then grund := 'spiegel_aus';
      elsif exists (select 1 from public.kv_spiegel_fehler e
                     where e.domaene in (q.spiegel, 'lese_' || d) and e.schluessel = k
                       and e.am > coalesce(q.quittiert_am, '-infinity'::timestamptz)) then grund := 'spiegel_fehler';
      elsif coalesce(v_bytes, 0) > public.kvl_max_bytes() then grund := 'gross';
      elsif f.schluessel is null or f.kv_version is distinct from v_ver then grund := 'form';
      end if;
    end if;
    if modus not in ('dual', 'tables') or (modus = 'tables' and grund is not null) or v_leer then
      key := k; value := (select s.value from public.app_state s where s.key = k); version := v_ver;
      da := true; quelle := 'kv'; abweichung := grund; return next;
      continue;
    end if;
    if modus = 'dual' and grund is not null then
      insert into public.kv_lese_abweichungen (domaene, schluessel, kv_version, art)
      values (d, k, v_ver, case when grund in ('form', 'gross') then 'form' else 'spiegel' end) on conflict do nothing;
      key := k; value := (select s.value from public.app_state s where s.key = k); version := v_ver;
      da := true; quelle := 'kv'; abweichung := grund; return next;
      continue;
    end if;
    -- 28.10.2026 EXT-13 : la recomposition en un passage (même texte que kvl_zusammensetzen)
    rek := public.kvl_wert_text(d, k, q.spec, f.form);
    if modus = 'tables' then
      key := k; value := rek; version := v_ver; da := true; quelle := 'tabellen'; abweichung := null; return next;
      continue;
    end if;
    -- dual : le KV fait foi, la recomposition se mesure
    v_wert := (select s.value from public.app_state s where s.key = k);
    begin
      art := case when rek::jsonb is distinct from v_wert::jsonb then 'spiegel' end;
    exception when others then
      art := 'unlesbar';
    end;
    if art is not null then
      insert into public.kv_lese_abweichungen (domaene, schluessel, kv_version, art)
      values (d, k, v_ver, art) on conflict do nothing;
    end if;
    key := k; value := v_wert; version := v_ver; da := true; quelle := 'kv';
    abweichung := coalesce(art, 'keine'); return next;
  end loop;
end;
$$;
revoke all on function public.kv_tabellen_lesen(text[]) from public, anon;
grant execute on function public.kv_tabellen_lesen(text[]) to authenticated;
