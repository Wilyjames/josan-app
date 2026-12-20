-- ============================================================
--  VERNETZUNG V1 (17.12.2026, B5) — LE LECTEUR UNIQUE DU NIVEAU (jumeau serveur de src/lib/vernetzung/stufe.js).
--  Ordre : pas (netz_motor_stufen 'schritt') → Katalogzeile (zwilling_autonomie) → Ablauf (netz_motor_stufen 'ablauf')
--          → chaîne (niveau du déclencheur) → domaine (autopilot_stufe ; la paie n'en a pas) → défaut.
--  Plafond : la ligne Netz utilisée (paie 0, autre Schutz 2, sinon 4), sinon zwilling_autonomie_grenze, sinon paie 0, sinon 5.
--  Correspondance Netz 0–3 → 0–5 : 0 → 0, 1 → 2, 2 → 4, 3 → 4 sans Einspruch.
--  ADDITIF : deux fonctions, aucune table, aucun DELETE, aucune clé lue. Aucun appelant tant que V2 n'est pas posé
--  (clé concept:vernetzung_1217 AUS). Fermé à anon et authenticated (service_role et les fonctions SECURITY DEFINER).
--  Inverse : supabase/rollback/20261217120000_vernetzung_stufe_inverse.sql.
-- ============================================================

create or replace function public.vernetzung_netz_zu_stufe(p_netz int)
returns int language sql immutable set search_path = '' as $$
  select case p_netz when 0 then 0 when 1 then 2 when 2 then 4 when 3 then 4 end;
$$;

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
      v_deckel := case when v_schutz = 'paie' then 0 when v_schutz is not null then 2 else 4 end; v_dq := 'schritt';
    end if;
  end if;
  -- 2 · la Katalogzeile
  if v_stufe is null and p_katalog_id is not null then
    select a.stufe into v_stufe from public.zwilling_autonomie a where a.katalog_id = p_katalog_id;
    if v_stufe is not null then v_quelle := 'katalogzeile'; end if;
  end if;
  -- 3 · l'Ablauf (Netz-Steuerung de l'Ablauf ; sa ligne propre viendra avec V4)
  if v_stufe is null and p_ablauf is not null then
    v_netz := null; v_schutz := null;
    select s.stufe, s.schutz into v_netz, v_schutz from public.netz_motor_stufen s
     where s.art = 'ablauf' and s.element = p_ablauf and s.aktion = 'alle';
    if v_netz is not null then
      v_stufe := public.vernetzung_netz_zu_stufe(v_netz); v_ohne := v_netz = 3; v_quelle := 'ablauf';
      if v_deckel is null then v_deckel := case when v_schutz = 'paie' then 0 when v_schutz is not null then 2 else 4 end; v_dq := 'ablauf'; end if;
    end if;
  end if;
  -- 4 · la chaîne
  if v_stufe is null and p_ausgeloest_von is not null and p_tiefe < 10 and p_ausgeloest_von is distinct from p_ablauf then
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
  if v_deckel is null and p_domaene = 'lohn' then v_deckel := 0; v_dq := 'lohn'; end if;
  if v_deckel is null then v_deckel := 5; v_dq := 'keiner'; end if;
  return jsonb_build_object('stufe', v_stufe, 'quelle', v_quelle, 'deckel', v_deckel, 'deckel_quelle', v_dq,
    'wirksam', least(v_stufe, v_deckel), 'ohne_einspruch', v_ohne and least(v_stufe, v_deckel) >= 4);
end;
$$;

comment on function public.vernetzung_stufe(text, text, text, text, text, int) is
  'VERNETZUNG V1 (17.12.2026) : le lecteur unique du niveau d''autonomie (pas, Katalogzeile, Ablauf, chaîne, domaine, défaut ; plafond). Jumeau de src/lib/vernetzung/stufe.js.';
revoke all on function public.vernetzung_netz_zu_stufe(int) from public, anon, authenticated;
revoke all on function public.vernetzung_stufe(text, text, text, text, text, int) from public, anon, authenticated;
grant execute on function public.vernetzung_netz_zu_stufe(int) to service_role;
grant execute on function public.vernetzung_stufe(text, text, text, text, text, int) to service_role;
