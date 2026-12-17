-- =============================================================================
-- 20261217200600 · REPRISE 17.12.2026 (C8) — la classe des tables posées depuis le 16.12 sans ligne dans tabellen_klassen
-- (garde src/__tests__/lot-d-feld-merge/feld-merge-klassen-104000-pglite ① : « die Welt selbst ist vollständig klassiert »).
-- Métadonnée seulement (aucune table, aucun droit, aucune donnée de l'app) ; posée seulement si la table existe.
-- Inverse : supabase/rollback/20261217200600_tabellen_klassen_1217_inverse.sql (rien à retirer : aucun DELETE).
-- =============================================================================
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  select t, k, b, null, 0 from (values
    ('jumeau_katalog_1216', 'referenz', 'ADAPT-JUMEAU-2 (16.12) : Katalog der Abläufe aus dem Code (ein Schritt je Zeile, ein Profil), Saat der Migration.'),
    ('signale_v2_plan', 'referenz', 'Signale V2 (16.12) : Plan je Signaltyp (neuer Typ, Profile, Kanal, Frist), Saat der Migration.'),
    ('signale_v2_cron_fusion', 'referenz', 'Signale V2 (16.12) : zusammengelegte Cron-Jobs (neu, Takt, alte Jobs, Grund), Saat der Migration.'),
    ('signale_v2_cron_takt', 'referenz', 'Signale V2 (16.12) : Takt je Cron-Job mit Grund, Saat der Migration.'),
    ('signale_v2_cron_vorher', 'system', 'Signale V2 (16.12) : Stand der Cron-Jobs vor der Zusammenlegung (für den Rückweg), nie gelöscht.')
  ) v(t, k, b)
  where to_regclass('public.' || t) is not null
  on conflict (tabelle) do nothing;
end
$kl$;
