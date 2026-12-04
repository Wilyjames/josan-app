-- =============================================================================
-- 20261204200320 · NETZ — LA PROPOSITION « ALLES AUF STUFE 3 AUSSER LOHN UND GELD » (M10-A3, 04.12, lot T14 ; clé netz:stufe3_vorschlag_1204).
-- BROUILLON M10 — POSÉ PAR M3 SEULEMENT. Prérequis : 20261204200300, 20261204200310 (ce lot), 20261204200000 (lot T0),
-- 20261201003700 (netz_steuerung_anwenden / _zurueck en vigueur), 20261202000520.
--
-- LA DÉCISION (la propriétaire, 04.12) : « Tout doit se faire le plus automatique possible, au niveau 3. Sauf la paie. » ;
--   « L'argent reste ≤ 1. » → une PROPOSITION « tout au niveau 3 sauf Lohn et Geld », que la Leitung applique par
--   « Übernehmen », versionnée et annulable. Le jumeau n'écrit jamais ; le serveur fait foi (liste blanche).
-- ÉTAT : depuis la décision du 02.12 le défaut est 3 ; ce qui reste SOUS 3 sans être Lohn ni Geld, ce sont les LIGNES
--   plus précises de netz_motor_stufen (Ablauf / étape / signal, niveau 1 ou 2). La proposition = remonter CES lignes à 3.
-- UNE CLÉ read_from NEUVE, AUS (absente) : netz:stufe3_vorschlag_1204 (serveur ET client). AUS : les trois RPC répondent
--   55000 AVANT toute lecture ; rien d'autre n'existe (aucune fonction existante n'est redéfinie ici).
-- LES RPC (authenticated ; au serveur : la Leitung seule, netz_steuerung_leitung → 42501 / 55000) :
--   · netz_stufe3_vorschlag() — LECTURE : { version, stand, stufen (la liste à écrire : chaque ligne 1 ou 2 dont l'élément
--     n'est ni Lohn, ni Geld / Kunde, ni « neu » → 3), aenderungen (von → 3), bleibt (chaque ligne < 3 non proposée, avec son
--     motif : lohn, geld, kunde, neu, aus = niveau 0 voulu à la main, kennung), zaehlung (les étapes du catalogue par motif
--     et par niveau effectif), grundeinstellung (stufe_max, stufen_standard : montrés, JAMAIS changés ici), letzte }.
--   · netz_stufe3_vorschlag_uebernehmen(p_stand, p_grund, p_version, p_simulation) — « Übernehmen » : la liste est
--     RECALCULÉE au serveur (le client n'envoie aucune ligne) ; PT409 si la version des réglages ou la proposition ont
--     changé ; 22023 sans motif (3–280) ou s'il n'y a rien à changer ; puis le chemin EXISTANT de la Steuerung, tel quel :
--     netz_steuerung_anwenden('{}', liste, « Stufe-3-Vorschlag: » || motif, version, simulation) — simulation annoncée de
--     la même personne, du même réglage, sur l'état actuel (55000 sinon), déclencheur et garde de netz_motor_stufe_setzen
--     (paie ≤ 1, « neu » ≤ 1), UNE version dans netz_steuerung_versionen.
--   · netz_stufe3_vorschlag_zuruecksetzen(p_grund, p_version) — « Zurücksetzen » en un clic : la DESCENTE exacte de la
--     dernière proposition reprise (seules ses lignes encore à 3 reviennent au niveau de l'instantané d'avant ; une version
--     « zurueck »). PAS netz_steuerung_zurueck : sous la décision du 02.12 il plafonnerait le défaut à 1 (R5) et poserait
--     une ligne Lohn à 0 (voir ⑥).
--   Les niveaux par défaut (stufen_standard, stufe_max, testmodus) ne sont JAMAIS touchés par la proposition : une pause
--   voulue (« Automatik pausieren ») n'est pas levée par elle. Une ligne au niveau 0 (« Aus », voulu à la main) non plus.
-- NEUVES : netz_stufe3_vorschlag_an(), netz_stufe3_grund(text,text), netz_stufe3_vorschlag_plan() — service_role seul ;
--   netz_stufe3_vorschlag(), netz_stufe3_vorschlag_uebernehmen(text,text,int,uuid), netz_stufe3_vorschlag_zuruecksetzen(text,int)
--   — authenticated.
-- PAIE : rien lu, rien changé ; une ligne Lohn n'est jamais proposée, et le déclencheur la plafonnerait de toute façon.
-- Aucune table. 0 DELETE. search_path '', SECURITY DEFINER.
-- Inverse : supabase/rollback/20261204200320_netz_stufe3_vorschlag_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé).
-- Fiche : docs/schalter/netz-stufe3-vorschlag-1204.md · Banc : src/lib/zwilling/__tests__/netz-stufe3-vorschlag-1204-pglite.test.js
-- =============================================================================

-- ① la clé ------------------------------------------------------------------------------------------------------------
create or replace function public.netz_stufe3_vorschlag_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'netz:stufe3_vorschlag_1204' from public.app_config where key='read_from'),'') = 'an';
$$;
revoke all on function public.netz_stufe3_vorschlag_an() from public, anon, authenticated;
grant execute on function public.netz_stufe3_vorschlag_an() to service_role;

