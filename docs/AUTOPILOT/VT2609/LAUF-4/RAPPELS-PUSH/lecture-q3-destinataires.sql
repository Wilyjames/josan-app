-- RAPPELS-PUSH · Q3 bis · LES DESTINATAIRES DISPO « ohne_abo » (7 j) · LECTURE SEULE · comptes seulement, aucun nom.
-- Hypothèse du code : glocke_empfaenger (20261029180800) filtre `p.aktiv` mais AUCUN compte test ;
-- 'dispo' = tous les role='disposition' actifs → chaque cloche « dispo » touche aussi les comptes @josan-test.invalid.
-- « supprimé » = la ligne profiles a disparu (left join nul) ; normalement 0, car notifications.empfaenger_id est en ON DELETE CASCADE.
begin read only;
-- Q5 · par état du compte du destinataire × type d'avis (rôle de la cible : disposition, ou profil disparu)
select case when p.id is null then 'supprime'
            when lower(coalesce(p.email,'')) like '%@josan-test.invalid' then 'test'
            when coalesce(p.aktiv, true) then 'actif'
            else 'inactif' end as etat,
       n.typ, count(distinct n.empfaenger_id) as personnes, count(*) as avis
  from public.notifications n left join public.profiles p on p.id = n.empfaenger_id
 where n.push_ergebnis = 'ohne_abo' and n.created_at > now() - interval '7 days'
   and (p.id is null or p.role = 'disposition')
 group by 1, 2 order by 1, 4 desc;
-- Q5 total · par état seul (les 26)
select case when p.id is null then 'supprime'
            when lower(coalesce(p.email,'')) like '%@josan-test.invalid' then 'test'
            when coalesce(p.aktiv, true) then 'actif'
            else 'inactif' end as etat,
       count(distinct n.empfaenger_id) as personnes, count(*) as avis
  from public.notifications n left join public.profiles p on p.id = n.empfaenger_id
 where n.push_ergebnis = 'ohne_abo' and n.created_at > now() - interval '7 days'
   and (p.id is null or p.role = 'disposition')
 group by 1 order by 1;
-- Q6 · par forme d'adresse (an) : quelle diffusion touche le plus de destinataires, et combien de test
select case when n.an = 'dispo' then 'dispo' when n.an like 'dispo:%' then 'dispo:<rolle>' when n.an like 'konto:%' then 'konto:<id>'
            else coalesce(nullif(split_part(n.an, ':', 1), ''), '(null)') end as an_form,
       count(distinct n.empfaenger_id) as personnes, count(*) as avis,
       count(*) filter (where lower(coalesce(p.email,'')) like '%@josan-test.invalid') as avis_test,
       count(*) filter (where p.id is not null and not coalesce(p.aktiv, true)) as avis_inactifs
  from public.notifications n left join public.profiles p on p.id = n.empfaenger_id
 where n.push_ergebnis = 'ohne_abo' and n.created_at > now() - interval '7 days'
   and (p.id is null or p.role = 'disposition')
 group by 1 order by 3 desc;
-- Q7 · comptes disposition par état aujourd'hui
select case when lower(coalesce(email,'')) like '%@josan-test.invalid' then 'test' else 'reel' end as art,
       count(*) filter (where coalesce(aktiv, true)) as actifs, count(*) filter (where not coalesce(aktiv, true)) as inactifs
  from public.profiles where role = 'disposition' group by 1 order by 1;
rollback;
