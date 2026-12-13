# Lot N2 « écrans » — rapport (branche z1/n2-ecrans-1213, 13.12.2026)

## En bref

- **15 profils + l'app Mitarbeiter balayés** dans Chromium, dans la vraie app (build Vite, chaque appel Supabase servi par PgRest sur PGlite avec toutes les migrations et la RLS, données inventées, aucun nom réel) : **478 couples profil × vue**, en 1440 et 390 px, clair et sombre, plus une passe « lecture échouée » (12 profils), plus 2560×1080 (master + MA, qui couvre toutes les vues).
- **2826 + 78 captures** prises et relues (planches de contact par profil et par thème, captures isolées pour chaque doute).
- **Rouge trouvé puis corrigé** : champs natifs (datetime-local, time, month, select) dans 17 écrans, bandeau « Quelle fehlt » qui affichait des clés brutes, « 0 offen » sur une lecture tombée (Alle Aufgaben), textes techniques bruts en anglais (Diagnose, Rentabilität), cartes Kompass étirées à 2560, colonne MA flottante à 2560.
- **Reste rouge** (hors de ma main ou d'un autre lot) : le filtre de mois natif d'AbwesenheitenView (paie intouchable) et trois champs dans lohn/**, le select « Funktion » de Wochenplan dans App.jsx (aucune ligne ajoutable), deux faux zéros connus (Material-QR, Kraftstoff Leitstand) attribués aux lots N4 / local, et `design.schrift-einheitlich` rouge **avant** moi (75 tailles hors échelle dans des fichiers que je n'ai pas touchés).

## 1. Inventaire (étape 1)

Menu réel (navigateur, `nav.side-nav [data-view]`) comparé au code (`DISPO_ALLOW` de roles.js filtré par la matrice `ansichtenVon`) :

| profil | vues au menu (navigateur) | vues au code | écart |
|---|---|---|---|
| master | 67 | 68 | `msgs` (renvoyé vers showroom) |
| chefin | 66 | 67 | `msgs` |
| teamleiter | 35 | 37 | `msgs`, `fzteam` (clé fuhrpark:team_sicht AUS) |
| einsatzleiter | 35 | 36 | `msgs` |
| statistiker | 19 | 20 | `msgs` |
| kraftstoff | 25 | 26 | `msgs` |
| fuhrpark | 25 | 26 | `msgs` |
| verwaltung | 26 | 27 | `msgs` |
| lohn | 23 | 24 | `msgs` |
| material | 15 | 16 | `msgs` |
| lnb | 16 | 17 | `msgs` |
| projektmanager | 15 | 16 | `msgs` |
| unterkunft | 16 | 17 | `msgs` |
| fahrgemeinschaft | 18 | 19 | `msgs` |
| qm | 67 | 68 | `msgs` |
| Mitarbeiter-App | 9 + démarrage | — | 6 onglets (Heute, Plan, Stunden, Team, Tank, Material) + Profil + « Deine Lage » |

- **Entrée qui ne mène nulle part : aucune.** Les deux écarts sont voulus (`msgs` est redirigé vers le showroom ; `fzteam` dort derrière sa clé).
- **Vue sans composant : aucune.** Les 69 vues ont leur branche de rendu dans App.jsx.
- **Cloche** : 341 cibles `ziel.view` relevées, **0** hors du menu du destinataire.

## 2. Profil × vue — verdict

Légende : `ok` = rien ; `ok*` = seulement une limite du double de banc (voir §5) ; `corrigé` = rouge à la première passe, vert après correctif ; `vide sous bandeau` = en panne, l'écran montre un vide mais le bandeau global « Quelle fehlt — die Daten konnten nicht gelesen werden » est affiché (pas un faux « Alles erledigt » : le vide vient des données déjà en cache avant la panne) ; colonne 2560 = vue jugée sur la passe master 2560×1080 (même composant pour tous les profils).

« premium ? » : `oui` = sans débordement, sans texte brut, alignements et espacements de la maison, rendu tenu en 390 / 1440 / 2560, clair et sombre (relu sur capture). `non` = défaut visible qui reste.

### master (67 vues)

| vue | libellé | 1440 clair | 390 clair | 1440 sombre | 390 sombre | panne | 2560 | premium ? |
|---|---|---|---|---|---|---|---|---|
| lage | Assistenz | ok | ok | ok | ok | ok | ok | oui |
| assistent | Josan-Assistent | ok | ok | ok | ok | ok | ok | oui |
| entscheidungen | Entscheidungen | ok | ok | ok | ok | ok | ok | oui |
| gfcockpit | Zahlen-Cockpit | ok | ok | ok | ok | ok | ok | oui |
| berichte | Berichte | ok | ok | ok | ok | ok | ok | oui |
| koord | Koordination | ok | ok | ok | ok | ok | ok | oui |
| todosall | Alle Aufgaben | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| ziele | Ziele | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| ueberwachung | Überwachung | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| cockpit | Cockpit | ok | ok | ok | ok | ok | ok | oui |
| monat | Monat & Statistik | ok | ok | ok | ok | ok | ok | oui |
| finanzen | Kosten & Erlöse | ok | ok | ok | ok | ok | ok | oui |
| rentab | Controlling | ok | ok | ok | ok | ok | ok | oui |
| statzuord | Kosten-Zuordnung | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| statkosten | Kostenmodell | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| defizit | Wirtschaft | ok | ok | ok | ok | ok | ok | oui |
| plan | Disposition | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| quartal | Wochen-Übersicht | ok | ok | ok | ok | ok | ok | oui |
| bilanz | Wochenbilanz | ok* | ok* | ok* | ok* | ok | ok | oui |
| postfach | Baustellen-Postfach | ok* | ok* | ok* | ok* | vide sous bandeau | ok | oui |
| datencenter | Datencenter | ok | ok | ok | ok | ok | ok | oui |
| ln | Leistungsnachweise 4 | ok | ok | ok | ok | ok | ok | oui |
| notation | Notation & Stellungnahme | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| material | Material | ok | ok | ok | ok | ok | ok | oui |
| matverfolgung | Material-QR | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| fuel | Kraftstoff | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| showroom | Kommunikation 9 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| wa | WhatsApp | ok | ok | ok | ok | ok | ok | oui |
| unbest | Bestätigungen4 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| durchfuehrung | Durchführung | ok | ok | ok | ok | ok | ok | oui |
| antr | Anträge4 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| abwesenheiten | Abwesenheiten1 | ok* | ok* | ok* | ok* | ok | ok | non — filtre de mois natif (paie intouchable) |
| todos | Meine Aufgaben | ok | ok | ok | ok | ok | ok | oui |
| unterkunft | Unterkunft | ok | ok | ok | ok | ok | ok | oui |
| fahrgemeinschaft | Fahrgemeinschaften | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| fzliste | Fuhrpark | ok | ok | ok | ok | ok | ok | oui |
| fzzuord | Auto ↔ Mitarbeiter | ok | ok | ok | ok | ok | ok | oui |
| fzprotokoll | Übergabe-Protokolle | ok | ok | ok | ok | ok | ok | oui |
| fzpostfach | Fahrzeugpostfach | ok | ok | ok | ok | ok | ok | oui |
| fzfuehrerschein | Führerscheine | ok | ok | ok | ok | ok | ok | oui |
| fzadac | ADAC | ok | ok | ok | ok | ok | ok | oui |
| fzwartung | TÜV & Wartung | ok | ok | ok | ok | ok | ok | oui |
| fzereignis | Ereignisse | ok | ok | ok | ok | ok | ok | oui |
| fzfahrten | Fahrten je Fahrzeug | ok | ok | ok | ok | ok | ok | oui |
| fzversicherung | Versicherung | ok | ok | ok | ok | ok | ok | oui |
| fzkosten | Kfz-Kosten | ok | ok | ok | ok | ok | ok | oui |
| dokumente | Personal 21 | ok* | ok* | ok* | ok* | ok | ok | oui |
| schulungen | Schulungen | ok | ok | ok | ok | ok | ok | oui |
| urlaubverw | Urlaub | ok | ok | ok | ok | ok | ok | oui |
| bestaetigungen | Bestätigungen | ok | ok | ok | ok | ok | ok | oui |
| kosten | Kosten | ok | ok | ok | ok | ok | ok | oui |
| psakleidung | PSA & Kleidung | ok | ok | ok | ok | ok | ok | oui |
| medizinisch | Medizin. Unterlagen | ok | ok | ok | ok | ok | ok | oui |
| lohnauto | Lohn & Gehalt 1 | ok | ok | ok | ok | ok | ok | oui |
| lohn | Lohnabrechnungen | corrigé | corrigé | ok | ok | vide sous bandeau | ok | oui |
| lohnmonat | Lohn-Monat1 | ok | ok | ok | ok | ok | ok | oui |
| loehne | Stundenlöhne | ok | ok | ok | ok | ok | ok | oui |
| speicher | Speicher | ok | ok | ok | ok | ok | ok | oui |
| stamm | Verwaltung & System 4 | corrigé | corrigé | ok | ok | vide sous bandeau | ok | oui |
| projekte | Projekte | ok | ok | ok | ok | ok | ok | oui |
| qmcockpit | Qualitätsmanagement | ok | ok | ok | ok | ok | ok | oui |
| abweichungen | Abweichungen & Maßnahmen | ok | ok | ok | ok | ok | ok | oui |
| auditmappe | Audit-Mappe | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| dokumentation | Protokoll & Archiv | ok | ok | ok | ok | ok | ok | oui |
| verlauf | Verlauf | ok | ok | ok | ok | ok | ok | oui |
| diagnose | System-Health | corrigé | corrigé | ok* | ok* | vide sous bandeau | ok | oui |
| konto | Mein Konto | ok | ok | ok | ok | ok | ok | oui |

### chefin (66 vues)

| vue | libellé | 1440 clair | 390 clair | 1440 sombre | 390 sombre | panne | 2560 | premium ? |
|---|---|---|---|---|---|---|---|---|
| lage | Assistenz | ok | ok | ok | ok | ok | ok | oui |
| assistent | Josan-Assistent | ok | ok | ok | ok | ok | ok | oui |
| entscheidungen | Entscheidungen | ok | ok | ok | ok | ok | ok | oui |
| gfcockpit | Zahlen-Cockpit | ok | ok | ok | ok | ok | ok | oui |
| berichte | Berichte | ok | ok | ok | ok | ok | ok | oui |
| koord | Koordination | ok | ok | ok | ok | ok | ok | oui |
| todosall | Alle Aufgaben | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| ziele | Ziele | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| ueberwachung | Überwachung | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| cockpit | Cockpit | ok | ok | ok | ok | ok | ok | oui |
| monat | Monat & Statistik | ok | ok | ok | ok | ok | ok | oui |
| finanzen | Kosten & Erlöse | ok | ok | ok | ok | ok | ok | oui |
| rentab | Controlling | ok | ok | ok | ok | ok | ok | oui |
| statzuord | Kosten-Zuordnung | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| statkosten | Kostenmodell | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| defizit | Wirtschaft | ok | ok | ok | ok | ok | ok | oui |
| plan | Disposition 3 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| quartal | Wochen-Übersicht | ok | ok | ok | ok | ok | ok | oui |
| bilanz | Wochenbilanz | ok* | ok* | ok* | ok* | ok | ok | oui |
| postfach | Baustellen-Postfach3 | ok* | ok* | ok* | ok* | vide sous bandeau | ok | oui |
| datencenter | Datencenter | ok | ok | ok | ok | ok | ok | oui |
| ln | Leistungsnachweise 4 | ok | ok | ok | ok | ok | ok | oui |
| notation | Notation & Stellungnahme | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| material | Material | ok | ok | ok | ok | ok | ok | oui |
| matverfolgung | Material-QR | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| fuel | Kraftstoff | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| showroom | Kommunikation 9 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| wa | WhatsApp | ok | ok | ok | ok | ok | ok | oui |
| unbest | Bestätigungen4 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| durchfuehrung | Durchführung | ok | ok | ok | ok | ok | ok | oui |
| antr | Anträge4 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| abwesenheiten | Abwesenheiten1 | ok* | ok* | ok* | ok* | ok | ok | non — filtre de mois natif (paie intouchable) |
| todos | Meine Aufgaben | ok | ok | ok | ok | ok | ok | oui |
| unterkunft | Unterkunft | ok | ok | ok | ok | ok | ok | oui |
| fahrgemeinschaft | Fahrgemeinschaften | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| fzliste | Fuhrpark | ok | ok | ok | ok | ok | ok | oui |
| fzzuord | Auto ↔ Mitarbeiter | ok | ok | ok | ok | ok | ok | oui |
| fzprotokoll | Übergabe-Protokolle | ok | ok | ok | ok | ok | ok | oui |
| fzpostfach | Fahrzeugpostfach | ok | ok | ok | ok | ok | ok | oui |
| fzfuehrerschein | Führerscheine | ok | ok | ok | ok | ok | ok | oui |
| fzadac | ADAC | ok | ok | ok | ok | ok | ok | oui |
| fzwartung | TÜV & Wartung | ok | ok | ok | ok | ok | ok | oui |
| fzereignis | Ereignisse | ok | ok | ok | ok | ok | ok | oui |
| fzfahrten | Fahrten je Fahrzeug | ok | ok | ok | ok | ok | ok | oui |
| fzversicherung | Versicherung | ok | ok | ok | ok | ok | ok | oui |
| fzkosten | Kfz-Kosten | ok | ok | ok | ok | ok | ok | oui |
| dokumente | Personal 21 | ok* | ok* | ok* | ok* | ok | ok | oui |
| schulungen | Schulungen | ok | ok | ok | ok | ok | ok | oui |
| urlaubverw | Urlaub | ok | ok | ok | ok | ok | ok | oui |
| bestaetigungen | Bestätigungen | ok | ok | ok | ok | ok | ok | oui |
| kosten | Kosten | ok | ok | ok | ok | ok | ok | oui |
| psakleidung | PSA & Kleidung | ok | ok | ok | ok | ok | ok | oui |
| medizinisch | Medizin. Unterlagen | ok | ok | ok | ok | ok | ok | oui |
| lohnauto | Lohn & Gehalt 1 | ok | ok | ok | ok | ok | ok | oui |
| lohn | Lohnabrechnungen | corrigé | corrigé | ok | ok | vide sous bandeau | ok | oui |
| lohnmonat | Lohn-Monat1 | ok | ok | ok | ok | ok | ok | oui |
| loehne | Stundenlöhne | ok | ok | ok | ok | ok | ok | oui |
| speicher | Speicher | ok | ok | ok | ok | ok | ok | oui |
| stamm | Verwaltung & System 4 | corrigé | corrigé | ok | ok | vide sous bandeau | ok | oui |
| projekte | Projekte | ok | ok | ok | ok | ok | ok | oui |
| qmcockpit | Qualitätsmanagement | ok | ok | ok | ok | ok | ok | oui |
| abweichungen | Abweichungen & Maßnahmen | ok | ok | ok | ok | ok | ok | oui |
| auditmappe | Audit-Mappe | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| dokumentation | Protokoll & Archiv | ok | ok | ok | ok | ok | ok | oui |
| verlauf | Verlauf | ok | ok | ok | ok | ok | ok | oui |
| konto | Mein Konto | corrigé | corrigé | ok | ok | ok | ok | oui |

### teamleiter (35 vues)

| vue | libellé | 1440 clair | 390 clair | 1440 sombre | 390 sombre | panne | 2560 | premium ? |
|---|---|---|---|---|---|---|---|---|
| lage | Assistenz | ok | ok | ok | ok | ok | ok | oui |
| assistent | Josan-Assistent | ok | ok | ok | ok | ok | ok | oui |
| koord | Koordination | ok | ok | ok | ok | ok | ok | oui |
| todosall | Alle Aufgaben | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| ziele | Ziele | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| ueberwachung | Überwachung | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| cockpit | Cockpit | ok | ok | ok | ok | ok | ok | oui |
| monat | Monat & Statistik | ok | ok | ok | ok | ok | ok | oui |
| finanzen | Kosten & Erlöse | ok | ok | ok | ok | ok | ok | oui |
| rentab | Controlling | ok | ok | ok | ok | ok | ok | oui |
| plan | Disposition 24 | ok | ok | ok | ok | ok | ok | oui |
| quartal | Wochen-Übersicht | ok | ok | ok | ok | ok | ok | oui |
| bilanz | Wochenbilanz | ok | ok | ok | ok | ok | ok | oui |
| postfach | Baustellen-Postfach3 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| datencenter | Datencenter | ok | ok | ok | ok | ok | ok | oui |
| ln | Leistungsnachweise 4 | ok | ok | ok | ok | ok | ok | oui |
| notation | Notation & Stellungnahme | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| material | Material | ok | ok | ok | ok | ok | ok | oui |
| matverfolgung | Material-QR | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| fuel | Kraftstoff | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| showroom | Kommunikation 8 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| wa | WhatsApp | ok | ok | ok | ok | ok | ok | oui |
| unbest | Bestätigungen4 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| durchfuehrung | Durchführung | ok | ok | ok | ok | ok | ok | oui |
| antr | Anträge3 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| abwesenheiten | Abwesenheiten1 | ok* | ok* | ok* | ok* | ok | ok | non — filtre de mois natif (paie intouchable) |
| todos | Meine Aufgaben | ok | ok | ok | ok | ok | ok | oui |
| unterkunft | Unterkunft | ok | ok | ok | ok | ok | ok | oui |
| fahrgemeinschaft | Fahrgemeinschaften | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| stamm | Verwaltung & System 4 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| projekte | Projekte | ok | ok | ok | ok | ok | ok | oui |
| abweichungen | Qualitätsmanagement | ok | ok | ok | ok | ok | ok | oui |
| dokumentation | Protokoll & Archiv | ok | ok | ok | ok | ok | ok | oui |
| verlauf | Verlauf | ok | ok | ok | ok | ok | ok | oui |
| konto | Mein Konto | ok | ok | ok | ok | ok | ok | oui |

### einsatzleiter (35 vues)

| vue | libellé | 1440 clair | 390 clair | 1440 sombre | 390 sombre | panne | 2560 | premium ? |
|---|---|---|---|---|---|---|---|---|
| lage | Assistenz | ok | ok | ok | ok | ok | ok | oui |
| assistent | Josan-Assistent | ok | ok | ok | ok | ok | ok | oui |
| todosall | Koordination | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| cockpit | Cockpit | ok | ok | ok | ok | ok | ok | oui |
| monat | Controlling | ok | ok | ok | ok | ok | ok | oui |
| plan | Disposition 24 | ok | ok | ok | ok | ok | ok | oui |
| quartal | Wochen-Übersicht | ok | ok | ok | ok | ok | ok | oui |
| bilanz | Wochenbilanz | ok | ok | ok | ok | ok | ok | oui |
| postfach | Baustellen-Postfach3 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| datencenter | Datencenter | ok | ok | ok | ok | ok | ok | oui |
| notation | Notation & Stellungnahme | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| material | Material | ok | ok | ok | ok | ok | ok | oui |
| matverfolgung | Material-QR | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| showroom | Kommunikation 8 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| wa | WhatsApp | ok | ok | ok | ok | ok | ok | oui |
| unbest | Bestätigungen4 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| durchfuehrung | Durchführung | ok | ok | ok | ok | ok | ok | oui |
| antr | Anträge3 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| abwesenheiten | Abwesenheiten1 | ok* | ok* | ok* | ok* | ok | ok | non — filtre de mois natif (paie intouchable) |
| todos | Meine Aufgaben | ok | ok | ok | ok | ok | ok | oui |
| unterkunft | Unterkunft | ok | ok | ok | ok | ok | ok | oui |
| fahrgemeinschaft | Fahrgemeinschaften | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| fzliste | Fuhrpark | ok | ok | ok | ok | ok | ok | oui |
| fzzuord | Auto ↔ Mitarbeiter | ok | ok | ok | ok | ok | ok | oui |
| fzprotokoll | Übergabe-Protokolle | ok | ok | ok | ok | ok | ok | oui |
| fzpostfach | Fahrzeugpostfach | ok | ok | ok | ok | ok | ok | oui |
| fzfuehrerschein | Führerscheine | ok | ok | ok | ok | ok | ok | oui |
| fzadac | ADAC | ok | ok | ok | ok | ok | ok | oui |
| fzwartung | TÜV & Wartung | ok | ok | ok | ok | ok | ok | oui |
| fzereignis | Ereignisse | ok | ok | ok | ok | ok | ok | oui |
| fzfahrten | Fahrten je Fahrzeug | ok | ok | ok | ok | ok | ok | oui |
| stamm | Verwaltung & System 4 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| abweichungen | Qualitätsmanagement | ok | ok | ok | ok | ok | ok | oui |
| dokumentation | Protokoll & Archiv | ok | ok | ok | ok | ok | ok | oui |
| konto | Mein Konto | ok | ok | ok | ok | ok | ok | oui |

### statistiker (19 vues)

| vue | libellé | 1440 clair | 390 clair | 1440 sombre | 390 sombre | panne | 2560 | premium ? |
|---|---|---|---|---|---|---|---|---|
| lage | Assistenz | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| assistent | Josan-Assistent | ok | ok | ok | ok | ok | ok | oui |
| monat | Monat & Statistik | ok | ok | ok | ok | ok | ok | oui |
| finanzen | Kosten & Erlöse | ok | ok | ok | ok | ok | ok | oui |
| rentab | Controlling | ok | ok | ok | ok | ok | ok | oui |
| statzuord | Kosten-Zuordnung | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| statkosten | Kostenmodell | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| defizit | Wirtschaft | ok | ok | ok | ok | ok | ok | oui |
| plan | Disposition 3 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| quartal | Wochen-Übersicht | ok | ok | ok | ok | ok | ok | oui |
| bilanz | Wochenbilanz | ok* | ok* | ok* | ok* | ok | ok | oui |
| postfach | Baustellen-Postfach3 | ok* | ok* | ok* | ok* | vide sous bandeau | ok | oui |
| datencenter | Datencenter | ok | ok | ok | ok | ok | ok | oui |
| showroom | Kommunikation | ok | ok | ok | ok | ok | ok | oui |
| todos | Meine Aufgaben | ok | ok | ok | ok | ok | ok | oui |
| projekte | Projekte | ok | ok | ok | ok | ok | ok | oui |
| abweichungen | Qualitätsmanagement | ok | ok | ok | ok | ok | ok | oui |
| dokumentation | Protokoll & Archiv | ok | ok | ok | ok | ok | ok | oui |
| konto | Mein Konto | ok | ok | ok | ok | ok | ok | oui |

### kraftstoff (25 vues)

| vue | libellé | 1440 clair | 390 clair | 1440 sombre | 390 sombre | panne | 2560 | premium ? |
|---|---|---|---|---|---|---|---|---|
| lage | Assistenz | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| assistent | Josan-Assistent | ok | ok | ok | ok | ok | ok | oui |
| monat | Controlling | ok | ok | ok | ok | ok | ok | oui |
| plan | Disposition 3 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| quartal | Wochen-Übersicht | ok | ok | ok | ok | ok | ok | oui |
| bilanz | Wochenbilanz | ok* | ok* | ok* | ok* | ok | ok | oui |
| postfach | Baustellen-Postfach3 | ok* | ok* | ok* | ok* | vide sous bandeau | ok | oui |
| datencenter | Datencenter | ok | ok | ok | ok | ok | ok | oui |
| fuel | Kraftstoff | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| showroom | Kommunikation | ok | ok | ok | ok | ok | ok | oui |
| todos | Meine Aufgaben | ok | ok | ok | ok | ok | ok | oui |
| fzliste | Fuhrpark | ok | ok | ok | ok | ok | ok | oui |
| fzzuord | Auto ↔ Mitarbeiter | ok | ok | ok | ok | ok | ok | oui |
| fzprotokoll | Übergabe-Protokolle | ok | ok | ok | ok | ok | ok | oui |
| fzpostfach | Fahrzeugpostfach | ok | ok | ok | ok | ok | ok | oui |
| fzfuehrerschein | Führerscheine | ok | ok | ok | ok | ok | ok | oui |
| fzadac | ADAC | ok | ok | ok | ok | ok | ok | oui |
| fzwartung | TÜV & Wartung | ok | ok | ok | ok | ok | ok | oui |
| fzereignis | Ereignisse | ok | ok | ok | ok | ok | ok | oui |
| fzfahrten | Fahrten je Fahrzeug | ok | ok | ok | ok | ok | ok | oui |
| fzversicherung | Versicherung | ok | ok | ok | ok | ok | ok | oui |
| fzkosten | Kfz-Kosten | ok | ok | ok | ok | ok | ok | oui |
| abweichungen | Qualitätsmanagement | ok | ok | ok | ok | ok | ok | oui |
| dokumentation | Protokoll & Archiv | ok | ok | ok | ok | ok | ok | oui |
| konto | Mein Konto | ok | ok | ok | ok | ok | ok | oui |

### fuhrpark (25 vues)

| vue | libellé | 1440 clair | 390 clair | 1440 sombre | 390 sombre | panne | 2560 | premium ? |
|---|---|---|---|---|---|---|---|---|
| lage | Assistenz | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| assistent | Josan-Assistent | ok | ok | ok | ok | ok | ok | oui |
| monat | Controlling | ok | ok | ok | ok | ok | ok | oui |
| plan | Disposition 3 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| quartal | Wochen-Übersicht | ok | ok | ok | ok | ok | ok | oui |
| bilanz | Wochenbilanz | ok* | ok* | ok* | ok* | ok | ok | oui |
| postfach | Baustellen-Postfach3 | ok* | ok* | ok* | ok* | vide sous bandeau | ok | oui |
| datencenter | Datencenter | ok | ok | ok | ok | ok | ok | oui |
| showroom | Kommunikation | ok | ok | ok | ok | ok | ok | oui |
| todos | Meine Aufgaben | ok | ok | ok | ok | ok | ok | oui |
| fahrgemeinschaft | Fahrgemeinschaften | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| fzliste | Fuhrpark | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| fzzuord | Auto ↔ Mitarbeiter | ok | ok | ok | ok | ok | ok | oui |
| fzprotokoll | Übergabe-Protokolle | ok | ok | ok | ok | ok | ok | oui |
| fzpostfach | Fahrzeugpostfach | ok | ok | ok | ok | ok | ok | oui |
| fzfuehrerschein | Führerscheine | ok | ok | ok | ok | ok | ok | oui |
| fzadac | ADAC | ok | ok | ok | ok | ok | ok | oui |
| fzwartung | TÜV & Wartung | ok | ok | ok | ok | ok | ok | oui |
| fzereignis | Ereignisse | ok | ok | ok | ok | ok | ok | oui |
| fzfahrten | Fahrten je Fahrzeug | ok | ok | ok | ok | ok | ok | oui |
| fzversicherung | Versicherung | ok | ok | ok | ok | ok | ok | oui |
| fzkosten | Kfz-Kosten | ok | ok | ok | ok | ok | ok | oui |
| abweichungen | Qualitätsmanagement | ok | ok | ok | ok | ok | ok | oui |
| dokumentation | Protokoll & Archiv | ok | ok | ok | ok | ok | ok | oui |
| konto | Mein Konto | ok | ok | ok | ok | ok | ok | oui |

### verwaltung (26 vues)

| vue | libellé | 1440 clair | 390 clair | 1440 sombre | 390 sombre | panne | 2560 | premium ? |
|---|---|---|---|---|---|---|---|---|
| lage | Assistenz | ok | ok | ok | ok | ok | ok | oui |
| assistent | Josan-Assistent | ok | ok | ok | ok | ok | ok | oui |
| monat | Controlling | ok | ok | ok | ok | ok | ok | oui |
| plan | Disposition 3 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| quartal | Wochen-Übersicht | ok | ok | ok | ok | ok | ok | oui |
| bilanz | Wochenbilanz | ok | ok | ok | ok | ok | ok | oui |
| postfach | Baustellen-Postfach3 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| datencenter | Datencenter | ok | ok | ok | ok | ok | ok | oui |
| showroom | Kommunikation 3 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| antr | Anträge2 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| abwesenheiten | Abwesenheiten1 | ok* | ok* | ok* | ok* | ok | ok | non — filtre de mois natif (paie intouchable) |
| todos | Meine Aufgaben | ok | ok | ok | ok | ok | ok | oui |
| unterkunft | Unterkunft | ok | ok | ok | ok | ok | ok | oui |
| fzversicherung | Fuhrpark | ok | ok | ok | ok | ok | ok | oui |
| fzkosten | Kfz-Kosten | ok | ok | ok | ok | ok | ok | oui |
| dokumente | Personal 21 | ok* | ok* | ok* | ok* | ok | ok | oui |
| schulungen | Schulungen | ok | ok | ok | ok | ok | ok | oui |
| urlaubverw | Urlaub | ok | ok | ok | ok | ok | ok | oui |
| bestaetigungen | Bestätigungen | ok | ok | ok | ok | ok | ok | oui |
| kosten | Kosten | ok | ok | ok | ok | ok | ok | oui |
| psakleidung | PSA & Kleidung | ok | ok | ok | ok | ok | ok | oui |
| medizinisch | Medizin. Unterlagen | ok | ok | ok | ok | ok | ok | oui |
| stamm | Verwaltung & System 4 | corrigé | corrigé | ok | ok | vide sous bandeau | ok | oui |
| abweichungen | Qualitätsmanagement | ok | ok | ok | ok | ok | ok | oui |
| dokumentation | Protokoll & Archiv | ok | ok | ok | ok | ok | ok | oui |
| konto | Mein Konto | ok | ok | ok | ok | ok | ok | oui |

### lohn (23 vues)

| vue | libellé | 1440 clair | 390 clair | 1440 sombre | 390 sombre | panne | 2560 | premium ? |
|---|---|---|---|---|---|---|---|---|
| lage | Assistenz | ok | ok | ok | ok | ok | ok | oui |
| assistent | Josan-Assistent | ok | ok | ok | ok | ok | ok | oui |
| monat | Controlling | ok | ok | ok | ok | ok | ok | oui |
| plan | Disposition 3 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| quartal | Wochen-Übersicht | ok | ok | ok | ok | ok | ok | oui |
| bilanz | Wochenbilanz | ok | ok | ok | ok | ok | ok | oui |
| postfach | Baustellen-Postfach3 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| datencenter | Datencenter | ok | ok | ok | ok | ok | ok | oui |
| fuel | Kraftstoff | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| showroom | Kommunikation 8 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| unbest | Bestätigungen4 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| durchfuehrung | Durchführung | ok | ok | ok | ok | ok | ok | oui |
| antr | Anträge3 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| abwesenheiten | Abwesenheiten1 | ok* | ok* | ok* | ok* | ok | ok | non — filtre de mois natif (paie intouchable) |
| todos | Meine Aufgaben | ok | ok | ok | ok | ok | ok | oui |
| urlaubverw | Personal | ok | ok | ok | ok | ok | ok | oui |
| lohnauto | Lohn & Gehalt 1 | ok | ok | ok | ok | ok | ok | oui |
| lohn | Lohnabrechnungen | corrigé | corrigé | ok | ok | vide sous bandeau | ok | oui |
| lohnmonat | Lohn-Monat1 | ok | ok | ok | ok | ok | ok | oui |
| loehne | Stundenlöhne | ok | ok | ok | ok | ok | ok | oui |
| abweichungen | Qualitätsmanagement | ok | ok | ok | ok | ok | ok | oui |
| dokumentation | Protokoll & Archiv | ok | ok | ok | ok | ok | ok | oui |
| konto | Mein Konto | ok | ok | ok | ok | ok | ok | oui |

### material (15 vues)

| vue | libellé | 1440 clair | 390 clair | 1440 sombre | 390 sombre | panne | 2560 | premium ? |
|---|---|---|---|---|---|---|---|---|
| lage | Assistenz | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| assistent | Josan-Assistent | ok | ok | ok | ok | ok | ok | oui |
| monat | Controlling | ok | ok | ok | ok | ok | ok | oui |
| plan | Disposition 3 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| quartal | Wochen-Übersicht | ok | ok | ok | ok | ok | ok | oui |
| bilanz | Wochenbilanz | ok | ok | ok | ok | ok | ok | oui |
| postfach | Baustellen-Postfach3 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| datencenter | Datencenter | ok | ok | ok | ok | ok | ok | oui |
| material | Material | ok | ok | ok | ok | ok | ok | oui |
| matverfolgung | Material-QR | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| showroom | Kommunikation | ok | ok | ok | ok | ok | ok | oui |
| todos | Meine Aufgaben | ok | ok | ok | ok | ok | ok | oui |
| abweichungen | Qualitätsmanagement | ok | ok | ok | ok | ok | ok | oui |
| dokumentation | Protokoll & Archiv | ok | ok | ok | ok | ok | ok | oui |
| konto | Mein Konto | ok | ok | ok | ok | ok | ok | oui |

### lnb (16 vues)

| vue | libellé | 1440 clair | 390 clair | 1440 sombre | 390 sombre | panne | 2560 | premium ? |
|---|---|---|---|---|---|---|---|---|
| lage | Assistenz | ok | ok | ok | ok | ok | ok | oui |
| assistent | Josan-Assistent | ok | ok | ok | ok | ok | ok | oui |
| monat | Controlling | ok | ok | ok | ok | ok | ok | oui |
| plan | Disposition 3 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| quartal | Wochen-Übersicht | ok | ok | ok | ok | ok | ok | oui |
| bilanz | Wochenbilanz | ok | ok | ok | ok | ok | ok | oui |
| postfach | Baustellen-Postfach3 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| datencenter | Datencenter | ok | ok | ok | ok | ok | ok | oui |
| ln | Leistungsnachweise 4 | ok | ok | ok | ok | ok | ok | oui |
| showroom | Kommunikation | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| todos | Meine Aufgaben | ok | ok | ok | ok | ok | ok | oui |
| speicher | Verwaltung & System | ok | ok | ok | ok | ok | ok | oui |
| projekte | Projekte | ok | ok | ok | ok | ok | ok | oui |
| abweichungen | Qualitätsmanagement | ok | ok | ok | ok | ok | ok | oui |
| dokumentation | Protokoll & Archiv | ok | ok | ok | ok | ok | ok | oui |
| konto | Mein Konto | ok | ok | ok | ok | ok | ok | oui |

### projektmanager (15 vues)

| vue | libellé | 1440 clair | 390 clair | 1440 sombre | 390 sombre | panne | 2560 | premium ? |
|---|---|---|---|---|---|---|---|---|
| lage | Assistenz | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| assistent | Josan-Assistent | ok | ok | ok | ok | ok | ok | oui |
| monat | Monat & Statistik | ok | ok | ok | ok | ok | ok | oui |
| rentab | Controlling | ok | ok | ok | ok | ok | ok | oui |
| plan | Disposition 3 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| quartal | Wochen-Übersicht | ok | ok | ok | ok | ok | ok | oui |
| bilanz | Wochenbilanz | ok | ok | ok | ok | ok | ok | oui |
| postfach | Baustellen-Postfach3 | ok | ok | ok | ok | vide sous bandeau | ok | oui |
| datencenter | Datencenter | ok | ok | ok | ok | ok | ok | oui |
| showroom | Kommunikation | ok | ok | ok | ok | ok | ok | oui |
| todos | Meine Aufgaben | ok | ok | ok | ok | ok | ok | oui |
| projekte | Projekte | ok | ok | ok | ok | ok | ok | oui |
| abweichungen | Qualitätsmanagement | ok | ok | ok | ok | ok | ok | oui |
| dokumentation | Protokoll & Archiv | ok | ok | ok | ok | ok | ok | oui |
| konto | Mein Konto | ok | ok | ok | ok | ok | ok | oui |

### unterkunft (16 vues)

| vue | libellé | 1440 clair | 390 clair | 1440 sombre | 390 sombre | panne | 2560 | premium ? |
|---|---|---|---|---|---|---|---|---|
| lage | Assistenz | ok | ok | ok | ok | — | ok | oui |
| assistent | Josan-Assistent | ok | ok | ok | ok | — | ok | oui |
| monat | Controlling | ok | ok | ok | ok | — | ok | oui |
| plan | Disposition 3 | ok | ok | ok | ok | — | ok | oui |
| quartal | Wochen-Übersicht | ok | ok | ok | ok | — | ok | oui |
| bilanz | Wochenbilanz | ok | ok | ok | ok | — | ok | oui |
| postfach | Baustellen-Postfach3 | ok | ok | ok | ok | — | ok | oui |
| datencenter | Datencenter | ok | ok | ok | ok | — | ok | oui |
| showroom | Kommunikation | ok | ok | ok | ok | — | ok | oui |
| abwesenheiten | Abwesenheiten | ok* | ok* | ok* | ok* | — | ok | non — filtre de mois natif (paie intouchable) |
| todos | Meine Aufgaben | ok | ok | ok | ok | — | ok | oui |
| unterkunft | Unterkunft | ok | ok | ok | ok | — | ok | oui |
| fahrgemeinschaft | Fahrgemeinschaften | ok | ok | ok | ok | — | ok | oui |
| abweichungen | Qualitätsmanagement | ok | ok | ok | ok | — | ok | oui |
| dokumentation | Protokoll & Archiv | ok | ok | ok | ok | — | ok | oui |
| konto | Mein Konto | ok | ok | ok | ok | — | ok | oui |

### fahrgemeinschaft (18 vues)

| vue | libellé | 1440 clair | 390 clair | 1440 sombre | 390 sombre | panne | 2560 | premium ? |
|---|---|---|---|---|---|---|---|---|
| lage | Assistenz | ok | ok | ok | ok | — | ok | oui |
| assistent | Josan-Assistent | ok | ok | ok | ok | — | ok | oui |
| monat | Controlling | ok | ok | ok | ok | — | ok | oui |
| plan | Disposition 3 | ok | ok | ok | ok | — | ok | oui |
| quartal | Wochen-Übersicht | ok | ok | ok | ok | — | ok | oui |
| bilanz | Wochenbilanz | ok | ok | ok | ok | — | ok | oui |
| postfach | Baustellen-Postfach3 | ok | ok | ok | ok | — | ok | oui |
| datencenter | Datencenter | ok | ok | ok | ok | — | ok | oui |
| showroom | Kommunikation | ok | ok | ok | ok | — | ok | oui |
| abwesenheiten | Abwesenheiten | ok* | ok* | ok* | ok* | — | ok | non — filtre de mois natif (paie intouchable) |
| todos | Meine Aufgaben | ok | ok | ok | ok | — | ok | oui |
| unterkunft | Unterkunft | ok | ok | ok | ok | — | ok | oui |
| fahrgemeinschaft | Fahrgemeinschaften | ok | ok | ok | ok | — | ok | oui |
| fzliste | Fuhrpark | ok | ok | ok | ok | — | ok | oui |
| fzzuord | Auto ↔ Mitarbeiter | ok | ok | ok | ok | — | ok | oui |
| abweichungen | Qualitätsmanagement | ok | ok | ok | ok | — | ok | oui |
| dokumentation | Protokoll & Archiv | ok | ok | ok | ok | — | ok | oui |
| konto | Mein Konto | ok | ok | ok | ok | — | ok | oui |

### qm (67 vues)

| vue | libellé | 1440 clair | 390 clair | 1440 sombre | 390 sombre | panne | 2560 | premium ? |
|---|---|---|---|---|---|---|---|---|
| lage | Assistenz | ok | ok | ok | ok | — | ok | oui |
| assistent | Josan-Assistent | ok | ok | ok | ok | — | ok | oui |
| entscheidungen | Entscheidungen | ok | ok | ok | ok | — | ok | oui |
| gfcockpit | Zahlen-Cockpit | ok | ok | ok | ok | — | ok | oui |
| berichte | Berichte | ok | ok | ok | ok | — | ok | oui |
| koord | Koordination | ok | ok | ok | ok | — | ok | oui |
| todosall | Alle Aufgaben | ok | ok | ok | ok | — | ok | oui |
| ziele | Ziele | ok | ok | ok | ok | — | ok | oui |
| ueberwachung | Überwachung | ok | ok | ok | ok | — | ok | oui |
| cockpit | Cockpit | ok | ok | ok | ok | — | ok | oui |
| monat | Monat & Statistik | ok | ok | ok | ok | — | ok | oui |
| finanzen | Kosten & Erlöse | ok | ok | ok | ok | — | ok | oui |
| rentab | Controlling | ok | ok | ok | ok | — | ok | oui |
| statzuord | Kosten-Zuordnung | ok | ok | ok | ok | — | ok | oui |
| statkosten | Kostenmodell | ok | ok | ok | ok | — | ok | oui |
| defizit | Wirtschaft | ok | ok | ok | ok | — | ok | oui |
| plan | Disposition 28 | ok | ok | ok | ok | — | ok | oui |
| quartal | Wochen-Übersicht | ok | ok | ok | ok | — | ok | oui |
| bilanz | Wochenbilanz | ok* | ok* | ok* | ok* | — | ok | oui |
| postfach | Baustellen-Postfach3 | ok* | ok* | ok* | ok* | — | ok | oui |
| datencenter | Datencenter | ok | ok | ok | ok | — | ok | oui |
| ln | Leistungsnachweise 4 | ok | ok | ok | ok | — | ok | oui |
| notation | Notation & Stellungnahme | ok | ok | ok | ok | — | ok | oui |
| material | Material | ok | ok | ok | ok | — | ok | oui |
| matverfolgung | Material-QR | ok | ok | ok | ok | — | ok | oui |
| fuel | Kraftstoff | ok | ok | ok | ok | — | ok | oui |
| showroom | Kommunikation 6 | ok | ok | ok | ok | — | ok | oui |
| wa | WhatsApp | ok | ok | ok | ok | — | ok | oui |
| unbest | Bestätigungen4 | ok | ok | ok | ok | — | ok | oui |
| durchfuehrung | Durchführung | ok | ok | ok | ok | — | ok | oui |
| antr | Anträge2 | ok | ok | ok | ok | — | ok | oui |
| abwesenheiten | Abwesenheiten | ok* | ok* | ok* | ok* | — | ok | non — filtre de mois natif (paie intouchable) |
| todos | Meine Aufgaben | ok | ok | ok | ok | — | ok | oui |
| unterkunft | Unterkunft | ok | ok | ok | ok | — | ok | oui |
| fahrgemeinschaft | Fahrgemeinschaften | ok | ok | ok | ok | — | ok | oui |
| fzliste | Fuhrpark | ok | ok | ok | ok | — | ok | oui |
| fzzuord | Auto ↔ Mitarbeiter | ok | ok | ok | ok | — | ok | oui |
| fzprotokoll | Übergabe-Protokolle | ok | ok | ok | ok | — | ok | oui |
| fzpostfach | Fahrzeugpostfach | ok | ok | ok | ok | — | ok | oui |
| fzfuehrerschein | Führerscheine | ok | ok | ok | ok | — | ok | oui |
| fzadac | ADAC | ok | ok | ok | ok | — | ok | oui |
| fzwartung | TÜV & Wartung | ok | ok | ok | ok | — | ok | oui |
| fzereignis | Ereignisse | ok | ok | ok | ok | — | ok | oui |
| fzfahrten | Fahrten je Fahrzeug | ok | ok | ok | ok | — | ok | oui |
| fzversicherung | Versicherung | ok | ok | ok | ok | — | ok | oui |
| fzkosten | Kfz-Kosten | ok | ok | ok | ok | — | ok | oui |
| dokumente | Personal | ok | ok | ok | ok | — | ok | oui |
| schulungen | Schulungen | ok | ok | ok | ok | — | ok | oui |
| urlaubverw | Urlaub | ok | ok | ok | ok | — | ok | oui |
| bestaetigungen | Bestätigungen | ok | ok | ok | ok | — | ok | oui |
| kosten | Kosten | ok | ok | ok | ok | — | ok | oui |
| psakleidung | PSA & Kleidung | ok | ok | ok | ok | — | ok | oui |
| medizinisch | Medizin. Unterlagen | ok | ok | ok | ok | — | ok | oui |
| lohnauto | Lohn & Gehalt 1 | ok | ok | ok | ok | — | ok | oui |
| lohn | Lohnabrechnungen | corrigé | corrigé | ok | ok | — | ok | oui |
| lohnmonat | Lohn-Monat1 | ok | ok | ok | ok | — | ok | oui |
| loehne | Stundenlöhne | ok | ok | ok | ok | — | ok | oui |
| speicher | Speicher | ok | ok | ok | ok | — | ok | oui |
| stamm | Verwaltung & System 4 | ok | ok | ok | ok | — | ok | oui |
| projekte | Projekte | ok | ok | ok | ok | — | ok | oui |
| qmcockpit | Qualitätsmanagement | ok | ok | ok | ok | — | ok | oui |
| abweichungen | Abweichungen & Maßnahmen | ok | ok | ok | ok | — | ok | oui |
| auditmappe | Audit-Mappe | ok | ok | ok | ok | — | ok | oui |
| dokumentation | Protokoll & Archiv | ok | ok | ok | ok | — | ok | oui |
| verlauf | Verlauf | ok | ok | ok | ok | — | ok | oui |
| diagnose | System-Health | corrigé | corrigé | ok* | ok* | — | ok | oui |
| konto | Mein Konto | corrigé | corrigé | ok | ok | — | ok | oui |

### mitarbeiter (10 vues)

| vue | libellé | 1440 clair | 390 clair | 1440 sombre | 390 sombre | panne | 2560 | premium ? |
|---|---|---|---|---|---|---|---|---|
| ma-tab-heute | Heute | — | — | ok | ok | — | ok | oui |
| ma-tab-plan | Plan | — | — | ok | ok | — | ok | oui |
| ma-tab-stunden | Stunden | — | — | ok | ok | — | ok | oui |
| ma-tab-chat | Team
1 | — | — | ok | ok | — | ok | oui |
| ma-tab-chat-badge | 1 | — | — | ok* | ok | — | ok | oui |
| ma-tab-tank | Tank | — | — | ok | ok | — | ok | oui |
| ma-tab-material | Material | — | — | ok | ok | — | ok | oui |
| ma-tab-profil | ES
Enno Sandmark
Profil | — | — | ok | — | — | ok | oui |
| menu:ma-avatar | menu:ma-avatar | — | — | ok | ok | — | ok | oui |
| menu:ma-kopf-lage | menu:ma-kopf-lage | — | — | ok | ok | — | ok | oui |

## 3. Défauts trouvés et corrigés

| # | défaut (ce que voyait l'utilisateur) | correctif | fichier:ligne | sha |
|---|---|---|---|---|
| 1 | Gespräch-Termin (×2), Sonstige Anträge, Arbeitsunfall, Fuhrpark (Übergabe ×2, Protokoll, Schaden) : `datetime-local` natif | nouveau `DatumZeitFeld` (DatumFeld + ZeitFeld de la maison) | src/components/DatumZeitFeld.jsx ; GespraechTerminDialog.jsx:48, GespraechTermin2Dialog.jsx:66, SonstigeAntraegeBereich.jsx:427, ArbeitsunfallMelden.jsx:98, josanSheet.jsx:154/157, FahrzeugProtokollSheet.jsx:191, SchadenMelden.jsx:71 | c1b6fc038b |
| 2 | Zeiterfassung (Dispo), Bußgeld, Gespräch-Ende : `time` natif | `ZeitFeld` | Zeiterfassung.jsx:1131, BussgeldTeil.jsx:57, GespraechTerminDialog.jsx:51, GespraechTermin2Dialog.jsx:69 | c1b6fc038b |
| 3 | LN-Versand, Assistent Heute, Betra ×3 : `time` natif | `ZeitFeld` | LnVersandSchirm.jsx:283, HeuteReiter.jsx:134, BetraAbschnitt.jsx:86/112/114 | 9dda51fd27 |
| 4 | Unterkunft Häuser + Buchhaltung, Verlauf, LohnView : `month` natif | `MonatFeld` | UnterkunftHaeuser.jsx:825, UnterkunftBuchhaltung.jsx:53, VerlaufView.jsx:475, App.jsx:738 + 13912 (couche N2ECRANS, 22520 lignes gardées, docs/tagesbericht/N2ECRANS-APP-PATCH.md) | 9dda51fd27 |
| 5 | Material-Verfolgung (×8), Rechnung-Abgleich (×7) : `<select>` | `JosanWahl` (groupes = en-têtes désactivés, modèle lot 524) | MaterialVerfolgung.jsx:255…1615, RechnungAbgleich.jsx:210…520 | 9dda51fd27 |
| 6 | En panne, bandeau « Quelle fehlt » listait des clés brutes (`mitarbeiter_notizen:…`) | `lib/quellenText.js` : noms allemands, 4 au plus, le reste compté « weitere Daten (n) » | src/lib/quellenText.js ; OfflineLeiste.jsx:20/234 | 8722e73ed8 |
| 7 | Diagnose › Supabase-Speicher : « relation … does not exist » / « upstream timeout » à l'écran | `fehlerKlartext` | DiagnoseView.jsx:369/375 | 8722e73ed8 |
| 8 | Alle Aufgaben : « 0 offen · 0 überfällig » quand la lecture était tombée | `useKoordination.gelesen` faux si `leseFehler` ; « — » + avis « Aufgaben nicht gelesen … nicht gemessen » | koordination/hooks.js:74-75 ; TeamleiterBereich.jsx:988/1014/1029/1037/1039 | 3118659ac7 |
| 9 | Rentabilität : motif d'échec en anglais brut | `fehlerKlartext` | StatistikBereich.jsx:1467 | 5a172124d5 |
| 10 | 2560 : cartes Kompass étirées sur 2200 px (bouton « Öffnen » à 2000 px du texte) — Zahlen-Cockpit, Koordination, Entscheidungen | ≥1920 px : liste en colonnes (`auto-fill, minmax(720px)`) | src/styles.js:13029 (hors bloc WORTLAUT 489) | 42f60d6e44 |
| 11 | 2560 : MA › Material (page à une colonne) flottait au milieu, décalée du titre de 700 px | ≥1920 px : la colonne s'aligne sur le titre (`margin-inline:0`) | src/modules/ma-design/ma-responsiv.css:44 | 42f60d6e44 |

Nombres de lignes gardés pour chaque fichier touché (bancs de citation : hint-rot-latent-chromium, kaskade-leiste-kompakt, etc.) — imports joints aux lignes existantes.

Bancs mis à jour, chacun justifié dans son commit (ils citaient le champ natif retiré) : l5/gespraech-termin-ma-client et -2-client, maDesign2/mq2-sakra-zeitfeld, wortlaut-459 (EXCEPTIONS {} / PLAFOND 0), verlauf s69, agenten-format-lohn-hochladen, _patchStand + app-kopplung + erfassungs-stand + tb-ersatz-bericht-tag (couche N2ECRANS déclarée).

## 4. Bancs N2 (src/__tests__/n2-ecrans-1213/)

- `keine-nativen-felder.test.js` : plus aucun `<select>` / `type="date|datetime-local|time|month"` hors des champs de la maison ; 5 exceptions nommées (4 sous paie intouchable + le select de Wochenplan dans App.jsx), plafond 5, mutants.
- `datum-zeit-feld.test.jsx` : contrat de DatumZeitFeld (valeur vide tant que date ET heure manquent, bornes min/max).
- `quelle-fehlt-lesbar.test.js` : aucune clé brute au bandeau.
- `schirme-browser.test.js` + `buehne.mjs` : la scène navigateur (profil × vue, 1440 clair / 390 sombre / panne par défaut, `N2_VOLL=1` pour tout).
- (renommés depuis `n2-…` : la série `n<NNN>` du banc n340 interdit une nouvelle collision du numéro 2.)

## 5. Limites du double de banc (pas des défauts de l'app)

- `papierkorb?select=…vorlage:daten->>vorlage` → 400 : PgRest du banc ne sait pas la flèche JSON dans un select.
- `rpc/app_speicher_statistik` → 400 : `storage.objects` n'existe pas dans PGlite. L'écran Diagnose le dit maintenant en allemand.
- Géocodage (nominatim, photon) : coupé par le banc (pas de réseau sortant), `ERR_FAILED` en console sur Bilanz / Postfach.
- « bouton absent ma-tab-chat-badge » : la pastille du chat porte un ancre `ma-tab-…`, ce n'est pas un onglet.

## 6. Lecture échouée (panne)

Passe 12 profils, toutes les lectures REST en 500 après la connexion :
- partout le bandeau global « Quelle fehlt … die Daten konnten nicht gelesen werden » s'affiche (désormais lisible) ;
- corrigés : Alle Aufgaben (« 0 offen »), Rentabilität et Diagnose (texte brut) ;
- avec `ui:fehlerzustand` = an (clé maison, non interdite, **non allumée** par moi), les vides détectés passent de 97 (12 profils) à 79 (16 profils) : plusieurs deviennent un état d'erreur honnête (Kraftstoff, Notation, Unterkunft Lage…) → recommandation : l'allumer.
- restent des faux zéros locaux sous le bandeau : Material-QR « 0 Artikel / 0 offen » (audit app-B, lot N4) et Kraftstoff Leitstand « Alles erledigt » (audit HAUT, lot local).

## 7. Bancs et compteurs

Ensemble : **2963 fichiers de bancs** = tous les bancs qui citent un fichier touché par N2 + tous les bancs design (`src/**/design*.test.*`), en 10 tranches de 300, `--maxWorkers=2`, bancs navigateur exclus (`BANK_AUSSCHLUSS`).

| passe | verts | rouges | sautés |
|---|---|---|---|
| UTC (pendant les balayages Chromium) | 30 081 | 8 | 189 |
| Europe/Berlin (après correctifs) | 30 247 | 3 | 24 |

Les 3 rouges Berlin, tous déjà rouges sur la base 43fec33572, aucun dans un fichier N2 :
- `design.schrift-einheitlich` (75 tailles hors échelle : LnStandKarte, SollLvMatrix, LnVersandVorschauVoll, zwillingRegler) ;
- `s6-kette-erfahrung` et `audit2-f2-kein-nacktes-lazy` (fichiers Zwilling, §8).
Plus 2 fichiers parcours-015 qui refusent de démarrer hors `lanceur-sur.sh` (garde d'environnement, 0 test lancé).

Les 8 rouges UTC, un par un :
- `agenten-format-lohn-hochladen` : suivait encore le champ natif → banc mis à jour (453d0d1097), vert UTC et Berlin ;
- `n340` série `n<NNN>` : mes fichiers `n2-…` → renommés (e5979109ea), vert ;
- `w2-datenschicht` : carte echtzeit périmée depuis M3, rouge sur la base → régénérée, +1 ligne (2973ad443c), 103/103 UTC et Berlin ;
- `banc-spielen` : exige TZ=Berlin (vert dans la passe Berlin) ;
- `datei-kopf-pglite` (mesure de temps), `t36/importe-aufgeloest` : rouges sous charge seulement, verts seuls en UTC et Berlin ;
- `design.schrift-einheitlich`, `s6-kette-erfahrung`, `audit2-f2-kein-nacktes-lazy` : rouges de la base (ci-dessus).

Contrôles ciblés après les derniers correctifs (UTC puis Berlin, tous verts) :
- bancs N2 + n340 : 26/26 et 26/26 ;
- bancs qui lisent ma-responsiv.css / ma-stil / mx-page : 106/106 et 106/106 ;
- styles.js / Kompass / design (439 fichiers, UTC) : 6390 verts, 3 rouges = `schrift-einheitlich` (base) + 2 rouges sous charge, verts seuls (`ma-blatt-sakra-chromium`, `tutorial-moteur-monde-chapitres` : 38/38 UTC et Berlin avec `datei-kopf-pglite`) ;
- bancs echtzeitKarte + w2 : 103/103 et 103/103.

Banc navigateur `schirme-browser.test.js` : lancé à part (scène Chromium, il reconstruit son build) ; ses passes sont les balayages du §2 (`befund {}` hors limites du double nommées au §5).

## 8. Ce qui reste rouge et pourquoi

1. **AbwesenheitenView** : filtre de mois `type="month"` natif — fichier intouchable (règle paie). Signalé, tenu nommé par le banc.
2. **src/modules/lohn/** : AzkAuszahlungFelder (date), LohnBereich (date), LohnEinstellungen (month) — intouchables, signalés.
3. **Wochenplan › Funktion** (App.jsx, select natif) : le remplacer exige d'ajouter des lignes à App.jsx (interdit). À faire par une couche qui retire autant qu'elle ajoute.
4. **Faux zéros** Material-QR et Kraftstoff Leitstand en panne : lots N4 / local (audits).
5. **`design.schrift-einheitlich`** : rouge sur la base `origin/z1/zwilling-fusion-1213` avant mes commits (75 tailles hors échelle dans LnStandKarte, SollLvMatrix, LnVersandVorschauVoll, fichiers zwillingRegler) — pas touché (fichiers d'autres lots).
6. **parcours-015** (tl-abwesenheiten-schirm, tl-antraege-schirm) : refusent de tourner hors de `lanceur-sur.sh` (garde d'environnement), pas un défaut.
7. `lot-f-lesen-1111/datei-kopf-pglite` « GEWINN » : mesure de temps, rouge sous charge (balayages Chromium en parallèle), vert seul et vert dans la passe Berlin — voir §7.
8. **Rouges de la base, fichiers Zwilling (pas touchés par N2)** : `s6-kette-erfahrung` (lib/assistent/wissen/gruppe-zwilling.js importe l'Erfahrungsgedächtnis hors des trois écrans permis) et `audit2-f2-kein-nacktes-lazy` (`lazy(` nu dans zwillingRegler/raccord7/ZwillingAccueil.jsx, commit f506bfe005 du raccordement 7). À corriger par le lot Zwilling (`faul()` de FaulerBildschirm.jsx ; liste des importeurs).
