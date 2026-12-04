-- =============================================================================
-- 20261203001200_ln_mail.sql — M12 (03.12.2026), lot OF-2 « LN per E-Mail (Microsoft Graph) ».
-- Spec : bus travail/M3/OFFENBACH-LN-MAIL-1203.md (OF-2 + compléments 1…12). Clé ln:mail_ms_1203 (AUS).
-- =============================================================================
-- RÈGLE D'OR (jugée ICI, au serveur) : un LN ne part QUE s'il est freigegeben — la dernière décision
--  freigabe / freigabe_zurueckgenommen de SA version est « freigabe » (letzteFreigabe, objekt.js:450 ; même SQL
--  que 20261105040200), il n'est ni abgelehnt ni archiviert, et aucune version plus récente de sa chaîne (wurzel)
--  n'existe. Le PDF envoyé est celui de cette Freigabe (entscheidung.nachher.dateiId).
--  ln_mail_versand_beginnen refuse 22023 « nicht_freigegeben » sinon : la fonction de bord ne peut pas passer outre.
--
-- ① droit NEUF sonder.ln_mail_senden (catalogue, standard lnb/chefin/master ; semé une fois à ln_manager,
--    geschaeftsfuehrung, administrator). Aucun droit existant touché. Côté client : SONDERRECHTE_HINTER_SCHALTER
--    (AUS = catalogue d'hier).
-- ② tables (RLS) :
--    ln_mail_absender               les adresses d'envoi (les 3 gestionnaires ; pas de limite) + état Testmail ;
--    ln_mail_einstellungen          une ligne par projet (projekt_key = id de state:projekte) + '*' = défaut global :
--                                   zuständig / Vertretung, To/CC/BCC, Betreff/Text, Zeitplan (jsonb), actif ;
--    ln_mail_einstellungen_verlauf  historique des réglages (qui, quand, avant, après) — déclencheurs ;
--    ln_mail_versand / _versand_ln  journal des envois ; unicité (projet, période, contenu) et (LN, version) ;
--    ln_mail_eingang / _eingang_datei  retours lus (Mail.Read) : PDF seulement, rattachement proposé ou « Zuordnen » ;
--    ln_mail_uhr                    l'adresse de la fonction de bord + le dernier tic (une ligne).
--    Lecture : sonder.ln_mail_senden ou sonder.vollzugriff. Écriture des réglages : sonder.vollzugriff (chefin,
--    master) ET clé AN. Journal / retours : écrits par le service seul (RPC), sauf la décision humaine sur un retour.
-- ③ RPC du service (service_role seul) : ln_mail_lns (lecture des LN freigegeben), ln_mail_versand_beginnen,
--    ln_mail_versand_ergebnis, ln_mail_testmail_ergebnis, ln_mail_eingang_ablegen.
--    RPC humaine : ln_mail_eingang_erledigen (droit ln_mail_senden, clé AN).
-- ④ ln_mail_ticken() + job pg_cron « ln-mail » à la minute 3,13,23,33,43,53 (hors 0,1,14,15,29,30,31,44,45,46).
--    Sous AUS le tic rend « aus » sans rien lire ni appeler. edge_url et le secret Vault « ln_mail_schluessel »
--    sont posés par la coordination, jamais par une migration.
-- CE QUE CE FICHIER NE TOUCHE PAS : state:dokumente, state:projekte, app_state (aucune écriture), la paie, aucun
--  rôle, aucun droit existant, aucune policy existante.
-- AUCUNE ADRESSE, AUCUN NOM : les tables naissent vides (seule la ligne '*' du défaut global, sans adresse).
-- REJOUABLE : if not exists, create or replace, drop … if exists, on conflict.
-- BANC : src/modules/projekte/lnVersand/__tests__/of2-ln-mail-pglite.test.js
-- INVERSE : supabase/rollback/20261203001200_ln_mail_inverse.sql (JAMAIS JOUÉ D'OFFICE, acte de M3).
-- =============================================================================

-- ① le droit ----------------------------------------------------------------------------------------------------
do $do$
declare
  v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog where recht = 'sonder.ln_mail_senden');
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('sonder.ln_mail_senden', 'sonder', 'Leistungsnachweise', 'LN per E-Mail versenden',
       'Versendet freigegebene Leistungsnachweise per E-Mail (Microsoft) und ordnet unterschriebene Rückläufer zu. Nur freigegebene LN gehen raus. Wirkt erst mit dem Schalter ln:mail_ms_1203.',
       array['lnb', 'chefin', 'master']::text[], array['master']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster and to_regclass('public.role_permissions') is not null then
    insert into public.role_permissions (rolle, permission) values
      ('ln_manager', 'sonder.ln_mail_senden'),
      ('geschaeftsfuehrung', 'sonder.ln_mail_senden'),
      ('administrator', 'sonder.ln_mail_senden')
    on conflict do nothing;
  end if;
end
$do$;

-- la clé ---------------------------------------------------------------------------------------------------------
create or replace function public.ln_mail_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'ln:mail_ms_1203' from public.app_config where key = 'read_from'), '') = 'an'
$$;
revoke all on function public.ln_mail_an() from public, anon;
grant execute on function public.ln_mail_an() to authenticated, service_role;

create or replace function public.ln_mail_leser()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.hat_recht('sonder.ln_mail_senden') or public.hat_recht('sonder.vollzugriff')
$$;
revoke all on function public.ln_mail_leser() from public, anon;
grant execute on function public.ln_mail_leser() to authenticated, service_role;

