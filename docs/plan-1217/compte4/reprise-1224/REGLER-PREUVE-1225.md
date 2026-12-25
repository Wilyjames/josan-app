# Le Régleur : la preuve, réglage par réglage (Z3, 25.12.2026, 16:53)

Ordre du Chef : « tous les moteurs doivent être précis, optimisés, corrigés, calibrés. Le régleur également. »

**4 423 réglages mesurés. 4 418 agissent. 5 sont fermés et disent pourquoi.** Méthode : lire le résultat chez celui qui se sert du réglage, changer la valeur, relire, remettre, relire. Tout se passe au banc (monde inventé, toutes les migrations). La liste entière : REGLER-PREUVE-1225.tsv, une ligne par réglage.

Deux forces de preuve, dites honnêtement. La plupart : le résultat du calcul change (une date, une liste, un niveau). Là où « avant » commence par « true » : la fonction du serveur lit bien ce réglage dans son texte et la valeur qu'elle reçoit change ; son passage entier n'est pas rejoué pour chacune. De bout en bout, avec la cloche qui sort ou non, sont prouvés : tâche sans réponse, TÜV, permis, étape d'un Ablauf (src/__tests__/regler-beweis-1225).

## Ce qui n'agissait pas, et qui est réparé

| Défaut | Preuve | Réparé par | État |
|---|---|---|---|
| Six fonctions du serveur ne lisaient aucun délai réglé : relances du Netz, tâche sans réponse, confirmations, étape d'un Ablauf, TÜV, permis | lu en production par COORD, puis au banc | migration 20261224022200 | en production (COORD, 16:05) |
| Une étape à 0 jour aurait reçu 1 jour | banc, avant et après | 20261224022200 | en production |
| La paie : le Regler ne proposait que le niveau 1, alors que le serveur accepte plus | 1 539 tâches comparées | 20261224022300 | prêt, à poser |
| La paie : l'app refusait un objectif et un délai que le serveur accepte | 8 réglages | app, a861753079d | prêt |
| Niveau affiché et niveau jugé différents (messages, décisions, tâches « zentral ») | banc, clés de production | 20261224022300 ; aucun automate ne monte | prêt, à poser |
| Conseil « retour au standard » contre une valeur mesurée | essais | app, e612dadb687 | train 53 |
| Autre appareil : jusqu'à cinq minutes pour deux familles de valeurs | deux appareils, app montée | 022200 et app | voir « Temps » |

## Ceux qui restent fermés

| Réglage | Pourquoi |
|---|---|
| Ziel: Tankbelege geprüft | Diese Bedingung blockiert keine Stunden. Ein Ziel würde hier nichts ändern. |
| Ziel: Zugänge in Ordnung | Diese Bedingung blockiert keine Stunden. Ein Ziel würde hier nichts ändern. |
| Vertretung für Lohnbuchhaltung | Wer den Lohn sieht, ist ein Recht. Das ändert der Administrator bei den Konten. |
| Wer ist Lohnbuchhaltung? | Wer den Lohn sieht, ist ein Recht. Das ändert der Administrator bei den Konten. |
| Keine fehlende AU nach 3 Tagen | Gesundheitsdaten werden vom Zwilling nicht gelesen. |

En production s'ajoutent les 72 Abläufe de la paie : le serveur les refuse tant que `vernetzung:wirkung_lohn_1217` est éteinte. Au banc, clé allumée, ils agissent tous. L'écran le dit.

## Par sorte

