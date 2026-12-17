-- =============================================================================
-- 20261217201300 · REPRISE 17.12.2026 (C8) — la classe des 8 tables de VERNETZUNG (20261217120200 … 120700) posées sans
-- ligne dans tabellen_klassen (garde src/__tests__/lot-d-feld-merge/feld-merge-klassen-104000-pglite ① : « die Welt selbst
-- ist vollständig klassiert »). Même forme que 20261217200600.
-- Choix (C8) : générées par migration → referenz ; réglages posés par la direction, gardés (nie löschen) → system ;
-- journal et ordres du Zwilling, qui croissent avec l'exploitation → betrieb.
-- Métadonnée seulement (aucune table, aucun droit, aucune donnée de l'app) ; posée seulement si la table existe ;
-- idempotente (on conflict do nothing : une classe déjà posée ailleurs est gardée).
-- Inverse : supabase/rollback/20261217201300_tabellen_klassen_vernetzung_inverse.sql (rien à retirer : aucun DELETE).
-- =============================================================================
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  select t, k, b, null, 0 from (values
    ('zwilling_ablauf_domaene', 'referenz', 'Vernetzung V6 (17.12) : Domäne je Ablauf des einen Katalogs, Saat der Migration.'),
    ('zwilling_ablauf_kette', 'referenz', 'Vernetzung V4 (17.12) : Kette je Ablauf des einen Katalogs, Saat der Migration.'),
    ('vernetzung_folgen', 'referenz', 'Vernetzung V7 (17.12) : Folgen des Katalogs (weiter) mit dem auslösenden Signal, Saat der Migration.'),
    ('vernetzung_kettenende', 'referenz', 'Vernetzung V8 (17.12) : bestätigte Kettenenden ohne Folge im Katalog, Saat der Migration.'),
    ('zwilling_ablauf_stufe', 'system', 'Vernetzung V4 (17.12) : eigene oder Ketten-Stufe eines Ablaufs, von der Leitung gesetzt, nie gelöscht.'),
    ('zwilling_schutz_regler', 'system', 'Vernetzung (17.12) : Schutzregler (Stufen und Grenzen) mit Standard, Wert und Beleg, von der Leitung gesetzt.'),
    ('zwilling_auftraege', 'betrieb', 'Vernetzung (17.12) : Aufträge des Zwillings (Vorschlag, Einspruch, ausgeführt, rückgängig) im Betrieb.'),
    ('vernetzung_ereignis', 'betrieb', 'Vernetzung V7 (17.12) : Ereignisse der Ketten (was ausgelöst wurde, von wem, wann) im Betrieb.')
  ) v(t, k, b)
  where to_regclass('public.' || t) is not null
  on conflict (tabelle) do nothing;
end
$kl$;
