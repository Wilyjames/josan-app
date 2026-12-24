-- AUDIT STATISTIK · 24.12.2026 (Z2) — LECTURE SEULE. Lohn-Monat contre Statistik, en POUR CENT seulement : aucun montant, aucun nom.
--  statistik  = la somme déposée pour la Statistik (state:lohnkosten, centimes) : Baustellen + ce qui est « ohne Baustelle ».
--  lohn_monat = la somme des brutto freigegeben du mois (state:lohnfreigabe), dès qu'il y en a.
--  Lignes : un mois = écart Statistik / Lohn-Monat ; une année = écart de la photo de l'année / somme de ses mois déposés.
begin transaction read only;
with l as (select key, value::jsonb v from public.app_state where key in ('state:lohnkosten', 'state:lohnfreigabe')),
p as (
  select e.key as periode, (e.value ->> '_ts') as stand, w.key as wo, (w.value #>> '{}')::numeric as ct
    from l, jsonb_each(case when jsonb_typeof(v) = 'object' then v else '{}' end) e, jsonb_each(case when jsonb_typeof(e.value) = 'object' then e.value else '{}' end) w
   where l.key = 'state:lohnkosten' and jsonb_typeof(w.value) = 'number'
), s as (
  select periode, max(stand) as stand, sum(ct) as ct, sum(ct) filter (where wo like '#ohneBaustelle:%') as ohne, count(*) filter (where wo not like '#ohneBaustelle:%') as baustellen from p group by 1
), f as (
  select e.value ->> 'monat' as monat, count(*) as personen, count(*) filter (where e.value ->> 'brutto' is null) as ohne_betrag, sum(case when e.value ->> 'brutto' ~ '^-?\d+(\.\d+)?$' then round((e.value ->> 'brutto')::numeric * 100) end) as ct
    from l, jsonb_each(case when jsonb_typeof(v) = 'object' then v else '{}' end) e where l.key = 'state:lohnfreigabe' and e.value ->> 'status' = 'freigegeben' group by 1
), j as (
  select a.periode, sum(m.ct) as ct, count(*) as monate from s a join s m on m.periode ~ '^\d{4}-\d{2}$' and left(m.periode, 4) = a.periode where a.periode ~ '^\d{4}$' group by 1
)
select coalesce(s.periode, f.monat) as periode, left(s.stand, 16) as photo_vom, s.baustellen, round(100 * coalesce(s.ohne, 0) / nullif(s.ct, 0), 1) as anteil_ohne_baustelle_prozent,
       f.personen as freigegebene_personen, f.ohne_betrag as davon_ohne_betrag, round(100 * (s.ct - f.ct) / nullif(f.ct, 0), 1) as statistik_gegen_lohn_monat_prozent,
       j.monate as monate_mit_photo, round(100 * (s.ct - j.ct) / nullif(j.ct, 0), 1) as jahr_gegen_summe_der_monate_prozent
  from s full join f on f.monat = s.periode left join j on j.periode = s.periode order by 1;
rollback;
