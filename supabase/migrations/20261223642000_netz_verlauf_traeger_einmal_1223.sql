-- 20261223642000 (23.12.2026) C2-VITESSE-SERVEUR : netz_zwilling_verlauf, LES PORTEURS DU MOIS EN UNE LECTURE.
--  AVANT (production, 23.12., base au repos) : 17 fonctions × 31 jours = 527 appels, 700 à 760 ms sur 1 055 à 1 815.
--  LE GESTE : une fonction interne neuve, netz_traeger_tage_1223, applique les mêmes règles à tous les jours ensemble ;
--  netz_zwilling_verlauf_roh la lit, et garde le chemin d'hier si une des cinq règles appliquées change un jour (md5).
--  LE CORPS EN PLACE EST MODIFIÉ, PAS REMPLACÉ : jumeau_nr_filter_setzen (20261217200700) a réécrit les numéros d'étape (1 à 8 → 1 à 40) dans la
--  fonction en base ; ce réglage reste ce qu'il est, dans un sens comme dans l'autre.
--  Aucune donnée, aucun droit, aucune clé. La fonction neuve n'est appelable par aucun compte (seulement par les fonctions du serveur).
--  RETOUR : supabase/rollback/20261223642000_netz_verlauf_traeger_einmal_1223_inverse.sql
do $c2$
declare
  v_oid oid := to_regprocedure('public.netz_zwilling_verlauf_roh(integer,text)');
  v_md5 text;
  v_def text;
  c_a constant text := $a$  select coalesce(jsonb_agg(jsonb_build_object('id', f.id, 'ohne_traeger'$a$;
  c_b constant text := $b$  select * into e from public.netz_motor_einstellungen where id = 1;$b$;
begin
  if exists (select 1 from pg_catalog.pg_proc p where p.oid = v_oid and position('20261223642000' in p.prosrc) > 0) then return; end if;   -- déjà posée
  select md5(replace(replace(p.prosrc, E'\r', ''), '([1-9]|[1-3][0-9]|40)', '[1-8]')) into v_md5 from pg_catalog.pg_proc p where p.oid = v_oid;
  if v_md5 is distinct from '3ba14033ce9db01f7d54eb5f6439a997' then
    raise warning '20261223642000 : netz_zwilling_verlauf_roh n''est pas le corps attendu (md5 %), rien n''est posé', v_md5;
    return;
  end if;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.netz_traeger_tage_1223(p_von date, p_bis date, p_ab timestamptz)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
-- 20261223642000 · C2-VITESSE-SERVEUR (23.12.2026) : la liste « funktionen » de netz_zwilling_verlauf_roh en UNE lecture.
-- Les règles sont celles de netz_motor_traeger → tagesbericht_traeger_am → tagesbericht_abwesend_am → buero_abwesend_am, appliquées à
-- toutes les fonctions et tous les jours ensemble (hier : 17 × 31 = 527 appels). GARDE : si l'un de ces corps a changé, null → l'appelant prend le chemin d'hier.
declare
  v_abw boolean;
  v_vert boolean;
  v_aus jsonb;
begin
  if exists (select 1 from (values ('tagesbericht_traeger_am', '96d76dafe19285dfdd112ea6c03f41fd'), ('netz_motor_traeger', 'd39a5bce714dad4c1730357e01a7edae'),
                                   ('tagesbericht_abwesend_am', 'fead7340122a7dd99c060d41a308d17f'), ('buero_abwesend_am', 'dc68ec480921bdef7151d6ebca4d9ff8'),
                                   ('abwesenheit_deckt_1222', '7845f4a02bbc9ed81544ad93dfac6e23')) w(n, m)
              where not exists (select 1 from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = w.n and md5(replace(p.prosrc, E'\r', '')) = w.m)) then
    return null;
  end if;
  v_abw := public.fix_eine_abwesenheit_1217_an();
  v_vert := public.netz_eine_verteilung_an();
  with f as materialized (select x.id, x.archiviert_am, x.geteilt, case when v_vert then public.zwilling_hp_schritt_profil(x.id, null) end as profil
                            from public.tagesbericht_funktionen x where x.archiviert_am is null or x.archiviert_am >= p_ab),
  g as materialized (select d.t::date as t, extract(isodow from d.t) < 6
                              and not (d.t::date = any (coalesce(public.tagesbericht_feiertage_rp(extract(year from d.t)::int), '{}'::date[]))) as werktag
                       from generate_series(p_von, p_bis, interval '1 day') d(t)),
  konten as materialized (select b.profil, u.k, u.o from (select distinct f.profil from f where f.profil is not null) b
                           cross join lateral unnest(public.netz_verteilung_konten(b.profil)) with ordinality u(k, o)),
  z as materialized (select y.* from public.tagesbericht_zuordnungen y where y.archiviert_am is null and y.art in ('haupt', 'vertretung') and y.funktion_id in (select f.id from f)),
  leute as materialized (select b.p, exists (select 1 from public.profiles q where q.id = b.p and coalesce(q.aktiv, true)) as aktiv
                           from (select z.profil_id as p from z union select konten.k from konten) b),
  zeit as materialized (   -- les absences, comme périodes : fenêtres, jours posés, demandes accordées (sous la clé fix:eine_abwesenheit_1217 seulement)
    select w.profil_id as p, w.von, coalesce(w.bis, 'infinity'::date) as bis from public.tagesbericht_fenster w where w.archiviert_am is null
    union all select w.profil_id, w.datum, w.datum from public.tagesbericht_tage w
               where w.archiviert_am is null and w.status in ('urlaub', 'krank', 'frei') and w.datum between p_von and p_bis
    union all select w.konto, w.von, w.bis from public.zwilling_abwesenheit_zeitraeume() w where v_abw),
  weg as materialized (select l.p, g.t from leute l cross join g   -- = tagesbericht_abwesend_am(p, t)
                        where not l.aktiv or exists (select 1 from zeit where zeit.p = l.p and zeit.von <= g.t and zeit.bis >= g.t)),
  zt as materialized (select z.funktion_id as f, g.t, z.profil_id as p, z.art, z.rang::int as rang, z.gueltig_ab as ab, weg.p is not null as weg,
                             exists (select 1 from public.tagesbericht_absagen a where a.funktion_id = z.funktion_id and a.profil_id = z.profil_id and a.datum = g.t and a.archiviert_am is null) as kann_nicht
                        from z join g on z.gueltig_ab <= g.t and (z.gueltig_bis is null or z.gueltig_bis >= g.t)
                        left join weg on weg.p = z.profil_id and weg.t = g.t),
  haupt as materialized (select h.f, h.t, (array_agg(h.p order by h.ab, h.p))[1] as erster, (array_agg(h.p order by h.ab, h.p) filter (where not h.weg))[1] as da,
                                count(*) filter (where l.aktiv) as aktive, array_agg(h.p) as alle
                           from (select zt.f, zt.t, zt.p, min(zt.ab) as ab, bool_or(zt.weg) as weg from zt where zt.art = 'haupt' group by zt.f, zt.t, zt.p) h
                           join leute l on l.p = h.p group by h.f, h.t),
  vert as materialized (select v.f, v.t, (array_agg(v.p order by v.rang nulls last, v.ab, v.p))[1] as da
                          from (select distinct on (zt.f, zt.t, zt.p) zt.f, zt.t, zt.p, zt.rang, zt.ab, zt.weg, zt.kann_nicht from zt where zt.art = 'vertretung'
                                 order by zt.f, zt.t, zt.p, zt.rang nulls last, zt.ab) v
                          left join haupt h on h.f = v.f and h.t = v.t
                         where not v.weg and not v.kann_nicht and v.p <> all (coalesce(h.alle, '{}'::uuid[])) group by v.f, v.t),
  amt as materialized (   -- = tagesbericht_traeger_am(f, t) ->> 'traeger'
    select f.id as f, f.profil, g.t,
           case when not (f.archiviert_am is null or g.t <= (f.archiviert_am at time zone 'Europe/Berlin')::date) then null
                when not f.geteilt and coalesce(h.aktive, 0) > 1 then null
                when not g.werktag then h.erster
                else coalesce(h.da, v.da) end as tr
      from f cross join g left join haupt h on h.f = f.id and h.t = g.t left join vert v on v.f = f.id and v.t = g.t),
  ersatz as materialized (select k.profil, g.t, (array_agg(k.k order by k.o))[1] as da from konten k cross join g left join weg on weg.p = k.k and weg.t = g.t
                           where weg.p is null group by k.profil, g.t),
  fertig as materialized (   -- = netz_motor_traeger(f, t) ->> 'traeger'
    select a.f, a.t, case when a.profil is null or (a.tr is not null and exists (select 1 from konten k where k.profil = a.profil and k.k = a.tr)) then a.tr
                          else coalesce(e.da, a.tr) end as tr
      from amt a left join ersatz e on e.profil = a.profil and e.t = a.t),
  tage as (select t.f, t.t, t.tr, exists (select 1 from zt where zt.f = t.f and zt.t = t.t and zt.art = 'vertretung' and zt.p is distinct from t.tr and not zt.weg and not zt.kann_nicht) as vertreten
             from fertig t)
  select coalesce(jsonb_agg(jsonb_build_object('id', x.f, 'ohne_traeger', coalesce(x.ot, '[]'::jsonb), 'ohne_vertretung', coalesce(x.ov, '[]'::jsonb)) order by x.f), '[]'::jsonb)
    into v_aus
    from (select tage.f, jsonb_agg(tage.t order by tage.t) filter (where tage.tr is null) as ot, jsonb_agg(tage.t order by tage.t) filter (where not tage.vertreten) as ov
            from tage group by tage.f) x;
  return v_aus;
end;
$function$$c2neu$;
  revoke all on function public.netz_traeger_tage_1223(date, date, timestamptz) from public, anon, authenticated;
  v_def := pg_catalog.pg_get_functiondef(v_oid);
  execute replace(replace(v_def, c_a, $v$  -- 20261223642000 : tous les porteurs du mois en UNE lecture (netz_traeger_tage_1223) ; elle rend null si une des règles qu'elle applique a changé → le chemin d'hier, ci-dessous
  v_funktionen := public.netz_traeger_tage_1223(v_von, v_heute, v_von_ts);
  if v_funktionen is null then
$v$ || c_a), c_b, $n$  end if;   -- 20261223642000
$n$ || c_b);
end
$c2$;
