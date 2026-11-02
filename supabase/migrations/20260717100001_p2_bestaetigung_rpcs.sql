-- =============================================================================
-- 20260717100001_p2_bestaetigung_rpcs.sql — P2 : RPC idempotents de Bestätigung
-- =============================================================================
-- PLAN-V2.md §1.1 (toute écriture métier passe par une RPC security definer,
-- client_request_id idempotent, event_log dans la même transaction) et §2.2 :
--   - schicht_bestaetigen / schicht_ablehnen / schicht_pendeln (réponse du MA)
--   - woche_bestaetigen(jahr, kw) — « Ganze Woche bestätigen » : confirme
--     atomiquement toutes les Zuweisungen offen/pendeln de la semaine ISO,
--     chacune à SA version courante, retourne le détail par Schicht
--   - whatsapp_rueckmeldung_erfassen / _validieren (§19 du cahier) — la
--     validation applique le statut à la Zuweisung, l'horodatage le plus
--     récent fait foi (une réponse app plus récente gagne)
--
-- Idempotence : la clé 'rpc:<nom>:<client_request_id>' passe par log_event
-- (table event_idempotenz, même transaction) — un rejeu retourne
-- bereits_verarbeitet=true sans réappliquer quoi que ce soit.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) zuweisungen.ablehnungsgrund — motif optionnel du refus (§2.2 : « le refus
--    reste unitaire, avec motif optionnel »).
-- ---------------------------------------------------------------------------
alter table public.zuweisungen add column if not exists ablehnungsgrund text;

