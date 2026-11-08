-- =============================================================================
-- r33 · 27.10.2026 — WER WIEDER AKTIV WIRD, BEKOMMT SEIN planbar NEU GERECHNET.
-- =============================================================================
-- Befund aus der Produktion (Koordination, Etappe 3) : Zusammenführung der
-- Dublette rbz4cl6 (nur-produktion/20261027_dublette_rbz4cl6_zusammenfuehren).
-- Die Ziel-Fiche war ausgetreten (aktiv = false ; sd_austritt_ablegen setzt
-- dabei planbar = false). Der Merge setzt aktiv = true — und planbar blieb
-- false : `mitarbeiter_planbar_setzen` läuft nur, wenn sich ein ma_dokument
-- ändert (trg_60_planbar), und für einen inaktiven Mann behält sie den Wert
-- (030500, « UN HOMME INACTIF GARDE SON planbar »). Folge : nicht planbar,
-- obwohl kein Dokument sperrt.
--
-- Die Regel gilt für JEDEN Weg zurück, nicht nur für diesen Merge (Wieder-
-- eintritt über die Stammdaten, Rücknahme eines Austritts, Skripte) : beim
-- Übergang aktiv false → true rechnet derselbe Trigger planbar mit DERSELBEN
-- Funktion neu (Sperrregel, Glocke wie bisher). Kein zweiter Regelort.
--
-- Keine Rekursion : `mitarbeiter_planbar_setzen` schreibt nur `planbar`, der
-- Trigger hört nur auf `aktiv`.
-- Rejouable (create or replace, drop trigger if exists).
-- ROLLBACK :
--   drop trigger if exists trg_61_planbar_wiedereintritt on public.mitarbeiter;
--   drop function if exists public.mitarbeiter_planbar_bei_wiedereintritt();
-- =============================================================================

create or replace function public.mitarbeiter_planbar_bei_wiedereintritt()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  perform public.mitarbeiter_planbar_setzen(new.id);
  return new;
end $$;
revoke execute on function public.mitarbeiter_planbar_bei_wiedereintritt() from public, anon, authenticated;

drop trigger if exists trg_61_planbar_wiedereintritt on public.mitarbeiter;
create trigger trg_61_planbar_wiedereintritt after update of aktiv on public.mitarbeiter
  for each row
  when (old.aktiv is not true and new.aktiv is true)
  execute function public.mitarbeiter_planbar_bei_wiedereintritt();
