-- =============================================================================
-- 20261204200000 · NETZ — L'ARGENT AU NIVEAU 1 AU PLUS (M10, 04.12, lot T0 ; clé serveur netz:geld_stufe1_1204).
-- BROUILLON M10 — POSÉ PAR M3 SEULEMENT (staging puis prod), après sa revue. Plage 20261204200000–20261204200010 (M10).
-- Prérequis : 20261202000520 (netz_motor_stufe en vigueur), 20261202000480 (netz_schutz_cache, Einstufung),
-- 20261204100000 (netz_zwilling_verlauf en vigueur).
--
-- LA DÉCISION (la propriétaire, 04.12, choix « Argent ≤ niveau 1 ») — concept, règle fixe 1 : « Paie et argent : niveau 1
--   au maximum. Le Netz propose, un humain décide. » Depuis 20261202000520 (« tous les Abläufe au niveau 3, seule la paie
--   au niveau 1 »), la classe « geld » montait à 3 sous netz:echt_alles_1202 : le moteur relançait, passait le relais et
--   fermait seul des étapes d'argent. Ce fichier ramène l'argent à ≤ 1 (le moteur propose, la Leitung clique Ja / Nein).
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : netz:geld_stufe1_1204. Garde canonique :
--   coalesce((select value->>'netz:geld_stufe1_1204' from public.app_config where key='read_from'),'') = 'an'
--   AUS = le moteur d'hier À L'OCTET : les deux fonctions redéfinies gardent leur corps en vigueur, plus des lignes
--   « -- lot T0 » sans effet tant que la clé n'est pas « an » (banc : prosrc sans ces lignes = hier ; md5 des niveaux du
--   catalogue et d'un passage du moteur au volume = la base).
--
-- L'ARGENT (sous la clé AN) : un geste (Ablauf, étape, signal) dont
--   · le juge (netz_motor_schutz) rend « geld » ou « kunde » — Rechnung, Mahnung, Angebot, Zahlung d'un client sont de
--     l'argent pour la propriétaire (la garde du lot R, netz_reglage_schutz, traite déjà « kunde » ainsi) ; OU
--   · l'Einstufung (netz_schutz_klassen, empreinte vivante : le cache de 000480, clé netz:schutz_erweitert_1202 AN) classe
--     l'Ablauf, l'étape ou le signal « geld » ou « kunde ». Pourquoi : netz_schutz_klasse_von rend le plus strict des
--     sujets dans l'ordre paie > plan > person > signatur > kunde > geld ; tant que tous plafonnaient à 1, l'ordre ne
--     comptait pas ; depuis 000520 il compte : une étape classée « geld » dans un Ablauf « plan » (fahrzeug#2
--     « Autoversicherung prüfen ») était rendue « plan » et montait à 3. Sous la clé, un sujet d'argent suffit.
--   Le juge ne distingue pas d'autre classe d'argent (classes : paie, plan, person, signatur, kunde, geld, unumkehrbar /
--   irreversibel, extra, neu, frei). La paie garde SA règle (≤ 1 sous la décision, 0 sinon) ; « neu » reste ≤ 1 ;
--   frei, plan, person, signatur, irreversibel, extra : inchangés (aucune décision de la propriétaire à leur sujet).
--
-- CE QUI CHANGE SOUS LA CLÉ AN :
--   ⑤ netz_motor_stufe (corps de 20261202000520 + lignes « -- lot T0 ») : l'argent ≤ 1, que netz:echt_alles_1202 soit en
--     vigueur ou non ; darf_3 = false. Le moteur n'exécute plus rien d'argent : niveau 1 = « vorgeschlagen »
--     (netz_motor_aktion_anlegen) ; un geste déjà « wartet » est rejugé au moment d'agir (netz_motor_ausfuehren 'motor' :
--     < 2 → « vorgeschlagen ») ; une proposition ouverte reste ouverte (netz_vorschlaege_folgen lit netz_motor_stufe :
--     < 3 → « bleibt ») ; le départ ⓔ du moteur exige ≥ 2. Aucune de ces fonctions n'est redéfinie : elles suivent le juge.
--   ⑥ netz_zwilling_verlauf (corps de 20261204100000 + une ligne « -- lot T0 ») : sous la clé AN seulement, la réponse
--     porte geld_stufe1 = { an: true, geld: [« art:élément » classés geld / kunde par l'Einstufung] } (un signal porteur
--     d'uuid pseudonymisé comme vorschlaege.quelle) ; le jumeau (reglerSimulation.stufeVon) applique le même plafond.
--     AUS : la réponse d'hier (aucune clé ajoutée) ; « stand » inchangé dans les deux cas.
--   NEUVES : netz_geld_stufe1_an(), netz_geld_stufe1_tx() (la clé lue une fois par instruction, cache local comme
--     netz_schutz_cache), netz_geld_stufe1_klasse(text, int, text), netz_geld_stufe1_verlauf(text) — service_role seul.
-- NON TOUCHÉS : le déclencheur netz_motor_stufen_schutz et netz_motor_stufe_setzen (une ligne de niveau 3 sur un élément
--   d'argent reste écrite ; le niveau EFFECTIF est plafonné, et revient tel quel clé éteinte) ; netz_reglage_* ;
--   netz_motor_ticken, netz_motor_ausfuehren, netz_motor_aktion_anlegen, netz_vorschlaege_folgen.
-- PAIE : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue ; la paie reste ≤ 1.
-- search_path '', SECURITY DEFINER, droits réémis À L'IDENTIQUE. Aucune table, aucune donnée écrite. 0 DELETE.
-- Inverse : supabase/rollback/20261204200000_netz_geld_stufe1_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé).
-- Fiche : docs/schalter/netz-geld-stufe1-1204.md · Banc : src/lib/zwilling/__tests__/netz-geld-stufe1-1204-pglite.test.js
-- =============================================================================

-- ① la clé ------------------------------------------------------------------------------------------------------------
create or replace function public.netz_geld_stufe1_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'netz:geld_stufe1_1204' from public.app_config where key='read_from'),'') = 'an';
$$;
revoke all on function public.netz_geld_stufe1_an() from public, anon, authenticated;
grant execute on function public.netz_geld_stufe1_an() to service_role;

