-- ============================================================
--  LA PROJEKTIERUNG REÇOIT SES DEUX TABLES, LEURS DROITS ET LEURS CLASSES.
--  16.11.2026 · docs/KONZEPT-PROJEKTIERUNG-2026-11-16.md, section 10
--  (« Données : une table projektierung_dossiers » ; « Constantes de la
--  maison : dans une table de réglages versionnée ») et section 12 bis.
--
--  CETTE MIGRATION N'A ÉTÉ APPLIQUÉE SUR AUCUN MONDE, ET ELLE N'A PAS ÉTÉ
--  JOUÉE : elle est livrée comme FICHIER, pour le jour où le domaine passera
--  du magasin KV à ses tables. Le staging d'abord, puis la production par
--  le propriétaire, lui seul. Elle est ADDITIVE : rien n'est déversé,
--  `app_config.read_from` n'est pas touché, l'application continue de lire le
--  magasin KV (`src/modules/projektierung/repository.js`).
--
--  LE FAIT. Un dossier de Projektierung vit aujourd'hui dans le magasin KV,
--  une clef par dossier (famille `projektierung:dossier:<id>`), avec une liste
--  légère (`state:projektierung_index`) et les réglages de la maison
--  (`state:projektierung_regelwerk`). Les deux tables ci-dessous en sont la
--  forme par ligne. Le droit serveur de ces clefs KV est posé par la migration
--  20261116100000_projektierung_kv_rechte.sql (16.11.2026).
--
--  ① `projektierung_dossiers` : UNE LIGNE PAR DOSSIER. Les colonnes simples
--    sont ce que la liste montre (numéro du Sicherungsplan, état, version,
--    dates, Planer, Planprüfer) ; les objets du dossier restent des objets
--    (`modell`, `korrekturen`, `optionen`, `quittiert`, `geprueft_plan`,
--    `spur`), tels que `dossier.js` les rend. `zeichnung` attend les
--    positions des pictogrammes que le concept nomme ; le dossier ne les
--    porte pas encore.
--  ② `projektierung_regelwerk` : UNE LIGNE PAR VERSION des réglages de la
--    maison. Une version ne se modifie pas : la suivante s'ajoute, et le
--    réglage en vigueur est celui de la version la plus haute. Deux
--    écrivains qui posent la même version se heurtent sur la clef primaire :
--    c'est le refus qu'on veut.
--
--  CE QUI N'EST PAS ICI, ET POURQUOI.
--   · LE PDF DU SICHERUNGSPLAN. Il porte des noms et des téléphones ; le
--     dossier n'en garde que le nom de fichier et l'empreinte. Aucune colonne
--     ne peut le recevoir.
--   · LE CALCUL D'UN DOSSIER NON CONTRÔLÉ. Il se refait du plan lu, des
--     corrections et des réglages (`planVon`) ; seul le calcul figé au
--     contrôle est rangé (`geprueft_plan`).
--   · LES DATES DU DOSSIER EN `timestamptz`. `angelegt` et `geaendert` sont
--     rangées en TEXTE, telles que le dossier les écrit : le refus d'un
--     écrasement compare `geaendert` à l'identique, et une date reformatée
--     par la base ne se comparerait plus.
--
--  LE PLANER NE SE CONTRÔLE PAS LUI-MÊME (Vordruck 132.0118V10) : la règle
--  vit dans `dossier.js`, la porte du magasin la répète, et la contrainte
--  `projektierung_dossiers_vier_augen` la tient dans la table.
--
--  LES DROITS SONT CEUX DES CLEFS KV, MOT POUR MOT (migration 20261116100000,
--  concept section 10 quater) : lecture ET écriture aux profils qui écrivent le
--  Wochenplan, par le droit nommé `schreiben.plan` (standard master, chefin,
--  einsatzleiter, et la surcharge des Stammdaten) ; rien pour les autres.
--  PAS `plan.select` ni `plan.write`, que ce fichier portait avant le 16.11 :
--  `plan.select` ouvrirait les dossiers à tous les profils qui voient le
--  Wochenplan, et `plan.write` est aussi donné à teamleiter,
--  materialwirtschaft, kraftstoff, fuhrpark et ln_manager pour la RLS du
--  planning (20260718990000) — cinq profils qui ne voient pas le module. Deux
--  étages qui ne donnent pas le même droit sur la même donnée divergent le
--  jour de la bascule. Un droit propre au module attend la question 11.
--
--  LES CLASSES. Un dossier est de la SAISIE : `betrieb`. Les réglages de la
--  maison sont du PARAMÉTRAGE : `referenz`, ils restent à la sortie d'usine.
--  La clef d'origine des dossiers est `state:projektierung_index` : depuis le
--  16.11.2026 la sortie d'usine le vide (`KOMPLETT_LEEREN`,
--  src/modules/demo/global.js) et efface par lui chaque dossier de la famille
--  `projektierung:dossier:<id>` ; la sauvegarde l'emporte de la même façon
--  (src/lib/backup.js). Les deux étages disent donc la même chose : la clef
--  part, la table est de la saisie (garde wache2 ①). `state:projektierung_regelwerk`
--  n'est PAS dans `KOMPLETT_LEEREN` : sa table reste `referenz`.
--
--  IDEMPOTENTE : `create table if not exists`, `create index if not exists`,
--  `drop policy if exists`, `on conflict`. Rejouée, elle ne lève pas et ne
--  duplique rien.
--
--  RETOUR ARRIÈRE :
--    drop table if exists public.projektierung_dossiers;
--    drop table if exists public.projektierung_regelwerk;
--    delete from public.tabellen_klassen
--     where tabelle in ('projektierung_dossiers', 'projektierung_regelwerk');
-- ============================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.projektierung_dossiers (
  -- L'identifiant du dossier, celui que l'application lui a donné et qui
  -- termine le nom de sa clef KV (projektierung:dossier:<id>). Rangé tel quel :
  -- une seule forme se compare.
  id              text primary key,
  nummer          text not null,                          -- numéro du Sicherungsplan (modell.kopf.nummer)
  zustand         text not null default 'entwurf'
                    check (zustand in ('entwurf', 'zur_pruefung', 'geprueft', 'exportiert')),
  -- `version` est celle du DOSSIER : elle monte quand un dossier envoyé ou
  -- contrôlé est rouvert. `revision` est celle du RANGEMENT : +1 à chaque
  -- écriture, c'est elle qu'une écriture oppose à la ligne (compare-and-swap).
  version         int  not null default 1 check (version >= 1),
  revision        int  not null default 1 check (revision >= 1),

  -- LES OBJETS DU DOSSIER, tels que `dossier.js` les rend.
  modell          jsonb not null,                         -- le plan lu, jamais modifié
  korrekturen     jsonb not null default '{}'::jsonb,     -- { "<art><nr>": { <feld>: { wert, von, zeit } } }
  optionen        jsonb not null default '{}'::jsonb,     -- les réglages du dossier
  quittiert       jsonb not null default '{}'::jsonb,     -- { "<schluessel>": { von, zeit, bemerkung } }
  geprueft_plan   jsonb,                                  -- le calcul figé au contrôle, null avant
  spur            jsonb not null default '[]'::jsonb,     -- la trace du dossier, append-only
  zeichnung       jsonb,                                  -- positions des pictogrammes (concept, section 10) : pas encore portées par le dossier

  -- LE FICHIER LU : son nom et son empreinte. Le PDF lui-même n'est pas gardé.
  datei_name      text,
  datei_sha256    text,

  -- LES DEUX PERSONNES, par identifiant et par nom affiché, tels que le
  -- dossier les porte. Pas de clef étrangère : l'identifiant est celui que
  -- l'écran passe au dossier, et la table ne présume pas de sa forme.
  planer_id       text not null,
  planer_name     text not null default '',
  pruefer_id      text,
  pruefer_name    text,
  pruefer_zeit    text,

  -- Les dates DU DOSSIER, en texte, telles qu'il les écrit (voir l'en-tête).
  angelegt        text not null,
  geaendert       text not null,

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  created_by      uuid references public.profiles (id),

  constraint projektierung_dossiers_vier_augen
    check (pruefer_id is null or pruefer_id <> planer_id),
  constraint projektierung_dossiers_geprueft_hat_pruefer
    check (zustand not in ('geprueft', 'exportiert') or (pruefer_id is not null and geprueft_plan is not null)),
  constraint projektierung_dossiers_modell_objekt check (jsonb_typeof(modell) = 'object'),
  constraint projektierung_dossiers_spur_liste check (jsonb_typeof(spur) = 'array')
);