-- ② tables --------------------------------------------------------------------------------------------------------
create table if not exists public.ln_mail_absender (
  id               bigint generated always as identity primary key,
  adresse          text not null check (adresse = lower(adresse) and char_length(adresse) <= 254
                     and adresse ~ '^[a-z0-9._%+''-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$'),
  konto            uuid,
  testmail_status  text not null default 'ungeprueft' check (testmail_status in ('ungeprueft', 'ok', 'abgelehnt')),
  testmail_am      timestamptz,
  testmail_fehler  text check (testmail_fehler is null or testmail_fehler ~ '^[A-Za-z0-9_.:-]{1,80}$'),
  abwesend         boolean not null default false,
  aktiv            boolean not null default true,
  angelegt_am      timestamptz not null default now(),
  geaendert_am     timestamptz not null default now(),
  geaendert_von    uuid
);
create unique index if not exists ln_mail_absender_adresse on public.ln_mail_absender (adresse);

create table if not exists public.ln_mail_einstellungen (
  projekt_key   text primary key check (projekt_key = '*' or char_length(projekt_key) between 1 and 200),
  aktiv         boolean not null default false,
  zustaendig    text check (zustaendig is null or zustaendig ~ '^[a-z0-9._%+''-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$'),
  vertretung    text check (vertretung is null or vertretung ~ '^[a-z0-9._%+''-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$'),
  an            text[] not null default '{}' check (cardinality(an) <= 50),
  cc            text[] not null default '{}' check (cardinality(cc) <= 50),
  bcc           text[] not null default '{}' check (cardinality(bcc) <= 50),
  betreff       text check (betreff is null or char_length(betreff) <= 300),
  text          text check (text is null or char_length(text) <= 8000),
  plan          jsonb not null default '{}'::jsonb check (jsonb_typeof(plan) = 'object'),
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid
);
insert into public.ln_mail_einstellungen (projekt_key, aktiv) values ('*', true) on conflict (projekt_key) do nothing;

