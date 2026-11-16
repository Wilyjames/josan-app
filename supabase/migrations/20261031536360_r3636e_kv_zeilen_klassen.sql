-- =============================================================================
-- r363.6 FEHLER (Deploy-Nachtrag #43 6547099603) · K1-BAU-3636-E (31.10.2026) —
-- DIE BEIDEN TABELLEN DES KERNS (K1-UMZUG-U1) SAGEN IHRE KLASSE.
-- =============================================================================
-- WAS FEHLTE. 20261031161100_u1_kern_schreib_zeile.sql legt kv_zeilen_domaenen
-- und kv_zeilen an, aber keine Zeile in tabellen_klassen. Folge auf jeder Basis
-- mit r363.6 : werksreset() verweigert (« nicht klassierte Tabellen »), und der
-- Wächter wache1-jede-tabelle-sagt-ihre-klasse ist rot.
--
-- WARUM EINE NEUE MIGRATION und nicht 161100 selbst : 161100 ist mit r363.6
-- eingespielt (Staging, Koordinator #43 6546322549 « Prod gestoppt, Staging
-- bleibt »). Eine eingespielte Migration wird nie geändert, und eine Änderung
-- dort käme auf einer Basis, die sie schon hat, nie an.
--
-- DIE KLASSEN, mit ihrem Beleg :
--  · kv_zeilen_domaenen = referenz — die Anmeldung je Domäne (Muster + Spezifikation),
--    geschrieben nur durch die Migration jedes Loses ; sie bleibt, bis der KERN
--    selbst zurückgerollt wird (docs/schalter/umzug-u5.md, Abschnitt Rückweg).
--    Gleiche Art wie kv_spiegel_quellen und kv_lese_quellen (beide referenz).
--  · kv_zeilen = system — die Zeile je Eintrag, eine technische Kopie von app_state,
--    geschrieben nur durch kv_zeilen_setzen in DERSELBEN Transaktion wie der KV ;
--    gelesen wird über den KV. Sie folgt dem KV wie app_state (system) : der Werksreset
--    leert die Schlüssel, nicht diese Tabelle. Das Los sagt « kv_zeilen bleibt als Spur
--    stehen » (docs/schalter/umzug-u5.md) und « bleibt liegen und schadet nicht »
--    (docs/schalter/umzug-u6.md). Die Klasse löscht damit nichts.
--
-- Rechte : keine Policy, kein GRANT wird geändert. Daten : nur zwei neue Zeilen im
-- Katalog ; eine schon vorhandene Klasse bleibt unverändert (do nothing).
--
-- ROLLBACK :
--   delete from public.tabellen_klassen where tabelle in ('kv_zeilen_domaenen', 'kv_zeilen');
-- =============================================================================

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values
  ('kv_zeilen_domaenen', 'referenz',
   'K1-UMZUG-U1 KERN : die Anmeldung je Domaene (Muster und Spezifikation), nur durch Migrationen geschrieben ; bleibt bis zum Rueckbau des KERNS (wie kv_spiegel_quellen).',
   null),
  ('kv_zeilen', 'system',
   'K1-UMZUG-U1 KERN : technische Zeilen-Kopie von app_state, nur durch kv_zeilen_setzen in derselben Transaktion wie der KV ; folgt dem KV wie app_state, der Werksreset leert die Schluessel, nicht die Spur.',
   null)
on conflict (tabelle) do nothing;
