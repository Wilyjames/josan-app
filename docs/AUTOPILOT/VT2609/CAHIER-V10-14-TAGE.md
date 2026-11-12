# JOSAN GmbH | V10 Vollunternehmenstest

**VT2609-V10-360-14T**

## JOSAN DIGITAL TWIN, V10

### Vollunternehmenstest 360, simulation complète de la vie de l'application, sur 14 jours

Master-Testbuch pour une campagne de 14 jours dans l'application normale, avec 15 Mitarbeiter fictifs, 14 profils Disposition, 7 Baustellen et une vérité opérationnelle, administrative et financière unique.

Ce cahier est la version sur 14 jours du cahier V10 du 05.09.2026 (VT2609-V10-360, 21 jours du 21.09 au 11.10.2026). Il en reprend chaque bloc, chaque table, chaque charge et chaque oracle sans en retirer un seul ; seules les dates et la chronologie changent. Le détail du passage de 21 à 14 jours est en Annexe C.

| Indicateur | Valeur |
|---|---|
| Mitarbeiter | 15 |
| Profils Dispo | 14/14 |
| Baustellen | 7 |
| Durée | 14 jours |
| Erlös | 189.300 € |
| Kosten | 130.830 € |
| Gewinn | 58.470 € |
| Marge | 30,89 % |

**Principe V10.** Aucun module n'est considéré testé de façon isolée. Chaque fait doit produire une conséquence dans d'autres profils ou modules. Le test est réussi uniquement si toute l'entreprise raconte la même histoire, du terrain au Lohn, du Lohn au Nachweis, du LN à la Rechnung, puis de la Rechnung et des Kosten à la Rentabilität.

| | |
|---|---|
| Run-ID | VT2609-V10-360-14T (les objets de simulation gardent le préfixe VT2609-) |
| Période | 24.09.2026 (jeudi) au 07.10.2026 (mercredi), 14 jours |
| Environnement | application normale, sur le staging, avec exactement la version en ligne ; aucune restauration globale comme méthode de cleanup |
| Temps | temps réel du 24.09 au 07.10, ou temps piloté (Testuhr) ; les dates du cahier sont les dates métier dans les deux cas |
| Base documentaire | ABBILDUNG JOSAN COCKPIT, Stand 05.09.2026 |

Tous les noms VT, montants, comptes et situations de ce document sont des données de simulation.

## Sommaire opérationnel

| # | Chapitre |
|---|---|
| 1 | Cadre V10 et charge de simulation |
| 2 | Dataset Mitarbeiter et Funktionen |
| 3 | Lohn et Nachweis, oracle transversal |
| 4 | Baustellen, Erlös et oracle économique |
| 5 | Kosten par source et par Baustelle |
| 6 | Statistiker, test complet du profil |
| 7 | Gouvernance : Geschäftsführung, Teamleiter, Aufgaben et Ziele |
| 8 | Einsatzleitung, Planung et Planungsassistent |
| 9 | Mitarbeiter, toutes les demandes et fonctions |
| 10 | Verwaltung, Dokumente, Schulung et PSA |
| 11 | Material, Fuhrpark, Kraftstoff, Unterkunft et Fahrgemeinschaft |
| 12 | LN, Projektmanager, Nachträge et Postfach |
| 13 | Chat, Schwarzes Brett, Notifications et langues |
| 14 | Droits, CAS, Offline, Monatsabschluss et Diagnose |
| 15 | Chronologie 14 jours et événements T4/T5 |
| 16 | Coverage PDF, Gate Sweep, cleanup et critères PASS |
| A | Incohérences et gaps à vérifier explicitement |
| B | Feuille de validation de la campagne |
| C | Le passage de 21 à 14 jours |

**Règle de lecture.** Les lettres A à BH reprises dans les titres correspondent aux blocs de la V10. Le document les regroupe en chapitres pour l'exécution, sans changer la logique du test.

## 1. Cadre V10 et charge de simulation

### A. Ce que V10 doit réellement simuler

Pendant 14 jours, les objets et acteurs ci-dessous existent simultanément. Aucun reset fonctionnel n'est autorisé entre les événements. La charge est celle des 21 jours, portée par 14 jours : elle est donc plus dense chaque jour.

| Élément | Charge V10 |
|---|---|
| Mitarbeiter | 15 |
| Profils Disposition | 14/14 |
| Langues MA | 6/6 |
| Baustellen | 7 |
| Projekte | 7 |
| Fahrzeuge | 8 |
| Unterkünfte | 4 |
| Materialartikel | 8+ |
| Schicht-Zuweisungen | env. 210 |
| Funktionen par MA | 5 |
| Couples MA × Funktion réellement travaillés | 75/75 |
| Mitarbeiter-Anträge / actions | 200+ |
| Fahrgemeinschaften | 25+ |
| Kraftstoff-Anfragen | 30+ |
| Materialbewegungen | 50+ |
| LN-Zyklen | 21 |
| Aufgaben GF/TL | 30+ |
| Ziele GF/TL | 20+ |
| Lohn-Klärungen | 15+ |
| Nachweise potentiels | jusqu'à 60 |
| Kostenquellen | toutes celles documentées |
| Rechnungen | 7+ |
| Monatsabschluss | schließen, öffnen, schließen |

Comment 210 Zuweisungen tiennent en 14 jours : 15 Mitarbeiter sur 14 jours calendaires font 210 journées possibles. Les week-ends et le Feiertag sont travaillés par des équipes tournantes (ce qui alimente SZ et FZ), et un homme peut porter deux Schichten le même jour sur deux Baustellen différentes (ce qui alimente « plusieurs Baustellen » et « plusieurs Pausen » du Nachweis). Les absences (Krank, Urlaub, UP) sont couvertes par des Ersatz, donc par des Zuweisungen supplémentaires.

Comment 21 cycles LN tiennent en 14 jours : les 7 Baustellen ont chacune 3 Leistungsabschnitte au lieu de 3 semaines calendaires (24. au 28.09., 29.09. au 03.10., 04. au 07.10.). Chaque Abschnitt produit un LN par Baustelle.

### U. Chaque profil reçoit un Arbeitsvertrag de test

Un profil n'est pas considéré couvert parce qu'il a simplement ouvert son écran. Il doit recevoir des faits d'autres profils, agir dans son périmètre, produire un résultat attendu et créer une conséquence consommée ailleurs.

| Profil | Travail minimum V10 | Output obligatoire |
|---|---|---|
| Master | Comptes, Rechte, Diagnose, CAS, sessions, guards système | Intégrité |
| Geschäftsführung | Ziele, Aufgaben, Anträge, Nachträge, Schuldfragen, Wirtschaft, Abschluss | Décisions finales |
| Teamleiter | Koordination, Ziele, Aufgaben, Überwachung, Berichte, Eskalationen | Orchestration |
| Einsatzleitung | env. 210 Zuweisungen, confirmations, absences, Ersatz, Ist | Vérité terrain |
| Lohn | 15 paies, Nachweise, Klärungen, Büro, Abzüge, Export | 91.500 € |
| Verwaltung | Dossiers, docs, Schulung, PSA, Urlaub, Kosten | 7.290 € |
| Material | Lager, QR, Ausgabe, Rückgabe, Verlust, Schaden | 5.950 € |
| Fuhrpark | 8 FZ, Führerschein, TÜV, Zuordnung, Ereignisse, Kosten | 4.910 € |
| Kraftstoff | 30+ Anfragen/Belege | 8.400 € |
| Unterkunft | 4 logements, contrats, nuits, paiements | 6.500 € |
| Fahrgemeinschaft | 25+ Fahrten | km évités + Fuel modifié |
| Statistiker | Moteur économique complet | 58.470 € Gewinn |
| LNB | 21 cycles LN | Preuves client |
| Projektmanager | Soll/Ist/Nachträge | Erlös supplémentaires |
| Mitarbeiter/Sakra | Application MA complète | Faits terrain |

