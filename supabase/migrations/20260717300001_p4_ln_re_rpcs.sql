-- =============================================================================
-- 20260717300001_p4_ln_re_rpcs.sql — P4 : RPC idempotents LN / Rechnungen
-- =============================================================================
-- PLAN-V2.md §1.1 (écriture métier = RPC security definer, idempotence par
-- client_request_id via log_event/event_idempotenz, event_log dans la même
-- transaction), §2.4, §5 et cahier §12/§13/§14 :
--   - ln_anfordern(schicht_id) — crée la ligne LN 'angefordert' du Schicht +
--     notifie le Sakra + pose la relance ln_korrektur (J+1). Appelée par le
--     trigger de planification Sakra (fichier 300002). Idempotente (1 LN/Schicht).
--   - ln_einreichen(ln_id, datei_id) — le Sakra dépose son LN → 'eingereicht',
--     notifie le LN-Manager, coupe la relance.
--   - ln_pruefen(ln_id, akzeptiert, grund_id, note) — le LN-Manager valide ou
--     rejette : akzeptiert → 'akzeptiert' + coche schichten.ln_status='X' ;
--     refus → 'abgelehnt', anzahl_ablehnungen++, ln_ablehnung créée, notif
--     Sakra « korrigieren & neu hochladen », et à ≥ seuil app_config →
--     escalade (notification au rôle d'escalade, §5 routage strict).
--   - ln_neu_zuordnen(ln_id, baustelle_id) — re-zuordnen un LN mal affecté.
--   - rechnung_zuordnen / rechnung_zuordnung_bestaetigen — file manuelle +
--     confirmation OBLIGATOIRE d'un Vorschlag (devient définitif).
--   - rechnung_vorschlag_generieren — rapprochement 1:1 nummer/kunde (base de
--     la logique matchRechnung du legacy), en attente de confirmation.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 0) Helpers internes.
-- ---------------------------------------------------------------------------

-- Le profil actif du Sakra (pour empfänger notification/erinnerung) — 1er compte.
create or replace function public.ln_sakra_profil(p_mitarbeiter uuid)
returns uuid
language sql stable
security definer set search_path = public, pg_temp
as $$
  select p.id from public.profiles p
  where p.mitarbeiter_uuid = p_mitarbeiter and p.aktiv
  order by p.created_at limit 1
$$;

