-- ============================================================
--  21.10.2026, 23:45 : LE CPU DE LA PRODUCTION, SUITE. LE TEMPS RÉEL CESSE DE
--  DÉCODER TREIZE MÉGAOCTETS POUR ANNONCER SEPT SIGNES.
--
--  LA MESURE. Une fois la boucle 40001 coupée (20261021225500), le premier
--  poste de travail de la base n'est plus une erreur, c'est le temps réel.
--  Sur les 125 h relevées en production jusqu'au 21.10 au soir,
--  `realtime.list_changes` tenait 51,8 % du temps compté : 470 414 appels à
--  74,67 ms. Le staging dit la même chose, dans les mêmes proportions, et
--  c'est là qu'on a mesuré avant et après : 294 289 appels à 26,68 ms,
--  35,0 % du temps compté, premier poste lui aussi.
--
--  LA CAUSE. `public.app_state` est dans la publication `supabase_realtime`.
--  Ce n'est pas une table de lignes, c'est un magasin clé → valeur, et
--  certaines valeurs sont énormes. Au staging, le 21.10 : 1 068 lignes, un
--  tas de 936 ko et un TOAST de 33 Mo, dont `backup:admin_reset:latest` à
--  32 Mo à lui seul, `backup:vor_monat_oeffnen:latest` à 8,4 Mo,
--  `state:eventlog_archiv` à 3,5 Mo. En production : 216 lignes, 13 Mo, des
--  valeurs jusqu'à 965 ko. Le décodeur du WAL reconstruit la valeur ENTIÈRE à
--  chaque écriture, pour la rendre à chaque abonné.
--
--  ET PERSONNE NE LA REGARDE. Le seul abonné de la maison est
--  `src/supabase.js`, `subscribe()` : de la charge utile il ne garde que
--  `payload.new.key` et `payload.eventType`, et `echtzeitSammler`
--  (`src/lib/echtzeitAbgleich.js`) ne lit même pas le second — il ne collecte
--  que des CLÉS, et l'app relit ensuite les clés qui ont bougé. Trente-trois
--  mégaoctets décodés pour transporter un nom de clé.
--
--  LE REMÈDE. Une table de SIGNAUX entre dans la publication. Une ligne de
--  signal porte la clé, sa version et l'heure : quelques dizaines d'octets au
--  lieu de la valeur. Un déclencheur la pose à chaque écriture d'`app_state`.
--  L'app change d'une ligne : le canal écoute `app_state_signal` au lieu
--  d'`app_state`, et la charge utile porte toujours `new.key`. Le nom du
--  canal ne bouge pas (`app_state_rt`) : il est cité tel quel par `App.jsx`
--  (kanalZustand), qu'on ne touche pas.
--
--  ⚠ CETTE MIGRATION-CI NE SORT PAS `app_state` DE LA PUBLICATION, ET C'EST
--  VOULU. Tant qu'un navigateur sert encore l'ancien build, c'est `app_state`
--  qu'il écoute : l'en sortir avant le déploiement tuerait son temps réel
--  (il retomberait sur le filet des 20 s et des 2 min, sans un mot). Les deux
--  tables sont donc publiées ENSEMBLE le temps de la bascule — l'ancien
--  client et le nouveau marchent tous les deux — et la sortie d'`app_state`,
--  qui est l'économie, se pose à part, APRÈS le déploiement, par
--  20261022000500. Elle se défait d'une ligne si besoin.
--
--  LA PORTE NE S'OUVRE PAS AU PASSAGE. Le signal porte la MÊME garde de
--  lecture que la valeur, `app_state_lesbar(key)` : qui n'a pas le droit de
--  lire `state:lohnsaetze` n'apprend pas non plus qu'elle a bougé. Sans cette
--  policy, la sortie aurait troqué du CPU contre une fuite de noms de clés.
--
--  LE DÉCLENCHEUR NOMME SES LIGNES. `insert ... on conflict (key) do update`
--  porte sa clé ; aucun `update` ni `delete` en masse, donc rien que
--  l'extension `safeupdate` des sessions PostgREST puisse refuser — c'est la
--  leçon du 16.10 (20261016170000), où un `delete` sans `where` dans un
--  déclencheur d'`app_state` murait toutes les écritures de l'API sans que le
--  SQL direct s'en aperçoive. La preuve se fait donc par une écriture passée
--  PAR L'API, pas par cette porte-ci.
--
--  LE PRIX DU SIGNAL. Une écriture d'`app_state` en vaut désormais deux : la
--  valeur, puis le signal. La seconde est une ligne de trois colonnes sur une
--  table de quelques dizaines de kilo-octets, à comparer aux mégaoctets que
--  le décodeur n'a plus à reconstruire. Au staging, 12 514 écritures
--  d'`app_state` ont été comptées sur toute la fenêtre des relevés, contre
--  294 939 passages du décodeur : on paie une fois là où l'on économise vingt
--  fois.
--
--  CE QUE CETTE MIGRATION NE FAIT PAS. Elle ne déplace aucune valeur : les
--  `backup:*` et `file:doku-*` restent où ils sont, et leur propre lecture
--  reste chère (32 Mo = 16,6 s de CPU, mesuré au staging le 21.10). Leur
--  place est une décision à part. Elle ne touche pas non plus aux quinze
--  autres tables de la publication, qui portent des lignes, pas des blobs.
-- ============================================================

