-- =============================================================================
-- 20261127140000_kraftstoff_beleg_stellvertretend.sql — M3, 27.11.2026
-- Le Kraftstoff-Manager dépose le Tankbeleg AU NOM du Mitarbeiter (reçu par
-- WhatsApp, E-Mail, papier…) et le range sur sa transaction — sous une
-- documentation stricte. SOUS INTERRUPTEUR AUS :
--   app_config.read_from["kraftstoff:beleg_stellvertretend"] = "an"
-- (lu par public.app_state_schalter_an). AUS (défaut) : la porte RPC refuse,
-- les deux déclencheurs rendent NEW/OLD tout de suite — l'app d'aujourd'hui.
--
-- OÙ VIT LE TANKBELEG AUJOURD'HUI (mesuré, lecture seule, prod 27.11) :
--   read_from.kraftstoff = "kv" : la vérité est app_state 'state:fuelreq'
--   (anfragen, transaktionen, belege …). Les tables tankbelege /
--   kraftstoff_transaktionen sont vides. Le binaire est la ligne app_state
--   'file:<id>' ({name, type, data (data URL), sha256}), copie miroir dans le
--   bucket 'kv-dateien' (aucune policy DELETE). Il n'y a pas de bucket propre
--   au Tankbeleg : la garde des fichiers se pose donc sur 'file:<id>' (③).
--
-- CE QUE POSE CE FICHIER
--   ① public.kraftstoff_beleg_stellvertretend — le protocole, EN AJOUT SEUL :
--      qui (auth.uid, serveur), quand (now(), serveur), pour quel Mitarbeiter
--      et quelle transaction, canal d'entrée, motif, empreinte sha256 (recalculée
--      ICI sur les octets du fichier, avec sa taille), nom d'origine, état
--      d'avant, Abweichung et son motif. Aucun UPDATE ni DELETE pour personne :
--      RLS sans policy d'écriture, revoke, et un déclencheur qui refuse même au
--      propriétaire de la table (TRUNCATE compris).
--   ② public.kraftstoff_beleg_stellvertretend_protokollieren(...) — la SEULE
--      porte d'écriture du protocole (SECURITY DEFINER, search_path posé) :
--      droit kraftstoff.bearbeiten ou sonder.vollzugriff ; jamais sur SA propre
--      transaction (auto-validation) ; Eingang ∈ {whatsapp, email, papier,
--      sonstiges} ; Begründung ≥ 10 caractères ; une transaction qui a déjà un
--      Beleg ne se recouvre pas (aktion « ersetzen », qui garde l'ancien) ;
--      Abweichung (datum ±3 j, montant, litres) ⇒ motif ≥ 10 caractères.
--   ③ deux déclencheurs BEFORE sur app_state, WHEN sur la clé :
--      · state:fuelreq — un Beleg marqué `stellvertretend` doit citer une ligne
--        du protocole (même transaction, même auteur) ; la marque ne s'efface
--        pas ; les `ersetzteDateien` ne disparaissent pas.
--      · file:<id> — un fichier cité par le protocole ne se réécrit pas et ne
--        s'efface pas (« entfernen » = archivé, avec motif).
--
-- CE QUE CE FICHIER NE TOUCHE PAS : aucune table ni fonction Lohn, Urlaub,
--   Abwesenheit, Zeitbefund, Stundenzettel ; aucun rôle, aucun droit, aucune
--   ligne de matrice ; aucun objet existant redéfini.
-- Bancs : src/modules/kraftstoff/__tests__/beleg-stellvertretend-pglite.test.js
-- Inverse exact : supabase/rollback/20261127140000_kraftstoff_beleg_stellvertretend_inverse.sql
-- Rejouable.
-- =============================================================================

-- ① le protocole ---------------------------------------------------------------
create table if not exists public.kraftstoff_beleg_stellvertretend (
  id                uuid primary key default gen_random_uuid(),
  aktion            text not null,
  akteur            uuid not null,
  akteur_rolle      text,
  am                timestamptz not null default now(),
  mitarbeiter_id    text not null,
  transaktion_id    text not null,
  beleg_id          text,
  datei_id          text,
  datei_name        text,
  datei_typ         text,
  datei_groesse     bigint,
  sha256            text,
  eingang           text not null,
  eingang_am        date,
  begruendung       text not null,
  beleg_datum       date,
  beleg_betrag      numeric(12,2),
  liter             numeric(12,2),
  abweichung        boolean not null default false,
  abweichung_grund  text,
  plausi            jsonb not null default '{}'::jsonb,
  vorher            jsonb,
  ersetzt_datei_ids text[] not null default '{}',
  constraint kbs_aktion check (aktion in ('hochladen', 'ersetzen', 'entfernen')),
  constraint kbs_eingang check (eingang in ('whatsapp', 'email', 'papier', 'sonstiges')),
  constraint kbs_begruendung check (char_length(btrim(begruendung)) >= 10),
  constraint kbs_abweichung check (not abweichung or char_length(btrim(coalesce(abweichung_grund, ''))) >= 10),
  constraint kbs_sha check (sha256 is null or sha256 ~ '^[0-9a-f]{64}$'),
  constraint kbs_datei check (aktion = 'entfernen' or (datei_id is not null and sha256 is not null and datei_groesse > 0))
);
create index if not exists kbs_transaktion_idx on public.kraftstoff_beleg_stellvertretend (transaktion_id, am);
create index if not exists kbs_datei_idx on public.kraftstoff_beleg_stellvertretend (datei_id);
create index if not exists kbs_ersetzt_idx on public.kraftstoff_beleg_stellvertretend using gin (ersetzt_datei_ids);
create index if not exists kbs_am_idx on public.kraftstoff_beleg_stellvertretend (am desc);
comment on table public.kraftstoff_beleg_stellvertretend is
  '20261127140000 : protocole EN AJOUT SEUL des Tankbelege déposés/rangés/remplacés/archivés par le Kraftstoff-Manager au nom d''un Mitarbeiter. Écrit uniquement par kraftstoff_beleg_stellvertretend_protokollieren ; aucun UPDATE/DELETE/TRUNCATE (déclencheur + revoke + RLS).';

alter table public.kraftstoff_beleg_stellvertretend enable row level security;
alter table public.kraftstoff_beleg_stellvertretend force row level security;
revoke all on table public.kraftstoff_beleg_stellvertretend from public, anon, authenticated;
grant select on table public.kraftstoff_beleg_stellvertretend to authenticated;

-- les ids sous lesquels le compte appelant EST un Mitarbeiter (KV « ma:x », « x », uuid)
create or replace function public.kraftstoff_beleg_stv_eigene_ids()
returns text[]
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(array_agg(distinct t.i) filter (where t.i is not null and t.i <> ''), '{}')
    from (
      select unnest(public.app_state_eigene_ids()) as i
      union all
      select unnest(array[p.mitarbeiter_id,
                          regexp_replace(coalesce(p.mitarbeiter_id, ''), '^ma:', ''),
                          'ma:' || nullif(regexp_replace(coalesce(p.mitarbeiter_id, ''), '^ma:', ''), ''),
                          p.mitarbeiter_uuid::text])
        from public.profiles p
       where p.id = auth.uid()
    ) t;
$$;
revoke all on function public.kraftstoff_beleg_stv_eigene_ids() from public, anon;
grant execute on function public.kraftstoff_beleg_stv_eigene_ids() to authenticated;   -- lu par la policy kbs_select : ne rend que les ids du compte appelant

create or replace function public.kraftstoff_beleg_stv_ist_eigen(p_ma text, p_ids text[])
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(nullif(btrim(coalesce(p_ma, '')), '') is not null
    and (p_ma = any (coalesce(p_ids, '{}'))
         or regexp_replace(p_ma, '^ma:', '') = any (coalesce(p_ids, '{}'))
         or ('ma:' || regexp_replace(p_ma, '^ma:', '')) = any (coalesce(p_ids, '{}'))), false);
$$;
revoke all on function public.kraftstoff_beleg_stv_ist_eigen(text, text[]) from public, anon;
grant execute on function public.kraftstoff_beleg_stv_ist_eigen(text, text[]) to authenticated;   -- pure, lue par la policy kbs_select

-- lecture : le Kraftstoff-Manager et la direction ; le Mitarbeiter, SES lignes
drop policy if exists kbs_select on public.kraftstoff_beleg_stellvertretend;
create policy kbs_select on public.kraftstoff_beleg_stellvertretend
  for select to authenticated
  using (public.authorize('kraftstoff.bearbeiten') or public.authorize('sonder.vollzugriff')
         or public.kraftstoff_beleg_stv_ist_eigen(mitarbeiter_id, public.kraftstoff_beleg_stv_eigene_ids()));

-- en ajout seul, pour TOUS (propriétaire de la table compris)
create or replace function public.kraftstoff_beleg_stv_unveraenderlich()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  raise exception using errcode = '42501',
    message = 'Protokoll stellvertretender Tankbelege: Einträge werden nie geändert oder gelöscht';
end
$$;
revoke all on function public.kraftstoff_beleg_stv_unveraenderlich() from public, anon, authenticated;

drop trigger if exists trg_kbs_unveraenderlich on public.kraftstoff_beleg_stellvertretend;
create trigger trg_kbs_unveraenderlich
  before update or delete on public.kraftstoff_beleg_stellvertretend
  for each row execute function public.kraftstoff_beleg_stv_unveraenderlich();
drop trigger if exists trg_kbs_kein_truncate on public.kraftstoff_beleg_stellvertretend;
create trigger trg_kbs_kein_truncate
  before truncate on public.kraftstoff_beleg_stellvertretend
  for each statement execute function public.kraftstoff_beleg_stv_unveraenderlich();

-- ② la porte ---------------------------------------------------------------------
create or replace function public.kraftstoff_beleg_stellvertretend_protokollieren(
  p_aktion           text,
  p_transaktion_id   text,
  p_datei_id         text,
  p_datei_name       text,
  p_datei_groesse    bigint,
  p_sha256           text,
  p_eingang          text,
  p_begruendung      text,
  p_eingang_am       date default null,
  p_beleg_datum      date default null,
  p_beleg_betrag     numeric default null,
  p_liter            numeric default null,
  p_abweichung_grund text default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid    uuid := auth.uid();
  v_rolle  text;
  s        jsonb;
  tx       jsonb;
  an       jsonb;
  b        jsonb;
  v_ma     text;
  v_datei  jsonb;
  v_data   text;
  v_bytes  bytea;
  v_typ    text;
  v_tx_tag date;
  v_tx_betrag numeric;
  v_an_liter  numeric;
  v_pruef  jsonb := '[]'::jsonb;
  v_abw    boolean := false;
  v_id     uuid;
  v_am     timestamptz;
  v_ersetzt text[] := '{}';
begin
  if not public.app_state_schalter_an('kraftstoff:beleg_stellvertretend') then
    raise exception using errcode = '55000', message = 'Stellvertretendes Hochladen ist nicht eingeschaltet';
  end if;
  if v_uid is null then
    raise exception using errcode = '42501', message = 'Nicht angemeldet';
  end if;
  if not (public.authorize('kraftstoff.bearbeiten') or public.authorize('sonder.vollzugriff')) then
    raise exception using errcode = '42501', message = 'Keine Berechtigung — nur Kraftstoff-Manager oder Leitung';
  end if;
  select coalesce(nullif(p.drole, ''), p.role::text) into v_rolle from public.profiles p where p.id = v_uid;

  if p_aktion is null or p_aktion not in ('hochladen', 'ersetzen', 'entfernen') then
    raise exception using errcode = '22023', message = 'Unbekannte Aktion';
  end if;
  if p_eingang is null or p_eingang not in ('whatsapp', 'email', 'papier', 'sonstiges') then
    raise exception using errcode = '22023', message = 'Eingang über: WhatsApp, E-Mail, Papier oder Sonstiges ist Pflicht';
  end if;
  if char_length(btrim(coalesce(p_begruendung, ''))) < 10 then
    raise exception using errcode = '22023', message = 'Begründung ist Pflicht (mindestens 10 Zeichen)';
  end if;
  if p_eingang_am is not null and (p_eingang_am > current_date or p_eingang_am < current_date - 400) then
    raise exception using errcode = '22023', message = 'Eingangsdatum ist nicht plausibel';
  end if;

  -- la transaction et son Mitarbeiter, lus dans la vérité (state:fuelreq)
  begin select value::jsonb into s from public.app_state where key = 'state:fuelreq';
  exception when others then s := null; end;
  if s is null or jsonb_typeof(s) <> 'object' then
    raise exception using errcode = 'P0002', message = 'Transaktion nicht gefunden';
  end if;
  select e into tx from jsonb_array_elements(case when jsonb_typeof(s -> 'transaktionen') = 'array' then s -> 'transaktionen' else '[]'::jsonb end) e
   where jsonb_typeof(e) = 'object' and e ->> 'id' = p_transaktion_id limit 1;
  if tx is null then
    raise exception using errcode = 'P0002', message = 'Transaktion nicht gefunden';
  end if;
  select e into an from jsonb_array_elements(case when jsonb_typeof(s -> 'anfragen') = 'array' then s -> 'anfragen' else '[]'::jsonb end) e
   where jsonb_typeof(e) = 'object' and e ->> 'id' = tx ->> 'anfrageId' limit 1;
  v_ma := coalesce(nullif(tx ->> 'maId', ''), nullif(an ->> 'maId', ''));
  if v_ma is null then
    raise exception using errcode = 'P0002', message = 'Mitarbeiter der Transaktion nicht gefunden';
  end if;
  -- PAS d'auto-validation : jamais sur SA propre transaction
  if public.kraftstoff_beleg_stv_ist_eigen(v_ma, public.kraftstoff_beleg_stv_eigene_ids()) then
    raise exception using errcode = '42501',
      message = 'Eigene Tankbelege lädt nicht der Kraftstoff-Manager hoch — das macht eine andere Person';
  end if;

  select e into b from jsonb_array_elements(case when jsonb_typeof(s -> 'belege') = 'array' then s -> 'belege' else '[]'::jsonb end) e
   where jsonb_typeof(e) = 'object' and e ->> 'transaktionId' = p_transaktion_id limit 1;

  if p_aktion = 'hochladen' and b is not null and coalesce(b ->> 'status', 'fehlt') <> 'fehlt' then
    raise exception using errcode = '23505',
      message = 'Diese Transaktion hat bereits einen Tankbeleg — nicht überschreiben, „ersetzen“ verwenden';
  end if;
  if p_aktion = 'ersetzen' then
    if b is null or coalesce(b ->> 'status', 'fehlt') = 'fehlt' then
      raise exception using errcode = '22023', message = 'Kein Tankbeleg zum Ersetzen — „hochladen“ verwenden';
    end if;
    if b ->> 'status' <> 'eingereicht' then
      raise exception using errcode = '22023', message = 'Tankbeleg bereits geprüft — erst die Prüfung wieder öffnen';
    end if;
    select coalesce(array_agg(x), '{}') into v_ersetzt
      from jsonb_array_elements_text(case when jsonb_typeof(b -> 'dateien') = 'array' then b -> 'dateien'
                                          else jsonb_build_array(b ->> 'dateiId') end) x
     where x is not null and x <> '';
  end if;
  if p_aktion = 'entfernen' then
    if b is null or jsonb_typeof(b -> 'stellvertretend') is distinct from 'object' then
      raise exception using errcode = '22023', message = 'Nur ein stellvertretend hochgeladener Tankbeleg kann entfernt werden';
    end if;
    if b ->> 'status' <> 'eingereicht' or coalesce((b ->> 'verbuchtDifferenz')::numeric, 0) <> 0 then
      raise exception using errcode = '22023',
        message = 'Entfernen nur vor der Prüfung und ohne Kontobuchung — erst Prüfung/Konto klären';
    end if;
    select coalesce(array_agg(x), '{}') into v_ersetzt
      from jsonb_array_elements_text(case when jsonb_typeof(b -> 'dateien') = 'array' then b -> 'dateien' else '[]'::jsonb end) x
     where x is not null and x <> '';
  end if;

  -- le fichier : présent au magasin, taille et empreinte RECALCULÉES ici
  if p_aktion in ('hochladen', 'ersetzen') then
    if nullif(btrim(coalesce(p_datei_id, '')), '') is null or p_sha256 is null or lower(p_sha256) !~ '^[0-9a-f]{64}$'
       or coalesce(p_datei_groesse, 0) <= 0 then
      raise exception using errcode = '22023', message = 'Datei, Größe und SHA-256 sind Pflicht';
    end if;
    begin select value::jsonb into v_datei from public.app_state where key = 'file:' || p_datei_id;
    exception when others then v_datei := null; end;
    v_data := case when jsonb_typeof(v_datei) = 'object' then v_datei ->> 'data' end;
    if v_data is null or position(';base64,' in v_data) = 0 then
      raise exception using errcode = 'P0002', message = 'Datei nicht gefunden — bitte erneut hochladen';
    end if;
    v_typ := lower(substring(v_data from '^data:([^;,]+)'));
    if v_typ is null or not (v_typ = 'application/pdf' or v_typ like 'image/%') then
      raise exception using errcode = '22023', message = 'Nur PDF oder Foto';
    end if;
    begin v_bytes := decode(substring(v_data from position(';base64,' in v_data) + 8), 'base64');
    exception when others then
      raise exception using errcode = '22023', message = 'Datei ist beschädigt';
    end;
    if octet_length(v_bytes) <> p_datei_groesse then
      raise exception using errcode = '22023', message = 'Dateigröße stimmt nicht mit der gespeicherten Datei überein';
    end if;
    if encode(sha256(v_bytes), 'hex') <> lower(p_sha256) then
      raise exception using errcode = '22023', message = 'SHA-256 stimmt nicht mit der gespeicherten Datei überein';
    end if;
  end if;

  -- plausibilité, RECALCULÉE ici (le client montre la même chose avant de confirmer)
  if p_aktion in ('hochladen', 'ersetzen') then
    begin v_tx_tag := coalesce(nullif(an ->> 'datum', '')::date, nullif(tx ->> 'createdAt', '')::timestamptz::date,
                               nullif(an ->> 'createdAt', '')::timestamptz::date);
    exception when others then v_tx_tag := null; end;
    begin v_tx_betrag := coalesce(nullif(an ->> 'betragFreigegeben', '')::numeric, nullif(tx ->> 'betrag', '')::numeric);
    exception when others then v_tx_betrag := null; end;
    begin v_an_liter := nullif(coalesce(an ->> 'liter', an -> 'nachtraeglich' ->> 'liter'), '')::numeric;
    exception when others then v_an_liter := null; end;
    if p_beleg_datum is not null and v_tx_tag is not null and abs(p_beleg_datum - v_tx_tag) > 3 then
      v_abw := true; v_pruef := v_pruef || jsonb_build_object('regel', 'datum', 'tage', abs(p_beleg_datum - v_tx_tag));
    end if;
    if p_beleg_betrag is not null and v_tx_betrag is not null and v_tx_betrag > 0
       and abs(p_beleg_betrag - v_tx_betrag) > greatest(1, v_tx_betrag * 0.10) then
      v_abw := true; v_pruef := v_pruef || jsonb_build_object('regel', 'betrag', 'beleg', p_beleg_betrag, 'transaktion', v_tx_betrag);
    end if;
    if p_liter is not null and v_an_liter is not null and v_an_liter > 0
       and abs(p_liter - v_an_liter) > greatest(1, v_an_liter * 0.05) then
      v_abw := true; v_pruef := v_pruef || jsonb_build_object('regel', 'liter', 'beleg', p_liter, 'anfrage', v_an_liter);
    end if;
    if v_abw and char_length(btrim(coalesce(p_abweichung_grund, ''))) < 10 then
      raise exception using errcode = '22023',
        message = 'Abweichung bestätigt: Grund ist Pflicht (mindestens 10 Zeichen)';
    end if;
  end if;

  insert into public.kraftstoff_beleg_stellvertretend (
    aktion, akteur, akteur_rolle, mitarbeiter_id, transaktion_id, beleg_id, datei_id, datei_name, datei_typ,
    datei_groesse, sha256, eingang, eingang_am, begruendung, beleg_datum, beleg_betrag, liter,
    abweichung, abweichung_grund, plausi, vorher, ersetzt_datei_ids)
  values (
    p_aktion, v_uid, v_rolle, v_ma, p_transaktion_id, b ->> 'id',
    case when p_aktion = 'entfernen' then null else p_datei_id end,
    case when p_aktion = 'entfernen' then null else left(p_datei_name, 255) end,
    case when p_aktion = 'entfernen' then null else v_typ end,
    case when p_aktion = 'entfernen' then null else p_datei_groesse end,
    case when p_aktion = 'entfernen' then null else lower(p_sha256) end,
    p_eingang, p_eingang_am, btrim(p_begruendung), p_beleg_datum, p_beleg_betrag, p_liter,
    v_abw, case when v_abw then btrim(p_abweichung_grund) end,
    jsonb_build_object('abweichungen', v_pruef, 'transaktionTag', v_tx_tag, 'transaktionBetrag', v_tx_betrag),
    case when b is null then null else jsonb_build_object(
      'belegId', b ->> 'id', 'status', b ->> 'status', 'dateien', b -> 'dateien',
      'belegBetrag', b -> 'belegBetrag', 'stellvertretend', b -> 'stellvertretend') end,
    v_ersetzt)
  returning id, am into v_id, v_am;

  return jsonb_build_object('id', v_id, 'am', v_am, 'mitarbeiterId', v_ma, 'abweichung', v_abw,
                            'abweichungen', v_pruef, 'rolle', v_rolle, 'ersetzt', to_jsonb(v_ersetzt));
end
$$;
revoke all on function public.kraftstoff_beleg_stellvertretend_protokollieren(text, text, text, text, bigint, text, text, text, date, date, numeric, numeric, text) from public, anon;
grant execute on function public.kraftstoff_beleg_stellvertretend_protokollieren(text, text, text, text, bigint, text, text, text, date, date, numeric, numeric, text) to authenticated;

-- ③a la garde de state:fuelreq ------------------------------------------------------
create or replace function public.kraftstoff_beleg_stellvertretend_pruefen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  neu jsonb; alt jsonb := null;
  r jsonb; a jsonb; v_pid text; v_ok boolean; x text;
begin
  if not public.app_state_schalter_an('kraftstoff:beleg_stellvertretend') then return new; end if;
  begin neu := new.value::jsonb; exception when others then return new; end;
  if neu is null or jsonb_typeof(neu) <> 'object' then return new; end if;
  begin select value::jsonb into alt from public.app_state where key = new.key;
  exception when others then alt := null; end;

  -- (1) une marque en place ne s'efface pas ; ses fichiers remplacés ne disparaissent pas
  if alt is not null and jsonb_typeof(alt) = 'object' and jsonb_typeof(alt -> 'belege') = 'array' then
    for a in select e from jsonb_array_elements(alt -> 'belege') e
              where jsonb_typeof(e) = 'object' and jsonb_typeof(e -> 'stellvertretend') = 'object' loop
      select e into r from jsonb_array_elements(case when jsonb_typeof(neu -> 'belege') = 'array' then neu -> 'belege' else '[]'::jsonb end) e
       where jsonb_typeof(e) = 'object' and e ->> 'id' = a ->> 'id' limit 1;
      if r is null or jsonb_typeof(r -> 'stellvertretend') is distinct from 'object' then
        raise exception using errcode = 'check_violation',
          message = 'Stellvertretend hochgeladener Tankbeleg: Kennzeichnung und Beleg bleiben erhalten',
          detail = coalesce(a ->> 'id', '?');
      end if;
      for x in select jsonb_array_elements_text(case when jsonb_typeof(a -> 'ersetzteDateien') = 'array'
                 then (select coalesce(jsonb_agg(z ->> 'dateiId'), '[]'::jsonb) from jsonb_array_elements(a -> 'ersetzteDateien') z)
                 else '[]'::jsonb end) loop
        if not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(r -> 'ersetzteDateien') = 'array' then r -> 'ersetzteDateien' else '[]'::jsonb end) z
                        where z ->> 'dateiId' = x) then
          raise exception using errcode = 'check_violation',
            message = 'Ersetzte Datei bleibt beim Tankbeleg (wird nie gelöscht)', detail = x;
        end if;
      end loop;
    end loop;
  end if;

  -- (2) une marque neuve ou changée cite une ligne du protocole : même transaction, même auteur
  if jsonb_typeof(neu -> 'belege') = 'array' then
    for r in select e from jsonb_array_elements(neu -> 'belege') e
              where jsonb_typeof(e) = 'object' and jsonb_typeof(e -> 'stellvertretend') = 'object' loop
      if alt is not null and jsonb_typeof(alt -> 'belege') = 'array' and exists (
           select 1 from jsonb_array_elements(alt -> 'belege') e
            where jsonb_typeof(e) = 'object' and e ->> 'id' = r ->> 'id'
              and e -> 'stellvertretend' -> 'protokollId' = r -> 'stellvertretend' -> 'protokollId') then
        continue;
      end if;
      v_pid := r -> 'stellvertretend' ->> 'protokollId';
      select exists (
        select 1 from public.kraftstoff_beleg_stellvertretend p
         where p.id::text = v_pid and p.transaktion_id = r ->> 'transaktionId'
           and (auth.uid() is null or p.akteur = auth.uid())) into v_ok;
      if not coalesce(v_ok, false) then
        raise exception using errcode = 'check_violation',
          message = 'Stellvertretender Tankbeleg ohne Protokolleintrag — bitte über „Beleg für Mitarbeiter hochladen“',
          detail = coalesce(r ->> 'id', '?');
      end if;
    end loop;
  end if;
  return new;
