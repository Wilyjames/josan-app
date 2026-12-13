-- =============================================================================
-- rouge-t3 (13.12.2026) · rouge t38r16-klassen-in-der-migration-pglite ③ — LES 14 TABLES DU ZWILLING DISENT LEUR CLASSE.
-- =============================================================================
-- CE QUI MANQUAIT. Cinq migrations du 13.12 créent des tables sans écrire leur ligne dans public.tabellen_klassen :
--   · 20261213030000_zwilling_katalog_verteilung.sql → zwilling_katalog, zwilling_vertretung, zwilling_anker, zwilling_katalog_verlauf
--   · 20261213050000_zwilling_ein_zustand.sql        → zwilling_fakten, zwilling_fakt_klingel
--   · 20261213060000_zwilling_soll.sql               → zwilling_soll, zwilling_soll_verlauf
--   · 20261213090000_zwilling_regler.sql             → zwilling_frist, zwilling_regler_soll, zwilling_autonomie,
--                                                      zwilling_autonomie_messung, zwilling_szenario, zwilling_regler_verlauf
-- Conséquence : werksreset() refuse (23514 « nicht klassierte Tabellen ») pour TOUT profil — le cas déjà réparé le 03.12
-- (20261203004130) et le 10.12 (20261210100000). Banc : src/__tests__/t38-1112/t38r16-klassen-in-der-migration-pglite.test.js ③.
--
-- POURQUOI UNE MIGRATION NEUVE : une migration posée ne se réécrit jamais.
--
-- LA CLASSE, avec sa preuve (le commentaire de chaque table) :
--  · referenz = ce que la Leitung PARAMÈTRE et qui doit survivre à une sortie d'usine : le catalogue (rempli par la migration,
--    choix de la Geschäftsführung), la Vertretung, les ancres du catalogue, le Soll, les Fristen (« aktiv = false », jamais
--    effacées), le Soll du Regler, le niveau d'autonomie.
--  · system = la trace d'un acte ou d'un fait, que chaque migration dit « Nie löschen » : les trois Verlauf (qui, quand,
--    avant, après), la file des faits (« un fait se ferme, il reste »), la mesure d'autonomie, les scénarios ; et la sonnette
--    d'un fait (enfant de zwilling_fakten, qui reste avec lui : la vider ferait resonner des faits déjà sonnés).
--  Aucune table en betrieb : rien n'est vidé ; referenz et system ne suppriment rien.
--
-- Droits : aucune policy, aucun GRANT changé, aucune fonction touchée. Données : 14 lignes de catalogue ; une classe déjà
-- posée reste telle quelle (do nothing). Aucune donnée de paie lue ni écrite. Aucune clé de fonction lue ni posée.
--
-- ROLLBACK : supabase/rollback/20261213200000_zwilling_klassen_inverse.sql
-- =============================================================================

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_katalog', 'referenz', 'Zwilling (13.12) : Katalog der Entscheidungen, Aktionen und Meldungen mit Verteilung — von der Geschäftsführung gewählt, bleibt.', null, 0),
      ('zwilling_vertretung', 'referenz', 'Zwilling (13.12) : wer welches Profil vertritt — Einstellung der Leitung, bleibt.', null, 0),
      ('zwilling_anker', 'referenz', 'Zwilling (13.12) : Anker Regel/Signal/Modell/Kette → Katalogzeile — Einstellung, bleibt.', null, 1),
      ('zwilling_soll', 'referenz', 'Zwilling (13.12) : bestätigte oder ersetzte Soll-Werte — Einstellung der Leitung, bleibt.', null, 0),
      ('zwilling_frist', 'referenz', 'Zwilling (13.12) : einstellbare Fristen (aktiv = false statt löschen) — Einstellung, bleibt.', null, 0),
      ('zwilling_regler_soll', 'referenz', 'Zwilling (13.12) : Soll eines Ziels, von der Leitung eingegeben — Einstellung, bleibt.', null, 1),
      ('zwilling_autonomie', 'referenz', 'Zwilling (13.12) : Autonomiestufe einer Katalogzeile, von der Geschäftsführung — Einstellung, bleibt.', null, 1),
      ('zwilling_katalog_verlauf', 'system', 'Zwilling (13.12) : Verlauf jeder Änderung am Katalog und an der Vertretung, nie gelöscht (Spur des Akts).', null, 0),
      ('zwilling_soll_verlauf', 'system', 'Zwilling (13.12) : Verlauf jeder Geste an einem Soll, nie gelöscht (Spur des Akts).', null, 0),
      ('zwilling_regler_verlauf', 'system', 'Zwilling (13.12) : Verlauf jeder Einstellung des Reglers, nie gelöscht (Spur des Akts).', null, 0),
      ('zwilling_fakten', 'system', 'Zwilling (13.12) : die eine Liste der Fakten ; ein Fakt wird geschlossen, nie gelöscht.', null, 1),
      ('zwilling_fakt_klingel', 'system', 'Zwilling (13.12) : ein Fakt klingelt einmal je Person — folgt zwilling_fakten, bleibt mit ihm.', null, 2),
      ('zwilling_autonomie_messung', 'system', 'Zwilling (13.12) : gemessener Verlauf einer Aktion (ausgeführt, korrigiert, Fehler), nie gelöscht.', null, 1),
      ('zwilling_szenario', 'system', 'Zwilling (13.12) : Szenarien auf der gemeinsamen Kopie (Entwurf, Training), nie gelöscht.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
