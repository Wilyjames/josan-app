-- =============================================================================
-- 20261201005100_kraftstoff_lexoffice_tankbeleg.sql — M9 (01.12.2026), lot « lexoffice-tankbeleg »
-- (décisions de la propriétaire relayées par M3, phase 2 GO).
-- UN TANKBELEG GEPRÜFT → UN BELEG (voucher) CHEZ LEXWARE OFFICE, envoyé par le serveur seul.
-- SOUS INTERRUPTEUR AUS : app_config.read_from["kraftstoff:lexoffice_1201"] = "an".
--
-- LA VÉRITÉ DU DOMAINE (rapport M9, 01.12) : le Tankbeleg vit dans le KV app_state 'state:fuelreq' (belege[]), pas dans
--  les tables P3 kraftstoff_anfragen / tankbelege (écrites seulement en double écriture). Le KV a un MIROIR ligne par
--  ligne, public.kraftstoff_kv_eintraege (20261027020600 : quelle, teil, eintrag_id, status généré, daten), tenu par
--  trg_95 en upsert incrémental (20261103176500). « Angenommen » = la Prüfung (belegPruefen) ou la Teilannahme : le
--  Beleg passe status « geprueft », belegBetrag = montant accepté, dateien = pièces acceptées, geprueftAm.
--
-- CE QUE POSE CE FICHIER (objets NEUFS seulement ; aucun objet existant redéfini, aucun droit sur un objet existant) :
--   ① public.kraftstoff_lexoffice_belege — UNE ligne par UNITÉ Lexoffice : un Tankbeleg sans Teile (teil_id null) ou un
--      Teil d'un Beleg (beleg.teile[], clé kraftstoff:mehrere_belege_1201 du hotfix parallèle) — index UNIQUE
--      (beleg_id, coalesce(teil_id, '')) ; la file ET le suivi. voucher_nummer « TB- » + 10 hex de sha256(teil_id, sinon
--      beleg_id) (index UNIQUE ; collision → 16 hex). status
--      wartet_freigabe (rien ne part) / wartet / gesendet / fehler / trocken / aufgegeben. betrag_gesendet = le montant de la PREMIÈRE acceptation (celui
--      du voucher, jamais changé) ; betrag_aktuell = celui de la dernière Prüfung (re-Prüfung, Nachreichen) — l'écart
--      se lit « Betrag geändert — in Lexoffice prüfen », le voucher n'est jamais mis à jour. hochgeladen = les pièces
--      déjà montées (id → id Lexware), jamais remontées. letzter_fehler ASSAINI (« schritt:statut:code »).
--      RLS : LECTURE pour kraftstoff.bearbeiten (Kraftstoff-Manager, GF, Admin) et lohn.select (Lohnbuchhaltung, GF,
--      Admin) ; AUCUNE écriture client (aucun GRANT d'écriture, aucune policy) ; rien pour anon.
--   ② public.kraftstoff_lexoffice_uhr (une ligne) : l'adresse de la fonction de bord, le dernier appel.
--   ③ le déclencheur trg_96_kraftstoff_lexoffice : AFTER UPDATE sur kraftstoff_kv_eintraege, WHEN quelle =
--      'state:fuelreq', teil = 'belege', VRAIE transition OLD.status ≠ 'geprueft' → NEW.status = 'geprueft'. Clé AUS →
--      rien. Beleg AVEC Teile : chaque Teil qui passe à « geprueft » (comparé par id à OLD) est UNE unité (betragGeprueft,
--      ses pièces, sa date) et la clôture du Beleg n'enfile rien ; Teil abgelehnt : rien. Clé AN → INSERT … ON CONFLICT : une ligne neuve en « wartet_freigabe » (RIEN n'est envoyé avant
--      la Freigabe ⑥) ; une ligne existante (re-Prüfung) prend betrag_aktuell (et, pas encore freigegeben, montant,
--      date et pièces à envoyer) — JAMAIS un second envoi. Pas de déclencheur INSERT : une reconstruction du miroir (delete +
--      insert, 20261103176500) n'envoie jamais l'historique ; un rejeu geprueft → geprueft n'est pas une transition.
--      Aucun rattrapage : seules les Prüfungen faites PENDANT que la clé est AN entrent. Une erreur interne n'arrête
--      jamais l'écriture du KV (WARNING, rien en file).
--   ④ kraftstoff_lexoffice_holen(menge) / kraftstoff_lexoffice_ergebnis(…) : la réclamation (FOR UPDATE SKIP LOCKED,
--      bail de 10 min, versuche + 1) et le compte rendu (backoff 1, 5, 15, 60, 240 min ; 8 essais au plus puis
--      « aufgegeben » ; 401/403 : 24 h ; 4xx : aufgegeben tout de suite). service_role seul. Clé AUS → holen ne rend rien.
--   ⑤ kraftstoff_lexoffice_ticken() : le tic (pg_net, secret au Vault « lexoffice_tankbeleg_schluessel » = la clé
--      service), propriétaire seul. Le job pg_cron est dans 20261201005110.
--   ⑥ kraftstoff_lexoffice_freigeben(beleg) : la FREIGABE humaine (décision de la propriétaire) — wartet_freigabe →
--      wartet, montant ACTUEL, freigegeben_von (profil) / freigegeben_am. Kraftstoff-Manager, GF, Admin (42501 sinon),
--      clé AUS → 55000, idempotente. La réclamation ne prend JAMAIS une ligne wartet_freigabe.
-- DATE DU BELEG (décision 3) : la date OCR du premier ticket (ocrTickets[0].datum, « yyyy-MM-dd ») si elle est valide,
--  pas après le jour de la Prüfung (Berlin) et pas plus de 60 jours avant ; sinon le jour de Berlin de geprueftAm.
-- CE QUE CE FICHIER NE TOUCHE PAS : le KV, le miroir et ses fonctions, aucune RPC Kraftstoff, aucune table ni fonction
--  Lohn (la paie est inchangée), aucun rôle, aucun droit existant.
-- Bancs : src/__tests__/lexoffice-tankbeleg-1201/ ; fiche docs/schalter/lexoffice-tankbeleg-1201.md
-- Inverse : supabase/rollback/20261201005100_kraftstoff_lexoffice_tankbeleg_inverse.sql (jamais joué d'office).
-- Rejouable.
-- =============================================================================

-- ① ---------------------------------------------------------------------------------
create table if not exists public.kraftstoff_lexoffice_belege (
  id                   bigint generated always as identity primary key,
  beleg_id             text not null check (char_length(beleg_id) between 1 and 200),
  teil_id              text check (teil_id is null or char_length(teil_id) between 1 and 200),
  voucher_nummer       text not null check (voucher_nummer ~ '^TB-[0-9a-f]{10,16}$'),
  status               text not null default 'wartet_freigabe'
                         check (status in ('wartet_freigabe', 'wartet', 'gesendet', 'fehler', 'trocken', 'aufgegeben')),
  betrag_gesendet      numeric(12,2),
  betrag_aktuell       numeric(12,2),
  beleg_datum          date not null,
  datei_ids            text[] not null default '{}',
  hochgeladen          jsonb not null default '{}'::jsonb check (jsonb_typeof(hochgeladen) = 'object'),
  datei_hochgeladen    boolean not null default false,
  lexoffice_voucher_id text check (lexoffice_voucher_id is null or lexoffice_voucher_id ~ '^[0-9a-fA-F-]{36}$'),
  versuche             int not null default 0,
  naechster_versuch    timestamptz not null default now(),
  lease_bis            timestamptz,
  letzter_fehler       text check (letzter_fehler is null or letzter_fehler ~ '^[A-Za-z0-9_.:-]{1,80}$'),
  freigegeben_von      uuid,
  freigegeben_am       timestamptz,
  eingereiht_am        timestamptz not null default now(),
  gesendet_am          timestamptz,
  aktualisiert_am      timestamptz not null default now()
);
create unique index if not exists kraftstoff_lexoffice_belege_nummer on public.kraftstoff_lexoffice_belege (voucher_nummer);
-- l'UNITÉ « Lexoffice » : un Beleg sans Teile, ou un Teil d'un Beleg (kraftstoff:mehrere_belege_1201) — jamais deux lignes
create unique index if not exists kraftstoff_lexoffice_belege_einheit on public.kraftstoff_lexoffice_belege (beleg_id, (coalesce(teil_id, '')));
create index if not exists kraftstoff_lexoffice_belege_faellig on public.kraftstoff_lexoffice_belege (status, naechster_versuch);
comment on table public.kraftstoff_lexoffice_belege is
  '20261201005100 (M9) : un Tankbeleg geprüft → un voucher Lexware Office. File + suivi, une ligne par Beleg (jamais deux envois). Clé kraftstoff:lexoffice_1201.';
alter table public.kraftstoff_lexoffice_belege enable row level security;
revoke all on public.kraftstoff_lexoffice_belege from public, anon, authenticated;
grant select on public.kraftstoff_lexoffice_belege to authenticated;
drop policy if exists kraftstoff_lexoffice_belege_lesen on public.kraftstoff_lexoffice_belege;
create policy kraftstoff_lexoffice_belege_lesen on public.kraftstoff_lexoffice_belege for select to authenticated
  using ((select public.authorize('kraftstoff.bearbeiten')) or (select public.authorize('lohn.select')));

-- ② ---------------------------------------------------------------------------------
create table if not exists public.kraftstoff_lexoffice_uhr (
  id             int primary key check (id = 1),
  edge_url       text check (edge_url is null
                   or edge_url ~ '^https://[a-z0-9]{20}\.supabase\.co/functions/v1/lexoffice-tankbeleg$'),
  letzter_aufruf timestamptz,
  letzter_grund  text check (letzter_grund is null or letzter_grund ~ '^[a-z_]{1,40}$')
);
insert into public.kraftstoff_lexoffice_uhr (id) values (1) on conflict (id) do nothing;
alter table public.kraftstoff_lexoffice_uhr enable row level security;
revoke all on public.kraftstoff_lexoffice_uhr from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('kraftstoff_lexoffice_belege', 'betrieb', 'Lexoffice 01.12 (20261201005100) : la file et le suivi des Tankbelege geprüft envoyés à Lexware Office (numéro, statut, montants, essais). Saisie : la sortie d''usine la vide.', null, 0),
  ('kraftstoff_lexoffice_uhr', 'system', 'Lexoffice 01.12 (20261201005100) : l''adresse de la fonction de bord et le dernier tic (une ligne).', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ③ ---------------------------------------------------------------------------------
create or replace function public.kraftstoff_lexoffice_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'kraftstoff:lexoffice_1201' from public.app_config where key='read_from'),'') = 'an'
$$;
revoke all on function public.kraftstoff_lexoffice_an() from public, anon, authenticated, service_role;