-- Le motif appartient à la famille « status » (le MA le pose en refusant sa
-- propre Zuweisung) : ré-émission du contrôle colonne-par-colonne P1 avec
-- cette seule ligne en plus.
create or replace function public.pruefe_spalten_rechte()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_rolle text := public.jwt_rolle();
begin
  if coalesce(current_setting('josan.intern', true), '') = 'on' then
    return new;
  end if;
  if v_rolle is null then
    return new;
  end if;

  -- Colonnes TECHNIQUES : réservées aux triggers et au serveur (service_role /
  -- scripts de migration, jwt_rolle() null). AUCUN rôle applicatif ne les
  -- modifie directement — sinon un client pourrait forger la version d'un
  -- Schicht (règle verte) ou corrompre la mémoire d'agrégat verbucht_*.
  if tg_table_name = 'schichten' then
    if new.version       is distinct from old.version
       or new.source_key is distinct from old.source_key
       or new.created_by is distinct from old.created_by
       or new.created_at is distinct from old.created_at then
      raise exception 'Technische Spalten von »schichten« sind für Clients gesperrt'
        using errcode = '42501';
    end if;
  elsif tg_table_name = 'zuweisungen' then
    if new.aktuelle_schicht_version is distinct from old.aktuelle_schicht_version
       or new.verbucht_tag is distinct from old.verbucht_tag
       or new.verbucht_min is distinct from old.verbucht_min
       or new.created_by   is distinct from old.created_by
       or new.created_at   is distinct from old.created_at then
      raise exception 'Technische Spalten von »zuweisungen« sind für Clients gesperrt'
        using errcode = '42501';
    end if;
  elsif tg_table_name = 'material_bewegungen' then
    if new.created_by    is distinct from old.created_by
       or new.created_at is distinct from old.created_at then
      raise exception 'Technische Spalten von »material_bewegungen« sind für Clients gesperrt'
        using errcode = '42501';
    end if;
  end if;

  if tg_table_name = 'schichten' then
    perform public.spalte_pruefen(v_rolle, 'datum',     new.datum        is distinct from old.datum);
    perform public.spalte_pruefen(v_rolle, 'uhrzeit',   new.von          is distinct from old.von);
    perform public.spalte_pruefen(v_rolle, 'uhrzeit',   new.bis          is distinct from old.bis);
    perform public.spalte_pruefen(v_rolle, 'baustelle', new.baustelle_id is distinct from old.baustelle_id);
    perform public.spalte_pruefen(v_rolle, 'typ',       new.typ          is distinct from old.typ);
    perform public.spalte_pruefen(v_rolle, 'status',    new.status       is distinct from old.status);
    perform public.spalte_pruefen(v_rolle, 'kritisch',  new.kritisch     is distinct from old.kritisch);
    perform public.spalte_pruefen(v_rolle, 'notiz',     new.notiz        is distinct from old.notiz);

  elsif tg_table_name = 'zuweisungen' then
    perform public.spalte_pruefen(v_rolle, 'mitarbeiter', new.schicht_id     is distinct from old.schicht_id);
    perform public.spalte_pruefen(v_rolle, 'mitarbeiter', new.mitarbeiter_id is distinct from old.mitarbeiter_id);
    perform public.spalte_pruefen(v_rolle, 'funktion',    new.funktion       is distinct from old.funktion);
    perform public.spalte_pruefen(v_rolle, 'status',      new.status                 is distinct from old.status);
    perform public.spalte_pruefen(v_rolle, 'status',      new.bestaetigte_version    is distinct from old.bestaetigte_version);
    perform public.spalte_pruefen(v_rolle, 'status',      new.antwort_am             is distinct from old.antwort_am);
    perform public.spalte_pruefen(v_rolle, 'status',      new.ablehnungsgrund        is distinct from old.ablehnungsgrund);
    -- Métadonnées de Bestätigung : réservées aux profils Dispo — le MA (famille
    -- « status » seulement) ne repousse pas sa deadline et ne se « valide »
    -- pas lui-même un retour WhatsApp.
    perform public.spalte_pruefen(v_rolle, 'bestaetigung_meta', new.deadline_am            is distinct from old.deadline_am);
    perform public.spalte_pruefen(v_rolle, 'bestaetigung_meta', new.quelle                 is distinct from old.quelle);
    perform public.spalte_pruefen(v_rolle, 'bestaetigung_meta', new.whatsapp_validiert_von is distinct from old.whatsapp_validiert_von);
    perform public.spalte_pruefen(v_rolle, 'mit_auto',    new.mit_auto    is distinct from old.mit_auto);
    perform public.spalte_pruefen(v_rolle, 'fahrzeug_id', new.fahrzeug_id is distinct from old.fahrzeug_id);

  elsif tg_table_name = 'material_bewegungen' then
    perform public.spalte_pruefen(v_rolle, 'material', new.material_id  is distinct from old.material_id);
    perform public.spalte_pruefen(v_rolle, 'material', new.menge        is distinct from old.menge);
    perform public.spalte_pruefen(v_rolle, 'material', new.richtung     is distinct from old.richtung);
    perform public.spalte_pruefen(v_rolle, 'material', new.schicht_id   is distinct from old.schicht_id);
    perform public.spalte_pruefen(v_rolle, 'material', new.baustelle_id is distinct from old.baustelle_id);
    perform public.spalte_pruefen(v_rolle, 'material', new.notiz        is distinct from old.notiz);
    perform public.spalte_pruefen(v_rolle, 'material_status',   new.status   is distinct from old.status);
    perform public.spalte_pruefen(v_rolle, 'material_standort', new.standort is distinct from old.standort);
  end if;

  return new;
end $$;

