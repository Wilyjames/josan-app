# Canvas v32 · index des 87 planches

Maquette de la refonte du Josan Cockpit, sans code de l'app. Rendu statique par le banc de mesure (Playwright, deviceScaleFactor 1), aucun débordement de texte.

- `png/NN-ressort-ecran.png` : l'image de la planche. Bureau 1440 px de large ; téléphone 390 px ; Bausteine à leur largeur propre (barre latérale 280 px, bandeaux 1160 px). Hauteur = page entière.
- `html/NN-ressort-ecran.html` : la même page aplatie, HTML et CSS autonomes, à ouvrir dans un navigateur (police Inter chargée depuis Google Fonts).
- `quelle/` : les sources du canvas Design (`canvas.json` = position et titre de chaque planche ; un `.dc.html` par planche ; `Szene`, `Sidebar`, `Kopf`, `Band`, `ModulKopf` sont les Bausteine importés). Ces sources ont besoin du moteur du canvas ; pour regarder, prendre `html/`.
- `tokens.css` : les jetons de couleur, de police, de rayon et d'ombre.

Tous les écrans de module commencent par l'en-tête du Ressort en pleine taille (`quelle/Szene.dc.html`). Les Bereiche sont ceux du code (`zentralen.js`, `*Bereiche.js`).