-- ② pourquoi un élément ne monte PAS à 3 : lohn, geld, kunde, neu — ou null (il peut) ; les mêmes juges que le moteur ------
create or replace function public.netz_stufe3_grund(p_art text, p_element text)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_s text;
  v_a text := case when p_art in ('ablauf', 'schritt') then split_part(p_element, '#', 1) end;
  v_n int := case when p_art = 'schritt' and split_part(p_element, '#', 2) ~ '^[1-8]$' then split_part(p_element, '#', 2)::int end;
  v_g text := case when p_art = 'signal' then p_element end;
  v_geld boolean;
begin
  if p_art is null or p_art not in ('ablauf', 'schritt', 'signal') or p_element is null or (p_art = 'schritt' and v_n is null) then
    return 'neu';
  end if;
  v_s := public.netz_motor_schutz_element(p_art, p_element);
  if v_s = 'paie' then return 'lohn'; end if;
  if v_s = 'neu' then return 'neu'; end if;
  v_geld := coalesce(v_s in ('geld', 'kunde'), false)
            or (left(public.netz_schutz_cache(false), 1) = 't' and public.netz_geld_stufe1_klasse(v_a, v_n, v_g));   -- la règle du lot T0, que sa clé soit AN ou non : l'argent n'est jamais proposé
  if v_geld and public.netz_kunde_stufe3_tx() then
    v_geld := public.netz_kunde_stufe3_geld(v_a, v_n, v_g, v_s);
  end if;
  if v_geld then
    return case when v_s = 'kunde' and not public.netz_kunde_stufe3_geld(v_a, v_n, v_g, v_s) then 'kunde' else 'geld' end;
  end if;
  return null;
end;
$$;
revoke all on function public.netz_stufe3_grund(text, text) from public, anon, authenticated;
grant execute on function public.netz_stufe3_grund(text, text) to service_role;