-- Rôle d'escalade LN (défaut teamleiter — cf. décision actée). Le rôle
-- teamleiter existe côté v2 (enum P1) ; la config le rend surchargeable.
create or replace function public.ln_eskalation_rolle()
returns public.rolle
language sql stable
security definer set search_path = public, pg_temp
as $$
  select coalesce(
    (select (value #>> '{}')::public.rolle from public.app_config where key = 'ln_eskalation_rolle'),
    'teamleiter'::public.rolle
  )
$$;

revoke execute on function public.ln_sakra_profil(uuid) from public;
revoke execute on function public.ln_eskalation_rolle() from public;
grant execute on function public.ln_sakra_profil(uuid) to service_role;
grant execute on function public.ln_eskalation_rolle() to service_role;

-- ---------------------------------------------------------------------------
-- 1) ln_anfordern(schicht_id) — appelée par le trigger de planification Sakra.
--    Crée UNE ligne LN 'angefordert' par Schicht (unique), déduit le Sakra
--    (mitarbeiter.funktionen @> '{SAKRA}' planifié sur ce Schicht), notifie ce
--    Sakra et pose la relance ln_korrektur (J+1 — infra P2 réutilisée).
--    Idempotente : un 2ᵉ Sakra sur le même Schicht ne recrée rien.
-- ---------------------------------------------------------------------------
create or replace function public.ln_anfordern(
  p_schicht_id uuid,
  p_request_id text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_baustelle uuid;
  v_datum     date;
  v_sakra     uuid;
  v_profil    uuid;
  v_id        uuid;
  v_ev        bigint;
begin
  select s.baustelle_id, s.datum into v_baustelle, v_datum
    from public.schichten s where s.id = p_schicht_id;
  if v_baustelle is null then
    raise exception 'Schicht % nicht gefunden', p_schicht_id;
  end if;

  -- Sakra planifié sur ce Schicht (le 1er par ancienneté de Zuweisung).
  select z.mitarbeiter_id into v_sakra
    from public.zuweisungen z
    join public.mitarbeiter m on m.id = z.mitarbeiter_id
    where z.schicht_id = p_schicht_id
      and m.funktionen @> array['SAKRA']
    order by z.created_at
    limit 1;

  -- Idempotence : 1 LN par Schicht.
  insert into public.leistungsnachweise (baustelle_id, schicht_id, sakra_mitarbeiter_id, status)
  values (v_baustelle, p_schicht_id, v_sakra, 'angefordert')
  on conflict (schicht_id) do nothing
  returning id into v_id;

  if v_id is null then
    select id into v_id from public.leistungsnachweise where schicht_id = p_schicht_id;
    return jsonb_build_object('bereits_vorhanden', true, 'ln_id', v_id);
  end if;

  if p_request_id is not null then
    perform public.log_event(
      'rpc.ln_anfordern', 'leistungsnachweise', v_id,
      jsonb_build_object('schicht_id', p_schicht_id, 'sakra_mitarbeiter_id', v_sakra, 'request_id', p_request_id),
      'rpc:ln_anfordern:' || p_request_id
    );
  else
    perform public.log_event(
      'rpc.ln_anfordern', 'leistungsnachweise', v_id,
      jsonb_build_object('schicht_id', p_schicht_id, 'sakra_mitarbeiter_id', v_sakra)
    );
  end if;

  -- Notification + relance ciblées sur le SEUL Sakra concerné (§5 routage strict).
  if v_sakra is not null then
    perform public.benachrichtige_mitarbeiter(
      v_sakra, 'ln_angefordert', 'wichtig',
      'Leistungsnachweis angefordert',
      format('Bitte den LN zur Schicht am %s hochladen.', to_char(v_datum, 'DD.MM.YYYY')),
      'leistungsnachweise', v_id
    );
    v_profil := public.ln_sakra_profil(v_sakra);
    insert into public.erinnerungen (typ, ref_tabelle, ref_id, empfaenger_id, naechste_am, stufe, eskalation_rolle)
    values ('ln_korrektur', 'leistungsnachweise', v_id, v_profil,
            (v_datum + 1)::timestamptz, 1, public.ln_eskalation_rolle());
  end if;

  return jsonb_build_object('bereits_vorhanden', false, 'ln_id', v_id, 'sakra_mitarbeiter_id', v_sakra);
end $$;

grant execute on function public.ln_anfordern(uuid, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 2) ln_einreichen(ln_id, datei_id) — le Sakra (propriétaire) dépose son LN.
--    Le LN-Manager peut aussi le faire (ln.bearbeiten). Coupe la relance,
--    notifie le LN-Manager. Statut angefordert/abgelehnt → eingereicht.
-- ---------------------------------------------------------------------------
create or replace function public.ln_einreichen(
  p_ln_id      uuid,
  p_datei_id   uuid default null,
  p_request_id text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  l record;
  v_ma uuid := public.eigene_mitarbeiter_id();
  v_ev bigint;
begin
  select * into l from public.leistungsnachweise where id = p_ln_id for update;
  if not found then
    raise exception 'Leistungsnachweis % nicht gefunden', p_ln_id;
  end if;

  -- Propriétaire (le Sakra) ou LN-Manager ; le serveur (jwt null) passe (§6).
  if public.jwt_rolle() is not null
     and l.sakra_mitarbeiter_id is distinct from v_ma
     and not public.authorize('ln.bearbeiten') then
    raise exception 'Leistungsnachweis gehört nicht zum eigenen Konto' using errcode = '42501';
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.ln_einreichen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('datei_id', p_datei_id, 'request_id', p_request_id),
      'rpc:ln_einreichen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id, 'status', l.status);
    end if;
  else
    perform public.log_event(
      'rpc.ln_einreichen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('datei_id', p_datei_id)
    );
  end if;

  if l.status not in ('angefordert', 'abgelehnt') then
    raise exception 'LN im Status % kann nicht eingereicht werden', l.status;
  end if;

  update public.leistungsnachweise
    set status = 'eingereicht',
        datei_id = coalesce(p_datei_id, datei_id),
        eingereicht_am = now()
    where id = p_ln_id;

  -- La relance de correction est traitée : le LN est arrivé.
  update public.erinnerungen set aktiv = false
    where typ = 'ln_korrektur' and ref_tabelle = 'leistungsnachweise' and ref_id = p_ln_id and aktiv;

  -- File de Prüfung du LN-Manager (§5 : uniquement ce profil).
  perform public.benachrichtige_rolle(
    'ln_manager', 'ln_eingereicht', 'wichtig',
    'Leistungsnachweis zu prüfen',
    'Ein LN wurde eingereicht und wartet auf Prüfung.',
    'leistungsnachweise', p_ln_id
  );

  return jsonb_build_object('bereits_verarbeitet', false, 'ln_id', p_ln_id, 'status', 'eingereicht');
end $$;

grant execute on function public.ln_einreichen(uuid, uuid, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 3) ln_pruefen(ln_id, akzeptiert, grund_id, note) — le LN-Manager valide ou
--    rejette. akzeptiert → coche le Schicht (schichten.ln_status='X') ; refus →
--    ln_ablehnung + anzahl_ablehnungen++ + version++ + notif Sakra ; à ≥ seuil
--    (app_config ln_eskalation_ablehnungen, défaut 2) → escalade au rôle
--    d'escalade (§5). L'infra de relance ln_korrektur (P2) est réutilisée.
-- ---------------------------------------------------------------------------
create or replace function public.ln_pruefen(
  p_ln_id      uuid,
  p_akzeptiert boolean,
  p_grund_id   uuid default null,
  p_note       text default null,
  p_request_id text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  l record;
  v_ev      bigint;
  v_anzahl  int;
  v_seuil   numeric;
  v_profil  uuid;
  v_eskaliert boolean := false;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;

  select * into l from public.leistungsnachweise where id = p_ln_id for update;
  if not found then
    raise exception 'Leistungsnachweis % nicht gefunden', p_ln_id;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.ln_pruefen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('akzeptiert', p_akzeptiert, 'grund_id', p_grund_id, 'request_id', p_request_id),
      'rpc:ln_pruefen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id, 'status', l.status);
    end if;
  else
    perform public.log_event(
      'rpc.ln_pruefen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('akzeptiert', p_akzeptiert, 'grund_id', p_grund_id)
    );
  end if;

  if l.status <> 'eingereicht' then
    raise exception 'Nur ein eingereichter LN kann geprüft werden (Status %)', l.status;
  end if;

  if p_akzeptiert then
    update public.leistungsnachweise
      set status = 'akzeptiert', geprueft_von = auth.uid(), geprueft_am = now()
      where id = p_ln_id;

    -- Coche le LN sur le Schicht (Wortlaut). Sous josan.intern : exempté du
    -- contrôle colonne par colonne (ln_status n'appartient à aucun rôle).
    perform set_config('josan.intern', 'on', true);
    update public.schichten set ln_status = 'X' where id = l.schicht_id;
    perform set_config('josan.intern', '', true);

    update public.erinnerungen set aktiv = false
      where typ = 'ln_korrektur' and ref_tabelle = 'leistungsnachweise' and ref_id = p_ln_id and aktiv;

    if l.sakra_mitarbeiter_id is not null then
      perform public.benachrichtige_mitarbeiter(
        l.sakra_mitarbeiter_id, 'ln_akzeptiert', 'info',
        'Leistungsnachweis akzeptiert',
        'Der LN wurde akzeptiert — vielen Dank.',
        'leistungsnachweise', p_ln_id
      );
    end if;

    return jsonb_build_object('bereits_verarbeitet', false, 'ln_id', p_ln_id, 'status', 'akzeptiert', 'eskaliert', false);
  end if;

  -- Refus motivé.
  v_anzahl := l.anzahl_ablehnungen + 1;
  update public.leistungsnachweise
    set status = 'abgelehnt',
        anzahl_ablehnungen = v_anzahl,
        version = l.version + 1,
        geprueft_von = auth.uid(),
        geprueft_am = now()
    where id = p_ln_id;

  insert into public.ln_ablehnungen (ln_id, grund_id, note, erstellt_von)
  values (p_ln_id, p_grund_id, p_note, auth.uid());

  -- Le même Sakra est sommé de corriger & renvoyer (§5 : ce seul Sakra).
  if l.sakra_mitarbeiter_id is not null then
    perform public.benachrichtige_mitarbeiter(
      l.sakra_mitarbeiter_id, 'ln_abgelehnt', 'wichtig',
      'Leistungsnachweis abgelehnt',
      coalesce(nullif(btrim(p_note), ''), 'Bitte korrigieren & neu hochladen.') || ' — Korrigieren & neu hochladen.',
      'leistungsnachweise', p_ln_id
    );
    -- Relance de correction (re)activée.
    v_profil := public.ln_sakra_profil(l.sakra_mitarbeiter_id);
    update public.erinnerungen
      set stufe = 1, naechste_am = now() + interval '1 day', aktiv = true,
          empfaenger_id = coalesce(v_profil, empfaenger_id)
      where typ = 'ln_korrektur' and ref_tabelle = 'leistungsnachweise' and ref_id = p_ln_id;
    if not found then
      insert into public.erinnerungen (typ, ref_tabelle, ref_id, empfaenger_id, naechste_am, stufe, eskalation_rolle)
      values ('ln_korrektur', 'leistungsnachweise', p_ln_id, v_profil,
              now() + interval '1 day', 1, public.ln_eskalation_rolle());
    end if;
  end if;

  -- Escalade au rôle d'escalade à partir du seuil de rejets (§2.4, §5).
  select (value #>> '{}')::numeric into v_seuil
    from public.app_config where key = 'ln_eskalation_ablehnungen';
  v_seuil := coalesce(v_seuil, 2);
  if v_anzahl >= v_seuil then
    perform public.benachrichtige_rolle(
      public.ln_eskalation_rolle(), 'ln_eskalation', 'kritisch',
      'Eskalation: Leistungsnachweis mehrfach abgelehnt',
      format('LN %s-mal abgelehnt — bitte übernehmen.', v_anzahl),
      'leistungsnachweise', p_ln_id
    );
    v_eskaliert := true;
  end if;

  return jsonb_build_object(
    'bereits_verarbeitet', false, 'ln_id', p_ln_id, 'status', 'abgelehnt',
    'anzahl_ablehnungen', v_anzahl, 'eskaliert', v_eskaliert
  );
end $$;

grant execute on function public.ln_pruefen(uuid, boolean, uuid, text, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 4) ln_neu_zuordnen(ln_id, baustelle_id) — le LN-Manager rattache un LN
--    « juste mais mal zugeordnet » à la bonne Baustelle (Wortlaut §14).
-- ---------------------------------------------------------------------------
create or replace function public.ln_neu_zuordnen(
  p_ln_id       uuid,
  p_baustelle_id uuid,
  p_request_id  text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  l record;
  v_ev bigint;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;
  if not exists (select 1 from public.baustellen where id = p_baustelle_id) then
    raise exception 'Baustelle % nicht gefunden', p_baustelle_id;
  end if;

  select * into l from public.leistungsnachweise where id = p_ln_id for update;
  if not found then
    raise exception 'Leistungsnachweis % nicht gefunden', p_ln_id;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.ln_neu_zuordnen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('alte_baustelle', l.baustelle_id, 'neue_baustelle', p_baustelle_id, 'request_id', p_request_id),
      'rpc:ln_neu_zuordnen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id, 'baustelle_id', l.baustelle_id);
    end if;
  else
    perform public.log_event(
      'rpc.ln_neu_zuordnen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('alte_baustelle', l.baustelle_id, 'neue_baustelle', p_baustelle_id)
    );
  end if;

  update public.leistungsnachweise set baustelle_id = p_baustelle_id where id = p_ln_id;

  return jsonb_build_object('bereits_verarbeitet', false, 'ln_id', p_ln_id,
                            'alte_baustelle', l.baustelle_id, 'baustelle_id', p_baustelle_id);
end $$;

grant execute on function public.ln_neu_zuordnen(uuid, uuid, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 5) rechnung_zuordnen(rechnung_id, baustelle_id) — file MANUELLE (multi-
--    chantiers, Storno, avoirs). Posée par le LN-Manager = confirmée d'emblée.
-- ---------------------------------------------------------------------------
create or replace function public.rechnung_zuordnen(
  p_rechnung_id  uuid,
  p_baustelle_id uuid,
  p_betrag_anteil numeric default null,
  p_request_id   text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  r record;
  v_ev bigint;
  v_id uuid;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;
  if not exists (select 1 from public.baustellen where id = p_baustelle_id) then
    raise exception 'Baustelle % nicht gefunden', p_baustelle_id;
  end if;

  select * into r from public.rechnungen where id = p_rechnung_id for update;
  if not found then
    raise exception 'Rechnung % nicht gefunden', p_rechnung_id;
  end if;
  if r.storno then
    raise exception 'Stornierte Rechnung kann nicht zugeordnet werden';
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.rechnung_zuordnen', 'rechnungen', p_rechnung_id,
      jsonb_build_object('baustelle_id', p_baustelle_id, 'betrag_anteil', p_betrag_anteil, 'request_id', p_request_id),
      'rpc:rechnung_zuordnen:' || p_request_id
    );
    if v_ev is null then
      select id into v_id from public.rechnung_zuordnungen
        where rechnung_id = p_rechnung_id and baustelle_id = p_baustelle_id and typ = 'manuell'
        order by created_at desc limit 1;
      return jsonb_build_object('bereits_verarbeitet', true, 'zuordnung_id', v_id);
    end if;
  else
    perform public.log_event(
      'rpc.rechnung_zuordnen', 'rechnungen', p_rechnung_id,
      jsonb_build_object('baustelle_id', p_baustelle_id, 'betrag_anteil', p_betrag_anteil)
    );
  end if;

  insert into public.rechnung_zuordnungen
    (rechnung_id, baustelle_id, typ, betrag_anteil, bestaetigt_von, bestaetigt_am, created_by)
  values
    (p_rechnung_id, p_baustelle_id, 'manuell', coalesce(p_betrag_anteil, r.betrag), auth.uid(), now(), auth.uid())
  returning id into v_id;

  update public.rechnungen set status = 'zugeordnet' where id = p_rechnung_id;

  return jsonb_build_object('bereits_verarbeitet', false, 'zuordnung_id', v_id, 'rechnung_id', p_rechnung_id);
end $$;

grant execute on function public.rechnung_zuordnen(uuid, uuid, numeric, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 6) rechnung_zuordnung_bestaetigen(id) — le LN-Manager confirme un Vorschlag
--    auto → il devient DÉFINITIF (bestaetigt_von/am posés, Rechnung zugeordnet).
-- ---------------------------------------------------------------------------
create or replace function public.rechnung_zuordnung_bestaetigen(
  p_id         uuid,
  p_request_id text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  z record;
  v_ev bigint;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;

  select * into z from public.rechnung_zuordnungen where id = p_id for update;
  if not found then
    raise exception 'Zuordnung % nicht gefunden', p_id;
  end if;
  if z.bestaetigt_am is not null then
    return jsonb_build_object('bereits_verarbeitet', true, 'zuordnung_id', p_id);
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.rechnung_zuordnung_bestaetigen', 'rechnung_zuordnungen', p_id,
      jsonb_build_object('rechnung_id', z.rechnung_id, 'request_id', p_request_id),
      'rpc:rechnung_zuordnung_bestaetigen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'zuordnung_id', p_id);
    end if;
  else
    perform public.log_event(
      'rpc.rechnung_zuordnung_bestaetigen', 'rechnung_zuordnungen', p_id,
      jsonb_build_object('rechnung_id', z.rechnung_id)
    );
  end if;

  update public.rechnung_zuordnungen
    set bestaetigt_von = auth.uid(), bestaetigt_am = now()
    where id = p_id;
  update public.rechnungen set status = 'zugeordnet' where id = z.rechnung_id;

  return jsonb_build_object('bereits_verarbeitet', false, 'zuordnung_id', p_id, 'rechnung_id', z.rechnung_id);
end $$;

grant execute on function public.rechnung_zuordnung_bestaetigen(uuid, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 7) rechnung_vorschlag_generieren(rechnung_id?) — rapprochement 1:1 (reprend
--    l'esprit de matchRechnung du legacy) : d'abord par numéro (Baustelle dont
--    auftrag_nr = nummer), sinon par kunde s'il n'y a QU'UNE Baustelle non
--    stornierte du même client (cas 1:1). Un Vorschlag auto_vorschlag est créé
--    (non confirmé) et le LN-Manager est notifié (§5). p_rechnung_id null =
--    balayage de toutes les Rechnungen import sans Zuordnung.
-- ---------------------------------------------------------------------------
create or replace function public.rechnung_vorschlag_generieren(
  p_rechnung_id uuid default null,
  p_request_id  text default null
) returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  r record;
  v_baustelle uuid;
  v_ids uuid[];
  v_n int := 0;
  v_zid uuid;
begin
  if p_request_id is not null then
    if public.log_event(
      'rpc.rechnung_vorschlag_generieren', 'rechnungen', p_rechnung_id,
      jsonb_build_object('request_id', p_request_id),
      'rpc:rechnung_vorschlag_generieren:' || p_request_id
    ) is null then
      return 0;  -- rejeu
    end if;
  end if;

  for r in
    select * from public.rechnungen re
    where re.quelle = 'import' and not re.storno
      and (p_rechnung_id is null or re.id = p_rechnung_id)
      and not exists (select 1 from public.rechnung_zuordnungen z where z.rechnung_id = re.id)
  loop
    v_baustelle := null;

    -- a) Rapprochement par numéro (auftrag_nr = nummer) — 1:1 strict.
    select array_agg(b.id) into v_ids
      from public.baustellen b
      where b.status <> 'storniert'
        and b.auftrag_nr is not null and b.auftrag_nr = r.nummer;
    if coalesce(array_length(v_ids, 1), 0) = 1 then
      v_baustelle := v_ids[1];
    -- b) Sinon par client — seulement s'il existe UNE seule Baustelle du kunde.
    elsif r.kunde is not null then
      select array_agg(b.id) into v_ids
        from public.baustellen b
        where b.status <> 'storniert' and b.kunde = r.kunde;
      if coalesce(array_length(v_ids, 1), 0) = 1 then
        v_baustelle := v_ids[1];
      end if;
    end if;

    if v_baustelle is not null then
      insert into public.rechnung_zuordnungen (rechnung_id, baustelle_id, typ, betrag_anteil)
      values (r.id, v_baustelle, 'auto_vorschlag', r.betrag)
      returning id into v_zid;

      -- File de confirmation du LN-Manager (§5 : ce seul profil).
      perform public.benachrichtige_rolle(
        'ln_manager', 'rechnung_zuordnung_vorschlag', 'wichtig',
        format('Rechnung %s zuzuordnen', r.nummer),
        format('Vorschlag: Zuordnung zu einer Baustelle — bitte bestätigen (%s).',
               coalesce(r.betrag::text || ' €', 'ohne Betrag')),
        'rechnung_zuordnungen', v_zid
      );
      v_n := v_n + 1;
    end if;
  end loop;

  return v_n;
end $$;

grant execute on function public.rechnung_vorschlag_generieren(uuid, text) to authenticated, service_role;
