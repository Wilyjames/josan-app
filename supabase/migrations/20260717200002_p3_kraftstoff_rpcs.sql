-- =============================================================================
-- 20260717200002_p3_kraftstoff_rpcs.sql — P3 : RPC idempotents Kraftstoff
-- =============================================================================
-- PLAN-V2.md §1.1 (toute écriture métier = RPC security definer, idempotence
-- par client_request_id, event_log dans la même transaction), §2.3, §5 et
-- cahier §1/§2/§15 :
--   - kraftstoff_anfrage_einreichen(payload, request_id) — le MA soumet ;
--     km/betrag_vorschlag calculés CÔTÉ SERVEUR (consommation du véhicule ou
--     app_config Auto/Bus, prix au litre) ; hors-ligne : sans km → sans
--     Vorschlag, « estimation calculée à la réception » (§4.5).
--   - anfrage_annehmen(id, betrag_freigegeben, notiz, request_id) — notiz de
--     documentation OBLIGATOIRE ; Aufrechnung du saldo négatif si
--     freigeschaltet ; crée transaction + tankbeleg 'fehlt' + erinnerung
--     tankbeleg (délai app_config tankbeleg_erinnerung_tage, rappels SANS
--     blocage) ; notifications MA + montants überwacht (GF/TL/Statistiker).
--   - anfrage_ablehnen(id, grund, request_id) — motif obligatoire.
--   - tankbeleg_einreichen(transaktion_id, datei_id, beleg_betrag,
--     ocr_betrag, request_id) — la saisie du MA fait foi (l'OCR n'est qu'un
--     Vorschlag) ; beleg < envoyé → bewegung négative sur le saldo +
--     notification MA.
--   - tankbeleg_pruefen(id, betrag_final, ocr_uebernommen, request_id) — le
--     gestionnaire valide ou corrige ; l'OCR n'est JAMAIS appliqué seul ;
--     écart rebooké par bewegung 'korrektur'.
--   - aufrechnung_freischalten(mitarbeiter_id, an_aus, request_id).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) kraftstoff_anfrage_einreichen — payload jsonb :
--    { schicht_id?, besonderheit_grund?, fahrzeug_id?, fahrzeug_typ?,
--      start_adresse?, endpunkte?: [adresse…], hin_rueck?: bool,
--      km_einfach?: numeric (trajet simple — le serveur double si hin_rueck
--      et ajoute les Umwege), km_berechnet?: numeric (km TOTAUX déjà
--      calculés), umwege?: [{adresse, grund, km?}], datei_id? }
-- ---------------------------------------------------------------------------
create or replace function public.kraftstoff_anfrage_einreichen(
  p_payload    jsonb,
  p_request_id text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_ma          uuid := public.eigene_mitarbeiter_id();
  v_schicht     uuid := nullif(p_payload ->> 'schicht_id', '')::uuid;
  v_besonderheit boolean;
  v_grund       text := nullif(btrim(coalesce(p_payload ->> 'besonderheit_grund', '')), '');
  v_fahrzeug    uuid := nullif(p_payload ->> 'fahrzeug_id', '')::uuid;
  v_typ         public.fahrzeug_typ;
  v_hin_rueck   boolean := coalesce((p_payload ->> 'hin_rueck')::boolean, true);
  v_km          numeric := (p_payload ->> 'km_berechnet')::numeric;
  v_km_einfach  numeric := (p_payload ->> 'km_einfach')::numeric;
  v_umweg       jsonb;
  v_umweg_km    numeric := 0;
  v_verbrauch   numeric;
  v_preis       numeric;
  v_betrag      numeric(12,2);
  v_id          uuid;
  v_ev          bigint;
  v_ma_name     text;
begin
  if v_ma is null then
    raise exception 'Kein Mitarbeiter-Profil für diesen Account' using errcode = '42501';
  end if;

  v_besonderheit := v_schicht is null;
  if v_besonderheit and v_grund is null then
    raise exception 'Besonderheit: ein Grund ist Pflicht, wenn keine Schicht gewählt ist';
  end if;

  if v_schicht is not null and not exists (
    select 1 from public.zuweisungen z
    where z.schicht_id = v_schicht and z.mitarbeiter_id = v_ma
  ) then
    raise exception 'Für diese Schicht nicht eingeplant — Anfrage nicht möglich';
  end if;

  -- Typ du véhicule : payload explicite > fiche du véhicule > auto.
  if nullif(p_payload ->> 'fahrzeug_typ', '') is not null then
    v_typ := (p_payload ->> 'fahrzeug_typ')::public.fahrzeug_typ;
  else
    select typ into v_typ from public.fahrzeuge where id = v_fahrzeug;
    v_typ := coalesce(v_typ, 'auto');
  end if;

  -- Gate d'idempotence (rejeu de l'outbox offline → rien de ré-appliqué).
  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.kraftstoff_anfrage_einreichen', 'kraftstoff_anfragen', null,
      jsonb_build_object('mitarbeiter_id', v_ma, 'schicht_id', v_schicht,
                         'besonderheit', v_besonderheit, 'request_id', p_request_id),
      'rpc:kraftstoff_anfrage_einreichen:' || p_request_id
    );
    if v_ev is null then
      select id into v_id from public.kraftstoff_anfragen where client_request_id = p_request_id;
      return jsonb_build_object('bereits_verarbeitet', true, 'anfrage_id', v_id);
    end if;
  else
    perform public.log_event(
      'rpc.kraftstoff_anfrage_einreichen', 'kraftstoff_anfragen', null,
      jsonb_build_object('mitarbeiter_id', v_ma, 'schicht_id', v_schicht, 'besonderheit', v_besonderheit)
    );
  end if;

  -- Umwege : grund obligatoire (cahier §1), km additionnés au trajet.
  for v_umweg in
    select * from jsonb_array_elements(coalesce(p_payload -> 'umwege', '[]'::jsonb))
  loop
    if nullif(btrim(coalesce(v_umweg ->> 'grund', '')), '') is null then
      raise exception 'Jeder Umweg braucht einen Grund';
    end if;
    v_umweg_km := v_umweg_km + coalesce((v_umweg ->> 'km')::numeric, 0);
  end loop;

  -- Km totaux + Vorschlag — calcul AUTORITAIRE côté serveur. Sans km (envoi
  -- hors-ligne) : pas de Vorschlag, l'Edge Function géocodage le posera.
  if v_km is null and v_km_einfach is not null then
    v_km := v_km_einfach * (case when v_hin_rueck then 2 else 1 end) + v_umweg_km;
  end if;
  if v_km is not null then
    select verbrauch_l_100km into v_verbrauch from public.fahrzeuge where id = v_fahrzeug;
    if v_verbrauch is null then
      select (value #>> '{}')::numeric into v_verbrauch
        from public.app_config where key = 'kraftstoff_verbrauch_' || v_typ::text || '_l100';
    end if;
    v_verbrauch := coalesce(v_verbrauch, case when v_typ = 'bus' then 12 else 8 end);
    select (value #>> '{}')::numeric into v_preis
      from public.app_config where key = 'kraftstoff_preis_eur_l';
    v_preis := coalesce(v_preis, 2);
    v_betrag := round(v_km * v_verbrauch / 100 * v_preis, 2);
  end if;

  insert into public.kraftstoff_anfragen (
    mitarbeiter_id, schicht_id, besonderheit, besonderheit_grund,
    fahrzeug_id, fahrzeug_typ, start_adresse, endpunkte, hin_rueck,
    km_berechnet, betrag_vorschlag, datei_id, client_request_id, created_by
  ) values (
    v_ma, v_schicht, v_besonderheit, v_grund,
    v_fahrzeug, v_typ, p_payload ->> 'start_adresse',
    coalesce(p_payload -> 'endpunkte', '[]'::jsonb), v_hin_rueck,
    v_km, v_betrag, nullif(p_payload ->> 'datei_id', '')::uuid, p_request_id, auth.uid()
  ) returning id into v_id;

  insert into public.kraftstoff_umwege (anfrage_id, adresse, grund, km)
  select v_id, u ->> 'adresse', u ->> 'grund', (u ->> 'km')::numeric
  from jsonb_array_elements(coalesce(p_payload -> 'umwege', '[]'::jsonb)) as u;

  -- Notification au rôle kraftstoff (§5 : anfrage eingereicht → gestionnaire).
  select m.name into v_ma_name from public.mitarbeiter m where m.id = v_ma;
  perform public.benachrichtige_rolle(
    'kraftstoff', 'kraftstoff_anfrage_eingereicht', 'wichtig',
    format('Kraftstoff-Anfrage von %s', coalesce(v_ma_name, 'Mitarbeiter')),
    case when v_besonderheit then format('Besonderheit: %s', v_grund)
         else 'Anfrage zu einer Schicht' end
      || case when v_betrag is not null then format(' — Vorschlag %s €', v_betrag)
              else ' — Berechnung folgt (offline eingereicht)' end,
    'kraftstoff_anfragen', v_id
  );

  return jsonb_build_object(
    'bereits_verarbeitet', false,
    'anfrage_id', v_id,
    'besonderheit', v_besonderheit,
    'km_berechnet', v_km,
    'betrag_vorschlag', v_betrag
  );
end $$;

grant execute on function public.kraftstoff_anfrage_einreichen(jsonb, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 2) anfrage_annehmen — accepte, fixe le montant, crée transaction + Beleg
--    'fehlt' + erinnerung, applique l'Aufrechnung si freigeschaltet.
-- ---------------------------------------------------------------------------
create or replace function public.anfrage_annehmen(
  p_anfrage_id         uuid,
  p_betrag_freigegeben numeric,
  p_notiz              text,
  p_request_id         text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  a record;
  k record;
  v_ev          bigint;
  v_aufrechnung numeric(12,2) := 0;
  v_auszahlung  numeric(12,2);
  v_tx          uuid;
  v_beleg       uuid;
  v_tage        numeric;
  v_profil      uuid;
  v_ma_name     text;
begin
  if not public.authorize('kraftstoff.bearbeiten') then
    raise exception 'Keine Berechtigung (kraftstoff.bearbeiten)' using errcode = '42501';
  end if;
  if nullif(btrim(coalesce(p_notiz, '')), '') is null then
    raise exception 'Bearbeitungs-Notiz ist Pflicht (Dokumentation der Annahme)';
  end if;
  if p_betrag_freigegeben is null or p_betrag_freigegeben < 0 then
    raise exception 'Freigegebener Betrag fehlt oder ist negativ';
  end if;

  select * into a from public.kraftstoff_anfragen where id = p_anfrage_id for update;
  if not found then
    raise exception 'Anfrage % nicht gefunden', p_anfrage_id;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.anfrage_annehmen', 'kraftstoff_anfragen', p_anfrage_id,
      jsonb_build_object('betrag_freigegeben', p_betrag_freigegeben, 'request_id', p_request_id),
      'rpc:anfrage_annehmen:' || p_request_id
    );
    if v_ev is null then
      select id into v_tx from public.kraftstoff_transaktionen where anfrage_id = p_anfrage_id;
      return jsonb_build_object('bereits_verarbeitet', true, 'anfrage_id', p_anfrage_id,
                                'transaktion_id', v_tx, 'status', a.status);
    end if;
  else
    perform public.log_event(
      'rpc.anfrage_annehmen', 'kraftstoff_anfragen', p_anfrage_id,
      jsonb_build_object('betrag_freigegeben', p_betrag_freigegeben)
    );
  end if;

  if a.status <> 'eingereicht' then
    raise exception 'Anfrage bereits bearbeitet (Status %)', a.status;
  end if;

  -- Aufrechnung (cahier §15) : saldo négatif défalqué de la prochaine demande
  -- UNIQUEMENT si le gestionnaire l'a freigeschaltet.
  select * into k from public.ma_konten where mitarbeiter_id = a.mitarbeiter_id for update;
  if found and k.aufrechnung_freigeschaltet and k.saldo < 0 then
    v_aufrechnung := least(p_betrag_freigegeben, -k.saldo);
  end if;
  v_auszahlung := round(p_betrag_freigegeben - v_aufrechnung, 2);

  -- Statut + montant (les DEUX montants restent stockés). L'agrégat
  -- Baustellen/Besonderheiten est mis à jour par trg_20_verbuchung avec le
  -- betrag_freigegeben (le coût du trajet, indépendant de l'Aufrechnung).
  update public.kraftstoff_anfragen
    set status = 'angenommen',
        betrag_freigegeben = round(p_betrag_freigegeben, 2),
        bearbeiter_id = auth.uid(),
        bearbeitung_notiz = p_notiz
    where id = p_anfrage_id;

  insert into public.kraftstoff_transaktionen (anfrage_id, betrag, gesendet_von)
  values (p_anfrage_id, v_auszahlung, auth.uid())
  returning id into v_tx;

  if v_aufrechnung > 0 then
    insert into public.ma_konto_bewegungen (mitarbeiter_id, betrag, grund, ref_tabelle, ref_id, created_by)
    values (a.mitarbeiter_id, v_aufrechnung, 'aufrechnung', 'kraftstoff_transaktionen', v_tx, auth.uid());
  end if;

  -- Le Beleg attendu (un par transaction, cahier §15) + relance SANS blocage.
  insert into public.tankbelege (transaktion_id, betrag_gesendet, status)
  values (v_tx, v_auszahlung, 'fehlt')
  returning id into v_beleg;

  select (value #>> '{}')::numeric into v_tage
    from public.app_config where key = 'tankbeleg_erinnerung_tage';
  select p.id into v_profil
    from public.profiles p
    where p.mitarbeiter_uuid = a.mitarbeiter_id and p.aktiv
    order by p.created_at limit 1;
  insert into public.erinnerungen (typ, ref_tabelle, ref_id, empfaenger_id, naechste_am, stufe, eskalation_rolle)
  values ('tankbeleg', 'tankbelege', v_beleg, v_profil,
          now() + make_interval(days => coalesce(v_tage, 14)::int), 1, 'kraftstoff');

  -- Notifications : MA (montant freigegeben) + montants überwacht (§15 :
  -- GF, Teamleiter, Statistiker — info à chaque Freigabe).
  perform public.benachrichtige_mitarbeiter(
    a.mitarbeiter_id, 'kraftstoff_anfrage_angenommen', 'wichtig',
    format('Kraftstoff freigegeben: %s €', round(p_betrag_freigegeben, 2)),
    format('Gesendet: %s €.', v_auszahlung)
      || case when v_aufrechnung > 0
              then format(' Aufrechnung offener Differenzen: %s €.', v_aufrechnung) else '' end
      || ' Bitte Tankbeleg einreichen.',
    'kraftstoff_anfragen', p_anfrage_id
  );
  perform public.benachrichtige_rolle(
    'geschaeftsfuehrung', 'kraftstoff_freigabe', 'info',
    format('Kraftstoff-Freigabe: %s €', round(p_betrag_freigegeben, 2)),
    format('Vorschlag %s € → freigegeben %s €.', coalesce(a.betrag_vorschlag::text, '—'), round(p_betrag_freigegeben, 2)),
    'kraftstoff_anfragen', p_anfrage_id
  );
  perform public.benachrichtige_rolle(
    'teamleiter', 'kraftstoff_freigabe', 'info',
    format('Kraftstoff-Freigabe: %s €', round(p_betrag_freigegeben, 2)),
    format('Vorschlag %s € → freigegeben %s €.', coalesce(a.betrag_vorschlag::text, '—'), round(p_betrag_freigegeben, 2)),
    'kraftstoff_anfragen', p_anfrage_id
  );
  perform public.benachrichtige_rolle(
    'statistiker', 'kraftstoff_freigabe', 'info',
    format('Kraftstoff-Freigabe: %s €', round(p_betrag_freigegeben, 2)),
    format('Vorschlag %s € → freigegeben %s €.', coalesce(a.betrag_vorschlag::text, '—'), round(p_betrag_freigegeben, 2)),
    'kraftstoff_anfragen', p_anfrage_id
  );

  return jsonb_build_object(
    'bereits_verarbeitet', false,
    'anfrage_id', p_anfrage_id,
    'transaktion_id', v_tx,
    'tankbeleg_id', v_beleg,
    'betrag_freigegeben', round(p_betrag_freigegeben, 2),
    'auszahlung', v_auszahlung,
    'aufrechnung', v_aufrechnung
  );
end $$;

grant execute on function public.anfrage_annehmen(uuid, numeric, text, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 3) anfrage_ablehnen — motif obligatoire, notification MA.
-- ---------------------------------------------------------------------------
create or replace function public.anfrage_ablehnen(
  p_anfrage_id uuid,
  p_grund      text,
  p_request_id text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  a record;
  v_ev bigint;
begin
  if not public.authorize('kraftstoff.bearbeiten') then
    raise exception 'Keine Berechtigung (kraftstoff.bearbeiten)' using errcode = '42501';
  end if;
  if nullif(btrim(coalesce(p_grund, '')), '') is null then
    raise exception 'Ablehnungsgrund ist Pflicht';
  end if;

  select * into a from public.kraftstoff_anfragen where id = p_anfrage_id for update;
  if not found then
    raise exception 'Anfrage % nicht gefunden', p_anfrage_id;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.anfrage_ablehnen', 'kraftstoff_anfragen', p_anfrage_id,
      jsonb_build_object('grund', p_grund, 'request_id', p_request_id),
      'rpc:anfrage_ablehnen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'anfrage_id', p_anfrage_id, 'status', a.status);
    end if;
  else
    perform public.log_event(
      'rpc.anfrage_ablehnen', 'kraftstoff_anfragen', p_anfrage_id,
      jsonb_build_object('grund', p_grund)
    );
  end if;

  if a.status <> 'eingereicht' then
    raise exception 'Anfrage bereits bearbeitet (Status %)', a.status;
  end if;

  update public.kraftstoff_anfragen
    set status = 'abgelehnt',
        ablehnungsgrund = p_grund,
        bearbeiter_id = auth.uid()
    where id = p_anfrage_id;

  perform public.benachrichtige_mitarbeiter(
    a.mitarbeiter_id, 'kraftstoff_anfrage_abgelehnt', 'wichtig',
    'Kraftstoff-Anfrage abgelehnt',
    format('Grund: %s', p_grund),
    'kraftstoff_anfragen', p_anfrage_id
  );

  return jsonb_build_object('bereits_verarbeitet', false, 'anfrage_id', p_anfrage_id, 'status', 'abgelehnt');
end $$;

grant execute on function public.anfrage_ablehnen(uuid, text, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 4) tankbeleg_einreichen — le MA (propriétaire) dépose son Beleg. La saisie
--    du MA fait foi ; l'OCR n'est stocké que comme Vorschlag. Beleg < envoyé
--    → bewegung négative (dette) + notification MA (§15, §5).
-- ---------------------------------------------------------------------------
create or replace function public.tankbeleg_einreichen(
  p_transaktion_id uuid,
  p_datei_id       uuid,
  p_beleg_betrag   numeric,
  p_ocr_betrag     numeric default null,
  p_request_id     text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  b record;
  v_ma   uuid := public.eigene_mitarbeiter_id();
  v_ev   bigint;
  v_diff numeric(12,2);
  v_neg  numeric(12,2);
begin
  if p_beleg_betrag is null or p_beleg_betrag < 0 then
    raise exception 'Beleg-Betrag fehlt oder ist negativ';
  end if;

  select tb.*, a.mitarbeiter_id, a.id as anfrage_id
    into b
    from public.tankbelege tb
    join public.kraftstoff_transaktionen t on t.id = tb.transaktion_id
    join public.kraftstoff_anfragen a on a.id = t.anfrage_id
    where tb.transaktion_id = p_transaktion_id
    for update of tb;
  if not found then
    raise exception 'Kein Tankbeleg zu Transaktion %', p_transaktion_id;
  end if;

  -- Propriétaire (le MA de l'Anfrage) ou gestionnaire ; le serveur (jwt null)
  -- passe (rejeu de migration §6).
  if public.jwt_rolle() is not null
     and b.mitarbeiter_id is distinct from v_ma
     and not public.authorize('kraftstoff.bearbeiten') then
    raise exception 'Tankbeleg gehört nicht zum eigenen Konto' using errcode = '42501';
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.tankbeleg_einreichen', 'tankbelege', b.id,
      jsonb_build_object('beleg_betrag', p_beleg_betrag, 'ocr_betrag', p_ocr_betrag, 'request_id', p_request_id),
      'rpc:tankbeleg_einreichen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'tankbeleg_id', b.id, 'status', b.status);
    end if;
  else
    perform public.log_event(
      'rpc.tankbeleg_einreichen', 'tankbelege', b.id,
      jsonb_build_object('beleg_betrag', p_beleg_betrag, 'ocr_betrag', p_ocr_betrag)
    );
  end if;

  if b.status <> 'fehlt' then
    raise exception 'Tankbeleg bereits eingereicht (Status %)', b.status;
  end if;

  v_diff := round(p_beleg_betrag - b.betrag_gesendet, 2);
  v_neg  := least(v_diff, 0);

  update public.tankbelege
    set datei_id = p_datei_id,
        beleg_betrag = round(p_beleg_betrag, 2),   -- la saisie du MA — l'OCR ne s'applique JAMAIS seul
        ocr_betrag = p_ocr_betrag,
        ocr_status = case when p_ocr_betrag is not null then 'vorschlag'::public.ocr_status end,
        status = 'eingereicht',
        verbucht_differenz = v_neg
    where id = b.id;

  -- Beleg < envoyé : la différence est portée au compte du MA (dette).
  if v_neg < 0 then
    insert into public.ma_konto_bewegungen (mitarbeiter_id, betrag, grund, ref_tabelle, ref_id, created_by)
    values (b.mitarbeiter_id, v_neg, 'tankbeleg_differenz', 'tankbelege', b.id, auth.uid());
    perform public.benachrichtige_mitarbeiter(
      b.mitarbeiter_id, 'tankbeleg_differenz', 'wichtig',
      format('Tankbeleg-Differenz: %s €', v_neg),
      format('Beleg %s € < gesendet %s € — die Differenz wird Ihrem Konto belastet.',
             round(p_beleg_betrag, 2), b.betrag_gesendet),
      'tankbelege', b.id
    );
  end if;

  update public.kraftstoff_anfragen set status = 'beleg_erhalten' where id = b.anfrage_id;

  -- Relance terminée (le Beleg est là) ; la Prüfung reste à faire.
  update public.erinnerungen set aktiv = false
    where typ = 'tankbeleg' and ref_tabelle = 'tankbelege' and ref_id = b.id and aktiv;

  perform public.benachrichtige_rolle(
    'kraftstoff', 'tankbeleg_eingereicht', 'info',
    'Tankbeleg eingereicht — bitte prüfen',
    format('Beleg %s € (gesendet %s €)%s.', round(p_beleg_betrag, 2), b.betrag_gesendet,
           case when p_ocr_betrag is not null then format(' — OCR-Vorschlag %s €', p_ocr_betrag) else '' end),
    'tankbelege', b.id
  );

  return jsonb_build_object(
    'bereits_verarbeitet', false,
    'tankbeleg_id', b.id,
    'differenz', v_diff,
    'saldo_belastung', v_neg
  );
end $$;

grant execute on function public.tankbeleg_einreichen(uuid, uuid, numeric, numeric, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 5) tankbeleg_pruefen — le gestionnaire valide ou corrige. L'OCR n'est
--    repris QUE si p_ocr_uebernommen (jamais automatiquement) ; sans
--    correction explicite, la saisie du MA reste. Tout écart avec la
--    différence déjà portée au saldo est rebooké (bewegung 'korrektur').
-- ---------------------------------------------------------------------------
create or replace function public.tankbeleg_pruefen(
  p_tankbeleg_id    uuid,
  p_betrag_final    numeric default null,
  p_ocr_uebernommen boolean default false,
  p_request_id      text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  b record;
  v_ev    bigint;
  v_final numeric(12,2);
  v_neu   numeric(12,2);
begin
  if not public.authorize('kraftstoff.bearbeiten') then
    raise exception 'Keine Berechtigung (kraftstoff.bearbeiten)' using errcode = '42501';
  end if;

  select tb.*, a.mitarbeiter_id, a.id as anfrage_id
    into b
    from public.tankbelege tb
    join public.kraftstoff_transaktionen t on t.id = tb.transaktion_id
    join public.kraftstoff_anfragen a on a.id = t.anfrage_id
    where tb.id = p_tankbeleg_id
    for update of tb;
  if not found then
    raise exception 'Tankbeleg % nicht gefunden', p_tankbeleg_id;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.tankbeleg_pruefen', 'tankbelege', p_tankbeleg_id,
      jsonb_build_object('betrag_final', p_betrag_final, 'ocr_uebernommen', p_ocr_uebernommen,
                         'request_id', p_request_id),
      'rpc:tankbeleg_pruefen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'tankbeleg_id', p_tankbeleg_id, 'status', b.status);
    end if;
  else
    perform public.log_event(
      'rpc.tankbeleg_pruefen', 'tankbelege', p_tankbeleg_id,
      jsonb_build_object('betrag_final', p_betrag_final, 'ocr_uebernommen', p_ocr_uebernommen)
    );
  end if;

  if b.status <> 'eingereicht' then
    raise exception 'Tankbeleg nicht prüfbar (Status %)', b.status;
  end if;
  if p_ocr_uebernommen and b.ocr_betrag is null then
    raise exception 'Kein OCR-Betrag vorhanden — Übernahme nicht möglich';
  end if;

  -- Montant final : décision EXPLICITE du gestionnaire — OCR repris (flag),
  -- correction manuelle, sinon la saisie du MA reste telle quelle.
  v_final := case
    when p_ocr_uebernommen then b.ocr_betrag
    when p_betrag_final is not null then round(p_betrag_final, 2)
    else b.beleg_betrag
  end;

  -- Rebooking de la différence (bon sens : beleg − gesendet, négatif = dette).
  v_neu := least(round(v_final - b.betrag_gesendet, 2), 0);
  if v_neu is distinct from b.verbucht_differenz then
    insert into public.ma_konto_bewegungen (mitarbeiter_id, betrag, grund, ref_tabelle, ref_id, created_by)
    values (b.mitarbeiter_id, v_neu - b.verbucht_differenz, 'korrektur', 'tankbelege', b.id, auth.uid());
    perform public.benachrichtige_mitarbeiter(
      b.mitarbeiter_id, 'tankbeleg_korrektur', 'info',
      'Tankbeleg korrigiert',
      format('Geprüfter Betrag: %s € — Konto um %s € angepasst.', v_final, v_neu - b.verbucht_differenz),
      'tankbelege', b.id
    );
  end if;

  update public.tankbelege
    set beleg_betrag = v_final,
        ocr_status = case
          when b.ocr_betrag is null then b.ocr_status
          when p_ocr_uebernommen then 'uebernommen'::public.ocr_status
          else 'korrigiert'::public.ocr_status
        end,
        status = 'geprueft',
        geprueft_von = auth.uid(),
        geprueft_am = now(),
        verbucht_differenz = v_neu
    where id = p_tankbeleg_id;

  update public.kraftstoff_anfragen set status = 'abgeschlossen' where id = b.anfrage_id;

  return jsonb_build_object(
    'bereits_verarbeitet', false,
    'tankbeleg_id', p_tankbeleg_id,
    'betrag_final', v_final,
    'differenz', round(v_final - b.betrag_gesendet, 2)
  );
end $$;

grant execute on function public.tankbeleg_pruefen(uuid, numeric, boolean, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 6) aufrechnung_freischalten — le gestionnaire (dé)bloque la défalcation du
--    saldo négatif sur les prochaines demandes (cahier §15).
-- ---------------------------------------------------------------------------
create or replace function public.aufrechnung_freischalten(
  p_mitarbeiter_id uuid,
  p_an             boolean,
  p_request_id     text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_ev    bigint;
  v_saldo numeric(12,2);
begin
  if not public.authorize('kraftstoff.bearbeiten') then
    raise exception 'Keine Berechtigung (kraftstoff.bearbeiten)' using errcode = '42501';
  end if;
  if not exists (select 1 from public.mitarbeiter where id = p_mitarbeiter_id) then
    raise exception 'Mitarbeiter % nicht gefunden', p_mitarbeiter_id;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.aufrechnung_freischalten', 'ma_konten', null,
      jsonb_build_object('mitarbeiter_id', p_mitarbeiter_id, 'an', p_an, 'request_id', p_request_id),
      'rpc:aufrechnung_freischalten:' || p_request_id
    );
    if v_ev is null then
      select saldo into v_saldo from public.ma_konten where mitarbeiter_id = p_mitarbeiter_id;
      return jsonb_build_object('bereits_verarbeitet', true, 'mitarbeiter_id', p_mitarbeiter_id,
                                'saldo', coalesce(v_saldo, 0));
    end if;
  else
    perform public.log_event(
      'rpc.aufrechnung_freischalten', 'ma_konten', null,
      jsonb_build_object('mitarbeiter_id', p_mitarbeiter_id, 'an', p_an)
    );
  end if;

  insert into public.ma_konten (mitarbeiter_id, aufrechnung_freigeschaltet)
  values (p_mitarbeiter_id, p_an)
  on conflict (mitarbeiter_id) do update
    set aufrechnung_freigeschaltet = excluded.aufrechnung_freigeschaltet,
        updated_at = now();

  select saldo into v_saldo from public.ma_konten where mitarbeiter_id = p_mitarbeiter_id;
  return jsonb_build_object(
    'bereits_verarbeitet', false,
    'mitarbeiter_id', p_mitarbeiter_id,
    'aufrechnung_freigeschaltet', p_an,
    'saldo', v_saldo
  );
end $$;

grant execute on function public.aufrechnung_freischalten(uuid, boolean, text) to authenticated, service_role;
