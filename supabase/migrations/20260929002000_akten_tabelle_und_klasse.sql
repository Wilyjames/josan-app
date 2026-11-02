-- ============================================================
--  LE REGISTRE DES DOSSIERS DE CHANTIER (AKTE) REÇOIT SA TABLE ET SA CLASSE.
--  29.09.2026, fondation F1 du concept de professionnalisation (Wortlaut 219,
--  décision 3), et clause 211 : chaque processus a sa table.
--
--  LE FAIT. `src/lib/akte.js` (agent A4, commit 7be48dc2) donne à chaque grappe
--  de chantier un numéro de dossier `AKTE-<année>-<0001>`, rattaché par les
--  mêmes clés que `baustellenRegister` (nom, A-Nummer, Projekt-Nr, jamais le
--  Kunde), corrigeable tant qu'aucune pièce n'est sortie. Le magasin KV est
--  `state:akten`. Or la sortie d'usine ne vide une clé que si une migration
--  la NOMME (garde ④ du banc wache2 : « chaque clef vidée est nommée par au
--  moins une migration »), et le catalogue des classes refuse toute table
--  sans classe. D'où cette migration : la table, sa classe, sa source.
--
--  LE COMPTEUR N'EST PAS ICI. Il vit dans le carnet à souches des
--  documentations (`dokumentation_nummernkreise`, classe `referenz`), sous le
--  service « akte » : un numéro d'AKTE sort de la maison sur une Checkliste,
--  une Kontrolle ou un LNW, et un compteur remis à zéro en redistribuerait un
--  déjà parti (Wortlaut 209, 217). La table `akten` ne porte donc que des
--  ENTRÉES : de la saisie, classe `betrieb`, vidée par la sortie d'usine et
--  prise par la sauvegarde.
--
--  ADDITIVE : rien n'est déversé ici (les déversements du 12.09 n'ont eux-mêmes
--  jamais tourné, mesure 32 du 29.09) ; `app_config.read_from` n'est pas touché ;
--  l'application continue de lire le magasin KV.
-- ============================================================

create table if not exists public.akten (
  nummer          text primary key,                        -- AKTE-2026-0001
  schluessel      text[] not null default '{}',            -- n:<nom>, a:<A-Nummer>, p:<Projekt-Nr> ; jamais k:
  baustelle       text,                                    -- le nom porteur, pour SE LIRE, pas pour identifier
  kunde           text,                                    -- idem : jamais une clé de rattachement
  angelegt_am     timestamptz,
  geaendert_am    timestamptz,
  ausgegangen     boolean not null default false,          -- une pièce est sortie : le numéro ne bouge plus
  ausgegangen_am  timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint akten_nummer_form check (nummer ~ '^AKTE-[0-9]{4}-[0-9]{4,}$')
);
create index if not exists akten_schluessel_idx on public.akten using gin (schluessel);
comment on table public.akten is
  'Un dossier de chantier par ligne (F1, Wortlaut 219). Copie par ligne du magasin state:akten. Le compteur des numéros vit dans dokumentation_nummernkreise, service « akte ».';

alter table public.akten enable row level security;

-- Les droits sont ceux du Projektmanagement, propriétaire de l'AKTE (concept,
-- section 4) : lire avec `projekte.select`, écrire avec `projekte.write`,
-- exactement comme les six tables du projet (migration 20260912220000, J.1).
drop policy if exists akten_select on public.akten;
create policy akten_select on public.akten for select to authenticated
  using ((select public.authorize('projekte.select')));
drop policy if exists akten_schreiben on public.akten;
create policy akten_schreiben on public.akten for all to authenticated
  using ((select public.authorize('projekte.write')))
  with check ((select public.authorize('projekte.write')));

-- La classe, et la clé KV dont la table est la copie.
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('akten', 'betrieb',
  'F1 du concept du 28.09.2026 (Wortlaut 219, decision 3). Un dossier de chantier est de la saisie : il part a la sortie d usine '
  'et entre dans la sauvegarde. Son COMPTEUR, lui, vit dans dokumentation_nummernkreise (service akte) et survit, '
  'parce qu un numero deja sorti sur une Checkliste, une Kontrolle ou un LNW ne doit jamais etre reemis.',
  'state:akten')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ---------------------------------------------------------------------------
--  LA VÉRIFICATION EST DANS LA MIGRATION : la table existe, sa classe est posée,
--  et aucune table du schéma public ne reste sans classe.
-- ---------------------------------------------------------------------------
do $$
declare n int; fehlend text[];
begin
  select count(*) into n from public.tabellen_klassen
   where tabelle = 'akten' and klasse = 'betrieb' and quelle_key = 'state:akten';
  if n <> 1 then
    raise exception 'akten devait recevoir la classe betrieb avec la source state:akten, % ligne(s)', n;
  end if;
  select coalesce(array_agg(c.relname order by c.relname), '{}') into fehlend
    from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
   where ns.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition
     and not exists (select 1 from public.tabellen_klassen k where k.tabelle = c.relname);
  if array_length(fehlend, 1) > 0 then
    raise exception 'il reste des tables sans classe: %', array_to_string(fehlend, ', ');
  end if;
end $$;
