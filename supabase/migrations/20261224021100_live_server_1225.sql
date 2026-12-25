-- =============================================================================
-- 20261224021100 · LE DIRECT, SERVER (25.12.2026, Z1) — WAS DER SERVER VON SELBST TUT, STEHT IM VERLAUF.
-- ORDRE DU CHEF, 25.12. : « Je veux voir tout ce qui se passe en temps réel dans l'application. »
-- ÉCRITE SEULEMENT : COORD la pose.
--   Gefunden : verlauf_schreiben (Abwesenheits-Abgleich, Stufe 4, Fenster-Lauf, Rappel, Ablage des Zwillings) schrieb ins Journal OHNE quelle_key « verlauf ». verlauf_seite liest
--   nur diese Marke : der Verlauf, das Band « Live » und die Stadt zeigten von alledem nichts. Ebenso Führerschein, Umbenennung, Abwesenheit aus dem Büro und die nächtlichen Löschungen.
--   ① verlauf_schreiben : dieselbe Zeile, dazu die Marke und die Angaben unter « details », wie die App sie schreibt (die Masken für Geld, Gesundheit und Lohnsatz lesen genau dort).
--   ② Zeilen mit eigener Marke : eine kurze Begleitzeile für den Verlauf. Die erste bleibt, wie sie ist (v2_selbst_faelle sucht nach ihrer Marke). Kein Kennzeichen, keine Nummer, kein Grund.
--      « Sicherheitsrisiko » steht unter « system » : nur wer alles liest, sieht es. Wie die Glocke, die es nur der Geschäftsführung sagt.
--   ③ Hinweise, Aufträge des Zwillings, Papierkorb nach Frist, Sicherung : je Transaktion und Art EINE Zeile mit der Anzahl, nur wenn kein Mensch angemeldet ist (auth.uid() leer).
--      Kein Name, kein Text, kein Betrag. Was ein Mensch auslöst, hat seine Zeile schon.
--   Ein Fehler des Journals hält nie auf, was der Server tut. Kein Recht, keine Policy, keine alte Zeile wird geändert.
-- SCHLÜSSEL : zwilling:live_1225 (der vom Signal, 022400). AUS : alles wie gestern. Noch einmal ausführbar.
-- INVERSE : supabase/rollback/20261224021100_live_server_1225_inverse.sql (geschriebene Zeilen bleiben)
-- CONTRÔLE (6) : select count(*) from pg_trigger where tgname like 'trg_96_live_server%' and not tgisinternal and tgparentid = 0;   -- ohne die Teiltabellen des Journals
-- BANC : src/modules/zwillingNeu/live/__tests__/live-server-1225-pglite.test.js
-- =============================================================================
create or replace function public.live_1225_an() returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:live_1225' from public.app_config where key = 'read_from'), '') = 'an' $$;
revoke all on function public.live_1225_an() from public, anon, authenticated;

-- ① ---------------------------------------------------------------------------
create or replace function public.verlauf_schreiben(p_aktion text, p_domaene text default 'app', p_akteur_name text default null, p_rolle text default null, p_ref text default null,
  p_vorher text default null, p_nachher text default null, p_grund text default null, p_datei_ids uuid[] default null, p_details jsonb default null, p_demo boolean default false, p_idempotenz_key text default null)
