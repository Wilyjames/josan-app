DEMANDE M1.a3-sql → A.mig : un numéro de migration pour A3-a3-sql-01 (branche m1/a3-sql-fix-1113, depuis ee18deeb2c).
Objet : fahrzeuge.notiz et fahrzeuge.daten sont lisibles par tout compte connecté (policy using(true), 20260717200000:299). En prod, notiz est remplie pour 46 véhicules sur 48.
Correction, calquée sur 20261111111400_lot_l_med_maske_nicht_direkt :
- un interrupteur read_from["fuhrpark:fahrzeug_notiz_eng"] = "an", AUS par défaut ;
- un déclencheur AFTER sur app_config (clé read_from), qui n'agit que si CET interrupteur change d'état.
- AN : revoke select on fahrzeuge from public, anon, authenticated, puis grant select(toutes les colonnes sauf notiz et daten) to authenticated.
- quitter AN : grant select on fahrzeuge to authenticated, c'est le retour.
- 2 fonctions SECURITY DEFINER, avec revoke all from public, anon, authenticated, sans aucun grant.
Aucune donnée touchée, aucune policy changée. La pose ne fait rien tant que l'interrupteur est AUS.
Qui perd quoi (AN) : tout compte perd la lecture REST DIRECTE de fahrzeuge.notiz et fahrzeuge.daten. Aucun écran ne la fait. Les lecteurs réels sont kraftstoff/repository.js:2580 (colonnes explicites, sans notiz) et les fonctions DEFINER kvl_zeilen, kvl_quelle_sql et d5_schreib_zeile_gleich. Le Fuhrpark garde la note par le KV state:fuhrpark.
Prototype PGlite (monde complet) : AUS, Mitarbeiter et Fuhrpark lisent ; AN, 42501 pour les deux et la liste reste lisible ; au retour, l'ACL redevient identique.
Il me faut un numéro dans ta plage, et ton OUI.
