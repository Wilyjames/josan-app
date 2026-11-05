-- =============================================================================
-- AUDIT 05.11.2026 · LOT E6 · ⑤ — G9 (Katalog K4) : DIE LETZTE SERVER-GLOCKE
-- VON trg_70 IST EIN ZWILLING DER APP. SIE FÄLLT AN DER QUELLE.
-- =============================================================================
-- ENTSCHEID (Inhaber → Vorschlag des Koordinators, 05.11.2026) : « Cloches
--  serveur en double de trg_70 (G9, catalogue K4) : supprime le doublon à la
--  source (une cloche par fait) ».
--
-- BEFUND (lesend, 05.11.2026) :
--  · trg_70_benachrichtigung (zuweisungen) schickt seit QCM E2 (20261031123601,
--    in Prod und Staging gesetzt : der Körper ruft benachrichtige_profil nicht
--    mehr) KEINE Glocke mehr — schicht_zuweisung, schicht_geaendert,
--    zuweisung_status sind Sache der App. Prod : 0 Server-Glocken mit
--    ref_tabelle = 'zuweisungen'.
--  · Es bleibt trg_70_storno_benachrichtigung (schichten, 20260717100002
--    l.192-222, aktiv in Prod) : bei storniert / ausfall_* eine Glocke
--    « Baustelle storniert » (schicht_storniert) an jeden Eingeteilten — OHNE
--    ziel, mit Zufalls-quelle_id, nie zurückgezogen. Dieselbe Tatsache sendet
--    die App schon : stornoNotifikationen (notifications/ereignisse.js l.532,
--    App.jsx meldeEntfernt / Storno-Weg) an ma:<id>, deterministische Kennung,
--    ziel {tab:"plan", weekTag, block, tag}. Zwei Glocken, zwei Pushes, eine
--    davon ohne Weg. Der QCM-E2-Entscheid hat diese dritte Familie bewusst
--    nicht angefasst (« eine Entscheidung, die niemand getroffen hat ») ; der
--    Entscheid vom 05.11. trifft sie.
--
-- WAS :
--  ① schicht_storno_benachrichtigen() ohne benachrichtige_mitarbeiter ; das
--    ABSCHALTEN DER RELANCE bleibt Wort für Wort (eine stornierte Schicht wird
--    nicht mehr zur Bestätigung angemahnt).
--  ② DATENSCHRITT : bestehende Server-Glocken schicht_storniert (ref_tabelle
--    zuweisungen, absender_id null — die App schreibt dort immer ihr Konto)
--    werden ZURÜCKGEZOGEN (zurueckgezogen_am), nicht gelöscht. Wiederholbar.
--    Prod 05.11. : 0 Zeilen.
--
-- NICHT GEÄNDERT : die Relancen (bestaetigung_erinnerung_setzen,
--  erinnerungen_verarbeiten — wer die Bestätigungs-Erinnerung trägt, bleibt im
--  K4-Katalog offen), whatsapp_eingang_benachrichtigen, die Todo-Glocken.
-- ROLLBACK : die Fassung aus 20260717100002 l.192-218 neu einspielen ;
--   update public.notifications set zurueckgezogen_am = null
--    where typ = 'schicht_storniert' and ref_tabelle = 'zuweisungen'
--      and absender_id is null and zurueckgezogen_am = <Zeitpunkt des Laufs>;
-- Bank : scripts/db-test.mjs (H) und src/__tests__/audit-e6/e6-storno-und-unterkunft-ziel-pglite.test.js
-- =============================================================================
create or replace function public.schicht_storno_benachrichtigen()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  -- AUD E6 ⑤ (05.11.2026) : die Glocke « Baustelle storniert » schickt die APP
  -- (stornoNotifikationen, mit Ziel und fester Kennung). Hier bleibt nur das
  -- Abschalten der Relance.
  if new.status in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt')
     and old.status not in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt') then
    update public.erinnerungen e set aktiv = false
      from public.zuweisungen zw
     where zw.schicht_id = new.id and zw.status <> 'abgelehnt'
       and e.typ = 'bestaetigung' and e.ref_tabelle = 'zuweisungen' and e.ref_id = zw.id and e.aktiv;
  end if;
  return new;
end $$;

drop trigger if exists trg_70_storno_benachrichtigung on public.schichten;
create trigger trg_70_storno_benachrichtigung after update on public.schichten
  for each row execute function public.schicht_storno_benachrichtigen();

do $$
declare v_n int;
begin
  perform set_config('josan.intern', 'on', true);
  update public.notifications
     set zurueckgezogen_am = now()
   where typ = 'schicht_storniert'
     and ref_tabelle = 'zuweisungen'
     and absender_id is null
     and zurueckgezogen_am is null;
  get diagnostics v_n = row_count;
  perform set_config('josan.intern', '', true);
  raise notice 'AUD E6 ⑤: % alte Server-Glocken schicht_storniert zurueckgezogen', v_n;
end $$;