returns bigint language plpgsql security definer set search_path to 'public', 'pg_temp' as $$
declare v_id bigint; v_live boolean := public.live_1225_an() and p_aktion is distinct from 'planspiel_freigabe_geaendert';   -- diese Zeile schreibt die App schon (src/lib/liveSpur1225.js)
begin
  if p_idempotenz_key is not null then
    insert into public.event_idempotenz (idempotenz_key)
    values (p_idempotenz_key)
    on conflict do nothing;
    if not found then return null; end if;
  end if;

  insert into public.event_log
    (typ, domaene, aktion, akteur, akteur_name, rolle, ref_text,
     vorher, nachher, grund, datei_ids, payload, demo, idempotenz_key, quelle_key)
  values
    (coalesce(p_domaene, 'app') || '.' || p_aktion, p_domaene, p_aktion,
     auth.uid(), p_akteur_name, coalesce(p_rolle, public.jwt_rolle()), p_ref,
     p_vorher, p_nachher, p_grund, p_datei_ids,
     case when v_live then coalesce(p_details, '{}'::jsonb) || jsonb_build_object('details', coalesce(p_details, '{}'::jsonb)) else p_details end,
     coalesce(p_demo, false), p_idempotenz_key, case when v_live then 'verlauf' end)
  returning id into v_id;
  return v_id;
end $$;
revoke all on function public.verlauf_schreiben(text, text, text, text, text, text, text, text, uuid[], jsonb, boolean, text) from public, anon, authenticated;
grant execute on function public.verlauf_schreiben(text, text, text, text, text, text, text, text, uuid[], jsonb, boolean, text) to service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public.verlauf_begleitzeile() returns trigger language plpgsql security definer set search_path = '' as $$
declare v_dom text; v_name text := new.akteur_name; v_det jsonb := '{}'::jsonb; v_ref text;
begin
  if not public.live_1225_an() then return null; end if;
  begin
    v_dom := case new.aktion when 'sicherheitsrisiko_gemeldet' then 'system' when 'fuehrerschein_gesetzt' then 'verwaltung' when 'abwesenheit_erfasst' then 'antraege'
                             when 'profile_ausgetreten' then 'system' when 'antraege_umbenannt' then 'antraege' when 'sonstige_antraege_umbenannt' then 'antraege' else 'system' end;
    if new.payload ? 'mitarbeiterId' or new.payload ? 'maId' then v_det := jsonb_build_object('mitarbeiterId', coalesce(new.payload ->> 'mitarbeiterId', new.payload ->> 'maId')); v_ref := v_det ->> 'mitarbeiterId'; end if;
    if jsonb_typeof(new.payload -> 'anzahl') = 'number' then v_det := v_det || jsonb_build_object('anzahl', new.payload -> 'anzahl'); end if;
    if new.akteur is null then v_name := 'System'; elsif v_name is null then
      select coalesce(nullif(btrim(m.name), ''), nullif(btrim(p.name), '')) into v_name from public.profiles p left join public.mitarbeiter m on m.id = p.mitarbeiter_uuid where p.id = new.akteur; end if;
    insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, payload, demo, quelle_key)
    values (new.am, v_dom || '.' || new.aktion, v_dom, new.aktion, new.akteur, v_name, case when new.akteur is null then 'system' else new.rolle end, v_ref,
            jsonb_build_object('details', v_det), new.demo, 'verlauf');
  exception when others then null;
  end;
  return null;
end $$;
revoke all on function public.verlauf_begleitzeile() from public, anon, authenticated;
drop trigger if exists trg_96_live_server_begleit on public.event_log;
create trigger trg_96_live_server_begleit after insert on public.event_log for each row
  when (new.quelle_key is distinct from 'verlauf' and new.aktion in ('fuehrerschein_gesetzt', 'sicherheitsrisiko_gemeldet', 'abwesenheit_erfasst', 'antraege_umbenannt', 'sonstige_antraege_umbenannt',
                                                                   'profile_ausgetreten', 'aufbewahrung_purge', 'notifications_gelesen_purge', 'v2_lesejournal_purge'))
  execute function public.verlauf_begleitzeile();