-- ③ le plan : la liste blanche du serveur ---------------------------------------------------------------------------------
create or replace function public.netz_stufe3_vorschlag_plan()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  r jsonb;
begin
  with z as materialized (
    select s.art, s.element, s.aktion, s.stufe, public.netz_stufe3_grund(s.art, s.element) g,
           (s.element ~ '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}') k
      from public.netz_motor_stufen s where s.stufe < 3),
  y as materialized (
    select public.netz_stufe3_grund('schritt', a.id || '#' || (s ->> 'nr')) g,
           (public.netz_motor_stufe('weitergeben', a.id, (s ->> 'nr')::int, null, false) ->> 'stufe')::int st
      from public.tagesbericht_ablaeufe a
     cross join lateral jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
     where a.archiviert_am is null and (s ->> 'nr') ~ '^[1-8]$')
  select jsonb_build_object(
    'stufen', coalesce((select jsonb_agg(jsonb_build_object('art', z.art, 'element', z.element, 'aktion', z.aktion, 'stufe', 3)
                                         order by z.art, z.element, z.aktion) from z where z.stufe > 0 and z.g is null and not z.k), '[]'::jsonb),
    'aenderungen', coalesce((select jsonb_agg(jsonb_build_object('art', z.art, 'element', z.element, 'aktion', z.aktion, 'von', z.stufe, 'auf', 3)
                                         order by z.art, z.element, z.aktion) from z where z.stufe > 0 and z.g is null and not z.k), '[]'::jsonb),
    'bleibt', coalesce((select jsonb_agg(jsonb_build_object('art', z.art, 'element', case when z.k then null else z.element end, 'aktion', z.aktion,
                                         'stufe', z.stufe, 'grund', case when z.g is not null then z.g when z.stufe = 0 then 'aus' else 'kennung' end)
                                         order by z.art, z.element, z.aktion) from z where not (z.stufe > 0 and z.g is null and not z.k)), '[]'::jsonb),
    'zaehlung', (select jsonb_build_object('schritte', count(*), 'lohn', count(*) filter (where y.g = 'lohn'),
                   'geld', count(*) filter (where y.g = 'geld'), 'kunde', count(*) filter (where y.g = 'kunde'),
                   'neu', count(*) filter (where y.g = 'neu'), 'frei', count(*) filter (where y.g is null),
                   'jetzt_3', count(*) filter (where y.st >= 3), 'jetzt_2', count(*) filter (where y.st = 2),
                   'jetzt_1', count(*) filter (where y.st = 1), 'jetzt_0', count(*) filter (where y.st = 0),
                   'frei_unter_3', count(*) filter (where y.g is null and y.st < 3)) from y))
    into r;
  return r;
end;
$$;
revoke all on function public.netz_stufe3_vorschlag_plan() from public, anon, authenticated;
grant execute on function public.netz_stufe3_vorschlag_plan() to service_role;

-- ④ LECTURE de la proposition (Leitung) ----------------------------------------------------------------------------------
create or replace function public.netz_stufe3_vorschlag()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid;
  v_version int;
  w jsonb;
  p jsonb;
begin
  if not public.netz_stufe3_vorschlag_an() then
    raise exception 'Der Vorschlag „Alles auf Stufe 3 außer Lohn und Geld“ ist ausgeschaltet (netz:stufe3_vorschlag_1204)' using errcode = '55000';
  end if;
  v_wer := public.netz_steuerung_leitung();   -- 42501 : pas la Leitung ; 55000 : Steuerung éteinte
  if not (left(public.netz_schutz_cache(false), 1) = 't' and public.netz_echt_alles_tx()) then
    raise exception 'Erst die Entscheidung „Stufe 3 für alle Abläufe“ anwenden (netz:echt_alles_1202, netz:schutz_erweitert_1202)' using errcode = '55000';
  end if;
  select e.version into v_version from public.netz_motor_einstellungen e where e.id = 1;
  w := public.netz_motor_werte();
  p := public.netz_stufe3_vorschlag_plan();
  return p || jsonb_build_object('an', true, 'version', v_version,
    'stand', md5(coalesce(v_version, 0)::text || '|' || (p -> 'stufen')::text),
    'grundeinstellung', jsonb_build_object('stufe_max', w -> 'stufe_max', 'stufen_standard', w -> 'stufen_standard', 'testmodus', w -> 'testmodus'),
    'schalter', jsonb_build_object('paie_schritt', public.netz_paie_schritt_an() and public.netz_geld_stufe1_an(), 'geld_stufe1', public.netz_geld_stufe1_an(), 'kunde_stufe3', public.netz_kunde_stufe3_an()),
    'letzte', (select jsonb_build_object('version', v.version, 'vorher', v.version - 1, 'am', v.geaendert_am, 'gilt', v.version = v_version)
                 from public.netz_steuerung_versionen v
                where v.art = 'anwenden' and v.grund like 'Stufe-3-Vorschlag: %' order by v.version desc limit 1));
