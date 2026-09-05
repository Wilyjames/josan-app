-- =============================================================================
--  05.09.2026 — DÉCISION n°20 DE WILFRID (docs/AUTOPILOT/V10/
--  ENTSCHEIDUNGEN-26-2026-09-05.md, ligne 20), **CONTRE LA RECOMMANDATION DE
--  LA SESSION** :
--
--      « Ponctualité (S65) — PROPOSITION PUIS DÉCISION HUMAINE. ≠ reco —
--        `puenktlichkeit` quitte AUTO_QUELLEN : le retard mesuré au check-in
--        devient une proposition d'événement, la note ne bouge qu'après un OK
--        humain, comme la Schuldfrage. »
--
--  CE QUE LE SCHÉMA DISAIT, ET QUI N'EST PLUS VRAI. `public.
--  ma_bewertung_ereignisse` (p5, l. 352) porte des POINTS DE NOTE, et son
--  trigger `trg_50_recalc` recalcule `mitarbeiter.zuverlaessigkeit` à CHAQUE
--  insertion. Y écrire le retard d'un check-in, c'est faire descendre la note
--  d'un homme à l'instant du pointage — la signature d'échec de S65, mot pour
--  mot : « la note tombe à 96 AVANT toute décision humaine ». Le schéma n'avait
--  aucun endroit pour ranger un CONSTAT NON ENCORE DÉCIDÉ.
--
--  CE QUE CE FICHIER FAIT, ET RIEN D'AUTRE.
--   ① `public.ma_noten_vorschlaege` — le bac des points CONSTATÉS et pas
--      décidés. AUCUN trigger ne le lit : une ligne posée là ne touche pas
--      `zuverlaessigkeit`, c'est toute la décision. Quand un homme accepte, la
--      porte écrit dans `ma_bewertung_ereignisse` comme avant, et NOMME ce
--      point dans `ereignis_id` — ainsi une reprise sait quoi retirer.
--   ② `public.stellungnahme_antworten` — la réponse du Mitarbeiter (S65 du
--      05.09 au matin) : elle vit déjà côté KV (`stellungnahmen[].antworten`)
--      et n'avait pas de table. Une par affaire et par homme (clé primaire
--      composée), sa LANGUE gardée telle quelle — on ne traduit pas la
--      déposition de quelqu'un — et l'heure de SAISIE distincte de l'heure
--      d'arrivée (S65 : « écrite hors ligne à 06:05, partie à 06:21 »).
--
--  CE QU'IL NE FAIT PAS, ET POURQUOI.
--   · Il ne DÉPLACE aucune ligne et n'en supprime aucune. Les points de
--     ponctualité déjà posés dans `ma_bewertung_ereignisse` restent : ce sont
--     des faits écrits, la décision 20 vaut pour la suite, pas contre le passé.
--   · Il ne touche NI l'enum `bewertung_quelle` (« puenktlichkeit » reste une
--     source d'événement — elle cesse d'être AUTOMATIQUE, pas d'exister), NI
--     `trg_50_recalc`, NI la fonction `zuverlaessigkeit_neu`.
--   · Il n'ouvre AUCUN droit : ni grant, ni policy. Le module tourne
--     aujourd'hui sur le magasin KV (`notationBackend()` rend « kv ») ; ces
--     deux tables sont le tiroir qui l'attend, pas une porte qui s'ouvre.
--     Le jour où le backend bascule, les droits se poseront dans LEUR
--     migration, sous les yeux de Wilfrid.
--
--  DOUBLE APPLICATION. Tout est `if not exists` / `create or replace` : rejouée
--  (reprise après coupure, staging puis prod, `db-apply.mjs` qui déroule le
--  dossier entier), la migration ne lève rien et ne duplique rien. C'est
--  mesuré sur un VRAI PostgreSQL par
--  src/modules/notation/__tests__/agenten-phase2-kommunikation-e20-migration-pglite.test.js,
--  qui applique CE FICHIER DEUX FOIS sous PGlite et interroge le schéma entre
--  les deux passes.
--
--  APPLICATION : par Wilfrid, jamais par un agent. Tant qu'elle n'est pas
--  appliquée, rien ne casse — la proposition continue de vivre dans
--  `state:notation`, exactement comme depuis ce matin.
-- =============================================================================

-- ---------------------------------------------------------------------------
--  L'état d'une proposition. Trois valeurs, et pas une de plus : « proposé »
--  est l'état d'attente, les deux autres sont des décisions humaines. Un
--  quatrième état (« expiré », « annulé ») ferait décider le temps à la place
--  d'un homme — exactement ce que la décision 20 retire à la machine.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.notenvorschlag_status as enum (
  'vorgeschlagen',  -- la machine a constaté ; personne n'a tranché
  'angenommen',     -- un homme a accepté : le point est posé dans ma_bewertung_ereignisse
  'abgelehnt'       -- un homme a refusé : aucun point, mais le constat reste au dossier
);
exception when duplicate_object then null; end $$;

create table if not exists public.ma_noten_vorschlaege (
  id                   uuid primary key default gen_random_uuid(),
  mitarbeiter_id       uuid not null references public.mitarbeiter (id) on delete cascade,
  quelle               public.bewertung_quelle not null,
  -- Le point QUI SERAIT POSÉ, calculé au barème du jour du constat : décider
  -- trois jours plus tard ne doit pas coûter un autre prix.
  delta                numeric not null default 0,
  minuten_verspaetung  integer,
  ref_tabelle          text,
  ref_id               uuid,
  baustelle            text,
  am                   date,
  notiz                text,
  status               public.notenvorschlag_status not null default 'vorgeschlagen',
  -- La décision : qui, quand, et POURQUOI. Le motif n'est exigé que pour
  -- l'acceptation (on motive ce qui coûte, pas ce qui acquitte) — la garde vit
  -- à la porte (`vorschlagEntscheidungFehler`), le schéma ne la double pas :
  -- une contrainte ici refuserait aussi les lignes d'un import de reprise.
  entschieden_von      uuid references public.profiles (id),
  entschieden_am       timestamptz,
  begruendung          text,
  -- Le point réellement posé quand la proposition a été acceptée. `set null`
  -- et non `cascade` : si le point est repris par ailleurs, le CONSTAT reste —
  -- effacer l'histoire serait pire que la garder incomplète.
  ereignis_id          uuid references public.ma_bewertung_ereignisse (id) on delete set null,
  created_at           timestamptz not null default now()
);

create index if not exists ma_noten_vorschlaege_ma_idx
  on public.ma_noten_vorschlaege (mitarbeiter_id);
-- La file de travail de l'Einsatzleitung : « qu'est-ce qui attend encore une
-- décision ? ». C'est la seule lecture chaude de cette table.
create index if not exists ma_noten_vorschlaege_offen_idx
  on public.ma_noten_vorschlaege (status) where status = 'vorgeschlagen';

-- IDEMPOTENCE PAR LE FAIT, PAS PAR LE CLIC. Un check-in rejoué (retour de
-- réseau, second appui) ne doit pas faire DEUX propositions du même retard :
-- une source + une référence = au plus une proposition. L'index est partiel
-- (`ref_id is not null`) parce qu'une proposition posée à la main n'a aucune
-- référence à opposer.
create unique index if not exists ma_noten_vorschlaege_ref_uniq
  on public.ma_noten_vorschlaege (quelle, ref_id) where ref_id is not null;

comment on table public.ma_noten_vorschlaege is
  'Décision 20 (Wilfrid, 05.09.2026) : point de note CONSTATÉ par la machine et '
  'pas encore décidé. Aucun trigger ne lit cette table — une ligne ici ne touche '
  'jamais mitarbeiter.zuverlaessigkeit. Le point n''est posé dans '
  'ma_bewertung_ereignisse qu''après un OK humain (status = angenommen).';

-- ---------------------------------------------------------------------------
--  S65 (05.09.2026) — LA RÉPONSE DU MITARBEITER AVAIT SA PORTE, PAS SA TABLE.
--  Le n°205 avait donné une destination à la QUESTION ; la RÉPONSE repartait
--  en Antrag libre, détachée du dossier. Elle est un CHAMP de l'affaire.
-- ---------------------------------------------------------------------------
create table if not exists public.stellungnahme_antworten (
  stellungnahme_id uuid not null references public.stellungnahmen (id) on delete cascade,
  mitarbeiter_id   uuid not null references public.mitarbeiter (id) on delete cascade,
  text             text not null,
  -- Sa langue, gardée telle quelle : on ne traduit pas la déposition de
  -- quelqu'un, on nomme la langue dans laquelle elle a été écrite.
  sprache          text,
  -- L'heure de SAISIE fait foi (S65 : écrite hors ligne à 06:05, arrivée à
  -- 06:21) ; `erfasst_am` garde l'heure d'arrivée, pour que l'écart se relise.
  beantwortet_am   timestamptz not null default now(),
  erfasst_am       timestamptz not null default now(),
  erfasst_von      uuid references public.profiles (id),
  primary key (stellungnahme_id, mitarbeiter_id)
);

comment on table public.stellungnahme_antworten is
  'S65 (05.09.2026) : la version des faits de l''intéressé, DANS son affaire — '
  'une par affaire et par homme. Elle monte à la Disposition ; aucun chiffre ne '
  'redescend (Wortlaut n°32 : la note reste interne).';
