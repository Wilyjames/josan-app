-- =============================================================================
-- 20261031021000 · EXT-28 D2 (K3-D2, 29.10.2026, #20 6491415913) —
-- UN DOCUMENT (ET SA CHAÎNE) PAR LA TABLE, DERRIÈRE read_from["kvs:dokumente"].
-- =============================================================================
-- POURQUOI. `dokument_lesen` (20261031010100) lisait le miroir
-- `ausgangsdokumente` dès que kv_spiegel_an('dokumente') — sans interrupteur
-- de lecture, sans repli sur une erreur de miroir notée, sans mesure. Une
-- ligne de miroir restée en arrière (exception attrapée par kvs_dokumente,
-- notée dans kv_spiegel_fehler) se servait donc telle quelle, en silence
-- (banc ext28/d2-dokument-schalter-16-pglite ①②, rouge sur 010100).
--
-- LA RÈGLE (celle de kv_tabellen_lesen, 20261027060000 ⑤, pour UNE fiche) :
--   le mode est app_config.read_from["kvs:dokumente"] (absent = kv) :
--   · kv     → la fiche de la valeur KV (rien d'autre n'est lu) ;
--   · dual   → la fiche de la valeur KV ; la ligne du miroir se compare
--              (égalité jsonb), un écart s'inscrit dans kv_lese_abweichungen
--              (domaene 'dokumente', schluessel 'state:dokumente#<id>', une
--              fois par version et par art) — jamais une valeur ;
--   · tables → la ligne du miroir. Repli sur le KV, dans la même requête :
--              miroir éteint, erreur de miroir pour la clé depuis
--              kv_lese_quellen.quittiert_am (ou jamais quittancée), fiche
--              absente du miroir.
--   Le DROIT ne change pas : app_state_lesbar(clé), sinon la part
--   app_state_eigen_lesen (MA compris) — la part ne se lit JAMAIS au miroir
--   (le miroir porte la fiche entière, la part est une projection) ; demo:
--   lit toujours le KV. Sans droit : `da: false`, `quelle: verweigert`.
--   `version` = celle de la clé KV (le CAS des écritures reste celui du KV).
--   `abweichung` : null | keine | spiegel | spiegel_aus | spiegel_fehler | fehlt.
--
-- NEU : dokument_kette_lesen(p_wurzel, p_demo) — la chaîne de versions d'une
--   racine (ce que MaDokument tire du catalogue : versionsKette), même droit,
--   même mode, même repli ; au miroir par l'index (wurzel, version). Une fiche
--   compte si (wurzel || id) = racine, comme objekt.js#versionsKette ; la
--   première d'un id gagne, comme le miroir. Le tri par version reste au client.
--   En tables, une chaîne vide au miroir retombe sur le KV (abweichung fehlt
--   si le KV la porte ; PRÜFER-4 D2-K1, #36).
--
-- AUCUN DROIT NE CHANGE : role_permissions, rechte_katalog, policies intouchés.
-- Aucun interrupteur n'est posé : sans ligne read_from["kvs:dokumente"], tout
-- reste au KV (Standard kv). La bascule : scripts/w4/lese-schalter.mjs
-- (Deploy-Agent seul, Inhaber-OK), Staging puis Prod.
-- VOLATILE (dual écrit kv_lese_abweichungen), SECURITY DEFINER, authenticated
-- + service_role ; anon : rien.
-- REJOUABLE : create or replace ; grants idempotents.
-- ROLLBACK : rejouer 20261031010100_ext28_dokument_lesen.sql ;
--            drop function if exists public.dokument_kette_lesen(text, boolean);
--            (et read_from["kvs:dokumente"] retiré = kv).
-- =============================================================================

create or replace function public.ext28_dokumente_lesemodus()
returns text
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
  select case when m in ('dual', 'tables') then m else 'kv' end
    from (select (select c.value ->> 'kvs:dokumente' from public.app_config c where c.key = 'read_from') m) x
$function$;
revoke all on function public.ext28_dokumente_lesemodus() from public, anon, authenticated;

-- Pourquoi le miroir ne peut pas servir CETTE clé maintenant (null = il peut).
create or replace function public.ext28_dokumente_spiegel_grund(p_key text)
returns text
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
  select case
    when not public.kv_spiegel_an('dokumente') then 'spiegel_aus'
    when exists (select 1 from public.kv_spiegel_fehler e
                  where e.domaene in ('dokumente', 'lese_dokumente') and e.schluessel = p_key
                    and e.am > coalesce((select q.quittiert_am from public.kv_lese_quellen q where q.domaene = 'dokumente'),
                                        '-infinity'::timestamptz)) then 'spiegel_fehler'
  end
$function$;
revoke all on function public.ext28_dokumente_spiegel_grund(text) from public, anon, authenticated;

create or replace function public.dokument_lesen(p_id text, p_demo boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_key     text := case when coalesce(p_demo, false) then 'demo:state:dokumente' else 'state:dokumente' end;
  v_version bigint;
  v_doc     jsonb;
  v_spiegel jsonb;
  v_quelle  text;
  v_teil    jsonb;
  v_liste   jsonb;
  v_modus   text := 'kv';
  v_grund   text;
  v_abw     text;
begin
  if p_id is null or btrim(p_id) = '' then
    return jsonb_build_object('da', false, 'quelle', 'ohne_id');
  end if;

  if public.app_state_lesbar(v_key) then
    select a.version into v_version from public.app_state a where a.key = v_key;
    if not found then return jsonb_build_object('da', false, 'quelle', 'kv'); end if;
    if not coalesce(p_demo, false) then v_modus := public.ext28_dokumente_lesemodus(); end if;
    if v_modus in ('dual', 'tables') then
      v_grund := public.ext28_dokumente_spiegel_grund(v_key);
      if v_grund is null then
        select d.daten into v_spiegel from public.ausgangsdokumente d where d.id = p_id and d.daten is not null;
      end if;
    end if;
    if v_modus = 'tables' and v_grund is null and v_spiegel is not null then
      return jsonb_build_object('da', true, 'dokument', v_spiegel, 'version', v_version, 'quelle', 'spiegel', 'abweichung', null);
    end if;
    v_quelle := 'kv';
    begin
      select a.value::jsonb into v_liste from public.app_state a where a.key = v_key;
    exception when others then v_liste := null;
    end;
  else
    v_teil := public.app_state_eigen_lesen(v_key);
    if v_teil is null then return jsonb_build_object('da', false, 'quelle', 'verweigert'); end if;
    v_quelle := 'eigen';
    v_version := (v_teil ->> 'version')::bigint;
    begin v_liste := (v_teil ->> 'value')::jsonb; exception when others then v_liste := null; end;
  end if;

  if jsonb_typeof(v_liste) = 'array' then
    select e.x into v_doc
      from jsonb_array_elements(v_liste) with ordinality e(x, n)
     where jsonb_typeof(e.x) = 'object' and e.x ->> 'id' = p_id
     order by e.n
     limit 1;
  end if;

  if v_quelle = 'kv' and v_modus = 'tables' then
    v_abw := coalesce(v_grund, case when v_doc is not null then 'fehlt' end);
  elsif v_quelle = 'kv' and v_modus = 'dual' then
    v_abw := coalesce(v_grund,
      case when v_doc is null and v_spiegel is null then 'keine'
           when v_doc is not distinct from v_spiegel then 'keine'
           when v_spiegel is null then 'fehlt'
           else 'spiegel' end);
    if v_abw in ('spiegel', 'fehlt', 'spiegel_fehler') then
      insert into public.kv_lese_abweichungen (domaene, schluessel, kv_version, art)
      values ('dokumente', v_key || '#' || p_id, v_version, 'spiegel') on conflict do nothing;
    end if;
  end if;

  return jsonb_build_object('da', v_doc is not null, 'dokument', v_doc, 'version', v_version, 'quelle', v_quelle,
    'abweichung', v_abw);
end;
$function$;
comment on function public.dokument_lesen(text, boolean) is
  'EXT-28 D2 : une fiche de state:dokumente par id, sous le droit du KV (app_state_lesbar, sinon la part app_state_eigen_lesen) ; mode read_from["kvs:dokumente"] kv|dual|tables, repli KV sur miroir éteint/en erreur/absent (20261031021000).';
revoke all on function public.dokument_lesen(text, boolean) from public, anon;
grant execute on function public.dokument_lesen(text, boolean) to authenticated, service_role;

create or replace function public.dokument_kette_lesen(p_wurzel text, p_demo boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_key     text := case when coalesce(p_demo, false) then 'demo:state:dokumente' else 'state:dokumente' end;
  v_w       text := btrim(coalesce(p_wurzel, ''));
  v_version bigint;
  v_kette   jsonb;
  v_spiegel jsonb;
  v_quelle  text;
  v_teil    jsonb;
  v_liste   jsonb;
  v_modus   text := 'kv';
  v_grund   text;
  v_abw     text;
begin
  if v_w = '' then
    return jsonb_build_object('da', false, 'kette', '[]'::jsonb, 'quelle', 'ohne_id');
  end if;

  if public.app_state_lesbar(v_key) then
    select a.version into v_version from public.app_state a where a.key = v_key;
    if not found then return jsonb_build_object('da', false, 'kette', '[]'::jsonb, 'quelle', 'kv'); end if;
    if not coalesce(p_demo, false) then v_modus := public.ext28_dokumente_lesemodus(); end if;
    if v_modus in ('dual', 'tables') then
      v_grund := public.ext28_dokumente_spiegel_grund(v_key);
      if v_grund is null then
        -- l'index (wurzel, version) d'abord, puis la règle exacte du client sur la fiche
        select coalesce(jsonb_agg(d.daten order by d.version, d.id), '[]'::jsonb) into v_spiegel
          from public.ausgangsdokumente d
         where (d.wurzel = v_w or d.id = v_w) and d.daten is not null
           and coalesce(nullif(btrim(d.daten ->> 'wurzel'), ''), btrim(d.daten ->> 'id')) = v_w;
      end if;
    end if;
    -- PRÜFER-4 D2-K1 : une chaîne VIDE au miroir n'affirme rien — repli sur le KV, comme dokument_lesen
    if v_modus = 'tables' and v_grund is null and jsonb_array_length(v_spiegel) > 0 then
      return jsonb_build_object('da', true, 'kette', v_spiegel, 'version', v_version,
        'quelle', 'spiegel', 'abweichung', null);
    end if;
    v_quelle := 'kv';
    begin
      select a.value::jsonb into v_liste from public.app_state a where a.key = v_key;
    exception when others then v_liste := null;
    end;
  else
    v_teil := public.app_state_eigen_lesen(v_key);
    if v_teil is null then return jsonb_build_object('da', false, 'kette', '[]'::jsonb, 'quelle', 'verweigert'); end if;
    v_quelle := 'eigen';
    v_version := (v_teil ->> 'version')::bigint;
    begin v_liste := (v_teil ->> 'value')::jsonb; exception when others then v_liste := null; end;
  end if;

  v_kette := '[]'::jsonb;
  if jsonb_typeof(v_liste) = 'array' then
    select coalesce(jsonb_agg(z.x order by z.n), '[]'::jsonb) into v_kette
      from (select distinct on (e.x ->> 'id') e.x, e.n
              from jsonb_array_elements(v_liste) with ordinality e(x, n)
             where jsonb_typeof(e.x) = 'object' and coalesce(btrim(e.x ->> 'id'), '') <> ''
               and coalesce(nullif(btrim(e.x ->> 'wurzel'), ''), btrim(e.x ->> 'id')) = v_w
             order by e.x ->> 'id', e.n) z;
  end if;

  if v_quelle = 'kv' and v_modus = 'dual' then
    -- même ensemble de fiches, à l'ordre près (le tri par version est au client)
    v_abw := coalesce(v_grund,
      case when (select coalesce(jsonb_agg(x order by x ->> 'id'), '[]'::jsonb) from jsonb_array_elements(v_kette) x)
                is not distinct from
                (select coalesce(jsonb_agg(x order by x ->> 'id'), '[]'::jsonb) from jsonb_array_elements(v_spiegel) x)
           then 'keine' else 'spiegel' end);
    if v_abw in ('spiegel', 'spiegel_fehler') then
      insert into public.kv_lese_abweichungen (domaene, schluessel, kv_version, art)
      values ('dokumente', v_key || '#kette:' || v_w, v_version, 'spiegel') on conflict do nothing;
    end if;
  elsif v_quelle = 'kv' and v_modus = 'tables' then
    v_abw := coalesce(v_grund, case when jsonb_array_length(v_kette) > 0 then 'fehlt' end);
  end if;

  return jsonb_build_object('da', jsonb_array_length(v_kette) > 0, 'kette', v_kette, 'version', v_version,
    'quelle', v_quelle, 'abweichung', v_abw);
end;
$function$;
comment on function public.dokument_kette_lesen(text, boolean) is
  'EXT-28 D2 : la chaîne de versions d''une racine de state:dokumente, sous le droit du KV ; mode read_from["kvs:dokumente"] kv|dual|tables, repli KV (20261031021000).';
revoke all on function public.dokument_kette_lesen(text, boolean) from public, anon;
grant execute on function public.dokument_kette_lesen(text, boolean) to authenticated, service_role;
