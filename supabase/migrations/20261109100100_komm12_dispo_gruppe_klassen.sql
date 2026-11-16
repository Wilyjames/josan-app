-- =============================================================================
-- 09.11.2026 — LES CLASSES DE public.dispo_gruppe_profil ET public.dispo_gruppe_profil_verlauf.
-- =============================================================================
-- WACHE ① (src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js) : toute
--  table née après la photographie de masse porte sa classe dans tabellen_klassen.
--  20261109100000 (KOMM-12, nom et photo du groupe Dispo) crée les deux tables sans
--  les classer.
-- POURQUOI UNE MIGRATION NEUVE : 100000 est POSÉE (staging puis prod, 09.11). La maison
--  ne réécrit pas une migration posée ; elle en pose une qui complète.
-- CLASSES :
--  · dispo_gruppe_profil = referenz. UNE ligne de réglage (« gruppe:dispo » : nom,
--    description, photo), semée par 100000. dispo_gruppe_profil_setzen ne fait
--    qu'un UPDATE de cette ligne : si une sortie d'usine la vidait, le groupe ne
--    pourrait plus jamais être renommé (UPDATE de 0 ligne, sans erreur). Elle se garde.
--  · dispo_gruppe_profil_verlauf = betrieb. Historique des changements, saisi en
--    exploitation, comme dispo_gruppe_nachrichten / _vermerke / _reaktionen / _stumm.
-- REJOUABLE : on conflict do update. Aucune table, aucune fonction, aucun droit.
-- ROLLBACK (seulement par la coordination) :
--   delete from public.tabellen_klassen where tabelle in ('dispo_gruppe_profil','dispo_gruppe_profil_verlauf');
-- =============================================================================

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('dispo_gruppe_profil', 'referenz',
   'KOMM-12 (09.11.2026) : eine Einstellungszeile des Dispo-Gruppenchats (Name, Beschreibung, Bild), von 20261109100000 gesaet; '
   'dispo_gruppe_profil_setzen aktualisiert nur diese Zeile, sie darf beim Werksreset nicht verschwinden.',
   null),
  ('dispo_gruppe_profil_verlauf', 'betrieb',
   'KOMM-12 (09.11.2026) : Verlauf der Aenderungen an Name/Beschreibung/Bild der Dispo-Gruppe, im Betrieb geschrieben, wie dispo_gruppe_nachrichten.',
   null)
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();
