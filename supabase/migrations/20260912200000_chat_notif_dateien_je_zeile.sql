-- =============================================================================
--  20260912130000_chat_notif_dateien_je_zeile.sql
--  GROUPE « chat-notifications-dateien » : UNE LIGNE PAR FAIT.
--
--  Wortlaut n°211 : « il faut que chaque prossessus a sa propre table », « il
--  ne doit plus avoir de probleme de collision ». Wortlaut n°215 : « tu dois
--  faire les migration pour tout les processus.. n oublie aucun couloir ».
--
--  CE FICHIER EST LA SUITE DIRECTE de 20260912120000_chat_eine_zeile_je_
--  nachricht.sql, qui a ouvert le seul couloir « chat:konv:<id> ». Rien de ce
--  qu il a posé n est recréé ici : les tables konversationen, nachrichten et
--  nachricht_lesungen sont COMPLÉTÉES par ALTER là où le déversement perdrait
--  encore de la donnée, et les onze autres couloirs du groupe reçoivent leur
--  table.
--
--  LA QUESTION QUI DÉCIDAIT DU RÉSULTAT, ET SA RÉPONSE.
--  « Les index (state:chatindex, state:fileindex) disparaissent-ils une fois
--  en table ? » OUI, les deux, et sans remplaçant. Ils n existent que parce que
--  window.storage n a pas de porte de listage (src/supabase.js:175 à 345) :
--  une famille de clefs construites n y est retrouvable que si quelqu un tient
--  la liste à la main. Une table, elle, se liste : « select source_key from
--  konversationen », « select id from dateien ». L index n est donc pas une
--  donnée métier, c est une béquille de client, et la porter en table
--  fabriquerait une seconde vérité qui divergerait de la première le jour où
--  une écriture d index échouerait. C est exactement le défaut n°442 (un
--  message posé, lisible de son côté, invisible du bureau pour toujours) et
--  l invariant R21 (« aucune ligne sans fichier, aucun fichier sans ligne ») :
--  les deux disparaissent avec l index, parce que la ligne EST le fichier.
--
--  CE QUI NE SE DÉPLACE PAS, ET POURQUOI C EST DIT ICI.
--   · state:hinweise : la cloche en dérive des notifications à la lecture
--     (modules/notifications/repository.js, kv.list). Ce couloir appartient au
--     groupe Planung/Baustellen. Conséquence assumée ci-dessous : la table des
--     accusés est adressée par un id TEXTE et non par une clef étrangère,
--     sinon l accusé d une notification dérivée n aurait nulle part où vivre.
--   · push_subscriptions existe depuis le 17.07 et le backend KV ne l alimente
--     pas (les trois méthodes push sont des no-op). Rien à déverser.
--   · les clefs préfixées « demo: » (magasin parallèle, storage.js:169) ne sont
--     PAS déversées : la démo reste sur le KV tant que read_from vaut « kv ».
--
--  Idempotente : create table if not exists, add column if not exists, create
--  index if not exists, do-blocks pour les contraintes, et le déversement est
--  une FONCTION que ce fichier n exécute pas.
-- =============================================================================

-- ---------------------------------------------------------------------------
--  1) Les permissions dont les policies de ce fichier ont besoin.
-- ---------------------------------------------------------------------------
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'mitteilungen.select'),
  ('geschaeftsfuehrung', 'mitteilungen.select'),
  ('teamleiter',         'mitteilungen.select'),
  ('einsatzplaner',      'mitteilungen.select'),
  ('einsatzleiter',      'mitteilungen.select'),
  ('statistiker',        'mitteilungen.select'),
  ('verwaltung',         'mitteilungen.select'),
  ('lohn',               'mitteilungen.select'),
  ('ln_manager',         'mitteilungen.select'),
  ('kraftstoff',         'mitteilungen.select'),
  ('fuhrpark',           'mitteilungen.select'),
  ('materialwirtschaft', 'mitteilungen.select')
on conflict do nothing;

insert into public.role_permissions (rolle, permission) values
  ('administrator',      'mitteilungen.write'),
  ('geschaeftsfuehrung', 'mitteilungen.write'),
  ('teamleiter',         'mitteilungen.write'),
  ('einsatzplaner',      'mitteilungen.write'),
  ('einsatzleiter',      'mitteilungen.write'),
  ('verwaltung',         'mitteilungen.write'),
  ('lohn',               'mitteilungen.write'),
  ('ln_manager',         'mitteilungen.write'),
  ('kraftstoff',         'mitteilungen.write'),
  ('fuhrpark',           'mitteilungen.write'),
  ('materialwirtschaft', 'mitteilungen.write')
on conflict do nothing;

insert into public.role_permissions (rolle, permission) values
  ('administrator',      'interne_post.write'),
  ('geschaeftsfuehrung', 'interne_post.write'),
  ('teamleiter',         'interne_post.write'),
  ('einsatzplaner',      'interne_post.write'),
  ('einsatzleiter',      'interne_post.write'),
  ('statistiker',        'interne_post.write'),
  ('verwaltung',         'interne_post.write'),
  ('lohn',               'interne_post.write'),
  ('ln_manager',         'interne_post.write'),
  ('kraftstoff',         'interne_post.write'),
  ('fuhrpark',           'interne_post.write'),
  ('materialwirtschaft', 'interne_post.write')
on conflict do nothing;

-- dateien.select existe depuis le 18.07 (seed_config). L écriture, elle,
-- n avait pas de nom : les portes du module dateien lisent la matrice
-- applicative (src/lib/roles.js, domaine « dateien ») et rien côté serveur ne
-- la disait. Elle le dit maintenant.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'dateien.write'),
  ('geschaeftsfuehrung', 'dateien.write'),
  ('teamleiter',         'dateien.write'),
  ('einsatzplaner',      'dateien.write'),
  ('einsatzleiter',      'dateien.write'),
  ('verwaltung',         'dateien.write'),
  ('ln_manager',         'dateien.write'),
  ('kraftstoff',         'dateien.write'),
  ('fuhrpark',           'dateien.write'),
  ('materialwirtschaft', 'dateien.write')
on conflict do nothing;

-- ---------------------------------------------------------------------------
--  2) LES CANAUX DU COMPTE CONNECTÉ.
--     Le magasin adresse une cloche par une CHAÎNE (« ma:<id> »,
--     « dispo:<drole> », « konto:<email> », « global ») et non par un uuid de
--     profil : un salarié n a pas toujours de ligne dans profiles, et un avis
--     adressé à une Abteilung n a aucun destinataire nominatif. La RLS a donc
--     besoin de savoir quelles chaînes SONT le compte connecté.
-- ---------------------------------------------------------------------------
create or replace function public.eigene_meldungs_kanaele()
returns text[]
language sql stable
security definer set search_path = public, pg_temp
as $$
  select coalesce(array_agg(distinct k), '{}'::text[])
  from (
    select 'konto:' || lower(p.email) as k from public.profiles p
      where p.id = auth.uid() and p.email is not null
    union all
    select 'dispo:' || d from public.profiles p,
      unnest(array[p.drole] || coalesce(p.droles, '{}')) as t(d)
      where p.id = auth.uid() and d is not null and d <> ''
    union all
    select 'ma:' || m.source_key from public.profiles p
      join public.mitarbeiter m on m.id = p.mitarbeiter_uuid
      where p.id = auth.uid() and m.source_key is not null
    union all
    select 'global'
  ) s
$$;
grant execute on function public.eigene_meldungs_kanaele() to authenticated, service_role;
comment on function public.eigene_meldungs_kanaele() is
  'Les adresses du magasin qui désignent le compte connecté (ma:<id>, dispo:<drole>, konto:<email>, global). Lue par la RLS des accusés de cloche.';

-- ---------------------------------------------------------------------------
--  3) CHAT : ce que le fichier du 12.09 (120000) n a pas pu porter.
--
--     ① le JOUR d un fil de Schicht. L identifiant est
--        s_<slug(semaine)>_b<bloc>_t<jour> (modules/chat/logic.js:36) ; les
--        colonnes woche_tag et block_index existent, tag_index manquait. Sans
--        elle, deux fils du même bloc à deux jours différents se lisent comme
--        un seul dès qu on interroge par (semaine, bloc).
--     ② la PIÈCE JOINTE d un message. nachrichten.datei_id est un uuid qui
--        pointe la table dateien ; le magasin, lui, porte dateiId, un id de
--        client (uid(), format.js:233) et dateiName, le nom affiché dans la
--        bulle. Déverser sans ces deux colonnes perdrait la pièce jointe de
--        tous les messages du chat.
--     ③ QUI a corrigé, QUI a retiré : le magasin nomme l auteur du geste, les
--        colonnes ajoutées le 12.09 ne datent que le geste.
-- ---------------------------------------------------------------------------
alter table public.konversationen
  add column if not exists tag_index integer;
