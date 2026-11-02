-- ============================================================
--  22.10.2026, 00:05 : LA BASCULE. `app_state` SORT DE LA PUBLICATION.
--
--  C'EST ICI QU'EST L'ÉCONOMIE, et c'est pour cela qu'elle est seule dans son
--  fichier : une ligne qui se pose, une ligne qui se défait.
--
--  ⚠ ELLE NE SE POSE QU'APRÈS LE DÉPLOIEMENT DU CLIENT. Tant qu'un navigateur
--  sert l'ancien build, c'est `app_state` qu'il écoute ; l'en sortir avant
--  tuerait son temps réel en silence — il retomberait sur le filet des 20 s
--  et des 2 min d'`App.jsx`, sans un mot à la console, et l'écran aurait
--  l'air lent sans que rien ne dise pourquoi. Le nouveau client
--  (`src/supabase.js`, canal `app_state_rt` sur `app_state_signal`) et la
--  table de signaux (20261021234500) passent d'abord.
--
--  CE QU'ELLE VAUT. En production, `realtime.list_changes` tenait 51,8 % du
--  temps compté sur 125 h (470 414 appels à 74,67 ms) ; au staging, 34,9 %
--  (294 939 appels à 26,87 ms). Ce que le décodeur reconstruisait à chaque
--  écriture, c'était la VALEUR entière : au staging, un TOAST de 33 Mo dont
--  `backup:admin_reset:latest` à 32 Mo. Après la bascule il reconstruit une
--  ligne de signal : clé, version, heure.
--
--  COMMENT LA DÉFAIRE, si le temps réel s'en trouvait mal :
--      alter publication supabase_realtime add table public.app_state;
--  Le signal peut rester publié : un client qui écoute les deux reçoit deux
--  fois la même clé, et `echtzeitSammler` la dédoublonne (c'est un Set).
--
--  CE QU'ELLE NE FAIT PAS. Elle ne retire ni le déclencheur, ni la table de
--  signaux, ni aucune valeur de place.
-- ============================================================

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
     where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'app_state_signal'
  ) then
    raise exception 'app_state_signal n''est pas publie : poser 20261021234500 d''abord';
  end if;
  if exists (
    select 1 from pg_publication_tables
     where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'app_state'
  ) then
    alter publication supabase_realtime drop table public.app_state;
  end if;
end;
$$;

do $$
begin
  if exists (
    select 1 from pg_publication_tables
     where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'app_state'
  ) then
    raise exception 'app_state est encore dans la publication supabase_realtime';
  end if;
end;
$$;
