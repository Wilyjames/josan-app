-- RAPPELS-PUSH · Q3 bis · QUI SONT LES 26 DESTINATAIRES DISPO « ohne_abo » (7 j) · LECTURE SEULE · comptes seulement.
-- Hypothèse du code (glocke_empfaenger, 20261029180800) : le filtre est `p.aktiv`, AUCUN filtre de compte test ;
-- 'dispo' = tous les profils role='disposition' actifs → les comptes test @josan-test.invalid reçoivent chaque cloche « dispo ».
begin read only;
-- Q5 · destinataires disposition des avis ohne_abo (7 j), par catégorie
select case when lower(coalesce(p.email,'')) like '%@josan-test.invalid' then 'testkonto' else 'echt' end as art,
       coalesce(p.aktiv, true) as aktiv_heute,
       count(distinct n.empfaenger_id) as personen, count(*) as avis
  from public.notifications n join public.profiles p on p.id = n.empfaenger_id
 where n.push_ergebnis = 'ohne_abo' and n.created_at > now() - interval '7 days' and p.role = 'disposition'
 group by 1, 2 order by 1, 2;
-- Q6 · par adresse de la cloche (an) : quelle diffusion touche le plus de destinataires
select case when n.an = 'dispo' then 'dispo' when n.an like 'dispo:%' then 'dispo:<rolle>' when n.an like 'konto:%' then 'konto:<id>' else coalesce(split_part(n.an, ':', 1), '(null)') end as an_form,
       count(distinct n.empfaenger_id) as personen, count(*) as avis,
       count(*) filter (where lower(coalesce(p.email,'')) like '%@josan-test.invalid') as avis_an_testkonten
  from public.notifications n join public.profiles p on p.id = n.empfaenger_id
 where n.push_ergebnis = 'ohne_abo' and n.created_at > now() - interval '7 days' and p.role = 'disposition'
 group by 1 order by 3 desc;
-- Q7 · comptes test disposition encore actifs
select count(*) filter (where coalesce(aktiv, true)) as aktiv, count(*) as gesamt
  from public.profiles where role = 'disposition' and lower(coalesce(email,'')) like '%@josan-test.invalid';
rollback;
