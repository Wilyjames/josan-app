-- =============================================================================
-- B-07 · K1E-03 · C15 · TÜR E22/38-14 — `using (true)`: STRUKTURTABELLEN UND
-- betriebsdaten_zaehlen() NUR FÜR DISPO-SITZUNGEN. Schalter `e22_14`,
-- Standard AUS.
-- =============================================================================
-- Entscheid: docs/INHABER-ENTSCHEIDE/K1-ENTSCHEIDE-2026-10-31.md, K1E-03 (b)
-- („E22/38-14: `using (true)` auf `role_permissions`, `rechte_katalog`
-- usw."), K4-E22 (LUECKEN-STAND.md:259, „a) gebündelt, anon zuerst").
-- Befund 38-14: 16 Tabellen tragen eine SELECT-Policy `using (true)` für
-- authenticated (gemessen in PGlite, alle Migrationen) ; jedes Konto, auch ein
-- MA, liest sie ganz, und betriebsdaten_zaehlen() gibt jedem Konto die
-- Zeilenzahl jeder Betriebstabelle. Risiko laut Audit: gering, Strukturwissen.
-- Der Vorschlag des Audits: „belassen, weil der Client die Matrix braucht,
-- oder auf Dispo begrenzen".
--
-- WO: je Tabelle EINE NEUE Policy `as restrictive for select` — eine
-- restriktive Policy kann nur wegnehmen, nie geben ; keine bestehende Policy
-- wird geändert. Dazu betriebsdaten_zaehlen(): die Fassung 20260912270000
-- wörtlich, mit EINER ersten Prüfung nach `begin`.
-- WER: zu ist nur eine Sitzung mit JWT (nicht service_role), die keine
-- Dispo-Sitzung ist (app_state_drole() in app_state_dispo_profil, wie E18) —
-- also der MA und Konten ohne Profil. Ohne Anmeldung (Migration, Saat,
-- Werksreset als service), service_role und jede Dispo-Sitzung: wie heute.
-- SCHALTER AUS (Standard): c15_e22_14_zu() ist false — alles wie heute.
-- SCHALTER EIN, NUR ENTZUG, für die Tabellen OHNE Leser im Client (gemessen:
-- kein Treffer in src/ und supabase/functions):
--   ansicht_rechte, anzeige_standard, plan_spalten_rechte, profilbilder,
--   statistik_wirtschaftsregeln, verlauf_domaene_recht ; und
--   betriebsdaten_zaehlen() (Leser: src/lib/backup.js, Werksreset/Sicherung).
-- ENTSCHIEDEN — BLEIBEN OFFEN (nichts entfernt, Grund gemessen im Code):
--   role_permissions, rechte_katalog: src/lib/rechte.js lädt Matrix und
--     Katalog in JEDER Sitzung ; maMeldung.js braucht die Zeilen fremder
--     Rollen (schreiben.plan) ; ohne Katalog fiele ein ganz entzogenes Recht im
--     Client auf den Code-Standard zurück (rechteSpeicher.js liveRollen) —
--     eine Sperre gäbe dort also Sicht, statt sie zu nehmen.
--   fahrzeuge, fahrgemeinschaft_regeln, unterkunft_regeln, app_config,
--   dokument_typen, ln_ablehnungsgruende, divergenz_marken, tabellen_klassen:
--     Leser im Client (Fahrgemeinschaft, Kraftstoff, Unterkunft, Konfiguration,
--     Verwaltung, LN, Diagnose, Dokument-Ablage).
--
-- VOR DEM UMLEGEN: der MA liest die sechs Tabellen nicht mehr (0 Zeilen) und
-- betriebsdaten_zaehlen() antwortet ihm 42501.
--
-- Rejouable : create if not exists, on conflict do nothing, create or
-- replace, drop policy if exists (eigener Name).
-- Banc : src/__tests__/rechte/c15/c15-e22-14-struktur-nur-dispo-pglite.test.js.
--
-- ROLLBACK :
--   update public.app_state_c15_schalter set scharf = false where tuer = 'e22_14';
--   (oder je Tabelle: drop policy if exists c15_e22_14_nur_dispo on public.<tabelle> ;
--    betriebsdaten_zaehlen aus 20260912270000 neu einspielen.)
-- =============================================================================