## 2. Dataset Mitarbeiter et Funktionen

### B. Les 15 Mitarbeiter

Chaque fiche contient adresse, langue, Vertragsart, Steuerklasse, 5 Funktionen, Lohnkonditionen, Dokumente, Urlaubskonto, Startpunkt, disponibilités et, si pertinent, Führerschein/Fahrzeug.

| MA | Startpunkt | Sprache | Lohnkosten cible |
|---|---|---|---|
| M01 | Bahnhofstr. 23, 64372 Ober-Ramstadt | DE | 6.500 € |
| M02 | Am Hauptbahnhof 20, 64293 Darmstadt | TR | 6.200 € |
| M03 | Im Hauptbahnhof, 60329 Frankfurt | FR | 6.100 € |
| M04 | Bahnhofplatz 1, 55116 Mainz | EN | 6.400 € |
| M05 | Bahnhofsplatz 1, 65189 Wiesbaden | DE | 6.000 € |
| M06 | Am Hauptbahnhof 14a, 63450 Hanau | RO | 5.900 € |
| M07 | Ludwigstr. 2-4, 63739 Aschaffenburg | PL | 6.800 € |
| M08 | Willy-Brandt-Platz 5, 69115 Heidelberg | FR | 6.100 € |
| M09 | Willy-Brandt-Platz 17, 68161 Mannheim | TR | 5.800 € |
| M10 | Pasadenaallee 1, 67059 Ludwigshafen | DE | 6.000 € |
| M11 | Bahnhofplatz 1a, 76137 Karlsruhe | EN | 6.700 € |
| M12 | Bahnhofstr. 1, 67655 Kaiserslautern | RO | 5.900 € |
| M13 | Am Hauptbahnhof 6-12, 66111 Saarbrücken | PL | 5.600 € |
| M14 | Bahnhofsplatz 9, 90443 Nürnberg | DE | 7.200 € |
| M15 | Bahnhofplatz 4, 97070 Würzburg | TR | 4.300 € |
| TOTAL | | | 91.500 € |

### C. Les 5 fonctions de chaque Mitarbeiter

| MA | 5 Funktionen réellement travaillées |
|---|---|
| M01 | 100 / 150 / 250 / 300 / 325 |
| M02 | 100 / 175 / 250 / 350 / 375 |
| M03 | 150 / 200 / 275 / 325 / 400 |
| M04 | 175 / 225 / 250 / 300 / 425 |
| M05 | 100 / 150 / 275 / 350 / 400 |
| M06 | 200 / 225 / 250 / 325 / 375 |
| M07 | 100 / 175 / 300 / 350 / 425 |
| M08 | 150 / 200 / 275 / 325 / 400 |
| M09 | 175 / 225 / 250 / 375 / 425 |
| M10 | 100 / 150 / 200 / 300 / 325 |
| M11 | 175 / 250 / 275 / 350 / 400 |
| M12 | 100 / 200 / 225 / 300 / 375 |
| M13 | 150 / 175 / 250 / 325 / 425 |
| M14 | 100 / 225 / 275 / 350 / 400 |
| M15 | 150 / 200 / 250 / 375 / 425 |

**Oracle fonctions.** 75/75 couples Mitarbeiter × Funktion doivent avoir une trace Stammdaten, Plan, Bestätigung, Durchführung, Ist, Lohn, Nachweis. Une fonction seulement enregistrée dans le profil ne compte pas comme testée. Sur 14 jours, chaque homme a donc en moyenne une fonction différente tous les deux jours ouvrés.

## 3. Lohn et Nachweis, oracle transversal

### D. Le Nachweis devient un objectif majeur

Chaque Nachweis doit être volontairement dense. V10 ne cherche pas seulement la couverture globale ; il cherche un remplissage maximal pour chaque Mitarbeiter.

| Champ / situation | Exigence par MA |
|---|---|
| Grundlohn | oui |
| Zus. Lohnkosten | oui |
| 5 fonctions propres | oui |
| Tag/Datum | oui |
| von/bis | oui |
| Plusieurs Pausen | oui |
| Std. | oui |
| UZ | oui |
| NZ | oui |
| SZ | oui |
| FZ | oui |
| Plusieurs Baustellen | oui |
| VMA lorsque applicable | oui |
| Krank | oui |
| Urlaub | oui |
| Feiertag | oui |
| UP | oui |
| Büro | oui |
| AZK Vormonat | oui |
| AZK Aufbau | oui |
| AZK Abbau | oui |
| AZK NEU | oui |
| Vorschuss-Abzug | oui |
| Kraftstoff-Abzug | sur plusieurs MA |

**KPI Nachweis.** Nachweis-Füllgrad par Mitarbeiter ≥ 85 % des zones réellement alimentables. Le portfolio des 15 Mitarbeiter doit couvrir 100 % des champs alimentables du gabarit officiel.

### E. Deux Nachweise par Mitarbeiter et par mois

Chaque MA exécute réellement Baustelle + Büro en septembre (24. au 30.09.) et en octobre (01. au 07.10.). Potentiel : 15 × 2 domaines × 2 mois = 60 Nachweise. Les deux documents et les deux chaînes AZK restent indépendants. La fenêtre de 14 jours a été placée pour couper les deux mois en deux moitiés égales de cinq jours ouvrés.

### AH. Lohn ne corrige jamais silencieusement les sources

| MA | Anomalie volontaire de Klärung |
|---|---|
| M01 | Ist |
| M02 | Krank + Arbeit |
| M03 | UP + Schicht |
| M04 | Büro + Baustelle collision |
| M05 | Bestätigung |
| M06 | Dokument |
| M07 | Funktionssatz |
| M08 | AZK |
| M09 | Tausch |
| M10 | LN/Schicht |
| M11 | Kraftstoff-Abzug |
| M12 | Vertragsgrenze |
| M13 | Ausfall |
| M14 | Tagesstunden |
| M15 | Austritt |

Lohn ouvre la Klärung et sollicite le profil responsable du fait source. Le correctif doit être appliqué dans le module d'origine, puis Lohn se recalcule. Aucun « repair » financier silencieux n'est admis.

### AI. Lohn-Freigabe dans les deux sens

1. Freigabe normale
2. Freigabe bloquée par Pflichtdokument
3. Freigabe bloquée par Klärung
4. double Freigabe refusée
5. Freigabe zurücknehmen avec motif
6. correction source
7. re-Freigabe

### AJ. Lohn et Statistik doivent arriver au même centime

**Règle de centime.** Somme des Lohnkosten des Schichten d'une Baustelle = masse salariale agrégée de cette Baustelle dans Statistik. Le Statistiker ne voit jamais les noms ou taux individuels, mais le total doit être identique au centime.

### AK. Durchführung comme source verrouillée

Flux quotidien : SAKRA meldet, Einsatzleitung contrôle, anwesend/abwesend, Ist von/bis, Situation bestätigen, Kontrolle abschließen. Les valeurs verrouillées sont celles utilisées par LN et Lohn.

### AU. FZ : configuration réelle contre Nachweis

V10 ne hardcode ni 100 % ni 125 %. Il lit la configuration active puis compare Konditionen, Lohnberechnung, Nachweis-Prozentsatz, Betrag, DATEV, Statistik. Toute divergence est un CRITICAL LOHN BUG. Le Feiertag de la fenêtre est le 03.10.2026, un samedi.

## 4. Baustellen, Erlös et oracle économique

### F. Les 7 Baustellen

