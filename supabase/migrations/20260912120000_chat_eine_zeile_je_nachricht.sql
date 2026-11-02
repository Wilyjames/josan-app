-- ============================================================
--  LE CHAT SORT DE LA LIGNE UNIQUE : UNE LIGNE PAR MESSAGE.
--  Wortlaut n°215 (12.09.2026) — « tu dois faire les migration pour tout les
--  processus, n'oublie aucun couloir » ; et n°211 — « il faut que chaque
--  processus a sa propre table », « il ne doit plus avoir de probleme de
--  collision ».
--
--  CE QUE LA FORME D'AUJOURD'HUI PROVOQUE. Une conversation entiere tient
--  dans UNE ligne de app_state, clef « chat:konv:<konvId> », valeur
--  { messages: [...] }. Deux personnes qui repondent dans la meme seconde
--  lisent le meme tableau, y ajoutent chacune son message, et la seconde
--  ecriture ecrase la premiere : un message disparait sans que personne ne
--  voie d'erreur. C'est la collision que ces tables suppriment, parce qu'une
--  LIGNE devient UN MESSAGE et que deux insertions ne se marchent pas dessus.
--
--  CE QUE LES TABLES DU 18.07 NE POUVAIENT PAS PORTER, et qu'il faut ajouter
--  avant tout deversement, sous peine de perdre la donnee en la migrant :
--   · le fil salarie vers Abteilung (n°203) : l'enum ne connait que schicht,
--     sakra_kanal, direkt et gruppe ;
--   · l'unite reelle du chat d'equipe est la BAUSTELLE depuis le 19.07, pas
--     la journee ; l'enum dit encore « schicht » ;
--   · « vonRolle », le champ qui distingue un message du BUREAU d'un message
--     d'un HOMME. Sans lui l'ecran ne sait plus qui a ecrit, et la regle
--     « wartet auf Antwort » contre « zuletzt geantwortet » devient fausse ;
--   · « vonName » et « vonId » d'un salarie : un homme n'a pas toujours de
--     ligne dans profiles, et autor_id ne pointe que la ;
--   · « sendeSchluessel », l'idempotence du rejeu apres coupure (Q31) ;
--   · « gelesenVon », la lecture message par message — les tables ne savaient
--     dater qu'une lecture par personne et par fil ;
--   · le retrait d'un message et sa correction dans les trente minutes ;
--   · l'archivage nomme : qui a classe, et pour quel motif.
--
--  LE PONT. « source_key » porte le konvId du magasin. C'est lui qui permet
--  de deverser sans deviner, de rejouer le deversement sans doubler, et de
--  revenir en arriere en comparant les deux mondes ligne a ligne. Meme role
--  que le « source_key » de la table des vacations.
-- ============================================================

-- ---------------------------------------------------------------------------
--  1. Les deux genres de fil qui manquaient a l'enum
-- ---------------------------------------------------------------------------
alter type public.konversation_typ add value if not exists 'abteilung';
alter type public.konversation_typ add value if not exists 'baustelle';

-- ---------------------------------------------------------------------------
--  2. La conversation : ce qu'elle est, et par quel chemin on la retrouve
-- ---------------------------------------------------------------------------
alter table public.konversationen
  add column if not exists source_key      text,
  add column if not exists abteilung_id    text,
  add column if not exists mitarbeiter_id  text,
  add column if not exists woche_tag       text,
  add column if not exists block_index     integer,
  add column if not exists archiviert_von  text,
  add column if not exists archiv_grund    text;

comment on column public.konversationen.source_key is
  'Le konvId du magasin (chat:konv:<source_key>). Pont du deversement KV vers tables, et clef du rejeu sans doublon.';
comment on column public.konversationen.abteilung_id is
  'Pour typ=abteilung : l''adresse visee (einsatzleitung, lohn, kraftstoff, material, fuhrpark, verwaltung, ln, unterkunft, fahrgemeinschaft, chefin). Liste maitresse : src/modules/chat/logic.js#CHAT_ABTEILUNGEN.';
