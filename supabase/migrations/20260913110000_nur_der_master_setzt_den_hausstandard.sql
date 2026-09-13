-- ============================================================
--  SEUL LE MASTER POSE LA POLICE, LA TAILLE ET LA LANGUE DE LA MAISON.
--
--  13.09.2026, question de Wilfrid : « seul le master peut pouvoir modifier ».
--
--  CE QUI MANQUAIT, ET C'EST UN DROIT, PAS UNE PRESENTATION. L'ecran qui pose
--  le standard (App.jsx, section « ANZEIGE — STANDARD FÜR ALLE ») est bien
--  reserve a `drole==="master"` — mais cette garde vit dans le NAVIGATEUR.
--  Cote serveur, `app_state_schreibbar('app:ui')` ne reconnaissait aucun motif
--  et retombait sur `app_state_lesbar`, dont la derniere branche est
--  « else true ». N'importe quel compte connecte pouvait donc poser, par la
--  porte REST et avec son propre jeton, la police et la taille de toute la
--  maison — sans jamais voir l'ecran qui le lui interdit.
--
--  C'EST EXACTEMENT LA FORME DU DEFAUT DEJA PAYE LE 12.09 avec le prefixe
--  « demo: » : un verrou qui reconnait une donnee au TEXTE de son nom laisse
--  passer tout nom qu'on n'a pas prevu. « app:ui » n'avait jamais ete nomme.
--
--  CE QU'ON POSE. Une permission neuve, `anzeige.write`, donnee au SEUL role
--  `administrator`. La correspondance est stricte et verifiable :
--  `rolle_aus_drole` (20260903031700) envoie `master` sur `administrator` et
--  `chefin` sur `geschaeftsfuehrung` — deux roles distincts. Accorder a
--  `administrator` seul dit donc « seul le master », et rien de plus large.
--
--  LA LECTURE RESTE OUVERTE A TOUS, et il le faut : chacun doit recevoir le
--  standard de la maison au demarrage. On ne touche donc pas
--  `app_state_lesbar` — seulement l'ECRITURE.
--
--  LE CHOIX PERSONNEL N'EST PAS CONCERNE : il vit dans `josan:anzeige`, le
--  stockage local de l'appareil, et ne traverse jamais le reseau.
--
--  IDEMPOTENTE : `on conflict do nothing` et `create or replace`.
-- ============================================================

-- 1) LA PERMISSION, donnee a un seul role. Si cette repartition doit changer
--    un jour, c'est CETTE ligne qu'il faut changer — elle est ici, en clair.
insert into public.role_permissions (rolle, permission) values
  ('administrator', 'anzeige.write')
on conflict do nothing;

-- 2) LE PREDICAT D'ECRITURE, avec sa branche neuve EN TETE. Les branches
--    suivantes sont celles du 12.09, inchangees, et le repli sur la lecture
--    aussi. On juge le nom REEL (app_state_grundschluessel retire le prefixe
--    « demo: »), sinon `demo:app:ui` passerait a cote du verrou.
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
              when public.app_state_ist_lohn(p_key)   then public.authorize('lohn.write')
              else public.app_state_lesbar(p_key) end;
$$;

comment on function public.app_state_schreibbar(text) is
  'Qui peut ECRIRE cette cle de app_state. « app:ui » porte le standard d''affichage de la maison '
  '(police, taille, langue) : seul le master le pose, via la permission anzeige.write donnee au seul '
  'role administrator. La LECTURE reste ouverte a tous — chacun doit recevoir ce standard au demarrage. '
  'Le choix personnel, lui, ne passe pas par ici : il vit dans josan:anzeige, sur l''appareil.';
