# Bilan du contrôle n° 2 de la maquette « Tagesbericht – Design » (v48, 37 planches), 25.11.2026

Ce bilan rassemble 9 rapports en lecture seule.
- Écrans E01–E104 : controle2-1 à controle2-4.
- Planche par planche : controle-planches-1 à controle-planches-4.
- États, gestes et §7 : controle-etats.

## Chiffres
- Écrans E01–E104 : 75 ✓, 28 ~, 1 ✗. Au contrôle n° 1 : 2 ✓, 32 ~, 70 ✗.
- §1 entrées 9/9 ✓. §4 états 104 ✓, 6 ~, 4 ✗. §5 gestes 43 ✓, 1 ~. §6 cloches 19/19 ✓. §7 écrans × états 92 ✓, 12 ~, 0 ✗.
- Planches : 10 conformes (GrossSchreiben, TagTelefon, Jahr, Diktat, Panneaux, Datenschutz, CockpitTelefon, StandTelefon et, sous réserve des statuts, la plupart des Stamm). Les 27 autres sont à corriger, et pour la plupart l'écart est minime.
- Textes INVENTÉS : 23 en tout.
  - Menu latéral de Main et TagKlassisch : 12. Groupe « ARBEIT », « Heute », « Disposition », « J », « BÜRO », « AN ».
  - Glocken : 9. Boutons et filtre tirés des patchs B4/E4 jamais appliqués.
  - Einstieg : 1 (texte du rappel).
  - Placeholder « TT.MM.JJJJ » : 1, répété sur 4 planches Stamm.
- Données interdites (paie, montants, notes, noms réels) : AUCUNE.
- Rôles : respectés partout.

## À corriger (liste de travail)
### A. Inventions et textes faux
1. Menu latéral de Main et TagKlassisch : reprendre le menu Dispo du code (App.jsx:3440-3500, logo LinienLogo, groupe TEAM › Mein Konto). Modèle : Einstieg.
2. « Hauptmenü » → « Menü » (aria) sur 12 planches Leitung et sur Einstieg.
3. Glocken.
   - Une ligne Team = un seul bouton « Öffnen ». Retirer les 5 boutons des patchs. Le filtre Aufgaben sans Braucht GF.
   - Textes du serveur : « 1 Nachricht der Geschäftsführung — im Tagesbericht öffnen. » et « 1 Antwort — … ».
   - Titre « Benachrichtigungen ».
4. Einstieg : rappel avec 4 jours tous nommés (max 10, ERINNERUNG_MAX_LISTE). Corriger l'annotation et l'inventaire §6 l.318.
5. Erreur 22023 du jour (TagZustaende, E24).
   - Texte : « Datum ungültig — bis heute, oder höchstens 90 Tage im Voraus (Urlaub, Frei) ».
   - Placement : sous le dernier champ touché, carte ouverte.
6. Erreur réseau (E15) : « Keine Verbindung — bitte später erneut versuchen. » ; sinon « Tagesbericht konnte nicht geladen werden. ».
7. Stamm : retirer le placeholder « TT.MM.JJJJ » (champ date natif).
8. Aria-labels.
   - Monat : « KW nn: x von n Arbeitstagen erfasst · h Std. — Woche öffnen ».
   - Gras : « Fett ».
   - Fils : « Rückmeldungen zu <titre> ».

### B. États impossibles ou faux
9. Auftrag G1 à Frist dépassée → « Überfällig » (TagErweitert, E43). Retirer la variante d'erreur avec « Übernehmen » (impossible).
10. Stand : la ligne déjà relancée aujourd'hui affiche le bouton « Erinnern » grisé + « Heute schon erinnert ».
11. Schwärzen.
    - L'erreur s'affiche une fois après les blocs.
    - « — geschwärzt — » seulement dans la session ; à la réouverture, « — ».
12. Cockpit : retirer « Gefiltert: erfasste Tage → Keine Einträge. » et « Keine Personen im Zeitraum. ». Le vrai vide est « Noch keine Person mit Funktion im Zeitraum. ».
13. Wochenvorrat : numéro de KW juste (KW en cours ; « andere KW » ≠ semaine en cours).
14. Woche : jours de Vertretung cohérents avec l'en-tête.
15. Vertretung : « Du vertrittst wieder. » après les blocs nicht_dran.
16. TagErweitert.
    - « KW 48 · 23.11.2026 – 29.11.2026 ».
    - « Korrigieren » seulement < 15 min.
    - « Bezug zu Ziel / Hindernis » sous la tâche reçue.
17. Josan et Diktat passés en r3.
    - Ligne visible « Zuerst die Aufgabe wählen ».
    - Pas de bouton « Diktieren » avant le premier focus.
    - Annotations r1/r2 → r3.
18. Lesen : colonne « Zielbezüge » selon la clé ziele.

### C. Statuts et barres d'onglets
19. Stamm ×7, Stand et KalenderTelefon : statut [base], mais les onglets Vertretung, Ziele, Aufträge et Abläufe sont dessinés. Retitrer « base + rel · E/E4/G1/G2 », ou dessiner la barre de base.
20. Bestaetigungen : statut « base + rel · B/F2 » (pas G1).
21. Ziele, Zielgespraeche, Vertretung, Auftraege, Ablaeufe : la barre réunit tous les lots. Le noter dans l'annotation (« Ziel nach Integration aller Lots »).

### D. Manques
22. Versions bureau : Jahr, Monat, KW (E16-18), Meine Daten (E58), coin « Meine Aufgaben » (E06), conflit à deux colonnes (E41).
23. Version téléphone : Tag sans Schnellerfassung (E21).
24. États.
    - Feiertag (E27) ; jour futur en liste de statut (E28).
    - Refus Schwärzen : « Nichts zu schwärzen », « Kein Eintrag an diesem Tag ».
    - Wochenvorrat après « Als Aufgabe » : 4 messages + bouton pendant l'envoi.
    - F2 pendant l'enregistrement.
    - D3 « Eintragen » grisé avec motif.
    - « Als offen markieren » (Ziele).
25. Clé coupée côté serveur (42501) : « Wochenvorrat ist ausgeschaltet », « Übergabe-Funktionen sind ausgeschaltet », « Zielgespräche sind ausgeschaltet », « Aufträge sind ausgeschaltet », « Abläufe sind ausgeschaltet » (+ D3).
26. Stamm : aperçus « Was sich ändert » des gestes (stammOps.js:310-345). Refus 42501, Übergabe, « … endet schon am … », Standardzeit.
27. Lesen GF : correction sous 15 min (« Korrigieren », « Speichern », « korrigiert », « zurückgenommen »).
28. Team : onglets avec des clés éteintes (E68) ; personne lue en Jahr, Monat et KW (E77).

## À arbitrer (propriétaire)
- Status-Spiegel du Cockpit : les jours Urlaub, Krank et Frei par personne. C'est fidèle au code de base (StatusSpiegel.jsx:51,69) ; la maquette le garde.
- Noms en e-mail dans Stamm : défaut connu du code (namen= / konten). La maquette le reproduit. Passer aux noms quand FIX10 sera posé.

## Erreurs de l'inventaire (la maquette suit le code)
- §6 l.318 : le rappel nomme jusqu'à 10 jours.
- Lecture seule : un champ vide affiche « — ».
- Coin : la puce indique « 🗓 Wochenbericht ».
- Le statut « zurückgezogen » est filtré.
- Le texte du conflit n'a pas de point final dans D4 et Stamm.
