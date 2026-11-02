-- =============================================================================
-- 20260717100002_p2_notification_triggers.sql — P2 : chaînes d'événements
-- notifiables (PLAN-V2.md §5) + scan des erinnerungen + durcissement created_by
-- =============================================================================
--   1. deadline de Bestätigung REPOSÉE quand le Schicht change (version++)
--   2. Zuweisung créée / Schicht modifié → notification MA (wichtig) +
--      erinnerung bestaetigung (échéance = deadline app_config)
--   3. Changement de statut MA (bestaetigt/abgelehnt/pendeln) → notification
--      Einsatzleiter ET Einsatzplaner (§19 : corrige le manque) ; la réponse
--      définitive désactive l'erinnerung. Couvre aussi presence→pendeln (P1) :
--      la cascade du trigger P1 passe le statut à pendeln → notification ici.
--   4. Schicht storniert / ausfall_* → « Baustelle storniert » aux MA concernés
--   5. Retour WhatsApp saisi → notification Einsatzleiter (file de validation)
--   6. erinnerungen_verarbeiten() — relances escaladantes : échue stufe 1 →
--      rappel empfänger + Einsatzplaner (stufe 2) ; échue stufe 2 → escalade
--      eskalation_rolle en kritisch (stufe 3, aktiv=false). pg_cron toutes les
--      5 min au staging (bloc conditionnel), appelable manuellement/front.
--   7. created_by forcé à auth.uid() à l'INSERT pour les clients JWT
--      (durcissement reporté de P1) sur schichten/zuweisungen/material_bewegungen.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) Erinnerung de Bestätigung : upsert (une seule ligne par Zuweisung).
-- ---------------------------------------------------------------------------
create or replace function public.bestaetigung_erinnerung_setzen(
  p_zuweisung   uuid,
  p_mitarbeiter uuid,
  p_naechste    timestamptz
) returns void
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_profil uuid;
begin
  select p.id into v_profil
    from public.profiles p
    where p.mitarbeiter_uuid = p_mitarbeiter and p.aktiv
    order by p.created_at
    limit 1;

  update public.erinnerungen
    set stufe = 1,
        naechste_am = coalesce(p_naechste, now() + interval '24 hours'),
        aktiv = true,
        empfaenger_id = coalesce(v_profil, empfaenger_id)
    where typ = 'bestaetigung' and ref_tabelle = 'zuweisungen' and ref_id = p_zuweisung;
  if not found then
    insert into public.erinnerungen (typ, ref_tabelle, ref_id, empfaenger_id, naechste_am, stufe, eskalation_rolle)
    values ('bestaetigung', 'zuweisungen', p_zuweisung, v_profil,
            coalesce(p_naechste, now() + interval '24 hours'), 1, 'teamleiter');
  end if;
end $$;

revoke execute on function public.bestaetigung_erinnerung_setzen(uuid, uuid, timestamptz) from public;
grant execute on function public.bestaetigung_erinnerung_setzen(uuid, uuid, timestamptz) to service_role;

-- ---------------------------------------------------------------------------
-- 2) BEFORE UPDATE zuweisungen : le Schicht a changé (version propagée par la
--    cascade P1) → la coche saute (règle verte) ET la deadline repart
--    (app_config deadline_bestaetigung_h) — sauf pour un refus déjà acté.
--    trg_06 : après trg_00 (contrôle colonnes) et trg_05 (basis).
-- ---------------------------------------------------------------------------
create or replace function public.zuweisung_deadline_reset()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_stunden numeric;
begin
  if new.aktuelle_schicht_version is distinct from old.aktuelle_schicht_version
     and new.status <> 'abgelehnt' then
    select (value #>> '{}')::numeric into v_stunden
      from public.app_config where key = 'deadline_bestaetigung_h';
    new.deadline_am := now() + make_interval(hours => coalesce(v_stunden, 24)::int);
  end if;
  return new;
end $$;

drop trigger if exists trg_06_deadline_reset on public.zuweisungen;
create trigger trg_06_deadline_reset before update on public.zuweisungen
  for each row execute function public.zuweisung_deadline_reset();

-- ---------------------------------------------------------------------------
-- 3) AFTER INSERT/UPDATE/DELETE zuweisungen : notifications + erinnerungen.
--    trg_70 : après les triggers métier (05/20), avant l'audit (99).
-- ---------------------------------------------------------------------------
create or replace function public.zuweisung_benachrichtigen()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  s record;
  v_ma_name text;
  v_prio public.notification_prioritaet;
  v_status_label text;