end
$$;
revoke all on function public.kraftstoff_beleg_stellvertretend_pruefen() from public, anon, authenticated;

drop trigger if exists trg_13_fuelreq_beleg_stellvertretend on public.app_state;
create trigger trg_13_fuelreq_beleg_stellvertretend
  before insert or update on public.app_state
  for each row when (new.key in ('state:fuelreq', 'demo:state:fuelreq'))
  execute function public.kraftstoff_beleg_stellvertretend_pruefen();

-- ③b la garde des fichiers cités par le protocole -----------------------------------
create or replace function public.kraftstoff_beleg_stv_datei_halten()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_key text := case when tg_op = 'DELETE' then old.key else new.key end;
  v_id  text := regexp_replace(v_key, '^(demo:)?file:', '');
begin
  if not public.app_state_schalter_an('kraftstoff:beleg_stellvertretend') then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if exists (select 1 from public.kraftstoff_beleg_stellvertretend p
              where p.datei_id = v_id or v_id = any (p.ersetzt_datei_ids)) then
    if tg_op = 'DELETE' then
      raise exception using errcode = 'check_violation',
        message = 'Datei eines stellvertretenden Tankbelegs wird nie gelöscht (Entfernen = archivieren)', detail = v_key;
    end if;
    if tg_op = 'UPDATE' and new.value is distinct from old.value then
      raise exception using errcode = 'check_violation',
        message = 'Datei eines stellvertretenden Tankbelegs wird nie überschrieben', detail = v_key;
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end
$$;
revoke all on function public.kraftstoff_beleg_stv_datei_halten() from public, anon, authenticated;

drop trigger if exists trg_13_datei_beleg_stellvertretend on public.app_state;
create trigger trg_13_datei_beleg_stellvertretend
  before update on public.app_state
  for each row when (old.key like 'file:%' or old.key like 'demo:file:%')
  execute function public.kraftstoff_beleg_stv_datei_halten();
drop trigger if exists trg_13_datei_beleg_stellvertretend_del on public.app_state;
create trigger trg_13_datei_beleg_stellvertretend_del
  before delete on public.app_state
  for each row when (old.key like 'file:%' or old.key like 'demo:file:%')
  execute function public.kraftstoff_beleg_stv_datei_halten();

-- la sonde de dokumente_wache_probe suit les déclencheurs BEFORE d'app_state (comme 20261113432930)
do $do$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$do$;