| NN | Ressort | Écran | Fichier | Source | Largeur |
|---|---|---|---|---|---|
| 01 | Assistenz | Lage | `png/01-assistenz-lage.png` | `quelle/Main.dc.html` | 1440 |
| 02 | Assistenz | Josan-Assistent | `png/02-assistenz-josan-assistent.png` | `quelle/Assistent.dc.html` | 1440 |
| 03 | Assistenz | Entscheidungen | `png/03-assistenz-entscheidungen.png` | `quelle/Entscheidungen.dc.html` | 1440 |
| 04 | Assistenz | Dunkel | `png/04-assistenz-dunkel.png` | `quelle/LageDunkel.dc.html` | 1440 |
| 05 | Koordination | Koordination | `png/05-koordination-koordination.png` | `quelle/Koordination.dc.html` | 1440 |
| 06 | Koordination | Alle Aufgaben | `png/06-koordination-alle-aufgaben.png` | `quelle/KoAufgaben.dc.html` | 1440 |
| 07 | Koordination | Ziele | `png/07-koordination-ziele.png` | `quelle/KoZiele.dc.html` | 1440 |
| 08 | Koordination | Überwachung | `png/08-koordination-ueberwachung.png` | `quelle/KoUeberwachung.dc.html` | 1440 |
| 09 | Koordination | GF-Cockpit | `png/09-koordination-gf-cockpit.png` | `quelle/KoGfCockpit.dc.html` | 1440 |
| 10 | Koordination | Berichte | `png/10-koordination-berichte.png` | `quelle/KoBerichte.dc.html` | 1440 |
| 11 | Koordination | Meine Aufgaben | `png/11-koordination-meine-aufgaben.png` | `quelle/KoMeineAufgaben.dc.html` | 1440 |
| 12 | Controlling | Rentabilität | `png/12-controlling-rentabilitaet.png` | `quelle/Controlling.dc.html` | 1440 |
| 13 | Controlling | Kosten-Zuordnung | `png/13-controlling-kosten-zuordnung.png` | `quelle/CoZuordnung.dc.html` | 1440 |
| 14 | Controlling | Kostenmodell | `png/14-controlling-kostenmodell.png` | `quelle/CoKostenmodell.dc.html` | 1440 |
| 15 | Controlling | Wirtschaft | `png/15-controlling-wirtschaft.png` | `quelle/CoWirtschaft.dc.html` | 1440 |
| 16 | Controlling | Monat | `png/16-controlling-monat.png` | `quelle/CoMonat.dc.html` | 1440 |
| 17 | Controlling | Finanzen | `png/17-controlling-finanzen.png` | `quelle/CoFinanzen.dc.html` | 1440 |
| 18 | Disposition | Ressortseite | `png/18-disposition-ressortseite.png` | `quelle/RessortDisposition.dc.html` | 1440 |
| 19 | Disposition | Wochenplan | `png/19-disposition-wochenplan.png` | `quelle/Wochenplan.dc.html` | 1440 |
| 20 | Disposition | Cockpit | `png/20-disposition-cockpit.png` | `quelle/Cockpit.dc.html` | 1440 |
| 21 | Disposition | Wochen-Übersicht | `png/21-disposition-wochen-uebersicht.png` | `quelle/WochenUebersicht.dc.html` | 1440 |
| 22 | Disposition | Wochenbilanz | `png/22-disposition-wochenbilanz.png` | `quelle/Wochenbilanz.dc.html` | 1440 |
| 23 | Disposition | Baustellen-Postfach | `png/23-disposition-baustellen-postfach.png` | `quelle/BaustellenPostfach.dc.html` | 1440 |
| 24 | Disposition | Datencenter | `png/24-disposition-datencenter.png` | `quelle/Datencenter.dc.html` | 1440 |
| 25 | Disposition | Notation & Stellungnahme | `png/25-disposition-notation-und-stellungnahme.png` | `quelle/Notation.dc.html` | 1440 |
| 26 | Leistungsnachweise | Eingang & Prüfung | `png/26-leistungsnachweise-eingang-und-pruefung.png` | `quelle/Leistungsnachweise.dc.html` | 1440 |
| 27 | Leistungsnachweise | LNW-Vorbereitung | `png/27-leistungsnachweise-lnw-vorbereitung.png` | `quelle/LnVorbereitung.dc.html` | 1440 |
| 28 | Material | Material | `png/28-material-material.png` | `quelle/Material.dc.html` | 1440 |
| 29 | Material | Material-QR | `png/29-material-material-qr.png` | `quelle/MaterialQr.dc.html` | 1440 |
| 30 | Kraftstoff | Kraftstoff | `png/30-kraftstoff-kraftstoff.png` | `quelle/Kraftstoff.dc.html` | 1440 |
| 31 | Kommunikation | Mitteilungen | `png/31-kommunikation-mitteilungen.png` | `quelle/Mitteilungen.dc.html` | 1440 |
| 32 | Kommunikation | WhatsApp | `png/32-kommunikation-whatsapp.png` | `quelle/WhatsApp.dc.html` | 1440 |
| 33 | Kommunikation | Bestätigungen | `png/33-kommunikation-bestaetigungen.png` | `quelle/Bestaetigungen.dc.html` | 1440 |
| 34 | Kommunikation | Durchführung | `png/34-kommunikation-durchfuehrung.png` | `quelle/KmDurchfuehrung.dc.html` | 1440 |
| 35 | Kommunikation | Anträge | `png/35-kommunikation-antraege.png` | `quelle/KmAntraege.dc.html` | 1440 |
| 36 | Kommunikation | Abwesenheiten | `png/36-kommunikation-abwesenheiten.png` | `quelle/KmAbwesenheiten.dc.html` | 1440 |
| 37 | Kommunikation | Showroom | `png/37-kommunikation-showroom.png` | `quelle/KmShowroom.dc.html` | 1440 |
| 38 | Unterkunft | Unterkunft | `png/38-unterkunft-unterkunft.png` | `quelle/Unterkunft.dc.html` | 1440 |
| 39 | Fahrgemeinschaften | Fahrgemeinschaften | `png/39-fahrgemeinschaften-fahrgemeinschaften.png` | `quelle/Fahrgemeinschaft.dc.html` | 1440 |
| 40 | Fuhrpark | Fahrzeugliste | `png/40-fuhrpark-fahrzeugliste.png` | `quelle/Fuhrpark.dc.html` | 1440 |
| 41 | Fuhrpark | Fahrzeug-Zuordnung | `png/41-fuhrpark-fahrzeug-zuordnung.png` | `quelle/FzZuordnung.dc.html` | 1440 |
| 42 | Fuhrpark | Protokolle | `png/42-fuhrpark-protokolle.png` | `quelle/FzProtokolle.dc.html` | 1440 |
| 43 | Fuhrpark | Postfach | `png/43-fuhrpark-postfach.png` | `quelle/FzPostfach.dc.html` | 1440 |
| 44 | Fuhrpark | Führerscheine | `png/44-fuhrpark-fuehrerscheine.png` | `quelle/FzFuehrerscheine.dc.html` | 1440 |
| 45 | Fuhrpark | ADAC | `png/45-fuhrpark-adac.png` | `quelle/FzAdac.dc.html` | 1440 |
| 46 | Fuhrpark | Wartung | `png/46-fuhrpark-wartung.png` | `quelle/FzWartung.dc.html` | 1440 |
| 47 | Fuhrpark | Ereignisse | `png/47-fuhrpark-ereignisse.png` | `quelle/FzEreignisse.dc.html` | 1440 |
| 48 | Fuhrpark | Fahrten je Fahrzeug | `png/48-fuhrpark-fahrten-je-fahrzeug.png` | `quelle/FzFahrten.dc.html` | 1440 |
| 49 | Fuhrpark | Versicherung | `png/49-fuhrpark-versicherung.png` | `quelle/FzVersicherung.dc.html` | 1440 |
| 50 | Fuhrpark | Kosten | `png/50-fuhrpark-kosten.png` | `quelle/FzKosten.dc.html` | 1440 |
| 51 | Personal | Dokumente | `png/51-personal-dokumente.png` | `quelle/Personal.dc.html` | 1440 |
| 52 | Personal | Schulungen | `png/52-personal-schulungen.png` | `quelle/PeSchulungen.dc.html` | 1440 |
| 53 | Personal | Urlaub | `png/53-personal-urlaub.png` | `quelle/PeUrlaub.dc.html` | 1440 |
| 54 | Personal | Bestätigungen der Mitarbeiter | `png/54-personal-bestaetigungen-der-mitarbeiter.png` | `quelle/PeBestaetigungen.dc.html` | 1440 |
| 55 | Personal | Personalkosten | `png/55-personal-personalkosten.png` | `quelle/PeKosten.dc.html` | 1440 |
| 56 | Personal | PSA & Kleidung | `png/56-personal-psa-und-kleidung.png` | `quelle/PePsa.dc.html` | 1440 |
| 57 | Personal | Medizinisch | `png/57-personal-medizinisch.png` | `quelle/PeMedizinisch.dc.html` | 1440 |
| 58 | Lohn & Gehalt | Lohn-Monat | `png/58-lohn-und-gehalt-lohn-monat.png` | `quelle/Lohn.dc.html` | 1440 |
| 59 | Lohn & Gehalt | Lohn-Automatik | `png/59-lohn-und-gehalt-lohn-automatik.png` | `quelle/LoAutomatik.dc.html` | 1440 |
| 60 | Lohn & Gehalt | Lohnabrechnungen | `png/60-lohn-und-gehalt-lohnabrechnungen.png` | `quelle/LoAbrechnungen.dc.html` | 1440 |
| 61 | Lohn & Gehalt | Stundenlöhne | `png/61-lohn-und-gehalt-stundenloehne.png` | `quelle/LoStundenloehne.dc.html` | 1440 |
| 62 | Projekte | Projekte | `png/62-projekte-projekte.png` | `quelle/Projekte.dc.html` | 1440 |
| 63 | Qualitätsmanagement | Qualitätsmanagement | `png/63-qualitaetsmanagement-qualitaetsmanagement.png` | `quelle/Qualitaet.dc.html` | 1440 |
| 64 | Qualitätsmanagement | Abweichungen | `png/64-qualitaetsmanagement-abweichungen.png` | `quelle/QmAbweichungen.dc.html` | 1440 |
| 65 | Qualitätsmanagement | Audit-Mappe | `png/65-qualitaetsmanagement-audit-mappe.png` | `quelle/QmAuditmappe.dc.html` | 1440 |
| 66 | Protokoll & Archiv | Verlauf | `png/66-protokoll-und-archiv-verlauf.png` | `quelle/Protokoll.dc.html` | 1440 |
| 67 | Protokoll & Archiv | Dokumentation | `png/67-protokoll-und-archiv-dokumentation.png` | `quelle/PaDokumentation.dc.html` | 1440 |
| 68 | Protokoll & Archiv | Berichte der GF | `png/68-protokoll-und-archiv-berichte-der-gf.png` | `quelle/PaBerichte.dc.html` | 1440 |
| 69 | Protokoll & Archiv | Aufgaben | `png/69-protokoll-und-archiv-aufgaben.png` | `quelle/PaAufgaben.dc.html` | 1440 |
| 70 | Verwaltung & System | Stammdaten | `png/70-verwaltung-und-system-stammdaten.png` | `quelle/System.dc.html` | 1440 |
| 71 | Verwaltung & System | Speicher | `png/71-verwaltung-und-system-speicher.png` | `quelle/SySpeicher.dc.html` | 1440 |
| 72 | Verwaltung & System | System-Health | `png/72-verwaltung-und-system-system-health.png` | `quelle/SyHealth.dc.html` | 1440 |
| 73 | Mein Konto | Mein Konto | `png/73-mein-konto-mein-konto.png` | `quelle/Konto.dc.html` | 1440 |
| 74 | Tutorial | Tutorial | `png/74-tutorial-tutorial.png` | `quelle/Tutorial.dc.html` | 1440 |
| 75 | Mitarbeiter-App (Telefon) | Heute | `png/75-mitarbeiter-app-heute.png` | `quelle/MaHeute.dc.html` | 390 |
| 76 | Mitarbeiter-App (Telefon) | Plan | `png/76-mitarbeiter-app-plan.png` | `quelle/MaPlan.dc.html` | 390 |
| 77 | Mitarbeiter-App (Telefon) | Stunden | `png/77-mitarbeiter-app-stunden.png` | `quelle/MaStunden.dc.html` | 390 |
| 78 | Mitarbeiter-App (Telefon) | Chat | `png/78-mitarbeiter-app-chat.png` | `quelle/MaChat.dc.html` | 390 |
| 79 | Mitarbeiter-App (Telefon) | Material | `png/79-mitarbeiter-app-material.png` | `quelle/MaMaterial.dc.html` | 390 |
| 80 | Mitarbeiter-App (Telefon) | Anträge | `png/80-mitarbeiter-app-antraege.png` | `quelle/MaAntraege.dc.html` | 390 |
| 81 | Mitarbeiter-App (Telefon) | Profil | `png/81-mitarbeiter-app-profil.png` | `quelle/MaProfil.dc.html` | 390 |
| 82 | Disposition (Telefon) | Lage | `png/82-disposition-lage.png` | `quelle/TelLage.dc.html` | 390 |
| 83 | Disposition (Telefon) | Wochenplan | `png/83-disposition-wochenplan.png` | `quelle/TelWochenplan.dc.html` | 390 |
| 84 | Bausteine | Leiste | `png/84-bausteine-leiste.png` | `quelle/Sidebar.dc.html` | 280 |
| 85 | Bausteine | Kopfleiste | `png/85-bausteine-kopfleiste.png` | `quelle/Kopf.dc.html` | 1160 |
| 86 | Bausteine | Ressort-Leiste | `png/86-bausteine-ressort-leiste.png` | `quelle/Band.dc.html` | 1160 |
| 87 | Bausteine | Modul-Kopf | `png/87-bausteine-modul-kopf.png` | `quelle/ModulKopf.dc.html` | 1160 |
