# A6-LEITUNG : Statistik, Teamleiter, direction, Einstellungen, recherche, exports et PDF (23.12.2026)

**Lot 1 : 9 défauts corrigés, 1 banc remis au vert.** Mesuré dans l'app montée (monde inventé, clés de production H96), 1440, base 3ad4ba9ac80. Corrections sans clé : ce sont des erreurs certaines d'affichage. Aucun montant, aucun droit, aucune donnée ne change.

| # | Écran | Défaut | Avant | Après | État |
|---|---|---|---|---|---|
| 1 | Tagesübersicht, « Trend — letzte 12 Wochen » | montrait des semaines futures | le 23.12., finit le 10.01.2027 | finit avec la semaine en cours, pour les heures et le Gewinn | FAIT |
| 2 | Monat & Statistik, « Ist h » | le Plan compté comme Ist sans le dire | 172:30, égal au Plan, mois pas fini | même valeur, avec « 16 von 23 erfasst » et une phrase sous le tableau (`a6/a6-monat-ist-1440.jpg`) | FAIT |
| 3 | Kosten & Erlöse | chaque Baustelle comptée une fois par semaine | « Baustellen in der Periode 27 » | 6 ; les 27 s'appellent « Wocheneinsätze » (`a6/a6-erloese-1440.jpg`) | FAIT |
| 4 | Koordination, bande « Steuerung » | deux sens sous le même mot | « Aufgaben überfällig 2 », puis « überfällig 0 » ; « 2 offen » à côté de « 12 offen » | « Überfällig in allen Abteilungen 2 », « Aufgaben dieser Abteilung 0 » (`a6/a6-steuerung-1440.jpg`) | FAIT |
| 5 | Kosten-Zuordnung | Gemeinkosten comptées comme décisions ouvertes, alors que les accepter ne change rien | 18 Vorschläge ; le Zwilling, même page : 6 | 6 et 6 ; les 12 autres dans « Bereits zugeordnet », « Gemeinkosten, keine Entscheidung nötig » (`a6/a6-zuordnung-1440.jpg`) | FAIT |
| 6 | Kosten-Zuordnung | mot du code à l'écran | « [material_ausgabe] » | « [Material-Ausgabe] » ; 13 sources ont leur mot | FAIT |
| 7 | Eskalationen & Radar | nom du pictogramme écrit en toutes lettres | « blitz Frist heute… », « info LV-Wächter… » | ⚡, ℹ | FAIT |
| 8 | Rentabilität, Pilotage et Alarme | montants sans période (le choix est loin plus bas) | « Baustellen-Pilotage » | « Baustellen-Pilotage · 2026 » | FAIT |
| 9 | Controlling, textes | « 1 geplante Tage », guillemets français, « Liste unten » alors qu'elle est en haut | vu à l'écran | corrigé | FAIT |
| 10 | Banc `diagnose-register-projektion-lecteurs` | 3 rouges sur 14 ; hors de la suite (liste `serveur-ausschluss`) | 3 rouges | 14 sur 14, UTC et Berlin. Banc périmé, pas un défaut de l'app. Il reste hors de la suite : c'est à COORD2 de l'y remettre | FAIT |

**Lot 2 : exports, recherche, Radar.**

| # | Écran | Défaut | Avant | Après | État |
|---|---|---|---|---|---|
| 11 | Rentabilität, écran, PDF, Excel, CSV | les colonnes ne donnaient pas les coûts | Gemeinkosten dans Kosten, dans aucune colonne | elles sont dans « Sonstige » : la somme des colonnes = Kosten, ligne par ligne et au total | FAIT |
| 12 | Rentabilität, PDF | un « ? » imprimé devant les montants (la flèche ▲▼) | « ? 1.000,00 € » | sans « ? » | FAIT |
| 13 | Toute l'app, pourcentages | milliers illisibles | « -1689508 % » | « -1.689.508 % » | FAIT |
| 14 | Recherche | une ville faisait sortir d'abord ses habitants, et le plafond de 50 pouvait cacher la Baustelle | la personne avant la Baustelle | nom, Baustelle, puis « wohnt dort oder startet dort » | FAIT |
| 15 | Koordination, Radar | « Verantwortlich » et « Auswirkung » vides ; une info dite « nicht gemessen » | mot sans valeur | « LN-Management », « Geld », « mehrere, siehe Liste », « Hinweis » (`a6/a6-lot2-radar-1440.jpg`) | FAIT |
| 16 | Koordination | « 18 LN offen » contre « LN fehlt 16 » | deux nombres, un mot | « 18 LN offen diese Woche » | FAIT |

