-- ============================================================
--  LE ZEITBEFUND REÇOIT SA TABLE, SA CLASSE ET SES DROITS.
--  29.09.2026 · update 17, clause 226 du Wortlaut ; phase C bis du concept de
--  professionnalisation (Wortlaut 219), fondations F2 et F3.
--
--  LE FAIT. La même journée du même homme vit dans QUATRE magasins KV qui ne
--  se parlent pas — `state:anwesen` (la présence), `state:ist` (les heures
--  réelles), `state:durchfuehrung` (le constat) et `state:antraege` (les
--  absences) — écrits par cinq écrans, avec trois formes de clé différentes.
--  `src/modules/zeitbefund/` (agent Z1) leur donne un objet unique, un
--  adaptateur pur qui le recompose, et sept commandes gardées par une seule
--  entrée de matrice. Le magasin du jour est le sidecar `state:zeitbefunde` ;
--  la table ci-dessous est sa copie par ligne (F3), et la destination de la
--  bascule que le n°461 prépare.
--
--  POURQUOI UNE TABLE MAINTENANT, alors que rien ne s'y déverse encore :
--  la sortie d'usine ne vide une clé que si une migration la NOMME (garde ④
--  du banc `wache2`), et le catalogue des classes refuse toute table sans
--  classe (garde `wache1`, et le bloc de vérification en fin de fichier).
--  Une clé neuve sans sa table serait donc soit invisible à la sortie d'usine,
--  soit rouge au premier balayage.
--
--  UNE LIGNE PAR PERSONNE ET PAR SCHICHT — et par personne et par JOUR quand
--  l'absence ne tombe sur aucune Schicht (clause 226 : « par jour pour une
--  absence sans Schicht »). C'est l'identité F1 : `sid` + personne, ou date +
--  personne. L'unicité est posée sur cette identité, jamais sur la position
--  dans un bloc : un Kasten déplacé ne doit pas créer un second Befund.
--
--  CE QUI N'EST PAS ICI, ET POURQUOI.
--   · LE PLAN. Il vit dans `schichten` et dans la semaine compactée ; le
--     recopier ici en ferait une seconde autorité qui divergerait au premier
--     déplacement (F2 : « une couche n'écrase jamais une couche inférieure »).
--     Cette table porte le BEFUND, et le rattachement au plan par `sid`.
--   · LE CONSTAT DE DURCHFÜHRUNG dans sa forme d'aujourd'hui. La table
--     `durchfuehrung_befunde` (migration 20260912150000) existe et reste ; les
--     colonnes `durchfuehrung_*` ci-dessous sont la PROJECTION de ce constat
--     dans le Zeitbefund, pas une seconde saisie. Le repository du Zeitbefund
--     appelle la porte de la Durchführung, il ne la recopie pas.
--
--  ADDITIVE : aucune donnée n'est déversée ici, `app_config.read_from` n'est
--  pas touché, l'application continue de lire les magasins KV. Rejouée, cette
--  migration ne lève pas et ne duplique rien.
--
--  RETOUR ARRIÈRE :
--    drop table if exists public.zeitbefunde;
--    delete from public.tabellen_klassen where tabelle = 'zeitbefunde';
--    delete from public.role_permissions where permission like 'zeitbefund.%';
-- ============================================================

create table if not exists public.zeitbefunde (
  id                  uuid primary key default gen_random_uuid(),
  -- L'IDENTITÉ (F1). `sid` pour un Befund de Schicht, `tag` seul pour une
  -- absence sans Schicht. `befund_schluessel` est la forme que l'application
  -- écrit déjà (`zeitbefundId`), rangée telle quelle : deux formes d'une même
  -- identité se contredisent toujours, une seule se compare.
  befund_schluessel   text not null,                     -- « s:<sid>|p:<clé> » ou « t:<iso>|p:<clé> »
  sid                 text,                              -- identité de la Schicht (F1), null pour un jour
  tag                 date,                              -- le jour du Befund
  ma_schluessel       text not null,                     -- namensSchluessel(name)
  ma_name             text not null,
  ma_id               text,                              -- maId du KV, tel quel
  mitarbeiter_id      uuid references public.mitarbeiter (id) on delete set null,
  schicht_id          uuid references public.schichten (id) on delete set null,

  -- LES COORDONNÉES DES ANCIENNES CLÉS — le temps de la transition, et dit
  -- comme tel. C'est par elles que le miroir retrouve sa case ; elles
  -- disparaîtront avec le miroir, pas avant.
  woche_tag           text,
  block_idx           int,
  tag_idx             int check (tag_idx is null or tag_idx between 0 and 6),
  pos_idx             int,

  -- LA PRÉSENCE. `offen` est le défaut et il le reste : un magasin muet ne
  -- dit pas « anwesend » (règle ② de src/modules/zeitbefund/logic.js).
  praesenz            text not null default 'offen'
                        check (praesenz in ('anwesend', 'abwesend', 'offen')),
  praesenz_grund      text,
  praesenz_quelle     jsonb,                             -- { wer, wann, kanal }

  -- LES HEURES RÉELLES, distinctes du prévu (Wortlaut 109).
  ist_von             text,
  ist_bis             text,
  ist_pause           int,                               -- minutes
  ist_abgleich        text,                              -- « ok » : la paie prend le réel (lib/lohn.js#istEinsatz)
  ist_quelle          jsonb,

  -- LE CONSTAT — projection de `durchfuehrung_befunde`, jamais une seconde saisie.
  durchfuehrung       text not null default 'offen'
                        check (durchfuehrung in ('offen', 'durchgefuehrt', 'nicht_durchgefuehrt')),
  durchfuehrung_grund text,
  durchfuehrung_notiz text,
  durchfuehrung_quelle jsonb,

  -- L'ABSENCE qui recouvre ce jour — elle vient d'un Antrag approuvé et le
  -- référence ; elle n'est jamais comptée deux fois (n°144).
  abwesenheit_art     text,
  abwesenheit_von     date,
  abwesenheit_bis     date,
  abwesenheit_antrag  text,
  abwesenheit_quelle  jsonb,

  -- LES CORRECTIONS (règle de l'update 16) : catégorie, texte, « gesehen ».
  -- Une liste append-only : `[]` veut dire « personne n'a corrigé », et ce
  -- n'est pas la même chose que `null` (garde n°158, doctrine null ≠ []).
  korrekturen         jsonb not null default '[]'::jsonb,
  -- Le fil de Klärung est RÉFÉRENCÉ, jamais copié (clause 226).
  klaerung_ref        text,

  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  created_by          uuid references public.profiles (id),
  constraint zeitbefunde_identitaet check (sid is not null or tag is not null),
  constraint zeitbefunde_schluessel_form check (befund_schluessel ~ '^[st]:[^|]*\|p:.+$')
);

create unique index if not exists zeitbefunde_schluessel_idx
  on public.zeitbefunde (befund_schluessel);
create index if not exists zeitbefunde_tag_idx on public.zeitbefunde (tag);
create index if not exists zeitbefunde_ma_idx on public.zeitbefunde (ma_schluessel, tag);

comment on table public.zeitbefunde is
  'Un Zeitbefund par personne et Schicht (update 17, clause 226 ; F1/F2/F3 du concept du 28.09.2026). '
  'Copie par ligne du magasin state:zeitbefunde. Le plan n y est pas : il vit dans schichten et n est jamais reecrit.';
comment on column public.zeitbefunde.praesenz is
  'offen = personne n a encore regarde. Ce n est ni une presence ni une absence, et cela ne se deduit jamais.';
comment on column public.zeitbefunde.korrekturen is
  'Liste append-only : [] = personne n a corrige. Chaque entree porte sa categorie, son texte et son gesehen.';

alter table public.zeitbefunde enable row level security;

-- ---------------------------------------------------------------------------
--  LES DROITS — UNE PERMISSION POUR LA SAISIE DES HEURES, ET SES SIX RÔLES.
--
--  La clause 226 dit la liste mot pour mot : « standard einsatzleiter,
--  teamleiter, lohn, lnb, chefin, master ». C'est EXACTEMENT
--  `SCHREIB_BEREICHE.zeitbefund` (src/lib/roles.js), traduit dans le
--  vocabulaire du serveur : master → administrator, chefin →
--  geschaeftsfuehrung, lnb → ln_manager.
--
--  POURQUOI UNE PERMISSION NEUVE PLUTÔT QUE `durchfuehrung.write`. Cette
--  dernière n'est ouverte ni à `lohn` ni à `ln_manager`, et l'élargir
--  ouvrirait du même coup toutes les tables de la Durchführung — un droit
--  large pour un besoin étroit, exactement ce que la maison refuse depuis
--  `ln_anforderung` et `tankbeleg_zuordnung`. La lecture est plus large que
--  l'écriture, comme partout : qui voit un écran de Durchführung voit la
--  journée, il ne l'écrit pas pour autant.
--
--  LE SAKRA N'EST PAS ICI : il n'a pas de rôle de Disposition (`mitarbeiter`),
--  et ses trois bornes — sa propre équipe, le jour même, sans qualifier —
--  vivent en logique pure à la porte de l'application (`sakraFehler`). Lui
--  ouvrir cette table serait lui ouvrir toutes les journées de la maison.
-- ---------------------------------------------------------------------------
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'zeitbefund.select'),
  ('geschaeftsfuehrung', 'zeitbefund.select'),
  ('teamleiter',         'zeitbefund.select'),
  ('einsatzplaner',      'zeitbefund.select'),
  ('einsatzleiter',      'zeitbefund.select'),
  ('statistiker',        'zeitbefund.select'),
  ('lohn',               'zeitbefund.select'),
  ('ln_manager',         'zeitbefund.select'),
  ('verwaltung',         'zeitbefund.select'),
  ('administrator',      'zeitbefund.write'),
  ('geschaeftsfuehrung', 'zeitbefund.write'),
  ('teamleiter',         'zeitbefund.write'),
  ('einsatzleiter',      'zeitbefund.write'),
  ('lohn',               'zeitbefund.write'),
  ('ln_manager',         'zeitbefund.write')
on conflict do nothing;

drop policy if exists zeitbefunde_select on public.zeitbefunde;
create policy zeitbefunde_select on public.zeitbefunde for select to authenticated
  using ((select public.authorize('zeitbefund.select')));
drop policy if exists zeitbefunde_schreiben on public.zeitbefunde;
create policy zeitbefunde_schreiben on public.zeitbefunde for all to authenticated
  using ((select public.authorize('zeitbefund.write')))
  with check ((select public.authorize('zeitbefund.write')));

revoke all on public.zeitbefunde from anon;
grant select, insert, update, delete on public.zeitbefunde to authenticated;

-- ---------------------------------------------------------------------------
--  LA CLASSE, ET LA CLÉ KV DONT LA TABLE EST LA COPIE.
--  `betrieb` : un Zeitbefund est de la SAISIE. Il part à la sortie d'usine et
--  entre dans la sauvegarde. Aucun compteur, aucun réglage ne vit ici — rien
--  n'est donc à loger au second étage (contrairement à `akten`, dont le
--  compteur survit dans `dokumentation_nummernkreise`).
-- ---------------------------------------------------------------------------
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('zeitbefunde', 'betrieb',
  'Update 17 du concept du 28.09.2026 (Wortlaut 219, clause 226). La journee d un homme est de la saisie : '
  'presence, heures reelles, constat, absences, corrections. Elle part a la sortie d usine et entre dans la '
  'sauvegarde. Aucun reglage et aucun compteur ne vivent dans cette table.',
  'state:zeitbefunde')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ---------------------------------------------------------------------------
--  LA VÉRIFICATION EST DANS LA MIGRATION.
-- ---------------------------------------------------------------------------
do $$
declare n int; fehlend text[];
begin
  select count(*) into n from public.tabellen_klassen
   where tabelle = 'zeitbefunde' and klasse = 'betrieb' and quelle_key = 'state:zeitbefunde';
  if n <> 1 then
    raise exception 'zeitbefunde devait recevoir la classe betrieb avec la source state:zeitbefunde, % ligne(s)', n;
  end if;
  -- Les six profils de la clause 226, et eux seuls, ecrivent.
  select count(*) into n from public.role_permissions
   where permission = 'zeitbefund.write';
  if n <> 6 then
    raise exception 'zeitbefund.write devait etre ouvert a 6 roles (clause 226), il l est a %', n;
  end if;
  -- Et aucune table du schema public ne reste sans classe.
  select coalesce(array_agg(c.relname order by c.relname), '{}') into fehlend
    from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
   where ns.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition
     and not exists (select 1 from public.tabellen_klassen k where k.tabelle = c.relname);
  if array_length(fehlend, 1) > 0 then
    raise exception 'il reste des tables sans classe: %', array_to_string(fehlend, ', ');
  end if;
end $$;
