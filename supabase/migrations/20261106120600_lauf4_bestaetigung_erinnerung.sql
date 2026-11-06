-- =============================================================================
-- LAUF 4 · ma-erreichbarkeit · D4 (06.11.2026) — DER ERINNERUNGS-LAUF DER
-- SCHICHT-BESTÄTIGUNG LIEST DIE ECHTEN DATEN.
-- =============================================================================
-- BEFUND (Prod, lesend, 06.11) : deadline_bestaetigung_h und
--  erinnerung_stufen_intervall_h werden nur auf der Tabelle zuweisungen
--  gelesen (erinnerungen_verarbeiten, 20260717100002) — die Prod schreibt sie
--  nicht (0 Zeilen) ; state:erinner = 0 Erinnerungen. Die Bestätigung lebt in
--  state:conf2 (pro Schicht), das Senden in state:wa (pro Woche und Person),
--  der Plan in plan_wochen / plan_bloecke / schichten / schicht_zeilen
--  (read_from.planung = tables). Median Senden → Bestätigung : 36,8 h.
--
-- DER LAUF — bestaetigung_erinnern(p_jetzt) : für jede Person mit Sendezeit
--  (state:wa, Schlüssel <tag>_<namens_schluessel(name)>) und mindestens EINER
--  Schicht ab heute (Berlin), die weder bestätigt noch abgelehnt ist :
--    Stunden seit dem Senden ≥ deadline_bestaetigung_h                 → Stufe 1
--    ≥ deadline_bestaetigung_h + erinnerung_stufen_intervall_h          → Stufe 2
--  Kennung bestaetigung-erinnerung:<tag>:<maId>:<stufe>, an « ma:<maId> »
--  (e6_glocke_setzen : unverändert → nichts geschrieben, also kein Doppel).
--  Höchstens zwei Stufen ; Stufe 2 zieht Stufe 1 zurück (eine offene Glocke).
--  Alles beantwortet, Woche vorbei, oder NEU gesendet (Sendezeit nach der
--  Erinnerung) → Erinnerungen zurückgezogen (nicht gelöscht).
--  NIE NACHTS : außerhalb 07:00–20:59 Berlin läuft nichts (lauf = nacht) ; der
--  Takt ist ohnehin ma-fristen-glocken (23 6 * * * UTC = 07:23/08:23 Berlin).
--
-- WAS ALS SCHICHT ZÄHLT (die Regeln des Clients, lib/woche.js) : ein Tag mit
--  Uhrzeit, Kunde oder A-Nummer (tagGeplant), nicht « Storniert » und nicht
--  « Ausfallschicht … » (lib/woche.js:1102) ; die Person ist die EFFEKTIVE
--  (abgerechnet als, sonst gemeldet als — effektiveZelle) mit ihrer maId
--  (Zelle Index 5 bzw. 4) ; ohne maId : mitarbeiter über namens_schluessel.
--  BEANTWORTET : conf2[<wk>].schichten[b<bi>:t<d>:p<pi>].st ∈ {bestaetigt,
--  abgelehnt} ; oder — nur wenn conf2 keine Woche für die Person hat — die
--  alte Wochen-Bestätigung state:conf[<wk>] (Text « ts|quelle », leseLegacyConf).
--
-- QUELLEN : app_state state:wa, state:conf2, state:conf (wie 20261105040200 /
--  050100 state:dokumente lesen) — SECURITY DEFINER : die Lese-Projektion der
--  MA (droits-fuites, 20261106120000) betrifft diesen Lauf nicht.
--  Unlesbar → nichts (n°266), aber NIE still : event_log-Eintrag
--  « bestaetigung_erinnerung.quelle_unlesbar » und Zähler der letzten 7 Tage.
-- Notschalter ohne DDL : read_from["bestaetigung:erinnerung_server"] = "aus".
--
-- NICHT GEÄNDERT : erinnerungen_verarbeiten, die Tabelle zuweisungen, der
--  Client, glocke_senden, e6_glocke_setzen, der Takt (pg_cron
--  « ma-fristen-glocken »), kein Recht, keine Policy, KEINE Leserechte der MA.
--
-- ROLLBACK :
--   20261105050100 (Abschnitt ma_fristen_glocken) erneut ausführen ;
--   drop function if exists public.bestaetigung_erinnern(timestamptz);
-- Bank : src/__tests__/ma-erreichbarkeit/d4-bestaetigung-erinnerung-pglite.test.js
-- =============================================================================

