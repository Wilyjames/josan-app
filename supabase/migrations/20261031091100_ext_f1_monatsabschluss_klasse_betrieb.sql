-- =============================================================================
-- EXT Domänen F1 · Nachtrag (29.10.2026, K3-KOLLISION-SPUR ; Entscheid
-- Koordinator #36 6493850726 ②) — monatsabschluss_kv_eintraege ist BETRIEB.
-- =============================================================================
-- 20261031091000 hat die Formtabelle von state:monatsabschluss als `referenz`
-- klassiert (nach dem Vorbild lohnsatz_kv_eintraege). Ein Monatsabschluss ist
-- aber Betriebsdaten : der Schlüssel steht zu Recht in KOMPLETT_LEEREN (die
-- Werkseinstellung leert ihn), und die Tabelle, die ihn spiegelt, muss mit
-- ihm verschwinden. Garde wache2-der-katalog-ist-die-kopie-der-doktrin.
-- Nur die Klasse ; Tabelle, Rechte und Spiegel bleiben, wie 20261031091000 sie setzt.
--
-- ROLLBACK :
--   update public.tabellen_klassen set klasse = 'referenz', geaendert_am = now()
--    where tabelle = 'monatsabschluss_kv_eintraege';
-- =============================================================================
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('monatsabschluss_kv_eintraege', 'betrieb',
   'EXT Domaenen F1 (29.10.2026) : state:monatsabschluss entier en forme commune (un mois par ligne). '
   'Donnee d exploitation : la cle est dans KOMPLETT_LEEREN, la table se vide avec elle (decision coordination #36 6493850726).',
   'state:monatsabschluss')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();
