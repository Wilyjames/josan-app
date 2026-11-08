-- =============================================================================
-- B-07 · K1E-03 · C15 · TÜR E22/38-12 (Befund 38-12) — DIE KI NUR MIT
-- ansicht.assistent. Schalter `e22_12`, Standard AUS.
-- =============================================================================
-- Entscheid: docs/INHABER-ENTSCHEIDE/K1-ENTSCHEIDE-2026-10-31.md, K1E-03 (b)
-- („E22/38-12: KI an ansicht.assistent"), K4-E22 (LUECKEN-STAND.md:259).
-- Befund 38-12 (supabase/functions/assistent-ki/index.ts:67-78): jedes aktive
-- Konto, auch ein MA, kann die KI rufen ; der Server prüft ansicht.assistent
-- nicht. Risiko: Kosten, keine Daten.
--
-- DIESE MIGRATION trägt nur die Schalter-Zeile (und die Tafel, gleicher Block
-- wie jede C15-Tür). Die Prüfung selbst sitzt in der Edge Function
-- assistent-ki: sie fragt `c15_tuer_zu('e22_12')` und, nur wenn EIN,
-- `hat_recht_fuer(uid, 'ansicht.assistent')` (wie konfig/backfill
-- `sonder.vollzugriff`). Kann sie den Schalter nicht lesen, gilt AUS (heute).
--
-- VOR DEM UMLEGEN: die MA-App ruft die KI auch (App.jsx, Tab „heute",
-- AssistentFrage ki=kiUmschreiben) ; der MA hat ansicht.assistent nicht. Nach
-- EIN bekommt er 403 und das Gerät antwortet ohne KI (wie bei 429/503).
--
-- Rejouable. Banc : src/__tests__/rechte/c15/c15-e22-12-ki-recht-pglite.test.js.
-- ROLLBACK : update public.app_state_c15_schalter set scharf = false where tuer = 'e22_12';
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
  ('e22_12', false, 'C15 E22/38-12 : die Edge Function assistent-ki prueft ansicht.assistent. Standard AUS.')
on conflict (tuer) do nothing;
