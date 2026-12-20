-- =============================================================================
-- 20261213640300 · ZWILLING Q6 — 16.3 LE MOTEUR DE REMPLACEMENT CÔTÉ SERVEUR (Z1 HF3 ; clé zwilling:q6_konzept_1213,
-- AUS par défaut). Fiche : docs/schalter/zwilling-q6-konzept-1213.md. Dépend de 20261213640100 (zwilling_q6_an),
-- 20261213140000 (zwilling_leitstand_garde), 20261213110500 (le fait « ausfall »), 20261108250800 (_uk_js_text,
-- _uk_js_clean), 20261108270900 (_uk_js_berlin_tag).
--
-- Concept 16.3 : « trois options prêtes, avec leur effet calculé ; une Schicht confirmée n'est jamais défaite ».
-- Le serveur suit src/modules/bestaetigung/components/UnbestaetigtBoard.jsx#ersatzFuer, critère par critère :
--   · la Funktion : le premier mot de la Funktion de la case ; un Mitarbeiter sans liste de Funktionen passe (comme le client) ;
--   · déjà planifié CE jour-là, dans n'importe quel bloc de la semaine (confirmé ou non) : écarté — c'est la garantie
--     « jamais défaite » : aucune option ne retire quelqu'un d'une autre Schicht ;
--   · absent ce jour-là (Antrag urlaub/krank/abwesend « genehmigt », non supprimé ; par l'identifiant quand les deux
--     côtés en ont un, sinon par le nom — deckung.js#deckendeAbwesenheit) : écarté. Le motif ne sort JAMAIS : seul un
--     compte « abwesend » est rendu. (Le client ne compte pas un Urlaub dont la Freigabe n'est pas « freigegeben » ; le
--     serveur, plus prudent, l'écarte quand même : il propose moins, jamais quelqu'un qui pourrait manquer.) ;
--   · refus cette semaine (state:conf2, une entrée « abgelehnt ») : écarté ;
--   · attendu ailleurs cette semaine (une case dont la réponse n'est ni « bestaetigt » ni « abgelehnt ») : écarté.
-- L'EFFET CALCULÉ de chaque option : heures de la Schicht (lues sur l'Uhrzeit de la case), heures planifiées de la
-- semaine avant et après, nombre de Schichten touchées (toujours 0), Funktion tenue. Classement : la semaine la moins
-- chargée d'abord, puis l'ordre des Stammdaten (celui du client). Trois options, et le compte de celles qui restent.
-- LECTURE SEULE : les deux fonctions sont « stable », n'écrivent rien ; la semaine est lue dans sa copie serveur
-- « plan:week:<tag> » (tenue par le serveur depuis 20261103170000, la même que lit le meneur de l'Unterkunft).
--
--   · zwilling_q6_kurz_hash(text) : l'empreinte de src/modules/zwillingZustand/assistenten.js#kurzHash (deux FNV-1a 32 bits) ;
--   · zwilling_ersatz_optionen(p_tag, p_block, p_tagnr, p_pi) : la case nommée → les trois options ;
--   · zwilling_ersatz_fuer_fakt(p_fakt) : un fait « ausfall » (référence HACHÉE, aucun nom) → sa case retrouvée par
--     l'empreinte `${tag}|${jour}|b${block}:t${jour}:p${ligne}` (zwillingZustand/ausfall.js) → les trois options.
-- Garde : celle du Leitstand (bureau 42501, clé Leitstand 55000) PUIS la clé Q6 (55000). Valeur hors borne : 22023.
-- ADDITIF : six fonctions neuves (dont trois aides fermées au client ; zwilling_ersatz_offene = les Ausfälle ouverts
-- et leurs options, ce que lit le Leitstand), aucune table, aucune fonction existante re-posée. Inverse : portes fermées, rien effacé.
-- =============================================================================

create or replace function public.zwilling_q6_kurz_hash(p text)
returns text language plpgsql immutable set search_path = '' as $$
declare
  t text := coalesce(p, '');
  h1 bigint := 2166136261;
  h2 bigint := 374761393;
  c bigint;
  i int;
begin
  for i in 1 .. char_length(t) loop
    c := ascii(substr(t, i, 1));
    h1 := ((h1 # c) * 16777619) % 4294967296;
    h2 := ((h2 # c) * 16777619) % 4294967296;
  end loop;
  return lpad(to_hex(h1), 8, '0') || lpad(to_hex(h2), 8, '0');
end;
$$;
revoke all on function public.zwilling_q6_kurz_hash(text) from public, anon, authenticated;
grant execute on function public.zwilling_q6_kurz_hash(text) to service_role;

-- Un texte JSON lu sans exception : illisible → null.
create or replace function public.zwilling_q6_json(p text)
returns jsonb language plpgsql immutable set search_path = '' as $$
begin
  return p::jsonb;
exception when others then
  return null;
end;
$$;
revoke all on function public.zwilling_q6_json(text) from public, anon, authenticated;
grant execute on function public.zwilling_q6_json(text) to service_role;

-- Les heures d'une Uhrzeit « 07:00-16:00 », « 7 - 16 Uhr », « 22:00–06:00 » (la nuit passe minuit) ; illisible : null.
create or replace function public.zwilling_q6_uhrzeit_stunden(p text)
returns numeric language plpgsql immutable set search_path = '' as $$
declare
  m text[];
  a numeric;
  b numeric;
begin
  m := regexp_match(coalesce(p, ''), '([0-9]{1,2})(?:[:.]([0-9]{2}))?\s*(?:-|–|bis)\s*([0-9]{1,2})(?:[:.]([0-9]{2}))?');
  if m is null then return null; end if;
  a := m[1]::numeric + coalesce(m[2]::numeric, 0) / 60;
  b := m[3]::numeric + coalesce(m[4]::numeric, 0) / 60;
  if a > 24 or b > 24 then return null; end if;
  if b <= a then b := b + 24; end if;
  return round(b - a, 2);
end;
$$;
revoke all on function public.zwilling_q6_uhrzeit_stunden(text) from public, anon, authenticated;
grant execute on function public.zwilling_q6_uhrzeit_stunden(text) to service_role;

create or replace function public.zwilling_ersatz_optionen(p_tag text, p_block int, p_tagnr int, p_pi int)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_roh    text;
  v_w      jsonb;
  v_b      jsonb;
  v_zelle  jsonb;
  v_mon    date;
  v_datum  date;
  v_name   text;
  v_mid    text;
  v_funk   text;
  v_code   text;
  v_uhr    text;
  v_std    numeric;
  v_titel  text;
  v_conf2  jsonb;
  v_conf   jsonb;
  v_antr   jsonb;
  v_sd     jsonb;
  v_opt    jsonb := '[]'::jsonb;
  v_weiter int := 0;
  v_aus    jsonb;
begin
  perform public.zwilling_leitstand_garde();
  if not public.zwilling_q6_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if coalesce(btrim(p_tag), '') = '' or char_length(p_tag) > 40 or p_block is null or p_block < 0 or p_block > 199
     or p_tagnr is null or p_tagnr < 0 or p_tagnr > 6 or p_pi is null or p_pi < 0 or p_pi > 199 then
    raise exception 'Ungültige Angabe' using errcode = '22023';
  end if;

  select s.value into v_roh from public.app_state s where s.key = 'plan:week:' || p_tag;
  begin v_w := v_roh::jsonb; exception when others then v_w := null; end;
  if v_w is null or coalesce(jsonb_typeof(v_w), '') <> 'object' then
    return jsonb_build_object('grund', 'woche_unbekannt', 'optionen', '[]'::jsonb);
  end if;
  v_mon := case when jsonb_typeof(v_w -> 'monday') = 'string' then public._uk_js_berlin_tag(v_w ->> 'monday') end;
  v_b := case when jsonb_typeof(v_w -> 'blocks') = 'array' then v_w -> 'blocks' -> p_block end;
  v_zelle := case when jsonb_typeof(v_b) = 'object' and jsonb_typeof(v_b -> 'p') = 'array' then v_b -> 'p' -> p_pi -> p_tagnr end;
  if v_mon is null or coalesce(jsonb_typeof(v_zelle), '') <> 'array' then
    return jsonb_build_object('grund', 'zelle_unbekannt', 'optionen', '[]'::jsonb);
  end if;
  v_datum := v_mon + p_tagnr;
  v_name := public._uk_js_clean(public._uk_js_text(v_zelle -> 2));
  v_mid := public._uk_js_clean(public._uk_js_text(v_zelle -> 5));
  if v_name = '' then
    v_name := public._uk_js_clean(public._uk_js_text(v_zelle -> 1));
    v_mid := public._uk_js_clean(public._uk_js_text(v_zelle -> 4));
  end if;
  v_funk := public._uk_js_clean(public._uk_js_text(v_zelle -> 0));
  v_code := coalesce(split_part(v_funk, ' ', 1), '');
  v_uhr := public._uk_js_clean(public._uk_js_text(case when jsonb_typeof(v_b -> 'd') = 'array' then v_b -> 'd' -> p_tagnr -> 0 end));
  v_std := public.zwilling_q6_uhrzeit_stunden(v_uhr);
  v_titel := public._uk_js_clean(public._uk_js_text(case when jsonb_typeof(v_b -> 't') = 'array' then v_b -> 't' -> p_tagnr end));

  begin v_conf2 := (select s.value from public.app_state s where s.key = 'state:conf2')::jsonb; exception when others then v_conf2 := null; end;
  begin v_conf := (select s.value from public.app_state s where s.key = 'state:conf')::jsonb; exception when others then v_conf := null; end;
  begin v_antr := (select s.value from public.app_state s where s.key = 'state:antraege')::jsonb; exception when others then v_antr := null; end;
  begin v_sd := (select s.value from public.app_state s where s.key = 'app:stammdaten')::jsonb; exception when others then v_sd := null; end;
  if coalesce(jsonb_typeof(v_conf2), '') <> 'object' then v_conf2 := '{}'::jsonb; end if;
  if coalesce(jsonb_typeof(v_conf), '') <> 'object' then v_conf := '{}'::jsonb; end if;
  if coalesce(jsonb_typeof(v_antr), '') <> 'array' then v_antr := '[]'::jsonb; end if;

  with zellen as (   -- toutes les cases nommées de la semaine : (jour, clé du nom, heures, réponse)
    select t.d, lower(z.nm) as k, z.mid,
           public.zwilling_q6_uhrzeit_stunden(public._uk_js_text(case when jsonb_typeof(b.x -> 'd') = 'array' then b.x -> 'd' -> t.d -> 0 end)) as std,
           coalesce(
             nullif(v_conf2 -> (p_tag || '_' || lower(z.nm)) -> 'schichten' -> ('b' || (b.n - 1) || ':t' || t.d || ':p' || (r.n - 1)) ->> 'st', ''),
             nullif(v_conf2 -> (p_tag || '_' || lower(z.nm)) -> 'schichten' -> ('b' || (b.n - 1) || ':t' || t.d) ->> 'st', ''),
             case when jsonb_typeof(v_conf2 -> (p_tag || '_' || lower(z.nm)) -> 'schichten') = 'object'
                       and exists (select 1 from jsonb_object_keys(v_conf2 -> (p_tag || '_' || lower(z.nm)) -> 'schichten')) then 'offen' end,
             case jsonb_typeof(v_conf -> (p_tag || '_' || lower(z.nm)))
               when 'object' then nullif(v_conf -> (p_tag || '_' || lower(z.nm)) ->> 'st', '')
               when 'string' then v_conf ->> (p_tag || '_' || lower(z.nm))
               when 'boolean' then case when (v_conf -> (p_tag || '_' || lower(z.nm)))::text = 'true' then 'bestaetigt' end end,
             'offen') as st
      from jsonb_array_elements(case when jsonb_typeof(v_w -> 'blocks') = 'array' then v_w -> 'blocks' else '[]'::jsonb end) with ordinality b(x, n)
      cross join lateral jsonb_array_elements(case when jsonb_typeof(b.x -> 'p') = 'array' then b.x -> 'p' else '[]'::jsonb end) with ordinality r(y, n)
      cross join generate_series(0, 6) t(d)
      cross join lateral (select
               case when public._uk_js_clean(public._uk_js_text(r.y -> t.d -> 2)) <> '' then public._uk_js_clean(public._uk_js_text(r.y -> t.d -> 2))
                    else public._uk_js_clean(public._uk_js_text(r.y -> t.d -> 1)) end as nm,
               case when public._uk_js_clean(public._uk_js_text(r.y -> t.d -> 2)) <> '' then public._uk_js_clean(public._uk_js_text(r.y -> t.d -> 5))
                    else public._uk_js_clean(public._uk_js_text(r.y -> t.d -> 4)) end as mid) z
     where jsonb_typeof(b.x) = 'object' and jsonb_typeof(r.y) = 'array' and jsonb_typeof(r.y -> t.d) = 'array' and z.nm <> ''
  ), mitarbeiter as (
    select m.n, public._uk_js_clean(m.x ->> 'name') as name, lower(public._uk_js_clean(m.x ->> 'name')) as k,
           public._uk_js_clean(public._uk_js_text(m.x -> 'id')) as id, m.x -> 'funktionen' as funktionen
      from jsonb_array_elements(case when jsonb_typeof(v_sd -> 'mitarbeiter') = 'array' then v_sd -> 'mitarbeiter' else '[]'::jsonb end) with ordinality m(x, n)
     where jsonb_typeof(m.x) = 'object' and public._uk_js_clean(m.x ->> 'name') <> ''
       and lower(public._uk_js_clean(m.x ->> 'name')) <> lower(v_name)
       and not (v_mid <> '' and public._uk_js_clean(public._uk_js_text(m.x -> 'id')) = v_mid)
  ), bewertet as (
    select ma.*,
           (v_code = '' or coalesce(jsonb_typeof(ma.funktionen), '') <> 'array' or jsonb_array_length(ma.funktionen) = 0
             or exists (select 1 from jsonb_array_elements(ma.funktionen) f(v)
                         where split_part(public._uk_js_clean(public._uk_js_text(f.v)), ' ', 1) = v_code)) as kann,
           exists (select 1 from zellen z where z.d = p_tagnr and z.k = ma.k) as eingeplant,
           exists (select 1 from jsonb_array_elements(v_antr) a(v)
                    where jsonb_typeof(a.v) = 'object' and a.v ->> 'typ' in ('urlaub', 'krank', 'abwesend')
                      and a.v ->> 'status' = 'genehmigt' and not public._uk_js_wahr(a.v -> 'deletedAt')
                      and left(coalesce(a.v ->> 'von', ''), 10) <> ''
                      and to_char(v_datum, 'YYYY-MM-DD') collate "C" >= left(a.v ->> 'von', 10) collate "C"
                      and to_char(v_datum, 'YYYY-MM-DD') collate "C" <= left(coalesce(nullif(a.v ->> 'bis', ''), a.v ->> 'von'), 10) collate "C"
                      and case when public._uk_js_clean(coalesce(a.v ->> 'mitarbeiterId', a.v ->> 'maId', '')) <> '' and ma.id <> ''
                               then public._uk_js_clean(coalesce(a.v ->> 'mitarbeiterId', a.v ->> 'maId', '')) = ma.id
                               else lower(regexp_replace(public._uk_js_clean(a.v ->> 'name'), '\s+', ' ', 'g')) = ma.k end) as abwesend,
           exists (select 1 from zellen z where z.k = ma.k and z.st = 'abgelehnt') as abgelehnt,
           exists (select 1 from zellen z where z.k = ma.k and z.st not in ('bestaetigt', 'abgelehnt')) as wartend,
           coalesce((select sum(z.std) from zellen z where z.k = ma.k), 0) as woche_std,
           (select count(*) from zellen z where z.k = ma.k) as woche_einsaetze
      from mitarbeiter ma
  ), frei as (
    select b.*, row_number() over (order by b.woche_std, b.n) as rang
      from bewertet b where b.kann and not b.eingeplant and not b.abwesend and not b.abgelehnt and not b.wartend
  )
  select coalesce((select jsonb_agg(jsonb_build_object(
             'rang', f.rang, 'name', f.name, 'ma_id', nullif(f.id, ''),
             'funktion_passt', true, 'schichten_beruehrt', 0,
             'woche_einsaetze_vorher', f.woche_einsaetze, 'woche_einsaetze_danach', f.woche_einsaetze + 1,
             'woche_stunden_vorher', f.woche_std, 'woche_stunden_danach', f.woche_std + coalesce(v_std, 0),
             'text', 'Übernimmt die Schicht' || case when v_std is not null then ' (' || trim(to_char(v_std, 'FM990.##')) || ' Std.)' else '' end
                     || ' · keine andere Schicht wird verschoben · Woche danach '
                     || trim(to_char(f.woche_std + coalesce(v_std, 0), 'FM990.##')) || ' Std. in ' || (f.woche_einsaetze + 1) || ' Einsätzen')
           order by f.rang) from frei f where f.rang <= 3), '[]'::jsonb),
         (select count(*) from frei f where f.rang > 3),
         jsonb_build_object(
           'funktion',  (select count(*) from bewertet b where not b.kann),
           'eingeplant', (select count(*) from bewertet b where b.kann and b.eingeplant),
           'abwesend',  (select count(*) from bewertet b where b.kann and not b.eingeplant and b.abwesend),
           'abgelehnt', (select count(*) from bewertet b where b.kann and not b.eingeplant and not b.abwesend and b.abgelehnt),
           'wartend',   (select count(*) from bewertet b where b.kann and not b.eingeplant and not b.abwesend and not b.abgelehnt and b.wartend))
    into v_opt, v_weiter, v_aus;

  return jsonb_build_object(
    'grund', case when jsonb_array_length(v_opt) = 0 then 'niemand_frei' end,
    'schicht', jsonb_build_object('tag', p_tag, 'block', p_block, 'tagnr', p_tagnr, 'pi', p_pi,
                                  'datum', to_char(v_datum, 'YYYY-MM-DD'), 'baustelle', nullif(v_titel, ''),
                                  'funktion', nullif(v_code, ''), 'uhrzeit', nullif(v_uhr, ''), 'stunden', v_std),
    'optionen', v_opt, 'weitere', v_weiter, 'ausgeschlossen', v_aus);
end;
$$;
revoke all on function public.zwilling_ersatz_optionen(text, int, int, int) from public, anon;
grant execute on function public.zwilling_ersatz_optionen(text, int, int, int) to authenticated, service_role;

create or replace function public.zwilling_ersatz_fuer_fakt(p_fakt text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_f    public.zwilling_fakten%rowtype;
  v_tag  date;
  v_wt   text;
  v_roh  text;
  v_w    jsonb;
  v_mon  date;
  v_d    int;
  v_b    record;
  v_r    record;
begin
  perform public.zwilling_leitstand_garde();
  if not public.zwilling_q6_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if coalesce(p_fakt, '') = '' or char_length(p_fakt) > 200 then raise exception 'Ungültige Angabe' using errcode = '22023'; end if;
  select * into v_f from public.zwilling_fakten where id = p_fakt;
  if not found or v_f.regel is distinct from 'ausfall' or v_f.objekt_art is distinct from 'schicht' then
    return jsonb_build_object('grund', 'kein_ausfall', 'optionen', '[]'::jsonb);
  end if;
  v_tag := coalesce(v_f.frist, case when coalesce(v_f.daten ->> 'tag', '') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then (v_f.daten ->> 'tag')::date end);
  if v_tag is null then return jsonb_build_object('grund', 'zelle_unbekannt', 'optionen', '[]'::jsonb); end if;
  -- les semaines candidates : plan:index ∪ plan_wochen (lundi dans les 7 jours) ; chacune par sa copie plan:week:<tag>
  for v_wt in
    select distinct x from (
      select x #>> '{}' as x from jsonb_array_elements(
        case when (select jsonb_typeof(public.zwilling_q6_json(s.value)) from public.app_state s where s.key = 'plan:index') = 'array'
             then (select public.zwilling_q6_json(s.value) from public.app_state s where s.key = 'plan:index') else '[]'::jsonb end) x
       where jsonb_typeof(x) in ('string', 'number')
      union all
      select pw.tag from public.plan_wochen pw where pw.deleted_at is null and pw.monday between v_tag - 6 and v_tag) q
    where x is not null
  loop
    select s.value into v_roh from public.app_state s where s.key = 'plan:week:' || v_wt;
    continue when v_roh is null;
    v_mon := public._uk_js_berlin_tag(substring(v_roh from '"monday"\s*:\s*"([^"]*)"'));
    continue when v_mon is null or v_tag < v_mon or v_tag > v_mon + 6;
    v_w := public.zwilling_q6_json(v_roh);
    continue when coalesce(jsonb_typeof(v_w), '') <> 'object' or coalesce(jsonb_typeof(v_w -> 'blocks'), '') <> 'array';
    v_d := v_tag - v_mon;
    for v_b in select (n - 1)::int as bi, x from jsonb_array_elements(v_w -> 'blocks') with ordinality b(x, n) loop
      continue when coalesce(jsonb_typeof(v_b.x), '') <> 'object' or coalesce(jsonb_typeof(v_b.x -> 'p'), '') <> 'array';
      for v_r in select (n - 1)::int as pi from jsonb_array_elements(v_b.x -> 'p') with ordinality r(y, n) loop
        if public.zwilling_q6_kurz_hash(v_wt || '|' || v_d || '|b' || v_b.bi || ':t' || v_d || ':p' || v_r.pi) = v_f.objekt_ref then
          return public.zwilling_ersatz_optionen(v_wt, v_b.bi, v_d, v_r.pi) || jsonb_build_object('fakt', v_f.id);
        end if;
      end loop;
    end loop;
  end loop;
  return jsonb_build_object('grund', 'zelle_unbekannt', 'optionen', '[]'::jsonb, 'fakt', v_f.id);
end;
$$;
revoke all on function public.zwilling_ersatz_fuer_fakt(text) from public, anon;
grant execute on function public.zwilling_ersatz_fuer_fakt(text) to authenticated, service_role;

-- Les Ausfälle ouverts, leurs trois options chacun : ce que lit le Leitstand (au plus 5, les plus proches d'abord ;
-- une Schicht passée n'est plus à remplacer). Rien n'est écrit.
create or replace function public.zwilling_ersatz_offene()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
begin
  perform public.zwilling_leitstand_garde();
  if not public.zwilling_q6_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('fakt', f.id, 'frist', f.frist, 'ergebnis', public.zwilling_ersatz_fuer_fakt(f.id))
                                    order by f.frist nulls last, f.erste_am, f.id)
                     from (select z.id, z.frist, z.erste_am from public.zwilling_fakten z
                            where z.regel = 'ausfall' and z.objekt_art = 'schicht' and z.offen
                              and (z.frist is null or z.frist >= v_heute)
                            order by z.frist nulls last, z.erste_am, z.id limit 5) f), '[]'::jsonb);
end;
$$;
revoke all on function public.zwilling_ersatz_offene() from public, anon;
grant execute on function public.zwilling_ersatz_offene() to authenticated, service_role;
