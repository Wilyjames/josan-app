-- =============================================================================
--  LOT T10 (24.10.2026) — L'ORDRE DES NOMS DE FICHIERS EST L'ORDRE
--  D'APPLICATION, ET `20260912160000` L'AVAIT OUBLIÉ.
--
--  LE DÉFAUT, MESURÉ. `20260912160000_ln_und_rechnungen_prozesstabellen.sql`
--  travaille `public.tankbeleg_zuordnungen` de sa ligne 644 à sa ligne 1048 :
--  elle dégarnit `beleg_id`, ajoute six colonnes, trois index, deux
--  déclencheurs, allume la RLS, pose deux policies et nomme la table dans
--  quatre listes de droits. Elle ne la CRÉE jamais. Sa créatrice est
--  `20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql`, qui
--  porte un nom plus grand et passe donc APRÈS. Sur une base vierge,
--  `supabase db reset` meurt à la 644 :
--      relation "public.tankbeleg_zuordnungen" does not exist
--  et tout ce qui suit dans la chaîne ne s'applique pas.
--
--  CE N'EST PAS UNE INCOHÉRENCE DE DOCTRINE. 160000 dit en toutes lettres
--  (ses lignes 624 à 635) « une table, un propriétaire. Le Kraftstoff la pose,
--  parce que c'est lui qui reçoit le justificatif ; le LN-Management y ajoute
--  ce dont SA reprise a besoin ». La règle est juste. Ce qui manquait, c'est
--  que le propriétaire passe AVANT celui qui ajoute.
--
--  POURQUOI PERSONNE NE LE VOYAIT. Les bancs ne jouaient pas l'ordre vrai :
--  `src/__tests__/bugs947/l15/_pglite-dekor.js:49` porte une table `VORHER`
--  qui, sans un mot d'explication, joue 180000 avant 160000 ; la même ligne
--  est recopiée dans d'autres bancs. Le contournement rendait la chaîne verte
--  au banc et laissait le défaut entier sur une vraie base.
--
--  POURQUOI UN FICHIER SÉPARÉ, ET POURQUOI SON NOM EST PLUS PETIT QUE 160000.
--  La maison ne retouche pas une migration posée : elle en pose une nouvelle
--  qui corrige (précédent `20261008100000_w477_fuenf_reprisen_folgen_dem_depot`,
--  qui repose cinq corps de fonctions sans toucher aux trois fichiers du 12.09,
--  et `20261016150000_bugs947…`, qui refait des contraintes de la même façon).
--  On suit la convention. MAIS un fichier daté APRÈS 160000 ne pourrait rien :
--  `db reset` ABANDONNE au premier échec, et 160000 échoue avant lui. Le
--  correctif doit donc passer AVANT 160000 — d'où ce nom, 155000, entre
--  20260912150000 et 20260912160000.
--
--  CE QUE CE FICHIER FAIT, ET RIEN DE PLUS. Il crée, si elles manquent, les
--  deux choses dont 160000 a besoin et qu'elle ne pose pas :
--    · le type `public.tankbeleg_zuordnung_modus` (180000 ligne 73, copié
--      mot pour mot ; 160000 pose déjà `…_status` elle-même, ligne 168) ;
--    · la table `public.tankbeleg_zuordnungen` (180000 lignes 335 à 364,
--      copiée mot pour mot).
--  Ses dépendances sont toutes du 17.07 : `public.tankbelege`
--  (20260717200001), `public.baustellen` et `public.profiles` (20260717000002).
--
--  L'EFFET NE CHANGE SUR AUCUNE BASE DÉJÀ MIGRÉE. Le type est créé sous le
--  gabarit `exception when duplicate_object then null` que ces deux migrations
--  utilisent déjà, la table sous `create table if not exists` : là où elles
--  existent — production, staging, et tout banc qui passait par `VORHER` —
--  les deux instructions ne font RIEN. Là où elles manquent (base vierge),
--  160000 s'applique ensuite TELLE QU'ÉCRITE : c'est bien elle qui dégarnit
--  `beleg_id`, ajoute ses six colonnes, allume la RLS et pose ses policies.
--  Puis 180000 passe à son rang : son `create type` est gardé, son
--  `create table if not exists` ne fait rien, et ses trois index et son
--  commentaire s'appliquent comme avant. L'état final est le même des deux
--  côtés — c'est ce que mesure la troisième clause du banc du lot,
--  `src/__tests__/lauf4/t10-lohn-miroir-und-migrationsordnung.test.js ③`, qui
--  joue la chaîne dans l'ordre VRAI (`readdirSync().sort()`, aucun `VORHER`)
--  et relève ensuite la colonne dégarnie, les six colonnes, la RLS et les deux
--  policies.
--
--  REJOUABLE : les deux instructions sont idempotentes, et c'est tout le
--  fichier. Rien à retourner : il ne déverse aucune donnée et ne retire rien.
-- =============================================================================

-- 1) Le type que 180000 pose à sa ligne 73, copié mot pour mot. 160000 pose
--    déjà `tankbeleg_zuordnung_status` elle-même (sa ligne 168, même gabarit) ;
--    `…_modus` est le seul qui lui manque, et la table ci-dessous en a besoin.
do $$ begin
create type public.tankbeleg_zuordnung_modus as enum ('manuell', 'zeitraum', 'anr');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.tankbeleg_zuordnung_status as enum ('vorschlag', 'freigegeben');
exception when duplicate_object then null; end $$;

-- 2) La table, copiée mot pour mot de 20260912180000 lignes 335 à 364 — y
--    compris `beleg_id … not null`, que 160000 dégarnira juste après à sa
--    ligne 644 : on ne devance PAS son geste, on lui rend seulement la table
--    sur laquelle le faire. Les trois index et le commentaire de colonne que
--    180000 pose dans la foulée restent chez elle : ils sont déjà gardés par
--    `if not exists`, ils passeront à leur rang.
create table if not exists public.tankbeleg_zuordnungen (
  id               uuid primary key default gen_random_uuid(),
  beleg_id         uuid not null references public.tankbelege (id) on delete cascade,
  baustelle_key    text not null,
  baustelle        text,
  baustelle_id     uuid references public.baustellen (id),
  modus            public.tankbeleg_zuordnung_modus not null default 'manuell',
  status           public.tankbeleg_zuordnung_status not null default 'freigegeben',
  automatisch      boolean not null default false,
  note             text,
  anr              text,                        -- Wortlaut §139 : A-Nummer
  zeitraum_von     date,                        -- Wortlaut §131 : Leistungszeitraum
  zeitraum_bis     date,
  betrag_anteil    numeric(12,2),               -- part imputée à ce chantier
  von              text not null,               -- QUI a rattaché (Wortlaut 24.07)
  ts               timestamptz not null default now(),
  freigegeben_von  text,
  freigegeben_am   timestamptz,
  source_key       text unique,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  created_by       uuid references public.profiles (id),
  constraint tankbeleg_zuordnung_von_nicht_leer check (nullif(btrim(von), '') is not null),
  -- Une proposition de la machine attend l'homme (Wortlaut 25.07 §34) ; un
  -- geste humain vaut tout de suite.
  constraint tankbeleg_zuordnung_freigabe check (
    status <> 'freigegeben' or not automatisch or freigegeben_am is not null
  )
);
