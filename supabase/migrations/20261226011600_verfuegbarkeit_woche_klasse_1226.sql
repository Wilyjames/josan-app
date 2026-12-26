-- =============================================================================
-- 20261226011600 · « WER IST DA? » : DIE ZWEI TABELLEN BEKOMMEN IHRE KLASSE (Z4, 26.12.2026).
--   20261226011500 ist schon gesetzt und wird nicht umgeschrieben. Dort fehlte die Zeile in tabellen_klassen für verfuegbarkeit_woche und
--   verfuegbarkeit_woche_geprueft : die Foto der Nacht nimmt sie nicht, und der Werksreset verweigert sich, weil er nicht rät.
--   Klasse « betrieb » : das Wort der Einsatzleitung je Person und Woche ist im Betrieb erfasst ; ein Werksreset leert es, die Foto nimmt es mit.
--   Keine Zeile dieser Tabellen, kein Recht, kein Schlüssel ändert sich. Noch einmal ausführbar.
--   Inverse : supabase/rollback/20261226011600_verfuegbarkeit_woche_klasse_1226_inverse.sql.   Bank : src/data/__tests__/verfuegbarkeit-woche-klasse-1226.test.js
-- =============================================================================
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
select t, 'betrieb', 'Z4 20261226011600 : « Wer ist da? », im Betrieb erfasst.', null, 0
  from unnest(array['verfuegbarkeit_woche', 'verfuegbarkeit_woche_geprueft']) t
 where to_regclass('public.' || t) is not null
on conflict (tabelle) do nothing;