begin
  -- DELETE (y compris cascade de la suppression d'un Schicht) : plus rien à relancer.
  if tg_op = 'DELETE' then
    update public.erinnerungen set aktiv = false
      where typ = 'bestaetigung' and ref_tabelle = 'zuweisungen' and ref_id = old.id and aktiv;
    return old;
  end if;

  -- Contexte du Schicht (titres parlants).
  select s2.datum, s2.von, s2.bis, b.name as baustelle
    into s
    from public.schichten s2
    join public.baustellen b on b.id = s2.baustelle_id
    where s2.id = new.schicht_id;

  -- a) Nouvelle proposition : INSERT offen, ou statut remis à offen (Tausch P5).
  --    (Les INSERT déjà bestaetigt — migration §6, seed démo — ne notifient pas.)
  if (tg_op = 'INSERT' and new.status = 'offen')
     or (tg_op = 'UPDATE' and new.status is distinct from old.status and new.status = 'offen') then
    perform public.benachrichtige_mitarbeiter(
      new.mitarbeiter_id, 'schicht_zuweisung', 'wichtig',
      format('Neue Schicht am %s', to_char(s.datum, 'DD.MM.YYYY')),
      format('%s — bitte bestätigen oder ablehnen.', s.baustelle),
      'zuweisungen', new.id
    );
    perform public.bestaetigung_erinnerung_setzen(new.id, new.mitarbeiter_id, new.deadline_am);
  end if;

  if tg_op = 'INSERT' then
    return new;
  end if;

  -- b) Schicht modifié (version++ propagée) : la coche a sauté → re-Bestätigung.
  if new.aktuelle_schicht_version is distinct from old.aktuelle_schicht_version
     and new.status <> 'abgelehnt' then
    perform public.benachrichtige_mitarbeiter(
      new.mitarbeiter_id, 'schicht_geaendert', 'wichtig',
      format('Schicht geändert (%s)', to_char(s.datum, 'DD.MM.YYYY')),
      format('%s — bitte neu bestätigen.', s.baustelle),
      'zuweisungen', new.id
    );
    perform public.bestaetigung_erinnerung_setzen(new.id, new.mitarbeiter_id, new.deadline_am);
  end if;

  -- c) Réponse du MA (bestaetigt/abgelehnt/pendeln) → Einsatzleiter ET
  --    Einsatzplaner (§5, corrige le manque §19). Couvre presence→pendeln.
  if new.status is distinct from old.status
     and new.status in ('bestaetigt', 'abgelehnt', 'pendeln') then
    select m.name into v_ma_name from public.mitarbeiter m where m.id = new.mitarbeiter_id;
    v_status_label := case new.status
      when 'bestaetigt' then 'bestätigt'
      when 'abgelehnt'  then 'abgelehnt'
      else 'pendelnd'
    end;
    v_prio := case when new.status = 'bestaetigt' then 'info' else 'wichtig' end;

    perform public.benachrichtige_rolle(
      'einsatzleiter', 'zuweisung_status', v_prio,
      format('%s: %s', coalesce(v_ma_name, 'Mitarbeiter'), v_status_label),
      format('Schicht am %s (%s)%s', to_char(s.datum, 'DD.MM.YYYY'), s.baustelle,
             case when new.status = 'abgelehnt' and new.ablehnungsgrund is not null
                  then ' — Grund: ' || new.ablehnungsgrund else '' end),
      'zuweisungen', new.id
    );
    perform public.benachrichtige_rolle(
      'einsatzplaner', 'zuweisung_status', v_prio,
      format('%s: %s', coalesce(v_ma_name, 'Mitarbeiter'), v_status_label),
      format('Schicht am %s (%s)%s', to_char(s.datum, 'DD.MM.YYYY'), s.baustelle,
             case when new.status = 'abgelehnt' and new.ablehnungsgrund is not null
                  then ' — Grund: ' || new.ablehnungsgrund else '' end),
      'zuweisungen', new.id
    );

    -- Réponse définitive → plus de relance.
    if new.status in ('bestaetigt', 'abgelehnt') then
      update public.erinnerungen set aktiv = false
        where typ = 'bestaetigung' and ref_tabelle = 'zuweisungen' and ref_id = new.id and aktiv;
    end if;
  end if;

  return new;