comment on column public.konversationen.tag_index is
  'Pour typ=schicht : le jour dans le bloc (le _t<n> de s_<semaine>_b<bloc>_t<jour>). Sans lui, deux jours du même bloc se confondent.';

alter table public.nachrichten
  add column if not exists datei_source_id     text,
  add column if not exists datei_name          text,
  add column if not exists bearbeitet_von      text,
  add column if not exists zurueckgezogen_von  text;
comment on column public.nachrichten.datei_source_id is
  'L id de la pièce jointe côté magasin (file:<id>). datei_id, lui, est l uuid de la table dateien quand la pièce y est déjà.';
comment on column public.nachrichten.datei_name is
  'Le nom affiché dans la bulle. Il vit dans le message et non dans le fichier : un fichier renommé ne réécrit pas les bulles déjà lues.';

create index if not exists konversationen_tag_idx
  on public.konversationen (woche_tag, block_index, tag_index);

-- nachricht_lesungen est née fermée le 12.09 (revoke all). Elle le reste pour
-- anon ; elle s ouvre ici aux participants, faute de quoi la pastille de non
-- lus ne pourrait pas se poser une fois la bascule faite.
alter table public.nachricht_lesungen enable row level security;
drop policy if exists nachricht_lesungen_select on public.nachricht_lesungen;
create policy nachricht_lesungen_select on public.nachricht_lesungen
  for select to authenticated
  using (exists (
    select 1 from public.nachrichten n
    where n.id = nachricht_id and public.ist_teilnehmer(n.konversation_id)
  ));
drop policy if exists nachricht_lesungen_eigene on public.nachricht_lesungen;
create policy nachricht_lesungen_eigene on public.nachricht_lesungen
  for all to authenticated
  using (('ma:' || leser_id) = any (public.eigene_meldungs_kanaele())
         or ('dispo:' || leser_id) = any (public.eigene_meldungs_kanaele()))
  with check (('ma:' || leser_id) = any (public.eigene_meldungs_kanaele())
         or ('dispo:' || leser_id) = any (public.eigene_meldungs_kanaele()));

revoke all on public.nachricht_lesungen from anon;
grant select, insert, delete on public.nachricht_lesungen to authenticated;
grant all on public.nachricht_lesungen to service_role;

-- ---------------------------------------------------------------------------
--  4) MITTEILUNGEN — le fil salarié vers Disposition (state:msgs).
--
--     CE QUE LA CLEF FAISAIT. state:msgs est UNE ligne qui porte TOUTE la
--     correspondance de l entreprise, et elle s écrit par le miroir React
--     (App.jsx:1219, spiegelSchreiben) : hors repository, hors file sérielle.
--     Un salarié qui signale un problème pendant qu un Einsatzleiter répond à
--     un autre : les deux écrivent le tableau entier, le second l emporte, et
--     le premier message n a jamais existé. Aucune erreur à l écran.
--
--     UNE LIGNE = UN MESSAGE. Deux insertions ne se marchent pas dessus.
--
--     Les deux quittances restent des BOOLÉENS parce que le magasin ne les a
--     jamais datées (rd, rm). Leur inventer une date au déversement ferait dire
--     à la table quelque chose que personne n a mesuré.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.mitteilung_richtung as enum ('ma', 'dispo');
exception when duplicate_object then null; end $$;

create table if not exists public.mitteilungen (
  id                    uuid primary key default gen_random_uuid(),
  source_id             text unique,
  mitarbeiter_id        uuid references public.mitarbeiter (id),
  mitarbeiter_source_id text,
  mitarbeiter_name      text,
  richtung              public.mitteilung_richtung not null,
  von_name              text,
  von_rolle             text,
  thema                 text,
  text                  text not null,
  datei_id              uuid references public.dateien (id),
  datei_source_id       text,
  gesendet_am           timestamptz not null default now(),
  gelesen_dispo         boolean not null default false,
  gelesen_ma            boolean not null default false,
  bearbeitet_am         timestamptz,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  created_by            uuid references public.profiles (id)
);
create index if not exists mitteilungen_ma_idx
  on public.mitteilungen (mitarbeiter_source_id, gesendet_am desc);
create index if not exists mitteilungen_ma_uuid_idx
  on public.mitteilungen (mitarbeiter_id, gesendet_am desc);
create index if not exists mitteilungen_offen_dispo_idx
  on public.mitteilungen (gesendet_am desc) where richtung = 'ma' and not gelesen_dispo;
create index if not exists mitteilungen_offen_ma_idx
  on public.mitteilungen (mitarbeiter_source_id) where richtung = 'dispo' and not gelesen_ma;
comment on table public.mitteilungen is
  'Un message du fil Mitarbeiter vers Disposition (remplace state:msgs). Une ligne = un message ; deux envois simultanés ne s écrasent plus.';
comment on column public.mitteilungen.mitarbeiter_source_id is
  'L id de Stammdaten (maId du magasin). Conservé même quand mitarbeiter_id a pu être résolu : c est lui que portent les messages anciens.';

-- Un client ne réécrit pas l identité d un message déjà posé.
create or replace function public.mitteilung_schutz()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if public.jwt_rolle() is null then
    return new;
  end if;
  if new.source_id             is distinct from old.source_id
     or new.mitarbeiter_id     is distinct from old.mitarbeiter_id
     or new.mitarbeiter_source_id is distinct from old.mitarbeiter_source_id
     or new.richtung           is distinct from old.richtung
     or new.gesendet_am        is distinct from old.gesendet_am then
    raise exception 'Identität einer Mitteilung ist unveränderlich'
      using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists trg_00_schutz on public.mitteilungen;
create trigger trg_00_schutz before update on public.mitteilungen
  for each row execute function public.mitteilung_schutz();

-- ---------------------------------------------------------------------------
--  5) INTERNE POST — le courrier interne du bureau (state:dispomsgs).
--
--     CE QUE LA CLEF FAISAIT. Une ligne unique portait les courriers ET leurs
--     accusés de lecture (readBy). Ouvrir un courrier réécrivait donc la liste
--     entière : deux lectures dans la même seconde, et l une des deux
--     disparaissait (App.jsx:12427 réécrit tout le tableau).
--
--     DEUX TABLES, PARCE QU IL Y A DEUX UNITÉS. Un courrier est un fait ; être
--     destinataire d un courrier en est un autre, et c est celui-là que la
--     lecture modifie. Une ligne par (courrier, personne) : lire chez soi ne
--     touche plus la ligne de personne d autre.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.post_empfaenger_art as enum (
  'an',      -- destinataire principal
  'cc',      -- copie
  'leser'    -- a lu sans figurer dans an/cc (readBy du magasin qu aucun destinataire ne réclame)
);
exception when duplicate_object then null; end $$;

create table if not exists public.interne_post (
  id          uuid primary key default gen_random_uuid(),
  source_id   text unique,
  von_email   text,
  von_name    text,
  text        text not null,
  gesendet_am timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  created_by  uuid references public.profiles (id)
);
create index if not exists interne_post_von_idx on public.interne_post (von_email, gesendet_am desc);
comment on table public.interne_post is
  'Un courrier interne du bureau (remplace state:dispomsgs). Ses destinataires et leurs lectures vivent dans interne_post_empfaenger.';

create table if not exists public.interne_post_empfaenger (
  id         uuid primary key default gen_random_uuid(),
  post_id    uuid not null references public.interne_post (id) on delete cascade,
  empfaenger text not null,                      -- email en minuscules
  art        public.post_empfaenger_art not null default 'an',
  gelesen    boolean not null default false,
  gelesen_am timestamptz,
  created_at timestamptz not null default now(),
  unique (post_id, empfaenger)
);
create index if not exists interne_post_empfaenger_idx
  on public.interne_post_empfaenger (empfaenger) where not gelesen;
comment on table public.interne_post_empfaenger is
  'Un destinataire d un courrier interne, et SA lecture. Lire chez soi n écrit plus la ligne des autres.';

