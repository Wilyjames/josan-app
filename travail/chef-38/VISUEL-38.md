# CONTRÔLE VISUEL DU GEL 38 (règle du propriétaire 16:54Z) — liste du chef M1.ba-24
Pour M2.nav37 et M2.nav37b, sur la TÊTE GELÉE (sha donné dans le message de gel).
Chaque écran est vu en 390 et en 1440 de large, en clair et en sombre, pour chaque rôle concerné, avec l'interrupteur sur AUS puis sur EIN quand il y en a un. Captures listées ; « défauts vus : 0 » ou la liste des défauts.
Rendu attendu : une ligne par écran (écran, rôle, AUS/EIN, 4 captures, défauts).

| wagon | écran(s) | rôle(s) | interrupteur |
|---|---|---|---|
| .jv-namen + jv-v10 (CSS assistenz.js) | carte « Josan warnt vor » (josan-vorwarnung) : lignes et noms longs | chefin, dispo | josan.vorwarnen |
| t06 | MA › Urlaub › « Änderung beantragen » (MaUrlaubAenderung, champs date DatumFeld) ; Verwaltung › Abwesenheiten › Urlaub-Änderungen | mitarbeiter, verwaltung | (clé t06, AUS par défaut) |
| T07 Bußgeld | Fuhrpark › Ereignisse (Bußgeld, proposer / retirer) ; Lohn › Abzüge › FUHRPARK-ABZÜGE (bestätigen / ablehnen) | fuhrpark, lohn | fuhrpark:bussgeld_abzug |
| T02 | Fuhrpark › Schaden (chaque véhicule) | fuhrpark | (voir la fiche T02) |
| T32 | ui:zentrale_kopf : LN-Zentrale, Controlling, Personal, Lohn-Automatik, Dokumentation, Fuhrpark (11 écrans) | gf, verwaltung, lohn, fuhrpark | ui:zentrale_kopf |
| A2-droits-03 | Stammdaten › Rechte (texte « ohne Wirkung » de sonder.verdienst_eigen), écran master | master | — |
| A2-ma-07 | MA › Material (mtFoto) | mitarbeiter | — |
| permis v4 | Führerschein TL/EL | teamleiter, einsatzleiter, fuhrpark | (voir la fiche v4) |
| T50 | écrans de la fiche T50 | voir la fiche | voir la fiche |
| a2-gestes (A2-gestes-03) | Bestätigung / Rückmeldung sur un mois clos (refus « Monat abgeschlossen ») | einsatzleiter, dispo | — |
| uk-06/07 | Unterkunft (écrans de la fiche) | dispo, verwaltung | voir la fiche |
| cloche client (hotfix-team-glocke) | cloche Team | dispo | — |
| A3-01 notiz | MA › Tank et Neue Anfrage ; Fuhrpark (notiz courte) | mitarbeiter, fuhrpark | fuhrpark:fahrzeug_notiz_eng |
| A2-sql mineures (R2 5a) | Plan : semaine archivée verrouillée ; Übernahme/Rückgabe verrouillée | dispo | planung-archivierte-woche-gesperrt, uebernahme-rueckgabe-gesperrt |
| hotfix ArbZG GF (432650/432660) | GF : exception ArbZG, 4 jours par Baustelle ; pause | gf, chefin | planung:arbzg_streng (aus) |
| C6, fiche 334, T18, fileindex, g6, t37-welt, T33 | aucun écran changé (doc, banc, SQL ou worker) : RIEN à voir | — | — |
Rendu à M1.ba-24 (chef du 38), copie M4.