comment on column public.konversationen.mitarbeiter_id is
  'Pour typ=abteilung : l''homme qui ecrit. Un salarie n''a pas toujours de ligne profiles, donc son id de Stammdaten et non un uuid.';

-- Un seul fil par source_key : c'est ce qui rend le deversement rejouable.
create unique index if not exists konversationen_source_key_unique
  on public.konversationen (source_key) where source_key is not null;
create index if not exists konversationen_abteilung_idx
  on public.konversationen (abteilung_id, mitarbeiter_id);
create index if not exists konversationen_baustelle_idx
  on public.konversationen (woche_tag, block_index);

-- ---------------------------------------------------------------------------
--  3. Le message : une ligne, et tout ce que la bulle affiche
-- ---------------------------------------------------------------------------
alter table public.nachrichten
  add column if not exists von_name          text,
  add column if not exists von_rolle         text,
  add column if not exists von_ma_id         text,
  add column if not exists sende_schluessel  text,
  add column if not exists zurueckgezogen    boolean not null default false,
  add column if not exists zurueckgezogen_am timestamptz,
  add column if not exists bearbeitet_am     timestamptz,
  add column if not exists source_id         text;

comment on column public.nachrichten.von_rolle is
  'NULL = message d''un homme ; renseigne = message du bureau (le drole du profil Disposition). C''est ce champ, et lui seul, qui distingue les deux bouts a l''ecran.';
comment on column public.nachrichten.sende_schluessel is
  'Idempotence du rejeu (Q31, 02.09.2026) : meme clef d''envoi = meme message, un rejeu apres coupure ne pose pas un second.';
comment on column public.nachrichten.source_id is
  'L''id du message dans le magasin. Pont du deversement, et garde-fou du rejeu.';

-- Le rejeu ne double pas : ni par la clef d'envoi, ni par l'id d'origine.
create unique index if not exists nachrichten_sende_schluessel_unique
  on public.nachrichten (konversation_id, sende_schluessel);
create unique index if not exists nachrichten_source_id_unique
  on public.nachrichten (konversation_id, source_id);

-- La contrainte du 18.07 exigeait un texte ou une piece jointe. Un message
-- RETIRE n'a plus ni l'un ni l'autre, et sa bulle doit rester : sans cette
-- reprise, retirer un message migre serait impossible.
alter table public.nachrichten drop constraint if exists nachrichten_inhalt_ck;
alter table public.nachrichten add constraint nachrichten_inhalt_ck
  check (text is not null or datei_id is not null or zurueckgezogen);

-- ---------------------------------------------------------------------------
--  4. La lecture, message par message.
--     `konversation_teilnehmer.letzte_lesung_am` date UNE lecture par personne
--     et par fil. Le magasin, lui, sait qui a lu QUEL message (`gelesenVon`),
--     et c'est de cela que vit la pastille de non-lus. Une table de lectures
--     rend cette finesse au lieu de l'arrondir.
-- ---------------------------------------------------------------------------
create table if not exists public.nachricht_lesungen (
  nachricht_id uuid not null references public.nachrichten (id) on delete cascade,
  leser_id     text not null,
  gelesen_am   timestamptz not null default now(),
  primary key (nachricht_id, leser_id)
);
create index if not exists nachricht_lesungen_leser_idx
  on public.nachricht_lesungen (leser_id);
comment on table public.nachricht_lesungen is
  'Qui a lu quel message (le gelesenVon du magasin). leser_id = id de Stammdaten pour un homme, dpAvatarId pour un acces Disposition.';

-- ---------------------------------------------------------------------------
--  5. Les droits. Meme regle que les tables du 18.07 : la porte reste fermee
--     par defaut, et rien n'est ouvert a `authenticated` par ce fichier.
-- ---------------------------------------------------------------------------
alter table public.nachricht_lesungen enable row level security;
revoke all on public.nachricht_lesungen from anon, authenticated;
