-- ============================================================
--  INVERSE de 20261218530000_vernetzung_folgen_deutsch.sql (SPRACHE 1218). FICHIER GÉNÉRÉ par scripts/vernetzung/ereignisse-bauen.mjs.
--  Remet le texte posé par 20261217120600.
-- ============================================================
update public.vernetzung_folgen set signal = 'nachricht Mitteilung in-app « dein Plan » (from: dispo) à chaque homme servi, dans la langue de sa fiche'
  where von = 'D1.app.wochenplanAufbauen' and nach = 'D1.app.arbzgAusnahme' and signal = 'nachricht Mitteilung in der App « dein Plan » (from: dispo) an jede eingeplante Person, in der Sprache ihrer Akte';
update public.vernetzung_folgen set signal = 'nachricht Mitteilung in-app « dein Plan » (from: dispo) à chaque homme servi, dans la langue de sa fiche'
  where von = 'D1.app.wochenplanAufbauen' and nach = 'D1.app.materialPlanen' and signal = 'nachricht Mitteilung in der App « dein Plan » (from: dispo) an jede eingeplante Person, in der Sprache ihrer Akte';
update public.vernetzung_folgen set signal = 'nachricht Mitteilung in-app « dein Plan » (from: dispo) à chaque homme servi, dans la langue de sa fiche'
  where von = 'D1.app.wochenplanAufbauen' and nach = 'D1.app.mitAutoPlanen' and signal = 'nachricht Mitteilung in der App « dein Plan » (from: dispo) an jede eingeplante Person, in der Sprache ihrer Akte';
update public.vernetzung_folgen set signal = 'cloche fahrgemeinschaft_bestaetigt aux passagers et au conducteur (meldeTeilnehmer)'
  where von = 'D1.befehle.fahrgemeinschaft' and nach = 'D1.befehle.tankAnfrage' and signal = 'cloche fahrgemeinschaft_bestaetigt an Mitfahrer und Fahrer (meldeTeilnehmer)';
update public.vernetzung_folgen set signal = 'nachricht Mitteilung in-app (planErinnerung) à chaque MA joignable'
  where von = 'D1.bestaetigung.erinnern' and nach = 'D1.bestaetigung.maAntwortet' and signal = 'nachricht Mitteilung in der App (planErinnerung) an jeden erreichbaren MA';
update public.vernetzung_folgen set signal = 'nachricht Mitteilung in-app « dein Plan » (from: dispo) à chaque homme servi, dans la langue de sa fiche'
  where von = 'D1.einsatzsteuerung.schichtDetailPflegen' and nach = 'D1.bestaetigung.maAntwortet' and signal = 'nachricht Mitteilung in der App « dein Plan » (from: dispo) an jede eingeplante Person, in der Sprache ihrer Akte';
update public.vernetzung_folgen set signal = 'nachricht Mitteilung in-app « dein Plan » (from: dispo) à chaque homme servi, dans la langue de sa fiche'
  where von = 'D1.einsatzsteuerung.wochePlanenUndSenden' and nach = 'D1.bestaetigung.maAntwortet' and signal = 'nachricht Mitteilung in der App « dein Plan » (from: dispo) an jede eingeplante Person, in der Sprache ihrer Akte';
update public.vernetzung_folgen set signal = 'cloche « Rechnung einer Baustelle zugeordnet » à chefin et projektmanager, RE posé au plan'
  where von = 'D2.ln.rechnungBestaetigen' and nach = 'D2.ln.zahlungseingang' and signal = 'Glocke « Rechnung einer Baustelle zugeordnet » an chefin und projektmanager, RE im Plan gesetzt';
