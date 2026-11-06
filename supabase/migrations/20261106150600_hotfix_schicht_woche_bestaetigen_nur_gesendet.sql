-- =============================================================================
-- 06.11.2026 · HOTFIX SCHICHT (ordre de Wilfrid) — LE SERVEUR NE CONFIRME PLUS
-- UNE SCHICHT QUE LE MITARBEITER NE VOIT PAS.
-- =============================================================================
-- ORDRE (06.11.2026) : « Un Mitarbeiter ne voit SA planification (et une Schicht
--  ajoutée) QUE lorsque l'Einsatzleiter clique Plan senden. Aucune exception. » ;
--  « ils peuvent même bestätigen des Schichten DU PASSÉ. Ça ne doit pas être le
--  cas. » Le client (coord/hotfix-schicht, planSenden.js `schichtFreigegeben`,
--  `zelleSichtbar`) ne montre et ne propose plus que les Schichten ENVOYÉES.
--
-- LE RESTE MESURÉ : « Wochenplan bestätigen » écrit le KV ET, en écriture double
--  (bestaetigung/repository.js `dualSchreiben`), appelle woche_bestaetigen.
--  Cette RPC (20260717100001) confirmait TOUTES les Zuweisungen offen/pendeln
--  du MA dans la semaine ISO — y compris celles d'une semaine jamais envoyée et
--  une Schicht ajoutée après l'envoi : la table relationnelle aurait dit
--  « bestätigt » là où l'homme n'a rien vu. (Mesure prod 05.11, audit E3 :
--  zuweisungen = 0 ligne — le défaut est latent, il se refermera avant d'agir.)
--
-- LA RÈGLE, la MÊME qu'au client (`schichtFreigegeben && zelleSichtbar`) :
--  une Schicht (source_key `plan:<tag>:b<bi>:t<d>`) est confirmable par le MA
--  SSI
--   ① son plan lui a été envoyé : une clé `<tag>_<nom>` dans state:wa (KV) OU
--     une ligne wochenplan_versand (woche_tag = tag, par mitarbeiter_id ou par
--     name_schluessel) — `<nom>` = namensSchluessel(nom de la fiche) :
--     espaces réduits, bornes ôtées, minuscules ;
--   ② ET la Schicht n'est pas datée APRÈS cet envoi (`stand.am`, index 16 du
--     jour dans plan:week:<tag>, Wortlaut 410 ①) — sauf pour un jour déjà
--     passé à Berlin (une correction après coup n'efface pas un jour envoyé).
--  Sans source_key, sans semaine KV ou sans envoi : NON (on ne prouve rien).
--  Les clés « ohne:… » de state:wa (lot ma-erreichbarkeit) ne sont jamais lues :
--  la recherche est exacte, par clé.
--
-- CE QUE POSE CE FICHIER :
--  · public.schicht_bestaetigbar_fuer_ma(source_key, mitarbeiter, heute) — le
--    juge, STABLE, SECURITY DEFINER, interne (aucun EXECUTE pour les rôles
--    clients : seule la RPC l'appelle) ;
--  · public.woche_bestaetigen(int, int, text) — RECRÉÉE À L'IDENTIQUE de
--    20260717100001, avec le seul filtre ② de plus dans sa requête.
--  · public.rpc_schicht_antwort(…) — RECRÉÉE À L'IDENTIQUE, plus le même juge
--    pour « bestaetigt » (schicht_bestaetigen y passe : un appel API direct sur
--    une Schicht cachée est refusé, 42501). Décision du coordinateur, 06.11.
--  · RELECTURE DU 06.11 (avant pose) : le juge rend trois réponses
--    (`schicht_sicht_fuer_ma` : ok / nach_versand / nie_gesendet) ; refus et
--    pendeln BLOQUÉS sur une semaine jamais envoyée, OUVERTS sur une Schicht
--    datée après l'envoi (décision du coordinateur) — `schicht_antwort_richter`,
--    appelé APRÈS le gate d'idempotence (R-m5) ; la clé du KV fait foi (R-m1) ;
--    espaces Unicode comme le client (R-m3) ; tampon d'un Mitarbeiter lu par
--    sa date `plan` (planAm) ; déclencheur trg_05_status_richter sur
--    zuweisungen (R-M1 : l'UPDATE direct du MA par PostgREST passe par le juge).
-- NON TOUCHÉ : schicht_bestaetigen/_ablehnen/_pendeln (délèguent), zuweisung_antwort_anwenden,
--  les tables, les policies. Aucune donnée écrite, AUCUN DELETE.
-- ORDRE : pose AVANT ou APRÈS le client hotfix, indifféremment (le client ne
--  propose déjà que des Schichten envoyées ; ce fichier ferme la porte serveur).
-- REJOUABLE : create or replace, grants/revokes idempotents.
-- ROLLBACK : rejouer les blocs 3) et 4) de 20260717100001 (rpc_schicht_antwort et
--  woche_bestaetigen d'origine),
--  puis `drop trigger trg_05_status_richter on public.zuweisungen;` et les
--  fonctions trg_zuweisung_status_richter(), schicht_antwort_richter(text, uuid,
--  public.zuweisung_status), schicht_bestaetigbar_fuer_ma(text, uuid, date),
--  schicht_sicht_fuer_ma(text, uuid, date) (dans cet ordre).
-- Banc : src/modules/einsatzsteuerung/__tests__/hotfix-0611-rpc-woche-pglite.test.js
--  (parité JS ↔ SQL sur la même matrice, RPC rouge avant / vert après, ×2) et
--  hotfix-0611-rpc-relecture-pglite.test.js (R-M1, décision, R-m1, R-m3, R-m4, R-m5, planAm).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- LE JUGE, en trois réponses (relecture 06.11, décision du coordinateur) :
--   'ok'           — envoyée, et pas datée après l'envoi par le planificateur ;
--   'nach_versand' — envoyée, mais datée après l'envoi (ou la semaine n'est pas
--                    lisible au KV) : confirmer NON, refuser/pendeln OUI ;
--   'nie_gesendet' — jamais envoyée (ou rien de prouvable) : tout NON.
-- R-m1 : la clé du KV présente fait foi ; la table seulement sans elle.
-- R-m3 : le nom normalisé comme le client (`\s` de JS : NBSP et espaces Unicode).
-- a)   : le tampon d'un Mitarbeiter (`ma: true`) compte par sa date `plan`
--        (planAm, lib/schichtStand.js) — sa propre saisie ne cache rien.
-- -----------------------------------------------------------------------------
create or replace function public.schicht_sicht_fuer_ma(
  p_source_key text, p_mitarbeiter uuid, p_heute date default null)
