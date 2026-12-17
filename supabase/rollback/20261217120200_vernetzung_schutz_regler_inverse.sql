-- Inverse de 20261217120200_vernetzung_schutz_regler.sql (VERNETZUNG V3). FICHIER GÉNÉRÉ par scripts/vernetzung/schutz-regler-bauen.mjs.
-- Rend leur corps d'avant V3 à zwilling_autonomie_grenze (20261214120200) et vernetzung_stufe (20261217120000), puis retire les quatre
-- fonctions de V3. La table public.zwilling_schutz_regler RESTE (réglages et Verlauf de la Geschäftsführung : nie löschen).
create or replace function public.zwilling_autonomie_grenze(p_id text)
returns int language sql stable security definer set search_path = '' as $$
  select case when public.zwilling_autopilot_tx() then   -- AUTO-1214 : sous la clé, plus de plafond Geld ; paie inchangée
    case
      when k.modul = 'lohn' then 1
      when exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                    and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) then 2
      when public.zwilling_stufe5_tx() and public.zwilling_stufe5_schwelle(k.id) is not null then 5
      else 4 end
  else
    case
      when k.modul = 'lohn' then 1
      when exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                    and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) then 2
      when k.domaene = 'geld' then 3
      when public.zwilling_stufe5_tx() and public.zwilling_stufe5_schwelle(k.id) is not null then 5
      else 4 end
  end
    from public.zwilling_katalog k where k.id = p_id;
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

drop function if exists public.zwilling_schutz_regler_setzen(text, int, text);
drop function if exists public.zwilling_schutz_regler_lesen();
drop function if exists public.vernetzung_schutz_wert(text, int);
drop function if exists public.vernetzung_schutz_an();
