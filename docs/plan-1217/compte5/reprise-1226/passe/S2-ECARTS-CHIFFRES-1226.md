# Wily contre l'écran : tableau des écarts (S2, 26.12.2026)

718 questions de chiffres : 57 sortes de questions, décembre et novembre 2026, chaque profil de bureau pour ses questions. Jouées dans l'app construite, avec les clés de production, dans le monde inventé du banc. **Aucun chiffre d'ici ne vient de la production.** Pour chaque réponse : chaque nombre cherché sur l'écran ouvert par le bouton de la réponse, puis la même question comparée entre les profils.

Liste : `outils/S2/fragen/zahlen.json`. Lire : `outils/S2/quer.py`.

## Écarts trouvés

« Rejoué » = où la réparation a été vue juste : *app* = app construite, *lecture* = le lecteur seul.

| | Question | Profils | Wily disait | L'écran dit | Cause | Réparé | Rejoué |
|---|---|---|---|---|---|---|---|
| 1 | Umsatz d'un client dans un mois | Geschäftsführung | 3,00 €, toute la firme | 1,00 € | le nom du client n'était pas reconnu, la ligne « Umsatz im Monat » gagnait | oui | app |
| 2 | Heures d'un client dans un mois | tous sauf Geschäftsführung, Statistiker, LN-Büro, Projekte | 2.070 h, toute la firme | 240 h faites, 60 h prévues | la ligne de chemin acceptait moins de profils que le catalogue | oui | app |
| 3 | Krankheitstage, Krankenstand | ceux qui ont le droit | 7 jours, 1,1 % | 6 jours, 1 % | une demande pas décidée comptait | oui, la demande en attente est nommée | app |
| 4 | Coût d'une Baustelle dans un mois | Geschäftsführung | 128,39 €, sans salaires | 5.096,20 € | mauvais lecteur | oui | app |
| 5 | Pareil | Qualitätsmanagement | 128,39 €, « Löhne nicht dabei » | l'écran Statistik compte les salaires | la ligne oubliait ce profil | oui : 4.346,20 €, sans les locations, et Wily dit pourquoi | app |
| 6 | Heures et Schichten du mois en cours | tous | 1.687,5 h, jusqu'à aujourd'hui | 1.882,5 h, mois entier | deux périodes justes, une seule dite | oui, Wily dit les deux | app |
| 7 | Bouton d'une réponse sur novembre | tous | ouvrait décembre | | le mois n'était pas transmis (Lohn, Monat, Abwesenheiten) | oui | app |
| 8 | Vorschuss ausgezahlt | Geschäftsführung, Lohn | les demandes ouvertes | les avances approuvées | mauvais lecteur | oui | app |
| 9 | Urlaubstage d'une personne dans un mois | ceux qui ont le droit | le reste de congé | les jours pris | mauvais lecteur | oui | app |
| 10 | Tankbelege eingegangen | Kraftstoff et direction | ceux à vérifier | les 5 reçus | mauvais lecteur | oui | app |
| 11 | Tankanfragen d'un mois | Teamleiter, QM, Lohn | 2, les ouvertes | 12 | la ligne oubliait ces profils | oui | app |
| 12 | Unfälle d'un mois | Geschäftsführung | aucun | 1 Fahrzeugunfall | seul le Verbandbuch était lu | oui | app |
| 13 | Heures sur les Leistungsnachweise | tous | un nombre de jours | | l'app ne les additionne pas | oui, Wily le dit | app |
| 14 | Fahrten d'un mois | Fahrgemeinschaft | la prochaine course | 38 en décembre, 0 en novembre | mauvais lecteur | oui | app |
| 15 | Mietmaterial d'un mois | Material | le total jusqu'à aujourd'hui, même pour novembre | novembre : rien | mauvais lecteur | oui | app |
| 16 | Coût d'un véhicule dans un mois | Qualitätsmanagement | « Bus 6 finde ich nicht als Baustelle » | | mauvais lecteur | oui | app |
| 17 | Umsatz d'un client dans un mois | Qualitätsmanagement | « Keine Prüfung der Wirksamkeit steht aus » | 1,00 € | la ligne oubliait ce profil | oui | lecture |
| 18 | « Umsatz von Kunde … im November » | Geschäftsführung, Statistiker, QM | l'année, puis « nenne einen Monat » | le montant du mois | le mois dit n'était pas pris | oui | lecture |

## Deux chiffres différents, mais justes

- Coûts du mois, QM : 18.471,11 €, les autres 19.581,11 €. Ce profil ne voit pas les prix des locations. Son écran montre le même total que Wily, et Wily dit pourquoi.
- Unfälle, Verwaltung et Lohn : « kein Arbeitsunfall ». C'est exact ; le Fahrzeugunfall n'est nommé qu'à la Geschäftsführung.
- Carburant : écran Kraftstoff 143,00 € (approuvé), Statistik 121,38 € (payé et attribué). Wily dit lequel il donne.

## Nombre juste, pas visible sur l'écran du bouton

Leistungsnachweise, matériel, Fahrten, projets : l'écran ouvert montre une semaine ou une liste, Wily compte un mois. La source est nommée. Le chiffre du mois lui-même n'a pas été recompté à l'écran.
