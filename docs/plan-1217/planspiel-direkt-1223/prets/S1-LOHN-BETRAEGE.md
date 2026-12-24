# S1 : le Lohn avec les montants, puis clients, offres et réclamations

Branche `c4/smart-josan-fragen-1223` @ 656055295ae (contient e2517eabd0c, d72d4200a8b, 7b0b7f07743, bbe71d523f1, ade0b118d46, d1a047a8b8a, 0f5b99e2fc1). Base `reprise/c2-h96-tete-1223` @ c8df5beecde. Aucune migration, aucune clé neuve : sous `josan:zwilling_eins_1223`. Ordre : `CHEF-2243-LOHN-UND-ALLES.md`.

## Le Lohn
| Question | Réponse |
|---|---|
| Warum hat … weniger bekommen? | deux mois finis comparés : l'écart, la plus grande raison, chaque partie |
| Was verdient …? / Wie hoch ist die Lohnsumme? | l'Auszahlung et ses parties ; mois en cours : « bisher » |
| Welcher Vorschuss ist offen? | reste à retenir, et demandes qui attendent |
| Wessen Lohn ist noch nicht freigegeben? | les personnes, avec la règle de l'écran |
| Wem fehlt der Stundensatz? | les personnes et leurs Schichten |
| Welche Reklamationen sind offen? (profil Lohn) | Stunden-Reklamationen, sans le motif |

- **Même chiffre que l'écran.** Comparé dans l'app montée : Lohnsumme de novembre et de décembre, trois personnes en novembre, une en décembre. Égal au centime.
- **Qui voit les montants :** Lohnbuchhaltung, Geschäftsführung, Administrator, comme `LohnBetragHinweis.jsx`. Tous les autres, QM et Teamleiter compris, reçoivent un refus qui nomme qui peut le voir. Jamais un taux.
- **Stundensatz manquant :** jamais 0 €. Josan dit « lässt sich nicht sagen » ou « mindestens ».
- **Mitarbeiter :** il a son propre Vorschuss avec montants. Le montant de son Abrechnung n'est que dans le PDF, l'app ne l'a pas en chiffre : Josan le dit et renvoie au fichier.

## Clients et projets
| Question | Réponse |
|---|---|
| Welcher Kunde hat die meisten Aufträge? / Wie viele Aufträge hat …? | A-Nummern du Wochenplan par client, période dite |
| Welche Angebote sind offen? | l'app ne tient pas d'offres : dit d'abord, puis les Nachträge qui attendent le client |
| Welche Projektanfragen sind neu? | Machbarkeiten enregistrées au projet, pas encore décidées |
| Welche Reklamationen sind offen? | origine « Reklamation eines Auftraggebers » du registre |

## Audit et accident
- **Wann ist das nächste Audit?** L'app n'a aucune date d'Audit. Josan le dit à tout le bureau, sans renvoyer vers quelqu'un qui ne l'aurait pas non plus.
- **Gab es diese Woche einen Unfall?** Le nombre d'accidents déclarés et ceux pas finis. Jamais un nom, un lieu ou une blessure. Seulement pour qui lit le Verbandbuch : Verwaltung, Lohn, Geschäftsführung, Administrator. Au Fuhrpark, la même phrase donne les Ereignisse des véhicules.
- Reste : « Welche Maßnahme hat nicht gewirkt? » donne les contrôles encore à faire, pas les mesures sans effet.
- `kern-seite.test.js` : vert (21 sur 21) sur `c4/h98-konto-1223` @ 951edcbcf66, donc déjà réparé là-bas.

## Tests
Verts en UTC et à Berlin : 2568 (assistant, catalogue), puis 4442 (Lohn, livres, et tout test qui les utilise) après le changement du livre Lohn. planspielFassung joué avant les dernières corrections : seul rouge, `kern-seite.test.js` (42 attendu, 38), rouge avant ce travail. Questions posées dans l'app montée à 360 pour chefin, lohn, projektmanager, qm. Les réponses des nouvelles questions sur Reklamationen, Angebote et Projektanfragen y étaient vides : les cas remplis ne sont vus qu'en test. À la première question du Lohn, l'écran se figeait jusqu'à 219 ms (limite : 200). Une pause entre les deux mois a été ajoutée dans `dokumentation/repository.js` ; trois mesures après : 168, 132 et 130 ms, mêmes montants. 768 et 1440 pas vus, série entière pas jouée.

Images : `compte4/captures/zwilling-1223/s1-lohn-warum-360.jpg`, `s1-lohn-ohne-satz-360-dunkel.jpg`, `s1-kunde-auftraege-360.jpg`.

## À côté de Z4 et de MA-1
**Joué avec Z4** (`c4/zwilling-lohn-1223` @ e3adb9b6458) : même maison inventée, chaque version construite à part, la fusion des deux branches ayant des conflits. MA-1 (`c4/h98-ma-lohn-1223` @ 314be967fb3) : code lu seulement.
- **Égal :** Lohnsumme 12.798,00 € en novembre et 10.327,50 € en décembre, une personne, 165 et 122 Schichten sans Stundensatz, 15 de 15 Freigaben ouvertes, un Vorschuss en attente, pas de DATEV-Datei.
- **Défaut trouvé chez moi, corrigé :** « Was blockiert den Abschluss? » disait que rien ne bloquait novembre, alors que 165 Schichten n'ont pas de Stundensatz. Josan le dit maintenant. À un profil sans droit sur les montants, il dit que ce point n'est pas vérifié.
- **Même mot, deux nombres, à trancher :** en décembre, « Schichten sind nicht bestätigt » vaut 4 chez Z4 (jusqu'à hier) et 24 chez Josan (tout le mois).
- **À regarder par Z4 :** pour le Teamleiter, `lohnKetteLesen` rend `res` avec les montants par personne, alors que l'écran les lui cache. `lohnKette` ne les affiche pas, mais ils arrivent dans ses données.
- **Mois sans mois dit :** le mois d'avant tant qu'il est ouvert. Une fois clos, Z4 et mes questions sur l'Abschluss passent au mois en cours ; mes montants, Freigaben et Stundensätze restent sur le dernier mois fini, et la réponse nomme le mois.
- **Mitarbeiter :** mots alignés sur MA-1.