returns text
language plpgsql
stable
security definer set search_path = public, pg_temp
as $$
declare
  m        text[];
  v_tag    text;
  v_bi     int;
  v_d      int;
  v_nk     text;
  v_week   jsonb;
  v_wa     jsonb;
  v_st     jsonb;
  v_send   timestamptz;
  v_am     timestamptz;
  v_montag date;
  v_heute  date := coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date);
begin
  if p_source_key is null or p_mitarbeiter is null then return 'nie_gesendet'; end if;
  m := regexp_match(p_source_key, '^plan:(.+):b([0-9]+):t([0-6])$');
  if m is null then return 'nie_gesendet'; end if;
  v_tag := m[1]; v_bi := m[2]::int; v_d := m[3]::int;

  select lower(regexp_replace(
           regexp_replace(x.name, '^[\t\n\v\f\r    -     　﻿]+|[\t\n\v\f\r    -     　﻿]+$', '', 'g'),
           '[\t\n\v\f\r    -     　﻿]+', ' ', 'g')) into v_nk
    from public.mitarbeiter x where x.id = p_mitarbeiter;
  if coalesce(v_nk, '') = '' then return 'nie_gesendet'; end if;

  -- ① l'envoi : la clé de state:wa (KV) fait foi quand elle existe …
  begin
    select s.value::jsonb into v_wa from public.app_state s where s.key = 'state:wa';
    if jsonb_typeof(v_wa) = 'object' and v_wa ? (v_tag || '_' || v_nk) then
      v_send := nullif(v_wa ->> (v_tag || '_' || v_nk), '')::timestamptz;
      if v_send is null then return 'nie_gesendet'; end if;
    end if;
  exception when others then return 'nie_gesendet';   -- une valeur illisible ne prouve rien
  end;
  -- … sinon sa table (miroir kv_spiegel « wa »)
  if v_send is null then
    select max(w.gesendet_am) into v_send
      from public.wochenplan_versand w
     where w.woche_tag = v_tag
       and (w.mitarbeiter_id = p_mitarbeiter or w.name_schluessel = v_nk);
  end if;
  if v_send is null then return 'nie_gesendet'; end if;

  -- ② la Schicht n'est pas datée après l'envoi (jour passé excepté)
  begin
    select s.value::jsonb into v_week from public.app_state s where s.key = 'plan:week:' || v_tag;
  exception when others then return 'nach_versand';
  end;
  if v_week is null or jsonb_typeof(v_week -> 'blocks') <> 'array'
     or jsonb_typeof(v_week -> 'blocks' -> v_bi) <> 'object' then
    return 'nach_versand';   -- R-m4 : rien à montrer, rien à confirmer
  end if;
  begin
    v_st := v_week -> 'blocks' -> v_bi -> 'd' -> v_d -> 16;
    if jsonb_typeof(v_st) = 'object' and v_st -> 'ma' = 'true'::jsonb then
      v_am := nullif(v_st ->> 'plan', '')::timestamptz;
    else
      v_am := nullif(v_st ->> 'am', '')::timestamptz;
    end if;
  exception when others then v_am := null;
  end;
  if v_am is null then return 'ok'; end if;
  begin
    v_montag := ((v_week ->> 'monday')::timestamptz at time zone 'Europe/Berlin')::date;
  exception when others then v_montag := null;
  end;
  if v_montag is not null and v_montag + v_d < v_heute then return 'ok'; end if;
  return case when v_am <= v_send then 'ok' else 'nach_versand' end;
