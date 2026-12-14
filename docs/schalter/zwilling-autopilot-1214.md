# zwilling:autopilot_1214 — l'autopilote (clé maîtresse)

Ordre de la propriétaire (14.12.2026) : « tout laufe automatiquement, von allein, sauf la paie ».

- **Quelle** : `app_config.read_from`, valeur `"an"`. Toute autre valeur, ou clé absente = AUS = l'app d'aujourd'hui, à l'octet.
- **Lecteur commun** : serveur `public.autopilot_an(domaine)` / `public.autopilot_tx(domaine)` (cache de l'instruction),
  client `autopilotAn(domaine)` (`src/lib/autopilot/autopilot.js`). = maîtresse AN **et** `autopilot:<domaine>_1214` AN.
  Domaines : `netz` (maîtresse seule), `plan`, `terrain`, `ln`, `geld`, `res`, `verw`, `komm`. Aucun domaine « paie ».
- **Migrations** : `20261214120000_autopilot_meister.sql` (lecteurs), `20261214120100_autopilot_netz.sql` (le Netz), `20261214120200_autopilot_autonomie.sql` (§14), `20261214120300_autopilot_mein_zwilling.sql` (Mein Zwilling : signaux par profil, étapes paie/geld en titre seul ; exige zwilling:q2_konzept_1213 + zwilling:ein_zustand_1213).
- **AN, le Netz** : chaque classe de protection sauf `paie` (et « neu », non classé) au niveau du réglage (`stufen_standard`,
  plafonné par `stufe_max`) ; `unumkehrbar` et `kunde` au niveau 2 (exécution seule après `einspruch_stunden`, annulable) ;
  les gestes restés « vorgeschlagen » sont repris (25 par passage) ; les propositions suivent le niveau effectif
  (`netz_vorschlaege_folgen`, la voie existante) ; le Cockpit dit « Heute automatisch erledigt » et ne garde en
  « Wartet auf dich » que la paie, le non classé et l'Einspruch en cours.
- **Jamais** : au-dessus de `netz:stufen_1201` ; en mode test ; une action classée paie. Plafonds de cloches intacts.
- **Exige** : `netz:motor_1201` AN, un passage pg_cron de `netz_vorschlaege_folgen()` (déjà prévu par 000900, geste de Z1).
- **Inverses** : `supabase/rollback/20261214120300_autopilot_mein_zwilling_inverse.sql`, `…120200_autopilot_autonomie_inverse.sql`, `…120100_autopilot_netz_inverse.sql` puis `…120000_autopilot_meister_inverse.sql`.
