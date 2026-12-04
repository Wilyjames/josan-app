-- =============================================================================
-- 20261204200310 · NETZ — « KUNDE » NON PLAFONNÉ, CLÉ À PART (M10-A3, 04.12, lot T14 ; clé serveur netz:kunde_stufe3_1204).
-- BROUILLON M10 — POSÉ PAR M3 SEULEMENT. Prérequis : 20261204200000 (lot T0 : netz_motor_stufe et netz_geld_stufe1_verlauf en
-- vigueur), 20261202000480 (netz_schutz_wortliste, netz_schutz_cache).
--
-- POURQUOI : le lot T0 (clé netz:geld_stufe1_1204) plafonne à 1 « geld » ET « kunde » (148 étapes du catalogue). L'analyse de
--   la Verteilung (décision M10 n° 5, validation déléguée par la propriétaire) limite le plafond à l'ARGENT (107 étapes) :
--   « kunde n'est plus plafonné ». Ce point est une QUESTION À LA PROPRIÉTAIRE : il vit sous SA clé, AUS, à part.
-- UNE CLÉ read_from NEUVE, AUS (absente) : netz:kunde_stufe3_1204. Elle ne joue que si netz:geld_stufe1_1204 est AN (sinon
--   « kunde » n'est pas plafonné du tout par T0). AUS = netz_motor_stufe et netz_geld_stufe1_verlauf de T0 À L'OCTET
--   (corps de 20261204200000 + lignes « -- lot T14 » sans effet).
-- SOUS LA CLÉ AN : un geste que T0 plafonnait reste plafonné (≤ 1, darf_3 faux) si le juge rend « geld », OU si un de ses
--   sujets (Ablauf, étape, signal) est classé « geld » par l'Einstufung (empreinte vivante), OU si son texte (id et nom de
--   l'Ablauf, fonction et titre de l'étape — de toutes les étapes pour un geste d'Ablauf —, signal) porte un mot d'ARGENT
--   (le bloc « geld » de netz_schutz_wortliste, recopié à l'octet : « Rechnung bezahlen », « Mahnung … Zahlung » restent
--   ≤ 1). Seul « kunde » SANS argent n'est plus plafonné. La paie, « neu » et les autres classes : inchangés.
-- LE JUMEAU : netz_geld_stufe1_verlauf porte kunde_frei = true et la liste des sujets « geld » seuls ; reglerSimulation
--   (geldGeste) plafonne encore « kunde » tant que sa ligne n'est pas adaptée (fichier d'un autre lot) : le jumeau est alors
--   PLUS STRICT que le moteur. NE PAS ALLUMER cette clé avant la décision de la propriétaire ET la ligne du jumeau.
-- NEUVES : netz_kunde_stufe3_an(), _tx(), netz_kunde_stufe3_geldwort(text), netz_kunde_stufe3_geld(text,int,text,text) —
--   service_role seul. PAIE : rien lu, rien changé. search_path '', SECURITY DEFINER, droits réémis À L'IDENTIQUE. 0 DELETE.
-- Inverse : supabase/rollback/20261204200310_netz_kunde_stufe3_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé).
-- Fiche : docs/schalter/netz-kunde-stufe3-1204.md · Banc : src/lib/zwilling/__tests__/netz-paie-schritt-1204-pglite.test.js
-- =============================================================================

-- ① la clé ------------------------------------------------------------------------------------------------------------
create or replace function public.netz_kunde_stufe3_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'netz:kunde_stufe3_1204' from public.app_config where key='read_from'),'') = 'an';
$$;
revoke all on function public.netz_kunde_stufe3_an() from public, anon, authenticated;
grant execute on function public.netz_kunde_stufe3_an() to service_role;

-- la clé, UNE lecture par instruction (tampon : l'instant de l'instruction + les écritures de la transaction sur app_config —
-- la règle de netz_geld_stufe1_tx, 20261204200000) ; compteur du banc : josan.netz_kunde_stufe3_lesungen
create or replace function public.netz_kunde_stufe3_tx()
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_ac regclass := to_regclass('public.app_config');
  v_c text := coalesce(current_setting('josan.netz_kunde_stufe3', true), '');
  v_stempel text;
  r boolean;
begin
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text;
  if split_part(v_c, '#', 1) = v_stempel and split_part(v_c, '#', 2) in ('t', 'f') then
    return split_part(v_c, '#', 2) = 't';
  end if;
  r := coalesce(public.netz_kunde_stufe3_an(), false);
  perform set_config('josan.netz_kunde_stufe3_lesungen', (coalesce(nullif(current_setting('josan.netz_kunde_stufe3_lesungen', true), ''), '0')::int + 1)::text, true);
  perform set_config('josan.netz_kunde_stufe3', v_stempel || '#' || case when r then 't' else 'f' end, true);
  return r;