**Lot 3 : Zahlen-Cockpit, Kosten & Erlöse, Wochenbilanz, Ziele, Überwachung.**

| # | Écran | Défaut | Avant | Après | État |
|---|---|---|---|---|---|
| 17 | Kosten & Erlöse | l'argent reçu appelé tantôt « Erlös », tantôt « Einnahmen » ; dans la Rentabilität, « Erlös » est le facturé | Erlös 0,00 € ici, Erlöse 3,00 € là | ici « Eingegangen (netto) », partout sur l'écran, dans le Bericht et le CSV (`a6/a6-lot3-eingegangen-1440.jpg`) | FAIT |
| 18 | Kosten & Erlöse | semaines rangées comme du texte | 30.11. après 28.12. | dans l'ordre du calendrier | FAIT |
| 19 | Wochenbilanz | 53 Schichten, 58 dans la Wochen-Übersicht et le Cockpit, sans explication | 1 « abgelehnt » nommé, 4 absents tus | « Abwesend (nicht gezählt) 4 » : 53 + 1 + 4 = 58 (`a6/a6-lot3-bilanz-1440.jpg`) | FAIT |
| 20 | Wochenbilanz, Zwilling | « Woche 23.12.–23.12.. » | faux et mal ponctué | « Momentaufnahme: 23.12. » | FAIT |
| 21 | Zahlen-Cockpit, Kompass | « Kein Verantwortlicher hinterlegt » 11 fois, alors que la règle le connaît | 11 | 1 (la règle n'en a pas) | FAIT |
| 22 | Zahlen-Cockpit, LV & Nachträge | « 1 Los im Alarm » et « knappstes Los P-9003 : 100 % Rest » | contradiction | « P-9002 : 14 % Rest (Position 01.01.0010) » | FAIT |
| 23 | Zahlen-Cockpit | « Marge -2440259,3% », « Netto-Stunden 10965 », « 3 Baustelle(n) », « Baustellen gesamt 22 » pour 6 Baustellen | illisible ou faux mot | « -2.440.259,3 % », « 10.965 », « 3 Baustellen », « Baustellen-Tage 22 » | FAIT |
| 24 | Ziele | la semaine partait du jour de l'échéance | « Woche 23.12.–27.12. » | « Woche 21.12.–27.12. » | FAIT |
| 25 | Überwachung | tâche terminée « Organisation noch nicht vorgeschlagen » | 23 fois | seulement sur les 12 ouvertes | FAIT |
| 26 | Stammdaten | « Sie können » alors que l'app dit « du » | Sie | Du | FAIT |

## MANQUE, trouvés et pas encore corrigés
| Écran | Défaut |
|---|---|
| Zahlen-Cockpit et Wochenbilanz | « Baustellen-Tage » : 22 au Cockpit, 23 dans la Bilanz ; les deux règles de comptage diffèrent, à trancher |
| Rentabilität | « Prognose » a deux sens sur la page (fin de période, 8 semaines) ; « Regel 13 » est un mot interne |
| Wirtschaft | « Budget 0,00 € » : pas de budget ou budget nul ? ; texte technique « IDENTISCHER Kosten-Identität » |
| Recherche | aucune tolérance aux fautes de frappe |
| Verlauf, CSV | mots bruts (« anzahl: 6 », « Priorität: Warn ») |
| Mein Konto, 390 | la barre du bas couvre une ligne du formulaire tant qu'on ne défile pas : à vérifier sur un vrai téléphone |

## Pour d'autres fenêtres
- **MA-TELEFON** : la recherche du Mitarbeiter ne trouve ni « Lohn », ni « Urlaub », ni « Einstellungen » ; une Baustelle y donne une longue liste de Schichten répétées.
- **SRV1** : dans l'app montée, l'Einsatzleiter reçoit un refus 403 sur `tagesbericht_vertretungsplan` en ouvrant ses écrans ; la direction reçoit un 400 sur `app_state?select=version`. À vérifier sur l'essai : le banc peut y être pour quelque chose.
- **Fenêtres S** : le bandeau Josan dit « Hier ist nichts zu entscheiden » pendant que la Lage en compte 3 à 11.

## Pas encore regardé
Onglets Überblick, Zeit & Trend, Rentabilität, Bericht et Stammdaten de Kosten & Erlöse ; Team & Rollen avec de vrais comptes ; impression ; sombre ; vitesse ; les profils autres que direction, Statistiker, Teamleiter et Einsatzleiter ; téléphone 390 : seulement ouvert, pas jugé en détail.
