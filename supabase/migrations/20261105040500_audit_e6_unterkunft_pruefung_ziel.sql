-- =============================================================================
-- AUDIT 05.11.2026 · LOT E6 · ⑥ — « UNTERKUNFT PRÜFEN » ÖFFNET DIE UNTERKUNFT.
-- =============================================================================
-- ENTSCHEID (Inhaber → Vorschlag des Koordinators, 05.11.2026) : der Klick auf
--  die Glocke unterkunft_pruefung_kandidat führt zum richtigen Unterkunft-
--  Schirm der Disposition.
--
-- BEFUND : UnterkunftWaechter.jsx l.201 schrieb ziel {tab:"dispo", bereich:
--  "unterkunft"} — eine Form der MITARBEITER-Schale (tab) an eine Glocke der
--  Disposition (dispo:unterkunft). Die Dispo-Schale (App.jsx oeffneZiel) liest
--  ziel.view : ohne view öffnet der Klick nichts. Prod 05.11. : 131 Zeilen
--  (0 offen) ; Staging : 75 (51 offen, ungelesen).
--
-- WAS : der Client schreibt jetzt ziel {view:"unterkunft"} (der Bereich öffnet
--  auf « Entscheidung », wo die Prüf-Kandidaten stehen — dieselbe Form wie die
--  Server-Glocken Miete/Vertrag von E3). DIESER DATENSCHRITT richtet die
--  LEBENDEN Zeilen auf dieselbe Form aus — sonst wäre das nächste Senden des
--  Wächters für glocke_senden ein « geändertes » Avis : alle offenen Glocken
--  würden ungelesen neu geboren und noch einmal auf das Telefon geschickt.
--  Nur ziel ; Inhalt, Lesestand, Alter, Push-Stand bleiben. Zurückgezogene
--  Zeilen bleiben, wie sie waren. Wiederholbar. Keine Zeile gelöscht.
-- ROLLBACK :
--   update public.notifications set ziel = '{"tab": "dispo", "bereich": "unterkunft"}'::jsonb
--    where typ = 'unterkunft_pruefung_kandidat' and ziel = '{"view": "unterkunft"}'::jsonb
--      and quelle_id like 'uk-pruefung:%';
-- Bank : src/__tests__/audit-e6/e6-storno-und-unterkunft-ziel-pglite.test.js
-- =============================================================================
do $$
declare v_n int;
begin
  perform set_config('josan.intern', 'on', true);
  update public.notifications
     set ziel = '{"view": "unterkunft"}'::jsonb
   where typ = 'unterkunft_pruefung_kandidat'
     and ziel = '{"tab": "dispo", "bereich": "unterkunft"}'::jsonb
     and zurueckgezogen_am is null;
  get diagnostics v_n = row_count;
  perform set_config('josan.intern', '', true);
  raise notice 'AUD E6 ⑥: % lebende Glocken unterkunft_pruefung_kandidat auf ziel {view: unterkunft}', v_n;
end $$;