create index if not exists projektierung_dossiers_nummer_idx on public.projektierung_dossiers (nummer);
create index if not exists projektierung_dossiers_zustand_idx on public.projektierung_dossiers (zustand);
create index if not exists projektierung_dossiers_geaendert_idx on public.projektierung_dossiers (geaendert);

comment on table public.projektierung_dossiers is
  'Un dossier de Projektierung par ligne (concept du 16.11.2026, section 10). Forme par ligne de la famille KV '
  'projektierung:dossier:<id>. Le PDF du Sicherungsplan n y est pas : seulement son nom et son empreinte.';
comment on column public.projektierung_dossiers.revision is
  'Compteur du rangement : +1 a chaque ecriture. Une ecriture oppose la revision qu elle a lue ; differente, elle est refusee.';
comment on column public.projektierung_dossiers.geprueft_plan is
  'Le calcul fige au controle : ce qui a ete controle est ce qui sort. Null tant que le dossier n est pas controle.';
comment on column public.projektierung_dossiers.geaendert is
  'La date de derniere modification telle que le dossier l ecrit, en texte : elle se compare a l identique.';

drop trigger if exists trg_90_updated_at on public.projektierung_dossiers;
create trigger trg_90_updated_at before update on public.projektierung_dossiers
  for each row execute function public.setze_updated_at();

alter table public.projektierung_dossiers enable row level security;

drop policy if exists projektierung_dossiers_select on public.projektierung_dossiers;
create policy projektierung_dossiers_select on public.projektierung_dossiers for select to authenticated
  using ((select public.authorize('schreiben.plan')));
