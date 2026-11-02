-- =============================================================================
-- B-07 · K1E-03 · C15 · TÜR E16 (Befund 38-3) — DIE MA-SITZUNG LIEST
-- state:dispomsgs, state:notifv2 UND file:dokp-* NICHT MEHR GANZ.
-- Schalter `e16`, Standard AUS.
-- =============================================================================
-- Entscheid: docs/INHABER-ENTSCHEIDE/K1-ENTSCHEIDE-2026-10-31.md, K1E-03 (b):
-- „E16: MA-Lesung von dispomsgs, notifv2, file:dokp-*. Nicht die Lesungen aus
-- K06.17: Die bleiben gewollt." Ein Entzug ist eine harte Grenze → Schalter,
-- Standard AUS. K4-E16 (LUECKEN-STAND.md:253 @ bb3da088c): „a) zuerst
-- dispomsgs, notifv2, file:dokp-*".
-- K06.17 (QCM-2026-10-30.md:230, Inhaber „Laisser comme ça (C1.b)"): Zeiten
-- aller Schichten, Verfügbarkeit der Kollegen, Bestätigungen nach Namen —
-- diese Lesungen (plan:week:*, state:anwesen, state:ist, state:wa, …) fasst
-- diese Tür NICHT an.
--
-- SCHALTER AUS (Standard): `app_state_ma_lese_urteil` rechnet byte-gleich wie
-- 20261029180700 — der neue Zweig ist eine Konjunktion, deren erstes Glied
-- `c15_tuer_zu('e16')` ist und dann false bleibt.
-- SCHALTER EIN: eine MA-Sitzung (app_state_ma_sitzung, dieselbe Definition
-- wie r35) bekommt für die drei Schlüssel `false` — über die Zeile (RLS) und
-- über jede Tür, die app_state_lesbar fragt. Dispo-Profile: unverändert.
--
-- VOR DEM UMLEGEN (gemessen im Code, nicht gelöst hier): die MA-Glocke liest
-- im Backend « kv » genau `state:notifv2` (src/modules/notifications/
-- repository.js, kv.list : « MA : seulement le sidecar v2 »). EIN heißt
-- deshalb erst, wenn die Glocke aus der Tabelle liest (v2:read_from =
-- tables / kvAus("notifications")) — sonst ist die MA-Glocke leer. Das ist
-- der Vorbehalt aus K4-E16 („erst nach K3-FIX-MA-PROJEKTION").
--
-- Rejouable : create if not exists, on conflict do nothing, create or replace.
-- Banc : src/__tests__/rechte/c15/c15-e16-ma-lesung-pglite.test.js.
--
-- ROLLBACK :
--   update public.app_state_c15_schalter set scharf = false where tuer = 'e16';
--   (die Funktion app_state_ma_lese_urteil in der Fassung 20261029180700
--    wiederherstellen : select case when public.app_state_ma_verborgen(p_key)
--    then false end ; die Zeile 'e16' darf bleiben.)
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
  ('e16', false, 'C15 E16 (38-3) : MA liest state:dispomsgs, state:notifv2, file:dokp-* nicht mehr ganz. Standard AUS. Vor EIN: MA-Glocke aus der Tabelle (v2:read_from tables).')
on conflict (tuer) do nothing;

-- Die drei Schlüssel der Tür, an einer Stelle.
create or replace function public.c15_e16_schluessel(p_key text)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select public.app_state_grundschluessel(p_key) in ('state:dispomsgs', 'state:notifv2')
      or public.app_state_grundschluessel(p_key) like 'file:dokp-%';
$$;
revoke all on function public.c15_e16_schluessel(text) from public, anon;
grant execute on function public.c15_e16_schluessel(text) to authenticated, service_role;

-- Das MA-Urteil: der erste Zweig ist der von 20261029180700, wörtlich.
-- Nur in einer Welt mit r35 (app_state_ma_verborgen) : ein Banc, der r35
-- auslässt, hat dieses Urteil gar nicht — dort bleibt alles, wie es ist.
do $do$
begin
  if to_regprocedure('public.app_state_ma_verborgen(text)') is null then
    raise notice 'C15 E16 : app_state_ma_verborgen fehlt in dieser Welt, Urteil unveraendert';
    return;
  end if;
  execute $fn$
create or replace function public.app_state_ma_lese_urteil(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select case when public.app_state_ma_verborgen(p_key) then false
              when public.c15_tuer_zu('e16') and public.c15_e16_schluessel(p_key)
                   and public.app_state_ma_sitzung() then false end;
$$
$fn$;
  revoke all on function public.app_state_ma_lese_urteil(text) from public, anon, authenticated;
end
$do$;