create or replace function public.kraftstoff_lexoffice_nummer(p_beleg_id text, p_lang int default 10)
returns text
language sql
immutable
security definer
set search_path = ''
as $$
  select 'TB-' || left(encode(pg_catalog.sha256(pg_catalog.convert_to(p_beleg_id, 'UTF8')), 'hex'), p_lang)
$$;
revoke all on function public.kraftstoff_lexoffice_nummer(text, int) from public, anon, authenticated, service_role;

-- La date du Beleg : OCR du premier ticket si plausible, sinon le jour de Berlin de la Prüfung.
create or replace function public.kraftstoff_lexoffice_datum(p_ocr text, p_geprueft timestamptz)
returns date
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_pruef date := (coalesce(p_geprueft, now()) at time zone 'Europe/Berlin')::date;
  v_ocr   date;
begin
  if p_ocr is not null and p_ocr ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
    begin
      v_ocr := to_date(p_ocr, 'YYYY-MM-DD');
      if to_char(v_ocr, 'YYYY-MM-DD') <> p_ocr then v_ocr := null; end if;
    exception when others then
      v_ocr := null;
    end;
  end if;
  if v_ocr is not null and v_ocr <= v_pruef and v_ocr >= v_pruef - 60 then
    return v_ocr;
  end if;
  return v_pruef;