end;
$$;
revoke all on function public.netz_stufe3_vorschlag() from public, anon;
grant execute on function public.netz_stufe3_vorschlag() to authenticated, service_role;

-- ⑤ « Übernehmen » : la liste RECALCULÉE au serveur, écrite par le chemin EXISTANT de la Steuerung ----------------------------
create or replace function public.netz_stufe3_vorschlag_uebernehmen(p_stand text, p_grund text, p_version int, p_simulation uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid;
  v_version int;
  v_grund text := btrim(coalesce(p_grund, ''));
  p jsonb;
  r jsonb;
begin
  if not public.netz_stufe3_vorschlag_an() then
    raise exception 'Der Vorschlag „Alles auf Stufe 3 außer Lohn und Geld“ ist ausgeschaltet (netz:stufe3_vorschlag_1204)' using errcode = '55000';
  end if;
  v_wer := public.netz_steuerung_leitung();
  if not (left(public.netz_schutz_cache(false), 1) = 't' and public.netz_echt_alles_tx()) then
    raise exception 'Erst die Entscheidung „Stufe 3 für alle Abläufe“ anwenden (netz:echt_alles_1202, netz:schutz_erweitert_1202)' using errcode = '55000';
  end if;
  if length(v_grund) not between 3 and 280 then
    raise exception 'Grund fehlt (3–280 Zeichen)' using errcode = '22023';
  end if;
  select e.version into v_version from public.netz_motor_einstellungen e where e.id = 1 for update;
  if p_version is distinct from v_version then
    raise exception 'Einstellungen inzwischen geändert (Version %)', v_version using errcode = 'PT409';
  end if;
  p := public.netz_stufe3_vorschlag_plan();
  if p_stand is distinct from md5(coalesce(v_version, 0)::text || '|' || (p -> 'stufen')::text) then
    raise exception 'Der Vorschlag hat sich geändert — bitte neu laden und erneut simulieren' using errcode = 'PT409';
  end if;
  if jsonb_array_length(p -> 'stufen') = 0 then
    raise exception 'Keine Änderung: außer Lohn und Geld steht nichts unter Stufe 3' using errcode = '22023';
  end if;
  r := public.netz_steuerung_anwenden('{}'::jsonb, p -> 'stufen', 'Stufe-3-Vorschlag: ' || v_grund, p_version, p_simulation);
  return jsonb_build_object('version', r -> 'version', 'vorher', v_version, 'angehoben', jsonb_array_length(p -> 'stufen'));
end;
$$;
revoke all on function public.netz_stufe3_vorschlag_uebernehmen(text, text, int, uuid) from public, anon;
grant execute on function public.netz_stufe3_vorschlag_uebernehmen(text, text, int, uuid) to authenticated, service_role;

-- ⑥ « Zurücksetzen » : la DESCENTE exacte de la dernière proposition reprise, en un clic ------------------------------------
--    Pourquoi pas netz_steuerung_zurueck : sous la décision du 02.12 il plafonne le défaut global à 1 (R5) quand la version
--    visée n'est pas celle d'avant la décision, et il pose une ligne Lohn à 0 (banc : abwesenheit_ersatz#1 1 → 0) — il
--    défairait plus que la proposition. Ici : seules les lignes que la proposition a montées à 3 ET qui y sont encore
--    redescendent à leur niveau de l'instantané d'avant (netz_steuerung_versionen, version − 1) ; rien d'autre ne bouge
--    (défaut, plafond, testmodus, Lohn, argent, lignes à 0). Une descente : sans simulation (la règle de la Steuerung).
--    Écriture par le chemin existant : jeton de la Steuerung, netz_motor_stufe_setzen (gardes, déclencheur), puis
--    netz_motor_einstellungen_setzen('{}') (une version neuve) et UNE ligne « zurueck » dans netz_steuerung_versionen.
create or replace function public.netz_stufe3_vorschlag_zuruecksetzen(p_grund text, p_version int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid;
  v_grund text := btrim(coalesce(p_grund, ''));
  e public.netz_motor_einstellungen;
  l public.netz_steuerung_versionen;
  t public.netz_steuerung_versionen;
  x jsonb;
  v_von int;
  v_ist int;
  v_plan jsonb := '[]'::jsonb;
  v_neu int;
begin
  if not public.netz_stufe3_vorschlag_an() then
    raise exception 'Der Vorschlag „Alles auf Stufe 3 außer Lohn und Geld“ ist ausgeschaltet (netz:stufe3_vorschlag_1204)' using errcode = '55000';
  end if;
  v_wer := public.netz_steuerung_leitung();
  if length(v_grund) not between 3 and 280 then
    raise exception 'Grund fehlt (3–280 Zeichen)' using errcode = '22023';
  end if;
  v_grund := left('Stufe-3-Vorschlag: Zurücksetzen — ' || v_grund, 300);
  select * into e from public.netz_motor_einstellungen where id = 1 for update;
  if p_version is distinct from e.version then
    raise exception 'Einstellungen inzwischen geändert (Version %)', e.version using errcode = 'PT409';
  end if;
  select * into l from public.netz_steuerung_versionen v
   where v.version = e.version and v.art = 'anwenden' and v.grund like 'Stufe-3-Vorschlag: %';
  if l.version is null then
    raise exception 'Nichts zurückzusetzen: die geltende Version ist kein übernommener Vorschlag' using errcode = '22023';
  end if;
  select * into t from public.netz_steuerung_versionen v where v.version = l.version - 1;
  if t.version is null or jsonb_typeof(t.stufen) is distinct from 'array' then
    raise exception 'Version % hat keine Momentaufnahme der Steuerung', l.version - 1 using errcode = '22023';
  end if;
  for x in select y from jsonb_array_elements(case when jsonb_typeof(l.simuliert_stufen) = 'array' then l.simuliert_stufen else '[]'::jsonb end) y loop
    v_von := (select (z ->> 'stufe')::int from jsonb_array_elements(t.stufen) z
               where z ->> 'art' = x ->> 'art' and z ->> 'element' = x ->> 'element' and z ->> 'aktion' = x ->> 'aktion' limit 1);
    v_ist := (select ms.stufe from public.netz_motor_stufen ms
               where ms.art = x ->> 'art' and ms.element = x ->> 'element' and ms.aktion = x ->> 'aktion');
    if v_von is not null and v_ist is not null and v_von < v_ist then
      v_plan := v_plan || jsonb_build_object('art', x ->> 'art', 'element', x ->> 'element', 'aktion', x ->> 'aktion', 'stufe', v_von);
    end if;
  end loop;
  if jsonb_array_length(v_plan) = 0 then
    raise exception 'Keine Änderung: keine Zeile des Vorschlags steht noch höher als vorher' using errcode = '22023';
  end if;
  perform public.netz_steuerung_ausgangslage();
  for x in select y from jsonb_array_elements(v_plan) y loop
    perform public.netz_steuerung_freigabe_geben('stufe');
    perform public.netz_motor_stufe_setzen(x ->> 'art', x ->> 'element', x ->> 'aktion', (x ->> 'stufe')::int, v_grund);
  end loop;
  perform public.netz_steuerung_freigabe_geben('einstellungen');
  v_neu := (public.netz_motor_einstellungen_setzen('{}'::jsonb, v_grund, e.version) ->> 'version')::int;
  insert into public.netz_steuerung_versionen (version, art, werte, stufen, zurueck_auf, grund, geaendert_von)
  values (v_neu, 'zurueck', public.netz_motor_werte(), public.netz_steuerung_stufen_jetzt(), t.version, v_grund, v_wer);
  return jsonb_build_object('version', v_neu, 'zurueck_auf', t.version, 'gesenkt', jsonb_array_length(v_plan));
end;
$$;
revoke all on function public.netz_stufe3_vorschlag_zuruecksetzen(text, int) from public, anon;
grant execute on function public.netz_stufe3_vorschlag_zuruecksetzen(text, int) to authenticated, service_role;
