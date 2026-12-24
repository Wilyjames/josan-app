-- =============================================================================
-- G1 (24.12.2026) · RECRÉER LES COMPTES DE CONNEXION APRÈS UNE PERTE TOTALE (base neuve, copie extérieure déjà rejouée).
-- La copie ne porte pas auth.users : les mots de passe restent chez Supabase. Sans compte de connexion, personne n'entre, même si tout est revenu.
-- CE QU'IL FAIT : pour chaque profil actif sans compte, un compte avec LE MÊME id et la même adresse, SANS mot de passe. Chacun passe ensuite par
--   « Passwort vergessen ». Un compte existant n'est jamais touché ; un profil sans adresse est nommé à la fin, à faire à la main.
-- À jouer dans l'éditeur SQL de Supabase de la base neuve, rôle postgres. D'abord sur le staging : le format d'auth appartient à Supabase.
-- =============================================================================
begin;
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                        confirmation_token, recovery_token, email_change_token_new, email_change)
select '00000000-0000-0000-0000-000000000000', p.id, 'authenticated', 'authenticated', lower(p.email), '', now(),
       '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, coalesce(p.created_at, now()), now(), '', '', '', ''
  from public.profiles p
 where p.aktiv and coalesce(p.email, '') <> ''
   and not exists (select 1 from auth.users u where u.id = p.id or lower(u.email) = lower(p.email));
insert into auth.identities (id, provider_id, user_id, identity_data, provider, created_at, updated_at)
select gen_random_uuid(), u.id::text, u.id, jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true), 'email', now(), now()
  from auth.users u join public.profiles p on p.id = u.id
 where not exists (select 1 from auth.identities i where i.user_id = u.id);
commit;
-- ce qui reste à faire à la main : un profil actif sans compte (pas d'adresse, ou adresse déjà prise par un autre compte)
select p.id, p.name, 'ohne Anmeldekonto' as stand from public.profiles p where p.aktiv and not exists (select 1 from auth.users u where u.id = p.id);