create or replace function public.bestaetigung_erinnern(p_jetzt timestamptz default null)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_jetzt timestamptz := coalesce(p_jetzt, now());
  v_heute date := (coalesce(p_jetzt, now()) at time zone 'Europe/Berlin')::date;
  v_stunde int := extract(hour from (coalesce(p_jetzt, now()) at time zone 'Europe/Berlin'))::int;
  v_wa jsonb; v_conf2 jsonb; v_conf jsonb;
  v_frist numeric; v_intervall numeric;
  x record; r jsonb; v_basis text; v_stufe int; v_std numeric; v_n int; v_grund text;
  v_personen int := 0; v_erinnert int := 0; v_unver int := 0; v_zurueck int := 0; v_ohne_ma int := 0;
begin
  if coalesce((select c.value ->> 'bestaetigung:erinnerung_server' from public.app_config c where c.key = 'read_from'), 'an') = 'aus' then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if v_stunde < 7 or v_stunde >= 21 then
    return jsonb_build_object('lauf', 'nacht', 'stunde', v_stunde);
  end if;
  begin
    select a.value::jsonb into strict v_wa from public.app_state a where a.key = 'state:wa';
    if jsonb_typeof(v_wa) <> 'object' then raise exception 'state:wa ist kein Objekt'; end if;
    select coalesce((select a.value::jsonb from public.app_state a where a.key = 'state:conf2'), '{}'::jsonb) into v_conf2;
    if jsonb_typeof(v_conf2) <> 'object' then raise exception 'state:conf2 ist kein Objekt'; end if;
    select coalesce((select a.value::jsonb from public.app_state a where a.key = 'state:conf'), '{}'::jsonb) into v_conf;
    if jsonb_typeof(v_conf) <> 'object' then v_conf := '{}'::jsonb; end if;
  exception when others then
    -- Coordination 06.11 : une source illisible n'est JAMAIS silencieuse — elle
    -- est journalisée (event_log, typ bestaetigung_erinnerung.quelle_unlesbar)
    -- et comptée (les 7 derniers jours, rendus avec le lauf).
    v_grund := left(sqlerrm, 300);
    perform public.log_event('bestaetigung_erinnerung.quelle_unlesbar', 'app_state', null,
      jsonb_build_object('grund', v_grund, 'stunde', v_stunde));
    return jsonb_build_object('lauf', 'quelle_unlesbar', 'grund', v_grund, 'journalisiert', true,
      'unlesbar_7_tage', (select count(*)::int from public.event_log e
                           where e.typ = 'bestaetigung_erinnerung.quelle_unlesbar' and e.am >= now() - interval '7 days'));
  end;
  select coalesce((select (c.value #>> '{}')::numeric from public.app_config c where c.key = 'deadline_bestaetigung_h'), 24) into v_frist;
  select coalesce((select (c.value #>> '{}')::numeric from public.app_config c where c.key = 'erinnerung_stufen_intervall_h'), 12) into v_intervall;

  perform set_config('josan.intern', 'on', true);
  -- ① die offenen Schichten ab heute, je (Woche, Person) — mit ihrer Sendezeit
  for x in
    with zellen as (
      select pw.tag, pb.block_index bi, s.wochentag d, z.zeilen_index pi,
             coalesce(pw.monday, (public.kv_ts(pw.kopf ->> 'monday') at time zone 'Europe/Berlin')::date) + s.wochentag as datum,
             nullif(btrim(coalesce(z.roh ->> 2, '')), '') ab, nullif(btrim(coalesce(z.roh ->> 1, '')), '') gm,
             nullif(btrim(coalesce(z.roh ->> 5, '')), '') ma_ab, nullif(btrim(coalesce(z.roh ->> 4, '')), '') ma_gm
        from public.plan_wochen pw
        join public.plan_bloecke pb on pb.woche_id = pw.id
        join public.schichten s on s.block_id = pb.id
        join public.schicht_zeilen z on z.schicht_id = s.id
       where pw.deleted_at is null and coalesce(s.belegt, true)
         and jsonb_typeof(s.roh) = 'array' and jsonb_typeof(z.roh) = 'array'
         and (btrim(coalesce(s.roh ->> 0, '')) <> '' or btrim(coalesce(s.roh ->> 1, '')) <> '' or btrim(coalesce(s.roh ->> 2, '')) <> '')
         and btrim(coalesce(s.roh ->> 6, '')) <> 'Storniert'
         and btrim(coalesce(s.roh ->> 6, '')) !~* '^Ausfallschicht'
    ), eff as (
      select tag, bi, d, pi, datum, coalesce(ab, gm) as name,
             case when ab is not null then ma_ab else ma_gm end as ma_id,
             tag || '_' || public.namens_schluessel(coalesce(ab, gm)) as wk
        from zellen where coalesce(ab, gm) is not null and datum is not null
    ), offen as (
      select e.* from eff e
       where e.datum >= v_heute
         and public.kv_ts(v_wa ->> e.wk) is not null
         and coalesce(v_conf2 #>> array[e.wk, 'schichten', 'b' || e.bi || ':t' || e.d || ':p' || e.pi, 'st'], 'offen')
             not in ('bestaetigt', 'abgelehnt')
         and not coalesce(not (v_conf2 ? e.wk) and jsonb_typeof(v_conf -> e.wk) = 'string' and btrim(v_conf ->> e.wk) <> '', false)
    )
    select o.tag, o.wk, min(o.name) as name, count(*)::int as n,
           public.kv_ts(v_wa ->> o.wk) as gesendet,
           coalesce(max(o.ma_id),
             (select m.source_key from public.mitarbeiter m
               where m.deleted_at is null and public.namens_schluessel(m.name) = public.namens_schluessel(min(o.name))
                 and coalesce(m.source_key, '') <> '' limit 1)) as ma_id
      from offen o group by o.tag, o.wk
  loop
    v_personen := v_personen + 1;
    if x.ma_id is null then v_ohne_ma := v_ohne_ma + 1; continue; end if;
    v_basis := 'bestaetigung-erinnerung:' || x.tag || ':' || x.ma_id || ':';
    -- neu gesendet : Erinnerungen von vor der Sendezeit zurück
    update public.notifications n set zurueckgezogen_am = now()
     where n.zurueckgezogen_am is null and n.quelle_id like v_basis || '%' and n.created_at < x.gesendet;
    get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
    v_std := extract(epoch from (v_jetzt - x.gesendet)) / 3600.0;
    v_stufe := case when v_std >= v_frist + v_intervall then 2 when v_std >= v_frist then 1 else 0 end;
    if v_stufe = 0 then continue; end if;
    r := public.e6_glocke_setzen('ma:' || x.ma_id, v_basis || v_stufe, 'bestaetigung_erinnerung', 'wichtig',
           case when v_stufe = 2 then 'Letzte Erinnerung: Schicht bestätigen' else 'Erinnerung: Schicht bestätigen' end,
           case when x.n = 1 then 'Eine Schicht wartet noch auf deine Bestätigung — bitte im Plan bestätigen oder ablehnen.'
                else x.n || ' Schichten warten noch auf deine Bestätigung — bitte im Plan bestätigen oder ablehnen.' end,
           jsonb_build_object('tab', 'plan', 'weekTag', x.tag),
           jsonb_build_object('erinnerung', v_stufe, 'offen', x.n));
    v_erinnert := v_erinnert + (r ->> 'geschrieben')::int;
    v_unver := v_unver + (r ->> 'unveraendert')::int;
    perform set_config('josan.intern', 'on', true);
    if v_stufe = 2 then
      update public.notifications n set zurueckgezogen_am = now()
       where n.zurueckgezogen_am is null and n.quelle_id = v_basis || '1';
      get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
    end if;
  end loop;

  -- ② erledigt : lebende Erinnerungen, deren (Woche, Person) keine offene Schicht mehr hat
  update public.notifications n set zurueckgezogen_am = now()
   where n.zurueckgezogen_am is null and n.typ = 'bestaetigung_erinnerung'
     and n.quelle_id like 'bestaetigung-erinnerung:%'
     and not exists (
       select 1
         from public.plan_wochen pw
         join public.plan_bloecke pb on pb.woche_id = pw.id
         join public.schichten s on s.block_id = pb.id
         join public.schicht_zeilen z on z.schicht_id = s.id
        where pw.deleted_at is null and coalesce(s.belegt, true)
          and n.quelle_id like 'bestaetigung-erinnerung:' || pw.tag || ':%'
          and jsonb_typeof(s.roh) = 'array' and jsonb_typeof(z.roh) = 'array'
          and (btrim(coalesce(s.roh ->> 0, '')) <> '' or btrim(coalesce(s.roh ->> 1, '')) <> '' or btrim(coalesce(s.roh ->> 2, '')) <> '')
          and btrim(coalesce(s.roh ->> 6, '')) <> 'Storniert'
          and btrim(coalesce(s.roh ->> 6, '')) !~* '^Ausfallschicht'
          and coalesce(pw.monday, (public.kv_ts(pw.kopf ->> 'monday') at time zone 'Europe/Berlin')::date) + s.wochentag >= v_heute
          and n.an = 'ma:' || coalesce(
                case when nullif(btrim(coalesce(z.roh ->> 2, '')), '') is not null then nullif(btrim(coalesce(z.roh ->> 5, '')), '')
                     else nullif(btrim(coalesce(z.roh ->> 4, '')), '') end,
                (select m.source_key from public.mitarbeiter m where m.deleted_at is null
                   and public.namens_schluessel(m.name) = public.namens_schluessel(coalesce(nullif(btrim(coalesce(z.roh ->> 2, '')), ''), nullif(btrim(coalesce(z.roh ->> 1, '')), '')))
                   and coalesce(m.source_key, '') <> '' limit 1))
          and public.kv_ts(v_wa ->> (pw.tag || '_' || public.namens_schluessel(coalesce(nullif(btrim(coalesce(z.roh ->> 2, '')), ''), nullif(btrim(coalesce(z.roh ->> 1, '')), ''))))) is not null
          and coalesce(v_conf2 #>> array[pw.tag || '_' || public.namens_schluessel(coalesce(nullif(btrim(coalesce(z.roh ->> 2, '')), ''), nullif(btrim(coalesce(z.roh ->> 1, '')), ''))),
                       'schichten', 'b' || pb.block_index || ':t' || s.wochentag || ':p' || z.zeilen_index, 'st'], 'offen')
              not in ('bestaetigt', 'abgelehnt'));
  get diagnostics v_n = row_count; v_zurueck := v_zurueck + v_n;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'personen', v_personen, 'erinnert', v_erinnert,
    'unveraendert', v_unver, 'zurueckgezogen', v_zurueck, 'ohne_ma', v_ohne_ma);
end $$;
revoke all on function public.bestaetigung_erinnern(timestamptz) from public, anon, authenticated;
comment on function public.bestaetigung_erinnern(timestamptz) is
  'LAUF 4 · D4 (06.11.2026) : Erinnerung an offene Schicht-Bestätigungen aus den echten Daten (state:wa, state:conf2, Plan-Tabellen) — Stufe 1 ab deadline_bestaetigung_h, Stufe 2 ab + erinnerung_stufen_intervall_h, höchstens zwei, nie nachts (07–21 Berlin), Rückzug sobald beantwortet. Notschalter : read_from["bestaetigung:erinnerung_server"] = "aus".';

-- ---------------------------------------------------------------------------
-- Der Takt : ma_fristen_glocken mit einem fünften Block (sonst unverändert)
-- ---------------------------------------------------------------------------
create or replace function public.ma_fristen_glocken(p_heute date default null)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare z jsonb := '{}'::jsonb; j jsonb;
begin
  begin j := public.dok_ablauf_ma_glocken(p_heute); z := z || jsonb_build_object('dokumente', j);
  exception when others then z := z || jsonb_build_object('dokumente', jsonb_build_object('lauf', 'fehler', 'grund', left(sqlerrm, 300))); end;
  begin j := public.uw_faellig_glocken(p_heute); z := z || jsonb_build_object('unterweisung', j);
  exception when others then z := z || jsonb_build_object('unterweisung', jsonb_build_object('lauf', 'fehler', 'grund', left(sqlerrm, 300))); end;
  begin j := public.ln_unterschrift_erinnern(p_heute); z := z || jsonb_build_object('ln_unterschrift', j);
  exception when others then z := z || jsonb_build_object('ln_unterschrift', jsonb_build_object('lauf', 'fehler', 'grund', left(sqlerrm, 300))); end;
  begin j := public.ln_unterschrift_fehlt_erinnern(p_heute); z := z || jsonb_build_object('ln_unterschrift_fehlt', j);
  exception when others then z := z || jsonb_build_object('ln_unterschrift_fehlt', jsonb_build_object('lauf', 'fehler', 'grund', left(sqlerrm, 300))); end;
  -- LAUF 4 · D4 : p_heute (Bank, Nachlauf) → 08:00 Berlin dieses Tages ; sonst jetzt.
  begin j := public.bestaetigung_erinnern(case when p_heute is null then null
                                               else (p_heute::timestamp + time '08:00') at time zone 'Europe/Berlin' end);
    z := z || jsonb_build_object('bestaetigung', j);
  exception when others then z := z || jsonb_build_object('bestaetigung', jsonb_build_object('lauf', 'fehler', 'grund', left(sqlerrm, 300))); end;
  return z;
end $$;
revoke all on function public.ma_fristen_glocken(date) from public, anon, authenticated;
comment on function public.ma_fristen_glocken(date) is
  'AUD E6 (05.11.2026) : die tägliche Aufgabe der Mitarbeiter-Fristen-Glocken — Dokument läuft ab (dok-ablauf-ma), Unterweisung fällig (uw-faellig), LN-Erinnerung (ln-zur-unterschrift:…:erinnerung), Erinnerung « Unterschrift fehlt » (ln-unterschrift:…:erinnerung, 20261105050100), Erinnerung Schicht-Bestätigung (bestaetigung-erinnerung:…, LAUF 4 · D4, 20261106120600). Jeder Lauf in eigenem Block, jeder mit Notschalter.';