-- ─────────────────────────────────────────────────────────────────────────────
--  C15 · DIE SCHALTERTAFEL (gleich in jeder C15-Tür-Migration, rejouierbar).
--  Eine Zeile je Tür, Standard AUS. Keine Zeile heißt AUS. Umlegen nur der
--  Inhaber oder die Deploy-Sitzung mit seiner Bestätigung (K1E-03), per SQL :
--    update public.app_state_c15_schalter set scharf = true where tuer = '<tür>';
--  Wie app_state_c12_schalter : kein Client liest oder schreibt die Tafel.
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.app_state_c15_schalter (
  tuer   text primary key check (tuer ~ '^e[0-9]{2}(_[0-9]{2})?$'),
  scharf boolean not null default false,
  notiz  text
);
alter table public.app_state_c15_schalter enable row level security;
revoke all on public.app_state_c15_schalter from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('app_state_c15_schalter', 'system',
   'B-07 K1E-03 C15 (31.10.2026) : die Scharf-Schalter der neun Server-Tueren, eine Zeile je Tuer, Standard AUS. '
   'Ein Systemzustand wie app_state_c12_schalter, nie von einer Werksreset geloescht : entschaerfen ist eine Geste, keine Reinigung.',
   null)
on conflict (tabelle) do nothing;

create or replace function public.c15_tuer_zu(p_tuer text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select s.scharf from public.app_state_c15_schalter s where s.tuer = p_tuer), false);
$$;
revoke all on function public.c15_tuer_zu(text) from public, anon;
grant execute on function public.c15_tuer_zu(text) to authenticated, service_role;

insert into public.app_state_c15_schalter (tuer, scharf, notiz) values
  ('e22_14', false, 'C15 E22/38-14 : ansicht_rechte, anzeige_standard, plan_spalten_rechte, profilbilder, statistik_wirtschaftsregeln, verlauf_domaene_recht und betriebsdaten_zaehlen() nur fuer Dispo-Sitzungen. '
          'EIN entzieht dem MA (und Konten ohne Profil) diese Lesungen ; Dispo, service und ohne Anmeldung unveraendert ; role_permissions, rechte_katalog, fahrzeuge u.a. bleiben offen (Client braucht sie) ; nur Entzug, kein Zugewinn. Standard AUS.')
on conflict (tuer) do nothing;

-- Ist die Tür für DIESE Sitzung zu? false bei AUS, ohne JWT, service_role, Dispo.
create or replace function public.c15_e22_14_zu()
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_drole  text;
begin
  if not public.c15_tuer_zu('e22_14') then return false; end if;
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return false; end if;
  v_drole := public.app_state_drole();
  return not (v_drole is not null and exists (select 1 from public.app_state_dispo_profil d where d.drole = v_drole));
end;
$$;
revoke all on function public.c15_e22_14_zu() from public, anon;
grant execute on function public.c15_e22_14_zu() to authenticated, service_role;

do $do$
declare t text;
begin
  foreach t in array array['ansicht_rechte', 'anzeige_standard', 'plan_spalten_rechte', 'profilbilder',
                           'statistik_wirtschaftsregeln', 'verlauf_domaene_recht'] loop
    if to_regclass('public.' || t) is null then
      raise notice 'C15 E22/38-14 : Tabelle % fehlt in dieser Welt', t;
      continue;
    end if;
    execute format('drop policy if exists c15_e22_14_nur_dispo on public.%I', t);
    execute format('create policy c15_e22_14_nur_dispo on public.%I as restrictive for select to authenticated using (not public.c15_e22_14_zu())', t);
  end loop;
end
$do$;

-- Die Fassung 20260912270000, mit EINER ersten Prüfung nach `begin`.
create or replace function public.betriebsdaten_zaehlen()
returns jsonb
language plpgsql
stable
security definer set search_path = public, pg_temp
as $$
declare
  r record; n bigint; res jsonb := '{}'::jsonb; summe bigint := 0; fehlend text[];
begin
  if public.c15_e22_14_zu() then
    raise exception 'C15 E22/38-14 : betriebsdaten_zaehlen nur fuer Dispo-Sitzungen.' using errcode = '42501';
  end if;
  select coalesce(array_agg(c.relname order by c.relname), '{}')
    into fehlend
    from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
   where ns.nspname = 'public' and c.relkind in ('r','p') and not c.relispartition
     and not exists (select 1 from public.tabellen_klassen k where k.tabelle = c.relname);

  for r in select tabelle from public.tabellen_klassen
            where klasse in ('betrieb','gemischt') order by tabelle loop
    execute format('select count(*) from public.%I', r.tabelle) into n;
    if n > 0 then
      res := res || jsonb_build_object(r.tabelle, n);
      summe := summe + n;
    end if;
  end loop;

  return jsonb_build_object(
    'zeilen', summe,
    'tabellen', res,
    'ohne_klasse', to_jsonb(fehlend),
    'am', now());
end $$;
