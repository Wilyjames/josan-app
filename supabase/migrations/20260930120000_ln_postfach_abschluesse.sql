-- ============================================================
--  LA CLÔTURE DOCUMENTAIRE D'UNE SEMAINE REÇOIT SA TABLE ET SA CLASSE.
--  30.09.2026 · Wortlaut 266 (le Leistungsnachweis-Postfach), concept §7,
--  dernier paragraphe, et clause 211 : chaque processus a sa table.
--
--  LE FAIT. Le concept du 30.09 : « La clôture documentaire d'une KW devient
--  une décision traçable : toutes les attentes confirmées sont couvertes par
--  des versions acceptées, ou les exceptions sont explicitement motivées. Une
--  semaine close avec exceptions le dit. Une pièce tardive, une réaffectation
--  ou une correction ouvre une demande de réexamen ; elle n'efface pas la
--  décision de clôture précédente. Cette clôture ne vaut ni autorisation de
--  facturer ni clôture comptable. »
--
--  POURQUOI UNE CLÉ NEUVE, ET PAS UNE CLÉ EXISTANTE. Les trois magasins où
--  cette décision aurait pu vivre ont été lus avant d'en ouvrir un quatrième.
--  `state:dokumente` porte des DOCUMENTS : une clôture n'a ni version, ni
--  pièce, ni destinataire, et l'y ranger la ferait compter parmi les
--  Leistungsnachweise du Datencenter. `state:abschluss` est le verrou du MOIS
--  DE PAIE : il gèle de l'argent et des heures, et cette clôture-ci ne gèle
--  rien de tel — les confondre ferait croire qu'une semaine documentée est
--  une semaine payée. `state:ln` est le flux classique, indexé par Schicht,
--  sans place pour une décision d'ensemble.
--
--  LA CLASSE EST « betrieb ». `state:ln_postfach` entre dans KOMPLETT_LEEREN
--  (modules/demo/global.js) : une maison neuve n'a examiné aucune semaine, et
--  citer la clôture d'une autre maison ferait croire à un travail fait
--  (clause 209). La garde ②① refuse alors toute classe « referenz » ou
--  « system » pour la table née de cette clé, et la garde ②④ exige qu'une
--  migration NOMME la clé : c'est celle-ci.
--
--  ADDITIVE : rien n'est déversé ici, `app_config.read_from` n'est pas
--  touché, l'application continue de lire le magasin KV.
-- ============================================================

create table if not exists public.ln_postfach_abschluesse (
  id                     text primary key,            -- kwa:<2026-KW39>:<instant>
  kw                     text not null,               -- « 2026-KW39 » : année ISO puis semaine ISO
  jahr                   integer not null,
  woche                  integer not null,
  am                     timestamptz not null,
  von                    text,                        -- qui a fermé ; jamais déduit
  grund                  text,
  -- Les Schichten explicitement exceptées, chacune avec son motif. Une
  -- exception sans motif n'en est pas une, et la porte la refuse avant
  -- d'arriver ici. NULL = jamais alimenté ; « [] » = aucune exception.
  ausnahmen              jsonb,
  mit_ausnahmen          boolean not null default false,
  -- La RÉOUVERTURE n'efface pas la clôture : elle la date et la motive.
  wiedereroeffnet_am     timestamptz,
  wiedereroeffnet_von    text,
  wiedereroeffnet_grund  text,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  -- La forme de la clé est une RÈGLE, pas une convention d'affichage : sans
  -- l'année ISO, la semaine 1 de deux années voisines se rangerait ensemble.
  constraint ln_postfach_abschluesse_kw_form check (kw ~ '^[0-9]{4}-KW[0-9]{2}$'),
  constraint ln_postfach_abschluesse_woche check (woche between 1 and 53),
  -- Une réouverture sans motif serait un refus muet : la maison n'en pose
  -- plus depuis le 09.08.
  constraint ln_postfach_abschluesse_wiedereroeffnung_mit_grund check (
    wiedereroeffnet_am is null
    or (wiedereroeffnet_grund is not null and length(btrim(wiedereroeffnet_grund)) > 0))
);
create index if not exists ln_postfach_abschluesse_kw_idx
  on public.ln_postfach_abschluesse (kw, am desc);
