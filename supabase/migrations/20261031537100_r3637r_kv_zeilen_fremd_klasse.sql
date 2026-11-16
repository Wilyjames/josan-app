-- =============================================================================
-- r363.7 (Reste nach r363.6) · K1-BAU-3637-R (31.10.2026) —
-- DIE MARKEN-TABELLE DES KERNS v2h SAGT IHRE KLASSE.
-- =============================================================================
-- WAS FEHLTE. 20261031161900_u1_kern_v2h_fremd.sql (K1-UMZUG-U1 KERN v2h, Merge
-- dd6864007 in r363.7) legt public.kv_zeilen_fremd an, aber keine Zeile in
-- tabellen_klassen. Folge : werksreset() verweigert (« nicht klassierte
-- Tabellen »), und der Wächter wache1-jede-tabelle-sagt-ihre-klasse ist rot.
-- Die Schwester-Tabellen kv_zeilen / kv_zeilen_domaenen klassiert
-- 20261031536360 (fix/r3636-e) ; diese hier blieb übrig.
--
-- WARUM EINE NEUE MIGRATION und nicht 161900 selbst : 161900 ist mit r363.7
-- montiert ; eine eingespielte Migration wird nie geändert, und eine Änderung
-- dort käme auf einer Basis, die sie schon hat, nie an.
--
-- DIE KLASSE, mit ihrem Beleg :
--  · kv_zeilen_fremd = system — eine technische Server-Marke (schluessel, version)
--    je Schreibung an der Tür vorbei, gesetzt nur im Nachzieh-Auslöser
--    kv_zeilen_blob_nachziehen, gelesen nur über kv_zeilen_fremd_version (DEFINER) ;
--    RLS ohne Policy (161900 ; docs/schalter/umzug-kern.md « Server-Marke »).
--    Sie folgt app_state wie kv_zeilen (system, 20261031536360) : der Werksreset
--    leert die Schlüssel, nicht die Marke. Das Los nennt keine Klasse ; system ist
--    die Variante, die nichts löscht.
--
-- Rechte : keine Policy, kein GRANT wird geändert. Daten : nur eine neue Zeile im
-- Katalog ; eine schon vorhandene Klasse bleibt unverändert (do nothing).
--
-- ROLLBACK :
--   delete from public.tabellen_klassen where tabelle = 'kv_zeilen_fremd';
-- =============================================================================

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values
  ('kv_zeilen_fremd', 'system',
   'K1-UMZUG-U1 KERN v2h : technische Server-Marke je Schreibung an der Tuer vorbei, nur durch den Nachzieh-Ausloeser gesetzt ; folgt app_state wie kv_zeilen, der Werksreset leert die Schluessel, nicht die Marke.',
   null)
on conflict (tabelle) do nothing;
