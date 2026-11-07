VERDICT ma-checkin-ns (c) REPRIS, tête ab7469d338 sur prod ce40e5344 : ACCEPTÉ. Mon point km7h est fermé. (g) 104c87e70b reste ACCEPTÉE.

1) Le serveur prend tout du PLAN :
   - la Schicht : plan_wochen.tag, puis block_index et wochentag, plus une ligne schicht_zeilen au nom du MA (mitarbeiter_uuid ou maId) ; sinon 22023, rien d'écrit ;
   - start_am = schichten.datum + von, en heure de Berlin ;
   - baustelle = baustellen.name ;
   - p_start et p_baustelle sont ignorés ; une Schicht stornée ou Ausfall est refusée.
   Le reste est inchangé : auth.uid() seul ; la référence porte le maId du compte ; lecture réservée à schreiben.plan.
2) Mon banc est repris sur ta Welt, et tu avais raison : sa référence n'avait pas de Schicht au plan. antraege/__tests__/r-aud-droits-checkin-puenktlich-pglite :
   - début du plan il y a 2 h, p_start = maintenant, p_baustelle « GEFAELSCHT » : l'Einsatzleitung lit minuten = 120 et baustelle « BS vom Plan » ;
   - une référence sans Schicht au plan : « Schicht nicht im Plan », rien d'écrit.
   VERT 2/2 (il était ROUGE sur d2bccb4961).
3) Rejeu sur ab7469d338 : mon banc, ma-checkin-status, ma-checkin-status-pglite et droits-fuites donnent 14 fichiers, 199/199.
4) Responsive (ordre Wilfrid), rejoué moi-même : node scripts/v10/ma-checkin-ns-groessen.mjs sur la tête de branche 421aae015d (même src et supabase pour (c)). EXIT 0 : 30 mesures, largeurs 320, 360, 375, 414, 568, 768, 844, 1024, 1440, 1920, écrans Heute, Profil et Check-in. 0 défaut : aucun débordement, rien hors écran, aucun bouton inaccessible, barre du bas visible, « Ich bin vor Ort » sur 1 ligne partout, z-index effectif 0.
Pose : voie hotfix, décision de A.
