-- =============================================================================
-- INVERSE de 20261204200000_netz_geld_stufe1.sql (lot T0, M10, 04.12) — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["netz:geld_stufe1_1204"] = "an".
-- ① netz_motor_stufe reprend le corps de 20261202000520 À L'OCTET (sans les lignes « -- lot T0 ») ;
-- ② netz_zwilling_verlauf celui de 20261204100000 À L'OCTET (sans la ligne « -- lot T0 ») ;
-- ③ les quatre fonctions neuves tombent. Mêmes droits. Aucune table, aucune donnée. 0 DELETE.
-- =============================================================================
-- M10-A16c (04.12, intégration 6, décision M10 108) : REFUSE (55000) tant que netz_motor_stufe porte une marque de l'intégration 6
-- (« -- lot T17 », « -- lot T1-greffe », « -- lot T14 ») : une migration de l'int6 l'a reposée APRÈS celle-ci ; jouer d'abord
-- les inverses de l'int6 (ordre inverse strict), sinon ses lignes seraient effacées sans bruit. Sans ces marques : comme hier.
do $g108$
begin
  if exists (select 1 from pg_catalog.pg_proc p
              where p.pronamespace = 'public'::regnamespace and p.proname in ('netz_motor_stufe')
                and (strpos(p.prosrc, '-- lot T17') > 0 or strpos(p.prosrc, '-- lot T1-greffe') > 0 or strpos(p.prosrc, '-- lot T14') > 0)) then
    raise exception 'Inverse 20261204200000 refusé : netz_motor_stufe porte encore des lignes de l''intégration 6 (jouer d''abord ses inverses)' using errcode = '55000';
  end if;
end
$g108$;

do $inv$
begin
  if coalesce((select value->>'netz:geld_stufe1_1204' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261204200000 refusé : netz:geld_stufe1_1204 est an' using errcode = '55000';
  end if;
end
$inv$;

-- ① netz_motor_stufe, tel que 20261202000520 le pose (copie exacte)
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
  if v_standard and v_st > 1 and not (left(v_cache, 1) = 't' and v_schutz is null) and not coalesce(v_alles, false) then   -- M9 (02.12) netz-echt-anwenden (F2, décision M3) : le défaut 3 de la décision ne vaut QUE pour un geste darf_3 (clé netz:schutz_erweitert_1202 AN, classé « frei », aucun mot §7) ; tout autre — non classé (« neu »), clé AUS — reste à 1, la paie à 0 (hier : —)
    v_st := least(v_st, 1);   -- M9 (02.12) netz-echt-alles : sous la décision « tous les Abläufe », le défaut 3 vaut pour tout élément (hier : darf_3 seul)
  end if;
  if left(v_cache, 1) = 't' then   -- M9 (02.12) netz-schutz-erweitert : sous AN, darf_3 = classé « frei » et aucun mot §7 (hier : —)
    return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz, 'darf_3', v_schutz is null or (v_schutz not in ('paie', 'neu') and coalesce(v_alles, false)));   -- M9 (02.12) netz-echt-alles : sous la décision, tout sauf la paie peut monter à 3 (hier : v_schutz is null)
  end if;
  return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz);
end;
$$;
revoke all on function public.netz_motor_stufe(text, text, int, text, boolean) from public, anon, authenticated;
grant execute on function public.netz_motor_stufe(text, text, int, text, boolean) to service_role;

-- ② netz_zwilling_verlauf, tel que 20261204100000 le pose (copie exacte)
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
    || case when public.netz_signal_schwelle_an() then jsonb_build_object('schwellen', coalesce((select jsonb_object_agg(   -- M10 (04.12) lot S-2 : clé AN seulement (hier : —)
         case when s.signal ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(s.signal, v_salz) else s.signal end, s.stunden)   -- la règle de vorschlaege.quelle (netz_perf_salzen)
         from public.netz_signal_schwellen s where s.stunden > 0), '{}'::jsonb)) else '{}'::jsonb end;   -- M10 (04.12) lot S-2 (fin)
end;
$$;
revoke all on function public.netz_zwilling_verlauf(int) from public, anon;
grant execute on function public.netz_zwilling_verlauf(int) to authenticated, service_role;

-- ③ les fonctions neuves tombent (après les deux corps qui les appelaient)
drop function if exists public.netz_geld_stufe1_verlauf(text);
drop function if exists public.netz_geld_stufe1_klasse(text, int, text);
drop function if exists public.netz_geld_stufe1_tx();
drop function if exists public.netz_geld_stufe1_an();
