-- =============================================================================
-- AUDIT 04.11.2026 · AUD-BACK-G6-004 / 010 / 011 / 015 / 016 / 033 — WARNLISTEN
-- STATT STILLER DATEN, UND DIE PFLEGE, DIE NIEMAND ANGELEGT HATTE.
-- =============================================================================
-- BEFUND (Staging, nur lesend, 04.11.2026) :
--  · G6-004 : 9 überlappende Paare (gleiche Person, gleicher Tag, Zeiten
--    überschneiden sich), 13 Person × Tag mehrfach — keine Prüfung im Server ;
--  · G6-011 : zwei AKTIVE Fiches gleichen Namens ; 64 aktiv = false ohne
--    Austrittsdatum ;
--  · G6-010 : profiles.mitarbeiter_id ohne Fiche 2, konversationen.mitarbeiter_id
--    verwaist 6, nachrichten.von_ma_id verwaist 5 ; unterkunft_kandidaten /
--    unterkunft_entscheidungen.mitarbeiter_id (uuid) ohne Fremdschlüssel ;
--  · G6-015 : 260 FKs ohne Index — keine der langsamen Abfragen (pss-obj) hängt
--    an einem davon ; die Tabellen sind klein (max 2 702 Zeilen) ;
--  · G6-016 : schicht_zeilen nie analysiert (n_live_tup 182 bei 2 702),
--    event_log (partitioniert) wird von autovacuum nie analysiert ;
--  · G6-033 : Partitionen von event_log bis 2027-06, kein Auftrag legt neue an
--    — ab 01.07.2027 fiele alles in event_log_default.
--
-- WAS (keine bestehende Zeile wird geändert) :
--  ① public.plan_ueberschneidungen(p_von, p_bis) — plan.select : die Paare
--     (gleiche gemeldete Person, gleicher Tag, Zeiten überschneiden sich ;
--     Nachtschicht über Mitternacht gerechnet ; stornierte ausgenommen) und die
--     Person × Tag mit mehr als einer Zeile. Nur ids. Für System-Health / den
--     Planer : eine WARNUNG, keine Sperre (der Plan erlaubt Doppel bewusst, z. B.
--     zwei Kästen am selben Tag ; eine Sperre bräche bestehende Wochen).
--  ② public.stammdaten_warnliste() — mitarbeiter.select : aktive Namens-
--     Dubletten (Gruppen von source_keys) und inaktive Fiches ohne Austritt.
--     Kein Partial-Unique-Index : die eine bestehende Dublette bräche ihn ; die
--     Zusammenführung bleibt ein Entscheid (scripts/staging/mitarbeiter-
--     zusammenfuehren.mjs).
--  ③ public.verwaiste_verweise() — sonder.vollzugriff : Zahlen und bis 50 ids
--     je Art (Profile ohne Fiche, Konversationen / Nachrichten ohne Fiche,
--     aktive Profile ausgetretener Fiches).
--     Fremdschlüssel NOT VALID (prüfen nur neue Schreibungen, bestehende Waisen
--     bleiben sichtbar in ③) : unterkunft_kandidaten.mitarbeiter_id,
--     unterkunft_entscheidungen.mitarbeiter_id → mitarbeiter(id) on delete set null.
--  ④ Indizes nur, wo eine Abfrage oder Kaskade des Plans sie braucht :
--     bestaetigung_erinnerungen(woche_id), bestaetigung_erinnerungen
--     (mitarbeiter_id), whatsapp_rueckmeldungen(woche_id) — Löschen einer Woche
--     (Kaskade / set null) ; profiles(mitarbeiter_uuid), psa_quittungen
--     (mitarbeiter_id), fahrzeuge(aktueller_mitarbeiter_id) — Zusammenführen /
--     Löschen einer Fiche. NICHT die 260 blind.
--  ⑤ Statistik : schichten, schicht_zeilen, plan_bloecke analysieren früher
--     (autovacuum_analyze_scale_factor 0.02, threshold 50) ; einmal analyze jetzt.
--  ⑥ public.audit_g6_event_log_pflege(p_monate) : legt die Partitionen der
--     nächsten p_monate Monate an (event_log_partition_anlegen, je Monat
--     gefangen) und analysiert event_log ; cron 'g6-event-log-pflege' täglich
--     04:37 UTC. Einmal jetzt.
--
-- NICHT GEÄNDERT : keine Policy, kein Recht, keine Datenzeile ; die Prüfung des
--  Planers im Client bleibt.
--
-- ROLLBACK : select cron.unschedule('g6-event-log-pflege');
--   drop function if exists public.audit_g6_event_log_pflege(int);
--   drop function if exists public.plan_ueberschneidungen(date, date);
--   drop function if exists public.stammdaten_warnliste();
--   drop function if exists public.verwaiste_verweise();
--   alter table public.unterkunft_kandidaten drop constraint if exists unterkunft_kandidaten_mitarbeiter_fk;
--   alter table public.unterkunft_entscheidungen drop constraint if exists unterkunft_entscheidungen_mitarbeiter_fk;
--   drop index if exists public.g6_bestaetigung_erinnerungen_woche_idx, public.g6_bestaetigung_erinnerungen_ma_idx,
--     public.g6_whatsapp_rueckmeldungen_woche_idx, public.g6_profiles_mitarbeiter_uuid_idx,
--     public.g6_psa_quittungen_ma_idx, public.g6_fahrzeuge_aktueller_ma_idx;
--   alter table public.schichten reset (autovacuum_analyze_scale_factor, autovacuum_analyze_threshold); (ebenso schicht_zeilen, plan_bloecke)
-- Bank : src/__tests__/audit-g6/g6-warnlisten-pflege-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.plan_ueberschneidungen(p_von date, p_bis date)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v jsonb;
begin
  if not public.authorize('plan.select') then
    raise exception 'Keine Berechtigung (plan.select)' using errcode = '42501';
  end if;
  with z as (
    select z.id zeile, z.gemeldet_mitarbeiter_id ma, s.id schicht, s.datum,
           case when s.von is not null and s.bis is not null then
             tsrange(s.datum + s.von, s.datum + s.bis + case when s.bis <= s.von then interval '1 day' else interval '0' end)
           end zeit
      from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id
     where z.gemeldet_mitarbeiter_id is not null
       and s.datum between p_von and p_bis
       and s.status is distinct from 'storniert'
  )
  select jsonb_build_object(
    'paare', coalesce((select jsonb_agg(jsonb_build_object('mitarbeiter_id', a.ma, 'datum', a.datum,
                         'zeile_a', a.zeile, 'zeile_b', b.zeile, 'schicht_a', a.schicht, 'schicht_b', b.schicht)
                         order by a.datum, a.ma)
                         from z a join z b on a.ma = b.ma and a.datum = b.datum and a.zeile < b.zeile
                        where a.zeit && b.zeit), '[]'::jsonb),
    'mehrfach_am_tag', coalesce((select jsonb_agg(jsonb_build_object('mitarbeiter_id', ma, 'datum', datum, 'zeilen', n) order by datum, ma)
                         from (select ma, datum, count(*) n from z group by 1, 2 having count(*) > 1) x), '[]'::jsonb))
    into v;
  return v;