end $$;

drop trigger if exists trg_70_benachrichtigung on public.zuweisungen;
create trigger trg_70_benachrichtigung after insert or update or delete on public.zuweisungen
  for each row execute function public.zuweisung_benachrichtigen();

-- ---------------------------------------------------------------------------
-- 4) AFTER UPDATE schichten : storniert / ausfall_bezahlt / ausfall_unbezahlt
--    → notification « Baustelle storniert » à chaque MA concerné (§3 du
--    cahier : le message dit SIMPLEMENT que la Baustelle est stornierte ;
--    la règle Lohn de l'ausfall_bezahlt arrive en P7) + relances coupées.
-- ---------------------------------------------------------------------------
create or replace function public.schicht_storno_benachrichtigen()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  z record;
begin
  if new.status in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt')
     and old.status not in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt') then
    for z in
      select zw.id, zw.mitarbeiter_id
      from public.zuweisungen zw
      where zw.schicht_id = new.id and zw.status <> 'abgelehnt'
    loop
      perform public.benachrichtige_mitarbeiter(
        z.mitarbeiter_id, 'schicht_storniert', 'wichtig',
        'Baustelle storniert',
        format('Die Schicht am %s findet nicht statt.', to_char(new.datum, 'DD.MM.YYYY')),
        'zuweisungen', z.id
      );
      update public.erinnerungen set aktiv = false
        where typ = 'bestaetigung' and ref_tabelle = 'zuweisungen' and ref_id = z.id and aktiv;
    end loop;
  end if;
  return new;
end $$;

drop trigger if exists trg_70_storno_benachrichtigung on public.schichten;
create trigger trg_70_storno_benachrichtigung after update on public.schichten
  for each row execute function public.schicht_storno_benachrichtigen();

-- ---------------------------------------------------------------------------
-- 5) AFTER INSERT whatsapp_rueckmeldungen : file de validation de
--    l'Einsatzleiter (§5 : « Retour WhatsApp saisi → Einsatzleiter »).
-- ---------------------------------------------------------------------------
create or replace function public.whatsapp_eingang_benachrichtigen()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v record;
begin
  select m.name as ma_name, s.datum
    into v
    from public.zuweisungen z
    join public.mitarbeiter m on m.id = z.mitarbeiter_id
    join public.schichten s on s.id = z.schicht_id
    where z.id = new.zuweisung_id;

  perform public.benachrichtige_rolle(
    'einsatzleiter', 'whatsapp_eingang', 'wichtig',
    'WhatsApp-Rückmeldung zu prüfen',
    format('%s: %s — Schicht am %s.', coalesce(v.ma_name, 'Mitarbeiter'), new.antwort,
           to_char(v.datum, 'DD.MM.YYYY')),
    'whatsapp_rueckmeldungen', new.id
  );
  return new;
end $$;

drop trigger if exists trg_70_eingang on public.whatsapp_rueckmeldungen;
create trigger trg_70_eingang after insert on public.whatsapp_rueckmeldungen
  for each row execute function public.whatsapp_eingang_benachrichtigen();

-- ---------------------------------------------------------------------------
-- 6) erinnerungen_verarbeiten() — scan des relances échues (§5).
--    Échue stufe 1 → rappel empfänger (wichtig) + Einsatzplaner (vue « qui n'a
--    pas répondu »), stufe 2, prochaine échéance + erinnerung_stufen_intervall_h.
--    Échue stufe 2 → escalade eskalation_rolle (kritisch), stufe 3, aktiv=false.
--    Appelée par pg_cron toutes les 5 min au staging, manuellement/front d'ici là.
-- ---------------------------------------------------------------------------
create or replace function public.erinnerungen_verarbeiten()
returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  r record;
  v_n int := 0;
  v_intervall numeric;
  v_titel text;
