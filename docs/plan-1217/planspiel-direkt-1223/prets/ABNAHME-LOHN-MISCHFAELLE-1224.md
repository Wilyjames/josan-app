# ABNAHME Lohn, cas mêlés d'un mois (Z4, 24.12.2026)

Janvier 2027, lu le 01.02.2027 dans l'app montée, clés de production. Onze personnes inventées à 15 €/h, Schicht 07:00–15:30 (8 h net), 20 jours de travail et le Feiertag du 01.01. Calcul à la main avant l'écran. Arbre d'essai : `c4/lohn-jahreswechsel-1224` réunie avec `c4/material-lohnabzug-1224` (A4).

**Résultat : les 11 paies sont justes au centime. Une différence d'un centime dans la Statistik, réparée.**

| Personne | Cas | À la main | Brutto | Auszahlung | |
|---|---|---|---|---|---|
| Anna | entre le 18.01. | 10 × 8 × 15 ; pas de Feiertag avant l'entrée | 1.200,00 | 1.280,00 | juste |
| Boris | part le 15.01. | 10 jours + Feiertag 120 | 1.320,00 | 1.400,00 | juste |
| Cora | 15 €/h, puis 17 €/h dès le 18.01. | 80 × 15 + 80 × 17 + 120 | 2.680,00 | 2.840,00 | juste |
| Dora | comme Cora, plus un samedi | 1.200 + 88 × 17 + 120 ; 8 h au compte AZK à 17 € (−136) | 2.680,00 | 2.848,00 | juste |
| Emil | même semaine : 1 Urlaub, 2 Krank, 1 Ausfall non payé, 1 Ausfall payé | 15 jours + Ausfall 120 + Urlaub 120 + Krank 240 + Feiertag 120 | 2.400,00 | 2.528,00 | juste, voir 4 |
| Fritz | Minijob, 1 jour Krank non payé, Vorschuss 100 | 24 × 15 | 360,00 | 260,00 | juste |
| Fritz, 2e essai | 40 h + 1 jour Krank | 40 × 15 ; rien n'est retenu pour le jour non payé | 600,00 | 500,00 | juste |
| Greta | Vorschuss 300, Kraftstoff 45,50, Bußgeld 60, Material 75,25 | 2.520 + 160 − 480,75 | 2.520,00 | 2.199,25 | juste |
| Hugo | entre le 11., part le 22. ; 9,5 h par jour ; Vorschuss 1.700 | 1.425 + 15 h × 3,75 ; paie négative, en rouge | 1.481,25 | −138,75 | juste |
| Ines | Vollzeit, puis Teilzeit 80 h dès le 18.01. | 104 × 15 + 120 ; Soll partagé 126,1 h ; VMA pour les 10 jours en Vollzeit | 1.680,00 | 1.760,00 | juste |
| Jonas | entre le 18.01., malade dès le 25. | 40 × 15 ; maladie dans les 4 premières semaines : non payée | 600,00 | 640,00 | juste |
| Karla | malade 2 jours pendant son Urlaub | 15 jours + 3 Urlaub + 2 Krank + Feiertag | 2.520,00 | 2.640,00 | juste |
| **Total** | sans le 2e essai | | **19.441,25** | **18.256,50** | juste |

## 2. Partout le même chiffre

| Sortie | Résultat |
|---|---|
| Écran, PDF, Excel, CSV, Gesamt, DATEV | 11 sur 11 au centime |
| Mitarbeiter-Verlauf | 11 sur 11 |
| Nachweis | 11 sur 11 (il ne porte pas les Abzüge) |
| Clôture du mois | les mêmes montants |
| Statistik, janvier | 20.537,26 au lieu de 20.537,25 (Brutto + 1.096,00 de VMA) : **réparé** |

## 3. Réparé et ajouté

| # | Quoi | Clé |
|---|---|---|
| 1 | Statistik : un supplément partagé entre deux Baustellen s'arrondissait deux fois. Le total suit maintenant la paie | `statistik:lohn_auf_cent_1224` |
| 2 | Statistik : une retenue AZK s'appelait « AZK-Abbau bezahlt −136,00 € ». Elle s'appelle « AZK-Geld » | aucune |
| 3 | AZK, décision de COORD : tant que le mois court, aucun Abbau n'est proposé. L'écran dit « Der Monat läuft noch. Der Vorschlag kommt am Monatsende. » Une décision à la main et la sortie d'une personne valent tout de suite | `lohn:azk_abbau_monatsende_1224` |

## 4. À savoir et à trancher

Tranché par le Chef le 24.12., construit dans `c4/lohn-pfaendung-1224` :

- **Ausfall payé** : pas de VMA pour qui n'est pas allé sur la Baustelle ; sur place, le VMA suit les heures d'absence. Essai : une personne répond « Nein » pour le 15.01., son Auszahlung passe de 2.528 € à 2.520 €. Un mois clos garde son montant.
- **Pfändung** : saisie par la Lohnbuchhaltung. Essai : 2.520 € Brutto + 160 € VMA − 480,75 € − 250,50 € = 1.948,75 €. Sans argent ce mois-là, 0 € est retenu et l'écran le dit. La Geschäftsführung voit « Weiterer Abzug ».
- **Kurzarbeit, Schlechtwetter** : des heures, aucun euro. Essai : 2 jours à 6 h = 12 h en CSV, PDF, Excel et DATEV (1015) ; congés et Auszahlung inchangés.
- **AZK** (ligne 3 du tableau, corrigée) : le Lohnmanager règle quand l'app propose l'Abbau. Sans réglage, tout de suite.
- La réunion des deux branches donne trois conflits : une ligne d'imports dans `LohnBereich.jsx` (garder les deux), et deux fichiers à régénérer (`fichenIndex.json`, `rechner.gen.js`).
