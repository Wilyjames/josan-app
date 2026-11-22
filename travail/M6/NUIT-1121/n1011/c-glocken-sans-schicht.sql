-- n°1011 (c) — cloches « schicht_zuweisung » / « bestaetigung_offen » des 14 jours dont la semaine visée
-- (ziel.weekTag) n'a plus AUCUNE Schicht au serveur pour ce jour (ziel.tag = wochentag). Nombres seuls.
-- À VALIDER CTRL : correspondance ziel.weekTag = plan_wochen.tag et ziel.tag = schichten.wochentag.
begin transaction read only;
select n.typ,
       count(*) as cloches,
       count(*) filter (where pw.id is null) as semaine_absente,
       count(*) filter (where pw.id is not null and n.ziel ? 'tag' and not exists (
           select 1 from public.schichten s where s.woche_id = pw.id
             and s.wochentag::text = n.ziel->>'tag')) as jour_sans_schicht
from public.notifications n
left join public.plan_wochen pw on pw.tag = n.ziel->>'weekTag' and pw.deleted_at is null
where n.typ in ('schicht_zuweisung', 'bestaetigung_offen') and n.created_at > now() - interval '14 days'
group by 1 order by 1;
rollback;
