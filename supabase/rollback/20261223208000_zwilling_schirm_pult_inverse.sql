-- Inverse de 20261223208000_zwilling_schirm_pult.sql : le corps de 20261223202000.
create or replace function public.zwilling_schirm_steuerung_lesen(p_teile text[] default array['selbst', 'stopp', 'regler', 'stufen', 'woche', 'heute', 'zahlen'])
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := public.zwilling_schirm_konto();
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
  v_t jsonb := '{}'::jsonb;
  v_n jsonb := '[]'::jsonb;
begin
  if p_teile is null or cardinality(p_teile) = 0 or not (p_teile <@ array['selbst', 'stopp', 'regler', 'stufen', 'woche', 'heute', 'zahlen', 'ziele', 'kette', 'netz_heute', 'schutz', 'eskalation']) then
    raise exception 'Unbekannter Teil' using errcode = '22023';
  end if;
  if 'selbst' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('selbst', public.zwilling_selbststaendigkeit_lesen());
  exception when others then
    v_t := v_t || jsonb_build_object('selbst', null); v_n := v_n || public.zwilling_schirm_weil('selbst', sqlstate);
  end;
  end if;
  if 'stopp' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('stopp', public.zwilling_bereich_stopp_lesen());
  exception when others then
    v_t := v_t || jsonb_build_object('stopp', null); v_n := v_n || public.zwilling_schirm_weil('stopp', sqlstate);
  end;
  end if;
  if 'regler' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('regler', public.zwilling_schirm_regler());
  exception when others then
    v_t := v_t || jsonb_build_object('regler', null); v_n := v_n || public.zwilling_schirm_weil('regler', sqlstate);
  end;
  end if;
  if 'stufen' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('stufen', public.zwilling_ablauf_stufen_lesen());
  exception when others then
    v_t := v_t || jsonb_build_object('stufen', null); v_n := v_n || public.zwilling_schirm_weil('stufen', sqlstate);
  end;
  end if;
  if 'woche' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('woche', public.zwilling_schirm_wirkung_woche());
  exception when others then
    v_t := v_t || jsonb_build_object('woche', null); v_n := v_n || public.zwilling_schirm_weil('woche', sqlstate);
  end;
  end if;
  if 'heute' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('heute', public.zwilling_automatik_alle_heute());
  exception when others then
    v_t := v_t || jsonb_build_object('heute', null); v_n := v_n || public.zwilling_schirm_weil('heute', sqlstate);
  end;
  end if;
  if 'zahlen' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('zahlen', public.planspiel_regler_zahlen());
  exception when others then
    v_t := v_t || jsonb_build_object('zahlen', null); v_n := v_n || public.zwilling_schirm_weil('zahlen', sqlstate);
  end;
  end if;
  if 'ziele' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('ziele', public.zwilling_schirm_ziele());
  exception when others then
    v_t := v_t || jsonb_build_object('ziele', null); v_n := v_n || public.zwilling_schirm_weil('ziele', sqlstate);
  end;
  end if;
  if 'kette' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('kette', public.zwilling_schirm_kette_woche());
  exception when others then
    v_t := v_t || jsonb_build_object('kette', null); v_n := v_n || public.zwilling_schirm_weil('kette', sqlstate);
  end;
  end if;
  if 'netz_heute' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('netz_heute', public.netz_automatik_heute());
  exception when others then
    v_t := v_t || jsonb_build_object('netz_heute', null); v_n := v_n || public.zwilling_schirm_weil('netz_heute', sqlstate);
  end;
  end if;
  if 'schutz' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('schutz', public.zwilling_schutz_regler_lesen());
  exception when others then
    v_t := v_t || jsonb_build_object('schutz', null); v_n := v_n || public.zwilling_schirm_weil('schutz', sqlstate);
  end;
  end if;
  if 'eskalation' = any (p_teile) then
  begin
    v_t := v_t || jsonb_build_object('eskalation', public.netz_eskalation_lesen());
  exception when others then
    v_t := v_t || jsonb_build_object('eskalation', null); v_n := v_n || public.zwilling_schirm_weil('eskalation', sqlstate);
  end;
  end if;
  return jsonb_build_object('form', 1, 'schirm', 'steuerung', 'tag', v_tag, 'gelesen_am', now(),
    'ich', jsonb_build_object('profile', to_jsonb(public.zwilling_konto_profile(ich)), 'leitung', public.zwilling_regler_leitung(ich)),
    'teile', v_t, 'nicht_gelesen', v_n);
end;
$$;

drop function if exists public.zwilling_schirm_pult();
drop function if exists public.zwilling_schirm_netz_stufen();
drop function if exists public.zwilling_schirm_auftraege_steuerung(text);
drop function if exists public.zwilling_schirm_objekte(uuid[]);