create or replace function public.ln_mail_adressen_ok(p text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(bool_and(a ~ '^[a-z0-9._%+''-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$' and a = lower(a)), true)
    from unnest(coalesce(p, '{}'::text[])) a
$$;
do $chk$
begin
  if not exists (select 1 from pg_constraint where conname = 'ln_mail_einstellungen_adressen') then
    alter table public.ln_mail_einstellungen add constraint ln_mail_einstellungen_adressen
      check (public.ln_mail_adressen_ok(an) and public.ln_mail_adressen_ok(cc) and public.ln_mail_adressen_ok(bcc));
  end if;
end
$chk$;

create table if not exists public.ln_mail_einstellungen_verlauf (
  id         bigint generated always as identity primary key,
  tabelle    text not null check (tabelle in ('absender', 'einstellungen')),
  schluessel text not null,
  vorher     jsonb,
  nachher    jsonb,
  von        uuid,
  am         timestamptz not null default now()
);

create table if not exists public.ln_mail_versand (
  id                   bigint generated always as identity primary key,
  projekt_key          text not null,
  periode_schluessel   text not null check (char_length(periode_schluessel) between 1 and 40),
  periode_von          date not null,
  periode_bis          date not null,
  inhalt_schluessel    text not null,
  art                  text not null check (art in ('termin', 'nachtrag', 'manuell', 'erneut')),
  grund                text check (grund is null or char_length(grund) between 3 and 500),
  absender             text not null,
  empfaenger_anzahl    int not null default 0 check (empfaenger_anzahl >= 0),
  -- empreintes sha-256 (hex) des adresses destinataires : pour reconnaître un retour d'un destinataire connu, sans
  -- stocker les adresses une seconde fois
  empfaenger_hash      text[] not null default '{}',
  -- la marque posée sur le message envoyé (en-tête x-josan-ln + propriété étendue) : retrouver un envoi parti mais
  -- non confirmé dans « Gesendete Elemente » avant toute reprise (jamais de double envoi)
  marke                text check (marke is null or marke ~ '^josan-ln-v[0-9]+$'),
  status               text not null default 'laeuft' check (status in ('laeuft', 'gesendet', 'fehler')),
  versuche             int not null default 1,
  message_id           text,
  internet_message_id  text,
  conversation_id      text,
  fehler               text check (fehler is null or fehler ~ '^[A-Za-z0-9_.:-]{1,80}$'),
  ausgeloest_von       uuid,
  angelegt_am          timestamptz not null default now(),
  gesendet_am          timestamptz,
  aktualisiert_am      timestamptz not null default now(),
  check (art <> 'erneut' or grund is not null)
);
-- idempotence : un envoi par (projet, période, contenu) — un renvoi « erneut » (motif obligatoire) n'y est pas soumis
create unique index if not exists ln_mail_versand_einmal on public.ln_mail_versand (inhalt_schluessel) where art <> 'erneut';
create index if not exists ln_mail_versand_konv on public.ln_mail_versand (conversation_id) where conversation_id is not null;

create table if not exists public.ln_mail_versand_ln (
  versand_id  bigint not null references public.ln_mail_versand (id),
  dok_id      text not null,
  version     int not null check (version >= 1),
  nummer      text check (nummer is null or nummer ~ '^[A-Z]-[0-9]{4}-[0-9]{4,}$'),
  datei_id    text not null,
  erneut      boolean not null default false,
  primary key (versand_id, dok_id)
);
-- une version d'un LN ne part qu'une fois (hors renvoi motivé)
create unique index if not exists ln_mail_versand_ln_einmal on public.ln_mail_versand_ln (dok_id, version) where not erneut;

create table if not exists public.ln_mail_eingang (
  id             bigint generated always as identity primary key,
  postfach       text not null,
  graph_id       text not null check (char_length(graph_id) between 1 and 400),
  anhang_name    text not null check (char_length(anhang_name) between 1 and 255),
  bytes          int not null check (bytes > 0),
  conversation_id text,
  versand_id     bigint references public.ln_mail_versand (id),
  nummern        text[] not null default '{}',
  dok_id         text,
  via            text check (via is null or via in ('dateiname', 'betreff', 'versand', 'konversation', 'hand')),
  status         text not null default 'zuordnen' check (status in ('vorschlag', 'zuordnen', 'bestaetigt', 'verworfen')),
  absender_unbekannt boolean not null default false,
  empfangen_am   timestamptz,
  eingelesen_am  timestamptz not null default now(),
  erledigt_von   uuid,
  erledigt_am    timestamptz
);
create unique index if not exists ln_mail_eingang_einmal on public.ln_mail_eingang (postfach, graph_id, anhang_name);
create table if not exists public.ln_mail_eingang_datei (
  eingang_id bigint primary key references public.ln_mail_eingang (id),
  inhalt     text not null check (inhalt ~ '^[A-Za-z0-9+/]+={0,2}$')
);

create table if not exists public.ln_mail_uhr (
  id               int primary key check (id = 1),
  edge_url         text check (edge_url is null
                     or edge_url ~ '^https://[a-z0-9]{20}\.supabase\.co/functions/v1/ln-mail$'),
  letzter_aufruf   timestamptz,
  letzter_grund    text check (letzter_grund is null or letzter_grund ~ '^[a-z_]{1,40}$')
);
insert into public.ln_mail_uhr (id) values (1) on conflict (id) do nothing;

-- RLS -------------------------------------------------------------------------------------------------------------
alter table public.ln_mail_absender enable row level security;
alter table public.ln_mail_einstellungen enable row level security;
alter table public.ln_mail_einstellungen_verlauf enable row level security;
alter table public.ln_mail_versand enable row level security;
alter table public.ln_mail_versand_ln enable row level security;
alter table public.ln_mail_eingang enable row level security;
alter table public.ln_mail_eingang_datei enable row level security;
alter table public.ln_mail_uhr enable row level security;
revoke all on public.ln_mail_absender, public.ln_mail_einstellungen, public.ln_mail_einstellungen_verlauf,
  public.ln_mail_versand, public.ln_mail_versand_ln, public.ln_mail_eingang, public.ln_mail_eingang_datei,
  public.ln_mail_uhr from public, anon, authenticated;
grant select on public.ln_mail_absender, public.ln_mail_einstellungen, public.ln_mail_einstellungen_verlauf,
  public.ln_mail_versand, public.ln_mail_versand_ln, public.ln_mail_eingang, public.ln_mail_eingang_datei
  to authenticated;
grant insert (adresse, konto, abwesend, aktiv), update (konto, abwesend, aktiv) on public.ln_mail_absender to authenticated;
grant insert (projekt_key, aktiv, zustaendig, vertretung, an, cc, bcc, betreff, text, plan),
      update (aktiv, zustaendig, vertretung, an, cc, bcc, betreff, text, plan) on public.ln_mail_einstellungen to authenticated;

do $pol$
declare t text;
begin
  foreach t in array array['ln_mail_absender', 'ln_mail_einstellungen', 'ln_mail_einstellungen_verlauf',
                           'ln_mail_versand', 'ln_mail_versand_ln', 'ln_mail_eingang', 'ln_mail_eingang_datei'] loop
    execute format('drop policy if exists %I on public.%I', t || '_lesen', t);
    execute format('create policy %I on public.%I for select to authenticated using ((select public.ln_mail_leser()))', t || '_lesen', t);
  end loop;
  foreach t in array array['ln_mail_absender', 'ln_mail_einstellungen'] loop
    execute format('drop policy if exists %I on public.%I', t || '_anlegen', t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select public.hat_recht(''sonder.vollzugriff'')) and (select public.ln_mail_an()))', t || '_anlegen', t);
    execute format('drop policy if exists %I on public.%I', t || '_aendern', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select public.hat_recht(''sonder.vollzugriff'')) and (select public.ln_mail_an())) with check ((select public.hat_recht(''sonder.vollzugriff'')) and (select public.ln_mail_an()))', t || '_aendern', t);
  end loop;
end
$pol$;

-- historique des réglages (qui, quand, avant, après) -----------------------------------------------------------------
create or replace function public.ln_mail_einstellungen_protokoll()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sub text := coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb ->> 'sub';
  v_von uuid := case when v_sub ~ '^[0-9a-fA-F-]{36}$' then v_sub::uuid end;
  v_neu jsonb;
begin
  new.geaendert_am := now();
  new.geaendert_von := v_von;
  v_neu := to_jsonb(new);
  insert into public.ln_mail_einstellungen_verlauf (tabelle, schluessel, vorher, nachher, von)
  values (case when tg_table_name = 'ln_mail_absender' then 'absender' else 'einstellungen' end,
          coalesce(v_neu ->> 'adresse', v_neu ->> 'projekt_key'),
          case when tg_op = 'UPDATE' then to_jsonb(old) end, v_neu, v_von);
  return new;
end;
$$;
revoke all on function public.ln_mail_einstellungen_protokoll() from public, anon, authenticated;
drop trigger if exists trg_ln_mail_absender_protokoll on public.ln_mail_absender;
create trigger trg_ln_mail_absender_protokoll before insert or update on public.ln_mail_absender
  for each row execute function public.ln_mail_einstellungen_protokoll();
