# S1 : une question sur une personne reste sur elle, puis 20 questions par profil

Branche `c4/smart-josan-fragen-1223` @ b927f30b0a8 (après 656055295ae : 77431d33483 les 20 questions, b927f30b0a8 les personnes). Base `reprise/c2-h96-tete-1223` @ c8df5beecde. Clé `josan:zwilling_eins_1223`, lue seulement.

## 1. Les trois fautes de C4-ABNAHME-2 : corrigées
| Question | Avant | Maintenant |
|---|---|---|
| Welche Abzüge hat <Person>? | le Vorschuss d'une autre personne | ses Abzüge du mois, ou « kein Abzug » |
| Nom inconnu | le total de l'entreprise | « „Peter Unbekannt“: Diese Person finde ich nicht. » |
| Mitarbeiter, pour un collègue | son propre Vorschuss, sans le dire | « Zu … kann ich dir nichts sagen. Ich antworte dir nur zu dir selbst. » |

**La même faute ailleurs.** 38 questions jouées avec un nom connu et trois noms inconnus. Elle était aussi dans Urlaub, Nachweise, Stunden, Plan, Unterkunft, Fahrt et Material. Corrigée à un seul endroit : `wissen/fragen/personFrage.js`.
- Un nom de famille connu avec un autre prénom n'est plus pris pour la personne connue.
- Un seul mot inconnu peut être un lieu : Josan dit « „Krause“ finde ich nicht ».
- Liste des Mitarbeiter pas lue : « nicht gelesen », pas « finde ich nicht ».
- Une réponse qui n'existe que pour toute la maison commence par « Nur für … kann ich das nicht sagen. Für alle: ».

**Les points moins graves de la relecture.**
- « Wer verdient am meisten? » donne la plus haute Auszahlung, seulement à Lohn, Geschäftsführung et Administrator. Sans Stundensatz, la personne est comptée à part.
- « … 2025 » ou « von Oktober bis November » : Josan demande quel mois.
- « und was verdient er? » reprend la personne d'avant ; sans personne avant, Josan demande qui.

## 2. Les 20 questions par profil
15 profils du bureau et le Mitarbeiter, joués dans l'app montée à 360.

**Comparé avec l'écran, égal :** absents, non planbar, Nachweise, Führerscheine, véhicules, Mindestbestand, Ausgaben, heures des projets, Leistungsnachweise, Bestätigungen, heures du Mitarbeiter. Les autres réponses ont été lues, pas comparées une à une.

**Aucun « 0 » faux :** joué avec toutes les lectures en panne. Josan dit « nicht gelesen », ou donne ce qu'il avait déjà lu.

**Ce que Josan sait maintenant dire :** adresse et Ansprechpartner d'une Baustelle, client et A-Nummer, avec qui quelqu'un travaille, qui a un Nachweis, qui est zuständig au bureau, anniversaires, Eintritt et Vertrag, nombre d'articles, matériel pas rendu, coût et adresse des Unterkünfte, Baustellen d'un projet. Mitarbeiter : son équipe, son auto, son prochain jour libre, l'adresse de sa Baustelle.

## 3. Ce qui manque encore
- « Welche Rechnungen sind offen? » reste plus de 15 s sur « Ich schaue in den Zwilling » quand le serveur tombe (chemin de COORD2, pas touché).
- « offen » pour une Rechnung n'a pas le même sens chez Statistiker (Baustelle sans Rechnung) et chez Geschäftsführung (pas payée). Ancien domaine, pas touché.
- Josan ne répond pas encore : kilomètres d'un véhicule, rendez-vous de Werkstatt, livraison, Fahrtkosten, PSA d'une personne, LN déjà envoyés. Mitarbeiter : matériel qu'il a encore, numéro de l'Einsatzleitung.
- « Hat <Person> die Abrechnung bekommen? » : Josan propose d'autres questions.

