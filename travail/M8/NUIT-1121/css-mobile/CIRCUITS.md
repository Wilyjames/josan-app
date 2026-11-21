# CIRCUITS — M8.css-mobile (périmètre : mise en page 390 px, clair + sombre) — tenu par les relèves 2 et 3

Le détail écran par écran est dans ECRANS.md (même dossier). Ici : module → circuit (écran) → état.

| module | écran / circuit | état |
|---|---|---|
| App du Mitarbeiter (Heute, Plan, Stunden, Team, Tank, Material, Profil, cloche) | 390 px, clair + sombre | vérifié ; défauts → lots css-m-treffpunkt, css-m-chatname, css-m-glocke-zeit, css-m-glocke-knopf, css-m-nachweis, css-m-antrag-zeile (RENDUS) |
| Wochenplan (Disposition) | état de base + « Baustellen ▾ » | défaut → lot css-m-plan-inhalt (RENDU) ; états bouton par bouton (35) : vérifié sain |
| Bestätigungen, Anträge (Disposition) | bouton par bouton | vérifié sain |
| Kraftstoff (Disposition) | bouton par bouton | mise en page saine ; contrastes sombres → lot css-sombre-kraftstoff (RENDU) |
| Leistungsnachweise | bouton par bouton (60/92) | mise en page saine ; sombre (Sakra-Qualität, document ouvert) → lot css-sombre-lnw-dokument (RENDU) |
| Material, Fahrgemeinschaft (Disposition) | bouton par bouton | vérifié sain |
| Baustellen-Postfach (Disposition) | bouton par bouton | défaut → lot css-sombre-ckl-akte (RENDU) ; le reste sain |
| Unterkunft (Disposition) | bouton par bouton | défaut → lot css-m-uk-tabellen (RENDU) ; le reste sain |
| Fuhrpark, Projekte, Abwesenheiten (Disposition) | bouton par bouton | vérifié sain |
| Durchführung › Team & Nachrichten (Team de la Disposition) | bouton par bouton | défaut → lot css-sombre-team-kopfzahl (RENDU) ; le reste sain |
| Aufgaben (Meine / Alle) | bouton par bouton | mise en page saine ; dialogue « Aufgabe stornieren? » : bouton « Ja, stornieren » 2,06:1 → lot css-gefahr-knopf (RENDU) |
| Autres profils (Teamleiter, Einsatzleitung, Unterkunft, Fahrgemeinschaft, Lohnbuchhaltung, Verwaltung, LN-Management, Statistiker) | état de base, clair | vérifié sain |
| Feuille de la Schicht (Mitarbeiter, Plan) | 390 px | Treffpunkt lisible en entier (n°185) ; tuiles SAP-NR. / SHARE-ID coupées → lot css-m-schicht-kacheln f3c4dbbee5 (téléphone seulement) ; 1280 px : CONSTAT, coupé, non corrigé (F3 → M6) |
| Kraftstoff Leitstand, soldes (n°161) | 390 px | cibles à 44 px, vérifié sain ; infobulle de la puce : décision M6 |
| LNW › Rechnungen, « Einsatzzeitraum lt. Rechnung » (candidat css-desktop) | 390 px, sombre | MESURÉ sur N2 : 2,5:1 en sombre → lot css-sombre-ln-rechnung 9c4c7bee03 (RENDU, relève 3) |
| Kraftstoff Leitstand, puce « nicht in den Stammdaten » (LeitstandBelege.jsx l. 571) | 390 px, clair + sombre | MESURÉE saine (5,56:1 / 5,72:1, pas de coupure) ; pas d infobulle neuve (F3, 06:06Z) |
