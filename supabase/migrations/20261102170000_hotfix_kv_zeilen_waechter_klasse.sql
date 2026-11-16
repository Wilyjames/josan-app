-- =============================================================================
-- HOTFIX 02.11.2026 (Inhaber : « corrige tous les rouges ») —
-- DIE WÄCHTER-TABELLE DES KERNS v2i SAGT IHRE KLASSE.
-- =============================================================================
-- WAS FEHLTE. 20261101565000_zeile_a_kern_v2i_waechter.sql (ZEILE-A, Zug
-- r363.7.2, PROD seit 01.11. 03:58Z) legt public.kv_zeilen_waechter an, aber
-- keine Zeile in tabellen_klassen. Folge : werksreset() verweigert (« nicht
-- klassierte Tabellen »), und der Wächter wache1-jede-tabelle-sagt-ihre-klasse
-- ist rot.
--
-- WARUM EINE NEUE MIGRATION und nicht 565000 selbst : 565000 ist eingespielt
-- (Staging und Prod) ; eine eingespielte Migration wird nie geändert, und eine
-- Änderung dort käme auf einer Basis, die sie schon hat, nie an. Gleicher Weg
-- wie 20261031537100 für kv_zeilen_fremd.
--
-- DIE KLASSE, mit ihrem Beleg :
--  · kv_zeilen_waechter = system — technische Server-Marke (schluessel, bereich,
--    version, am) : die KV-Version, mit der die letzte Geste eines Bereichs
--    festgeschrieben wurde ; gesetzt nur INNERHALB der Tür kv_zeilen_setzen
--    (kv_zeilen_waechter_buchen, DEFINER), gelesen nur über
--    kv_zeilen_waechter_version (DEFINER) ; RLS an, keine Policy (565000,
--    « MANIFEST »). Sie folgt app_state wie kv_zeilen und kv_zeilen_fremd
--    (system) : der Werksreset leert die Schlüssel, nicht die Marke.
--
-- Rechte : keine Policy, kein GRANT wird geändert. Schema : unverändert. Daten :
-- nur eine neue Zeile im Katalog ; eine schon vorhandene Klasse bleibt
-- unverändert (do nothing). Unabhängig vom Client : sie darf vor oder nach ihm
-- eingespielt werden.
--
-- ROLLBACK :
--   delete from public.tabellen_klassen where tabelle = 'kv_zeilen_waechter';
-- =============================================================================

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values
  ('kv_zeilen_waechter', 'system',
   'ZEILE-A KERN v2i : technische Server-Marke je Schluessel und Bereich (letzte festgeschriebene KV-Version), nur innerhalb der Tuer kv_zeilen_setzen gesetzt ; folgt app_state wie kv_zeilen und kv_zeilen_fremd, der Werksreset leert die Schluessel, nicht die Marke.',
   null)
on conflict (tabelle) do nothing;