| Sorte | Nombre | Agissent | Fermés |
|---|---:|---:|---:|
| Objectif des heures | 15 | 13 | 2 |
| Remplaçant | 15 | 14 | 1 |
| Responsables | 15 | 14 | 1 |
| Délai | 290 | 290 | 0 |
| Niveau par domaine | 11 | 11 | 0 |
| Limites du Netz | 3 | 3 | 0 |
| Bornes du niveau 5 | 3 | 3 | 0 |
| Délai de l'entreprise | 7 | 7 | 0 |
| Objectif d'un profil | 46 | 45 | 1 |
| Niveau d'un Ablauf | 700 | 700 | 0 |
| Qui reçoit la tâche | 1 539 | 1 539 | 0 |
| Niveau d'une tâche | 1 539 | 1 539 | 0 |
| Unterkunft: Entscheidung | 25 | 25 | 0 |
| Unterkunft: Regeln | 3 | 3 | 0 |
| Fahrgemeinschaft: Regeln | 8 | 8 | 0 |
| Kraftstoff: Regeln | 2 | 2 | 0 |
| Statistik: Wirtschaft | 5 | 5 | 0 |
| Statistik: Kostenmodell | 9 | 9 | 0 |
| Bewertung: Regeln | 19 | 19 | 0 |
| Projekte: Nachtrag und Budget | 6 | 6 | 0 |
| Standardwerte | 5 | 5 | 0 |
| Projektierung: Hausregeln | 64 | 64 | 0 |
| Dokumentation: Auffälligkeiten | 10 | 10 | 0 |
| Stammdaten | 6 | 6 | 0 |
| Verwaltung: Dokument-Typen | 2 | 2 | 0 |
| Finanzen | 1 | 1 | 0 |
| Planung nach Vertrag | 3 | 3 | 0 |
| Netz: Signale | 10 | 10 | 0 |
| Netz: Fristen | 1 | 1 | 0 |
| Zwilling: Schutz | 3 | 3 | 0 |
| Lebenslauf | 1 | 1 | 0 |
| Autopilot | 1 | 1 | 0 |
| Tagesbericht | 1 | 1 | 0 |
| Leistungsnachweis | 2 | 2 | 0 |
| Zwilling: Ziele der Abläufe | 53 | 53 | 0 |

## Temps

Du clic « Übernehmen » jusqu'à la nouvelle valeur. App montée, deux appareils ouverts, sans recharger. Le but : moins de 2 s.

| Réglage | Ici | Autre appareil (téléphone) | Autre appareil (ordinateur) | Retour, autre appareil |
|---|---:|---:|---:|---:|
| Wann eine offene Schicht dringend wird | 0,48 s | 1,43 s | 1,38 s | 1,57 s |
| Zeit für die Bestätigung nach dem Versand | 0,12 s | 1,03 s | 1,13 s | 1,76 s |
| Preis einer Nacht je Person | 0,08 s | 0,64 s | 0,62 s | 1,21 s |
| Zeit, einen Tankbeleg zu prüfen | 0,41 s | 1,96 s | 2,03 s | 1,98 s |

Quatre sortes mesurées, celles qui passent par quatre portes différentes. Les autres prennent les mêmes portes, elles ne sont pas chronométrées une à une.

## Valeurs : unité, bornes, standard

Contrôle sur les 1 105 réglages du catalogue : chacun a un nom et une phrase, chaque nombre a son unité, la valeur et le standard sont dans les bornes. 0 faute. À côté de chaque délai l'écran dit « Gemessen an N Fällen » ou « Standard, noch nicht gemessen », et qui l'a changé en dernier.

## Calibré sur la vraie donnée : proposé contre réglé

La lecture de production est demandée à COORD (z3-outils/zeiten-zaehlen-1225.sql). Le tableau se remplit dès qu'elle est là. Rien n'est inventé en attendant.

## Délais, un par un

