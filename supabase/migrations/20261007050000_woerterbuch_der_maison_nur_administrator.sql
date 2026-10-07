-- ============================================================
--  LE WÖRTERBUCH DE LA MAISON : TOUS PROPOSENT, SEUL L'ADMINISTRATOR ACCEPTE.
--
--  07.10.2026, concept SMART V2 §3.4 et §9.4 ; clause 384, réponse 9 :
--  « Wer tient le Wörterbuch ? » → « L'Administrator seul » ; clause 392 :
--  « fait les migrations toi meme ».
--
--  CE QUE C'EST. Les mots que la maison apprend des corrections : « Lu » veut
--  dire Ludwigshafen, « der Alte » veut dire Stefan Muster. Ils vivent dans
--  app_state sous la clé « state:woerterbuch », une liste d'entrées
--  { wort, bedeutung, von, zeit, stand } tenue par src/lib/smart/woerterbuch.js.
--  Un Wörterbuch de la maison appartient à la maison : il voyage, il n'est pas
--  sur l'appareil.
--
--  LE DROIT, DES DEUX CÔTÉS. L'écran ne montre « Annehmen » et « Ablehnen » qu'à
--  l'Administrator ; mais une garde qui vit dans le navigateur n'est pas un
--  droit (leçon du 13.09, « app:ui »). Côté serveur, `app_state_schreibbar`
--  retombait sur `app_state_lesbar` pour toute clé non nommée, et sa dernière
--  branche est « else true » : n'importe quel compte connecté aurait pu
--  accepter un mot par la porte REST. On nomme donc la clé, et on lui donne
--  une permission : `woerterbuch.write`, au seul rôle `administrator`
--  (`rolle_aus_drole` envoie `master` sur `administrator`, 20260903031700).
--
--  LA LECTURE RESTE OUVERTE À TOUS : chacun doit recevoir les mots acceptés
--  pour que l'assistant les comprenne dans sa phrase. On ne touche pas
--  `app_state_lesbar`.
--
--  LA PROPOSITION PAR UN NON-ADMINISTRATOR passe par l'Administrator : l'écran
--  de la personne envoie sa correction par la cloche (une proposition est un
--  message), et c'est l'Administrator qui l'écrit dans la liste. Une liste à
--  deux écrivains aurait eu deux vérités ; une seule porte d'écriture, une
--  seule vérité.
--
--  LES BRANCHES PRÉCÉDENTES SONT REPRISES À L'IDENTIQUE depuis la dernière
--  définition (20260924070000, lohnklaerung) : app:ui, state:verwaltung,
--  state:lohnklaerung, les clés du Lohn, et le repli sur la lecture.
--
--  IDEMPOTENTE : `on conflict do nothing` et `create or replace`.
-- ============================================================

-- 1) LA PERMISSION, donnée à un seul rôle.
insert into public.role_permissions (rolle, permission) values
  ('administrator', 'woerterbuch.write')
on conflict do nothing;

-- 2) LE PRÉDICAT D'ÉCRITURE, avec sa branche neuve. Le nom RÉEL est jugé
--    (app_state_grundschluessel retire le préfixe « demo: »).
create or replace function public.app_state_schreibbar(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select case when public.app_state_grundschluessel(p_key) = 'app:ui'
                   then public.authorize('anzeige.write')
              when public.app_state_grundschluessel(p_key) = 'state:verwaltung'
                   then public.authorize('verwaltung.write')
              when public.app_state_grundschluessel(p_key) = 'state:lohnklaerung'
                   then public.authorize('lohn.write') or public.authorize('lohnklaerung.antworten')
              when public.app_state_grundschluessel(p_key) = 'state:woerterbuch'
                   then public.authorize('woerterbuch.write')
              when public.app_state_ist_lohn(p_key)   then public.authorize('lohn.write')
              else public.app_state_lesbar(p_key) end;
$$;

comment on function public.app_state_schreibbar(text) is
  'Qui peut ECRIRE cette cle de app_state. « app:ui » : le standard d''affichage, seul le master '
  '(anzeige.write). « state:verwaltung » : la Verwaltung (verwaltung.write). « state:lohnklaerung » : '
  'la paie ou la reponse de l''Einsatzleitung. « state:woerterbuch » : le Woerterbuch de la maison, '
  'seul l''Administrator accepte ou refuse un mot (woerterbuch.write) ; la LECTURE reste ouverte a '
  'tous pour que l''assistant comprenne les mots acceptes. Le choix personnel d''affichage, lui, vit '
  'dans josan:anzeige sur l''appareil.';