end;
$$;
revoke all on function public.kraftstoff_lexoffice_datum(text, timestamptz) from public, anon, authenticated, service_role;

-- Les pièces d'un objet KV (Beleg ou Teil) : dateien[] + dateiId, sans doublon ni vide.
create or replace function public.kraftstoff_lexoffice_dateien(p jsonb)
returns text[]
language sql
immutable
security definer
set search_path = ''
as $$
  select coalesce(array_agg(distinct x) filter (where x is not null and btrim(x) <> ''), '{}')
    from (select jsonb_array_elements_text(case when jsonb_typeof(p -> 'dateien') = 'array' then p -> 'dateien' else '[]'::jsonb end) x
          union all select p ->> 'dateiId') q
$$;
revoke all on function public.kraftstoff_lexoffice_dateien(jsonb) from public, anon, authenticated, service_role;

-- UNE unité en file (Beleg : p_teil null ; Teil : son id). Ligne existante (re-Prüfung) : betrag_aktuell ; tant que pas
-- freigegeben, aussi montant, date et pièces à envoyer. JAMAIS une seconde ligne, jamais un second envoi.
create or replace function public.kraftstoff_lexoffice_eintragen(p_beleg text, p_teil text, p_betrag_roh text,
  p_am_roh text, p_ocr text, p_dateien text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_schluessel text := coalesce(p_teil, p_beleg);
  v_nr     text;
  v_betrag numeric;
  v_am     timestamptz;
begin
  begin
    v_betrag := round(p_betrag_roh::numeric, 2);
  exception when others then v_betrag := null; end;
  begin
    v_am := p_am_roh::timestamptz;
  exception when others then v_am := null; end;
  v_nr := public.kraftstoff_lexoffice_nummer(v_schluessel, 10);
  if exists (select 1 from public.kraftstoff_lexoffice_belege b where b.voucher_nummer = v_nr
              and (b.beleg_id, coalesce(b.teil_id, '')) is distinct from (p_beleg, coalesce(p_teil, ''))) then
    v_nr := public.kraftstoff_lexoffice_nummer(v_schluessel, 16);   -- collision exclue par l'index unique : on allonge
  end if;
  insert into public.kraftstoff_lexoffice_belege as b
    (beleg_id, teil_id, voucher_nummer, betrag_gesendet, betrag_aktuell, beleg_datum, datei_ids)
  values (p_beleg, p_teil, v_nr, v_betrag, v_betrag, public.kraftstoff_lexoffice_datum(p_ocr, v_am), coalesce(p_dateien, '{}'))
  on conflict (beleg_id, (coalesce(teil_id, ''))) do update
    set betrag_aktuell  = excluded.betrag_aktuell,
        -- pas encore freigegeben : la Freigabe enverra l'ÉTAT ACTUEL (montant, date, pièces) ; après : rien que le montant noté
        betrag_gesendet = case when b.status = 'wartet_freigabe' then excluded.betrag_gesendet else b.betrag_gesendet end,
        beleg_datum     = case when b.status = 'wartet_freigabe' then excluded.beleg_datum else b.beleg_datum end,
        datei_ids       = case when b.status = 'wartet_freigabe' then excluded.datei_ids else b.datei_ids end,
        aktualisiert_am = now()
    where b.betrag_aktuell is distinct from excluded.betrag_aktuell
       or (b.status = 'wartet_freigabe' and (b.beleg_datum is distinct from excluded.beleg_datum
                                             or b.datei_ids is distinct from excluded.datei_ids));
end;
$$;
revoke all on function public.kraftstoff_lexoffice_eintragen(text, text, text, text, text, text[]) from public, anon, authenticated, service_role;

-- Le déclencheur. Beleg SANS Teile : sa vraie transition → « geprueft » (montant belegBetrag, ses pièces). Beleg AVEC
-- Teile (daten.teile[], clé kraftstoff:mehrere_belege_1201) : chaque Teil dont le statut passe de « pas geprueft » à
-- « geprueft » (comparé par id à OLD) — montant betragGeprueft, pièces du Teil, date OCR du Teil sinon son geprueftAm ;
-- la clôture du Beleg lui-même n'enfile alors RIEN. Un Teil abgelehnt n'enfile rien.
create or replace function public.kraftstoff_lexoffice_einreihen()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  d       jsonb := new.daten;
  v_neu   jsonb := case when jsonb_typeof(new.daten -> 'teile') = 'array' then new.daten -> 'teile' else '[]'::jsonb end;
  v_alt   jsonb := case when jsonb_typeof(old.daten -> 'teile') = 'array' then old.daten -> 'teile' else '[]'::jsonb end;
  t       jsonb;
begin
  if not public.kraftstoff_lexoffice_an() then
    return null;
  end if;
  begin
    if jsonb_array_length(v_neu) > 0 then
      for t in select x from jsonb_array_elements(v_neu) x
                where jsonb_typeof(x) = 'object' and coalesce(x ->> 'id', '') <> '' and x ->> 'status' = 'geprueft'
                  and not exists (select 1 from jsonb_array_elements(v_alt) o
                                   where jsonb_typeof(o) = 'object' and o ->> 'id' = x ->> 'id' and o ->> 'status' = 'geprueft')
      loop
        perform public.kraftstoff_lexoffice_eintragen(new.eintrag_id, t ->> 'id', t ->> 'betragGeprueft', t ->> 'geprueftAm',
          t -> 'ocrTickets' -> 0 ->> 'datum', public.kraftstoff_lexoffice_dateien(t));
      end loop;
    elsif new.status = 'geprueft' and old.status is distinct from 'geprueft' then
      perform public.kraftstoff_lexoffice_eintragen(new.eintrag_id, null, d ->> 'belegBetrag', d ->> 'geprueftAm',
        d -> 'ocrTickets' -> 0 ->> 'datum', public.kraftstoff_lexoffice_dateien(d));
    end if;
  exception when others then
    raise warning 'kraftstoff_lexoffice_einreihen: %', sqlstate;   -- jamais l'écriture du KV arrêtée
  end;
  return null;
end;
$$;
revoke all on function public.kraftstoff_lexoffice_einreihen() from public, anon, authenticated, service_role;

drop trigger if exists trg_96_kraftstoff_lexoffice on public.kraftstoff_kv_eintraege;
create trigger trg_96_kraftstoff_lexoffice
  after update on public.kraftstoff_kv_eintraege
  for each row
  when (new.quelle = 'state:fuelreq' and new.teil = 'belege'
        and ((new.status = 'geprueft' and old.status is distinct from 'geprueft')
             or (new.daten -> 'teile') is distinct from (old.daten -> 'teile')))
  execute function public.kraftstoff_lexoffice_einreihen();

-- ④ ---------------------------------------------------------------------------------
-- Le nom de la personne qui a fait la Tankanfrage (lu à l'envoi, JAMAIS stocké) : Anfrage.name, sinon la fiche
-- public.mitarbeiter de maId, sinon maName.
create or replace function public.kraftstoff_lexoffice_name(p_beleg_id text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  with b as (select e.daten from public.kraftstoff_kv_eintraege e
              where e.quelle = 'state:fuelreq' and e.teil = 'belege' and e.eintrag_id = p_beleg_id),
       t as (select e.daten from public.kraftstoff_kv_eintraege e, b
              where e.quelle = 'state:fuelreq' and e.teil = 'transaktionen' and e.eintrag_id = b.daten ->> 'transaktionId'),
       a as (select e.daten from public.kraftstoff_kv_eintraege e, t
              where e.quelle = 'state:fuelreq' and e.teil = 'anfragen' and e.eintrag_id = t.daten ->> 'anfrageId')
  select coalesce(
    (select nullif(btrim(a.daten ->> 'name'), '') from a),
    (select m.name from public.mitarbeiter m
      where m.id::text = coalesce((select a.daten ->> 'maId' from a), (select t.daten ->> 'maId' from t), (select b.daten ->> 'maId' from b))),
    (select nullif(btrim(a.daten ->> 'maName'), '') from a))
$$;
revoke all on function public.kraftstoff_lexoffice_name(text) from public, anon, authenticated, service_role;

create or replace function public.kraftstoff_lexoffice_holen(p_menge int default 10)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_n int := least(greatest(coalesce(p_menge, 10), 1), 50);
  v jsonb;
begin
  if not public.kraftstoff_lexoffice_an() then
    return '[]'::jsonb;
  end if;
  -- un bail expiré après le 8e essai (fonction de bord tombée) : la ligne s'arrête, elle ne tourne pas sans fin
  update public.kraftstoff_lexoffice_belege b
     set status = 'aufgegeben', lease_bis = null, aktualisiert_am = now(),
         letzter_fehler = coalesce(b.letzter_fehler, 'lauf:abgebrochen')
   where b.status in ('wartet', 'fehler') and b.versuche >= 8 and (b.lease_bis is null or b.lease_bis <= now());
  with faellig as (
    select b.id from public.kraftstoff_lexoffice_belege b
     where b.status in ('wartet', 'fehler') and b.naechster_versuch <= now()
       and (b.lease_bis is null or b.lease_bis <= now())
     order by b.naechster_versuch, b.id
     limit v_n
     for update skip locked),
  u as (
    update public.kraftstoff_lexoffice_belege b
       set versuche = b.versuche + 1, lease_bis = now() + interval '10 minutes', aktualisiert_am = now()
      from faellig f where b.id = f.id
    returning b.*)
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', u.id, 'beleg_id', u.beleg_id, 'teil_id', u.teil_id, 'voucher_nummer', u.voucher_nummer, 'betrag', u.betrag_gesendet,
           'beleg_datum', to_char(u.beleg_datum, 'YYYY-MM-DD'), 'kontakt_name', public.kraftstoff_lexoffice_name(u.beleg_id),
           'lexoffice_voucher_id', u.lexoffice_voucher_id, 'datei_ids', to_jsonb(u.datei_ids),
           'hochgeladen', u.hochgeladen, 'versuche', u.versuche) order by u.naechster_versuch, u.id), '[]'::jsonb)
    into v from u;
  return v;
