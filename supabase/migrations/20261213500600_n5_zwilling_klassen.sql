-- =============================================================================
-- N5 · 20261213500600 · LES 17 TABLES DU ZWILLING (13.12) DISENT LEUR CLASSE (Z1, lot N5, 13.12.2026)
-- =============================================================================
-- CE QUI MANQUAIT : 20261213030000, 050000, 060000, 090000, 120000 et 140000 créent dix-sept tables sans écrire leur ligne dans
--  public.tabellen_klassen. Conséquences mesurées au banc PGlite :
--   · werksreset_tabellen refuse pour TOUT profil (23514 « Werksreset verweigert, nicht klassierte Tabellen:
--     zwilling_anker, … ») — le cas réparé le 03.12 (20261203004130) et le 10.12 (20261210100000) ;
--   · src/__tests__/t38-1112/t38r16-klassen-in-der-migration-pglite.test.js ③ (« aucune table sans classe ») rouge ;
--   · la sauvegarde (quotidienne et manuelle) ne sait pas quoi faire de ces tables.
-- LA CLASSE, avec sa preuve (le commentaire de chaque table, posé par sa migration) :
--  · referenz (le paramétrage : survit à la sortie d'usine, n'est ni vidé ni photographié) — réglages de la Leitung
--    ou du catalogue, semés par migration, « Nur über RPC » :
--      zwilling_katalog (KATALOG-1213, « Nie löschen »), zwilling_anker (rattachement de l'existant au catalogue),
--      zwilling_vertretung (Vertretung d'un profil), zwilling_autonomie (niveau réglé par la Geschäftsführung),
--      zwilling_frist (chaque Frist réglable, « Nie löschen (aktiv = false) »), zwilling_regler_soll et zwilling_soll
--      (le Soll entré / confirmé par la Leitung, « Nie löschen »).
--  · system (la trace d'un acte survit à l'acte, règle de 20260912270000 ; jamais vidé) — tables que leur
--    migration dit « Nie löschen » :
--      zwilling_katalog_verlauf, zwilling_regler_verlauf, zwilling_soll_verlauf (qui, quand, avant, après),
--      zwilling_autonomie_messung (historique mesuré), zwilling_fakten (la file unique du Zwilling, « Nie löschen »),
--      zwilling_fakt_klingel (un fait ne sonne qu'une fois par personne : la vider ferait resonner toute la file,
--      qui reste), zwilling_szenario, zwilling_autonomie_beleg, zwilling_eine_hand_spur, zwilling_kette_woche
--      (« Nie löschen », écrites une fois).
--  Aucune n'est « betrieb » : aucune ne serait vidée par un Werksreset ni par une restauration.
-- Droits : aucune policy, aucun GRANT changé. Données : dix-sept lignes de catalogue ; une classe déjà posée reste
--  telle quelle (on conflict do nothing). Aucune donnée de paie lue ni écrite.
-- RÜCKWEG : supabase/rollback/20261213500600_n5_zwilling_klassen_inverse.sql (ne retire rien : voir le fichier).
-- BANC : src/__tests__/t38-1112/t38r16-klassen-in-der-migration-pglite.test.js ③ et
--        src/__tests__/n5-serveur-1213/sicherheit-1213-pglite.test.js ⑤ (le Werksreset passe la garde des classes).
-- =============================================================================
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_katalog',           'referenz', 'Zwilling (13.12) : KATALOG-1213, Entscheidungen/Aktionen/Meldungen und ihre Profile. Parametrierung, nie gelöscht.', null, 0),
      ('zwilling_anker',             'referenz', 'Zwilling (13.12) : Zuordnung des Bestehenden (Regeln, Signale, Modelle, Ketten) zur Katalogzeile. Parametrierung.', null, 0),
      ('zwilling_vertretung',        'referenz', 'Zwilling (13.12) : Vertretung eines Profils. Einstellung der Leitung.', null, 0),
      ('zwilling_autonomie',         'referenz', 'Zwilling (13.12) : Autonomiestufe einer Katalogzeile. Einstellung der Geschäftsführung.', null, 0),
      ('zwilling_frist',             'referenz', 'Zwilling (13.12) : einstellbare Fristen (5 Arten, 3 Reichweiten). Einstellung, nie gelöscht (aktiv = false).', null, 0),
      ('zwilling_regler_soll',       'referenz', 'Zwilling (13.12) : Soll eines Ziels, von der Leitung gesetzt. Einstellung.', null, 0),
      ('zwilling_soll',              'referenz', 'Zwilling (13.12) : Soll der Stundenkette, von der Leitung bestätigt oder ersetzt. Einstellung, nie gelöscht.', null, 0),
      ('zwilling_katalog_verlauf',   'system',   'Zwilling (13.12) : Verlauf der Katalog- und Vertretungsänderungen. Spur des Akts, nie gelöscht.', null, 0),
      ('zwilling_regler_verlauf',    'system',   'Zwilling (13.12) : Verlauf der Regler-Einstellungen. Spur des Akts, nie gelöscht.', null, 0),
      ('zwilling_soll_verlauf',      'system',   'Zwilling (13.12) : Verlauf der Soll-Gesten. Spur des Akts, nie gelöscht.', null, 0),
      ('zwilling_autonomie_messung', 'system',   'Zwilling (13.12) : gemessener Verlauf der Aktionen (ausgeführt, korrigiert, Fehler). Nie gelöscht.', null, 0),
      ('zwilling_fakten',            'system',   'Zwilling (13.12) : die eine Warteschlange des Zwillings. Nie gelöscht.', null, 0),
      ('zwilling_fakt_klingel',      'system',   'Zwilling (13.12) : ein Fakt klingelt einmal je Person; folgt zwilling_fakten (nie geleert, sonst klingelt die ganze Schlange neu).', null, 0),
      ('zwilling_szenario',          'system',   'Zwilling (13.12) : Szenarien auf der gemeinsamen Kopie (Training nie angewendet). Nie gelöscht.', null, 0),
      ('zwilling_autonomie_beleg',   'system',   'Zwilling (13.12) : Beleg jeder Autonomie-Messung (ein Fakt zählt einmal). Nie gelöscht.', null, 0),
      ('zwilling_eine_hand_spur',    'system',   'Zwilling (13.12) : eine Ketten-Etappe einmal für die Autonomie gemessen. Nie gelöscht.', null, 0),
      ('zwilling_kette_woche',       'system',   'Zwilling (13.12) : Stundenkette einer geschlossenen Woche, Glied für Glied, einmal geschrieben. Nie gelöscht.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
