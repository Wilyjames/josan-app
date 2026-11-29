-- =============================================================================
-- 20261129901700_kraftstoff_beleg_stellvertretend_berliner_tag.sql — M9, 29.11.2026 (M3 t39p, B3)
-- LE JOUR DU DÉPÔT STELLVERTRETEND EST LE JOUR DE BERLIN.
--
-- public.kraftstoff_beleg_stellvertretend_protokollieren (dernière définition : 20261127150000, posée,
-- NON modifiée) comptait deux jours dans le fuseau de la SESSION (UTC chez PostgREST) :
--   ① « Eingangsdatum » : p_eingang_am > current_date → de 00:00 à 01:00 à Berlin (02:00 l'été), un ticket
--      reçu AUJOURD'HUI était refusé « nicht plausibel » (current_date = la veille) ;
--   ② le jour de la transaction pour l'écart ±3 jours : createdAt::timestamptz::date → la veille pour un
--      paiement fait entre minuit et 01:00/02:00 à Berlin (règle K14 : un instant ne devient pas un jour
--      sans dire où).
--
-- La fonction est redéfinie EN ENTIER depuis le corps de 20261127150000, octet pour octet, sauf TROIS
-- endroits (banc : beleg-stellvertretend-berliner-tag-pglite.test.js ⑤) :
--   ① current_date (×2)                           → public.server_heute()  (F-S4, 20261111400100) ;
--   ② tx.createdAt ::timestamptz::date            → (… ::timestamptz at time zone 'Europe/Berlin')::date ;
--   ③ an.createdAt ::timestamptz::date            → idem.
-- public.server_heute() suit l'interrupteur read_from["berliner_tag"] : absent/AUS = current_date, donc ①
-- reste AUJOURD'HUI tel quel tant que berliner_tag n'est pas « ein » ; ② et ③ comptent en Berlin dans
-- tous les cas (K14). Même signature, même retour, même SECURITY DEFINER, même search_path
-- (public, pg_temp — inchangé, décision M3 t39p), mêmes droits (revoke/grant recopiés).
-- Aucune table, aucune donnée, aucun droit neuf. Rien de la paie n'est lu en plus : la fonction lit ce
-- qu'elle lisait (state:fuelreq, file:<id>, profiles).
-- Inverse exact (la définition 20261127150000) :
--   supabase/rollback/20261129901700_kraftstoff_beleg_stellvertretend_berliner_tag_inverse.sql
-- =============================================================================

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
  if p_eingang_am is not null and (p_eingang_am > public.server_heute() or p_eingang_am < public.server_heute() - 400) then
    raise exception using errcode = '22023', message = 'Eingangsdatum ist nicht plausibel';
  end if;
  -- 20261127150000 : le montant du Beleg est OBLIGATOIRE pour hochladen/ersetzen. Sans lui, le client
  -- posait belegBetrag 0 et la règle existante (Beleg < montant versé → tankbeleg_differenz) aurait
  -- inscrit TOUTE l'avance comme dette du Mitarbeiter. NaN est refusé aussi (NaN > 0 est vrai en numeric).
  if p_aktion in ('hochladen', 'ersetzen')
     and (p_beleg_betrag is null or p_beleg_betrag = 'NaN'::numeric or p_beleg_betrag <= 0) then
    raise exception using errcode = '22023', message = 'Betrag laut Beleg ist Pflicht';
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
    begin v_tx_tag := coalesce(nullif(an ->> 'datum', '')::date, (nullif(tx ->> 'createdAt', '')::timestamptz at time zone 'Europe/Berlin')::date,
                               (nullif(an ->> 'createdAt', '')::timestamptz at time zone 'Europe/Berlin')::date);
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
