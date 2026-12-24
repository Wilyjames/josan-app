-- LECTURE SEULE, des nombres seulement : avis que l'Administrator ne voit pas parce que la copie gardee est celle d'un autre service.
with z as (
  select n.id, n.empfaenger_id, n.an, n.typ, n.titel, n.text, n.prioritaet::text as prio, n.created_at, n.bestaetigt_am,
         n.zurueckgezogen_am is not null as retire, coalesce(n.quelle_id, n.id::text) as q, substr(n.an, 7) as r,
         ':' || substr(n.an, 7) || ':' as m,
         (n.prioritaet::text = 'kritisch' and n.bestaetigt_am is null) or not exists (
            select 1 from public.notification_gelesen g where g.notification_id = n.id and g.profil = 'dispo:master') as offen
  from public.notifications n
  where n.an like 'dispo:%' and n.typ <> 'push_probe' and n.created_at >= timestamptz '2026-12-08 00:00:00+01'
), b as (
  select z.*, case
    when right(q, length(r) + 1) = ':' || r then left(q, length(q) - length(r) - 1)
    when strpos(q, ':') > 1 and substr(q, strpos(q, ':'), length(m)) = m then left(q, strpos(q, ':') - 1) || substr(q, strpos(q, ':') + length(m) - 1)
    when q ~ '^nx-\d+-[a-z0-9]+$' then 'nx:' || to_char(created_at at time zone 'UTC', 'YYYY-MM-DD HH24:MI') end as basis
  from z
), k as (
  select b.*, first_value(an) over w as garde
  from b join public.profiles p on p.id = b.empfaenger_id and (p.drole = 'master' or 'master' = any(p.droles))
  where basis is not null
  window w as (partition by b.empfaenger_id, b.retire, basis, typ, titel, coalesce(text, '') order by offen desc, b.created_at desc, b.id)
), eigen as (
  select k.*, garde <> 'dispo:master' as cache, exists (
    select 1 from b x where x.basis = k.basis and x.typ = k.typ and x.titel = k.titel and coalesce(x.text, '') = coalesce(k.text, '') and x.bestaetigt_am is not null) as par_quelqu_un
  from k where an = 'dispo:master'
)
select retire as deja_retire, prio as urgence,
       count(*) as avis_pour_admin,
       count(*) filter (where cache) as caches,
       count(*) filter (where cache and offen) as caches_a_traiter,
       count(*) filter (where cache and prio = 'kritisch' and bestaetigt_am is null and not par_quelqu_un) as critiques_que_personne_n_a_confirmes
from eigen group by 1, 2 order by 1, 2;