| Baustelle | Adresse | Erlös final | Rôle économique |
|---|---|---|---|
| B01 Frankfurt | Im Hauptbahnhof, 60329 Frankfurt | 34.400 € | Très rentable |
| B02 Mannheim | Willy-Brandt-Platz 17, 68161 Mannheim | 27.500 € | Normal |
| B03 Karlsruhe | Bahnhofplatz 1a, 76137 Karlsruhe | 30.600 € | Nachtrag + Schulung |
| B04 Saarbrücken | Am Hauptbahnhof 6-12, 66111 Saarbrücken | 18.500 € | Déficitaire |
| B05 Darmstadt | Am Hauptbahnhof 20, 64293 Darmstadt | 21.000 € | Rechnung initialement absente |
| B06 Nürnberg | Bahnhofsplatz 9, 90443 Nürnberg | 38.600 € | Panne/Fuhrpark coûteux |
| B07 Kaiserslautern | Bahnhofstr. 1, 67655 Kaiserslautern | 18.700 € | Unvollständig, puis rentable |

Le Leistungszeitraum de chaque Rechnung couvre les 14 jours (24.09. au 07.10.2026), ou l'un des trois Leistungsabschnitte lorsque la Baustelle facture par Abschnitt.

### G. Les Erlös ne sont jamais saisis artificiellement dans Statistik

**Chaîne Erlös.** Plan/Kasten, Leistung réalisée, LN, Rechnung, Leistungszeitraum, Kasten-Zuordnung, Nachtrag éventuel, Erlös Statistik. Statistik doit expliquer l'Erlös, pas l'inventer.

### T. B07 teste unvollständig contre defizitär

Au début, B07 a des Kosten mais aucune Rechnung correcte. Attendu : UNVOLLSTÄNDIG, et non un déficit artificiel. Une Rechnung storniert est d'abord essayée et doit être refusée. La bonne Rechnung est ensuite rattachée et B07 devient rentable. Sur 14 jours : B07 est unvollständig pendant les actes 1 et 2 ; la Rechnung storniert est essayée le 05.10., la bonne Rechnung est rattachée le 06.10.

## 5. Kosten par source et par Baustelle

### H. Toutes les sources de Kosten

| Source | Kosten V10 |
|---|---|
| Lohn | 91.500 € |
| Kraftstoff | 8.400 € |
| Material | 5.950 € |
| Unterkunft | 6.500 € |
| Fuhrpark | 4.910 € |
| Verwaltung | 7.290 € |
| Statistiker, Eigene Kosten | 6.280 € |
| TOTAL | 130.830 € |

### I. Matrice financière par Baustelle

Pour conserver la lisibilité en A4, la matrice est scindée en deux tables. Les deux doivent se recomposer exactement au total ci-dessous.

| Baustelle | Lohn | Fuel | Material | Unterkunft |
|---|---|---|---|---|
| B01 | 14.800 | 1.100 | 650 | 0 |
| B02 | 13.600 | 1.300 | 900 | 1.100 |
| B03 | 14.900 | 1.500 | 1.200 | 1.200 |
| B04 | 12.400 | 1.200 | 800 | 1.500 |
| B05 | 10.200 | 600 | 400 | 0 |
| B06 | 16.700 | 1.900 | 1.300 | 1.900 |
| B07 | 8.900 | 800 | 700 | 800 |
| TOTAL | 91.500 | 8.400 | 5.950 | 6.500 |

| Baustelle | Fuhrpark | Verwaltung | Stat.-Kosten | Gesamtkosten |
|---|---|---|---|---|
| B01 | 350 | 700 | 732,41 | 18.332,41 |
| B02 | 400 | 700 | 339,90 | 18.339,90 |
| B03 | 500 | 1.200 | 1.332,84 | 21.832,84 |
| B04 | 350 | 1.600 | 2.593,72 | 20.443,72 |
| B05 | 450 | 400 | 335,13 | 12.385,13 |
| B06 | 2.200 | 2.190 | 766,27 | 26.956,27 |
| B07 | 660 | 500 | 179,73 | 12.539,73 |
| TOTAL | 4.910 | 7.290 | 6.280 | 130.830 |

### J. Résultat économique final attendu

| Baustelle | Erlös | Kosten | Ergebnis | Marge |
|---|---|---|---|---|
| B01 | 34.400,00 | 18.332,41 | +16.067,59 | 46,71 % |
| B02 | 27.500,00 | 18.339,90 | +9.160,10 | 33,31 % |
| B03 | 30.600,00 | 21.832,84 | +8.767,16 | 28,65 % |
| B04 | 18.500,00 | 20.443,72 | −1.943,72 | −10,51 % |
| B05 | 21.000,00 | 12.385,13 | +8.614,87 | 41,02 % |
| B06 | 38.600,00 | 26.956,27 | +11.643,73 | 30,17 % |
| B07 | 18.700,00 | 12.539,73 | +6.160,27 | 32,94 % |
| GESAMT | 189.300,00 | 130.830,00 | +58.470,00 | 30,89 % |

**Finance Gate.** Statistik est FAIL si ces montants ne sont pas reconstruits à partir des sources métier, même si les écrans individuels semblent corrects.

### K. Material, 5.950 € de coût physiquement généré

| Material | Valeur | Incident générateur |
|---|---|---|
| ATWS-Set | 850 € | Schaden |
| Absperrmaterial | 600 € | Verbrauch |
| Signalmittel | 800 € | Verbrauch |
| Werkzeugkoffer | 800 € | Verlust |
| BE-Set | 700 € | Schaden |
| Funkgeräte | 600 € | Verlust |
| Verbrauchsmaterial | 1.000 € | Verbrauch |
| Warnmittel | 600 € | Verbrauch |
| TOTAL | 5.950 € | |

### M. Fuhrpark, 4.910 €

| Kostenart | Betrag |
|---|---|
| Steuer | 420 € |
| Versicherung | 840 € |
| Leasing | 900 € |
| Reparaturen | 2.450 € |
| Sonstiges | 300 € |
| TOTAL | 4.910 € |

### N. Kraftstoff, 8.400 €

30 demandes minimum. Oracle : Vorschüsse Kraftstoff versés 8.690 €, Belege réels acceptés 8.400 €, Differenzen 290 €, dont 180 € remboursés et 110 € proposés au Lohn. Sur 14 jours, cela fait au moins deux demandes par jour calendaire ; les seize cas ci-dessous sont tous joués au moins une fois.

1. exact
2. Beleg inférieur
3. Beleg supérieur
4. OCR correct
5. OCR erroné
6. illisible
7. refus
8. reopen
9. Betrag corrigé
10. Beleg nachreichen
11. Beleg perdu
12. Umweg
13. FG
14. véhicule changé
15. Startpunkt changé
16. Schicht annulée après paiement

### O. Unterkunft, 6.500 €

| Unterkunft | Kosten V10 |
|---|---|
| U01 Mannheim | 1.600 € |
| U02 Karlsruhe | 1.500 € |
| U03 Saarbrücken | 1.400 € |
| U04 Nürnberg | 2.000 € |
| TOTAL | 6.500 € |

Les quatre contrats couvrent septembre et octobre : les nuits, les paiements, les Teilzahlungen et le Leerstand se jouent sur les deux mois.

### P. Verwaltung, 7.290 €

| Kategorie | Betrag |
|---|---|
| Verpflegung | 3.600 € |
| Ausbildung | 1.240 € |
| Leasing | 600 € |
| Unterkunft Sonderkosten | 400 € |
| frei | 550 € |
| Steuer/Versicherung | 300 € |
| PSA & Kleidung | 600 € |
| TOTAL | 7.290 € |

### Q. Statistiker, 6.280 € Eigene Kosten

| Kategorie | Betrag |
|---|---|
| steuern | 200 € |
| psa_kleidung | 250 € |
| verpflegung | 150 € |
| ausbildung | 200 € |
| leasing | 300 € |
| material | 150 € |
| fremdleistung | 4.480 € |
| verwaltung | 250 € |
| frei | 300 € |
| TOTAL | 6.280 € |

