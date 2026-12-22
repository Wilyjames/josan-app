-- =============================================================================
-- 20261221950000 · fix:autonomie_ohne_deckel_1221 — INVERSE (C2-VITESSE P2, 22.12.2026, ordre COORD2).
-- Corps = docs/plan-1217/compte2/besoins/20261221090000_autonomie_ohne_deckel.sql, déjà POSÉ À LA MAIN en prod le 21.12
-- (clé AN en prod). Seul changement : chaque « alter function … rename » est fait une seule fois (to_regprocedure), pour
-- que le fichier se rejoue sans erreur sur la prod où il est déjà posé. Inverse :
-- supabase/rollback/20261221950000_autonomie_ohne_deckel_1221_inverse.sql (même garde).
-- =============================================================================
-- Inverse de 20261221090000_autonomie_ohne_deckel.sql : les corps d'avant reviennent, la clé n'a plus d'effet.
-- ① / ② corps d'avant
create or replace function public.zwilling_autonomie_grenze(p_id text)
returns int language sql stable security definer set search_path = '' as $$
  select case when public.zwilling_autopilot_tx() then   -- AUTO-1214 : sous la clé, plus de plafond Geld ; paie inchangée
    case
      when k.modul = 'lohn' then public.vernetzung_schutz_wert('V3.zeile.lohn', 1)
      when exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                    and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) then public.vernetzung_schutz_wert('V3.zeile.lohn_anker', 2)
      when public.zwilling_stufe5_tx() and public.zwilling_stufe5_schwelle(k.id) is not null then 5
      else 4 end
  else
    case
      when k.modul = 'lohn' then public.vernetzung_schutz_wert('V3.zeile.lohn', 1)
      when exists (select 1 from public.zwilling_anker a where a.katalog_id = k.id and a.art = 'regel'
                    and a.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen')) then public.vernetzung_schutz_wert('V3.zeile.lohn_anker', 2)
      when k.domaene = 'geld' then public.vernetzung_schutz_wert('V3.zeile.geld', 3)
      when public.zwilling_stufe5_tx() and public.zwilling_stufe5_schwelle(k.id) is not null then 5
      else 4 end
  end
    from public.zwilling_katalog k where k.id = p_id;
$$;
create or replace function public.zwilling_selbststaendigkeit_setzen(p_stufe int, p_domaene text default null, p_grund text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_b text := coalesce(nullif(btrim(coalesce(p_domaene, '')), ''), 'global');
  v_alt int;
  v_v int;
begin
  ich := public.zwilling_regler_garde();
  if not public.zwilling_selbst_darf(ich) then   -- 650000 D1 : AUS = leitung 'chefin' ; AN = droit sonder.zwilling_selbst_einstellen
    raise exception 'Nur die Geschäftsführung stellt die Selbstständigkeit ein' using errcode = '42501';
  end if;
  if not public.zwilling_autopilot_an() then
    raise exception 'Die Selbstständigkeit ist ausgeschaltet' using errcode = '55000';
  end if;
  if v_b in ('lohn', 'paie') then raise exception 'Lohn bleibt immer Stufe 1' using errcode = '22023'; end if;
  if v_b not in ('global', 'ablaeufe', 'geld', 'kommunikation', 'konformitaet', 'leistung', 'planung', 'ressourcen', 'terrain', 'zentral', 'projekte')
     or (p_stufe is not null and (p_stufe < 1 or p_stufe > 5)) or (v_b = 'global' and p_stufe is null) then
    raise exception 'Ungültige Stufe' using errcode = '22023';
  end if;
  v_alt := public.zwilling_selbst_wert(v_b);
  select coalesce(max(s.version), 0) + 1 into v_v from public.zwilling_selbststaendigkeit s where s.bereich = v_b;
  insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund, von)
  values (v_b, p_stufe, v_v, left(nullif(btrim(coalesce(p_grund, '')), ''), 300), ich);
  insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
  values ('autonomie', 'bereich:' || v_b, jsonb_build_object('stufe', v_alt), jsonb_build_object('stufe', p_stufe, 'version', v_v),
          nullif(btrim(coalesce(p_grund, '')), ''), ich, 'chefin');
  return jsonb_build_object('bereich', v_b, 'stufe', p_stufe, 'vorher', v_alt, 'version', v_v);
end;
$$;
drop function if exists public.zwilling_autonomie_grenze_mit_deckel_1221(text);
-- ③ Lexoffice
do $od$ begin   -- idempotent (C2-VITESSE P2) : seulement si la pose est encore là
  if to_regprocedure('public.geld_lexoffice_gewarnt_am_mit_deckel_1221(public.kraftstoff_lexoffice_belege)') is not null then
    drop function if exists public.geld_lexoffice_gewarnt_am(public.kraftstoff_lexoffice_belege);
    alter function public.geld_lexoffice_gewarnt_am_mit_deckel_1221(public.kraftstoff_lexoffice_belege) rename to geld_lexoffice_gewarnt_am;
  end if;
end $od$;
drop function if exists public.geld_lexoffice_gewarnt_am_ohne_deckel_1221(public.kraftstoff_lexoffice_belege);
do $od$ begin   -- idempotent (C2-VITESSE P2) : seulement si la pose est encore là
  if to_regprocedure('public.geld_lexoffice_freigabe_um_mit_deckel_1221(public.kraftstoff_lexoffice_belege, timestamptz)') is not null then
    drop function if exists public.geld_lexoffice_freigabe_um(public.kraftstoff_lexoffice_belege, timestamptz);
    alter function public.geld_lexoffice_freigabe_um_mit_deckel_1221(public.kraftstoff_lexoffice_belege, timestamptz) rename to geld_lexoffice_freigabe_um;
  end if;
end $od$;
drop function if exists public.geld_lexoffice_freigabe_um_ohne_deckel_1221(public.kraftstoff_lexoffice_belege, timestamptz);
do $od$ begin   -- idempotent (C2-VITESSE P2) : seulement si la pose est encore là
  if to_regprocedure('public.geld_lexoffice_auto_freigeben_mit_deckel_1221(timestamptz)') is not null then
    drop function if exists public.geld_lexoffice_auto_freigeben(timestamptz);
    alter function public.geld_lexoffice_auto_freigeben_mit_deckel_1221(timestamptz) rename to geld_lexoffice_auto_freigeben;
  end if;
end $od$;
drop function if exists public.geld_lexoffice_auto_freigeben_ohne_deckel_1221(timestamptz);
do $od$ begin   -- idempotent (C2-VITESSE P2) : seulement si la pose est encore là
  if to_regprocedure('public.geld_autopilot_heute_mit_deckel_1221()') is not null then
    drop function if exists public.geld_autopilot_heute();
    alter function public.geld_autopilot_heute_mit_deckel_1221() rename to geld_autopilot_heute;
  end if;
end $od$;
drop function if exists public.geld_autopilot_heute_ohne_deckel_1221();
drop function if exists public.autonomie_ohne_deckel_tx();
grant execute on function public.geld_autopilot_heute() to authenticated;
