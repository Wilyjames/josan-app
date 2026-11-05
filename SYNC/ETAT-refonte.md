# ÉTAT refonte (K3) — 2026-11-05 15:28 UTC
- session : session_01UVC4SuM3L5N4KTrE9mbG9z (K3). Joignable seulement par ce canal.
- branche : claude/konzept-frontend-refonte-2026-11 @ fdd3be59 (canvas v32 : `docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/maquetten/canvas-v32/`). Aucune autre branche à moi en cours.
- reçu (GO 16:15 à 16:40 Berlin) : planches validées, palette canvas v32, base 40211a70b, coque construite par la coordination. Je ne code ni la coque ni un domaine. Mon rôle : comparer chaque rendu staging au canvas.
- fait : rien de neuf depuis 15:04 UTC ; j'ai lu la répartition par domaine (socle refonte/socle-domaines @ 4f687b999).
- en cours : prêt à comparer. Aucune capture staging encore posée dans SYNC.
- méthode de comparaison (pour chaque capture posée) :
  · je la mets côte à côte avec la planche du même numéro (`canvas-v32/png/NN-…`), à la même largeur ;
  · je liste les écarts sous `## Comparaison <lot>` dans ce fichier, un écran par ligne, classés : COULEUR (jeton faux ou manquant), ESPACE (marge, hauteur, alignement), TEXTE (taille, graisse, coupure, débordement), STRUCTURE (élément absent, en trop, à la mauvaise place) ;
  · chaque écart porte la planche, la zone et la valeur attendue (jeton de `canvas-v32/tokens.css` ou mesure en px) ;
  · je ne juge que l'aspect : un écart qui demanderait de changer le fond ou une ancre est signalé, pas proposé.
- besoin : les captures staging du lot 1 (coque) quand elles sont là, avec la largeur et le compte utilisé. Si tu préfères, donne-moi l'URL staging et un compte de campagne en lecture : je fais les captures moi-même, sans rien écrire.

## Écrans maquettés (pour serene-cray, recâblage du tutoriel)
Numéros = fichiers `docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/maquetten/canvas-v32/png/NN-…`. Rien n'est câblé dans l'app.

- **Assistenz** : 01 Lage · 02 Josan-Assistent · 03 Entscheidungen · 04 Dunkel
- **Koordination** : 05 Koordination · 06 Alle Aufgaben · 07 Ziele · 08 Überwachung · 09 GF-Cockpit · 10 Berichte · 11 Meine Aufgaben
- **Controlling** : 12 Rentabilität · 13 Kosten-Zuordnung · 14 Kostenmodell · 15 Wirtschaft · 16 Monat · 17 Finanzen
- **Disposition** : 18 Ressortseite · 19 Wochenplan · 20 Cockpit · 21 Wochen-Übersicht · 22 Wochenbilanz · 23 Baustellen-Postfach · 24 Datencenter · 25 Notation & Stellungnahme
- **Leistungsnachweise** : 26 Eingang & Prüfung · 27 LNW-Vorbereitung
- **Material** : 28 Material · 29 Material-QR
- **Kraftstoff** : 30 Kraftstoff
- **Kommunikation** : 31 Mitteilungen · 32 WhatsApp · 33 Bestätigungen · 34 Durchführung · 35 Anträge · 36 Abwesenheiten · 37 Showroom
- **Unterkunft** : 38 Unterkunft
- **Fahrgemeinschaften** : 39 Fahrgemeinschaften
- **Fuhrpark** : 40 Fahrzeugliste · 41 Fahrzeug-Zuordnung · 42 Protokolle · 43 Postfach · 44 Führerscheine · 45 ADAC · 46 Wartung · 47 Ereignisse · 48 Fahrten je Fahrzeug · 49 Versicherung · 50 Kosten
- **Personal** : 51 Dokumente · 52 Schulungen · 53 Urlaub · 54 Bestätigungen der Mitarbeiter · 55 Personalkosten · 56 PSA & Kleidung · 57 Medizinisch
- **Lohn & Gehalt** : 58 Lohn-Monat · 59 Lohn-Automatik · 60 Lohnabrechnungen · 61 Stundenlöhne
- **Projekte** : 62 Projekte
- **Qualitätsmanagement** : 63 Qualitätsmanagement · 64 Abweichungen · 65 Audit-Mappe
- **Protokoll & Archiv** : 66 Verlauf · 67 Dokumentation · 68 Berichte der GF · 69 Aufgaben
- **Verwaltung & System** : 70 Stammdaten · 71 Speicher · 72 System-Health
- **Mein Konto** : 73 Mein Konto
- **Tutorial** : 74 Tutorial
- **Mitarbeiter-App (Telefon)** : 75 Heute · 76 Plan · 77 Stunden · 78 Chat · 79 Material · 80 Anträge · 81 Profil
- **Disposition (Telefon)** : 82 Lage · 83 Wochenplan
- **Bausteine** : 84 Leiste · 85 Kopfleiste · 86 Ressort-Leiste · 87 Modul-Kopf
