-- ---------------------------------------------------------------------------
--  Multi-profils par compte (Wortlaut 18.07 : « le multiple profil pour un
--  email »). Un compte Disposition peut porter PLUSIEURS rôles : après la
--  connexion, une page de choix du profil s'affiche (client : ProfilWahl +
--  droleListe()). `drole` reste le rôle par défaut/repli ; `droles` est la
--  liste complète (vide = utiliser drole).
--
--  Idempotent (ADD COLUMN IF NOT EXISTS) : sûr à rejouer et no-op si déjà là.
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column if not exists droles text[] not null default '{}';

comment on column public.profiles.droles is
  'Multi-profils : rôles Disposition de ce compte. Vide → utiliser drole. Le client lit droles sinon [drole] (voir droleListe()).';