-- ---------------------------------------------------------------------------
-- 2) Helper interne : applique une réponse (statut) à une Zuweisung sous
--    josan.intern (les champs quelle/whatsapp_validiert_von relèvent de la
--    famille bestaetigung_meta, interdite au MA en écriture directe — c'est
--    précisément le rôle de la RPC de les poser correctement).
--    bestaetigt → bestaetigte_version = version COURANTE du Schicht.
-- ---------------------------------------------------------------------------
create or replace function public.zuweisung_antwort_anwenden(
  p_zuweisung     uuid,
  p_status        public.zuweisung_status,
  p_grund         text,
  p_quelle        public.bestaetigung_quelle,
  p_antwort_am    timestamptz,
  p_validiert_von uuid
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  z record;
begin
  select z2.id, z2.schicht_id, s.version as schicht_version
    into z
    from public.zuweisungen z2
    join public.schichten s on s.id = z2.schicht_id
    where z2.id = p_zuweisung
    for update of z2;
  if not found then
    raise exception 'Zuweisung % nicht gefunden', p_zuweisung;
  end if;

  perform set_config('josan.intern', 'on', true);
  update public.zuweisungen set
    status                 = p_status,
    bestaetigte_version    = case when p_status = 'bestaetigt' then z.schicht_version else bestaetigte_version end,
    antwort_am             = p_antwort_am,
    ablehnungsgrund        = case when p_status = 'abgelehnt' then p_grund else null end,
    quelle                 = p_quelle,
    whatsapp_validiert_von = p_validiert_von
  where id = p_zuweisung;
  perform set_config('josan.intern', '', true);

  return jsonb_build_object(
    'zuweisung_id', p_zuweisung,
    'schicht_id', z.schicht_id,
    'status', p_status,
    'bestaetigte_version', case when p_status = 'bestaetigt' then z.schicht_version else null end
  );
end $$;

revoke execute on function public.zuweisung_antwort_anwenden(uuid, public.zuweisung_status, text, public.bestaetigung_quelle, timestamptz, uuid) from public;
grant execute on function public.zuweisung_antwort_anwenden(uuid, public.zuweisung_status, text, public.bestaetigung_quelle, timestamptz, uuid) to service_role;

-- ---------------------------------------------------------------------------
-- 3) Cœur commun des trois RPC unitaires du Mitarbeiter (bestaetigen /
--    ablehnen / pendeln) : contrôle de propriété, gate d'idempotence,
--    application, retour jsonb.
-- ---------------------------------------------------------------------------
create or replace function public.rpc_schicht_antwort(
  p_zuweisung  uuid,
  p_status     public.zuweisung_status,
  p_grund      text,
  p_request_id text,
  p_rpc_name   text
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_ma uuid := public.eigene_mitarbeiter_id();
  z record;
  v_ev bigint;
begin
  if v_ma is null then
    raise exception 'Kein Mitarbeiter-Profil für diesen Account' using errcode = '42501';
  end if;

  select z2.id, z2.status, z2.bestaetigte_version, z2.mitarbeiter_id, s.status as schicht_status
    into z
    from public.zuweisungen z2
    join public.schichten s on s.id = z2.schicht_id
    where z2.id = p_zuweisung
    for update of z2;
  if not found or z.mitarbeiter_id is distinct from v_ma then
    raise exception 'Zuweisung nicht gefunden oder gehört nicht zum eigenen Konto' using errcode = '42501';
  end if;
  if p_status = 'bestaetigt' and not public.schicht_zaehlt(z.schicht_status) then
    raise exception 'Schicht ist storniert/ausgefallen — Bestätigung nicht möglich';
  end if;

  -- Gate d'idempotence (event_log/event_idempotenz, même transaction).
  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.' || p_rpc_name, 'zuweisungen', p_zuweisung,
      jsonb_build_object('status', p_status, 'grund', p_grund, 'request_id', p_request_id),
      'rpc:' || p_rpc_name || ':' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object(
        'bereits_verarbeitet', true,
        'zuweisung_id', p_zuweisung,
        'status', z.status,
        'bestaetigte_version', z.bestaetigte_version
      );
    end if;
  else
    perform public.log_event(
      'rpc.' || p_rpc_name, 'zuweisungen', p_zuweisung,
      jsonb_build_object('status', p_status, 'grund', p_grund)
    );
  end if;

  return public.zuweisung_antwort_anwenden(p_zuweisung, p_status, p_grund, 'app', now(), null)
         || jsonb_build_object('bereits_verarbeitet', false);
end $$;

revoke execute on function public.rpc_schicht_antwort(uuid, public.zuweisung_status, text, text, text) from public;
grant execute on function public.rpc_schicht_antwort(uuid, public.zuweisung_status, text, text, text) to service_role;

-- Les trois RPC publiques du Mitarbeiter.
create or replace function public.schicht_bestaetigen(p_zuweisung_id uuid, p_request_id text default null)
returns jsonb
language sql
security definer set search_path = public, pg_temp
as $$
  select public.rpc_schicht_antwort(p_zuweisung_id, 'bestaetigt', null, p_request_id, 'schicht_bestaetigen')
$$;

create or replace function public.schicht_ablehnen(p_zuweisung_id uuid, p_grund text default null, p_request_id text default null)
returns jsonb
language sql
security definer set search_path = public, pg_temp
as $$
  select public.rpc_schicht_antwort(p_zuweisung_id, 'abgelehnt', p_grund, p_request_id, 'schicht_ablehnen')
$$;

create or replace function public.schicht_pendeln(p_zuweisung_id uuid, p_request_id text default null)
returns jsonb
language sql
security definer set search_path = public, pg_temp
as $$
  select public.rpc_schicht_antwort(p_zuweisung_id, 'pendeln', null, p_request_id, 'schicht_pendeln')
$$;

grant execute on function public.schicht_bestaetigen(uuid, text) to authenticated, service_role;
grant execute on function public.schicht_ablehnen(uuid, text, text) to authenticated, service_role;
grant execute on function public.schicht_pendeln(uuid, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 4) woche_bestaetigen(jahr, kw) — « Ganze Woche bestätigen » (§2.2, §4.3).
--    Confirme ATOMIQUEMENT toutes les Zuweisungen offen/pendeln du MA courant
--    pour la semaine ISO (jahr = isoyear, kw = semaine ISO), chacune à la
--    version courante de SON Schicht ; les abgelehnt ne sont pas touchées ;
--    les Schichten storniert/Ausfall sont ignorés. Retourne le détail.
-- ---------------------------------------------------------------------------
create or replace function public.woche_bestaetigen(p_jahr int, p_kw int, p_request_id text default null)
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_ma uuid := public.eigene_mitarbeiter_id();
  r record;
  v_detail jsonb := '[]'::jsonb;
  v_n int := 0;
  v_ev bigint;
begin
  if v_ma is null then
    raise exception 'Kein Mitarbeiter-Profil für diesen Account' using errcode = '42501';
  end if;
  if p_kw < 1 or p_kw > 53 then
    raise exception 'Ungültige Kalenderwoche: %', p_kw;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.woche_bestaetigen', null, null,
      jsonb_build_object('jahr', p_jahr, 'kw', p_kw, 'mitarbeiter_id', v_ma, 'request_id', p_request_id),
      'rpc:woche_bestaetigen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'jahr', p_jahr, 'kw', p_kw,
                                'bestaetigt_anzahl', 0, 'schichten', '[]'::jsonb);
    end if;
  else
    perform public.log_event(
      'rpc.woche_bestaetigen', null, null,
      jsonb_build_object('jahr', p_jahr, 'kw', p_kw, 'mitarbeiter_id', v_ma)
    );
  end if;

  for r in
    select z.id as zuweisung_id, z.status as vorher, s.id as schicht_id,
           s.datum, s.version, b.name as baustelle
    from public.zuweisungen z
    join public.schichten s on s.id = z.schicht_id
    join public.baustellen b on b.id = s.baustelle_id
    where z.mitarbeiter_id = v_ma
      and z.status in ('offen', 'pendeln')
      and public.schicht_zaehlt(s.status)
      and extract(isoyear from s.datum)::int = p_jahr
      and extract(week from s.datum)::int = p_kw
    order by s.datum, s.von
    for update of z
  loop
    perform public.zuweisung_antwort_anwenden(r.zuweisung_id, 'bestaetigt', null, 'app', now(), null);
    v_detail := v_detail || jsonb_build_object(
      'zuweisung_id', r.zuweisung_id,
      'schicht_id', r.schicht_id,
      'datum', to_char(r.datum, 'YYYY-MM-DD'),
      'baustelle', r.baustelle,
      'bestaetigte_version', r.version,
      'vorher', r.vorher
    );
    v_n := v_n + 1;
  end loop;

  return jsonb_build_object(
    'bereits_verarbeitet', false,
    'jahr', p_jahr, 'kw', p_kw,
    'bestaetigt_anzahl', v_n,
    'schichten', v_detail
  );