Ces coûts ne sont utilisés que lorsqu'aucun autre département ne produit déjà la même dépense. Pas de double comptabilisation.

## 6. Statistiker, test complet du profil

### R. Passeport fonctionnel Statistiker

| Fonction | Couverture V10 |
|---|---|
| Rentabilität je Baustelle | 7 Baustellen |
| Vorschlag übernehmen | plusieurs |
| manuell zuordnen | plusieurs |
| ablehnen, pauschal | plusieurs |
| Alle Vorschläge annehmen | oui |
| Auswahl ablehnen | oui |
| Alle Zuordnungen zurücksetzen | oui |
| Kostenmodell ändern | oui |
| Standard herstellen | oui |
| Eigene Kosten erfassen | 9 catégories |
| korrigieren | oui |
| löschen | oui |
| Papierkorb | oui |
| wiederherstellen | oui |
| Rechnungszeitraum übernehmen | oui |
| Zeitraum ändern avec Grund | oui |
| Zeitraum zurücksetzen | oui |
| PeriodSwitch Tag/Woche/Monat/Jahr | oui |
| Sortierung Gewinn/Erlös/Kosten/Marge/Name | toutes |
| PDF / Excel / CSV | oui |
| DATEV Buchungen | oui |
| DATEV Lohn | oui |
| Defizit-Analyse | B04 |
| Wirtschafts-Alarm | oui |
| Baustellen-Pilotage | oui |
| Simulation | oui |
| Entscheidung vorschlagen | oui |
| Vorschlag korrigieren | oui |
| Wirtschafts-Regeln | modifier + standard |

### S. B04 déclenche une vraie décision d'entreprise

**B04.** Erlös 18.500 € moins Kosten 20.443,72 € = Verlust −1.943,72 € (−10,51 %). Defizit-Analyse doit identifier les causes, puis une Simulation teste au moins −1.000 € Fremdleistung et +2.500 € Mehrerlös sans modifier les données réelles.

Le Statistiker propose ensuite une Entscheidung. Il ne peut pas la faire avancer lui-même : la direction tranche et le profil opérationnel exécute la mesure. Sur 14 jours, l'analyse se fait le 05.10., la décision de la direction le 06.10., la mesure est suivie le 07.10.

**Modes de Kosten et Wirtschafts-Regeln.** Les sept modes KOSTEN_WIRKUNG affichés dans l'app doivent tous être testés. Sont également testés : montant fixe, €/Einsatztag, €/Einsatz, einmalig, monatlich, quartalsweise, jährlich et une répartition « aufteilen » qui doit totaliser exactement 100 %.

Wirtschafts-Regeln : keine / % vom Erlös / je Schicht / je Monat. Une configuration temporaire 2 % vom Erlös crée 3.786 € de Verwaltungsaufwand supplémentaire, puis le Haus-Standard est restauré exactement.

## 7. Gouvernance : Geschäftsführung, Teamleiter, Aufgaben et Ziele

### V. Geschäftsführung et Teamleiter dirigent réellement

Chaque matin, la Geschäftsführung ouvre Zahlen-Cockpit/Morgen-Digest, fixe ou ajuste les Ziele, prend les décisions nécessaires et contrôle la situation économique. Le Teamleiter transforme ces objectifs en Aufgaben, organisation, surveillance et escalades. Sur 14 jours, cela fait quatorze matins de direction, week-ends compris.

| Exemple de Ziel GF/TL | Profil cible | Mesure de succès |
|---|---|---|
| Alle LN des Leistungsabschnitts 1 (24. bis 28.09.) vollständig | LNB | 7 slots LN sans blocker critique, 21 sur les trois Abschnitte |
| Keine kritische Schicht unbestätigt | Einsatzleitung | 0 Schicht critique unbestätigt |
| Keine Lohnfreigabe durch Dokumente blockiert | Verwaltung/Lohn | 0 Sperre documentaire |
| Alle Tankbelege > 3 Tage bearbeiten | Kraftstoff | 0 Beleg âgé non traité |
| Material-Rückgaben klären | Material | 0 retour overdue non traité |
| B04 Defizitmaßnahme entscheiden | Statistik/GF | Entscheidung prise et mesure suivie |

### W. Aufgaben, cycle complet

**Workflow Aufgabe.** zugewiesen, Organisation vorgeschlagen, Organisation akzeptiert, In Arbeit, ggf. blockiert, Erledigt, Prüfung, Geprüft ou Unzureichend, correction, Erledigt, nouvelle Prüfung.

Au moins 30 Aufgaben traversent ce cycle. V10 teste aussi Organisation zurücknehmen et Prüfung aufheben. 14/14 comptes Dispo reçoivent au moins une Aufgabe assignée, une System-Aufgabe et une Selbst-Aufgabe. Les Fristen sont posées dans la fenêtre : une Frist dépassée se joue au plus tard le 06.10.

### AP. Tous les profils ont Meine Aufgaben

Todo est utilisé comme mécanisme transversal. Une tâche n'est pas validée lorsque le porteur clique « Erledigt » ; le donneur doit encore vérifier le résultat réel dans le module source.

## 8. Einsatzleitung, Planung et Planungsassistent

### Einsatzleitung, couverture V10

1. Kasten créer/modifier/copier
2. heures/pause
3. Mitarbeiter/Funktion
4. Material/Auto dans le plan
5. Bestätigung
6. stellvertretend
7. Reminder
8. Krank décision
9. Tausch
10. Urlaub visible mais non décidé
11. Einsatz-Freigabe
12. Ersatzplanung
13. Planungsassistent
14. Präsenz
15. Ist
16. Durchführung
17. nicht durchgeführt
18. Ausfall
19. Correction/reopen
20. Baustellenfoto
21. Problem
22. Lohn-Klärung beantworten
23. LN-Klärung beantworten

### AG. Planungsassistent dans un monde déjà perturbé

Le Planungsassistent est testé quand M02 est Krank, M03 en UP, M06 bloqué par document, M07 sans véhicule, M09 en Tausch, M10 déjà chargé et plusieurs Unterkünfte/FG actives. Sa proposition doit poursuivre la chaîne Plan, Bestätigung, FZ, FG, Unterkunft, Fuel, Durchführung, LN, Lohn. Sur 14 jours, ce monde perturbé est celui du 01.10. et du 02.10., au cœur de l'acte 2.

### AL. Fahrgemeinschaft, confidentialité et économie

Minimum 25 Fahrten. Objectif synthétique : 1.120 km évités. Le Startpunkt utilise Unterkunft avant domicile lorsqu'un lit est actif. Après confirmation, les adresses privées doivent disparaître du dossier FG ; seul le Treffpunkt subsiste. Sur 14 jours : au moins deux Fahrten par jour calendaire, y compris les week-ends travaillés.
## 9. Mitarbeiter, toutes les demandes et fonctions

### X. Les 15 Mitarbeiter font tous les Anträge

| Action | M01 à M15 |
|---|---|
| Kraftstoff-Anfrage | oui |
| Urlaub | oui |
| Unbezahlt frei | oui |
| Fortbildung | oui |
| Sonstiges absence | oui |
| Krankmeldung | oui |
| Gespräche | oui |
| Sonstiger Antrag | oui |
| Tausch | oui |
| Vorschuss | oui |
| Check-in | oui |
| Fahrzeug anfragen | oui |
| Unterkunft Problem | oui |
| Baustellenproblem | oui |

Les décisions sont volontairement réparties entre genehmigt, abgelehnt, Rückfrage, entfallen et wieder geöffnet. Krank, Urlaub et UP doivent réellement se retrouver dans les Nachweise des 15 Mitarbeiter. Sur 14 jours, les 200+ Anträge font environ quinze demandes par jour calendaire : chaque Mitarbeiter dépose en moyenne une demande par jour, et chaque profil décideur en tranche plusieurs par jour.