drop policy if exists projektierung_dossiers_schreiben on public.projektierung_dossiers;
create policy projektierung_dossiers_schreiben on public.projektierung_dossiers for all to authenticated
  using ((select public.authorize('schreiben.plan')))
  with check ((select public.authorize('schreiben.plan')));

revoke all on public.projektierung_dossiers from anon;
grant select, insert, update, delete on public.projektierung_dossiers to authenticated;

-- ② ---------------------------------------------------------------------------
create table if not exists public.projektierung_regelwerk (
  version      int primary key check (version >= 1),     -- la version en vigueur est la plus haute
  -- Les paramètres réglés par la maison, et eux seuls (clefs de PARAMETER,
  -- `src/modules/projektierung/regelwerk.js`). Un objet vide = la maison est
  -- revenue aux valeurs par défaut. Les bornes sont jugées par `regelwerk()`
  -- avant l'écriture : la table ne recopie pas les règles.
  werte        jsonb not null,
  geaendert    text not null,                             -- la date du geste, en texte, telle que l application l écrit
  von_id       text not null,
  von_name     text not null default '',
  grund        text,                                      -- le motif, obligatoire au retour aux valeurs par défaut
  created_at   timestamptz not null default now(),
  created_by   uuid references public.profiles (id),
  constraint projektierung_regelwerk_werte_objekt check (jsonb_typeof(werte) = 'object')
);

comment on table public.projektierung_regelwerk is
  'Les reglages de la maison pour la Projektierung, une ligne par version (concept du 16.11.2026, sections 10 et 12 bis). '
  'Une version ne se modifie pas ; la plus haute est en vigueur. Forme par ligne du magasin KV state:projektierung_regelwerk.';

alter table public.projektierung_regelwerk enable row level security;

-- Lecture et AJOUT seulement : aucune policy de modification ni de
-- suppression, donc une version rangée ne se réécrit pas par la porte REST.
drop policy if exists projektierung_regelwerk_select on public.projektierung_regelwerk;
create policy projektierung_regelwerk_select on public.projektierung_regelwerk for select to authenticated
  using ((select public.authorize('schreiben.plan')));
drop policy if exists projektierung_regelwerk_einfuegen on public.projektierung_regelwerk;
create policy projektierung_regelwerk_einfuegen on public.projektierung_regelwerk for insert to authenticated
  with check ((select public.authorize('schreiben.plan')));

revoke all on public.projektierung_regelwerk from anon;
grant select, insert on public.projektierung_regelwerk to authenticated;

-- ---------------------------------------------------------------------------
--  LES CLASSES. La clef d'origine des dossiers est leur index, que la sortie
--  d'usine vide (voir l'en-tête) ; celle des réglages est nommée, et elle
--  n'est pas dans la sortie d'usine.
-- ---------------------------------------------------------------------------
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values
  ('projektierung_dossiers', 'betrieb',
   'Concept Projektierung du 16.11.2026, section 10. Un dossier est de la saisie : un Sicherungsplan lu, les corrections '
   'du Planer, les alertes acquittees, le controle du Planpruefer. Il part a la sortie d usine et entre dans la sauvegarde. '
   'Clef d origine : state:projektierung_index, que la sortie d usine vide (KOMPLETT_LEEREN) et par lequel elle efface '
   'chaque dossier de la famille projektierung:dossier:<id>.',
   'state:projektierung_index'),
  ('projektierung_regelwerk', 'referenz',
   'Concept Projektierung du 16.11.2026, sections 10 et 12 bis. Les reglages de la maison (Sicherheitszuschlag, ecart des '
   'Warngeber, facon de calculer l Annaeherungsstrecke) sont du parametrage : ils restent a la sortie d usine. Aucune '
   'saisie ne vit dans cette table.',
   'state:projektierung_regelwerk')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ---------------------------------------------------------------------------
--  LA VÉRIFICATION EST DANS LA MIGRATION : les deux classes sont posées, la
--  contrainte du contrôle à deux existe, et aucune table du schéma public ne
--  reste sans classe.
-- ---------------------------------------------------------------------------
do $$
declare n int; fehlend text[];
begin
  select count(*) into n from public.tabellen_klassen
   where (tabelle = 'projektierung_dossiers' and klasse = 'betrieb')
      or (tabelle = 'projektierung_regelwerk' and klasse = 'referenz');
  if n <> 2 then
    raise exception 'les deux tables de la Projektierung devaient recevoir leur classe, % ligne(s)', n;
  end if;

  select count(*) into n from pg_constraint
   where conname = 'projektierung_dossiers_vier_augen'
     and conrelid = 'public.projektierung_dossiers'::regclass;
  if n <> 1 then
    raise exception 'la contrainte du controle a deux manque sur projektierung_dossiers';
  end if;

  select coalesce(array_agg(c.relname order by c.relname), '{}') into fehlend
    from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
   where ns.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition
     and not exists (select 1 from public.tabellen_klassen k where k.tabelle = c.relname);
  if array_length(fehlend, 1) > 0 then
    raise exception 'il reste des tables sans classe: %', array_to_string(fehlend, ', ');
  end if;
end $$;
