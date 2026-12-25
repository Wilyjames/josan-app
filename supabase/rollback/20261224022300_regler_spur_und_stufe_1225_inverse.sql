-- Inverse von 20261224022300 : die Spur ist wieder die von 20261224022200, zwilling_autonomie_darf die von 20261217120100, die Lesung des Reglers hat wieder ihre Grenzen von vorher. Kein Wert wird angefasst. Noch einmal ausführbar.
create or replace function public.zwilling_einstellung_spuren_1225()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_leitung boolean;
  v_aus jsonb;
begin
  ich := public.zwilling_regler_garde();
  v_leitung := public.zwilling_regler_leitung(ich) is not null;
  with alle as (
    (select distinct on (h.art, h.ziel) h.art, h.ziel, h.vorher, h.nachher, h.am, h.von_profil, h.von
       from public.zwilling_regler_verlauf h
      where h.art in ('frist', 'soll') or (h.art = 'autonomie' and h.von is not null)
      order by h.art, h.ziel, h.am desc, h.id desc)
    union all
    (select distinct on (b.schluessel) 'betriebswert', b.schluessel, to_jsonb(b.vorher), to_jsonb(b.nachher), b.am, null::text, b.von
       from public.betriebswerte_verlauf b order by b.schluessel, b.am desc, b.id desc)
    union all
    (select distinct on (s.schluessel) 'wert', s.schluessel, to_jsonb(s.vorher), to_jsonb(s.nachher), s.am, null::text, s.von
       from public.standardwerte_verlauf s order by s.schluessel, s.am desc, s.id desc)
  )
  select jsonb_agg(jsonb_build_object('art', a.art, 'ziel', a.ziel, 'vorher', a.vorher, 'nachher', a.nachher, 'am', a.am,
           'von_profil', coalesce(a.von_profil, p.drole), 'wer', case when v_leitung and p.id is not null then nullif(btrim(p.name), '') end) order by a.am desc)
    into v_aus
    from alle a left join public.profiles p on p.id = a.von;
  return jsonb_build_object('spuren', coalesce(v_aus, '[]'::jsonb));
end;
$$;
revoke all on function public.zwilling_einstellung_spuren_1225() from public, anon;
grant execute on function public.zwilling_einstellung_spuren_1225() to authenticated, service_role;

CREATE OR REPLACE FUNCTION public.zwilling_autonomie_darf(p_id text, p_noetig integer)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select case when public.vernetzung_leser_an()
    then public.zwilling_regler_an() and p_noetig between 1 and 4
         and coalesce((public.vernetzung_stufe(null, null, p_id, (select d from unnest(array['netz', 'plan', 'terrain', 'ln', 'geld', 'res', 'verw', 'komm']) d
                                                               where public.autopilot_bereich(d) = public.zwilling_selbst_bereich(p_id) limit 1), null, 0) ->> 'wirksam')::int, 0) >= p_noetig
    else public.zwilling_regler_an() and p_noetig between 1 and 4 and coalesce(public.zwilling_autonomie_stufe(p_id), 0) >= p_noetig end;
$function$;

do $do$
declare
  f text; v_def text; r record; v_n int;
begin
  foreach f in array array['public.zwilling_autonomie_stufen()', 'public.zwilling_autonomie_stufen_1222()'] loop
    if to_regprocedure(f) is null then continue; end if;
    v_def := pg_get_functiondef(to_regprocedure(f));
    continue when strpos(v_def, 'v_frei') = 0;   -- schon so
    for r in select * from (values
      (1, $q$declare
  v_frei boolean := public.autonomie_ohne_deckel_tx();   -- 20261224022300
  v_tx boolean$q$, $q$declare
  v_tx boolean$q$),
      (2, $q$when z.modul = 'lohn' and not v_frei then 1$q$, $q$when z.modul = 'lohn' then 1$q$),
      (3, $q$when z.lohnregel and not v_frei then 2$q$, $q$when z.lohnregel then 2$q$),
      (4, $q$when not v_tx and not v_frei and z.domaene = 'geld' then 3$q$, $q$when not v_tx and z.domaene = 'geld' then 3$q$)) x(nr, alt, neu) order by nr loop
      v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
      if v_n <> 1 then raise exception '20261224022300 : Stelle % steht % mal in %, erwartet 1 : nichts geändert', r.nr, v_n, f; end if;
      v_def := replace(v_def, r.alt, r.neu);
    end loop;
    execute v_def;
  end loop;
end $do$;
