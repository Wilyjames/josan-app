-- RAPPELS-PUSH · POURQUOI SI PEU D'ABONNÉS · LECTURE SEULE · comptes seulement, aucun nom, aucune adresse.
begin read only;
-- Q1 · comptes actifs par rôle et par dernière connexion (F : comptes peu utilisés)
select p.role,
       count(*) filter (where u.last_sign_in_at >= now() - interval '3 days')  as connecte_3j,
       count(*) filter (where u.last_sign_in_at >= now() - interval '14 days') as connecte_14j,
       count(*) filter (where u.last_sign_in_at is null)                        as jamais,
       count(*)                                                                as actifs,
       count(*) filter (where exists (select 1 from public.push_subscriptions s where s.profile_id = p.id)) as mit_abo
  from public.profiles p join auth.users u on u.id = p.id
 where coalesce(p.aktiv, true) and p.email not like '%@josan-test.invalid'
 group by 1 order by 1;
-- Q2 · abonnements par rôle et famille d'appareil (C, D : iPhone installé ? PC ?)
select p.role,
       case when s.user_agent ilike '%iphone%' or s.user_agent ilike '%ipad%' then 'ios'
            when s.user_agent ilike '%android%' then 'android'
            when s.user_agent ilike '%windows%' then 'windows'
            when s.user_agent ilike '%mac os%' then 'mac'
            else 'autre' end as famille,
       count(*) as abos
  from public.push_subscriptions s join public.profiles p on p.id = s.profile_id
 group by 1, 2 order by 1, 2;
-- Q3 · avis non poussés faute d'abonnement, 7 jours, par rôle du destinataire (qui manque le plus)
select p.role, count(*) as ohne_abo_7j, count(distinct n.empfaenger_id) as personnes
  from public.notifications n join public.profiles p on p.id = n.empfaenger_id
 where n.push_ergebnis = 'ohne_abo' and n.created_at > now() - interval '7 days'
 group by 1 order by 2 desc;
-- Q4 · abonnements créés par jour depuis le 01.11, par rôle (l'invite du 03.11 a-t-elle produit quelque chose ? suivi de P5)
select (s.created_at at time zone 'Europe/Berlin')::date as tag, p.role, count(*) as neu
  from public.push_subscriptions s join public.profiles p on p.id = s.profile_id
 where s.created_at >= '2026-11-01'
 group by 1, 2 order by 1, 2;
rollback;
-- NON MESURABLE côté serveur : « verweigert » (permission bloquée dans le navigateur) et « Später » (localStorage).
