-- n°1011 (b) — Bestätigungen « bestaetigt » dont la case porte AUJOURD'HUI une autre personne, ou personne,
-- ou dont la ligne de Schicht n'existe plus. Par semaine du plan. Nombres seuls.
begin transaction read only;
select pw.tag as semaine,
       count(*) as bestaetigt,
       count(*) filter (where z.id is null)                                              as ligne_disparue,
       count(*) filter (where z.id is not null and z.gemeldet_mitarbeiter_id is null)     as case_vide,
       count(*) filter (where z.id is not null and z.gemeldet_mitarbeiter_id is not null
                          and b.mitarbeiter_id is not null
                          and z.gemeldet_mitarbeiter_id <> b.mitarbeiter_id)               as autre_personne
from public.schicht_bestaetigungen b
left join public.schicht_zeilen z on z.id = b.schicht_zeile_id
left join public.plan_wochen pw on pw.id = b.woche_id
where b.status::text = 'bestaetigt' and b.created_at > now() - interval '14 days'
group by 1 order by 1;
rollback;