## 4. Tests
- **Joués :** 3164 verts en UTC et à Berlin (`src/lib/assistent`, `src/lib/smart`, `src/modules/assistent`, `src/modules/smart`). Nouveaux : `alltag-1224.test.js`, `person-1224.test.js`. eslint : propre sur les fichiers changés.
- Deux attentes de tests existants changées : la réponse nomme maintenant la personne.
- **App montée, dernier état :** 87 questions chez Geschäftsführung, 18 sur des personnes chez Lohn, Geschäftsführung et Einsatzleitung, 7 chez le Mitarbeiter. Pas de débordement de côté.
- **Pas tenu partout :** blocage le plus long 209 ms (limite 200) chez Geschäftsführung ; jusqu'à 239 ms sur les passages précédents des autres profils.
- **Pas joués :** suite entière ; les autres profils n'ont pas été rejoués dans l'app après la correction des personnes ; la comparaison Lohn avec la chaîne de Z4 sur ce sha.

Images (noms inventés) : `compte4/captures/zwilling-1223/s1-person-*.jpg` (360 clair et sombre, 768, 1440).

## 5. Deuxième tour d'ABNAHME-2 : sha c2126a22656
| Point | Maintenant |
|---|---|
| « Wer verdient am wenigsten? » | la plus basse Auszahlung |
| Nom en minuscules | même réponse qu'avec la majuscule |
| Prénoms courts (Jan, Ben, Can, Su) | des noms ; « im Jan » reste janvier |
| Abzüge ou semaine d'avant pas lus | dits aussi dans le classement ; à montant égal, tous les noms |
| « Wer hat am meisten verdient? » | l'Auszahlung, plus la marge |
| « Welche Abzüge hat … im November? » | répond pour novembre |

- **Pas sûr de la personne :** Josan montre les noms possibles, à toucher. La question repart avec le nom entier.
- **meisten, wenigsten, höchste, niedrigste, zuletzt, zuerst :** un essai chacun, dans Lohn, Plan, Kraftstoff, Fahrzeuge, Unterkunft, Aufgaben, Kunden et Marge. Où Josan ne sait pas ranger ainsi, il le dit d'abord.
- **« Welche Rechnungen sind offen? » quand le serveur tombe :** après 5 s, « Die Antwort ist noch nicht gelesen », avec « Noch einmal ». Si la réponse arrive encore, elle prend la place. Vaut pour toutes les questions qui passent par le Zwilling.

**Tests :** 3287 verts en UTC et à Berlin (assistant, smart, `planspielFassung/josan`). Dans l'app montée : 87 réponses de Geschäftsführung identiques à avant, 11 nouvelles chez Lohn, Geschäftsführung et QM, 5 chez le Mitarbeiter. Pas joués : suite entière ; le doigt sur un nom possible et sur « Noch einmal » (seulement au banc).

ABNAHME-2 : BON sur c2126a22656. Les deux doigts ont été joués ensuite dans l'app montée (partie 6).

## 6. Restes d'ABNAHME-2, « Noch einmal » et blocages : sha ec1c85bc348
- **Faute de frappe dans un nom** (« hat fernbch einen vorschuss ») : Josan propose le nom, plus la liste de tous.
- **Mitarbeiter, « Ist der Lohn von Jan freigegeben? »** : Jan est lu comme un nom.
- **« Noch einmal »** : joué dans l'app, serveur en panne puis revenu. Il reprenait la lecture ratée ; il en commence maintenant une neuve et donne la réponse. Une lecture incomplète ne vaut plus que 5 s au lieu d'une minute, pour toutes les questions qui passent par le Zwilling.
- **Blocages :** deux causes, vues dans la trace du navigateur.
  - À nous : l'écran sautait deux fois à chaque question. Il ne saute plus qu'une fois. Le travail de l'app passe de 222 ms à 169 ms au plus, sur 9 questions jouées deux fois.
  - Au conteneur : il dessine l'image sans carte graphique (138 à 314 ms). **Pas prouvé sur un vrai téléphone.** Il faut l'essayer là.
- **Tests :** dernière série large, 3289 verts et 1 rouge dans les deux fuseaux ; le rouge était un mauvais exemple dans mon propre test. Exemple changé, ce test et ses voisins sont verts en UTC et à Berlin. 87 réponses de Geschäftsführung identiques à avant.