-- ③ ---------------------------------------------------------------------------
-- zählen : am Ende jeder Anweisung ; schreiben : einmal, beim Abschluss der Transaktion
create or replace function public.live_server_zaehlen() returns trigger language plpgsql security definer set search_path = '' as $$
declare v jsonb; x record; v_pfad text[];
begin
  if auth.uid() is not null or not public.live_1225_an() then return null; end if;
  begin
    v := coalesce(nullif(current_setting('josan.live_server', true), '')::jsonb, '{}'::jsonb);
    for x in execute case tg_argv[0]
      when 'server_hinweise' then 'select left(typ, 60) k, count(*) n from neu group by 1'
      when 'server_auftraege' then case when tg_op = 'INSERT' then 'select status k, count(*) n from neu group by 1'
                                        else 'select n.status k, count(*) n from neu n join alt a on a.id = n.id where a.status is distinct from n.status group by 1' end
      when 'server_papierkorb' then 'select left(domaene, 60) k, count(*) n from neu group by 1'
      else 'select left(art::text, 60) k, count(*) n from neu group by 1' end
    loop
      v_pfad := array[tg_argv[0], x.k];
      v := jsonb_set(case when v ? tg_argv[0] then v else v || jsonb_build_object(tg_argv[0], '{}'::jsonb) end, v_pfad, to_jsonb(coalesce((v #>> v_pfad)::bigint, 0) + x.n));
    end loop;
    perform set_config('josan.live_server', v::text, true);
  exception when others then null;
  end;
  return null;
end $$;
create or replace function public.live_server_schreiben() returns trigger language plpgsql security definer set search_path = '' as $$
declare v jsonb; x record;
begin
  if coalesce(current_setting('josan.live_server', true), '') in ('', '{}') then return null; end if;   -- nichts gezählt, oder schon geschrieben
  begin
    v := current_setting('josan.live_server', true)::jsonb;
    perform set_config('josan.live_server', '', true);
    for x in select e.key k, e.value arten, (select sum(a.value::bigint) from jsonb_each_text(e.value) a) n from jsonb_each(v) e where e.value <> '{}'::jsonb loop
      insert into public.event_log (am, typ, domaene, aktion, akteur_name, rolle, nachher, payload, demo, quelle_key)
      values (now(), 'system.' || x.k, 'system', x.k, case when x.k = 'server_auftraege' then 'Zwilling' else 'System' end, 'system', x.n::text,
              jsonb_build_object('details', jsonb_build_object('anzahl', x.n, 'arten', x.arten)), false, 'verlauf');
    end loop;
  exception when others then null;
  end;
  return null;
end $$;
revoke all on function public.live_server_zaehlen() from public, anon, authenticated;
revoke all on function public.live_server_schreiben() from public, anon, authenticated;

do $$
declare x record;
begin
  for x in select * from (values ('notifications', 'server_hinweise'), ('zwilling_auftraege', 'server_auftraege'), ('papierkorb_verfallen', 'server_papierkorb'), ('sicherungen', 'server_sicherung')) t (tab, art) loop
    if to_regclass('public.' || x.tab) is null then continue; end if;
    execute format('drop trigger if exists trg_95_live_zaehlen on public.%I', x.tab);
    execute format('create trigger trg_95_live_zaehlen after insert on public.%I referencing new table as neu for each statement execute function public.live_server_zaehlen(%L)', x.tab, x.art);
    execute format('drop trigger if exists trg_96_live_server on public.%I', x.tab);
    execute format('create constraint trigger trg_96_live_server after insert on public.%I deferrable initially deferred for each row execute function public.live_server_schreiben()', x.tab);
  end loop;
  drop trigger if exists trg_95_live_zaehlen_neu on public.zwilling_auftraege;
  create trigger trg_95_live_zaehlen_neu after update on public.zwilling_auftraege referencing old table as alt new table as neu for each statement execute function public.live_server_zaehlen('server_auftraege');
  drop trigger if exists trg_96_live_server_neu on public.zwilling_auftraege;
  create constraint trigger trg_96_live_server_neu after update on public.zwilling_auftraege deferrable initially deferred for each row when (old.status is distinct from new.status) execute function public.live_server_schreiben();
end $$;
