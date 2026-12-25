# Z2 · un euro, un seul nombre (25.12.2026)

Société inventée, six semaines de septembre à décembre : nuits, dimanches, VMA, Schicht courte, carburant payé, estimé, corrigé par le reçu, rendu et sans Baustelle, deux logements dont un à moitié vide, leasing, panne, Bußgeld, location sur deux mois, quatre factures.
Essai : `src/__tests__/ein-euro-1225/ein-euro.test.js` (26 cas, joués deux fois : Erlös = argent reçu, puis Erlös = factures).

La référence est la Statistik « Rentabilität je Baustelle ».

| Écran | Lohn | Kraftstoff | Unterkunft | VMA | Umsatz | Marge | Résultat |
|---|---|---|---|---|---|---|---|
| Statistik, Quartal et Jahr contre leurs mois | = | = | = | = | = | = | 1 centime d'arrondi au plus par ligne et par mois |
| Statistik, profil sans taux (somme du serveur) | = | = | = | = | = | = | au centime, par Baustelle aussi |
| Statistik, un nombre ouvert | réparé | réparé | réparé | réparé | = | = | le VMA était dit « Nicht einzeln belegt » ; la part hors colonne n'était pas dite |
| Lohn-Monat | expliqué | – | – | = | – | – | brut + VMA + part patronale = Lohn de la Statistik |
| Finanzen, cartes du haut | = | = | = | = | = | = | déjà la Statistik |
| Finanzen, tableaux (jour, mois, semaine, fonction, CSV) | réparé | = | – | réparé | = | – | les tableaux montraient le brut seul |
| Cockpit (Bilanz de l'année) | = | = | = | = | = | = | la somme des postes = les coûts |
| Überwachung, Kosten je Abteilung | – | réparé | réparé | – | – | – | carburant sans le reçu ni l'argent rendu ; Schulung à 0 € ; maison payée sans contrat et Kaution absentes |
| Dokumentation, mois, Quartal, Jahr | = | = | = | = | = | = | au centime |
| Ville, « Wirtschaft », total | réparé | réparé | réparé | réparé | = | réparé | « Kosten » oubliait ce qu'aucune Baustelle ne porte ; c'est dedans, et dit à côté |
| Ville, par Baustelle | = | = | = | = | = | = | 2 centimes d'arrondi au plus |
| Wily, « Umsatz und Gewinn », « Woraus » | = | = | = | = | = | = | Quartal et Jahr aussi pour un profil sans taux |
| Wily, « Kosten im Monat » | dit « ohne Löhne » | expliqué | expliqué | – | – | – | son nombre = la colonne + la part hors colonne, maintenant écrite au clic |

## Les écarts qui restent, et pourquoi
- **Lohn-Monat et Statistik** : deux choses. L'un est ce que la personne reçoit, l'autre ce qu'elle coûte.
- **« Gewinn bis heute »** (carte du Zwilling) : seulement jusqu'à aujourd'hui, seulement les Baustellen avec Erlös. La carte le dit maintenant avec leur nombre.
- **Fuhrpark dans « Kosten je Abteilung »** : avant la retenue sur le salaire. La source de la ligne le dit.
- **Finanzen, Selbstkosten je Funktion** : le VMA y est maintenant. Qui a en plus une Pauschale « Verpflegung » dans les Finanz-Stammdaten compte ce repas deux fois : une question de réglage, à regarder par la Geschäftsführung.
