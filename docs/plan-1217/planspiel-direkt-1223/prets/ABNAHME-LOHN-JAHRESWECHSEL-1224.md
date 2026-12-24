# ABNAHME Lohn am Jahreswechsel (Z4, 24.12.2026)

Dans l'app montée, base `c4/zug32-stand-1915`, clés de production, horloge aux 31.12.2026, 01.01., 02.01. et 01.02.2027. Dix personnes inventées à 15 €/h. Chaque montant a été calculé à la main avant de regarder l'écran.

**Résultat : la paie de décembre et de janvier est juste au centime. Sept défauts autour, tous réparés** : `c4/lohn-jahreswechsel-1224`.

## 1. Décembre 2026 (fermé le 02.01.2027)

| Personne | Cas | Brutto | Auszahlung | |
|---|---|---|---|---|
| Alba | nuit du 31.12., 22–06 | 2.550,00 | 2.718,00 | juste |
| Bruno | partie le 31.12. : 16 h du compte AZK payées à la sortie | 2.760,00 | 2.936,00 | juste |
| Cleo | entre le 01.01. : absente de décembre | – | – | juste |
| Dario | Minijob | 600,00 | 600,00 | juste |
| Elif | Urlaub 21.12.–08.01. | 2.520,00 | 2.632,00 | juste |
| Falk | Krank 28.12.–06.01. | 2.520,00 | 2.664,00 | juste |
| Hanno | nuit du 31.12., 20–05 | 2.544,38 | 2.720,38 | juste |
| Ida | sous le Soll, compte de 5 h | 2.355,00 | 2.499,00 | juste |
| Jaro | travaille les 25., 26. et 27.12. | 2.340,00 | 2.476,00 | juste |
| **Total** | | **18.189,38** | **19.245,38** | juste |
| Gesa, Kira (bureau) | Fixgehalt ; Kira part le 31.12. | 3.000,00 / 2.500,00 | | juste |

## 2. Janvier 2027 (mois entier, lu le 01.02.)

| Personne | Cas | Brutto | |
|---|---|---|---|
| Alba | Feiertag du 01.01. payé 8 h | 2.520,00 | juste |
| Bruno | partie : plus dans la liste | – | juste |
| Cleo | entrée le 01.01., travaille ce jour (FZ 100 %) | 2.640,00 | juste |
| Dario | Minijob | 600,00 | juste |
| Elif, Falk | fin d'Urlaub, fin de maladie | 2.520,00 chacune | juste |
| Hanno | nuit du 01.01. (FZ 112,50) | 2.662,50 | juste |
| Ida | Vollzeit | 2.400,00 | juste |
| Ida, 2e essai | temps partiel 80 h dès le 01.01. (décembre reste à 2.355,00) | 1.200,00 | juste |
| Jaro | 16 €/h dès le 01.01. | 2.688,00 | juste |
| **Total** | sans le 2e essai | **18.550,50** | juste |
| Gesa, Lutz (bureau) | Lutz entre le 01.01. ; Kira n'y est plus | 3.000,00 / 2.800,00 | juste |

Compte AZK reporté au 01.01. : juste pour tous.

## 3. Le chemin de la Lohnbuchhaltung

| Geste | Résultat |
|---|---|
| Freigabe des 8, « Ja » | juste |
| PDF, Excel, CSV, DATEV, Gesamt ; DATEV du bureau | mêmes montants au centime |
| Fermer le 31.12. | refusé, « ab 01.01.2027 » : juste |
| 01.01. à 03:00, nuit en cours | pas encore comptée : juste |
| Fermer le 02.01. | « Unverändert seit dem Abschluss », 15 livres archivés |
| Nachtrag après la fermeture (Alba +7,50 € ; Bruno, déjà partie, +37,50 €) | payé en janvier : juste |
| Exporter décembre après une Nachtrag | l'app prévient avant ; le fichier porte l'écart dans ses dernières colonnes |
| DATEV de janvier avec la Nachtrag | 2.400,00 + 120,00 − 7,50 + 168,00 VMA = 2.680,50 : juste |
| Rouvrir décembre | raison et « schon ausgezahlt? » exigées, tout est noté |
| « Jahreswechsel buchen » (A6) | juste : Elif 16 + 24 − 5 = 35 ; Bruno garde 24 et ne reçoit rien pour 2027 |
| Nachweis de décembre, app Mitarbeiter | mêmes chiffres ; la semaine 53 est complète |

## 4. Défauts réparés

| # | Avant | Maintenant | Clé |
|---|---|---|---|
| 1 | Une Nachtrag fait passer une journée de 7,5 à 8 h : ses 8 € de VMA n'étaient jamais payés | payés le mois suivant, Lohnart 1005 | `lohn:nachtrag_vma_1224` |
| 2 | Le Verlauf (et son CSV et PDF pour le Steuerberater) comptait une Nachtrag deux fois | une fois ; décembre montre ce qui a été payé | `lohn:verlauf_nachtrag_1224` |
| 3 | **En 2027, le Verlauf oubliait les Feiertage** de toute personne sans Antrag dans l'année (01.01. : −120 €) | présents, comme au Lohn-Monat | aucune (clé existante, déjà allumée) |
| 4 | AZK-Entscheid de janvier : la personne partie y était encore, « verfügbar 16 h » | absente | aucune |
| 5 | « Auszahlung im Folgemonat » sur l'écran et le PDF du Nachweis, faux depuis décembre | « auf dem AZK-Konto » | aucune |
| 6 | Verlauf avec un Ausgleich : la colonne « Auszahlung » était coupée à 1440 px | toutes les colonnes visibles ; reste fixe sur un écran plus étroit | aucune |
| 7 | Bureau, Fixgehalt : la déduction d'un jour non payé ne connaissait pas les Feiertage calculés de 2027 (trouvé en lisant le code) | même liste que le Nachweis | aucune |

## 5. À savoir

- **La nuit du 31.12. au 01.01. compte entière en décembre, sans FZ du 01.01.** C'est la règle du Chef (le jour de début compte) ; le Nachweis l'écrit. Elle n'est donc pas partagée sur deux mois.
- `verwaltung:ad4_urlaub_anteilig` doit rester à **« ein »**. Avec « an », la personne partie le 31.12. reçoit 24 jours neufs.
- L'Urlaubsabgeltung d'une personne partie n'est pas calculée : l'app sonne seulement « Urlaubsabgeltung prüfen ».

## 6. Une question pour le Chef

Dès le 2 janvier, l'app propose déjà de vider le compte AZK des personnes en Urlaub ou malades (+240 € chacune), parce que le mois commence sous le Soll. En fin de mois, le chiffre redevient juste. **Recommandation : ne rien proposer tant que le mois court.** Rien n'a été changé.
