-- Umkehr von 20261223674000 : die drei Funktionen wortgleich wie davor, dann die zwei Helfer. Zweimal spielbar.
-- ACHTUNG : danach liest jedes Profil wieder die Namen der medizinischen Typen.
do $do$
declare r record; v_def text; v_n int;
begin
  for r in select * from (values
-- ⟦stellen⟧
    ('app_state_ma_projektion(text, text, jsonb)', $r$    when 'verwaltung_dispo' then public.app_state_verwaltung_dispo_sicht(p_wert)$r$,
     $r$    when 'verwaltung_dispo' then case when public.authorize('dokumente.medizinisch.select') then public.app_state_verwaltung_dispo_sicht(p_wert)
      else public.app_state_verwaltung_typ_maske(public.app_state_verwaltung_dispo_sicht(p_wert), public.app_state_verwaltung_frei_typen(p_wert)) end   -- 674000$r$),
    ('app_state_eigen_schreiben(text, text, bigint)', $r$      perform public.app_state_verwaltung_med_garde(v_voll, v_aus);$r$,
     $r$      perform public.app_state_verwaltung_med_garde(v_voll, v_aus);
      perform public.app_state_verwaltung_typ_garde(v_voll, v_aus);   -- 674000$r$),
    ('app_state_eigen_lesen(text)', $r$  v_aus := public.app_state_eigen_lesen_ohne($r$,
     $r$  if p_key in ('state:verwaltung', 'demo:state:verwaltung') and public.app_state_ma_sitzung() then   -- 674000 : der Mitarbeiter
    v_teil := public.app_state_verwaltung_typ_maske(v_teil, public.app_state_verwaltung_frei_typen(v_wert),
      array(select e ->> 'typId' from jsonb_array_elements(case when jsonb_typeof(v_teil -> 'maDokumente') = 'array' then v_teil -> 'maDokumente' else '[]'::jsonb end) e where e ? 'typId'));
  end if;
  v_aus := public.app_state_eigen_lesen_ohne($r$)
-- ⟦/stellen⟧
  ) as t(name, alt, neu) loop
    v_def := pg_get_functiondef(('public.' || r.name)::regprocedure);
    if position('674000' in v_def) = 0 then continue; end if;
    v_n := (length(v_def) - length(replace(v_def, r.neu, ''))) / length(r.neu);
    if v_n <> 1 then raise exception '674000 : % hat einen anderen Text als erwartet (% mal)', r.name, v_n; end if;
    execute replace(v_def, r.neu, r.alt);
  end loop;
end
$do$;
drop function if exists public.app_state_verwaltung_typ_garde(jsonb, jsonb);
drop function if exists public.app_state_verwaltung_typ_maske(jsonb, text[], text[]);

-- Die Geräte lesen neu : nur die Nummer der Fassung, der Wert bleibt bis aufs Zeichen.
update public.app_state set version = version + 1 where key in ('state:verwaltung', 'demo:state:verwaltung');