-- ② la clé, UNE lecture par instruction (tampon : l'instant de l'instruction + les écritures de la transaction sur
--    app_config, la règle de netz_schutz_cache) ; compteur du banc : josan.netz_geld_stufe1_lesungen -----------------------
create or replace function public.netz_geld_stufe1_tx()
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_ac regclass := to_regclass('public.app_config');
  v_c text := coalesce(current_setting('josan.netz_geld_stufe1', true), '');
  v_stempel text;
  r boolean;
begin
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text;
  if split_part(v_c, '#', 1) = v_stempel and split_part(v_c, '#', 2) in ('t', 'f') then
    return split_part(v_c, '#', 2) = 't';
  end if;
  r := coalesce(public.netz_geld_stufe1_an(), false);
  perform set_config('josan.netz_geld_stufe1_lesungen', (coalesce(nullif(current_setting('josan.netz_geld_stufe1_lesungen', true), ''), '0')::int + 1)::text, true);
  perform set_config('josan.netz_geld_stufe1', v_stempel || '#' || case when r then 't' else 'f' end, true);
  return r;
end;
$$;
revoke all on function public.netz_geld_stufe1_tx() from public, anon, authenticated;
grant execute on function public.netz_geld_stufe1_tx() to service_role;

-- ③ un sujet du geste (Ablauf, étape, signal) classé geld / kunde par l'Einstufung, empreinte vivante (le cache de
--    l'instruction de 000480 : une clé périmée y est vide, donc jamais de l'argent — elle est « neu », ≤ 1) -------------------
create or replace function public.netz_geld_stufe1_klasse(p_ablauf text, p_nr int, p_signal text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.netz_schutz_cache(true);   -- déjà chargé par le juge dans l'instruction : aucune lecture de plus
  return (p_ablauf is not null and coalesce(current_setting('josan.nsk_' || md5('ablauf:' || p_ablauf), true), '') in ('geld', 'kunde'))
      or (p_ablauf is not null and p_nr is not null
          and coalesce(current_setting('josan.nsk_' || md5('schritt:' || p_ablauf || '#' || p_nr::text), true), '') in ('geld', 'kunde'))
      or (p_signal is not null and coalesce(current_setting('josan.nsk_' || md5('signal:' || p_signal), true), '') in ('geld', 'kunde'));
end;
$$;
revoke all on function public.netz_geld_stufe1_klasse(text, int, text) from public, anon, authenticated;
grant execute on function public.netz_geld_stufe1_klasse(text, int, text) to service_role;

-- ④ pour le jumeau : sous la clé AN seulement, { geld_stufe1: { an: true, geld: [sujets d'argent de l'Einstufung] } } ;
--    AUS : '{}' (la réponse de netz_zwilling_verlauf d'hier). Sans netz:schutz_erweitert_1202, l'Einstufung ne compte pas
--    (comme dans netz_motor_stufe) : liste vide -------------------------------------------------------------------------
create or replace function public.netz_geld_stufe1_verlauf(p_salz text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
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

-- ⑤ netz_motor_stufe : le corps EN VIGUEUR (20261202000520) + les lignes « -- lot T0 » ------------------------------------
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

-- ⑥ netz_zwilling_verlauf : le corps EN VIGUEUR (20261204100000, lot S-2) + une ligne « -- lot T0 » ------------------------
create or replace function public.netz_zwilling_verlauf(p_tage int default 28)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_motor_leitung();
  v_roh jsonb;   -- M9 (02.12) netz-perf
  v_salz text;   -- M10 (04.12) lot S-2 (hier : —)
begin
  if not coalesce((select c.value ->> 'netz:zwilling_verlauf_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Der Verlauf für den Zwilling ist ausgeschaltet' using errcode = '55000';
  end if;
  if p_tage is null or p_tage not between 1 and 56 then
    raise exception 'Zeitraum ungültig (1–56 Tage)' using errcode = '22023';
  end if;
  -- M9 (01.12) netz-steuerung-4 (1)/(2) : pseudonymes (un sel par lecture) et empreinte de l'état d'entrée (hier : le corps de lecture ici, uuid tels quels, sans empreinte)
  -- M9 (02.12) netz-perf : roh lu UNE fois (sans sel) ; la réponse pseudonymisée en est tirée par netz_perf_salzen (les mêmes champs, le même
  -- jeton) ; l'empreinte est celle du même document (hier : roh(p_tage, sel) || { stand: md5(roh(p_tage, null)) } — deux lectures)
  v_roh := public.netz_zwilling_verlauf_roh(p_tage, null);
  v_salz := gen_random_uuid()::text;   -- M10 (04.12) lot S-2 : le sel, tiré UNE fois comme hier, nommé pour les clés de schwellen (hier : en ligne)
  return public.netz_perf_salzen(v_roh, v_salz) || jsonb_build_object('stand', md5(v_roh::text))
    || public.netz_geld_stufe1_verlauf(v_salz)   -- lot T0 (04.12) : clé netz:geld_stufe1_1204 AN seulement — { geld_stufe1: { an, geld } } pour le jumeau ; AUS : '{}' (la réponse d'hier) (hier : —)
    || case when public.netz_signal_schwelle_an() then jsonb_build_object('schwellen', coalesce((select jsonb_object_agg(   -- M10 (04.12) lot S-2 : clé AN seulement (hier : —)
         case when s.signal ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(s.signal, v_salz) else s.signal end, s.stunden)   -- la règle de vorschlaege.quelle (netz_perf_salzen)
         from public.netz_signal_schwellen s where s.stunden > 0), '{}'::jsonb)) else '{}'::jsonb end;   -- M10 (04.12) lot S-2 (fin)
end;
$$;
revoke all on function public.netz_zwilling_verlauf(int) from public, anon;
grant execute on function public.netz_zwilling_verlauf(int) to authenticated, service_role;