-- L expéditeur d un courrier est TOUJOURS le compte qui l envoie.
create or replace function public.interne_post_basis()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if public.jwt_rolle() is not null then
    new.created_by := auth.uid();
    select lower(p.email) into new.von_email from public.profiles p where p.id = auth.uid();
  end if;
  return new;
end $$;

drop trigger if exists trg_04_basis on public.interne_post;
create trigger trg_04_basis before insert on public.interne_post
  for each row execute function public.interne_post_basis();

-- ---------------------------------------------------------------------------
--  6) LA CLOCHE : state:notifv2 et state:notifstatus.
--
--     ① state:notifv2 est UNE ligne qui porte toutes les cloches vivantes de
--        l entreprise. Mesuré en production le 08.08 : une seule ouverture de
--        page la faisait passer de la version 18 à la 27, parce que chaque
--        sentinelle réémettait son constat et réécrivait la liste entière. La
--        table notifications existe depuis le 17.07 : une ligne = un avis.
--        Ce qui lui manquait pour recevoir le magasin :
--         · empfaenger_id était OBLIGATOIRE et pointe un profil. Le magasin
--           adresse « dispo:lohn » ou « ma:<id> » : une Abteilung n est pas une
--           personne, et un salarié n a pas toujours de compte. La colonne
--           devient facultative, et « an » porte l adresse telle quelle.
--         · ziel (l écran que le clic ouvre) et deadline (le report du snooze)
--           n avaient aucune colonne : les déverser sans elles rendrait chaque
--           cloche non cliquable et remettrait à zéro tous les reports.
--
--     ② state:notifstatus est UNE ligne qui porte le lu/accusé de TOUT LE
--        MONDE. Accuser réception chez soi réécrit la ligne où vivent les
--        accusés des autres. Une ligne = un accusé, c est à dire un couple
--        (avis, lecteur) : c est la vraie unité, et c est celle que le magasin
--        simulait déjà avec ses espaces « ma: » et « dispo: ».
-- ---------------------------------------------------------------------------
alter table public.notifications
  alter column empfaenger_id drop not null;
alter table public.notifications
  add column if not exists source_id         text,
  add column if not exists an                text,
  add column if not exists ziel              jsonb,
  add column if not exists deadline          timestamptz,
  add column if not exists zurueckgezogen_am timestamptz;

comment on column public.notifications.an is
  'L adresse du magasin : ma:<id>, dispo, dispo:<drole>, konto:<email>. Renseignée quand l avis ne vise pas UN profil nommé.';
comment on column public.notifications.ziel is
  'L écran que le clic ouvre ({view,wi} côté Disposition, {tab} côté Mitarbeiter). Sans elle une cloche migrée serait un clic mort.';
comment on column public.notifications.deadline is
  'La Frist, repoussée par le snooze. Sans elle, déverser remettrait tous les reports à zéro.';

create unique index if not exists notifications_source_id_unique
  on public.notifications (source_id) where source_id is not null;
create index if not exists notifications_an_idx
  on public.notifications (an, created_at desc) where an is not null;

-- Un avis vise quelqu un : un profil nommé, ou une adresse du magasin.
do $$ begin
alter table public.notifications
  add constraint notifications_ziel_ck
  check (empfaenger_id is not null or an is not null);
exception when duplicate_object then null; end $$;

create table if not exists public.notification_quittungen (
  id               uuid primary key default gen_random_uuid(),
  notification_id  uuid references public.notifications (id) on delete cascade,
  notif_source_id  text not null,
  leser            text not null,
  gelesen_am       timestamptz,
  bestaetigt_am    timestamptz,
  ablehnung_grund  text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (notif_source_id, leser)
);
create index if not exists notification_quittungen_leser_idx
  on public.notification_quittungen (leser, created_at desc);
create index if not exists notification_quittungen_notif_idx
  on public.notification_quittungen (notification_id);
comment on table public.notification_quittungen is
  'Un accusé : (avis, lecteur). Remplace state:notifstatus, où le « lu » de chacun réécrivait le « lu » de tous.';
comment on column public.notification_quittungen.notif_source_id is
  'L id de l avis TEL QUE LE MAGASIN LE NOMME, et non une clef étrangère seule : les cloches dérivées de state:hinweise (couloir de la Planung) n ont pas de ligne dans notifications, et leur accusé doit tout de même pouvoir exister. notification_id est posée quand la ligne existe.';
comment on column public.notification_quittungen.ablehnung_grund is
  'Le motif du refus, relu SUR la cloche et pas seulement au Verlauf (R7, 04.09.2026).';

-- ---------------------------------------------------------------------------
--  7) LES FICHIERS : file:<id>, foto:<id>, state:fileindex.
--
--     ATTENTION, ET C EST LA PART HONNÊTE DE CE FICHIER : file:<id> est DÉJÀ
--     une ligne par fichier. Il n y a AUCUNE collision à supprimer là. Ce qui
--     se répare ici, c est l INDEX : state:fileindex est la seule porte vers
--     les binaires (sauvegarde, restauration, démo), il a un seul écrivain et
--     aucun effaceur, et une ligne manquante vaut fichier perdu. La table le
--     rend inutile : elle se liste.
--
--     dateien existe depuis le 17.07 comme registre de Storage (bucket, pfad).
--     Ce qui lui manque pour recevoir le magasin : la clef d origine, le nom
--     affiché, et un endroit où poser le contenu tant que Storage n est pas
--     rempli. « inhalt » est ce vase de transition, pas une destination : le
--     magasin garde aujourd hui la même data URL dans app_state, donc la
--     transition ne coûte pas un octet de plus, et le jour où le fichier monte
--     dans Storage la colonne se vide.
-- ---------------------------------------------------------------------------
alter table public.dateien
  add column if not exists source_key text,
  add column if not exists name       text,
  add column if not exists inhalt     text;

create unique index if not exists dateien_source_key_unique
  on public.dateien (source_key) where source_key is not null;
comment on column public.dateien.source_key is
  'La clef du magasin : file:<id> ou foto:<id>. Pont du déversement, et clef du rejeu sans doublon.';
comment on column public.dateien.name is
  'Le nom d origine du fichier (le « name » du dépôt). pfad est un chemin, il ne se montre pas à un utilisateur.';
comment on column public.dateien.inhalt is
  'Vase de transition : la data URL telle qu elle vit aujourd hui dans app_state. Se vide quand le binaire monte dans Storage ; la ligne, elle, reste.';

-- ---------------------------------------------------------------------------
--  8) PROFILBILDER — le portrait d une personne (foto:<id>).
--
--     LA COLLISION EST DANS LE POINTEUR, PAS DANS LE BINAIRE. Le portrait lui
--     même est déjà une ligne (foto:<id>) ; mais SAVOIR qui a un portrait se
--     lit dans app:stammdaten.mitarbeiter pour les salariés et dans
--     state:dispoprofiles pour les accès Disposition. Changer une photo
--     réécrit donc le registre du personnel entier, ou la fiche de tous les
--     comptes. Deux personnes qui changent leur photo dans la même minute :
--     l une des deux revient.
--
--     UNE LIGNE = LE PORTRAIT D UNE PERSONNE, et l unicité est posée par la
--     base (une personne, un portrait).
-- ---------------------------------------------------------------------------
do $$ begin
create type public.bild_inhaber_art as enum (
  'mitarbeiter',  -- foto:<mitarbeiter.id>, indexé jusqu ici par app:stammdaten
  'zugang'        -- foto:d:<email>, indexé jusqu ici par state:dispoprofiles
);
exception when duplicate_object then null; end $$;

create table if not exists public.profilbilder (
  id             uuid primary key default gen_random_uuid(),
  inhaber_art    public.bild_inhaber_art not null,
  inhaber_id     text not null,                 -- id de Stammdaten, ou email en minuscules
  mitarbeiter_id uuid references public.mitarbeiter (id),
  datei_id       uuid references public.dateien (id),
  source_key     text unique,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  created_by     uuid references public.profiles (id),
  unique (inhaber_art, inhaber_id)
);
create index if not exists profilbilder_ma_idx on public.profilbilder (mitarbeiter_id);
comment on table public.profilbilder is
  'Le portrait d UNE personne. Remplace le pointeur qui vivait dans app:stammdaten et state:dispoprofiles, où changer une photo réécrivait tout le registre.';

