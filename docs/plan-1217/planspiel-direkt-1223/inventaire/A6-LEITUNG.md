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

## MANQUE, trouvés et pas encore corrigés
| Écran | Défaut |
|---|---|
| Koordination, Radar | « Verantwortlich » et « Auswirkung » : le mot sans valeur ; « LN fehlt 16 » et « 18 LN offen » sur la même page |
| Rentabilität, Controlling | Marge « -1689508 % » quand l'Erlös est presque nul : illisible |
| Rentabilität | « Prognose » a deux sens sur la page (fin de période, 8 semaines) ; « Regel 13 » est un mot interne |
| Wirtschaft | « Budget 0,00 € » : à vérifier, pas de budget ou budget nul ? |
| Ziele | Wochenziel « Woche 23.12.–27.12. » au lieu de 21.12.–27.12. |

## Pas encore regardé
Einstellungen et Mein Konto en détail, recherche, exports CSV, Excel, PDF et DATEV, téléphone, sombre, les autres profils que direction, Statistiker et Teamleiter.
