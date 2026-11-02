-- ============================================================
--  BUGS-947 · T2 / X7① (routage L16) — LE PENDANT EN LECTURE DU P1 :
--  `app_state_lesbar` FINIT PAR « else true ».
--
--  CE QUI EST MESURE. `app_state_lesbar` (derniere definition :
--  20261009150000, lignes 48-62) nomme QUATRE cas — `state:lohnsaetze`,
--  `state:lohnkosten`, les cles de paie (`app_state_ist_lohn`) et
--  `state:personalakte` — puis rend `else true`. Toute autre cle de
--  `app_state` est donc LISIBLE par n'importe quel compte connecte, par la
--  porte REST, sans ouvrir un ecran. Deux cles le rendent grave :
--
--   · `app:stammdaten` porte la fiche de chaque homme : `pin`, `tel`,
--     `notfall*`. Un Mitarbeiter connecte lit les codes et les telephones de
--     toute la maison.
--   · `state:finanzen` porte les recettes saisies a la main (n°279).
--
--  La migration 20260807000000 ferme la porte ANONYME ; celle-ci est l'autre
--  moitie, et la migration de 20261009150000 le dit elle-meme : « CE QU'ELLE
--  NE PRETEND PAS FAIRE. Separer les roles PAR LIGNE ».
--
--  ------------------------------------------------------------
--  POURQUOI CELLE-CI ARRIVE DESARMEE, ALORS QUE LA MATRICE D'ECRITURE
--  (20261016090000) ARRIVE ARMEE. La difference n'est pas la prudence, c'est
--  la PREUVE disponible.
--
--  Pour l'ECRITURE, la maison DECLARE ses portes : `torWache(<domaine>)`
--  devant chaque magasin. La matrice serveur se derive donc du code, et son
--  invariant se demontre — « une cle n'entre que si TOUS ses ecrivains
--  passent par une porte declaree » — si bien que le serveur ne refuse jamais
--  plus que l'ecran. Un banc le mesure dans PGlite.
--
--  Pour la LECTURE, il n'y a AUCUNE declaration equivalente : « le droit de
--  regarder vit dans les vues (DISPO_ALLOW), pas dans la matrice d'ecriture »
--  (lib/torwache.js, note de `mitWache`). Les ecrans lisent `sGet(<cle>)` sans
--  rien declarer, et je ne peux pas, sans jouer l'application, etablir la
--  liste des profils qui ouvrent chaque ecran. Or une lecture refusee ne LEVE
--  PAS : la policy rend ZERO LIGNE et le client retombe sur sa valeur par
--  defaut (20260813120000 l'ecrit : « Un profil non autorise ne recoit PAS
--  d'erreur — il recoit zero ligne »). Un verrou de lecture pose de travers
--  VIDE donc un ecran EN SILENCE, et personne ne saura pourquoi.
--
--  Armer sans mesure, ici, ce serait remplacer une fuite par une panne muette.
--  La regle de la maison s'applique a moi aussi : un vert qu'on n'a pas
--  mesure n'est pas un vert.
--
--  CE QUE WILFRID DOIT MESURER AVANT D'ARMER — la marche a suivre est dans
--  docs/AUTOPILOT/BUGS-947/RAPPORT-L15.md, et la voici en deux lignes :
--  pour chaque cle ci-dessous, quels PROFILS ouvrent les ecrans qui la lisent.
--    · `state:finanzen` est lu par ln/hooks.js:143, statistik,
--      dateien/BaustellenPostfach.jsx:743 et dokumentation/repository.js:757 ;
--    · `app:stammdaten` est lu par tout l'ecran legacy (App.jsx:1770) — et
--      c'est le vrai probleme : CETTE CLE MELANGE la fiche personnelle
--      (`pin`, `tel`, `notfall*`) avec la configuration de la maison
--      (`funktionen`, `schreibrechte`, `kunden`, `preis`). La RLS juge la
--      LIGNE, pas le champ : aucun verrou pose ici ne peut rendre
--      `schreibrechte` a tous et `pin` a la seule Verwaltung.
--      LA CORRECTION REELLE EST DE SCINDER LA CLE — les champs personnels
--      vers `state:personalakte` (deja garde par `personal.select`), le reste
--      dans `app:stammdaten`. C'est un travail d'ecran ET de donnee, hors du
--      lot L15 : il est nomme dans le rapport pour la coordination. La branche
--      ci-dessous est posee et PRETE, elle n'a de sens qu'APRES la scission.
--  ------------------------------------------------------------
--
--  IDEMPOTENTE : `create table if not exists`, `on conflict do nothing`,
--  `create or replace`.
--
--  BANC : src/__tests__/bugs947/l15/t2-app-state-lesen-sensible-schluessel.test.js
-- ============================================================

-- ------------------------------------------------------------
-- 1) LES CLES SENSIBLES ET LA PERMISSION QUE CHACUNE EXIGE.
--    Une table, pour que la liste se LISE et se corrige sans migration.
-- ------------------------------------------------------------
create table if not exists public.app_state_lesematrix (
  grundschluessel text primary key,
  permission      text not null,
  -- `scharf` PAR CLE : `state:finanzen` peut s'armer sans attendre la
  -- scission de `app:stammdaten`, et inversement.
  scharf          boolean not null default false,
  notiz           text
);
comment on table public.app_state_lesematrix is
  'Les cles de app_state dont la LECTURE exige une permission. Desarmees par defaut : une lecture refusee ne leve pas, elle rend zero ligne, donc un verrou pose de travers vide un ecran en silence. Armer une cle = update scharf = true, apres avoir mesure quels profils ouvrent les ecrans qui la lisent.';

insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('state:finanzen', 'rentabilitaet.select', false,
   'Recettes saisies a la main (n°279). Lue par ln/hooks.js:143, statistik, dateien/BaustellenPostfach.jsx:743, dokumentation/repository.js:757. Mesurer ces quatre ecrans avant d armer.'),
  ('app:stammdaten', 'personal.select', false,
   'MELANGE la fiche personnelle (pin, tel, notfall) et la configuration de la maison (funktionen, schreibrechte). La RLS juge la ligne, pas le champ : cette branche n a de sens qu APRES la scission de la cle. Ne pas armer avant.')
on conflict (grundschluessel) do nothing;

alter table public.app_state_lesematrix enable row level security;
do $$ begin
  revoke all on public.app_state_lesematrix from authenticated, anon;
exception when others then null; end $$;

-- ------------------------------------------------------------
-- 2) LE VERDICT DE LECTURE. `null` = la matrice ne se prononce pas (cle
--    absente, ou cle presente mais desarmee) et le repli d'avant vaut.
-- ------------------------------------------------------------
create or replace function public.app_state_lese_urteil(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select case when m.grundschluessel is null then null
              when not m.scharf             then null
              else public.authorize(m.permission) end
    from (select 1) eins
    left join public.app_state_lesematrix m
           on m.grundschluessel = public.app_state_grundschluessel(p_key);
$$;

comment on function public.app_state_lese_urteil(text) is
  'Le verdict de lecture pour cette cle : true/false quand la cle est dans app_state_lesematrix ET armee, NULL sinon (le repli d''avant vaut).';

-- ------------------------------------------------------------
-- 3) LE PREDICAT DE LECTURE. Les quatre branches nommees restent PREMIERES
--    et a l'identique (20261009150000) ; la matrice juge ensuite ; le repli
--    d'avant ferme la liste. Aucun droit n'est retire tant que rien n'est arme.
-- ------------------------------------------------------------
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
              when public.app_state_lese_urteil(p_key) is not null
                   then public.app_state_lese_urteil(p_key)
              else true end;
$$;

comment on function public.app_state_lesbar(text) is
  'Qui LIT quelle cle du KV app_state. L''ordre EST la regle. state:lohnsaetze : lohnsatz.select. state:lohnkosten : lohn.select ou personalkosten.select. Toute autre cle de paie : lohn.select. state:personalakte : personal.select. '
  'BUGS-947 T2 (16.10.2026) : ensuite app_state_lesematrix, pour les cles sensibles que le « else true » laissait lire a tout compte connecte (app:stammdaten — les pin et les tel — et state:finanzen). Elle arrive DESARMEE, cle par cle : une lecture refusee ne leve pas, elle rend zero ligne, donc un verrou pose sans mesure vide un ecran en silence. Repli final inchange : true.';

grant execute on function public.app_state_lese_urteil(text) to authenticated, service_role;
grant execute on function public.app_state_lesbar(text)      to authenticated, service_role;

-- ------------------------------------------------------------
-- 4) CE QUE WILFRID LANCE POUR DECIDER, PUIS POUR ARMER.
--
--  a) l'etat de la matrice de lecture :
--       select * from public.app_state_lesematrix order by grundschluessel;
--
--  b) qui detient la permission exigee par chaque cle :
--       select m.grundschluessel, m.permission, rp.rolle
--         from public.app_state_lesematrix m
--         left join public.role_permissions rp on rp.permission = m.permission
--        order by 1, 3;
--
--  c) armer UNE cle, une fois ses ecrans mesures (exemple) :
--       update public.app_state_lesematrix set scharf = true
--        where grundschluessel = 'state:finanzen';
--
--  d) desarmer sur le champ si un ecran se vide :
--       update public.app_state_lesematrix set scharf = false
--        where grundschluessel = 'state:finanzen';
-- ------------------------------------------------------------

-- ------------------------------------------------------------
--  16.10.2026 (pose par la fenetre, loi de wache1) — la classe de la table,
--  dans la migration qui la cree.
-- ------------------------------------------------------------
insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values
  ('app_state_lesematrix', 'referenz',
   'BUGS-947 T2 : la matrice de LECTURE des clefs sensibles, semee par la migration, armement clef par clef. Reference de la maison : se garde.')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();