end $$;
revoke all on function public.plan_ueberschneidungen(date, date) from public, anon;
grant execute on function public.plan_ueberschneidungen(date, date) to authenticated, service_role;
comment on function public.plan_ueberschneidungen(date, date) is
  'AUD-BACK-G6-004 (04.11.2026) : Warnliste — gleiche Person, gleicher Tag, überlappende Zeiten (nur ids).';

-- ② ---------------------------------------------------------------------------
create or replace function public.stammdaten_warnliste()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v jsonb;
begin
  if not public.authorize('mitarbeiter.select') then
    raise exception 'Keine Berechtigung (mitarbeiter.select)' using errcode = '42501';
  end if;
  select jsonb_build_object(
    'aktive_dubletten', coalesce((select jsonb_agg(g.keys order by g.keys) from (
        select array_agg(coalesce(m.source_key, m.id::text) order by m.created_at) keys
          from public.mitarbeiter m
         where coalesce(m.aktiv, true) and m.deleted_at is null and btrim(coalesce(m.name, '')) <> ''
         group by public.namens_schluessel(m.name) having count(*) > 1) g), '[]'::jsonb),
    'inaktiv_ohne_austritt', coalesce((select jsonb_agg(coalesce(m.source_key, m.id::text) order by m.source_key)
         from public.mitarbeiter m
        where m.aktiv = false and m.austritt is null and m.deleted_at is null), '[]'::jsonb))
    into v;
  return v;
end $$;
revoke all on function public.stammdaten_warnliste() from public, anon;
grant execute on function public.stammdaten_warnliste() to authenticated, service_role;
comment on function public.stammdaten_warnliste() is
  'AUD-BACK-G6-011 (04.11.2026) : Warnliste — aktive Namens-Dubletten, inaktive Fiches ohne Austritt (nur ids).';

