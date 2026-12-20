-- ============================================================
--  LOT 54 « Lohn reliée » (18.12.2026, B) — VERNETZUNG : LA PAIE RELIÉE PAR SES PORTES EXISTANTES, sous la clé
--  read_from['vernetzung:wirkung_lohn_1217'] (AUS par défaut), avec la maîtresse concept:vernetzung_1217 et
--  vernetzung:ausfuehrer_1217 (comme les 10 autres domaines).
--  ① public.vernetzung_wirkung_an : + le domaine lohn (corps de 20261217120500, une branche ajoutée). Clé AUS → false, comme hier.
--  ② public.vernetzung_stufe : le plafond 0 « lohn » ne tient plus quand la paie est reliée (clé AN) — le plafond d'un pas de
--     paie est alors celui de son geste (src/lib/vernetzung/wirkung/paie.js : argent ou envoi 3, « nur nach Ja » ; lecture 4 ;
--     porte d'objet 2) ; zwilling_auftrag_anlegen (inchangée) refuse toujours un ordre au-dessus du niveau réglé. Corps de
--     20261217120300, une ligne changée. Clé AUS → le même résultat qu'hier, à la valeur près.
--  AUCUNE donnée écrite, AUCUN niveau changé (la Chefin règle la paie dans le Planspiel ; un Ablauf de paie sans ligne
--  reste « Standard » 1). AUCUN calcul de paie touché. Inverse exact : supabase/rollback/20261217202300_vernetzung_paie_inverse.sql.
-- ============================================================

create or replace function public.vernetzung_wirkung_an(p_domaene text)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.vernetzung_ausfuehrer_an() and case p_domaene
    when 'verw' then coalesce((select (c.value ->> 'vernetzung:wirkung_verw_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'plan' then coalesce((select (c.value ->> 'vernetzung:wirkung_plan_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'terrain' then coalesce((select (c.value ->> 'vernetzung:wirkung_terrain_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'ln' then coalesce((select (c.value ->> 'vernetzung:wirkung_ln_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'projekte' then coalesce((select (c.value ->> 'vernetzung:wirkung_projekte_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'res' then coalesce((select (c.value ->> 'vernetzung:wirkung_res_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'komm' then coalesce((select (c.value ->> 'vernetzung:wirkung_komm_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'netz' then coalesce((select (c.value ->> 'vernetzung:wirkung_netz_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'geld' then coalesce((select (c.value ->> 'vernetzung:wirkung_geld_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'notation' then coalesce((select (c.value ->> 'vernetzung:wirkung_notation_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'lohn' then coalesce((select (c.value ->> 'vernetzung:wirkung_lohn_1217') = 'an' from public.app_config c where c.key = 'read_from'), false)   -- LOT 54
    else false end;
$$;
revoke all on function public.vernetzung_wirkung_an(text) from public, anon, authenticated;
grant execute on function public.vernetzung_wirkung_an(text) to service_role;


create or replace function public.vernetzung_stufe(p_ablauf text, p_schritt text default null, p_katalog_id text default null,
                                                   p_domaene text default null, p_ausgeloest_von text default null, p_tiefe int default 0)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_stufe int; v_quelle text; v_ohne boolean := false; v_deckel int; v_dq text;
  v_netz int; v_schutz text; v_erb jsonb;
begin
  -- 1 · le pas
  if p_schritt is not null then
    select s.stufe, s.schutz into v_netz, v_schutz from public.netz_motor_stufen s
     where s.art = 'schritt' and s.element = p_schritt and s.aktion = 'alle';
    if v_netz is not null then
      v_stufe := public.vernetzung_netz_zu_stufe(v_netz); v_ohne := v_netz = 3; v_quelle := 'schritt';
      v_deckel := case when v_schutz = 'paie' then public.vernetzung_schutz_wert('V3.netz.paie', 0) when v_schutz is not null then public.vernetzung_schutz_wert('V3.netz.schutz', 2) else 4 end; v_dq := 'schritt';
    end if;
  end if;
  -- 2 · la Katalogzeile
  if v_stufe is null and p_katalog_id is not null then
    select a.stufe into v_stufe from public.zwilling_autonomie a where a.katalog_id = p_katalog_id;
    if v_stufe is not null then v_quelle := 'katalogzeile'; end if;
  end if;
  -- 3 · l'Ablauf : sa ligne propre (V4, zwilling_ablauf_stufe, clé vernetzung:kette_1217), sinon sa Netz-Steuerung
  if v_stufe is null and p_ablauf is not null and public.vernetzung_kette_an() then
    select s.stufe into v_stufe from public.zwilling_ablauf_stufe s where s.ablauf_id = p_ablauf;
    if v_stufe is not null then v_quelle := 'ablauf'; end if;
  end if;
  if v_stufe is null and p_ablauf is not null then
    v_netz := null; v_schutz := null;
    select s.stufe, s.schutz into v_netz, v_schutz from public.netz_motor_stufen s
     where s.art = 'ablauf' and s.element = p_ablauf and s.aktion = 'alle';
    if v_netz is not null then
      v_stufe := public.vernetzung_netz_zu_stufe(v_netz); v_ohne := v_netz = 3; v_quelle := 'ablauf';
      if v_deckel is null then v_deckel := case when v_schutz = 'paie' then public.vernetzung_schutz_wert('V3.netz.paie', 0) when v_schutz is not null then public.vernetzung_schutz_wert('V3.netz.schutz', 2) else 4 end; v_dq := 'ablauf'; end if;
    end if;
  end if;
  -- 4 · la chaîne
  if v_stufe is null and p_ausgeloest_von is not null and p_tiefe < 10 and p_ausgeloest_von is distinct from p_ablauf and public.vernetzung_kette_an() then
    v_erb := public.vernetzung_stufe(p_ausgeloest_von, null, null, null, null, p_tiefe + 1);
    if (v_erb ->> 'quelle') not in ('domaene', 'standard') then
      v_stufe := (v_erb ->> 'stufe')::int; v_ohne := coalesce((v_erb ->> 'ohne_einspruch')::boolean, false); v_quelle := 'kette';
    end if;
  end if;
  -- 5 · le domaine (la paie n'en a pas)
  if v_stufe is null and p_domaene is not null and p_domaene <> 'lohn' then
    v_stufe := public.autopilot_stufe(p_domaene);
    if v_stufe is not null then v_quelle := 'domaene'; end if;
  end if;
  -- 6 · le défaut
  if v_stufe is null then
    v_stufe := coalesce((select case when k.art = 'aktion' then 2 else 1 end from public.zwilling_katalog k where k.id = p_katalog_id), 1);
    v_quelle := 'standard';
  end if;
  -- plafond
  if v_deckel is null and p_katalog_id is not null then
    v_deckel := public.zwilling_autonomie_grenze(p_katalog_id); if v_deckel is not null then v_dq := 'katalogzeile'; end if;
  end if;
  if v_deckel is null and p_domaene = 'lohn' and not public.vernetzung_wirkung_an('lohn') then v_deckel := 0; v_dq := 'lohn'; end if;   -- LOT 54 : paie reliée (clé vernetzung:wirkung_lohn_1217) → plus de plafond 0
  if v_deckel is null then v_deckel := 5; v_dq := 'keiner'; end if;
  return jsonb_build_object('stufe', v_stufe, 'quelle', v_quelle, 'deckel', v_deckel, 'deckel_quelle', v_dq,
    'wirksam', least(v_stufe, v_deckel), 'ohne_einspruch', v_ohne and least(v_stufe, v_deckel) >= 4);
end;
$$;