end $$;

revoke all on function public.schicht_sicht_fuer_ma(text, uuid, date) from public, anon, authenticated;
grant execute on function public.schicht_sicht_fuer_ma(text, uuid, date) to service_role;

create or replace function public.schicht_bestaetigbar_fuer_ma(
  p_source_key text, p_mitarbeiter uuid, p_heute date default null)
returns boolean
language sql
stable
security definer set search_path = public, pg_temp
as $$ select public.schicht_sicht_fuer_ma(p_source_key, p_mitarbeiter, p_heute) = 'ok' $$;

revoke all on function public.schicht_bestaetigbar_fuer_ma(text, uuid, date) from public, anon, authenticated;
grant execute on function public.schicht_bestaetigbar_fuer_ma(text, uuid, date) to service_role;

-- -----------------------------------------------------------------------------
-- woche_bestaetigen — À L'IDENTIQUE de 20260717100001 §4, plus UNE ligne :
--   and public.schicht_bestaetigbar_fuer_ma(s.source_key, v_ma)
-- -----------------------------------------------------------------------------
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
      -- 06.11.2026 (hotfix Schicht) : seulement ce que le MA voit — envoyé,
      -- et pas daté après l'envoi. Même règle que le client.
      and public.schicht_bestaetigbar_fuer_ma(s.source_key, v_ma)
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

revoke all on function public.woche_bestaetigen(int, int, text) from public, anon;
grant execute on function public.woche_bestaetigen(int, int, text) to authenticated, service_role;

-- -----------------------------------------------------------------------------
-- LE REFUS, d'une seule main (rpc_schicht_antwort et le déclencheur R-M1) :
--   bestaetigt               → il faut 'ok' ;
--   abgelehnt / pendeln      → interdit seulement si 'nie_gesendet' ;
--   offen (retour en arrière) → libre.
-- -----------------------------------------------------------------------------
create or replace function public.schicht_antwort_richter(
  p_source_key text, p_mitarbeiter uuid, p_status public.zuweisung_status)