end;
$$;
revoke all on function public.kraftstoff_lexoffice_holen(int) from public, anon, authenticated;
grant execute on function public.kraftstoff_lexoffice_holen(int) to service_role;

create or replace function public.kraftstoff_lexoffice_ergebnis(
  p_id          bigint,
  p_ergebnis    text,
  p_klasse      text default null,
  p_fehler      text default null,
  p_voucher_id  text default null,
  p_hochgeladen jsonb default '{}'::jsonb
)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  r        public.kraftstoff_lexoffice_belege;
  v_fehler text := case when p_fehler ~ '^[A-Za-z0-9_.:-]{1,80}$' then p_fehler else 'fehler' end;
  v_hoch   jsonb;
  v_vid    text;
  v_alle   boolean;
  v_status text;
  v_naechst timestamptz;
begin
  select * into r from public.kraftstoff_lexoffice_belege b where b.id = p_id for update;
  if not found then
    return 'unbekannt';
  end if;
  if r.status not in ('wartet', 'fehler') then   -- jamais pour une ligne pas encore freigegeben, ni déjà close
    return r.status;
  end if;
  v_hoch := r.hochgeladen || case when jsonb_typeof(p_hochgeladen) = 'object' then p_hochgeladen else '{}'::jsonb end;
  v_vid := coalesce(r.lexoffice_voucher_id,                -- un voucher posé ne se remplace jamais
                    case when p_voucher_id ~ '^[0-9a-fA-F-]{36}$' then p_voucher_id end);
  v_alle := not exists (select 1 from unnest(r.datei_ids) x where not (v_hoch ? x));
  if p_ergebnis = 'gesendet' and v_vid is not null and v_alle then
    update public.kraftstoff_lexoffice_belege set status = 'gesendet', lexoffice_voucher_id = v_vid, hochgeladen = v_hoch,
      datei_hochgeladen = true, gesendet_am = coalesce(gesendet_am, now()), letzter_fehler = null, lease_bis = null,
      aktualisiert_am = now() where id = p_id;
    return 'gesendet';
  end if;
  if p_ergebnis = 'trocken' then
    update public.kraftstoff_lexoffice_belege set status = 'trocken', lease_bis = null, aktualisiert_am = now()
     where id = p_id;
    return 'trocken';
  end if;
  -- fehler (ou un « gesendet » incomplet, traité comme une erreur passagère)
  if p_ergebnis = 'gesendet' then v_fehler := 'ergebnis:unvollstaendig'; end if;
  if coalesce(p_klasse, '') = 'dauerhaft' or r.versuche >= 8 then
    v_status := 'aufgegeben'; v_naechst := r.naechster_versuch;
  elsif coalesce(p_klasse, '') = 'schluessel' then
    v_status := 'fehler'; v_naechst := now() + interval '24 hours';
  else
    v_status := 'fehler';
    v_naechst := now() + case r.versuche when 1 then interval '1 minute' when 2 then interval '5 minutes'
                                         when 3 then interval '15 minutes' when 4 then interval '60 minutes'
                                         else interval '240 minutes' end;
  end if;
  update public.kraftstoff_lexoffice_belege set status = v_status, lexoffice_voucher_id = v_vid, hochgeladen = v_hoch,
    datei_hochgeladen = v_alle, letzter_fehler = v_fehler, naechster_versuch = v_naechst, lease_bis = null,
    aktualisiert_am = now() where id = p_id;
  return v_status;