-- ③ ---------------------------------------------------------------------------
create or replace function public.verwaiste_verweise()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v jsonb;
begin
  if not public.authorize('sonder.vollzugriff') then
    raise exception 'Keine Berechtigung (sonder.vollzugriff)' using errcode = '42501';
  end if;
  with fiche as (
    select m.source_key k from public.mitarbeiter m where m.deleted_at is null and m.source_key is not null
    union select 'ma:' || m.source_key from public.mitarbeiter m where m.deleted_at is null and m.source_key is not null
    union select m.id::text from public.mitarbeiter m where m.deleted_at is null
  ), art as (
    select 'profiles.mitarbeiter_id' art, p.id::text ref from public.profiles p
     where nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') is not null
       and not exists (select 1 from fiche f where f.k = p.mitarbeiter_id or 'ma:' || f.k = p.mitarbeiter_id)
    union all
    select 'konversationen.mitarbeiter_id', k.id::text from public.konversationen k
     where nullif(btrim(coalesce(k.mitarbeiter_id, '')), '') is not null
       and not exists (select 1 from fiche f where f.k = k.mitarbeiter_id)
    union all
    select 'nachrichten.von_ma_id', n.id::text from public.nachrichten n
     where nullif(btrim(coalesce(n.von_ma_id, '')), '') is not null
       and not exists (select 1 from fiche f where f.k = n.von_ma_id)
    union all
    select 'profil_aktiv_fiche_ausgetreten', p.id::text from public.profiles p join public.mitarbeiter m on m.id = p.mitarbeiter_uuid
     where p.aktiv is not false and p.role = 'mitarbeiter' and m.aktiv = false and m.deleted_at is null
  )
  select coalesce(jsonb_object_agg(a.art, jsonb_build_object('anzahl', a.n, 'ids', a.ids)), '{}'::jsonb) into v
    from (select art, count(*) n, (array_agg(ref order by ref))[1:50] ids from art group by art) a;
  return v;
end $$;
revoke all on function public.verwaiste_verweise() from public, anon;
grant execute on function public.verwaiste_verweise() to authenticated, service_role;
comment on function public.verwaiste_verweise() is
  'AUD-BACK-G6-010 (04.11.2026) : Weichverweise ohne Ziel (Zahlen, bis 50 ids je Art).';

do $$
begin
  if to_regclass('public.unterkunft_kandidaten') is not null
     and not exists (select 1 from pg_constraint where conname = 'unterkunft_kandidaten_mitarbeiter_fk') then
    alter table public.unterkunft_kandidaten add constraint unterkunft_kandidaten_mitarbeiter_fk
      foreign key (mitarbeiter_id) references public.mitarbeiter(id) on delete set null not valid;
  end if;
  if to_regclass('public.unterkunft_entscheidungen') is not null
     and not exists (select 1 from pg_constraint where conname = 'unterkunft_entscheidungen_mitarbeiter_fk') then
    alter table public.unterkunft_entscheidungen add constraint unterkunft_entscheidungen_mitarbeiter_fk
      foreign key (mitarbeiter_id) references public.mitarbeiter(id) on delete set null not valid;
  end if;
end $$;

-- ④ ---------------------------------------------------------------------------
create index if not exists g6_bestaetigung_erinnerungen_woche_idx on public.bestaetigung_erinnerungen (woche_id);
create index if not exists g6_bestaetigung_erinnerungen_ma_idx on public.bestaetigung_erinnerungen (mitarbeiter_id);
create index if not exists g6_whatsapp_rueckmeldungen_woche_idx on public.whatsapp_rueckmeldungen (woche_id);
create index if not exists g6_profiles_mitarbeiter_uuid_idx on public.profiles (mitarbeiter_uuid);
create index if not exists g6_psa_quittungen_ma_idx on public.psa_quittungen (mitarbeiter_id);
create index if not exists g6_fahrzeuge_aktueller_ma_idx on public.fahrzeuge (aktueller_mitarbeiter_id);

-- ⑤ ---------------------------------------------------------------------------
alter table public.schichten set (autovacuum_analyze_scale_factor = 0.02, autovacuum_analyze_threshold = 50);
alter table public.schicht_zeilen set (autovacuum_analyze_scale_factor = 0.02, autovacuum_analyze_threshold = 50);
alter table public.plan_bloecke set (autovacuum_analyze_scale_factor = 0.02, autovacuum_analyze_threshold = 50);
analyze public.schichten;
analyze public.schicht_zeilen;
analyze public.plan_bloecke;

-- ⑥ ---------------------------------------------------------------------------
create or replace function public.audit_g6_event_log_pflege(p_monate int default 7)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  i int;
  v_monat date;
  v_neu int := 0;
  v_fehler int := 0;
begin
  for i in 0..greatest(coalesce(p_monate, 7), 0) loop
    v_monat := (date_trunc('month', now() at time zone 'Europe/Berlin') + make_interval(months => i))::date;
    if to_regclass(format('public.event_log_%s', to_char(v_monat, 'YYYY_MM'))) is not null then continue; end if;
    begin
      perform public.event_log_partition_anlegen(v_monat);
      v_neu := v_neu + 1;
    exception when others then
      v_fehler := v_fehler + 1;   -- z. B. Zeilen dieses Monats schon in event_log_default
      raise notice 'event_log Partition % : %', to_char(v_monat, 'YYYY-MM'), sqlerrm;
    end;
  end loop;
  analyze public.event_log;
  return jsonb_build_object('neu', v_neu, 'fehler', v_fehler);
end $$;
revoke all on function public.audit_g6_event_log_pflege(int) from public, anon, authenticated;
grant execute on function public.audit_g6_event_log_pflege(int) to service_role;

select cron.schedule('g6-event-log-pflege', '37 4 * * *', 'select public.audit_g6_event_log_pflege()');
select public.audit_g6_event_log_pflege();