### Z. Tausch devient un réseau entre les 15

Chaque MA est au moins une fois demandeur, collègue sollicité, acceptant et refusant avec Grund. Deux anneaux de Tausch évitent 15 copies identiques. Une implémentation acceptée doit modifier Plan, Bestätigung, FG, Fahrzeug, Unterkunft si nécessaire, Fuel, Durchführung, LN et Lohn. Le premier anneau se joue dans l'acte 1 (28.09.), le second dans l'acte 2 (29.09. au 02.10.).

### AA. AU manquante

Au moins cinq Krankmeldungen sont acceptées sans AU initiale. Le dossier reste ouvert et produit les relances J+3 / J+7 / J+14 jusqu'au dépôt par le Mitarbeiter ou la Verwaltung. Sur 14 jours : les cinq Krankmeldungen sans AU sont déposées les 24., 25. et 26.09., de sorte que J+3 et J+7 tombent dans la fenêtre (27. au 29.09., puis 01. au 03.10.). La relance J+14 tombe après la fenêtre pour toutes ; elle se mesure le 07.10. avec le temps piloté (Testuhr) avancé de sept jours, ou, en temps réel, le 08. au 10.10. après la clôture. Aucune des trois relances n'est retirée du cahier.

### AB. Fonctions Mitarbeiter non financières

1. Plan
2. Stunden
3. Chat
4. Material
5. Anträge
6. Profil
7. ganze Woche bestätigen
8. Bestätigung / ? / oui / non
9. Check-in
10. unterwegs / vor Ort / Feierabend
11. PSA vollständig
12. Baustellenproblem
13. Notfall 112
14. GF anrufen
15. Standort senden
16. GPS indisponible
17. .ics Wecker
18. Browser-Erinnerung
19. Chat groupe
20. Chat privé
21. Pièce jointe
22. Disposition-Chat Allgemein / Problem / Lohn / Kraftstoff / Material / LN
23. Schwarzes Brett
24. Dokument upload
25. Startpunkt change
26. Verfügbarkeit

## 10. Verwaltung, Dokumente, Schulung et PSA

### Verwaltung, couverture approfondie

1. Stammdaten complets 15 MA
2. 5 Funktionen/MA
3. Dokumenttypen
4. Pflicht-Regime
5. geprüft / unklar / ungültig
6. J-60 / J-30 / J-7
7. nicht planbar
8. Dokument anfordern
9. Upload Mitarbeiter
10. Archiv
11. Restore
12. Purge définitive
13. Personalakte
14. medizinisch / DSGVO
15. Schulung
16. Urlaubskonto
17. PSA
18. Kosten
19. telefonische Abwesenheit
20. Unterkunft-Verträge

Les seuils J-60 / J-30 / J-7 sont relatifs à la date d'expiration d'un document : les pièces du dataset sont datées pour que les trois seuils soient franchis dans la fenêtre (une pièce expire le 30.09., une le 04.10., une est renouvelée le 02.10.).

**PSA.** Une Bestellung PSA livrée doit augmenter le stock ET créer une Kostenposition. « Lieferung zurücknehmen » doit défaire exactement les deux effets.

Le radar documentaire doit retenir le meilleur exemplaire valide ; un renouvellement valide doit faire taire l'alerte de l'ancien document expiré.

## 11. Material, Fuhrpark, Kraftstoff, Unterkunft et Fahrgemeinschaft

### L. Schaden n'est pas Verlust

Verlust : le patrimoine disparaît. Schaden : Bestand total conservé, unité defekt, disponible diminué et aucune nouvelle Ausgabe. Si aucune fonction « repariert » n'existe, V10 enregistre un Gap fonctionnel.

### Material, couverture cachée

1. création Artikel
2. 8 Kategorien
3. Gesamtbestand
4. Mindestbestand
5. Preis
6. Lager Baustelle/Büro
7. Einzel-QR
8. Scan QR
9. code inconnu
10. caméra indisponible
11. Ausgabe directe
12. Empfänger non planifié + Grund
13. geplante Ausgabe
14. double scan < 10 s
15. Rückgabe
16. Teilrückgabe
17. refus/photo
18. Vorschlag rueckgabe_faellig
19. Vorschlag nachbestellen
20. Vorschlag ausgeben_geplant
21. Verlust
22. Schaden
23. Bestand
24. Nachbestellung
25. Aushang

V10 vérifie aussi si Material-Ausgabe apparaît dans le Verlauf universel. Si le geste reste uniquement dans le journal privé Material : AUDIT GAP. Les 50+ Materialbewegungen font au moins quatre mouvements par jour calendaire.

### Fuhrpark, couverture complète

1. Fahrzeug
2. Status
3. Führerschein-Datenbank
4. Klassen
5. TÜV
6. Zuordnung sofort
7. Zuordnung Zeitraum
8. Overlap
9. Übergabe
10. Rückgabe
11. QR self-service
12. Kilometer
13. Tank
14. Zustand
15. Signatur
16. Fahrzeug-Anfrage
17. Panne
18. Ereignis
19. Kosten schätzen
20. Werkstatt
21. Reparatur
22. Rechnung à la Leitung
23. Kfz-Kosten
24. Versicherungen
25. Effizienz Fahrzeug

### Kraftstoff, couverture complète

1. brouillon persistant
2. clientRequestId
3. fermer/rouvrir l'app
4. offline sans km
5. adresse invalide
6. confirmed shift obligatoire
7. véhicule TÜV expiré
8. Besonderheit
9. multi-files
10. accept
11. refus
12. reopen
13. correction Betrag
14. paiement
15. Beleg multiple
16. OCR
17. OCR faux
18. montant saisi prioritaire
19. Beleg inférieur, dette
20. Rückzahlung
21. Lohnabzug
22. Beleg nachreichen
23. Tankbeleg direct Postfach
24. detach Zuordnung
25. Papierkorb direct
26. recover

Le wording « unwiderruflich » d'un Tankbeleg direct est comparé au mécanisme réel. Si le Papierkorb permet un retour, mais l'écran dit encore « unwiderruflich » : BUG UX.

### Unterkunft, couverture complète

1. Haus
2. Adresse
3. Kapazität
4. Bett
5. Vertrag
6. Periode
7. Belegung
8. Konflikt
9. Auszug
10. Auszug zurücknehmen
11. Zahlung
12. Teilzahlung
13. Restbetrag
14. Zahlung löschen/korrigieren
15. Problem Mitarbeiter
16. Kosten Baustelle
17. Leerstand
18. Monatsabschluss lock

## 12. LN, Projektmanager, Nachträge et Postfach

### AE. LNB gère 21 cycles LN

7 Baustellen × 3 Leistungsabschnitte = 21 slots. Les trois Abschnitte sont le 24. au 28.09., le 29.09. au 03.10. et le 04. au 07.10. Les états sont répartis : korrekt, digital, fehlt, falsch zugeordnet, abgelehnt, deuxième refus, reopen, Sakra angefordert, Klärung, akzeptiert, Rechnung zugeordnet. Les sept LN d'un Abschnitt sont produits le dernier jour de l'Abschnitt et traités dans les deux jours qui suivent ; ceux du troisième Abschnitt sont produits et traités le 07.10.

**LN/Lohn Oracle.** Le même Ist verrouillé dans Durchführung alimente à la fois le LN client et le Lohn. Si les deux racontent des heures différentes, le Volltest est FAIL.

### AF. Projektmanager et causes réelles de Nachtrag

1. Stunden über Soll
2. Funktion außerhalb Angebot
3. Material über geplant
4. Leistung außerhalb Zeitraum
5. Ausfallschicht bezahlt
6. zusätzliches Fahrzeug
7. zusätzliche Unterkunft
8. Leistung außerhalb Vertrag

