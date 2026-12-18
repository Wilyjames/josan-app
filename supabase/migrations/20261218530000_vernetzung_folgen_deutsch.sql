-- ============================================================
--  SPRACHE 1218 — signaux de fin de vernetzung_folgen en allemand. FICHIER GÉNÉRÉ par
--  scripts/vernetzung/ereignisse-bauen.mjs (--check). ÉCRITE, PAS APPLIQUÉE : la coordination l'applique, APRÈS 20261217120600.
--  20261217120600 est posée avec 4 textes français (8 lignes) ; le catalogue les dit en allemand.
--  UPDATE de la seule colonne signal, ligne par ligne, et seulement si elle porte encore le texte posé.
--  Aucune fonction, aucune table, aucun DELETE. Inverse : supabase/rollback/20261218530000_vernetzung_folgen_deutsch_inverse.sql.
-- ============================================================
update public.vernetzung_folgen set signal = 'nachricht Mitteilung in der App « dein Plan » (from: dispo) an jede eingeplante Person, in der Sprache ihrer Akte'
  where von = 'D1.app.wochenplanAufbauen' and nach = 'D1.app.arbzgAusnahme' and signal = 'nachricht Mitteilung in-app « dein Plan » (from: dispo) à chaque homme servi, dans la langue de sa fiche';
update public.vernetzung_folgen set signal = 'nachricht Mitteilung in der App « dein Plan » (from: dispo) an jede eingeplante Person, in der Sprache ihrer Akte'
  where von = 'D1.app.wochenplanAufbauen' and nach = 'D1.app.materialPlanen' and signal = 'nachricht Mitteilung in-app « dein Plan » (from: dispo) à chaque homme servi, dans la langue de sa fiche';
update public.vernetzung_folgen set signal = 'nachricht Mitteilung in der App « dein Plan » (from: dispo) an jede eingeplante Person, in der Sprache ihrer Akte'
  where von = 'D1.app.wochenplanAufbauen' and nach = 'D1.app.mitAutoPlanen' and signal = 'nachricht Mitteilung in-app « dein Plan » (from: dispo) à chaque homme servi, dans la langue de sa fiche';
update public.vernetzung_folgen set signal = 'cloche fahrgemeinschaft_bestaetigt an Mitfahrer und Fahrer (meldeTeilnehmer)'
  where von = 'D1.befehle.fahrgemeinschaft' and nach = 'D1.befehle.tankAnfrage' and signal = 'cloche fahrgemeinschaft_bestaetigt aux passagers et au conducteur (meldeTeilnehmer)';
update public.vernetzung_folgen set signal = 'nachricht Mitteilung in der App (planErinnerung) an jeden erreichbaren MA'
  where von = 'D1.bestaetigung.erinnern' and nach = 'D1.bestaetigung.maAntwortet' and signal = 'nachricht Mitteilung in-app (planErinnerung) à chaque MA joignable';
update public.vernetzung_folgen set signal = 'nachricht Mitteilung in der App « dein Plan » (from: dispo) an jede eingeplante Person, in der Sprache ihrer Akte'
  where von = 'D1.einsatzsteuerung.schichtDetailPflegen' and nach = 'D1.bestaetigung.maAntwortet' and signal = 'nachricht Mitteilung in-app « dein Plan » (from: dispo) à chaque homme servi, dans la langue de sa fiche';
update public.vernetzung_folgen set signal = 'nachricht Mitteilung in der App « dein Plan » (from: dispo) an jede eingeplante Person, in der Sprache ihrer Akte'
  where von = 'D1.einsatzsteuerung.wochePlanenUndSenden' and nach = 'D1.bestaetigung.maAntwortet' and signal = 'nachricht Mitteilung in-app « dein Plan » (from: dispo) à chaque homme servi, dans la langue de sa fiche';
update public.vernetzung_folgen set signal = 'Glocke « Rechnung einer Baustelle zugeordnet » an chefin und projektmanager, RE im Plan gesetzt'
  where von = 'D2.ln.rechnungBestaetigen' and nach = 'D2.ln.zahlungseingang' and signal = 'cloche « Rechnung einer Baustelle zugeordnet » à chefin et projektmanager, RE posé au plan';
