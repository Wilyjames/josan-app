-- =============================================================================
-- 20261224011900 · Z1 (24.12.2026, compte 4, audit du serveur V5) : QUATRE LECTURES DU PLANSPIEL, LES PLUS LENTES DE SES PAQUETS EN PRODUCTION.
-- ÉCRITE SEULEMENT : COORD la pose, sans ordre imposé. Aucune clé.
--
-- CONSTAT (production, 24.12. 20:28 UTC, lecture n° 18) : dans planspiel_buendel_lesen_1223 (690 appels, 204 s en 2 h 38), quatre parts coûtent sans raison.
--   Banc PostgreSQL 17 aux nombres de la production (60 000 notifications, 43 affectations, 127 comptes) :
--   ① netz_zwilling_verlauf, 140 à 300 ms : pour chaque fonction et chaque jour du mois, toute la liste des affectations était reparcourue.   75 → 35 ms
--   ② planspiel_kom_lesen, 122 à 173 ms : les mots exclus jugés pour chaque notification, tous les nombres triés quatre fois.                161 → 82 ms
--   ③ v2_erinnerungen_zurueckgezogen, 83 ms : toute la table lue pour une semaine.                                                            24 → 2 ms
--   ④ planspiel_tagesberichte_kurz_1223, 50 ms : le rôle d'une personne redemandé pour chacun de ses jours.                                   25 → 5 ms
-- CORRECTIF : la même question posée une fois. Un index neuf, partiel : les notifications retirées, par date de retrait.
-- CE QUI NE CHANGE PAS : les réponses, au caractère ; gardes, droits, signatures, volatilité, SECURITY DEFINER, search_path.
-- ROLLBACK : supabase/rollback/20261224011900_planspiel_teile_schnell_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/planspiel-teile-schnell-pglite.test.js
-- =============================================================================
create index if not exists notifications_zurueck_1224_idx on public.notifications (zurueckgezogen_am) where zurueckgezogen_am is not null;

do $z1$
declare
  r     record;
  v_def text;
