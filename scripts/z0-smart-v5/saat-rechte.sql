-- Z0 · 24.12.2026 — die erfundene Welt der Rechte : gestern geändert (Stammdaten, Urlaub, Plan), krank und AU, zwei Mieten, eine umgestellte Stufe.
insert into public.event_log (am, typ, domaene, aktion, akteur_name, rolle, ref_text, payload, quelle_key, demo)
select now() - (x.h || ' hours')::interval, x.d || '.' || x.a, x.d, x.a, 'Probe Büro', x.r, x.ref, jsonb_build_object('id', 'z0-r' || x.h, 'domaene_roh', x.d), 'verlauf', false from (values
  (24, 'stammdaten', 'mitarbeiter_geaendert', 'verwaltung', 'enno-sandmark'),
  (25, 'verwaltung', 'urlaub_verbucht', 'verwaltung', '{"mitarbeiterId":"enno-sandmark","antragId":"z1","von":"2027-01-11","bis":"2027-01-13"}'),
  (26, 'antraege', 'antrag_telefonisch', 'verwaltung', '{"antragId":"z2","typ":"krank","name":"Enno Sandmark","von":"2026-12-24","bis":"2026-12-26"}'),
  (27, 'antraege', 'au_nachgereicht', 'verwaltung', '{"antragId":"z2","name":"Enno Sandmark"}'),
  (23, 'plan', 'schicht_geloescht', 'einsatzleiter', 'KW52')) x(h, d, a, r, ref);
insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, von_profil, am) values ('autonomie', 'bereich:planung', '{"stufe":2}', '{"stufe":3}', 'master', now() - interval '26 hours');
update public.app_state set value = (jsonb_set(value::text::jsonb, '{miete}', '[{"id":"z0-m1","bezeichnung":"Übungs-Bagger","menge":2,"beginn":"2026-12-15","preisArt":"tag","preis":10,"status":"laufend","nebenkosten":[{"id":"a","art":"lieferung","betrag":50},{"id":"b","art":"kaution","betrag":777}]}]'))::text where key = 'state:material';
