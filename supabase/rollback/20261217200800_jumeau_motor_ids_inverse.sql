-- INVERSE de 20261217200800 (C8) : sur la MÊME liste explicite (jumeau_katalog_1216.ablauf_id, signale_v2_plan.ablauf,
-- netz_motor_stufen.element), chaque id moteur redevient l'id long du code, par égalité ; une ligne dont la forme longue existe
-- déjà n'est pas touchée (notice). Rien d'autre n'est lu ni écrit.
do $m$
declare
  p record;
  n int;
  v_summe int := 0;
  v_schritte text[];
begin
  for p in select x.kurz as von, x.lang as nach from (values
    ('d1_abwesenheit_urlaub_aenderung_entscheiden', 'd1_abwesenheit_urlaub_aenderung_f86ff231'),
    ('d1_einsatzsteuerung_planungsregeln_einstellen', 'd1_einsatzsteuerung_planungsreg_2de93a8b'),
    ('d1_einsatzsteuerung_schicht_detail_pflegen', 'd1_einsatzsteuerung_schicht_det_2bb8ee2c'),
    ('d1_einsatzsteuerung_woche_planen_und_senden', 'd1_einsatzsteuerung_woche_plane_d2f5de71'),
    ('d1_koordination_aufgabe_zuweisen_und_pruefen', 'd1_koordination_aufgabe_zuweise_14d384e5'),
    ('d1_koordination_bericht_lesen_und_bearbeiten', 'd1_koordination_bericht_lesen_u_7f6f9654'),
    ('d2_tagesbericht_netz_eskalation_einstellen', 'd2_tagesbericht_netz_eskalation_b8b6ea51'),
    ('d2_tagesbericht_netz_vorschlag_entscheiden', 'd2_tagesbericht_netz_vorschlag_bd98528a'),
    ('d4_notifications_glocke_dispo_bearbeiten__2', 'd4_notifications_glocke_dispo_b_7437cf9c'),
    ('d4_notifications_schicht_avis_entscheiden', 'd4_notifications_schicht_avis_e_367f5b0a'),
    ('d5_zwilling_regler_ausfall_vertretung_regeln', 'd5_zwilling_regler_ausfall_vert_f48d9bdd'),
    ('d5_zwilling_regler_ereignis_start_anzeige', 'd5_zwilling_regler_ereignis_sta_8defdf01'),
    ('d5_zwilling_regler_fg_szenario_uebernehmen', 'd5_zwilling_regler_fg_szenario_4e4cffb8'),
    ('d5_zwilling_regler_plan_gesendet_nachziehen', 'd5_zwilling_regler_plan_gesende_aad6ffb1'),
    ('kraftstoff_ablauf_leitstand_belegverfolgung', 'kraftstoff_ablauf_leitstand_bel_a2319517'),
    ('material_ablauf_uebergabe_nachsorge_chefin', 'material_ablauf_uebergabe_nachs_edc9ab74'),
    ('projekte_ablauf_nachtrag_nachweis_terrain', 'projekte_ablauf_nachtrag_nachwe_e6772dc7'),
    ('projekte_ablauf_projekt_doku_unterschrift', 'projekte_ablauf_projekt_doku_un_32c03a39')) as x(lang, kurz)
  loop
    select array_agg(p.von || '#' || g) into v_schritte from generate_series(1, 40) g;
    -- ① le catalogue tiré du code
    if to_regclass('public.jumeau_katalog_1216') is not null then
      update public.jumeau_katalog_1216 k set ablauf_id = p.nach
       where k.ablauf_id = p.von
         and not exists (select 1 from public.jumeau_katalog_1216 z where z.ablauf_id = p.nach and z.nr = k.nr);
      get diagnostics n = row_count; v_summe := v_summe + n;
      if n > 0 then raise notice 'C8 200800 (inverse) : jumeau_katalog_1216 % → % : % ligne(s)', p.von, p.nach, n; end if;
      if exists (select 1 from public.jumeau_katalog_1216 k where k.ablauf_id = p.von) then
        raise notice 'C8 200800 (inverse) : jumeau_katalog_1216 garde % (la forme % existe déjà pour ce pas)', p.von, p.nach;
      end if;
    end if;
    -- ② le plan SIGNALE v2
    if to_regclass('public.signale_v2_plan') is not null then
      update public.signale_v2_plan s set ablauf = p.nach || substr(s.ablauf, length(p.von) + 1)
       where s.ablauf = p.von or s.ablauf = any (v_schritte);
      get diagnostics n = row_count; v_summe := v_summe + n;
      if n > 0 then raise notice 'C8 200800 (inverse) : signale_v2_plan % → % : % ligne(s)', p.von, p.nach, n; end if;
    end if;
    -- ③ les niveaux du moteur (Steuerung)
    if to_regclass('public.netz_motor_stufen') is not null then
      update public.netz_motor_stufen m set element = p.nach || substr(m.element, length(p.von) + 1)
       where ((m.art = 'ablauf' and m.element = p.von) or (m.art = 'schritt' and m.element = any (v_schritte)))
         and not exists (select 1 from public.netz_motor_stufen z where z.art = m.art and z.aktion = m.aktion
                          and z.element = p.nach || substr(m.element, length(p.von) + 1));
      get diagnostics n = row_count; v_summe := v_summe + n;
      if n > 0 then raise notice 'C8 200800 (inverse) : netz_motor_stufen % → % : % ligne(s)', p.von, p.nach, n; end if;
      if exists (select 1 from public.netz_motor_stufen m where (m.art = 'ablauf' and m.element = p.von) or (m.art = 'schritt' and m.element = any (v_schritte))) then
        raise notice 'C8 200800 (inverse) : netz_motor_stufen garde une ligne % (la forme % existe déjà, même art et aktion)', p.von, p.nach;
      end if;
    end if;
  end loop;
  raise notice 'C8 200800 (inverse) : % ligne(s) en tout', v_summe;
end $m$;
