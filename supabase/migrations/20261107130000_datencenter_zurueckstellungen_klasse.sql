-- =============================================================================
-- Lot rouges-toleres · 06.11.2026 — LA CLASSE DE public.datencenter_zurueckstellungen.
-- =============================================================================
-- WACHE ① (src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js) : toute
--  table née après la photographie de masse porte sa classe dans tabellen_klassen.
--  20261106150000 (K3/wiedervorlage-geteilt) crée la table sans la classer.
-- POURQUOI UNE MIGRATION NEUVE, et non la ligne dans 20261106150000 comme le banc le
--  conseille : 150000 est POSÉE (train 22, 06.11 19:02Z, staging puis prod). La
--  maison ne réécrit pas une migration posée (dérive dépôt ↔ prod) ; elle en pose une
--  qui complète. Verdict C.rel-rouges 20261106T215633Z, bloquant 1.
-- CLASSE : betrieb. Reports d'une Auffälligkeit, posés et levés dans le travail du
--  bureau, jamais effacés ; ni référence ni réglage. Ils remplacent le localStorage,
--  pas une clé KV : quelle_key reste null.
-- REJOUABLE : on conflict do update. Aucune table, aucune fonction, aucun droit.
-- ROLLBACK (seulement par la coordination) :
--   delete from public.tabellen_klassen where tabelle = 'datencenter_zurueckstellungen';
-- =============================================================================

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('datencenter_zurueckstellungen', 'betrieb',
   'K3/wiedervorlage-geteilt (06.11.2026) : Report einer Auffaelligkeit des Datencenters (bis, fakt, zustand), im Betrieb gesetzt und aufgehoben, '
   'nie geloescht. Ersetzt den Eintrag im localStorage, keine KV-Kopie.',
   null)
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();