drop trigger if exists trg_ln_mail_einstellungen_protokoll on public.ln_mail_einstellungen;
create trigger trg_ln_mail_einstellungen_protokoll before insert or update on public.ln_mail_einstellungen
  for each row execute function public.ln_mail_einstellungen_protokoll();

-- ③ lecture des LN (service) : la RÈGLE D'OR ------------------------------------------------------------------------
-- Une ligne par LN (vorlage LNW-*, hors LNW-PAPIER) dont zeitraum.von tombe dans [p_von, p_bis] ; `freigegeben`
-- dit si la règle d'or est tenue ; `datei_id` = le PDF de la Freigabe (null sinon).
create or replace function public.ln_mail_lns(p_von date, p_bis date)
returns table (dok_id text, wurzel text, version int, vorlage text, anr text, baustelle text, tag date,
               nummer text, freigegeben boolean, datei_id text, zustand text, projekt text, variante text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_docs jsonb;
begin
  begin
    select a.value::jsonb into v_docs from public.app_state a where a.key = 'state:dokumente';
  exception when others then
    v_docs := null;
  end;
  if v_docs is null or jsonb_typeof(v_docs) <> 'array' then return; end if;
  return query
  with d as (
    select e, o from jsonb_array_elements(v_docs) with ordinality x(e, o)
     where jsonb_typeof(e) = 'object' and coalesce(e ->> 'vorlage', '') like 'LNW-%' and e ->> 'vorlage' <> 'LNW-PAPIER'
       and coalesce(e ->> 'id', '') <> ''
  ), k as (
    select e ->> 'id' as dok_id,
           coalesce(nullif(e ->> 'wurzel', ''), e ->> 'id') as wurzel,
           greatest(1, coalesce(case when jsonb_typeof(e -> 'version') = 'number' then (e ->> 'version')::numeric::int end, 1)) as version,
           e ->> 'vorlage' as vorlage, e ->> 'anr' as anr, e ->> 'baustelle' as baustelle,
           case when coalesce(e #>> '{zeitraum,von}', '') ~ '^\d{4}-\d{2}-\d{2}' then left(e #>> '{zeitraum,von}', 10)::date end as tag,
           coalesce(nullif(e ->> 'lnNummer', ''), nullif(e #>> '{felder,lnNr,wert}', '')) as nummer,
           e ->> 'zustand' as zustand, nullif(e ->> 'lnProjekt', '') as projekt, nullif(e ->> 'variante', '') as variante, e
      from d
  ), f as (
    select k.*,
           (select x ->> 'art' from jsonb_array_elements(case when jsonb_typeof(k.e -> 'entscheidungen') = 'array' then k.e -> 'entscheidungen' else '[]' end)
                    with ordinality a(x, o)
             where jsonb_typeof(x) = 'object' and (x ->> 'art') in ('freigabe', 'freigabe_zurueckgenommen')
               and btrim(coalesce(x ->> 'am', '')) <> '' and btrim(coalesce(x ->> 'von', '')) <> ''
               and jsonb_typeof(x -> 'version') = 'number' and (x ->> 'version')::numeric = k.version
             order by o desc limit 1) as letzte,
           (select x #>> '{nachher,dateiId}' from jsonb_array_elements(case when jsonb_typeof(k.e -> 'entscheidungen') = 'array' then k.e -> 'entscheidungen' else '[]' end)
                    with ordinality a(x, o)
             where jsonb_typeof(x) = 'object' and (x ->> 'art') = 'freigabe'
               and jsonb_typeof(x -> 'version') = 'number' and (x ->> 'version')::numeric = k.version
             order by o desc limit 1) as fdatei
      from k
  )
  select f.dok_id, f.wurzel, f.version, f.vorlage, f.anr, f.baustelle, f.tag,
         case when f.nummer ~ '^[A-Z]-[0-9]{4}-[0-9]{4,}$' then f.nummer end,
         (coalesce(f.letzte, '') = 'freigabe'
           and coalesce(f.zustand, '') not in ('abgelehnt', 'archiviert')
           and coalesce(f.fdatei, '') ~ '^[A-Za-z0-9_-]{1,120}$'
           and not exists (select 1 from f g where g.wurzel = f.wurzel and g.version > f.version)) as freigegeben,
         case when coalesce(f.letzte, '') = 'freigabe' and coalesce(f.fdatei, '') ~ '^[A-Za-z0-9_-]{1,120}$' then f.fdatei end,
         f.zustand, f.projekt, f.variante
    from f
   where f.tag is not null and f.tag between p_von and p_bis;
end;
$$;
revoke all on function public.ln_mail_lns(date, date) from public, anon, authenticated;
grant execute on function public.ln_mail_lns(date, date) to service_role;

-- l'ouverture d'un envoi (service) : clé, règle d'or, idempotence ----------------------------------------------------
-- p_lns : [{ "dok_id": "...", "version": 1, "nummer": "F-2026-0001" | null, "datei_id": "dokp-..." }]
-- → { "id": n, "neu": true } ; même contenu déjà ouvert → { "id": n, "neu": false, "status": "..." }.
-- 55000 clé AUS ; 22023 nicht_freigegeben (un LN qui ne tient pas la règle, ou un PDF qui n'est pas celui de la Freigabe) ;
-- 23505 schon_gesendet (une version de LN déjà partie, hors « erneut »).
create or replace function public.ln_mail_versand_beginnen(
  p_projekt_key text, p_periode_schluessel text, p_von date, p_bis date, p_inhalt text, p_art text, p_grund text,
  p_absender text, p_empfaenger_anzahl int, p_lns jsonb, p_ausgeloest_von uuid default null,
  p_empfaenger_hash text[] default '{}')
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_id bigint;
  v_status text;
  x jsonb;
  v_ok boolean;
begin
  if not public.ln_mail_an() then
    raise exception 'ln_mail_aus' using errcode = '55000';
  end if;
  if p_lns is null or jsonb_typeof(p_lns) <> 'array' or jsonb_array_length(p_lns) = 0 then
    raise exception 'keine_lns' using errcode = '22023';
  end if;
  for x in select * from jsonb_array_elements(p_lns) loop
    select true into v_ok from public.ln_mail_lns(p_von, p_bis) l
     where l.dok_id = x ->> 'dok_id' and l.version = (x ->> 'version')::int and l.freigegeben
       and l.datei_id = x ->> 'datei_id';
    if not coalesce(v_ok, false) then
      raise exception 'nicht_freigegeben' using errcode = '22023';
    end if;
    v_ok := null;
  end loop;
  if p_art <> 'erneut' then
    select v.id, v.status into v_id, v_status from public.ln_mail_versand v where v.inhalt_schluessel = p_inhalt and v.art <> 'erneut';
    if found then
      if v_status = 'fehler' then
        -- la reprise garde l'expéditeur et la marque du premier essai : c'est là qu'on cherche un envoi déjà parti
        update public.ln_mail_versand set status = 'laeuft', versuche = versuche + 1, aktualisiert_am = now()
         where id = v_id;
        return jsonb_build_object('id', v_id, 'neu', true, 'wieder', true,
          'absender', (select v.absender from public.ln_mail_versand v where v.id = v_id),
          'marke', (select v.marke from public.ln_mail_versand v where v.id = v_id),
          'internet_message_id', (select v.internet_message_id from public.ln_mail_versand v where v.id = v_id));
      end if;
      return jsonb_build_object('id', v_id, 'neu', false, 'status', v_status);
    end if;
  end if;
  insert into public.ln_mail_versand (projekt_key, periode_schluessel, periode_von, periode_bis, inhalt_schluessel, art, grund,
                                      absender, empfaenger_anzahl, ausgeloest_von, empfaenger_hash)
  values (p_projekt_key, p_periode_schluessel, p_von, p_bis, p_inhalt, p_art, nullif(btrim(coalesce(p_grund, '')), ''),
          lower(p_absender), greatest(0, coalesce(p_empfaenger_anzahl, 0)), p_ausgeloest_von,
          (select coalesce(array_agg(h), '{}') from unnest(coalesce(p_empfaenger_hash, '{}')) h where h ~ '^[0-9a-f]{64}$'))
  returning id into v_id;
  update public.ln_mail_versand set marke = 'josan-ln-v' || v_id where id = v_id;
  begin
    insert into public.ln_mail_versand_ln (versand_id, dok_id, version, nummer, datei_id, erneut)
    select v_id, l ->> 'dok_id', (l ->> 'version')::int, nullif(l ->> 'nummer', ''), l ->> 'datei_id', p_art = 'erneut'
      from jsonb_array_elements(p_lns) l;
  exception when unique_violation then
    raise exception 'schon_gesendet' using errcode = '23505';
  end;
  return jsonb_build_object('id', v_id, 'neu', true, 'marke', 'josan-ln-v' || v_id);
end;
$$;
revoke all on function public.ln_mail_versand_beginnen(text, text, date, date, text, text, text, text, int, jsonb, uuid, text[]) from public, anon, authenticated;
grant execute on function public.ln_mail_versand_beginnen(text, text, date, date, text, text, text, text, int, jsonb, uuid, text[]) to service_role;

create or replace function public.ln_mail_versand_ergebnis(p_id bigint, p_ok boolean, p_message_id text,
  p_internet_message_id text, p_conversation_id text, p_fehler text)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.ln_mail_versand
     set status = case when p_ok then 'gesendet' else 'fehler' end,
         message_id = left(p_message_id, 400), internet_message_id = left(p_internet_message_id, 400),
         conversation_id = left(p_conversation_id, 400),
         fehler = case when p_ok then null else coalesce(substring(p_fehler from '^[A-Za-z0-9_.:-]{1,80}$'), 'fehler') end,
         gesendet_am = case when p_ok then now() end, aktualisiert_am = now()
   where id = p_id and status = 'laeuft';
$$;
revoke all on function public.ln_mail_versand_ergebnis(bigint, boolean, text, text, text, text) from public, anon, authenticated;
grant execute on function public.ln_mail_versand_ergebnis(bigint, boolean, text, text, text, text) to service_role;

-- JUSTE AVANT l'envoi Graph (revue M3 n°5) : chaque LN de l'envoi tient-il TOUJOURS la règle d'or, avec le même PDF ?
-- Non → l'envoi passe en « fehler » (nicht_mehr_freigegeben) et rend false : rien ne part.
create or replace function public.ln_mail_freigabe_pruefen(p_id bigint)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v public.ln_mail_versand;
  v_fehlt int;
begin
  select * into v from public.ln_mail_versand where id = p_id;
  if not found or not public.ln_mail_an() then return false; end if;
  select count(*) into v_fehlt from public.ln_mail_versand_ln x
   where x.versand_id = p_id
     and not exists (select 1 from public.ln_mail_lns(v.periode_von, v.periode_bis) l
                      where l.dok_id = x.dok_id and l.version = x.version and l.freigegeben and l.datei_id = x.datei_id);
  if v_fehlt > 0 then
    update public.ln_mail_versand set status = 'fehler', fehler = 'nicht_mehr_freigegeben', aktualisiert_am = now()
     where id = p_id and status = 'laeuft';
    return false;
  end if;
  return true;
end;
$$;
revoke all on function public.ln_mail_freigabe_pruefen(bigint) from public, anon, authenticated;
grant execute on function public.ln_mail_freigabe_pruefen(bigint) to service_role;

-- un envoi resté « laeuft » plus de 15 minutes (fonction coupée, réseau perdu) passe en « fehler » (revue M3 n°4) ;
-- rend les ids, pour la cloche. La reprise cherchera d'abord le message marqué dans « Gesendete Elemente ».
create or replace function public.ln_mail_haengende_aufraeumen()
returns setof bigint
language sql
volatile
security definer
set search_path = ''
as $$
  update public.ln_mail_versand set status = 'fehler', fehler = 'zeitueberschreitung', aktualisiert_am = now()
   where status = 'laeuft' and aktualisiert_am < now() - interval '15 minutes'
  returning id;
$$;
revoke all on function public.ln_mail_haengende_aufraeumen() from public, anon, authenticated;
grant execute on function public.ln_mail_haengende_aufraeumen() to service_role;

-- /sendMail ne rend aucun id : on les relit ensuite dans « Gesendete Elemente » (par la marque) et on les pose ici,
-- une seule fois (conversationId = la clé des retours).
create or replace function public.ln_mail_versand_ids_setzen(p_id bigint, p_message_id text, p_internet_message_id text, p_conversation_id text)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.ln_mail_versand
     set message_id = coalesce(message_id, left(p_message_id, 400)),
         internet_message_id = coalesce(internet_message_id, left(p_internet_message_id, 400)),
         conversation_id = coalesce(conversation_id, left(p_conversation_id, 400)), aktualisiert_am = now()
   where id = p_id and status = 'gesendet';
$$;
revoke all on function public.ln_mail_versand_ids_setzen(bigint, text, text, text) from public, anon, authenticated;
grant execute on function public.ln_mail_versand_ids_setzen(bigint, text, text, text) to service_role;

create or replace function public.ln_mail_testmail_ergebnis(p_adresse text, p_ok boolean, p_fehler text)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.ln_mail_absender
     set testmail_status = case when p_ok then 'ok' else 'abgelehnt' end, testmail_am = now(),
         testmail_fehler = case when p_ok then null else coalesce(substring(p_fehler from '^[A-Za-z0-9_.:-]{1,80}$'), 'fehler') end
   where adresse = lower(p_adresse);
$$;
revoke all on function public.ln_mail_testmail_ergebnis(text, boolean, text) from public, anon, authenticated;
grant execute on function public.ln_mail_testmail_ergebnis(text, boolean, text) to service_role;

-- un retour lu (service) : la pièce PDF + le rattachement PROPOSÉ (jamais une écriture au LN) --------------------------
create or replace function public.ln_mail_eingang_ablegen(p_postfach text, p_graph_id text, p_anhang_name text,
  p_inhalt text, p_conversation_id text, p_nummern text[], p_dok_id text, p_via text, p_empfangen_am timestamptz,
  p_absender_unbekannt boolean default false)
returns bigint
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_id bigint;
  v_versand bigint;
begin
  if not public.ln_mail_an() then
    raise exception 'ln_mail_aus' using errcode = '55000';
  end if;
  select v.id into v_versand from public.ln_mail_versand v
   where p_conversation_id is not null and v.conversation_id = p_conversation_id order by v.id desc limit 1;
  insert into public.ln_mail_eingang (postfach, graph_id, anhang_name, bytes, conversation_id, versand_id, nummern, dok_id, via,
                                      status, empfangen_am, absender_unbekannt)
  values (lower(p_postfach), p_graph_id, left(p_anhang_name, 255), greatest(1, (char_length(p_inhalt) * 3) / 4),
          p_conversation_id, v_versand, coalesce(p_nummern, '{}'), nullif(p_dok_id, ''), p_via,
          case when nullif(p_dok_id, '') is null then 'zuordnen' else 'vorschlag' end, p_empfangen_am, coalesce(p_absender_unbekannt, false))
  on conflict (postfach, graph_id, anhang_name) do nothing
  returning id into v_id;
  if v_id is not null then
    insert into public.ln_mail_eingang_datei (eingang_id, inhalt) values (v_id, p_inhalt);
  end if;
  return v_id;
end;
$$;
revoke all on function public.ln_mail_eingang_ablegen(text, text, text, text, text, text[], text, text, timestamptz, boolean) from public, anon, authenticated;
grant execute on function public.ln_mail_eingang_ablegen(text, text, text, text, text, text[], text, text, timestamptz, boolean) to service_role;

-- la décision HUMAINE sur un retour : « Unterschrift Bauüberwacher vorhanden ✓ » (après dokumentAblage.rueckgabe côté
-- app) ou « verworfen ». Droit ln_mail_senden, clé AN. Rien d'automatique au-delà.
create or replace function public.ln_mail_eingang_erledigen(p_id bigint, p_status text, p_dok_id text default null)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not public.ln_mail_an() then
    raise exception 'ln_mail_aus' using errcode = '55000';
  end if;
  if not public.hat_recht('sonder.ln_mail_senden') then
    raise exception 'kein_recht' using errcode = '42501';
  end if;
  if p_status not in ('bestaetigt', 'verworfen') or (p_status = 'bestaetigt' and nullif(btrim(coalesce(p_dok_id, '')), '') is null) then
    raise exception 'form' using errcode = '22023';
  end if;
  update public.ln_mail_eingang
     set status = p_status,
         dok_id = case when p_status = 'bestaetigt' then p_dok_id else dok_id end,
         via = case when p_status = 'bestaetigt' and dok_id is distinct from p_dok_id then 'hand' else via end,
         erledigt_von = auth.uid(), erledigt_am = now()
   where id = p_id and status in ('vorschlag', 'zuordnen');
  if not found then
    raise exception 'nicht_offen' using errcode = 'P0002';
  end if;
end;
$$;
revoke all on function public.ln_mail_eingang_erledigen(bigint, text, text) from public, anon;
grant execute on function public.ln_mail_eingang_erledigen(bigint, text, text) to authenticated;

-- ④ le tic ------------------------------------------------------------------------------------------------------------
create or replace function public.ln_mail_ticken()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  u public.ln_mail_uhr;
  v_schluessel text;
begin
  if not public.ln_mail_an() then
    return 'aus';
  end if;
  select * into u from public.ln_mail_uhr where id = 1 for update;
  if not found then return 'uhr_fehlt'; end if;
  if u.letzter_aufruf is not null and u.letzter_aufruf > now() - interval '8 minutes' then return 'laeuft'; end if;
  if u.edge_url is null then
    update public.ln_mail_uhr set letzter_grund = 'url_fehlt' where id = 1;
    return 'url_fehlt';
  end if;
  if to_regprocedure('net.http_post(text,jsonb,jsonb,jsonb,integer)') is null then
    update public.ln_mail_uhr set letzter_grund = 'pg_net_fehlt' where id = 1;
    return 'pg_net_fehlt';
  end if;
  if to_regclass('vault.decrypted_secrets') is not null then
    execute 'select s.decrypted_secret from vault.decrypted_secrets s where s.name = $1' into v_schluessel using 'ln_mail_schluessel';
  end if;
  if v_schluessel is null then
    update public.ln_mail_uhr set letzter_grund = 'schluessel_fehlt' where id = 1;
    return 'schluessel_fehlt';
  end if;
  execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := $4)'
    using u.edge_url, '{"aktion":"faellig"}'::jsonb,
          jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_schluessel), 120000;
  update public.ln_mail_uhr set letzter_aufruf = now(), letzter_grund = 'aufgerufen' where id = 1;
  return 'aufgerufen';
end;
$$;
revoke all on function public.ln_mail_ticken() from public, anon, authenticated, service_role;

-- le curseur de lecture des retours, PAR BOÎTE (service ; revue M3 n°2) : n'avance que si la boîte a été lue en entier.
create table if not exists public.ln_mail_postfach_stand (
  postfach text primary key,
  seit     timestamptz not null,
  am       timestamptz not null default now()
);
alter table public.ln_mail_postfach_stand enable row level security;
revoke all on public.ln_mail_postfach_stand from public, anon, authenticated;
create or replace function public.ln_mail_eingang_seit(p_postfach text, p_neu timestamptz default null)
returns timestamptz
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare v timestamptz;
begin
  if p_neu is not null then
    insert into public.ln_mail_postfach_stand (postfach, seit) values (lower(p_postfach), p_neu)
    on conflict (postfach) do update set seit = greatest(public.ln_mail_postfach_stand.seit, excluded.seit), am = now();
  end if;
  select s.seit into v from public.ln_mail_postfach_stand s where s.postfach = lower(p_postfach);
  return v;
end;
$$;
revoke all on function public.ln_mail_eingang_seit(text, timestamptz) from public, anon, authenticated;
grant execute on function public.ln_mail_eingang_seit(text, timestamptz) to service_role;

-- les périodes d'un projet (service) : « gelaufen » (son Termin a été traité), « verpasst » (Termin manqué de plus
-- d'une période : rien ne part tout seul, une cloche attend une décision), « nachgeholt » (décision humaine prise).
create table if not exists public.ln_mail_termin_lauf (
  projekt_key        text not null,
  periode_schluessel text not null check (char_length(periode_schluessel) between 1 and 40),
  art                text not null default 'gelaufen' check (art in ('gelaufen', 'verpasst', 'nachgeholt')),
  am                 timestamptz not null default now(),
  primary key (projekt_key, periode_schluessel)
);
alter table public.ln_mail_termin_lauf enable row level security;
revoke all on public.ln_mail_termin_lauf from public, anon, authenticated;
grant select on public.ln_mail_termin_lauf to authenticated;
drop policy if exists ln_mail_termin_lauf_lesen on public.ln_mail_termin_lauf;
create policy ln_mail_termin_lauf_lesen on public.ln_mail_termin_lauf for select to authenticated using ((select public.ln_mail_leser()));
-- → l'état AVANT l'appel (null = période nouvelle, alors posée à p_art). Seul passage permis : verpasst → nachgeholt.
create or replace function public.ln_mail_termin_markieren(p_projekt_key text, p_periode text, p_art text default 'gelaufen')
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare v_alt text;
begin
  select t.art into v_alt from public.ln_mail_termin_lauf t
   where t.projekt_key = p_projekt_key and t.periode_schluessel = p_periode for update;
  if not found then
    insert into public.ln_mail_termin_lauf (projekt_key, periode_schluessel, art) values (p_projekt_key, p_periode, p_art)
    on conflict do nothing;
    return null;
  end if;
  if v_alt = 'verpasst' and p_art = 'nachgeholt' then
    update public.ln_mail_termin_lauf set art = 'nachgeholt', am = now() where projekt_key = p_projekt_key and periode_schluessel = p_periode;
  end if;
  return v_alt;
end;
$$;
revoke all on function public.ln_mail_termin_markieren(text, text, text) from public, anon, authenticated;
grant execute on function public.ln_mail_termin_markieren(text, text, text) to service_role;

-- LES CLOCHES du LN-Management (service) : canal existant public.notifications, destinataires glocke_empfaenger('dispo:lnb')
-- (lnb + master, comme toute cloche « dispo:lnb »). Un type par cas, dédupliqué par quelle_id « ln-mail:<art>:<schlüssel> » :
--   ln_mail_fehlt       LN de la période pas encore freigegeben au Termin (les freigegeben sont partis) ;
--   ln_mail_fehler      un envoi a échoué (« erneut senden » dans l'écran) ;
--   ln_mail_erinnerung  pas de retour signé après N jours ouvrés ;
--   ln_mail_nachholen   Termin manqué de plus d'une période : « Versand nachholen? » (décision humaine).
-- Même contenu = aucune écriture (pas de résurrection d'une cloche retirée) ; ln_mail_glocke_zurueck la retire.
create or replace function public.ln_mail_glocke(p_art text, p_schluessel text, p_titel text, p_text text, p_daten jsonb default '{}'::jsonb)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  e uuid;
  v_quelle text;
  v_typ text;
  v_n int := 0;
  v_id uuid;
begin
  if not public.ln_mail_an() then return 0; end if;
  if p_art not in ('fehlt', 'fehler', 'erinnerung', 'nachholen') or coalesce(p_schluessel, '') !~ '^[A-Za-z0-9_.:|-]{1,200}$' then
    raise exception 'form' using errcode = '22023';
  end if;
  v_quelle := 'ln-mail:' || p_art || ':' || p_schluessel;
  v_typ := 'ln_mail_' || p_art;
  perform pg_catalog.set_config('josan.intern', 'on', true);
  for e in select public.glocke_empfaenger('dispo:lnb') loop
    v_id := null;
    insert into public.notifications as n (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, absender_id)
    values (e, 'dispo:lnb', v_typ, 'wichtig'::public.notification_prioritaet, left(p_titel, 200), left(p_text, 1000),
            pg_catalog.jsonb_build_object('view', 'projekte', 'bereich', 'lnversand'), coalesce(p_daten, '{}'::jsonb), v_quelle, null)
    on conflict (empfaenger_id, quelle_id) where quelle_id is not null
    do update set titel = excluded.titel, text = excluded.text, daten = excluded.daten, created_at = pg_catalog.now(), gelesen_am = null
     where (n.titel, n.text, n.daten) is distinct from (excluded.titel, excluded.text, excluded.daten) and n.zurueckgezogen_am is null
    returning n.id into v_id;
    if v_id is not null then v_n := v_n + 1; end if;
  end loop;
  perform pg_catalog.set_config('josan.intern', '', true);
  return v_n;
end;
$$;
revoke all on function public.ln_mail_glocke(text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.ln_mail_glocke(text, text, text, text, jsonb) to service_role;

create or replace function public.ln_mail_glocke_zurueck(p_art text, p_schluessel text)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare v_n int;
begin
  perform pg_catalog.set_config('josan.intern', 'on', true);
  update public.notifications n set zurueckgezogen_am = pg_catalog.now()
   where n.zurueckgezogen_am is null and n.quelle_id = 'ln-mail:' || p_art || ':' || p_schluessel;
  get diagnostics v_n = row_count;
  perform pg_catalog.set_config('josan.intern', '', true);
  return v_n;
end;
$$;
revoke all on function public.ln_mail_glocke_zurueck(text, text) from public, anon, authenticated;
grant execute on function public.ln_mail_glocke_zurueck(text, text) to service_role;

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    if exists (select 1 from cron.job where jobname = 'ln-mail') then
      perform cron.unschedule('ln-mail');
    end if;
    perform cron.schedule('ln-mail', '3,13,23,33,43,53 * * * *', $job$ select public.ln_mail_ticken() $job$);
  else
    raise notice 'pg_cron absent — job "ln-mail" à planifier au staging/prod.';
  end if;
end $$;

-- classement des tables (sortie d'usine) -----------------------------------------------------------------------------
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('ln_mail_absender', 'betrieb', 'OF-2 (20261203001200) : adresses d''envoi des LN (Leitung) et état du Testmail.', null, 0),
      ('ln_mail_einstellungen', 'betrieb', 'OF-2 (20261203001200) : réglages d''envoi des LN par projet + défaut global.', null, 0),
      ('ln_mail_einstellungen_verlauf', 'betrieb', 'OF-2 (20261203001200) : historique des réglages d''envoi.', null, 0),
      ('ln_mail_versand', 'betrieb', 'OF-2 (20261203001200) : journal des envois de LN par e-mail.', null, 0),
      ('ln_mail_versand_ln', 'betrieb', 'OF-2 (20261203001200) : LN (et version) de chaque envoi.', null, 0),
      ('ln_mail_eingang', 'betrieb', 'OF-2 (20261203001200) : retours signés lus dans les boîtes d''envoi.', null, 0),
      ('ln_mail_eingang_datei', 'betrieb', 'OF-2 (20261203001200) : PDF des retours, jusqu''à leur reprise dans le LN.', null, 0),
      ('ln_mail_termin_lauf', 'system', 'OF-2 (20261203001200) : périodes traitées / manquées / rattrapées par projet.', null, 0),
      ('ln_mail_postfach_stand', 'system', 'OF-2 (20261203001200) : curseur de lecture des retours par boîte.', null, 0),
      ('ln_mail_uhr', 'system', 'OF-2 (20261203001200) : adresse de la fonction de bord et dernier tic.', null, 0)
    on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
  end if;
end
$kl$;