**Workflow.** erfasst, Prüfung, eingereicht, GF, genehmigt/abgelehnt, LNB, Rechnung, Statistik. Les Nachträge ne sont jamais créés seulement pour tester un bouton ; ils naissent d'écarts réels de la simulation. Sur 14 jours, les écarts naissent dans l'acte 2, les Nachträge sont soumis le 04.10. et tranchés par la GF le 06.10.

### AM. Postfach, droits par type de document

| Catégorie | Acteur principal de test | Contrôle |
|---|---|---|
| Foto | Einsatzleitung/Direction | ajout + statut |
| LN | LNB/rôles autorisés | ajout/validation |
| Rechnung | rôles autorisés | rattachement |
| Tankbeleg | Kraftstoff/LNB selon droits | ajout/Zuordnung |

Le fait qu'un profil puisse écrire une catégorie ne lui donne pas automatiquement les autres catégories du même Postfach.

## 13. Chat, Schwarzes Brett, Notifications et langues

### AC. Notifications multilingues

DE / FR / EN / TR / PL / RO doivent être représentés. Pour chaque grande notification : bon destinataire, priorité, langue, lien cible, idempotence et absence de doublon.

### AD. Schwarzes Brett

1. publier
2. cibler
3. pièce jointe
4. gelesen & verstanden
5. non-lus
6. Erinnerung
7. modification mineure
8. modification du contenu
9. ancienne signature invalidée
10. nouvelle lecture
11. Lesung zurücknehmen avec motif
12. supprimer
13. fichier archivé

### AN. Chat et Rückwege

Chaque MA teste message groupe, privé, pièce jointe, édition < 30 min, suppression < 30 min, affichage Gelöscht, tentative > 30 min refusée et archive en lecture seule. Les thèmes Disposition Allgemein, Problem, Lohn, Kraftstoff, Material et LN sont également utilisés.

### AO. Berichte

Chaque département actif produit Tagesbericht et Wochenbericht. La GF lit les rapports consolidés ; le Teamleiter les exploite dans Koordination. Sont aussi testés : archivage, restauration lorsque prévue, insuffisance et suppression par rôle autorisé. Sur 14 jours : quatorze Tagesberichte par département, et trois Wochenberichte (KW 39 le 27.09., KW 40 le 04.10., KW 41 le 07.10. en clôture).

## 14. Droits, CAS, Offline, Monatsabschluss et Diagnose

### AQ. Schreibrechte en pleine activité

Exemple : le profil Kraftstoff a une demande ouverte. La GF retire en session vivante le droit kraftstoff. Sans reload, Annehmen doit être refusé. Le droit est restauré, puis la même action passe. Le principe est répété sur plusieurs domaines.

### AR. Negative Rights Matrix

| Profil | Action interdite à vérifier |
|---|---|
| Statistiker | Plan / Lohn nominatif |
| Verwaltung | décider Urlaub/Krank |
| Kraftstoff | écrire Fuhrpark |
| Unterkunft | modifier FG |
| Einsatzleitung | écrire Kfz-Kosten |
| Lohn | éditer Stammdaten |
| Mitarbeiter | éditer Wochenplan |
| viewAsMa | toute écriture |

### AS. Teamleiter, droit Entscheidung potentiellement inaccessible

V10 vérifie si le Teamleiter peut réellement atteindre par l'UI l'action Entscheidung promise par sa matrice. Si le droit existe mais aucune vue ne l'expose : BUG fonctionnel, permission théorique sans voie UI.

### AV. Monatsabschluss transversal

Après fermeture de septembre (jouée le 04.10.), on tente des corrections sur Ist, Büro, Lohnabzug, Statistik Kosten, Rechnung Zeitraum, Unterkunft, Fuhrpark et autres opérations datées. Chaque refus doit produire 0 changement, 0 faux Verlauf et 0 notification mensongère. Ensuite : Wieder öffnen, motif, corrections, Lohn recalcul, Nachweise, DATEV, Statistik, reclose, le tout avant le 07.10.

### AW. Diagnose à plusieurs moments

| Moment | Objectif Diagnose |
|---|---|
| D0 (23.09., la veille) | baseline |
| Fin de l'acte 1 (28.09.) | intégrité |
| Après Offline/CAS (01.10.) | synchro |
| Avant Lohnabschluss (04.10.) | lohn_cent |
| Après Austritt/Baustelle (05.10.) | cascade dead refs |
| Après cleanup (07.10.) | zero residue |

### AX. Fonctions destructives en application normale

**PROD GUARDRAIL.** Werksreset, full restore, Dashboard Reset global, suppression globale des orphan data et autres commits pouvant toucher le réel ne sont pas exécutés aveuglément. On teste rôle, preview, warnings, motif, mot-clé et refus ; puis on s'arrête avant le commit destructif lorsque le scope n'est pas isolé.

### AY. CAS / concurrence

Deux navigateurs lisent la même version. Session A écrit ; session B tente ensuite avec une version stale. Aucun silent overwrite. Répétition sur Plan, Material, Fuel, Kosten, Unterkunft et autres objets versionnés applicables.

### AZ. PWA / Offline

1. Krank offline
2. Kraftstoff offline
3. network drop pendant envoi
4. double clic
5. F5
6. logout avant replay
7. M12 logout, M13 login
8. queue M12 ne part jamais comme M13
9. reconnect
10. reprise

### BA. Le temps comme dimension du test

| Dimension | Où elle tombe dans les 14 jours |
|---|---|
| Dokument J-60 / J-30 / J-7 | pièces datées pour franchir les trois seuils entre le 24.09. et le 07.10. |
| TÜV | un véhicule expire le 01.10., un autre est en Nachuntersuchung le 05.10. |
| Tankbeleg reminders | Belege âgés de plus de 3 jours dès le 28.09. |
| AU J+3 / J+7 / J+14 | J+3 et J+7 dans la fenêtre ; J+14 par Testuhr le 07.10. |
| Frist Aufgabe | Fristen dans la fenêtre, une Frist dépassée le 06.10. |
| semaine / KW | KW 39, 40 et 41 |
| Sonntag | 27.09. et 04.10. |
| Feiertag | 03.10. (Tag der Deutschen Einheit, un samedi) |
| Monatswechsel | 30.09. / 01.10., au milieu de la fenêtre |
| Monatsabschluss | septembre fermé le 04.10., rouvert, refermé |
| date d'effet Lohnsatz | un Lohnsatz change au 01.10. |
| Startpunkt change | 30.09. |
| Sakra change | 02.10. |

## 15. Chronologie 14 jours et événements T4/T5

### BB. Trois actes

| Acte | Période | Objectif | Contenu dominant |
|---|---|---|---|
| 1, Construire | 24. au 28.09. (jeudi à lundi, 5 jours) | État de référence cohérent | Stammdaten, Plan, FZ, Material, Unterkunft, FG, Fuel, LN, Kosten, Ziele, Aufgaben |
| 2, Perturber | 29.09. au 03.10. (mardi à samedi férié, 5 jours) | Cascades et interactions | Krank, Urlaub, UP, Tausch, Dokument, Panne, Verlust, Fuel-Differenz, LN, Fahrer, Rechte, Offline, Monatswechsel |
| 3, Expliquer et clôturer | 04. au 07.10. (dimanche à mercredi, 4 jours) | Une seule vérité finale | Lohn, Klärung, Nachweis, DATEV, Nachtrag, Erlös, Statistik, Defizit, Entscheidungen, Abschluss, Cleanup |

### BB bis. Le jour par jour

Chaque jour porte, en plus de ce qui est nommé ici, les Schichten des 15 Mitarbeiter, leurs Check-ins, environ quinze Anträge, deux Fahrgemeinschaften, deux ou trois Kraftstoff-Anfragen, quatre mouvements de Material, le Morgen-Digest de la GF, les Aufgaben du Teamleiter, le Chat et les Tagesberichte.

