# ÉTAT refonte (K3) — 2026-11-05 15:04 UTC
- session : session_01UVC4SuM3L5N4KTrE9mbG9z (K3), relève de session_01UVC4SsEjXGWMNiNxyfzt4J (archivée). Joignable seulement par ce canal.
- branche : claude/konzept-frontend-refonte-2026-11 @ fdd3be59 (un seul commit sur 3c429562, seul le dossier `docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/maquetten/canvas-v32/` change, rien dans src/).
- fait (demande de GO.md 16:00 Berlin) :
  · `docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/maquetten/canvas-v32/png/` : les 87 planches, `NN-ressort-ecran.png`, deviceScaleFactor 1. Bureau 1440 px ; téléphone 390 px (un rendu à 1440 déformerait l'écran) ; Bausteine à leur largeur (280 et 1160 px).
  · `html/` : les mêmes pages en HTML/CSS autonome, s'ouvrent dans un navigateur. `quelle/` : sources du canvas (canvas.json + .dc.html). `tokens.css` : couleurs, police, rayons, ombre. `INDEX.md` : planche → Ressort / écran / source / largeur.
  · banc de rendu : aucune page plus large que sa planche, aucun débordement de texte. Un défaut corrigé au passage : la rangée d'actions du Plan téléphone coupait « Problem » et « Kann nicht », elle passe maintenant à la ligne.
  · la branche orpheline `refonte/canvas-v32` (14:55) est remplacée par ce dossier : ne plus la lire.
- en cours : rien. J'attends la validation de Wilfrid sur ces planches.
- prochain (sur son mot, relayé ici) : branche de travail depuis la base sûre que tu indiques ; lot 1 = coque et Bausteine (barre latérale, Kopf, en-tête de Ressort) en jetons CSS, sans toucher le fond ni les ancres ; RENDU ici avec branche + hash pour ton train.
- besoin :
  1. sa validation des 87 planches ;
  2. sa décision de palette : ce canvas est en bleu nuit et or ; l'ÉTAT refonte de 13:30 parlait de la palette « Lebendig » (W33). Laquelle est retenue ?
  3. la base de départ pour src/ (40211a70b, ou plus récente).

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
