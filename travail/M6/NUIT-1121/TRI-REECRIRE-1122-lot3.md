# TRI « À RÉÉCRIRE » — lot 3 (22.11) — mesuré sur la prod fd93c08627, lecture seule

Méthode : pour chaque n°, lignes ajoutées par la branche (hors bancs, hors docs) cherchées mot pour mot sur fd93 ; puis, pour celles qui manquent, recherche du même défaut corrigé autrement (migration renumérotée, corps comparé hors commentaires, marqueur FAUTE-…, interrupteur).

| n° | verdict | preuve courte (fichier:ligne sur fd93) | taille | paie ? |
|---|---|---|---|---|
| 733 | ABSORBÉ | migrations 20261108210000 et 240000–240300 identiques sur fd93 ; rechteKatalog.js:114 et :183 (sonder.aufgabe_geben) ; roles.js:1754 (darfAufgabeGebenRecht) | — | non (droits du chat Dispo) |
| 735 | ABSORBÉ | réécrit « fin de fichier » : ablage.js:874 (strengAktiv) et :1957 (gleicherName) ; kontrolleErfassenTuer.js:81 ; register.js:172 (n°57) ; suche.js:296 (mitGrenzen) ; vertrauen.js:1185 et :1335 (n°59) ; herkunft.js:34 et :213 (n°55). Reste seulement une copie morte de passwortFehlerText dans kontenFehler.js:162 (personne ne l'importe) : ménage, pas un défaut | — | non |
| 749 | ABSORBÉ | demi-pièce : materialName.js:319 (stueckGanzFehlerEinheit), bewegung.js:979, logic.js:3561 ; virgule : ZahlFeld dans MaterialAktionSheet/Baustellen/Verfolgung ; article supprimé : repository.js:801 ; Miete périmée : miete.js:60 et repository.js:3387 | — | non (Material) |
| 750 | ABSORBÉ | rechteKatalog.js:109 (standard + chefin) ; migration renumérotée 20261113433210_f94_gf_fuehrerschein_standard.sql ; rechte-saat.mjs:36 | — | non |
| 751 | ABSORBÉ | règles de paie posées derrière l'interrupteur lohn_revue_lib (AUS) : lohn.js:173 (zuschlagZahlt), :1073–1074 (minOk), :1248 (R2) ; le reste est sur fd93 : vertrag.js:53, maSuche.js:19, konsequenzen.js:48, entscheidungen.js:1127, globalSuche.js:329, treffpunkt.js:37–42, baustellen-adresse.js:91, format.js:237, fehlerKlartext.js:251, woche.js:1404 | — | oui (lohn.js) — absorbé sous interrupteur AUS, pas de calcul changé tant que AUS |
| 759 | ABSORBÉ | 422100 et 422300 identiques sur fd93 ; 422000 et 422200 remplacées par 20261111109100_geld_sicht_schalter.sql (lot J) + 20261111422400_s_flotte_miete_kaution_stand_geld_sicht_greffe.sql (en-tête l.1–30 le dit) | — | non (montants Miete/Kraftstoff, pas lohn) |
| 788 | ABSORBÉ | 20261113432340_t38r16_klassen_system_und_reprise.sql:39 pose les classes de audit_kette et pruefer_zugang (en « system », décision postérieure) | — | non |
| 789 | ABSORBÉ | T18 v1 remplacé par la v3 : 20261113432690_t18_sicherung_taeglich_und_aussen.sql (corps = v3) ; scripts/sicherung/*.mjs sur fd93 | — | non |
| 790 | ABSORBÉ | migration renumérotée 20261112418520_ba09_umbenennen_warueck_verwaltung.sql (l.234, l.306, porte e23), reprise dans 20261113432950 ; warteschlange.js:62 (ohneMaFaden) ; MitteilungenZentrale.jsx:128 ; lignes ln/hooks.js présentes | — | oui (ln/hooks.js) — absorbé |
| 791 | ABSORBÉ | remplacé par la v4 20261113432600_m2_fuhrpark_fuehrerschein_tl_el_v4.sql (numéro masqué « ••• » pour la part dispo et les cinq profils, l.1–40) | — | non |
| 792 | INCERTAIN | 57014 corrigé seulement sous interrupteur : 20261113432400_m3_koepfe_p1_schluessel_lesen_v2.sql l.165–175 et l.202–208 (EIN) ; la branche AUS appelle encore dokumente_ma_wurzeln dans « where w = any(f(…)) » (l.176–184 chemin des têtes, l.209–219 chemin du blob). À mesurer : valeur de read_from["dokumente:ketten_filter_vorher"] / ["dokumente:ma_beteiligt_schluessel"] en prod (si EIN → ABSORBÉ) ; sinon temps de rpc/dokumente_ketten_der_ids sous AUS sur un gros state:dokumente (si 57014 → DÉFAUT PRÉSENT, petit lot) | petit si présent | non |
| 793 | ABSORBÉ | migration identique à 20261113432690 ; le workflow GitHub de la branche a été retiré à dessein (décision dans 2c794a57a5), remplacé par workers/sicherung/src/*.js sur fd93 | — | non |
| 795 | ABSORBÉ | renumérotée 20261113433220_g38_eine_fiche_ein_konto.sql, corps identique (hors commentaires) | — | oui (accès à la paie par compte lié, lecture ; pas de calcul) — absorbé |
| 796 | ABSORBÉ | renumérotée 20261113433230_g42_kv_spiegel_fehler_alarm.sql, corps identique | — | non |
| 798 | ABSORBÉ | 431380 → 20261113432390_m2_dokumente_kopf_beteiligt_spalte.sql (identique) ; 431390 → v2 20261113432400 (l.1–27) | — | non |
| 799 | ABSORBÉ | 401800/401810/401820 → 20261113432690/432700/432710, corps identiques ; workers/sicherung/src/{index,nacht,tabellen}.js sur fd93 (1 à 3 lignes d'écart) | — | non |
| 810 | ABSORBÉ | renumérotée 20261113433130_t38r16_s2_purge_siegel.sql, corps identique | — | non |
| 811 | ABSORBÉ | module src/modules/bautagebuch/ sur fd93 ; BautagebuchEintrag.jsx:13 et :135 (JosanWahl, plus de select natif) ; migration 20261113432760_t48_bautagebuch_eintrag.sql identique | — | non |
| 813 | ABSORBÉ | les 19 points (12–36) sont sur fd93, réécrits, souvent derrière un interrupteur : ex. modulSuche.js:78 (16), ordnung.js:116 (17), abschluss/repository.js:462 (20), abschluss/logic.js:103 et :219 (21), dispoAnsicht.js:75 (30), ErfahrungAbschnitt.jsx:282 (31), lnZiel.js:14 + ln/logic.js:649 (33), ketteKompass.js:155 (14), ketten/repository.js:720 (13) ; 35 : warteschlange.js:306, mots différents mais même règle | — | oui (Monatsabschluss, LohnBereich, ln) — absorbé |

Compte : ABSORBÉ 18 · SANS OBJET 0 · DÉFAUT PRÉSENT 0 · INCERTAIN 1 (792).

Note : les « ABSORBÉ » sous interrupteur AUS (751, 813, 792 côté EIN) veulent dire que le code est sur la prod, pas que la règle est allumée.