create table if not exists public.app_state_signal (
  key        text primary key,
  version    bigint,
  updated_at timestamptz not null default now()
);

comment on table public.app_state_signal is
  'Le signal léger d''app_state : clé, version, heure. Dans la publication supabase_realtime à la place d''app_state, pour que le décodeur du WAL ne reconstruise plus la valeur entière à chaque écriture. Posé par le déclencheur trg_90_app_state_signal, jamais à la main.';

alter table public.app_state_signal enable row level security;

-- La même porte que la valeur : qui ne peut pas LIRE la clé n'apprend pas
-- qu'elle a bougé.
drop policy if exists app_state_signal_lesen on public.app_state_signal;
create policy app_state_signal_lesen on public.app_state_signal
  for select to authenticated
  using (public.app_state_lesbar(key));

-- Lecture seule pour les comptes : le signal se pose par le déclencheur.
revoke all on public.app_state_signal from anon;
revoke all on public.app_state_signal from authenticated;
grant select on public.app_state_signal to authenticated;

create or replace function public.app_state_signal_setzen()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  k text;
begin
  k := coalesce(new.key, old.key);
  if k is null then return null; end if;
  insert into public.app_state_signal (key, version, updated_at)
       values (k, case when tg_op = 'DELETE' then null else new.version end, now())
  on conflict (key) do update
       set version    = excluded.version,
           updated_at = excluded.updated_at;
  return null;
end;
$$;

comment on function public.app_state_signal_setzen() is
  'Pose le signal léger d''une clé d''app_state. Nomme sa ligne (on conflict (key)) : aucun update en masse, donc rien que safeupdate puisse refuser.';

drop trigger if exists trg_90_app_state_signal on public.app_state;
create trigger trg_90_app_state_signal
  after insert or update or delete on public.app_state
  for each row execute function public.app_state_signal_setzen();

-- La classe de la table neuve, dans la migration QUI LA CRÉE — garde ①
-- (`wache1-jede-tabelle-sagt-ihre-klasse`) : on ne devine pas si une table se
-- vide ou se garde, et une table sans classe fait REFUSER la sortie d'usine.
-- `system`, comme `app_state` dont elle dérive (« le magasin de clefs : c'est
-- lui que le geste vide déjà ») : elle ne porte ni réglage ni donnée
-- d'exploitation, seulement le fait qu'une clé a bougé. La garder pendant que
-- son parent se vide laisserait des signaux qui désignent des clés disparues.
insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values
  ('app_state_signal', 'system',
   'CPU 21.10 : le signal leger d''app_state (cle, version, heure), pose par le declencheur trg_90_app_state_signal et publie a la place de la valeur. Pur derive du magasin de clefs : aucun reglage, aucune donnee d''exploitation. Meme classe que son parent app_state, et il se vide avec lui — un signal qui survit a sa cle ne designe plus rien.')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

-- Le signal entre dans la publication. `app_state` y reste : les deux clients
-- cohabitent jusqu'au déploiement (voir l'en-tête).
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
     where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'app_state_signal'
  ) then
    alter publication supabase_realtime add table public.app_state_signal;
  end if;
end;
$$;

-- La garde : le signal est publié, et il porte la même porte de lecture que
-- la valeur — sans quoi la sortie aurait troqué du CPU contre une fuite de
-- noms de clés.
do $$
declare q text;
begin
  if not exists (
    select 1 from pg_publication_tables
     where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'app_state_signal'
  ) then
    raise exception 'app_state_signal n''est pas dans la publication supabase_realtime';
  end if;
  select pg_get_expr(polqual, polrelid) into q from pg_policy
   where polrelid = 'public.app_state_signal'::regclass and polcmd = 'r';
  if q is null or q !~ 'app_state_lesbar' then
    raise exception 'app_state_signal n''est pas gardee par app_state_lesbar(key) : %', coalesce(q, '(aucune policy SELECT)');
  end if;
  if not exists (select 1 from pg_trigger
                  where tgrelid = 'public.app_state'::regclass and tgname = 'trg_90_app_state_signal') then
    raise exception 'le declencheur trg_90_app_state_signal manque sur app_state';
  end if;
end;
$$;