| Réglage | Agit | Avant → après, chez celui qui s'en sert | Standard | Calibré | Réparé |
|---|---|---|---|---|---|
| Wann eine offene Schicht dringend wird | oui | 25 → 28 | 72 heures | mesure demandée à COORD |  |
| Zeit für eine Entscheidung | oui | 2 → 3 | 2 jours ouvrés | mesure demandée à COORD |  |
| Zeit für eine blockierte Aufgabe | oui | 2 → 3 | 2 jours | mesure demandée à COORD |  |
| Wann die Schichten bestätigt sein sollen | oui | {"plan_bestaetigt":2,"ln_3t":4} → {"plan_bestaetigt":3,"ln_3t":4} | 2 jours | mesure demandée à COORD |  |
| Zeit, eine Abwesenheit einzuordnen | oui | 1 → 2 | 1 jours | mesure demandée à COORD |  |
| Zeit für einen Vorschuss | oui | 2 → 3 | 2 jours ouvrés | mesure demandée à COORD |  |
| Wann der Leistungsnachweis raus sein soll | oui | {"plan_bestaetigt":2,"ln_3t":4} → {"plan_bestaetigt":2,"ln_3t":5} | 3 jours ouvrés | mesure demandée à COORD |  |
| Zeit, einen Rücklauf zu prüfen | oui | 2 → 3 | 2 jours ouvrés | mesure demandée à COORD |  |
| Zeit, einen Tankbeleg zu prüfen | oui | 16 → 17 | 48 heures | mesure demandée à COORD |  |
| Zeit, einen Mangel zu bewerten | oui | 7 → 8 | 5 jours ouvrés | mesure demandée à COORD |  |
| Erste Erinnerung an einen Schritt | oui | [9,true] → [2,true] | 1 jours ouvrés | mesure demandée à COORD | 022200 : le serveur ne la lisait pas |
| Schritt an die Vertretung geben | oui | [9,true] → [3,true] | 2 jours ouvrés | mesure demandée à COORD | 022200 : le serveur ne la lisait pas |
| Schritt an die Leitung geben | oui | [9,true] → [4,true] | 3 jours ouvrés | mesure demandée à COORD | 022200 : le serveur ne la lisait pas |
| Schritt an die Geschäftsführung geben | oui | [9,true] → [6,true] | 5 jours ouvrés | mesure demandée à COORD | 022200 : le serveur ne la lisait pas |
| Aufgabe ohne Antwort weitergeben | oui | [true,9] → [true,30] | 24 heures | mesure demandée à COORD | 022200 : le serveur ne la lisait pas |
| Erste Erinnerung an die Mitarbeiter | oui | [true,9] → [true,2] | 1 jours | mesure demandée à COORD | 022200 : le serveur ne la lisait pas |
| Zweite Erinnerung an die Mitarbeiter | oui | [true,9] → [true,4] | 3 jours | mesure demandée à COORD | 022200 : le serveur ne la lisait pas |
| Einsatzplan: erste Erinnerung | oui | [true,9] → [true,2] | 1 jours | mesure demandée à COORD | 022200 : le serveur ne la lisait pas |
| Einsatzplan: zweite Erinnerung | oui | [true,9] → [true,4] | 3 jours | mesure demandée à COORD | 022200 : le serveur ne la lisait pas |
| TÜV: erste Warnung | oui | [[60,30,7],30] → [[61,30,7],30] | 60 jours | mesure demandée à COORD | 022200 : le serveur ne la lisait pas |
| TÜV: zweite Warnung | oui | [[60,30,7],30] → [[60,31,7],31] | 30 jours | mesure demandée à COORD | 022200 : le serveur ne la lisait pas |
| TÜV: letzte Warnung | oui | [[60,30,7],30] → [[60,30,8],30] | 7 jours | mesure demandée à COORD | 022200 : le serveur ne la lisait pas |
| Führerschein: erste Warnung | oui | [[60,30,7],30] → [[61,30,7],30] | 60 jours | mesure demandée à COORD | 022200 : le serveur ne la lisait pas |
| Führerschein: zweite Warnung | oui | [[60,30,7],30] → [[60,31,7],31] | 30 jours | mesure demandée à COORD | 022200 : le serveur ne la lisait pas |
| Führerschein: letzte Warnung | oui | [[60,30,7],30] → [[60,30,8],30] | 7 jours | mesure demandée à COORD | 022200 : le serveur ne la lisait pas |
| Nachweis: Warnung vor Ablauf | oui | {"tage":30,"von":"2026-12-23","bis → {"tage":31,"von":"2026-12-23","bis | 30 jours | mesure demandée à COORD |  |
| Beim Nachtrag nachfassen | oui | 14 → 15 | 14 jours | mesure demandée à COORD |  |
| Ab wann eine Zahl alt ist | oui | 25 → 31 | 24 heures | mesure demandée à COORD |  |
| Nachrichten ohne Antwort | oui | 7 → 8 | 7 jours | mesure demandée à COORD |  |
| Leistungsnachweis: fällig nach der Schicht | oui | 10 → 11 | 7 jours | mesure demandée à COORD |  |
| Störung: Absage | oui | innerhalb von 2 Stunden → innerhalb von 8 Stunden | 2 heures | mesure demandée à COORD |  |
| Störung: hindert eine Schicht | oui | am Vortag bis 16:00 Uhr → 2 Tage vorher bis 16:00 Uhr | 1 jours | mesure demandée à COORD |  |
| Störung: eine Person wartet | oui | innerhalb von 1 Arbeitstag → innerhalb von 2 Arbeitstagen | 1 jours ouvrés | mesure demandée à COORD |  |
| Störung: Tagesbericht | oui | am nächsten Tag bis 10:00 Uhr → nach 2 Tagen bis 10:00 Uhr | 1 jours | mesure demandée à COORD |  |
| Störung: Leistungsnachweis | oui | 3 Arbeitstage nach dem Einsatz → 4 Arbeitstage nach dem Einsatz | 3 jours ouvrés | mesure demandée à COORD |  |
| Störung: Angabe fehlt | oui | innerhalb von 7 Tagen → innerhalb von 8 Tagen | 7 jours | mesure demandée à COORD |  |
| Störung: Geld | oui | innerhalb von 5 Arbeitstagen → innerhalb von 6 Arbeitstagen | 5 jours ouvrés | mesure demandée à COORD |  |
| Wie weit voraus geprüft wird | oui | 28 → 29 | 28 jours | mesure demandée à COORD |  |
| Zeit zum Widersprechen | oui | "24.0000000000000000" → "30.0000000000000000" | 24 Stunden | mesure demandée à COORD |  |
| Höchstens so viele Handgriffe auf einmal | oui | [true,25] → [true,31] | 25 Handgriffe | mesure demandée à COORD |  |
| Höchstens so viele Meldungen auf einmal | oui | [true,10] → [true,16] | 10 Meldungen | mesure demandée à COORD |  |
| Nachweis: Warnung vor Ablauf: darf der Zwilling das selbst anpassen? | oui | null → {"id":"32071d350b","vorher":null," | nein, nur du | mesuré par le niveau 5 lui-même |  |
| Beim Nachtrag nachfassen: darf der Zwilling das selbst anpassen? | oui | null → {"id":"816767e15f","vorher":null," | nein, nur du | mesuré par le niveau 5 lui-même |  |
| Aufgabe ohne Antwort weitergeben: darf der Zwilling das selbst anpassen? | oui | null → {"id":"d7cfba763f","vorher":24,"na | nein, nur du | mesuré par le niveau 5 lui-même |  |
| Zeit für die Bestätigung nach dem Versand | oui | [24,"24"] → [25,"25"] | 24 (1 à 168) | mesure demandée à COORD | 022200 : cinq minutes avant, tout de suite maintenant |
| Vor der Abfahrt: Erinnerung | oui | {"einfachAb":96,"prioritaerAb":48, → {"einfachAb":97,"prioritaerAb":48, | 96 (1 à 336) | mesure demandée à COORD | 022200 : cinq minutes avant, tout de suite maintenant |
| Vor der Abfahrt: dringende Erinnerung | oui | {"einfachAb":96,"prioritaerAb":48, → {"einfachAb":96,"prioritaerAb":49, | 48 (1 à 336) | mesure demandée à COORD | 022200 : cinq minutes avant, tout de suite maintenant |
| Vor der Abfahrt: Einsatzleitung alarmieren | oui | {"einfachAb":96,"prioritaerAb":48, → {"einfachAb":96,"prioritaerAb":48, | 24 (1 à 336) | mesure demandée à COORD | 022200 : cinq minutes avant, tout de suite maintenant |
| Vor der Abfahrt: Ersatz vorschlagen | oui | {"einfachAb":96,"prioritaerAb":48, → {"einfachAb":96,"prioritaerAb":48, | 8 (1 à 336) | mesure demandée à COORD | 022200 : cinq minutes avant, tout de suite maintenant |
| Von der Erinnerung zur Weitergabe | oui | 12 → 13 | 12 (1 à 168) | mesure demandée à COORD | 022200 : cinq minutes avant, tout de suite maintenant |
| Leistungsnachweis: Weitergabe nach Ablehnungen | oui | [2,true,"2"] → [3,true,"3"] | 2 (2 à 10) | mesure demandée à COORD | 022200 : cinq minutes avant, tout de suite maintenant |