end;
$$;
revoke all on function public.netz_kunde_stufe3_tx() from public, anon, authenticated;
grant execute on function public.netz_kunde_stufe3_tx() to service_role;

-- ② un mot d'ARGENT dans le texte (le bloc « geld » de netz_schutz_wortliste, 20261202000480, à l'octet — le banc compare)
create or replace function public.netz_kunde_stufe3_geldwort(p_text text)
returns boolean
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  v text := lower(coalesce(p_text, ''));
begin
  v := replace(replace(replace(replace(v, 'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss');
  v := replace(replace(replace(v, 'Ä', 'ae'), 'Ö', 'oe'), 'Ü', 'ue');
  v := replace(replace(v, 'projekt_altlasten_steuer', 'projekt_altlasten'), 'bilanz_eingang', 'eingang');
  if v ~ '(zahlung|ueberweis|rueckzahl|auszahl|erstatt|bezahl|kaution|tank|strafzettel|bussgeld|koste[n]|bestellung|einkauf|finanzamt|praemie|(ein|nach|voraus)zahl)'
     or v ~ 'auslage(?!rung)'
     or v ~ 'steuer(?!ung|te?([^a-z]|$)|ten([^a-z]|$)|geraet|ventil|kabel|einheit|leitung|schrank|spannung|signal|knueppel|modul|programm|kreis|block|elektronik)'
     or v ~ '(^|[^a-z])(ge)?zahl(en|t)([^a-z]|$)' or v ~ 'zuschla[g](?!stoff)'
     or v ~ '(lastschrift|buergschaft|ustva|ust-va|voranmeldung|elster|skonto|kasse(?!tte)|rueckforder|zahllauf|beitrag|beitraeg|darlehen|gebuehr)'
     or v ~ '(^|[^a-z])(sepa|ust|bwa|aval)([^a-z]|$)' then
    return true;
  end if;
  return false;
end;
$$;
revoke all on function public.netz_kunde_stufe3_geldwort(text) from public, anon, authenticated;
grant execute on function public.netz_kunde_stufe3_geldwort(text) to service_role;

-- ③ le geste touche-t-il l'ARGENT (sans compter « kunde » seul) ? -----------------------------------------------------
create or replace function public.netz_kunde_stufe3_geld(p_ablauf text, p_nr int, p_signal text, p_schutz text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_a public.tagesbericht_ablaeufe;
  v_text text := coalesce(p_ablauf, '') || ' ' || coalesce(p_signal, '');
begin
  if p_schutz = 'geld' then
    return true;
  end if;
  perform public.netz_schutz_cache(true);
  if (p_ablauf is not null and coalesce(current_setting('josan.nsk_' || md5('ablauf:' || p_ablauf), true), '') = 'geld')
     or (p_ablauf is not null and p_nr is not null
         and coalesce(current_setting('josan.nsk_' || md5('schritt:' || p_ablauf || '#' || p_nr::text), true), '') = 'geld')
     or (p_signal is not null and coalesce(current_setting('josan.nsk_' || md5('signal:' || p_signal), true), '') = 'geld') then
    return true;
  end if;
  if p_ablauf is not null then
    select * into v_a from public.tagesbericht_ablaeufe a where a.id = p_ablauf;
    if v_a.id is null then
      return true;   -- modèle illisible : dans le doute, de l'argent
    end if;
    v_text := v_text || ' ' || coalesce(v_a.name, '') || ' '
      || coalesce((select string_agg(coalesce(s ->> 'funktion_id', '') || ' ' || coalesce(s ->> 'titel', ''), ' ')
                     from jsonb_array_elements(case when jsonb_typeof(v_a.schritte) = 'array' then v_a.schritte else '[]'::jsonb end) s
                    where p_nr is null or (s ->> 'nr') = p_nr::text), '');
  end if;
  return public.netz_kunde_stufe3_geldwort(v_text);
end;
$$;
revoke all on function public.netz_kunde_stufe3_geld(text, int, text, text) from public, anon, authenticated;
grant execute on function public.netz_kunde_stufe3_geld(text, int, text, text) to service_role;

-- ④ netz_motor_stufe : le corps EN VIGUEUR (20261204200000, lot T0) + une ligne « -- lot T14 » ----------------------------
create or replace function public.netz_motor_stufe(p_aktion text, p_ablauf text, p_nr int, p_signal text, p_simulation boolean default false)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  w jsonb := public.netz_motor_werte();
  v_null boolean;
  v_st int;
  v_gewollt int;
  v_schutz text;
  v_max int;
  v_standard boolean := false;   -- M9 (02.12) netz-echt-anwenden (F2) : niveau tiré du défaut global (hier : —)
  v_cache text := public.netz_schutz_cache(false);   -- M9 (02.12) netz-schutz-erweitert : read_from lu une fois par instruction (hier : —)
  v_alles boolean;   -- M9 (02.12) netz-echt-alles : la décision « tous les Abläufe » en vigueur, lue (cache de la transaction) pour un geste sous garde-fou seulement (hier : —)
  v_geld boolean;   -- lot T0 (04.12) netz:geld_stufe1_1204 : le geste touche l'argent (geld / kunde) — calculé sous la clé AN seulement (hier : —)
begin
  select bool_or(s.stufe = 0) into v_null from public.netz_motor_stufen s
   where s.aktion in (p_aktion, 'alle')
     and ((s.art = 'ablauf' and s.element = p_ablauf)
       or (s.art = 'schritt' and p_nr is not null and s.element = p_ablauf || '#' || p_nr::text)
       or (s.art = 'signal' and s.element = p_signal));
  if coalesce(v_null, false) then
    v_st := 0;
  else
    select s.stufe into v_st from public.netz_motor_stufen s
     where s.aktion in (p_aktion, 'alle')
       and ((s.art = 'ablauf' and s.element = p_ablauf)
         or (s.art = 'schritt' and p_nr is not null and s.element = p_ablauf || '#' || p_nr::text)
         or (s.art = 'signal' and s.element = p_signal))
     order by case s.art when 'signal' then 0 when 'schritt' then 1 else 2 end, (s.aktion = 'alle')
     limit 1;
    if v_st is null then
      v_st := case when jsonb_typeof(w #> array['stufen_standard', p_aktion]) = 'number'
                   then greatest(0, least(case when (w #>> array['stufen_standard', p_aktion])::numeric::int > 1 then case when public.netz_echt_frei_tx() then 3 else 1 end else 1 end, (w #>> array['stufen_standard', p_aktion])::numeric::int)) else 1 end;   -- M9 (02.12) netz-echt-anwenden R3 : la condition lue UNE fois par transaction (netz_echt_frei_tx, cache set_config local) (hier : netz_echt_standard_frei() à chaque élément)
      v_standard := true;   -- M9 (02.12) netz-echt-anwenden (F2) : la valeur vient du défaut global, pas d'une ligne (hier : —)
    end if;
  end if;
  v_gewollt := v_st;
  v_max := case when jsonb_typeof(w -> 'stufe_max') = 'number' then greatest(0, least(3, (w ->> 'stufe_max')::numeric::int)) else 1 end;
  v_st := least(v_st, v_max);
  -- la simulation (mode test) montre ce que les niveaux PROPOSÉS feraient : elle ne lit pas la clé ; le réel, si
  if not coalesce(p_simulation, false) and not (case when left(v_cache, 1) = 't' then substr(v_cache, 2, 1) = 't' else public.netz_motor_schalter('netz:stufen_1201') end) then   -- M9 (02.12) netz-schutz-erweitert : sous AN, la clé netz:stufen_1201 vient du cache de l'instruction (hier : netz_motor_schalter à chaque appel)
    v_st := least(v_st, 1);
  end if;
  v_schutz := public.netz_motor_schutz(p_ablauf, p_nr, p_signal);
  if v_schutz is not null then v_alles := public.netz_echt_alles_tx(); end if;   -- M9 (02.12) netz-echt-alles (hier : —)
  if v_schutz = 'paie' then
    v_st := case when v_alles then least(v_st, 1) else 0 end;   -- M9 (02.12) netz-echt-alles : sous la décision « tous les Abläufe », la paie au niveau 1 (le moteur propose, la Leitung décide) ; sinon 0 (M9 (01.12) R4) (hier : 0)
  elsif v_schutz is not null and (not v_alles or v_schutz = 'neu') then   -- M9 (02.12) netz-echt-alles : sous la décision, les autres garde-fous (et « extra ») ne plafonnent plus ; relecture M3 n° 6 (A) : « neu » (non classé) reste ≤ 1 (hier : « neu » sans plafond sous la décision)
    v_st := least(v_st, 1);
  end if;
  if v_schutz is distinct from 'paie' and public.netz_geld_stufe1_tx() then   -- lot T0 (04.12) : décision de la propriétaire « Argent ≤ niveau 1 », clé netz:geld_stufe1_1204 AN seulement ; la paie garde sa règle ci-dessus (hier : —)
    v_geld := coalesce(v_schutz in ('geld', 'kunde'), false) or (left(v_cache, 1) = 't' and public.netz_geld_stufe1_klasse(p_ablauf, p_nr, p_signal));   -- lot T0 : le juge rend geld / kunde, OU l'Einstufung (empreinte vivante) classe l'Ablauf, l'étape ou le signal geld / kunde
    if v_geld and public.netz_kunde_stufe3_tx() then v_geld := public.netz_kunde_stufe3_geld(p_ablauf, p_nr, p_signal, v_schutz); end if;   -- lot T14 (04.12) netz:kunde_stufe3_1204 : sous CETTE clé seulement, « kunde » seul (Rechnung, Angebot, Nachtrag, LN … sans mot ni classe d'argent) n'est plus plafonné par le lot T0 ; l'argent (juge geld, sujet classé geld, mot d'argent) reste ≤ 1 (hier : —)
    if v_geld then v_st := least(v_st, 1); end if;   -- lot T0 : ≤ 1, que netz:echt_alles_1202 soit en vigueur ou non
  end if;   -- lot T0
  if v_standard and v_st > 1 and not (left(v_cache, 1) = 't' and v_schutz is null) and not coalesce(v_alles, false) then   -- M9 (02.12) netz-echt-anwenden (F2, décision M3) : le défaut 3 de la décision ne vaut QUE pour un geste darf_3 (clé netz:schutz_erweitert_1202 AN, classé « frei », aucun mot §7) ; tout autre — non classé (« neu »), clé AUS — reste à 1, la paie à 0 (hier : —)
    v_st := least(v_st, 1);   -- M9 (02.12) netz-echt-alles : sous la décision « tous les Abläufe », le défaut 3 vaut pour tout élément (hier : darf_3 seul)
  end if;
  if v_geld and left(v_cache, 1) = 't' then   -- lot T0 : darf_3 faux pour l'argent (hier : —)
    return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz, 'darf_3', false);   -- lot T0
  end if;   -- lot T0
  if left(v_cache, 1) = 't' then   -- M9 (02.12) netz-schutz-erweitert : sous AN, darf_3 = classé « frei » et aucun mot §7 (hier : —)
    return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz, 'darf_3', v_schutz is null or (v_schutz not in ('paie', 'neu') and coalesce(v_alles, false)));   -- M9 (02.12) netz-echt-alles : sous la décision, tout sauf la paie peut monter à 3 (hier : v_schutz is null)
  end if;
  return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz);
end;
$$;
revoke all on function public.netz_motor_stufe(text, text, int, text, boolean) from public, anon, authenticated;
grant execute on function public.netz_motor_stufe(text, text, int, text, boolean) to service_role;

-- ⑤ netz_geld_stufe1_verlauf : le corps EN VIGUEUR (20261204200000, lot T0) + les lignes « -- lot T14 » -------------------
create or replace function public.netz_geld_stufe1_verlauf(p_salz text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if public.netz_geld_stufe1_an() and public.netz_kunde_stufe3_an() then   -- lot T14 (04.12) netz:kunde_stufe3_1204 : les sujets classés « geld » seuls, et le drapeau kunde_frei pour le jumeau (hier : —)
    return jsonb_build_object('geld_stufe1', jsonb_build_object('an', true, 'kunde_frei', true, 'geld', case when left(public.netz_schutz_cache(false), 1) <> 't' then '[]'::jsonb else coalesce((   -- lot T14
      select jsonb_agg(k.art || ':' || case when k.art = 'signal' and k.element ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(k.element, p_salz) else k.element end order by k.art, k.element)   -- lot T14
        from public.netz_schutz_klassen k where coalesce(current_setting('josan.nsk_' || md5(k.art || ':' || k.element), true), '') = 'geld'), '[]'::jsonb) end));   -- lot T14
  end if;   -- lot T14
  if not public.netz_geld_stufe1_an() then
    return '{}'::jsonb;
  end if;
  if left(public.netz_schutz_cache(false), 1) <> 't' then
    return jsonb_build_object('geld_stufe1', jsonb_build_object('an', true, 'geld', '[]'::jsonb));
  end if;
  return jsonb_build_object('geld_stufe1', jsonb_build_object('an', true, 'geld', coalesce((
    select jsonb_agg(k.art || ':' || case when k.art = 'signal' and k.element ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(k.element, p_salz) else k.element end
                     order by k.art, k.element)
      from public.netz_schutz_klassen k
     where coalesce(current_setting('josan.nsk_' || md5(k.art || ':' || k.element), true), '') in ('geld', 'kunde')), '[]'::jsonb)));
end;
$$;
revoke all on function public.netz_geld_stufe1_verlauf(text) from public, anon, authenticated;
grant execute on function public.netz_geld_stufe1_verlauf(text) to service_role;