returns void
language plpgsql
stable
security definer set search_path = public, pg_temp
as $$
declare
  v_sicht text;
begin
  if p_status not in ('bestaetigt', 'abgelehnt', 'pendeln') then return; end if;
  v_sicht := public.schicht_sicht_fuer_ma(p_source_key, p_mitarbeiter);
  if p_status = 'bestaetigt' and v_sicht <> 'ok' then
    raise exception 'Schicht noch nicht gesendet — Bestätigung nicht möglich' using errcode = '42501';
  end if;
  if v_sicht = 'nie_gesendet' then
    raise exception 'Schicht noch nicht gesendet — Antwort nicht möglich' using errcode = '42501';
  end if;
end $$;

revoke all on function public.schicht_antwort_richter(text, uuid, public.zuweisung_status) from public, anon, authenticated;
grant execute on function public.schicht_antwort_richter(text, uuid, public.zuweisung_status) to service_role;

-- -----------------------------------------------------------------------------
-- rpc_schicht_antwort — le cœur des RPC unitaires (schicht_bestaetigen /
-- _ablehnen / _pendeln, qui lui délèguent en une ligne). À L'IDENTIQUE de
-- 20260717100001 §3, plus UN bloc : pour « bestaetigt », le même juge que
-- woche_bestaetigen. schicht_bestaetigen (une ligne SQL) n'a pas à être recréée :
-- elle passe par ici. Refus et pendeln : inchangés (hors de l'ordre).
-- -----------------------------------------------------------------------------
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

  -- 06.11.2026 (hotfix Schicht) : une Schicht que le MA ne voit pas ne se
  -- confirme pas, même par un appel API direct ; une semaine JAMAIS envoyée ne
  -- se refuse ni ne se « pendelt » non plus (décision du coordinateur, 06.11).
  -- Après le gate d'idempotence (R-m5) : un rejeu rend bereits_verarbeitet.
  perform public.schicht_antwort_richter(
    (select s2.source_key from public.zuweisungen z3 join public.schichten s2 on s2.id = z3.schicht_id
      where z3.id = p_zuweisung), v_ma, p_status);

  return public.zuweisung_antwort_anwenden(p_zuweisung, p_status, p_grund, 'app', now(), null)
         || jsonb_build_object('bereits_verarbeitet', false);
end $$;

revoke execute on function public.rpc_schicht_antwort(uuid, public.zuweisung_status, text, text, text) from public;
grant execute on function public.rpc_schicht_antwort(uuid, public.zuweisung_status, text, text, text) to service_role;

-- -----------------------------------------------------------------------------
-- R-M1 (relecture 06.11) — L'UPDATE DIRECT. La policy zuweisungen_update laisse
-- le MA écrire sa propre ligne (PostgREST, rôle authenticated) : sans ce
-- déclencheur, « même par un appel API direct » était faux. Jugé : un rôle
-- CLIENT (rôle de session authenticated/anon) qui change le statut de SA propre
-- Zuweisung (dans une RPC appelée par le MA, le même juge repasse : même
-- verdict). Non jugés : service_role, imports, et la Dispo qui écrit pour autrui.
-- -----------------------------------------------------------------------------
create or replace function public.trg_zuweisung_status_richter()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  -- SECURITY DEFINER : current_user est le propriétaire ; le rôle de SESSION
  -- (SET ROLE de PostgREST) dit qui écrit.
  if coalesce(current_setting('role', true), 'none') not in ('authenticated', 'anon') then return new; end if;
  if new.status is not distinct from old.status then return new; end if;
  if new.mitarbeiter_id is distinct from public.eigene_mitarbeiter_id() then return new; end if;
  perform public.schicht_antwort_richter(
    (select s.source_key from public.schichten s where s.id = new.schicht_id), new.mitarbeiter_id, new.status);
  return new;
end $$;

revoke all on function public.trg_zuweisung_status_richter() from public, anon, authenticated;

drop trigger if exists trg_05_status_richter on public.zuweisungen;
create trigger trg_05_status_richter before update of status on public.zuweisungen
  for each row execute function public.trg_zuweisung_status_richter();
