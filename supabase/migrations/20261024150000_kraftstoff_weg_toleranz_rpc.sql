-- ============================================================
--  KRAFTSTOFF — LA WEG-TOLERANZ ENTRE DANS LE MIROIR SERVEUR DU VORSCHLAG.
--
--  ORDRE DE WILFRID (24.10.2026, Wortlaut) : « Pour le carburant, tu n'as pas
--  mis la tolérance. La tolérance : quand on calcule le Verbrauch par rapport
--  au kilomètre et au prix de l'essence, on peut par exemple ajouter 5% sur
--  le trajet. Et ce n'est pas encore paramétrable alors que je t'ai demandé
--  de le faire. » — et son mot de suite, relayé le même jour : « prépare la
--  migration de la RPC hors-ligne. »
--
--  CE FICHIER EST ÉCRIT, JAMAIS APPLIQUÉ PAR SON AUTEUR : aucune pose vers
--  staging ou production dans ce lot — c'est la coordination qui le joue.
--
--  LE DÉFAUT CORRIGÉ : le client calcule le Vorschlag par
--  km × (1 + Weg-Toleranz/100) × Verbrauch/100 × Preis
--  (src/modules/kraftstoff/logic.js#betragVorschlag, règle
--  verbrauchRegeln.wegToleranzProzent, défaut 5 %) ; le serveur, lui,
--  recalculait encore round(v_km * v_verbrauch / 100 * v_preis, 2) — SANS
--  tolérance. Une Anfrage partie HORS-LIGNE (km recalculés côté serveur)
--  recevait donc un Vorschlag d'hier, plus bas que celui du même trajet
--  envoyé en ligne : deux versions de la même chose.
--
--  SA SOURCE, NOMMÉE : la DERNIÈRE (et seule) définition de
--  kraftstoff_anfrage_einreichen est dans 20260717200002_p3_kraftstoff_rpcs.sql
--  (l.35-168). Le corps ci-dessous en est DÉRIVÉ, pas réinventé : seuls
--  changent la déclaration v_weg_toleranz, sa lecture, et la ligne du montant.
--
--  LA RÈGLE SE LIT DANS LE MÊME MAGASIN QUE LE CLIENT : app_state,
--  key = 'state:fuelreq' (src/modules/kraftstoff/repository.js:64,
--  FUELREQ_KEY), champ verbrauchRegeln.wegToleranzProzent — app_state.value
--  est du TEXTE (baseline l.97-101), d'où le ::jsonb. MÊME DÉFAUT que le
--  lecteur client (wegToleranzWert, src/modules/kraftstoff/wegToleranz.js) :
--  règle absente / null / invalide → 5 ; 0 RÉGLÉ = 0 VOULU (la formule
--  d'hier), jamais un retour silencieux au défaut (leçon S151-7).
--
--  AUCUN DROIT N'EST TOUCHÉ : pas un grant nouveau, pas une policy, pas un
--  rôle. La fonction garde sa signature, son `security definer`, son
--  `search_path` ; le grant final redit mot pour mot celui de la source
--  (create or replace préserve les ACL, la ligne n'est là que parce que la
--  source la porte). REJOUABLE : create or replace, aucune donnée modifiée.
-- ============================================================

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
  v_weg_toleranz numeric;       -- Weg-Toleranz (ordre du 24.10) : % sur le trajet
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
    -- Weg-Toleranz (ordre du 24.10) : la MÊME règle que le client, lue dans le
    -- MÊME magasin (app_state 'state:fuelreq' → verbrauchRegeln). value est du
    -- TEXTE : un JSON malformé ne fait pas échouer l'Anfrage, il rend le défaut.
    begin
      select (value::jsonb #>> '{verbrauchRegeln,wegToleranzProzent}')::numeric
        into v_weg_toleranz
        from public.app_state where key = 'state:fuelreq';
    exception when others then
      v_weg_toleranz := null;
    end;
    -- Le miroir exact de wegToleranzWert : absente/null/négative → 5 (le
    -- défaut de la maison) ; 0 réglé = 0 voulu, la formule d'hier.
    if v_weg_toleranz is null or v_weg_toleranz < 0 then
      v_weg_toleranz := 5;
    end if;
    v_betrag := round(v_km * (1 + v_weg_toleranz / 100) * v_verbrauch / 100 * v_preis, 2);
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
