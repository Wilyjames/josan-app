PRÊT · contrôle maison par maison, 1 (Einsatzleitung, Wochenplan, Baustelle, Mitarbeiter, Projektmanager, Projekte, Teamleiter, Anträge) · c2/direkt-innen-w1-1223 @ 12e5fd91f56 · égalité 47/47 à quatre moments (23.12. la nuit et le jour, dimanche 27.12., 01.01.2027), base inventée partagée avec l'app · pas un Teil, donc pas de ms
FINI · ligne 21, et le même contrôle rejoué sur deux autres mondes (fin de semaine, changement d'année) à la place de R1, déjà fait par une dizaine de fenêtres

**Écarts trouvés, corrigés à la source** (tout sous la clé existante `planspiel:innen_modell_1222`)
| Maison | Elle disait | Maintenant |
|---|---|---|
| toutes celles des Schichten | une nuit commencée la veille est « vorbei » dès minuit, une Schicht finie à midi est « à venir » | vorbei quand elle est finie (heure de Berlin), comme l'écran Durchführung |
| Wochenplan, Baustelle(n), Projekte | « n Schichten können so nicht stattfinden » comptait des Schichten passées | le passé est dit à part |
| Wochenplan, Einsatzleitung | une place avec Funktion et sans nom n'était pas vue | « Posten offen » = la règle de l'écran |
| Einsatzleitung | « erledigt » sans avoir lu la Durchführung ; « x von y fällig » comptait dans x une nuit en cours | lue par sa source ; x et y portent sur les mêmes Schichten |
| Projektmanager, Projekte | « Kein Vertragswert eingetragen », autres heures que l'écran | la fonction de l'écran Projekte |
| Anträge, Verwaltung, QM | heures avec la pause | sans la pause |
| Mitarbeiter | un vieux refus « nicht gelesen » | « abgelehnt » |

**Pour COORD2.** Aucune migration, aucune clé nouvelle. Fichiers partagés touchés : `_w1.js`, `_w3.js`, `einsatzWoche.js`, `innenW3Lesen1222.js`, `innenW3Auszug1222.js`, `wirtschaftModell1222.js` (un export). Fusion d'essai avec einzel, bau, sakra et signale : sans conflit, 57/57 tests de `planspielFassung`. Avec lauf : sans conflit, tests non joués. Une égalité prouvée contre l'ancien `bau.json` ou `einzel.json` se rejoue après cette fusion : les textes et les heures changent.
**Pour C2-PLAN-BILD (`bau`) et C2-PS-INTERIEURS-3 (`einzel`)** : « Signale: nicht gelesen » dans les maisons vient de l'appel sans `meldungenWer`. Passer `meldungenWer: sitzungsWer(K.profil)` (`host/innenMeldungen1220.js`) à `innenLesen` dans `direkt/hilfe/innenLauf.js` ; `direkt/innenViele.js` ne le prend pas encore. Essayé avec `innenLesen` seulement : les Signale sont lus, sauf dans la maison Projekte.
**Rejouer** : `BANK_TMP=<dossier> node scripts/planspiel-direkt-1223/haus-gegen-app.mjs --karte <clés>.tsv [--versatz <heures>]` ; sortie 0 = tout égal.

**Tests** : suite planspiel1215 + zwillingRegler, UTC et Berlin : 6 593 verts, 5 rouges dans chaque fuseau. Les 5 mêmes sont rouges sur la base 339836e4ede sans mon travail : flux-lesen ⑤, flux-sinn ⑧, planspiel-flux ⑦, wenn-eins-hand `plan.besetzen`, inventar (fichiers générés pas à jour).
**Manques, dits et non comblés** : Teamleiter n'a aucun chiffre (cohérent avec l'app), mais ses cas de la Lage n'y figurent pas. « Tagesberichte n von m » n'a été comparé à aucun écran.
**Pas vérifié** : la base réelle ; les autres profils que la Geschäftsführung.
