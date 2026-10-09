-- =============================================================================
--  LE STATISTIKER ET LE PROJEKTMANAGER LISENT LE COUT DU TRAVAIL PAR CHANTIER,
--  ET PLUS LA PAIE DE TOUT LE MONDE — 09.10.2026.
--
--  CE QUE LE BANC DE LA BASE A TROUVE. `npm run test:db` ne tournait plus
--  depuis le 25.09 (quatre migrations Supabase cassaient son Postgres). Remis
--  en marche, il rend un rouge qui n'est pas un chiffre perime :
--      « statistiker ne lit PAS state:lohn — attendu 0, obtenu 1 »
--
--  D'OU VIENT LA FUITE. 20260913160000 voulait une chose, et l'ecrit en
--  clair : faire lire au statistiker et au projektmanager la cle
--  `state:lohnkosten`, des SOMMES par chantier et par periode, « jamais un nom,
--  jamais un taux, jamais une heure, jamais un homme ». Pour y arriver elle a
--  donne `lohn.select`, la permission du SUIVI. Or `lohn.select` ouvre TOUT ce
--  que `app_state_ist_lohn` reconnait : `state:lohn` (les bulletins),
--  `state:nachweis`, `state:buero`, `state:lohnklaerung`... et les tables de
--  paie et du Buero dont la RLS juge par `lohn.select` (20260912170000), et
--  les Lohnabzuege du Kraftstoff (20260912180000). L'ecran du statistiker ne
--  les montre pas ; le reseau les lui livre. C'est l'invariante que la maison
--  tient depuis Q15 : « ce que l'ecran cache, le reseau le cache aussi ».
--
--  CE QUE CE FICHIER FAIT, ET RIEN DE PLUS.
--   ① une permission ETROITE, `personalkosten.select`, pour les deux roles
--      qui portent la vue `rentab` sans porter `loehne` ;
--   ② `app_state_lesbar` ouvre `state:lohnkosten` (et lui seul) a cette
--      permission, en plus de `lohn.select` qui la lisait deja ;
--   ③ les deux roles rendent `lohn.select`.
--  Le nom ne commence pas par « lohn » a dessein : le banc Q13 tient que ni
--  l'unterkunft, ni la fahrgemeinschaft, ni le projektmanager ne portent une
--  permission `lohn%`.
--
--  CE QU'IL NE TOUCHE PAS. Le Qualitaetsmanagement garde `lohn.select` et
--  `lohnsatz.select` (ordre de Wilfrid du 01.10, 20261001120200). L'ecriture
--  ne bouge pas : `state:lohnkosten` reste ecrite sous `lohn.write`.
--
--  Idempotente. A appliquer en production par la main de Wilfrid.
-- =============================================================================

insert into public.role_permissions (rolle, permission) values
  ('statistiker',    'personalkosten.select'),
  ('projektmanager', 'personalkosten.select')
on conflict do nothing;

delete from public.role_permissions
 where permission = 'lohn.select'
   and rolle in ('statistiker', 'projektmanager');

create or replace function public.app_state_lesbar(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select case when public.app_state_grundschluessel(p_key) = 'state:lohnsaetze'
                   then public.authorize('lohnsatz.select')
              when public.app_state_grundschluessel(p_key) = 'state:lohnkosten'
                   then public.authorize('lohn.select') or public.authorize('personalkosten.select')
              when public.app_state_ist_lohn(p_key)     then public.authorize('lohn.select')
              when public.app_state_ist_personal(p_key) then public.authorize('personal.select')
              else true end;
$$;
