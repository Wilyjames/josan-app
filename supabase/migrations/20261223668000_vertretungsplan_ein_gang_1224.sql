-- =============================================================================
-- 20261223668000 · SRV2-SCHNELL (24.12.2026, compte 4) — LE PLAN DES VERTRETUNGEN EN UNE LECTURE AU LIEU D'UN APPEL PAR FONCTION ET PAR JOUR.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUN DROIT NE CHANGE : la garde de tagesbericht_vertretungsplan reste, sa réponse aussi, à l'octet.
--
-- CONSTAT : « tage » appelle tagesbericht_traeger_am pour chaque fonction et chaque jour (17 × 28 = 476 appels, deux fois à l'ouverture de la ville),
--   et chaque appel refait cinq petites lectures.
-- CORRECTIF : les règles de tagesbericht_traeger_am → tagesbericht_abwesend_am → buero_abwesend_am, appliquées à toutes les fonctions et tous les jours
--   ensemble ; la même écriture que netz_traeger_tage_1223 (20261223642000).
-- GARDE : si le corps d'une de ces règles a changé, la fonction neuve rend null et le plan prend le chemin d'hier. La migration ne touche
--   tagesbericht_vertretungsplan que si l'ancre s'y trouve une fois, sinon avertissement et rien ne change. Rejouable.
-- INVERSE : supabase/rollback/20261223668000_vertretungsplan_ein_gang_1224_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/vertretungsplan-ein-gang.test.js
-- =============================================================================
create or replace function public.tagesbericht_traeger_tage_1224(p_von date, p_bis date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_abw boolean;
  v_aus jsonb;
begin
  if exists (select 1 from (values ('tagesbericht_traeger_am', '96d76dafe19285dfdd112ea6c03f41fd'), ('tagesbericht_abwesend_am', 'fead7340122a7dd99c060d41a308d17f'),
                                   ('buero_abwesend_am', 'dc68ec480921bdef7151d6ebca4d9ff8'), ('abwesenheit_deckt_1222', '7845f4a02bbc9ed81544ad93dfac6e23')) w(n, m)
              where not exists (select 1 from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = w.n and md5(replace(p.prosrc, E'\r', '')) = w.m)) then
    return null;
  end if;
  v_abw := public.fix_eine_abwesenheit_1217_an();
  with f as materialized (select x.id, x.position, x.archiviert_am, x.geteilt from public.tagesbericht_funktionen x
                           where x.archiviert_am is null or (x.archiviert_am at time zone 'Europe/Berlin')::date >= p_von),
  jahre as materialized (select j.j, coalesce(public.tagesbericht_feiertage_rp(j.j), '{}'::date[]) as frei
                           from generate_series(extract(year from p_von)::int, extract(year from p_bis)::int) j(j)),
  g as materialized (select p_von + i.i as t, i.i, extract(isodow from p_von + i.i) < 6 and not (p_von + i.i = any (j.frei)) as werktag
                       from generate_series(0, p_bis - p_von) i(i) join jahre j on j.j = extract(year from p_von + i.i)::int),
  z as materialized (select y.* from public.tagesbericht_zuordnungen y where y.archiviert_am is null and y.art in ('haupt', 'vertretung')
                       and y.gueltig_ab <= p_bis and (y.gueltig_bis is null or y.gueltig_bis >= p_von) and y.funktion_id in (select f.id from f)),
  leute as materialized (select b.p, exists (select 1 from public.profiles q where q.id = b.p and coalesce(q.aktiv, true)) as aktiv
                           from (select distinct z.profil_id as p from z) b),
  zeit as materialized (   -- les absences, comme périodes : fenêtres, jours posés, demandes accordées (sous la clé fix:eine_abwesenheit_1217 seulement)
    select w.profil_id as p, w.von, coalesce(w.bis, 'infinity'::date) as bis from public.tagesbericht_fenster w where w.archiviert_am is null
    union all select w.profil_id, w.datum, w.datum from public.tagesbericht_tage w
               where w.archiviert_am is null and w.status in ('urlaub', 'krank', 'frei') and w.datum between p_von and p_bis
    union all select w.konto, w.von, w.bis from public.zwilling_abwesenheit_zeitraeume() w where v_abw and exists (select 1 from leute)),
  weg as materialized (select l.p, g.t from leute l cross join g   -- = tagesbericht_abwesend_am(p, t)
                        where not l.aktiv or exists (select 1 from zeit where zeit.p = l.p and zeit.von <= g.t and zeit.bis >= g.t)),
  zt as materialized (select z.funktion_id as f, g.t, z.profil_id as p, z.art, z.rang::int as rang, z.gueltig_ab as ab, weg.p is not null as weg
                        from z join g on z.gueltig_ab <= g.t and (z.gueltig_bis is null or z.gueltig_bis >= g.t)
                        left join weg on weg.p = z.profil_id and weg.t = g.t),
  haupt as materialized (select h.f, h.t, (array_agg(h.p order by h.ab, h.p))[1] as erster, (array_agg(h.p order by h.ab, h.p) filter (where not h.weg))[1] as da,
                                count(*) filter (where l.aktiv) as aktive, array_agg(h.p) as alle
                           from (select zt.f, zt.t, zt.p, min(zt.ab) as ab, bool_or(zt.weg) as weg from zt where zt.art = 'haupt' group by zt.f, zt.t, zt.p) h
                           join leute l on l.p = h.p group by h.f, h.t),
  vert as materialized (select distinct on (v.f, v.t) v.f, v.t, v.p as da, v.rang
                          from (select distinct on (zt.f, zt.t, zt.p) zt.f, zt.t, zt.p, zt.rang, zt.ab, zt.weg from zt where zt.art = 'vertretung'
                                 order by zt.f, zt.t, zt.p, zt.rang nulls last, zt.ab) v
                          left join haupt h on h.f = v.f and h.t = v.t
                         where not v.weg and v.p <> all (coalesce(h.alle, '{}'::uuid[]))
                           and not exists (select 1 from public.tagesbericht_absagen a where a.funktion_id = v.f and a.profil_id = v.p and a.datum = v.t and a.archiviert_am is null)
                         order by v.f, v.t, v.rang nulls last, v.ab, v.p),
  amt as (   -- = tagesbericht_traeger_am(f, t), les jours où la fonction existe
    select f.id, f.position, g.i, g.t, g.werktag, not f.geteilt and coalesce(h.aktive, 0) > 1 as konflikt, h.erster, h.da as hda, v.da as vda, v.rang
      from f cross join g left join haupt h on h.f = f.id and h.t = g.t left join vert v on v.f = f.id and v.t = g.t
     where f.archiviert_am is null or g.t <= (f.archiviert_am at time zone 'Europe/Berlin')::date)
  select coalesce(jsonb_agg(jsonb_build_object('funktion_id', a.id, 'datum', a.t, 'werktag', a.werktag, 'konflikt', a.konflikt,
           'traeger', case when a.konflikt then null when not a.werktag then a.erster else coalesce(a.hda, a.vda) end,
           'art', case when a.konflikt then 'ungedeckt' when not a.werktag then case when a.erster is null then 'ungedeckt' else 'haupt' end
                       when a.hda is not null then 'haupt' when a.vda is not null then 'vertretung' else 'ungedeckt' end,
           'rang', case when not a.konflikt and a.werktag and a.hda is null then a.rang end) order by a.i, a.position, a.id), '[]'::jsonb)
    into v_aus from amt a;
  return v_aus;
end;
$$;
revoke all on function public.tagesbericht_traeger_tage_1224(date, date) from public, anon, authenticated;

do $do$
declare
  v_def text; v_n int;
  v_alt constant text := $q$    'tage', coalesce((select jsonb_agg(x.t - 'geteilt' - 'in_kraft' order by x.i, x.position, x.id)$q$;
  v_neu constant text := $q$    'tage', coalesce(public.tagesbericht_traeger_tage_1224(p_von, p_bis), (select jsonb_agg(x.t - 'geteilt' - 'in_kraft' order by x.i, x.position, x.id)$q$;
begin
  if to_regprocedure('public.tagesbericht_vertretungsplan(date,date)') is null then raise notice '668000 : tagesbericht_vertretungsplan fehlt, nichts zu tun'; return; end if;
  v_def := replace(pg_get_functiondef('public.tagesbericht_vertretungsplan(date,date)'::regprocedure), E'\r', '');
  if position('tagesbericht_traeger_tage_1224' in v_def) > 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then raise warning '668000 : Anker % mal gefunden (erwartet : 1), tagesbericht_vertretungsplan bleibt, wie es ist', v_n; return; end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