end $$;

grant execute on function public.woche_bestaetigen(int, int, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 5) whatsapp_rueckmeldung_erfassen — un profil Dispo (whatsapp.erfassen)
--    consigne la réponse reçue sur WhatsApp. RIEN n'est appliqué à la
--    Zuweisung avant validation (§19 : l'Einsatzleiter prüft et valide).
-- ---------------------------------------------------------------------------
create or replace function public.whatsapp_rueckmeldung_erfassen(
  p_zuweisung_id uuid,
  p_antwort      public.whatsapp_antwort,
  p_zeitpunkt    timestamptz default now(),
  p_notiz        text default null,
  p_request_id   text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_id uuid;
  v_ev bigint;
begin
  if not public.authorize('whatsapp.erfassen') then
    raise exception 'Keine Berechtigung (whatsapp.erfassen)' using errcode = '42501';
  end if;
  if not exists (select 1 from public.zuweisungen where id = p_zuweisung_id) then
    raise exception 'Zuweisung % nicht gefunden', p_zuweisung_id;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.whatsapp_erfassen', 'zuweisungen', p_zuweisung_id,
      jsonb_build_object('antwort', p_antwort, 'zeitpunkt', p_zeitpunkt, 'request_id', p_request_id),
      'rpc:whatsapp_erfassen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true);
    end if;
  else
    perform public.log_event(
      'rpc.whatsapp_erfassen', 'zuweisungen', p_zuweisung_id,
      jsonb_build_object('antwort', p_antwort, 'zeitpunkt', p_zeitpunkt)
    );
  end if;

  insert into public.whatsapp_rueckmeldungen (zuweisung_id, antwort, zeitpunkt, notiz, erfasst_von)
  values (p_zuweisung_id, p_antwort, coalesce(p_zeitpunkt, now()), p_notiz, auth.uid())
  returning id into v_id;

  return jsonb_build_object('bereits_verarbeitet', false, 'id', v_id);
end $$;

grant execute on function public.whatsapp_rueckmeldung_erfassen(uuid, public.whatsapp_antwort, timestamptz, text, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 6) whatsapp_rueckmeldung_validieren — l'Einsatzleiter (whatsapp.validieren)
--    valide ou écarte le retour. Validation acceptée → le statut est appliqué
--    à la Zuweisung SAUF si le MA a répondu dans l'app PLUS RÉCEMMENT que le
--    message WhatsApp (l'horodatage le plus récent fait foi) — dans ce cas
--    la Rückmeldung est marquée validée mais non appliquée.
-- ---------------------------------------------------------------------------
create or replace function public.whatsapp_rueckmeldung_validieren(
  p_id         uuid,
  p_akzeptiert boolean,
  p_request_id text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  r record;
  z record;
  v_ev bigint;
  v_angewendet boolean := false;
  v_grund text := null;
begin
  if not public.authorize('whatsapp.validieren') then
    raise exception 'Keine Berechtigung (whatsapp.validieren)' using errcode = '42501';
  end if;

  select * into r from public.whatsapp_rueckmeldungen where id = p_id for update;
  if not found then
    raise exception 'Rückmeldung % nicht gefunden', p_id;
  end if;
  if r.validiert_am is not null then
    -- Déjà traitée : idempotence par l'état, quel que soit le request_id.
    return jsonb_build_object('bereits_verarbeitet', true, 'id', p_id, 'angewendet', r.angewendet);
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.whatsapp_validieren', 'whatsapp_rueckmeldungen', p_id,
      jsonb_build_object('akzeptiert', p_akzeptiert, 'request_id', p_request_id),
      'rpc:whatsapp_validieren:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'id', p_id, 'angewendet', r.angewendet);
    end if;
  else
    perform public.log_event(
      'rpc.whatsapp_validieren', 'whatsapp_rueckmeldungen', p_id,
      jsonb_build_object('akzeptiert', p_akzeptiert)
    );
  end if;

  select z2.id, z2.antwort_am into z
    from public.zuweisungen z2 where z2.id = r.zuweisung_id for update;

  if p_akzeptiert then
    if z.antwort_am is not null and z.antwort_am >= r.zeitpunkt then
      v_grund := 'app_antwort_neuer';  -- la réponse app est plus récente : elle fait foi
    else
      perform public.zuweisung_antwort_anwenden(
        r.zuweisung_id,
        (r.antwort::text)::public.zuweisung_status,
        r.notiz,
        'whatsapp',
        r.zeitpunkt,
        auth.uid()
      );
      v_angewendet := true;
    end if;
  else
    v_grund := 'vom_pruefer_verworfen';
  end if;

  update public.whatsapp_rueckmeldungen
    set validiert_von = auth.uid(), validiert_am = now(), angewendet = v_angewendet
    where id = p_id;

  perform public.log_event(
    'whatsapp_rueckmeldung.validiert', 'whatsapp_rueckmeldungen', p_id,
    jsonb_build_object('angewendet', v_angewendet, 'grund', v_grund, 'zuweisung_id', r.zuweisung_id)
  );

  return jsonb_build_object('bereits_verarbeitet', false, 'id', p_id, 'angewendet', v_angewendet, 'grund', v_grund);
end $$;

grant execute on function public.whatsapp_rueckmeldung_validieren(uuid, boolean, text) to authenticated, service_role;