-- ---------------------------------------------------------------------------
--  9) BAUSTELLEN_FOTOS — une photo dans un Kasten (state:baustellenfotos et
--     state:baustellenfotos_papierkorb).
--
--     CE QUE LA CLEF FAISAIT. Un objet unique { "<semaine>|<bloc>": [ … ] }
--     portait les photos de TOUS les chantiers. Deux dépôts simultanés sur
--     deux chantiers différents : le second réécrit l objet entier, le premier
--     n existe plus. Une photo de chantier est une preuve de litige.
--
--     LA CORBEILLE N A PAS SA TABLE, ET C EST VOULU. Une photo à la corbeille
--     est la MÊME preuve, dans un autre état. Deux tables laisseraient la même
--     photo exister des deux côtés à la fois, c est à dire fabriqueraient
--     exactement la collision qu on supprime. geloescht_am porte l état, et la
--     remise au dossier n est qu une remise à null datée et motivée.
-- ---------------------------------------------------------------------------
create table if not exists public.baustellen_fotos (
  id                       uuid primary key default gen_random_uuid(),
  source_id                text not null,                -- l id de la photo dans le magasin
  baustelle_key            text not null,                -- « <weekTag>|<blockIndex> »
  baustelle_id             uuid references public.baustellen (id),
  datei_id                 uuid references public.dateien (id),
  datei_source_id          text,
  name                     text not null default 'Foto',
  notiz                    text,
  von                      text,
  aufgenommen_am           timestamptz not null default now(),
  geloescht_am             timestamptz,
  geloescht_von            text,
  geloescht_grund          text,
  wiederhergestellt_am     timestamptz,
  wiederhergestellt_von    text,
  wiederhergestellt_grund  text,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now(),
  created_by               uuid references public.profiles (id),
  unique (baustelle_key, source_id)
);
create index if not exists baustellen_fotos_kasten_idx
  on public.baustellen_fotos (baustelle_key, aufgenommen_am desc) where geloescht_am is null;
create index if not exists baustellen_fotos_korb_idx
  on public.baustellen_fotos (geloescht_am desc) where geloescht_am is not null;
create index if not exists baustellen_fotos_datei_idx on public.baustellen_fotos (datei_source_id);
comment on table public.baustellen_fotos is
  'Une photo dans le dossier d un Kasten. geloescht_am non nulle = corbeille (la même preuve, dans un autre état) ; la remise au dossier la remet à null avec son motif.';

-- ---------------------------------------------------------------------------
--  10) DATEI_BEARBEITUNG — le suivi d UNE pièce (state:dateien_status).
--
--     CE QUE LA CLEF FAISAIT. Un objet unique { "<id de pièce>": {status, ts,
--     bearbeiter, notiz} } pour toute la maison. Chaque Wächter, chaque
--     cascade, chaque geste du Datencenter réécrivait l objet entier : le
--     statut posé par quelqu un d autre pendant la lecture disparaissait.
--
--     POURQUOI CE N EST PAS UNE COLONNE DE dateien. Les clefs de ce suivi ne
--     sont pas toutes des fichiers : foto:<id>, tankbeleg:<id>, entfallen:<id>,
--     et des identifiants de pièces qui n ont pas de binaire du tout. Le mettre
--     sur dateien obligerait à inventer une ligne de fichier pour chaque pièce
--     qui n en est pas un. dateien.status reste le cycle de vie du FICHIER ;
--     cette table est le suivi de TRAVAIL de la pièce.
-- ---------------------------------------------------------------------------
create table if not exists public.datei_bearbeitung (
  id         uuid primary key default gen_random_uuid(),
  stueck_id  text not null unique,
  datei_id   uuid references public.dateien (id),
  status     public.datei_status not null default 'neu',
  notiz      text,
  bearbeiter text,
  gesetzt_am timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.profiles (id)
);
create index if not exists datei_bearbeitung_status_idx on public.datei_bearbeitung (status, gesetzt_am desc);
comment on table public.datei_bearbeitung is
  'Le suivi de travail d UNE pièce (state:dateien_status). stueck_id est l id que les écrans emploient : foto:<id>, tankbeleg:<id>, entfallen:<id>, ou un id nu.';

-- ---------------------------------------------------------------------------
--  11) DOKUMENT_ARCHIV — une pièce dont le chantier a disparu
--      (state:dateien_archiv, S77 du 05.09).
--
--      Même clef unique, même collision : archiver une pièce réécrivait
--      l archive entière. Une ligne = une pièce archivée, avec son origine.
-- ---------------------------------------------------------------------------
create table if not exists public.dokument_archiv (
  id                   uuid primary key default gen_random_uuid(),
  source_id            text not null unique,      -- la clef dans l objet du magasin
  dok_id               text not null unique,      -- l id que le centre voit (entfallen:<id> sauf quelle_bleibt)
  datei_id             uuid references public.dateien (id),
  datei_source_id      text,
  name                 text not null default 'Dokument',
  kategorie            text not null default 'sonstige',
  bezug                text,
  datum                date,
  wer                  text,
  herkunft             jsonb,
  quelle_bleibt        boolean not null default false,
  entfallene_baustelle text,
  quell_key            text,
  entfallen_am         timestamptz not null default now(),
  entfallen_grund      text,
  archiviert_von       text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  created_by           uuid references public.profiles (id)
);
create index if not exists dokument_archiv_kategorie_idx on public.dokument_archiv (kategorie);
create index if not exists dokument_archiv_baustelle_idx on public.dokument_archiv (entfallene_baustelle);
comment on table public.dokument_archiv is
  'Une pièce que la cascade d un chantier supprimé n a pas le droit de détruire (S77). Elle garde son fichier, sa catégorie et le nom du chantier disparu.';
comment on column public.dokument_archiv.entfallene_baustelle is
  'Le nom du chantier disparu, sous un champ qui N EST PAS « baustelle » : la cascade purge par ce mot là, et un homonyme supprimé plus tard emporterait sinon cette archive.';

-- ---------------------------------------------------------------------------
--  12) Triggers techniques : updated_at partout, audit là où la pièce prouve.
--      Pas d audit sur mitteilungen, interne_post, notifications et leurs
--      accusés : même raison qu en P2 et P6, ce sont des volumes de message et
--      l auditer doublerait la table sans rien apprendre. Le Verlauf applicatif
--      porte déjà l acte.
-- ---------------------------------------------------------------------------
drop trigger if exists trg_90_updated_at on public.mitteilungen;
create trigger trg_90_updated_at before update on public.mitteilungen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.interne_post;
create trigger trg_90_updated_at before update on public.interne_post
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.notification_quittungen;
create trigger trg_90_updated_at before update on public.notification_quittungen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.profilbilder;
create trigger trg_90_updated_at before update on public.profilbilder
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.baustellen_fotos;
create trigger trg_90_updated_at before update on public.baustellen_fotos
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.datei_bearbeitung;
create trigger trg_90_updated_at before update on public.datei_bearbeitung
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.dokument_archiv;
create trigger trg_90_updated_at before update on public.dokument_archiv
  for each row execute function public.setze_updated_at();

drop trigger if exists trg_99_audit on public.baustellen_fotos;
create trigger trg_99_audit after insert or update or delete on public.baustellen_fotos
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.dokument_archiv;
create trigger trg_99_audit after insert or update or delete on public.dokument_archiv
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.profilbilder;
create trigger trg_99_audit after insert or update or delete on public.profilbilder
  for each row execute function public.audit_zeile();

-- ---------------------------------------------------------------------------
--  13) RLS — deny by default, comme P2 à P6.
-- ---------------------------------------------------------------------------
alter table public.mitteilungen             enable row level security;
alter table public.interne_post             enable row level security;
alter table public.interne_post_empfaenger  enable row level security;
alter table public.notification_quittungen  enable row level security;
alter table public.profilbilder             enable row level security;
alter table public.baustellen_fotos         enable row level security;
alter table public.datei_bearbeitung        enable row level security;
alter table public.dokument_archiv          enable row level security;