begin
  select (value #>> '{}')::numeric into v_intervall
    from public.app_config where key = 'erinnerung_stufen_intervall_h';
  v_intervall := coalesce(v_intervall, 12);

  for r in
    select * from public.erinnerungen
    where aktiv and naechste_am <= now()
    order by naechste_am
    for update
  loop
    v_titel := case r.typ
      when 'bestaetigung'    then 'Schicht-Bestätigung steht aus'
      when 'tankbeleg'       then 'Tankbeleg fehlt'
      when 'dokument_ablauf' then 'Dokument läuft ab'
      else                        'Leistungsnachweis korrigieren'
    end;

    if r.stufe <= 1 then
      -- Rappel à l'empfänger + visibilité Einsatzplaner.
      if r.empfaenger_id is not null then
        perform public.benachrichtige_profil(
          r.empfaenger_id, 'erinnerung_' || r.typ, 'wichtig',
          format('Erinnerung: %s', v_titel),
          'Bitte so bald wie möglich reagieren.',
          r.ref_tabelle, r.ref_id
        );
      end if;
      perform public.benachrichtige_rolle(
        'einsatzplaner', 'erinnerung_offen', 'wichtig',
        format('Unbeantwortet: %s', v_titel),
        'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.',
        r.ref_tabelle, r.ref_id
      );
      update public.erinnerungen
        set stufe = 2, naechste_am = now() + make_interval(hours => v_intervall::int)
        where id = r.id;
    else
      -- Stufe >= 2 échue → escalade au rôle configuré, relance terminée.
      perform public.benachrichtige_rolle(
        r.eskalation_rolle, 'eskalation_' || r.typ, 'kritisch',
        format('Eskalation: %s', v_titel),
        'Keine Reaktion trotz Erinnerung — bitte übernehmen.',
        r.ref_tabelle, r.ref_id
      );
      update public.erinnerungen
        set stufe = 3, aktiv = false
        where id = r.id;
      perform public.log_event(
        'erinnerung.eskaliert', 'erinnerungen', r.id,
        jsonb_build_object('typ', r.typ, 'ref_tabelle', r.ref_tabelle,
                           'ref_id', r.ref_id, 'eskalation_rolle', r.eskalation_rolle)
      );
    end if;
    v_n := v_n + 1;
  end loop;

  return v_n;
end $$;

-- Appelable par le front (profils Dispo) en attendant pg_cron : le scan ne
-- fait qu'avancer des relances échues, quel que soit l'appelant.
grant execute on function public.erinnerungen_verarbeiten() to authenticated, service_role;

-- pg_cron : toutes les 5 min — ACTIVÉ AU STAGING (PGlite n'a pas pg_cron).
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule(
      'erinnerungen-verarbeiten',
      '*/5 * * * *',
      $job$ select public.erinnerungen_verarbeiten() $job$
    );
  else
    raise notice 'pg_cron absent — job "erinnerungen-verarbeiten" à activer au staging/prod.';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 7) Durcissement reporté de P1 : created_by forcé à auth.uid() à l'INSERT
--    pour les clients JWT — un client ne signe pas au nom d'un autre. Les
--    écritures serveur (service_role, scripts de migration §6 : jwt_rolle()
--    null) gardent leur created_by (rejeu d'historique).
--    trg_04 : avant trg_05_basis.
-- ---------------------------------------------------------------------------
create or replace function public.erzwinge_created_by()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if public.jwt_rolle() is not null then
    new.created_by := auth.uid();
  end if;
  return new;
end $$;

drop trigger if exists trg_04_created_by on public.schichten;
create trigger trg_04_created_by before insert on public.schichten
  for each row execute function public.erzwinge_created_by();
drop trigger if exists trg_04_created_by on public.zuweisungen;
create trigger trg_04_created_by before insert on public.zuweisungen
  for each row execute function public.erzwinge_created_by();
drop trigger if exists trg_04_created_by on public.material_bewegungen;
create trigger trg_04_created_by before insert on public.material_bewegungen
  for each row execute function public.erzwinge_created_by();