comment on table public.ln_postfach_abschluesse is
  'Une cloture documentaire de Kalenderwoche par ligne (Wortlaut 266, concept du 30.09.2026, section 7). Copie par ligne du magasin state:ln_postfach. Elle ne vaut ni autorisation de facturer ni cloture comptable : le verrou du mois de paie reste monatsabschluss.';

alter table public.ln_postfach_abschluesse enable row level security;

-- Les droits sont ceux du rangement, `dateien` : exactement la matrice que
-- `modules/ln/postfachRepository.js` consulte par `torWache("dateien")`.
-- Aucune seconde matrice n'est ouverte pour ce magasin.
drop policy if exists ln_postfach_abschluesse_select on public.ln_postfach_abschluesse;
create policy ln_postfach_abschluesse_select on public.ln_postfach_abschluesse for select to authenticated
  using ((select public.authorize('dateien.select')));
drop policy if exists ln_postfach_abschluesse_schreiben on public.ln_postfach_abschluesse;
create policy ln_postfach_abschluesse_schreiben on public.ln_postfach_abschluesse for all to authenticated
  using ((select public.authorize('dateien.write')))
  with check ((select public.authorize('dateien.write')));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('ln_postfach_abschluesse', 'betrieb',
  'Wortlaut 266 (30.09.2026), concept du Leistungsnachweis-Postfach, section 7. La cloture documentaire d une '
  'semaine est de la SAISIE : un humain l a decidee, datee et motivee. Elle part a la sortie d usine, parce qu une '
  'maison neuve n a examine aucune semaine, et elle entre dans la sauvegarde, parce qu elle est la preuve qu une '
  'semaine a ete examinee et de ce qu on a accepte d y laisser ouvert. Elle ne vaut ni autorisation de facturer ni '
  'cloture comptable : le verrou du mois de paie reste celui de monatsabschluss.',
  'state:ln_postfach')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ---------------------------------------------------------------------------
--  LA VÉRIFICATION EST DANS LA MIGRATION : la classe est posée, la forme de
--  la clé est REFUSÉE quand elle n'est pas celle de la maison, une
--  réouverture sans motif est refusée, et aucune table du schéma public ne
--  reste sans classe.
-- ---------------------------------------------------------------------------
do $$
declare n int; fehlend text[];
begin
  select count(*) into n from public.tabellen_klassen
   where tabelle = 'ln_postfach_abschluesse' and klasse = 'betrieb'
     and quelle_key = 'state:ln_postfach';
  if n <> 1 then
    raise exception 'ln_postfach_abschluesse devait recevoir la classe betrieb avec la source state:ln_postfach, % ligne(s)', n;
  end if;

  begin
    insert into public.ln_postfach_abschluesse (id, kw, jahr, woche, am)
    values ('probe-kw', 'KW39-2026', 2026, 39, now());
    raise exception 'la contrainte de forme a laisse passer une cle de semaine hors norme';
  exception when check_violation then
    null;  -- attendu
  end;

  begin
    insert into public.ln_postfach_abschluesse (id, kw, jahr, woche, am, wiedereroeffnet_am)
    values ('probe-grund', '2026-KW39', 2026, 39, now(), now());
    raise exception 'une reouverture sans motif a ete acceptee';
  exception when check_violation then
    null;  -- attendu
  end;

  select coalesce(array_agg(c.relname order by c.relname), '{}') into fehlend
    from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
   where ns.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition
     and not exists (select 1 from public.tabellen_klassen k where k.tabelle = c.relname);
  if array_length(fehlend, 1) > 0 then
    raise exception 'il reste des tables sans classe: %', array_to_string(fehlend, ', ');
  end if;
end $$;
