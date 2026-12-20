-- =============================================================================
-- INVERSE de 20261204200310_netz_kunde_stufe3.sql · (lot T14, M10-A3, 04.12) — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["netz:kunde_stufe3_1204"] = "an", et tant que 20261204200320 (netz_stufe3_grund, qui
-- appelle netz_kunde_stufe3_tx) est posée : jouer d'abord son inverse.
-- ① netz_motor_stufe et ② netz_geld_stufe1_verlauf reprennent le corps de 20261204200000 (lot T0) À L'OCTET ;
-- ③ les quatre fonctions neuves tombent. Mêmes droits. Aucune table, aucune donnée. 0 DELETE.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'netz:kunde_stufe3_1204' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261204200310 refusé : netz:kunde_stufe3_1204 est an' using errcode = '55000';
  end if;
  if to_regprocedure('public.netz_stufe3_vorschlag()') is not null then
    raise exception 'Inverse 20261204200310 refusé : jouer d''abord l''inverse de 20261204200320 (netz_stufe3_vorschlag)' using errcode = '55000';
  end if;
end
$inv$;

-- ① netz_motor_stufe, tel que 20261204200000 le pose (copie exacte)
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

-- ② netz_geld_stufe1_verlauf, tel que 20261204200000 le pose (copie exacte)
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

-- ③ les fonctions neuves
drop function if exists public.netz_kunde_stufe3_geld(text, int, text, text);
drop function if exists public.netz_kunde_stufe3_geldwort(text);
drop function if exists public.netz_kunde_stufe3_tx();
drop function if exists public.netz_kunde_stufe3_an();
