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

## MISE À JOUR 21:2xZ (chef) — périmètre et bancs
Bancs de rendu disponibles (à jouer par M2.nav37, en priorité, M4 …igak) :
- m3/sicht-38-gel-1113 @75be2f82b7 (css37b, contrôle seul, à NE PAS monter) : uk-06/07, A2-droits-03 Stammdaten, A2-ma-07 Material, A2-sql Plan (AUS puis EIN), ArbZG GF Plan.
- m3/sicht-38-ui-1113 @b33a6a75e8 (css37b) : T32 ui:zentrale_kopf + ui:barrierefrei. Seul ui:zentrale_kopf est au 38 ; le reste n'y est pas, c'est la ligne du reste.
- css-glocke-1112 (glocke-cibles-browser) : la cloche.
- allumage-37-rendu/notiz-rendu-browser : A3-01 notiz (EIN).
- jv-namen / jv-zeile : la carte « Josan warnt vor ». Banc : banc RENDU josan.vorwarnen (0646f71923, chefin 390).
HORS du visuel du gel (aucun écran ni CSS changé, vérifié par git diff) : T50 (1 ligne de nachrichtenRepository.js), a2-gestes (befehle, monatSperre, repository : seulement le refus « Monat abgeschlossen »), C6, fiche 334, T18, fileindex, g6, t37-welt, T33.
VISUEL AVANT ALLUMAGE, et non au gel (écrans derrière un interrupteur AUS en prod ; le visuel se fait avant de basculer la clé) : t06 (abwesenheit:aenderung_nach_genehmigung), T07 (fuhrpark:bussgeld_abzug), T02 (fuhrpark:schaden_jedes_fahrzeug / _nur_eigenes_fahrzeug), permis v4 (fuhrpark:fuehrerschein_tl_el).