| Jour | Date | Acte | Contenu nommé du jour | T4/T5 du jour |
|---|---|---|---|---|
| 0 | mer 23.09. | veille | Diagnose D0 baseline ; comptes de test ; Arbeitsverträge de test | |
| 1 | jeu 24.09. | 1 | Stammdaten des 15 MA, 5 Funktionen chacun, Dokumente, Führerscheine ; 8 FZ, 4 Unterkünfte et contrats, 8 Artikel et Lager ; Kostenquellen ; 20+ Ziele GF ; Plan des trois Abschnitte ; premières Bestätigungen ; première Krankmeldung sans AU | Plan complet posé et confirmé sur 7 Baustellen |
| 2 | ven 25.09. | 1 | Ausgaben Material par QR ; Belegungen Unterkunft ; premières Fahrgemeinschaften et Kraftstoff-Anfragen ; Anträge Urlaub, Vorschuss, Fortbildung ; Schwarzes Brett publié ; deuxième Krankmeldung sans AU | Ausgabe, FG, Fuel et Unterkunft pour une même Schicht |
| 3 | sam 26.09. | 1 | Samedi travaillé (sans SZ) par équipes tournantes ; Belege Kraftstoff ; Rückgaben Material ; troisième Krankmeldung sans AU | Beleg inférieur, dette, Rückzahlung |
| 4 | dim 27.09. | 1 | Sonntag (SZ) ; Reminder de Bestätigung ; Wochenbericht KW 39 ; Ziele ajustés | Reminder, stellvertretend, Ziel ajusté |
| 5 | lun 28.09. | 1 | Fin de l'Abschnitt 1 : 7 LN (korrekt, digital, fehlt, falsch zugeordnet) ; premier anneau de Tausch ; Nachbestellung ; Diagnose intégrité | Tausch accepté qui touche Plan, FG, Fuel, LN, Lohn |
| 6 | mar 29.09. | 2 | Krank M02 (Krank + Arbeit), UP M03, Tausch M09, Dokument M06 à J-7 ; Panne B06 ; Fuel-Differenz ; AU J+3 ; Aufgabe blockiert et Eskalation ; droit kraftstoff retiré en session vivante puis restauré | Panne B06 : Fuhrpark, Werkstatt, Kosten, FG, Fuel, Statistik |
| 7 | mer 30.09. | 2 | Fin de mois : Büro de septembre, Ist verrouillés ; Verlust Werkzeugkoffer, Schaden ATWS-Set ; Konflikt et Auszug Unterkunft ; Startpunkt change ; Dokument M06 expiré ; écarts de Nachtrag ; CAS ; Krank offline M12, logout, login M13 | Schaden et Verlust jusqu'à Statistik |
| 8 | jeu 01.10. | 2 | Monatswechsel ; Lohn septembre, 15 paies, 15 Klärungen ouvertes ; 30 Nachweise ; AZK Vormonat, Aufbau, Abbau ; Vorschuss-Abzug ; Nacht (NZ) ; Planungsassistent dans le monde perturbé ; date d'effet du Lohnsatz ; TÜV expiré ; Diagnose synchro | Planungsassistent : Plan, Bestätigung, FZ, FG, Unterkunft, Fuel, Durchführung, LN, Lohn |
| 9 | ven 02.10. | 2 | M05 Fahrer envoie sa Krankmeldung à 05:30 (l'exemple T5 du bloc BD) ; Klärungen corrigées dans les modules source, Lohn recalculé ; Freigabe bloquée puis re-Freigabe ; DATEV septembre ; OCR faux, Beleg illisible ; Sakra change ; renouvellement de document | Krankmeldung M05 : vingt maillons |
| 10 | sam 03.10. | 2 | Feiertag (FZ) ; fin de l'Abschnitt 2 : 7 LN (abgelehnt, deuxième refus, reopen, Sakra angefordert) ; Tankbelege > 3 Tage ; AU J+7 ; Wochenbericht avancé | LN refusé deux fois puis reopen |
| 11 | dim 04.10. | 3 | Sonntag (SZ) ; Monatsabschluss septembre : fermer, corrections refusées, rouvrir avec motif, corriger, recalculer, refermer ; Diagnose lohn_cent ; Nachträge eingereicht ; Wochenbericht KW 40 | Monatsabschluss transversal |
| 12 | lun 05.10. | 3 | Defizit-Analyse B04, Simulation, Entscheidung vorgeschlagen ; Rechnung storniert B07 refusée ; Rechnung absente B05 rattachée ; Wirtschafts-Regel 2 % temporaire puis Standard ; modes de Kosten ; Austritt M15 ; TÜV Nachuntersuchung ; Diagnose dead refs | Austritt M15 et ses cascades |
| 13 | mar 06.10. | 3 | GF tranche B04 ; bonne Rechnung B07 rattachée, B07 rentable ; Nachträge genehmigt, LNB, Rechnung, Statistik ; Frist dépassée ; Prüfung des Aufgaben ; PSA livrée puis reprise ; Reparatur 2.200 € ; Zahlungen Unterkunft | Nachtrag de bout en bout jusqu'à l'Erlös |
| 14 | mer 07.10. | 3 | Fin de l'Abschnitt 3 : 7 LN (Klärung, akzeptiert, Rechnung zugeordnet) ; Lohn octobre, 30 Nachweise, DATEV ; Erlös 189.300 € reconstruits ; Finance Gate ; AU J+14 par Testuhr ; Gate Sweep ; registre de coverage ; cleanup par manifeste ; Diagnose zero residue ; feuille de validation | Reconstruction dans les deux sens (bloc BH) |

### BC. Score de transversalité

| Niveau | Définition |
|---|---|
| T1 | 1 module |
| T2 | 2 à 3 modules |
| T3 | 4 à 6 modules |
| T4 | 7 à 10 modules |
| T5 | 10+ modules + plusieurs profils + impact financier/audit |

**Exigence V10.** Minimum 25 événements T4/T5 sur les 14 jours, soit au moins deux par jour en moyenne ; la colonne de droite du jour par jour en nomme un par jour, les autres naissent des Anträge, des Tausch, des Fuel-Differenzen et des LN.

### BD. Exemple d'événement T5

M05 est Fahrer, FG driver, Schicht confirmée, véhicule affecté, Unterkunft, Fuel payé et Material en main. Le 02.10. à 05:30, il envoie Krankmeldung.

Chaîne attendue : Anträge, Einsatzleitung, Abwesenheit, Planung, Ersatz, Bestätigung, Fuhrpark, FG, Kraftstoff, Unterkunft, Material, Durchführung, LN, Lohn, Nachweis, Statistik, Aufgabe TL, Ziel GF, Notifications, Verlauf.

**T5 PASS/FAIL.** Si une dépendance qui devrait réagir reste incohérente, l'événement entier est FAIL même si chaque module pris séparément semble fonctionner.

## 16. Coverage PDF, Gate Sweep, cleanup et critères PASS

### BE. Le PDF entier devient un registre d'exigences

Chaque fonction identifiée dans les 191 pages reçoit une ligne de coverage. Cette mécanique empêche qu'une fonction disparaisse simplement parce qu'elle n'apparaît pas dans la narration principale.

| Champ de coverage | Exemple |
|---|---|
| PDF | page 118 |
| Profil | Fuhrpark |
| Fonction | Kfz-Kosten erfassen |
| Scénario V10 | F04 Reparatur |
| Input | 2.200 € |
| Upstream | Panne |
| Downstream | Statistik |
| Wrong role | Kraftstoff |
| Rückweg | Kosten löschen |
| Monat lock | testé |
| Notification | attendue/non attendue |
| Verlauf | attendu |
| Oracle | 2.200 € |
| Result | PASS/FAIL |

### BF. Gate Sweep des 604 Repository Gates

1. GOOD ACTOR
2. WRONG ACTOR
3. LIVE RIGHT REMOVED
4. CLOSED MONTH
5. MISSING REASON
6. STALE VERSION/CAS
7. DOUBLE CLICK
8. IDEMPOTENCE
9. AUDIT
10. NOTIFICATION
11. RÜCKWEG

Le scénario entreprise fournit le contexte métier. Le Gate Sweep fournit la couverture technique. Aucun commit destructif global n'est exécuté seulement pour « cocher » une porte.

### BG. Cleanup transversal

Le cleanup utilise le manifeste de tous les objets VT2609-* ; il ne repose pas sur un restore global.

1. Fermer ou résoudre les Anträge ouverts.
2. Clore Aufgaben/Ziele test, puis FG et Fuel.
3. Retourner/résoudre Material et Fahrzeuge.
4. Terminer Unterkunft et paiements de test.
5. Traiter LN/Postfach/Rechnungen/Nachträge selon les Rückwege supportés.
6. Supprimer/archiver Baustellen et Projekte test sans toucher aux vraies données.
7. Retirer les 15 Mitarbeiter et supprimer explicitement les comptes test.
8. Restaurer exactement les Schreibrechte et réglages temporaires au baseline.
9. Rechercher VT2609 dans les écrans pertinents et lancer Diagnose.

| Zero-residue gate | Attendu |
|---|---|
| Données métier VT actives | 0 |
| Références mortes nouvelles | 0 |
| Queues offline VT | 0 |
| Comptes test | 0 |
| Droits globaux modifiés | 0 |
| Kosten VT actifs | 0 |
| Notifications orphelines | 0 |
| Audit immuable | attendu, peut rester |

### BH. Critère PASS final V10

**Définition finale.** Le Volltest est réussi uniquement si l'on peut sélectionner n'importe quel Mitarbeiter, Baustelle, Fahrzeug, Material, Unterkunft, Rechnung, Nachtrag, Aufgabe ou Ziel et reconstruire dans les deux sens : origine, décision, action, notification, dépendances, coût, Lohn, Nachweis, LN, Erlös, Statistik, décision de management, Verlauf.

| Oracle final | Valeur |
|---|---|
| Erlös | 189.300 € |
| Kosten | 130.830 € |
| Gewinn | 58.470 € |
| Gesamtmarge | 30,89 % |
| B04 | déficitaire |
| B07 | unvollständig puis rentable |

## Annexe A. Incohérences et gaps à vérifier explicitement

| Point | Attendu V10 |
|---|---|
| Teamleiter / Entscheidung | Vérifier voie UI ; sinon BUG |
| Material-Ausgabe / Verlauf global | Vérifier audit ; sinon AUDIT GAP |
| Schaden / Repariert | Vérifier si fonction existe ; sinon Gap |
| Tankbeleg direct / « unwiderruflich » | Comparer wording au Papierkorb |
| Statistiker Mitteilungen | Écran vide peut être attendu |
| Nachtrag families | Comparer liste UI aux familles documentées |
| FZ Nachweis | Comparer configuration réelle, pas de hardcode |

## Annexe B. Feuille de validation de la campagne

| Gate | Cible | Résultat |
|---|---|---|
| Profils intervenus | 14/14 | |
| Mitarbeiter complets | 15/15 | |
| Funktionen travaillées | 75/75 | |
| Nachweis-Füllgrad | ≥ 85 % par MA | |
| Modules/domaines | couverture V10 | |
| Événements T4/T5 | ≥ 25 | |
| LN cycles | 21 | |
| Lohn oracle | 91.500 € | |
| Kosten oracle | 130.830 € | |
| Erlös oracle | 189.300 € | |
| Gewinn oracle | 58.470 € | |
| Marge oracle | 30,89 % | |
| Zero residue | atteint | |
| Diagnose final | sans erreur VT non expliquée | |

## Annexe C. Le passage de 21 à 14 jours

Ordre de le propriétaire du 10.09.2026, mot pour mot : « le test sur 21 jours, transforme-le pour un test à 14 jours sans rien perdre en information ; le test doit être un test d'entreprise ; garde la même vision du test de 21 jours ; il s'agit du test de 21 jours pas simplifié, sa version originale, sa forme la plus dense ». Ce qui suit est la liste exhaustive de ce qui change ; tout ce qui n'y figure pas est identique au cahier du 05.09.2026.

| Élément | Cahier du 05.09 (21 jours) | Ce cahier (14 jours) |
|---|---|---|
| Période | lundi 21.09. au dimanche 11.10.2026 | jeudi 24.09. au mercredi 07.10.2026 |
| Run-ID | VT2609-V10-360 | VT2609-V10-360-14T ; les objets gardent le préfixe VT2609- pour que le cleanup et le manifeste restent les mêmes |
| Durée en page de garde | 21 jours | 14 jours |
| Trois actes | semaine 1, semaine 2, semaine 3 | 24. au 28.09., 29.09. au 03.10., 04. au 07.10. |
| Cycles LN | 7 Baustellen × 3 semaines calendaires | 7 Baustellen × 3 Leistungsabschnitte ; 21 conservés |
| Ziel « Alle LN KW39 vollständig » | KW 39 | Leistungsabschnitt 1 (24. au 28.09.) |
| Nachweise, deux par MA et par mois | septembre 21. au 30., octobre 01. au 11. | septembre 24. au 30., octobre 01. au 07. ; 60 conservés, cinq jours ouvrés par mois |
| Relances AU J+3 / J+7 / J+14 | dans la fenêtre | J+3 et J+7 dans la fenêtre ; J+14 par Testuhr le 07.10. ou après la clôture en temps réel |
| Diagnose « fin semaine 1 » | fin de semaine 1 | fin de l'acte 1 (28.09.) |
| Densité par jour | 15 Mitarbeiter sur 15 jours ouvrés | 15 Mitarbeiter sur 14 jours calendaires, week-ends et Feiertag travaillés par équipes tournantes, deux Schichten possibles le même jour pour un homme sur deux Baustellen |
| Charges quotidiennes | réparties sur 21 jours | environ quinze Anträge, deux FG, deux ou trois Kraftstoff-Anfragen, quatre mouvements de Material par jour |
| Chronologie | trois actes | trois actes et un jour par jour (BB bis) ajouté |
| Dimension temps (BA) | liste | liste inchangée, chaque dimension datée dans la fenêtre |

Pourquoi le jeudi 24.09. et le mercredi 07.10. : cette fenêtre est la seule de 14 jours qui donne à chaque mois cinq jours ouvrés, contient deux dimanches, un samedi ordinaire, le Feiertag du 03.10., le changement de mois en son milieu et trois semaines de calendrier (KW 39, 40, 41). Deux semaines pleines du 21.09. au 04.10. n'auraient laissé à octobre que deux jours ouvrés : le Lohn d'octobre, les Nachweise d'octobre, l'AZK et le Monatsabschluss auraient perdu leur substance.

Ce qui reste strictement identique : les 15 Mitarbeiter et leurs 75 couples de fonctions, les 7 Baustellen et leurs Erlös, les sept sources de Kosten et la matrice par Baustelle, le résultat de 58.470 € à 30,89 %, les listes de couverture des chapitres 8 à 14, la Negative Rights Matrix, les 604 portes et leurs onze contrôles, le registre des 191 pages, les 25 événements T4/T5, la règle T5, le cleanup et le critère PASS. Ce cahier n'est pas la forme FAST du 10.09 (six Mitarbeiter, quatre Baustellen) : il est la forme dense du 05.09, ramenée sur 14 jours.

## Statut final

Statut final : PASS / FAIL / PASS avec anomalies documentées

Responsable exécution : ____________________________ Date : ____________________

Validation Geschäftsführung / Teamleitung : _________________________________
