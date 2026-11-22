-- n°1011 (b2) — seconde lecture M3 des 34 « autre personne » : la nouvelle personne a-t-elle sa propre Bestätigung,
-- la ligne a-t-elle changé pendant la sperre, la case a-t-elle été changée après la Bestätigung ? Nombres seuls.
begin transaction read only;
with x as (
  select b.id, pw.tag semaine, b.updated_at b_maj, z.updated_at z_maj, z.id zid, z.gemeldet_mitarbeiter_id neu
  from public.schicht_bestaetigungen b
  join public.schicht_zeilen z on z.id = b.schicht_zeile_id
  left join public.plan_wochen pw on pw.id = b.woche_id
  where b.status::text = 'bestaetigt' and b.created_at > now() - interval '14 days'
    and z.gemeldet_mitarbeiter_id is not null and b.mitarbeiter_id is not null
    and z.gemeldet_mitarbeiter_id <> b.mitarbeiter_id)
select semaine, count(*) autre_personne,
  count(*) filter (where exists (select 1 from public.schicht_bestaetigungen b2
     where b2.schicht_zeile_id = x.zid and b2.mitarbeiter_id = x.neu)) neu_a_sa_bestaetigung,
  count(*) filter (where exists (select 1 from public.schicht_bestaetigungen b2
     where b2.schicht_zeile_id = x.zid and b2.mitarbeiter_id = x.neu and b2.status::text = 'bestaetigt')) neu_bestaetigt,
  count(*) filter (where z_maj > b_maj) case_changee_apres,
  count(*) filter (where z_maj between timestamptz '2026-11-19 20:58Z' and timestamptz '2026-11-20 16:14Z') changee_pendant_sperre_fenetre
from x group by 1 order by 1;
rollback;