-- mitteilungen : le salarié voit SON fil, le bureau voit les fils qu il traite.
drop policy if exists mitteilungen_select on public.mitteilungen;
create policy mitteilungen_select on public.mitteilungen
  for select to authenticated
  using (
    (select public.authorize('mitteilungen.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    or exists (
      select 1 from public.mitarbeiter m
      where m.id = (select public.eigene_mitarbeiter_id())
        and m.source_key = mitteilungen.mitarbeiter_source_id
    )
  );
drop policy if exists mitteilungen_insert on public.mitteilungen;
create policy mitteilungen_insert on public.mitteilungen
  for insert to authenticated
  with check (
    ((select public.authorize('mitteilungen.write')) and richtung = 'dispo')
    or (richtung = 'ma' and (
      mitarbeiter_id = (select public.eigene_mitarbeiter_id())
      or exists (
        select 1 from public.mitarbeiter m
        where m.id = (select public.eigene_mitarbeiter_id())
          and m.source_key = mitteilungen.mitarbeiter_source_id)))
  );
drop policy if exists mitteilungen_update on public.mitteilungen;
create policy mitteilungen_update on public.mitteilungen
  for update to authenticated
  using (
    (select public.authorize('mitteilungen.write'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  )
  with check (
    (select public.authorize('mitteilungen.write'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );

-- interne_post : l expéditeur et les destinataires, personne d autre.
drop policy if exists interne_post_select on public.interne_post;
create policy interne_post_select on public.interne_post
  for select to authenticated
  using (
    ('konto:' || coalesce(von_email, '')) = any (public.eigene_meldungs_kanaele())
    or exists (
      select 1 from public.interne_post_empfaenger e
      where e.post_id = interne_post.id
        and ('konto:' || e.empfaenger) = any (public.eigene_meldungs_kanaele())
    )
  );
drop policy if exists interne_post_insert on public.interne_post;
create policy interne_post_insert on public.interne_post
  for insert to authenticated
  with check ((select public.authorize('interne_post.write')));

drop policy if exists interne_post_empfaenger_select on public.interne_post_empfaenger;
create policy interne_post_empfaenger_select on public.interne_post_empfaenger
  for select to authenticated
  using (
    ('konto:' || empfaenger) = any (public.eigene_meldungs_kanaele())
    or exists (
      select 1 from public.interne_post p
      where p.id = post_id
        and ('konto:' || coalesce(p.von_email, '')) = any (public.eigene_meldungs_kanaele())
    )
  );
drop policy if exists interne_post_empfaenger_insert on public.interne_post_empfaenger;
create policy interne_post_empfaenger_insert on public.interne_post_empfaenger
  for insert to authenticated
  with check (exists (
    select 1 from public.interne_post p
    where p.id = post_id
      and ('konto:' || coalesce(p.von_email, '')) = any (public.eigene_meldungs_kanaele())
  ));
-- La lecture ne se pose que chez soi.
drop policy if exists interne_post_empfaenger_lesung on public.interne_post_empfaenger;
create policy interne_post_empfaenger_lesung on public.interne_post_empfaenger
  for update to authenticated
  using (('konto:' || empfaenger) = any (public.eigene_meldungs_kanaele()))
  with check (('konto:' || empfaenger) = any (public.eigene_meldungs_kanaele()));

-- notifications : la policy du 17.07 (empfaenger_id = auth.uid()) reste ; on
-- lui ajoute le cas du magasin, où l avis est adressé à une chaîne.
drop policy if exists notifications_select_an on public.notifications;
create policy notifications_select_an on public.notifications
  for select to authenticated
  using (an is not null and an = any (public.eigene_meldungs_kanaele()));

-- accusés : on n accuse que pour soi, et on ne lit que les siens.
drop policy if exists notification_quittungen_eigene on public.notification_quittungen;
create policy notification_quittungen_eigene on public.notification_quittungen
  for all to authenticated
  using (leser = any (public.eigene_meldungs_kanaele()))
  with check (leser = any (public.eigene_meldungs_kanaele()));

-- portraits : visibles de tout compte connecté (le plan, le chat et la fiche
-- équipe les montrent déjà) ; écriture par les rôles qui gèrent les pièces, et
-- par la personne elle même pour son propre portrait.
drop policy if exists profilbilder_select on public.profilbilder;
create policy profilbilder_select on public.profilbilder
  for select to authenticated using (true);
drop policy if exists profilbilder_schreiben on public.profilbilder;
create policy profilbilder_schreiben on public.profilbilder
  for all to authenticated
  using (
    (select public.authorize('dateien.write'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    or ('konto:' || inhaber_id) = any (public.eigene_meldungs_kanaele())
  )
  with check (
    (select public.authorize('dateien.write'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    or ('konto:' || inhaber_id) = any (public.eigene_meldungs_kanaele())
  );

-- photos de chantier : lues par qui voit le plan ou traite les pièces ;
-- écrites par les rôles habilités (la même matrice que le module dateien).
drop policy if exists baustellen_fotos_select on public.baustellen_fotos;
create policy baustellen_fotos_select on public.baustellen_fotos
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or (select public.authorize('dateien.select'))
  );
drop policy if exists baustellen_fotos_schreiben on public.baustellen_fotos;
create policy baustellen_fotos_schreiben on public.baustellen_fotos
  for all to authenticated
  using ((select public.authorize('dateien.write')))
  with check ((select public.authorize('dateien.write')));

drop policy if exists datei_bearbeitung_select on public.datei_bearbeitung;
create policy datei_bearbeitung_select on public.datei_bearbeitung
  for select to authenticated
  using (
    (select public.authorize('dateien.select'))
    or (select public.authorize('plan.select'))
  );
drop policy if exists datei_bearbeitung_schreiben on public.datei_bearbeitung;
create policy datei_bearbeitung_schreiben on public.datei_bearbeitung
  for all to authenticated
  using ((select public.authorize('dateien.write')))
  with check ((select public.authorize('dateien.write')));

drop policy if exists dokument_archiv_select on public.dokument_archiv;
create policy dokument_archiv_select on public.dokument_archiv
  for select to authenticated
  using ((select public.authorize('dateien.select')));
drop policy if exists dokument_archiv_schreiben on public.dokument_archiv;
create policy dokument_archiv_schreiben on public.dokument_archiv
  for all to authenticated
  using ((select public.authorize('dateien.write')))
  with check ((select public.authorize('dateien.write')));

-- dateien : un salarié doit pouvoir lire le binaire de SON portrait, sinon le
-- déversement le rendrait invisible à lui même (les lignes déversées n ont pas
-- de created_by, et la policy du 17.07 ne connaît que created_by ou
-- dateien.select).
drop policy if exists dateien_select_eigenes_portrait on public.dateien;
create policy dateien_select_eigenes_portrait on public.dateien
  for select to authenticated
  using (exists (
    select 1 from public.profilbilder b
    where b.datei_id = dateien.id
      and (b.mitarbeiter_id = (select public.eigene_mitarbeiter_id())
           or ('konto:' || b.inhaber_id) = any (public.eigene_meldungs_kanaele()))
  ));

-- ---------------------------------------------------------------------------
--  14) GRANTs minimaux. La RLS fait autorité ; anon n a rien (27.08).
-- ---------------------------------------------------------------------------
revoke all on public.mitteilungen, public.interne_post,
              public.interne_post_empfaenger, public.notification_quittungen,
              public.profilbilder, public.baustellen_fotos,
              public.datei_bearbeitung, public.dokument_archiv from anon;

grant select, insert, update on public.mitteilungen to authenticated;
grant select, insert on public.interne_post to authenticated;
grant select, insert, update on public.interne_post_empfaenger to authenticated;
grant select, insert, update on public.notification_quittungen to authenticated;
grant select, insert, update, delete on public.profilbilder to authenticated;
grant select, insert, update on public.baustellen_fotos to authenticated;
grant select, insert, update on public.datei_bearbeitung to authenticated;
grant select, insert, update on public.dokument_archiv to authenticated;

grant all on public.mitteilungen, public.interne_post,
             public.interne_post_empfaenger, public.notification_quittungen,
             public.profilbilder, public.baustellen_fotos,
             public.datei_bearbeitung, public.dokument_archiv to service_role;

-- ---------------------------------------------------------------------------
--  15) LE DÉVERSEMENT. Une fonction, et ce fichier NE L APPELLE PAS.
--
--      POURQUOI PAS D APPEL. Appliquer une migration et déplacer la donnée de
--      production sont deux décisions. La porte applique un fichier après
--      l autre et un échec au milieu laisse la moitié du travail fait : une
--      fonction se rejoue, se compte et se défait, un do-block anonyme non.
--
--      REJOUABLE : chaque insertion porte son on conflict do nothing sur la
--      clef d origine. Le passer deux fois ne double rien.
--
--      LE PIÈGE QUI A ÉTÉ MESURÉ EN LISANT LE CODE : trg_04_nachricht_basis
--      REFUSE toute insertion dans un fil archivé. Les fils archivés sont donc
--      créés « aktiv », remplis, puis archivés en fin de course. Sans cet
--      ordre, tous les messages des conversations archivées seraient perdus,
--      et l erreur serait levée fil par fil, sans dire ce qui manque.
-- ---------------------------------------------------------------------------
create or replace function public.uebernahme_chat_notif_dateien()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v      jsonb;
  r      record;
  e      jsonb;
  z      jsonb;
  k      text;
  v_konv uuid;
  v_typ  text;
  v_post uuid;
  v_txt  text;
  n_datei int := 0; n_bild int := 0; n_chat int := 0; n_msg int := 0;
  n_les  int := 0; n_mit int := 0; n_post int := 0; n_emp int := 0;
  n_notif int := 0; n_quitt int := 0; n_foto int := 0; n_korb int := 0;
  n_status int := 0; n_archiv int := 0;
begin
  -- (a) LES FICHIERS. file:<id> porte un objet {name,type,data} ;
  --     foto:<id> porte la data URL NUE (App.jsx:12028 et 14778) : deux formes,
  --     une seule table, et aucune des deux n est devinée.
  for r in select s.key as kk, s.value as vv from public.app_state s
            where (s.key like 'file:%' or s.key like 'foto:%')
              and s.value is not null and s.value <> 'null'
              and s.key not like 'demo:%'
  loop
    begin
      v := r.vv::jsonb;
      if jsonb_typeof(v) = 'string' then
        v_txt := v #>> '{}';
        insert into public.dateien (bucket, pfad, name, mime, inhalt, klassifikation,
               source_key, groesse_bytes)
        values ('kv', 'kv/' || r.kk, r.kk,
                nullif(substring(v_txt from '^data:([^;,]+)'), ''),
                v_txt,
                case when r.kk like 'foto:%' then 'portrait' else 'datei' end,
                r.kk, length(v_txt))
        on conflict (source_key) where source_key is not null do nothing;
      else
        insert into public.dateien (bucket, pfad, name, mime, inhalt, klassifikation,
               source_key, groesse_bytes)
        values ('kv', 'kv/' || r.kk, coalesce(v->>'name', r.kk), v->>'type', v->>'data',
                case when r.kk like 'foto:%' then 'portrait' else 'datei' end,
                r.kk, length(coalesce(v->>'data', '')))
        on conflict (source_key) where source_key is not null do nothing;
      end if;
      n_datei := n_datei + 1;
    exception when others then
      raise notice 'Datei % uebersprungen: %', r.kk, sqlerrm;
    end;
  end loop;

  -- (b) LES PORTRAITS. Le pointeur quitte app:stammdaten et state:dispoprofiles.
  for r in select d.id as did, d.source_key as sk from public.dateien d
            where d.source_key like 'foto:%'
  loop
    insert into public.profilbilder (inhaber_art, inhaber_id, mitarbeiter_id, datei_id, source_key)
    values (
      case when r.sk like 'foto:d:%' then 'zugang' else 'mitarbeiter' end::public.bild_inhaber_art,
      case when r.sk like 'foto:d:%' then lower(substring(r.sk from 8)) else substring(r.sk from 6) end,
      case when r.sk like 'foto:d:%' then null
           else (select m.id from public.mitarbeiter m where m.source_key = substring(r.sk from 6)) end,
      r.did, r.sk)
    on conflict (inhaber_art, inhaber_id) do nothing;
    n_bild := n_bild + 1;
  end loop;

  -- (c) LE CHAT. Les fils, puis leurs messages, puis les lectures. L archivage
  --     vient à la fin (voir l en-tête du §15).
  for r in select s.key as kk, s.value as vv from public.app_state s
            where s.key like 'chat:konv:%' and s.value is not null and s.value <> 'null'
              and s.key not like 'demo:%'
  loop
    begin
      v := r.vv::jsonb;
      k := substring(r.kk from 11);
      v_typ := case left(k, 2)
                 when 'a_' then 'abteilung'
                 when 'b_' then 'baustelle'
                 when 's_' then 'schicht'
                 when 'd_' then 'direkt'
                 else 'gruppe' end;
      insert into public.konversationen (typ, status, source_key, abteilung_id,
             mitarbeiter_id, woche_tag, block_index, tag_index)
      values (v_typ::public.konversation_typ, 'aktiv', k,
              case when v_typ = 'abteilung' then substring(k from '^a_([^_]+)_') end,
              case when v_typ = 'abteilung' then substring(k from '^a_[^_]+_(.+)$') end,
              substring(k from '^[bs]_(.+)_b[0-9]+'),
              nullif(substring(k from '_b([0-9]+)'), '')::int,
              nullif(substring(k from '_t([0-9]+)$'), '')::int)
      on conflict (source_key) where source_key is not null do nothing;
      select kv.id into v_konv from public.konversationen kv where kv.source_key = k;
      n_chat := n_chat + 1;

      for e in select jsonb_array_elements(public.als_array(v->'messages'))
      loop
        -- La contrainte du fil exige un texte, une pièce, ou un retrait. Un
        -- message qui n a aucun des trois n est pas une bulle : on ne
        -- l invente pas, et on ne fait pas échouer le fil pour lui.
        continue when coalesce(nullif(e->>'text', ''), e->>'dateiId', e->>'dateiName') is null
                  and not coalesce((e->>'zurueckgezogen')::boolean, false);
        insert into public.nachrichten (konversation_id, text, von_name, von_rolle, von_ma_id,
               sende_schluessel, source_id, datei_source_id, datei_name, gepinnt,
               zurueckgezogen, zurueckgezogen_am, bearbeitet_am, created_at)
        values (v_konv, nullif(e->>'text', ''), e->>'vonName', e->>'vonRolle', e->>'vonId',
                nullif(e->>'sendeSchluessel', ''), e->>'id',
                nullif(e->>'dateiId', ''), nullif(e->>'dateiName', ''),
                coalesce((e->>'gepinnt')::boolean, false),
                coalesce((e->>'zurueckgezogen')::boolean, false),
                nullif(e->>'zurueckgezogenAm', '')::timestamptz,
                nullif(e->>'bearbeitetAm', '')::timestamptz,
                coalesce(nullif(e->>'ts', '')::timestamptz, now()))
        on conflict (konversation_id, source_id) do nothing;
        n_msg := n_msg + 1;

        for z in select jsonb_array_elements(public.als_array(e->'gelesenVon'))
        loop
          insert into public.nachricht_lesungen (nachricht_id, leser_id)
          select n.id, z #>> '{}' from public.nachrichten n
           where n.konversation_id = v_konv and n.source_id = e->>'id'
          on conflict do nothing;
          n_les := n_les + 1;
        end loop;
      end loop;
    exception when others then
      raise notice 'Konversation % uebersprungen: %', r.kk, sqlerrm;
    end;
  end loop;

  -- (d) LE FIL MITARBEITER VERS DISPOSITION.
  select s.value::jsonb into v from public.app_state s where s.key = 'state:msgs';
  for e in select jsonb_array_elements(public.als_array(v))
  loop
    insert into public.mitteilungen (source_id, mitarbeiter_source_id, mitarbeiter_id,
           mitarbeiter_name, richtung, von_name, thema, text, gesendet_am,
           gelesen_dispo, gelesen_ma, bearbeitet_am)
    values (e->>'id', e->>'maId',
            (select m.id from public.mitarbeiter m where m.source_key = e->>'maId'),
            e->>'name',
            case when e->>'from' = 'ma' then 'ma' else 'dispo' end::public.mitteilung_richtung,
            e->>'von', e->>'topic', coalesce(e->>'text', ''),
            coalesce(nullif(e->>'ts', '')::timestamptz, now()),
            coalesce((e->>'rd')::boolean, false),
            coalesce((e->>'rm')::boolean, false),
            nullif(e->>'edit', '')::timestamptz)
    on conflict (source_id) do nothing;
    n_mit := n_mit + 1;
  end loop;

  -- (e) LE COURRIER INTERNE, et ses destinataires un par un.
  select s.value::jsonb into v from public.app_state s where s.key = 'state:dispomsgs';
  for e in select jsonb_array_elements(public.als_array(v))
  loop
    insert into public.interne_post (source_id, von_email, von_name, text, gesendet_am)
    values (e->>'id', lower(e->>'from'), e->>'fromName', coalesce(e->>'text', ''),
            coalesce(nullif(e->>'ts', '')::timestamptz, now()))
    on conflict (source_id) do nothing;
    select p.id into v_post from public.interne_post p where p.source_id = e->>'id';
    n_post := n_post + 1;

    for z in select jsonb_array_elements(public.als_array(e->'to'))
    loop
      insert into public.interne_post_empfaenger (post_id, empfaenger, art, gelesen)
      values (v_post, lower(z #>> '{}'), 'an',
              jsonb_exists(coalesce(e->'readBy', '[]'::jsonb), z #>> '{}'))
      on conflict (post_id, empfaenger) do nothing;
      n_emp := n_emp + 1;
    end loop;
    for z in select jsonb_array_elements(public.als_array(e->'cc'))
    loop
      insert into public.interne_post_empfaenger (post_id, empfaenger, art, gelesen)
      values (v_post, lower(z #>> '{}'), 'cc',
              jsonb_exists(coalesce(e->'readBy', '[]'::jsonb), z #>> '{}'))
      on conflict (post_id, empfaenger) do nothing;
      n_emp := n_emp + 1;
    end loop;
    -- Un readBy qui ne correspond à aucun destinataire est tout de même une
    -- lecture : on ne jette pas une trace parce qu on ne sait pas la ranger.
    for z in select jsonb_array_elements(public.als_array(e->'readBy'))
    loop
      insert into public.interne_post_empfaenger (post_id, empfaenger, art, gelesen)
      values (v_post, lower(z #>> '{}'), 'leser', true)
      on conflict (post_id, empfaenger) do update
        set gelesen = true
        where interne_post_empfaenger.gelesen = false;
      n_emp := n_emp + 1;
    end loop;
  end loop;

  -- (f) LA CLOCHE.
  select s.value::jsonb into v from public.app_state s where s.key = 'state:notifv2';
  for e in select jsonb_array_elements(public.als_array(v))
  loop
    insert into public.notifications (source_id, an, typ, prioritaet, titel, text,
           ziel, deadline, created_at)
    values (e->>'id', coalesce(e->>'an', 'global'), coalesce(e->>'typ', 'hinweis'),
            case e->>'prioritaet'
              when 'wichtig'  then 'wichtig'
              when 'kritisch' then 'kritisch'
              else 'info' end::public.notification_prioritaet,
            coalesce(nullif(e->>'titel', ''), nullif(e->>'typ', ''), 'Meldung'),
            e->>'text', e->'ziel',
            nullif(e->>'deadline', '')::timestamptz,
            coalesce(nullif(e->>'created_at', '')::timestamptz, now()))
    on conflict (source_id) where source_id is not null do nothing;
    n_notif := n_notif + 1;
  end loop;

  -- (g) LES ACCUSÉS, un par (avis, lecteur). L ancien format global (id vers
  --     {g,b}, sans espace de destinataire) est repris sous le lecteur
  --     « global » : il a existé, il ne se jette pas.
  select s.value::jsonb into v from public.app_state s where s.key = 'state:notifstatus';
  for k in select jsonb_object_keys(coalesce(v, '{}'::jsonb))
  loop
    if k like 'ma:%' or k like 'dispo:%' or k like 'konto:%' or k = 'global' then
      if jsonb_typeof(v->k) = 'object' then
        for r in select q.key as nid, q.value as st from jsonb_each(v->k) q
        loop
          insert into public.notification_quittungen (notification_id, notif_source_id,
                 leser, gelesen_am, bestaetigt_am, ablehnung_grund)
          values ((select n.id from public.notifications n where n.source_id = r.nid),
                  r.nid, k,
                  nullif(r.st->>'g', '')::timestamptz,
                  nullif(r.st->>'b', '')::timestamptz,
                  nullif(r.st->>'ag', ''))
          on conflict (notif_source_id, leser) do nothing;
          n_quitt := n_quitt + 1;
        end loop;
      end if;
    elsif jsonb_typeof(v->k) = 'object' then
      insert into public.notification_quittungen (notification_id, notif_source_id,
             leser, gelesen_am, bestaetigt_am, ablehnung_grund)
      values ((select n.id from public.notifications n where n.source_id = k),
              k, 'global',
              nullif(v->k->>'g', '')::timestamptz,
              nullif(v->k->>'b', '')::timestamptz,
              nullif(v->k->>'ag', ''))
      on conflict (notif_source_id, leser) do nothing;
      n_quitt := n_quitt + 1;
    end if;
  end loop;

  -- (h) LES PHOTOS DE CHANTIER, dossier par dossier.
  select s.value::jsonb into v from public.app_state s where s.key = 'state:baustellenfotos';
  for k in select jsonb_object_keys(coalesce(v, '{}'::jsonb))
  loop
    continue when k is null or k = '' or k = 'undefined';
    for e in select jsonb_array_elements(public.als_array(v->k))
    loop
      continue when coalesce(e->>'id', e->>'fileId') is null;
      insert into public.baustellen_fotos (source_id, baustelle_key, datei_source_id,
             datei_id, name, notiz, von, aufgenommen_am,
             wiederhergestellt_am, wiederhergestellt_von, wiederhergestellt_grund)
      values (coalesce(e->>'id', 'foto-' || (e->>'fileId')), k, e->>'fileId',
              (select d.id from public.dateien d where d.source_key = 'file:' || (e->>'fileId')),
              coalesce(nullif(e->>'name', ''), 'Foto'), e->>'note', e->>'von',
              coalesce(nullif(e->>'ts', '')::timestamptz, now()),
              nullif(e->>'wiederhergestelltAm', '')::timestamptz,
              e->>'wiederhergestelltVon', e->>'wiederhergestelltGrund')
      on conflict (baustelle_key, source_id) do nothing;
      n_foto := n_foto + 1;
    end loop;
  end loop;

  -- (i) LA CORBEILLE DES PHOTOS : la même table, l état « retirée ».
  select s.value::jsonb into v from public.app_state s
   where s.key = 'state:baustellenfotos_papierkorb';
  for e in select jsonb_array_elements(public.als_array(v))
  loop
    continue when coalesce(e->>'baustelleKey', '') = '';
    continue when coalesce(e->>'id', e->>'fileId') is null;
    insert into public.baustellen_fotos (source_id, baustelle_key, datei_source_id,
           datei_id, name, notiz, von, aufgenommen_am,
           geloescht_am, geloescht_von, geloescht_grund)
    values (coalesce(e->>'id', 'foto-' || (e->>'fileId')), e->>'baustelleKey', e->>'fileId',
            (select d.id from public.dateien d where d.source_key = 'file:' || (e->>'fileId')),
            coalesce(nullif(e->>'name', ''), 'Foto'), e->>'note', e->>'von',
            coalesce(nullif(e->>'ts', '')::timestamptz, now()),
            coalesce(nullif(e->>'deletedAt', '')::timestamptz, now()),
            e->>'geloeschtVon', e->>'geloeschtGrund')
    on conflict (baustelle_key, source_id) do nothing;
    n_korb := n_korb + 1;
  end loop;

  -- (j) LE SUIVI DE TRAVAIL DES PIÈCES.
  select s.value::jsonb into v from public.app_state s where s.key = 'state:dateien_status';
  for k in select jsonb_object_keys(coalesce(v, '{}'::jsonb))
  loop
    continue when jsonb_typeof(v->k) <> 'object';
    insert into public.datei_bearbeitung (stueck_id, status, notiz, bearbeiter, gesetzt_am, datei_id)
    values (k,
            case v->k->>'status'
              when 'in_bearbeitung' then 'in_bearbeitung'
              when 'bearbeitet'     then 'bearbeitet'
              when 'archiviert'     then 'archiviert'
              when 'geloescht'      then 'geloescht'
              else 'neu' end::public.datei_status,
            nullif(v->k->>'notiz', ''), nullif(v->k->>'bearbeiter', ''),
            coalesce(nullif(v->k->>'ts', '')::timestamptz, now()),
            (select d.id from public.dateien d where d.source_key = 'file:' || k))
    on conflict (stueck_id) do nothing;
    n_status := n_status + 1;
  end loop;

  -- (k) L ARCHIVE DES PIÈCES D UN CHANTIER DISPARU.
  select s.value::jsonb into v from public.app_state s where s.key = 'state:dateien_archiv';
  for k in select jsonb_object_keys(coalesce(v, '{}'::jsonb))
  loop
    continue when jsonb_typeof(v->k) <> 'object';
    insert into public.dokument_archiv (source_id, dok_id, datei_source_id, datei_id,
           name, kategorie, bezug, datum, wer, herkunft, quelle_bleibt,
           entfallene_baustelle, quell_key, entfallen_am, entfallen_grund, archiviert_von)
    values (k, coalesce(nullif(v->k->>'dokId', ''), 'entfallen:' || k),
            nullif(v->k->>'dateiId', ''),
            (select d.id from public.dateien d where d.source_key = 'file:' || (v->k->>'dateiId')),
            coalesce(nullif(v->k->>'name', ''), 'Dokument'),
            coalesce(nullif(v->k->>'kategorie', ''), 'sonstige'),
            nullif(v->k->>'bezug', ''),
            nullif(v->k->>'datum', '')::date,
            nullif(v->k->>'wer', ''),
            v->k->'herkunft',
            coalesce((v->k->>'quelleBleibt')::boolean, false),
            nullif(v->k->>'entfalleneBaustelle', ''),
            nullif(v->k->>'quellKey', ''),
            coalesce(nullif(v->k->>'entfallenAm', '')::timestamptz, now()),
            nullif(v->k->>'entfallenGrund', ''),
            nullif(v->k->>'archiviertVon', ''))
    on conflict (source_id) do nothing;
    n_archiv := n_archiv + 1;
  end loop;

  -- (l) ET SEULEMENT MAINTENANT, l archivage des fils : le garde du fil archivé
  --     aurait refusé chacun de leurs messages.
  update public.konversationen kv
     set status        = 'archiviert',
         archiviert_am = coalesce(kv.archiviert_am,
                          nullif(s.value::jsonb->>'archiviertAm', '')::timestamptz, now()),
         archiviert_von = coalesce(kv.archiviert_von, s.value::jsonb->>'archiviertVon'),
         archiv_grund   = coalesce(kv.archiv_grund, s.value::jsonb->>'archivGrund')
    from public.app_state s
   where s.key = 'chat:konv:' || kv.source_key
     and kv.source_key is not null
     and kv.status = 'aktiv'
     and (s.value::jsonb->>'archiviertAm') is not null;

  return jsonb_build_object(
    'dateien', n_datei, 'profilbilder', n_bild,
    'konversationen', n_chat, 'nachrichten', n_msg, 'lesungen', n_les,
    'mitteilungen', n_mit, 'interne_post', n_post, 'empfaenger', n_emp,
    'notifications', n_notif, 'quittungen', n_quitt,
    'baustellen_fotos', n_foto, 'papierkorb', n_korb,
    'datei_bearbeitung', n_status, 'dokument_archiv', n_archiv);
end $$;

revoke execute on function public.uebernahme_chat_notif_dateien() from public;
grant execute on function public.uebernahme_chat_notif_dateien() to service_role;
comment on function public.uebernahme_chat_notif_dateien() is
  'Déverse les treize couloirs du groupe chat-notifications-dateien depuis app_state. Rejouable (on conflict do nothing sur la clef d origine). N EST PAS appelée par la migration.';

-- ---------------------------------------------------------------------------
--  16) LE CONTRÔLE, ET LE RETOUR ARRIÈRE.
--
--      La comparaison ne se fait pas à l oeil : elle compte les deux mondes et
--      les met côte à côte. Un écart n est pas forcément une perte (un message
--      vide n a pas de bulle, une photo présente à la fois au dossier et à la
--      corbeille n est comptée qu une fois), mais aucun écart ne doit être
--      découvert APRÈS la bascule.
-- ---------------------------------------------------------------------------
create or replace function public.uebernahme_kontrolle()
returns jsonb
language sql stable
security definer set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'kv', jsonb_build_object(
      'dateien',   (select count(*) from public.app_state
                     where (key like 'file:%' or key like 'foto:%')
                       and key not like 'demo:%' and value is not null and value <> 'null'),
      'faeden',    (select count(*) from public.app_state
                     where key like 'chat:konv:%' and key not like 'demo:%'),
      'chatindex', (select jsonb_array_length(coalesce(value::jsonb, '[]'::jsonb))
                     from public.app_state where key = 'state:chatindex'),
      'fileindex', (select jsonb_array_length(coalesce(value::jsonb, '[]'::jsonb))
                     from public.app_state where key = 'state:fileindex'),
      'msgs',      (select jsonb_array_length(coalesce(value::jsonb, '[]'::jsonb))
                     from public.app_state where key = 'state:msgs'),
      'dispomsgs', (select jsonb_array_length(coalesce(value::jsonb, '[]'::jsonb))
                     from public.app_state where key = 'state:dispomsgs'),
      'notifv2',   (select jsonb_array_length(coalesce(value::jsonb, '[]'::jsonb))
                     from public.app_state where key = 'state:notifv2'),
      'archiv',    (select count(*) from public.app_state s,
                      lateral jsonb_object_keys(coalesce(s.value::jsonb, '{}'::jsonb))
                     where s.key = 'state:dateien_archiv'),
      'status',    (select count(*) from public.app_state s,
                      lateral jsonb_object_keys(coalesce(s.value::jsonb, '{}'::jsonb))
                     where s.key = 'state:dateien_status')),
    'tabellen', jsonb_build_object(
      'dateien',           (select count(*) from public.dateien where source_key is not null),
      'profilbilder',      (select count(*) from public.profilbilder),
      'konversationen',    (select count(*) from public.konversationen where source_key is not null),
      'nachrichten',       (select count(*) from public.nachrichten where source_id is not null),
      'mitteilungen',      (select count(*) from public.mitteilungen),
      'interne_post',      (select count(*) from public.interne_post),
      'notifications',     (select count(*) from public.notifications where source_id is not null),
      'quittungen',        (select count(*) from public.notification_quittungen),
      'baustellen_fotos',  (select count(*) from public.baustellen_fotos),
      'im_papierkorb',     (select count(*) from public.baustellen_fotos where geloescht_am is not null),
      'datei_bearbeitung', (select count(*) from public.datei_bearbeitung),
      'dokument_archiv',   (select count(*) from public.dokument_archiv)),
    'lesequelle', (select value from public.app_config where key = 'read_from'))
$$;
grant execute on function public.uebernahme_kontrolle() to service_role;
comment on function public.uebernahme_kontrolle() is
  'Compte les deux mondes côte à côte (magasin et tables) et rappelle la valeur de read_from. À lire avant ET après le déversement.';

-- Le retour arrière du DÉVERSEMENT (le retour arrière de la LECTURE, lui, est
-- app_config.read_from, et il ne touche pas une ligne). Ne supprime que les
-- lignes venues du magasin : celles qui portent leur clef d origine.
create or replace function public.uebernahme_zuruecknehmen()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare n int; res jsonb := '{}'::jsonb;
begin
  delete from public.notification_quittungen;                        get diagnostics n = row_count;
  res := res || jsonb_build_object('quittungen', n);
  delete from public.notifications where source_id is not null;      get diagnostics n = row_count;
  res := res || jsonb_build_object('notifications', n);
  delete from public.nachrichten where source_id is not null;        get diagnostics n = row_count;
  res := res || jsonb_build_object('nachrichten', n);
  delete from public.konversationen where source_key is not null;    get diagnostics n = row_count;
  res := res || jsonb_build_object('konversationen', n);
  delete from public.mitteilungen where source_id is not null;       get diagnostics n = row_count;
  res := res || jsonb_build_object('mitteilungen', n);
  delete from public.interne_post where source_id is not null;       get diagnostics n = row_count;
  res := res || jsonb_build_object('interne_post', n);
  delete from public.baustellen_fotos;                               get diagnostics n = row_count;
  res := res || jsonb_build_object('baustellen_fotos', n);
  delete from public.dokument_archiv where source_id is not null;    get diagnostics n = row_count;
  res := res || jsonb_build_object('dokument_archiv', n);
  delete from public.datei_bearbeitung where stueck_id is not null;  get diagnostics n = row_count;
  res := res || jsonb_build_object('datei_bearbeitung', n);
  delete from public.profilbilder where source_key is not null;      get diagnostics n = row_count;
  res := res || jsonb_build_object('profilbilder', n);
  delete from public.dateien where source_key is not null;           get diagnostics n = row_count;
  res := res || jsonb_build_object('dateien', n);
  return res;
end $$;
revoke execute on function public.uebernahme_zuruecknehmen() from public;
grant execute on function public.uebernahme_zuruecknehmen() to service_role;
comment on function public.uebernahme_zuruecknehmen() is
  'Défait le déversement en ne supprimant que les lignes venues du magasin (celles qui portent leur clef d origine). Le magasin, lui, n a jamais cessé d être écrit : rien n est perdu.';