end;
$$;
revoke all on function public.kraftstoff_lexoffice_ergebnis(bigint, text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.kraftstoff_lexoffice_ergebnis(bigint, text, text, text, text, jsonb) to service_role;

-- ⑥ LA FREIGABE (décision de la propriétaire, 01.12) : rien ne part sans un clic humain. wartet_freigabe → wartet (échue
--    tout de suite), avec le montant ACTUEL ; qui (profil, jamais un nom) et quand. Mêmes droits que les portes Beleg
--    (ablehnen / teilannahme) : kraftstoff.bearbeiten ou sonder.vollzugriff = Kraftstoff-Manager, GF, Admin — jugés au
--    SERVEUR (42501 sinon). Clé AUS → 55000. Idempotente : une ligne déjà libérée rend son état, jamais un second envoi.
create or replace function public.kraftstoff_lexoffice_freigeben(p_beleg_id text, p_teil_id text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  r public.kraftstoff_lexoffice_belege;
begin
  if not public.kraftstoff_lexoffice_an() then
    raise exception using errcode = '55000', message = 'Lexoffice-Versand ist nicht eingeschaltet';
  end if;
  if v_uid is null then
    raise exception using errcode = '42501', message = 'Nicht angemeldet';
  end if;
  if not (public.authorize('kraftstoff.bearbeiten') or public.authorize('sonder.vollzugriff')) then
    raise exception using errcode = '42501', message = 'Keine Berechtigung — nur der Kraftstoff-Manager (oder die Leitung) gibt an Lexoffice frei';
  end if;
  select * into r from public.kraftstoff_lexoffice_belege b
   where b.beleg_id = p_beleg_id and coalesce(b.teil_id, '') = coalesce(p_teil_id, '') for update;
  if not found then
    raise exception using errcode = '22023', message = 'Kein Lexoffice-Eintrag zu diesem Tankbeleg';
  end if;
  if r.status <> 'wartet_freigabe' then
    return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'status', r.status, 'schon', true);
  end if;
  update public.kraftstoff_lexoffice_belege
     set status = 'wartet', betrag_gesendet = betrag_aktuell, freigegeben_von = v_uid, freigegeben_am = now(),
         naechster_versuch = now(), aktualisiert_am = now()
   where id = r.id;
  return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'status', 'wartet', 'schon', false);
