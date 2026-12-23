-- Umkehr von 20261223672000 : die Funktionen wortgleich wie davor, dann die Helfer und die Spalte mit der Zufallsnummer. Keine Zeile verschwindet. Zweimal spielbar.
-- ACHTUNG : danach lesen Teamleiter, Einsatzleitung und QM medizinische Nachweise wieder mit Namen.
do $do$
declare r record; v_def text; v_n int; v_fn regprocedure; i int;
begin
  for r in select t.name, array_agg(t.alt order by t.o) alt, array_agg(t.neu order by t.o) neu from (values
-- ⟦stellen⟧
    (1, 'zwilling_fakten_lesen()', $r$jsonb_agg(jsonb_build_object('id', m.id,$r$, $r$jsonb_agg(public.zwilling_fakt_nennen((select public.zwilling_medizin_darf()), m.nachweis_nr, jsonb_build_object('id', m.id,$r$),
    (2, 'zwilling_fakten_lesen()', $r$public.zwilling_zeile_profile(m.kp) && meine)) order by$r$, $r$public.zwilling_zeile_profile(m.kp) && meine))) /* 672000 */ order by$r$),
    (3, 'zwilling_schirm_fakten()', $r$jsonb_agg(jsonb_build_object('id', m.id,$r$, $r$jsonb_agg(public.zwilling_fakt_nennen((select public.zwilling_medizin_darf()), m.nachweis_nr, jsonb_build_object('id', m.id,$r$),
    (4, 'zwilling_schirm_fakten()', $r$public.zwilling_zeile_profile(m.kp) && meine)) order by$r$, $r$public.zwilling_zeile_profile(m.kp) && meine))) /* 672000 */ order by$r$),
    (5, 'planspiel_fassung_fakten_meine_1223()', $r$jsonb_agg(jsonb_build_object('id', m.id,$r$, $r$jsonb_agg(public.zwilling_fakt_nennen((select public.zwilling_medizin_darf()), m.nachweis_nr, jsonb_build_object('id', m.id,$r$),
    (6, 'planspiel_fassung_fakten_meine_1223()', $r$'gesperrt', false) order by m.id)$r$, $r$'gesperrt', false)) /* 672000 */ order by m.id)$r$),
    (7, 'planspiel_fassung_fakten()', $r$jsonb_agg(jsonb_build_object('id', z.id,$r$, $r$jsonb_agg(public.zwilling_fakt_nennen((select public.zwilling_medizin_darf()), z.nachweis_nr, jsonb_build_object('id', z.id,$r$),
    (8, 'planspiel_fassung_fakten()', $r$'gesperrt', z.zu) order by z.id)$r$, $r$'gesperrt', z.zu)) /* 672000 */ order by z.id)$r$),
    (9, 'zwilling_buero_offen_lesen()', $r$'id', z.id, 'titel'$r$, $r$'id', public.zwilling_fakt_nennen((select public.zwilling_medizin_darf()), z.nachweis_nr, jsonb_build_object('id', z.id, 'regel', z.regel, 'titel', z.titel, 'daten', z.daten)) ->> 'id' /* 672000 */, 'titel'$r$),
    (10, 'zwilling_stau_lesen()', $r$'titel', z.titel, 'seit'$r$, $r$'titel', public.zwilling_fakt_nennen((select public.zwilling_medizin_darf()), z.nachweis_nr, jsonb_build_object('id', z.id, 'regel', z.regel, 'titel', z.titel, 'daten', z.daten)) ->> 'titel' /* 672000 */, 'seit'$r$),
    (11, 'zwilling_messung_im_spiel(text)', $r$select f.id, f.titel, f.geschuetzt$r$, $r$select f.id, public.zwilling_fakt_nennen((select public.zwilling_medizin_darf()), f.nachweis_nr, jsonb_build_object('id', f.id, 'regel', f.regel, 'titel', f.titel, 'daten', f.daten)) ->> 'titel' /* 672000 */ as titel, f.geschuetzt$r$),
    (12, 'zwilling_schirm_rechte_stand(uuid)', $r$(k.bis is null or k.bis > now())))::text)$r$, $r$(k.bis is null or k.bis > now())))::text
    || case when exists (select 1 from public.role_permissions rp where rp.permission = 'dokumente.medizinisch.select' and rp.rolle::text = any (r.l)) then '' else 'ohne medizinisch 672000' end)$r$)
-- ⟦/stellen⟧
  ) as t(o, name, alt, neu) group by t.name order by min(t.o) loop
    v_fn := to_regprocedure('public.' || r.name);
    if v_fn is null then raise notice '672000 : % gibt es hier nicht, übersprungen', r.name; continue; end if;
    v_def := pg_get_functiondef(v_fn);
    if position('672000' in v_def) = 0 then continue; end if;   -- schon so
    for i in 1 .. cardinality(r.alt) loop
      v_n := (length(v_def) - length(replace(v_def, r.neu[i], ''))) / length(r.neu[i]);
      if v_n <> 1 then raise exception '672000 : % hat einen anderen Text als erwartet (Stelle %, % mal)', r.name, i, v_n; end if;
      v_def := replace(v_def, r.neu[i], r.alt[i]);
    end loop;
    execute v_def;
  end loop;
end
$do$;
drop function if exists public.zwilling_fakt_nennen(boolean, uuid, jsonb);
drop function if exists public.zwilling_medizin_kennung(text, uuid);
drop function if exists public.zwilling_medizin_satz(text, text[], text[], text);
drop function if exists public.zwilling_medizin_geheim(text);
drop function if exists public.zwilling_medizin_wort(text);
drop function if exists public.zwilling_medizin_darf();
alter table public.zwilling_fakten drop column if exists nachweis_nr;
