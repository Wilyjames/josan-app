-- n°1011 (c2) — les 60 schicht_zuweisung à semaine introuvable : forme du weekTag (longueur, motif) et umgeleitet_von. Nombres seuls.
begin transaction read only;
select length(n.ziel->>'weekTag') lg, (n.ziel->>'weekTag') ~ '^\d\d\.\d\d-\d\d\.\d\d\.\d\d$' forme_std,
       n.ziel ? 'umgeleitet_von' umgeleitet, count(*)
from public.notifications n
left join public.plan_wochen pw on pw.tag = n.ziel->>'weekTag' and pw.deleted_at is null
where n.typ = 'schicht_zuweisung' and n.created_at > now() - interval '14 days' and pw.id is null
group by 1,2,3 order by 4 desc;
rollback;