begin
  for r in select * from (values
    ('public.netz_traeger_tage_1223(date,date,timestamptz)',
     $a$  tage as (select t.f, t.t, t.tr, exists (select 1 from zt where zt.f = t.f and zt.t = t.t and zt.art = 'vertretung' and zt.p is distinct from t.tr and not zt.weg and not zt.kann_nicht) as vertreten
             from fertig t)$a$,
     $b$  einspringer as materialized (select zt.f, zt.t, array_agg(zt.p) as alle from zt where zt.art = 'vertretung' and not zt.weg and not zt.kann_nicht group by zt.f, zt.t),   -- 20261224011900 : la liste une fois, pas une fois par jour et fonction
  tage as (select t.f, t.t, t.tr, exists (select 1 from unnest(v.alle) x(p) where x.p is distinct from t.tr) as vertreten
             from fertig t left join einspringer v on v.f = t.f and v.t = t.t)$b$),
    ('public.planspiel_kom_lesen()',
     $a$    with m as (
      select n.typ, n.prioritaet::text prio, n.created_at, n.gelesen_am, n.zurueckgezogen_am, n.bestaetigt_am, n.abgelehnt_am, n.deadline
        from public.notifications n where n.typ !~* '(lohn|vorschuss|gehalt)' and n.typ <> 'chat_nachricht'
    ), g as (
      select grouping(m.typ) gt, grouping(m.prio) gp, m.typ, m.prio, count(*)::int n, count(m.gelesen_am)::int gelesen, count(m.zurueckgezogen_am)::int zurueck,
             count(*) filter (where m.gelesen_am is null and m.zurueckgezogen_am is null and m.bestaetigt_am is null and m.abgelehnt_am is null)::int ohne,
             percentile_cont(0.5) within group (order by (extract(epoch from m.gelesen_am - m.created_at) / 3600)::float8) med,
             count(m.bestaetigt_am)::int bestaetigt, count(m.abgelehnt_am)::int abgelehnt, count(m.deadline)::int mit_frist, min(m.created_at) von, max(m.created_at) bis
        from m group by grouping sets ((m.typ), (m.prio), (m.typ, m.prio), ())
    )
$a$,
     $b$    -- 20261224011900 : les lignes comptées une fois par (type, urgence) ; les mots exclus jugés par type, pas par ligne ; la durée médiane seulement là où elle est rendue
    with roh as materialized (
      select n.typ, n.prioritaet, count(*) n, count(n.gelesen_am) gelesen, count(n.zurueckgezogen_am) zurueck,
             count(*) filter (where n.gelesen_am is null and n.zurueckgezogen_am is null and n.bestaetigt_am is null and n.abgelehnt_am is null) ohne,
             count(n.bestaetigt_am) bestaetigt, count(n.abgelehnt_am) abgelehnt, count(n.deadline) mit_frist, min(n.created_at) von, max(n.created_at) bis,
             array_agg((extract(epoch from n.gelesen_am - n.created_at) / 3600)::float8) filter (where n.gelesen_am is not null) dauer
        from public.notifications n where n.typ <> 'chat_nachricht' group by n.typ, n.prioritaet
    ), m as materialized (
      select r.*, r.prioritaet::text prio from roh r where r.typ !~* '(lohn|vorschuss|gehalt)'
    ), z as (
      select grouping(m.typ) gt, grouping(m.prio) gp, m.typ, m.prio, coalesce(sum(m.n), 0)::int n, coalesce(sum(m.gelesen), 0)::int gelesen, coalesce(sum(m.zurueck), 0)::int zurueck,
             coalesce(sum(m.ohne), 0)::int ohne, coalesce(sum(m.bestaetigt), 0)::int bestaetigt, coalesce(sum(m.abgelehnt), 0)::int abgelehnt, coalesce(sum(m.mit_frist), 0)::int mit_frist,
             min(m.von) von, max(m.bis) bis
        from m group by grouping sets ((m.typ), (m.prio), (m.typ, m.prio), ())
    ), g as materialized (
      select z.*, case when z.gt + z.gp > 0 then (select percentile_cont(0.5) within group (order by x.h) from m k cross join lateral unnest(k.dauer) x(h)
                                                    where (z.gt = 1 or k.typ = z.typ) and (z.gp = 1 or k.prio = z.prio)) end med from z
    )
$b$),
    ('public.v2_erinnerungen_zurueckgezogen(date,date)',
     $a$     where n.zurueckgezogen_am is not null
       and (n.$a$,
     $b$     where n.zurueckgezogen_am is not null
       and n.zurueckgezogen_am >= (select p_von::timestamp at time zone 'Europe/Berlin') and n.zurueckgezogen_am < (select (p_bis + 1)::timestamp at time zone 'Europe/Berlin')   -- 20261224011900 : la période d'abord
       and (n.$b$),
    ('public.planspiel_tagesberichte_kurz_1223(integer)',
     $a$           and public.tagesbericht_schreibt(g.profil_id)
$a$,
     $b$           and g.profil_id = any (array(select w.p from (select distinct y.profil_id p from public.tagesbericht_tage y where y.archiviert_am is null and y.datum between v_heute - p_tage and v_heute offset 0) w
                                         where public.tagesbericht_schreibt(w.p)))   -- 20261224011900 : une fois par personne, pas par jour
$b$)) t(f, alt, neu)
  loop
    if to_regprocedure(r.f) is null then raise exception 'Z1 20261224011900 : % fehlt', r.f; end if;
    v_def := replace(pg_catalog.pg_get_functiondef(to_regprocedure(r.f)), E'\r', '');   -- un corps collé depuis Windows : comparé et rendu sans ces signes
    if position(r.neu in v_def) > 0 then continue; end if;   -- déjà posée
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then
      raise exception 'Z1 20261224011900 : % n''est pas le corps attendu : rien n''est changé', r.f;
    end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$z1$;
