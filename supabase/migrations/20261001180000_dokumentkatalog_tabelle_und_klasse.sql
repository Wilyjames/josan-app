-- ============================================================
--  L'HISTOIRE DU CATALOGUE DES EXIGENCES REÇOIT SA TABLE ET SA CLASSE.
--  01.10.2026, phase K2 du concept Datencenter (clause 267, version 3, §8 et
--  §9) ; mission K2, livrable ② : « une modification du catalogue ne réécrit
--  AUCUNE décision passée ».
--
--  CETTE MIGRATION N'A ÉTÉ APPLIQUÉE SUR AUCUN MONDE. Elle est livrée comme
--  FICHIER : le staging d'abord, puis la production par Wilfrid, lui seul.
--  Elle est ADDITIVE : rien n'est déversé, `app_config.read_from` n'est pas
--  touché, l'application continue de lire le magasin KV
--  `state:dokumentkatalog` (décision Q-Datencenter ① : aucune bascule de
--  lecture tant qu'aucun déversement n'est écrit et compté).
--
--  CE QUE LA TABLE PORTE. Une LIGNE par version du catalogue OBSERVÉE : son
--  empreinte (calculée, `lib/dokument/katalog.js`), la fenêtre pendant laquelle
--  on l'a vue (`beobachtet_ab`, `beobachtet_bis`), et ce qu'elle exigeait. Une
--  observation n'est PAS une entrée en vigueur : la source ne date pas ses
--  types, et la colonne ne prétend pas le contraire.
--
--  LA CLASSE EST « betrieb » : l'histoire sert des DÉCISIONS saisies (paquets
--  de preuves, couvertures rendues à la file). Elle part à la sortie d'usine
--  (`KOMPLETT_LEEREN`) et entre dans la sauvegarde (`STATE_KEYS`). Les
--  exigences elles-mêmes restent : elles se recalculent des types de la
--  Verwaltung, qui sont du paramétrage.
-- ============================================================
create table if not exists public.dokumentkatalog (
  version         text primary key,                        -- l'empreinte du catalogue : calculée, donc rejouable
  beobachtet_ab   timestamptz not null,                    -- la première fois qu'une décision l'a lue
  beobachtet_bis  timestamptz,                             -- la fois où une version neuve l'a remplacée
  anforderungen   jsonb not null,                          -- [{ code, familie, regelVersion, quelle, autoritaet, blockierend, regime, funktionen, gilt }]
  vorwarnung      jsonb,                                   -- { tage, quelle } : des horizons, pas des exigences
  created_at      timestamptz not null default now(),
  constraint dokumentkatalog_anforderungen_liste check (jsonb_typeof(anforderungen) = 'array'),
  constraint dokumentkatalog_fenster check (beobachtet_bis is null or beobachtet_bis >= beobachtet_ab)
);
comment on table public.dokumentkatalog is
  'K2 (clause 267) : une ligne par version OBSERVEE du catalogue des exigences documentaires. Copie par ligne du magasin state:dokumentkatalog. Une observation n est pas une entree en vigueur ; une ligne passee ne se modifie jamais.';

-- Les droits : ceux du Datencenter (`dateien`), sans en inventer un second.
alter table public.dokumentkatalog enable row level security;
drop policy if exists dokumentkatalog_select on public.dokumentkatalog;
create policy dokumentkatalog_select on public.dokumentkatalog for select to authenticated
  using ((select public.authorize('dateien.select')));
drop policy if exists dokumentkatalog_schreiben on public.dokumentkatalog;
create policy dokumentkatalog_schreiben on public.dokumentkatalog for all to authenticated
  using ((select public.authorize('dateien.write')))
  with check ((select public.authorize('dateien.write')));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values
  ('dokumentkatalog', 'betrieb',
   'K2 du concept Datencenter (clause 267). L histoire des versions observees du catalogue des exigences sert des '
   'decisions saisies : une maison neuve n en cite aucune (clause 209). Les exigences elles-memes se recalculent des '
   'types de la Verwaltung, qui restent (parametrage). Aucun compteur : la version est une empreinte calculee.',
   'state:dokumentkatalog')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ---------------------------------------------------------------------------
--  LA VÉRIFICATION EST DANS LA MIGRATION : la classe est posée, une fenêtre à
--  l'envers est refusée, et aucune table du schéma public ne reste sans classe.
-- ---------------------------------------------------------------------------
do $$
declare n int; fehlend text[];
begin
  select count(*) into n from public.tabellen_klassen
   where tabelle = 'dokumentkatalog' and klasse = 'betrieb' and quelle_key = 'state:dokumentkatalog';
  if n <> 1 then
    raise exception 'la table du catalogue devait recevoir la classe betrieb avec sa source KV, % ligne(s)', n;
  end if;

  begin
    insert into public.dokumentkatalog (version, beobachtet_ab, beobachtet_bis, anforderungen)
    values ('probe-k2', '2026-10-02T00:00:00Z', '2026-10-01T00:00:00Z', '[]'::jsonb);
    raise exception 'la contrainte de fenetre a laisse passer une observation qui finit avant de commencer';
  exception when check_violation then
    null;  -- attendu
  end;

  select array_agg(c.relname order by c.relname) into fehlend
    from pg_class c join pg_namespace s on s.oid = c.relnamespace
   -- 01.10.2026 (fenetre 1) : comme la garde de 20261001010000, les PARTITIONS
   -- ne se classent pas une a une (event_log_2026_07 ... event_log_default) :
   -- c est leur table mere qui porte la classe. Sans cette exclusion, la
   -- migration echouait sur les treize partitions du journal.
   where s.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition
     and not exists (select 1 from public.tabellen_klassen k where k.tabelle = c.relname);
  if array_length(fehlend, 1) > 0 then
    raise exception 'il reste des tables sans classe: %', array_to_string(fehlend, ', ');
  end if;
end $$;