end;
$$;
revoke all on function public.kraftstoff_lexoffice_freigeben(text, text) from public, anon, service_role;
grant execute on function public.kraftstoff_lexoffice_freigeben(text, text) to authenticated;

-- ⑤ ---------------------------------------------------------------------------------
create or replace function public.kraftstoff_lexoffice_ticken()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  u public.kraftstoff_lexoffice_uhr;
  v_schluessel text;
begin
  if not public.kraftstoff_lexoffice_an() then
    return 'aus';
  end if;
  if not exists (select 1 from public.kraftstoff_lexoffice_belege b
                  where b.status in ('wartet', 'fehler') and b.naechster_versuch <= now()
                    and (b.lease_bis is null or b.lease_bis <= now())) then
    return 'nichts';
  end if;
  select * into u from public.kraftstoff_lexoffice_uhr where id = 1 for update;
  if not found then
    return 'uhr_fehlt';
  end if;
  if u.letzter_aufruf is not null and u.letzter_aufruf > now() - interval '4 minutes' then
    return 'laeuft';
  end if;
  if u.edge_url is null then
    update public.kraftstoff_lexoffice_uhr set letzter_grund = 'url_fehlt' where id = 1;
    return 'url_fehlt';
  end if;
  if to_regprocedure('net.http_post(text,jsonb,jsonb,jsonb,integer)') is null then
    update public.kraftstoff_lexoffice_uhr set letzter_grund = 'pg_net_fehlt' where id = 1;
    return 'pg_net_fehlt';
  end if;
  if to_regclass('vault.decrypted_secrets') is not null then
    execute 'select s.decrypted_secret from vault.decrypted_secrets s where s.name = $1' into v_schluessel
      using 'lexoffice_tankbeleg_schluessel';
  end if;
  if v_schluessel is null then
    update public.kraftstoff_lexoffice_uhr set letzter_grund = 'schluessel_fehlt' where id = 1;
    return 'schluessel_fehlt';
  end if;
  execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := $4)'
    using u.edge_url, '{"menge":10}'::jsonb,
          jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_schluessel),
          120000;
  update public.kraftstoff_lexoffice_uhr set letzter_aufruf = now(), letzter_grund = 'aufgerufen' where id = 1;
  return 'aufgerufen';
end;
$$;
revoke all on function public.kraftstoff_lexoffice_ticken() from public, anon, authenticated, service_role;
