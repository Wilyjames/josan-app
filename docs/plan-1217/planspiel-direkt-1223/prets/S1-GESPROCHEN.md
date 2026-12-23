# S1 : trente questions de tous les jours, en allemand parlé

Branche `c4/smart-josan-fragen-1223` @ bcea85075cd, contient `c4/app-gesamt-1223` @ 59649526113. Aucune clé, aucune migration, App.jsx pas touché.

Trente questions tapées comme au téléphone (« ham wir », « nich », « offn », « in beispielh. », « wo is der joris »), monde inventé, app montée à 360. Au départ une bonne moitié était mal comprise ou menait à autre chose. Maintenant : Geschäftsführung, 30 réponses ; Einsatzleitung, 23 réponses et 7 refus de droit, avec le nom de qui peut répondre.

| Sujet | Ce qui change |
|---|---|
| Mots parlés | `gesprochen.js` : la phrase parlée devient la phrase écrite, clé `josan:zwilling_eins_1223` seulement. La bulle garde la phrase de la personne. Un lieu abrégé n'est complété que s'il n'y en a qu'un possible, sinon il reste tel quel. Les autres langues ne changent pas |
| « Wer kann morgen für Joris einspringen? » | sa Schicht de ce jour (`einspringenFuer.js`). Sans jour, ou avec plusieurs Schichten : toutes. Qui n'a pas le plan n'en apprend rien |
| « Wo ist Joris heute? », « Hat Enno morgen Schicht? » | lieu, heures, fonction, ou « keine Schicht » avec la date |
| Rechnungen | offen, überfällig et à écrire : trois questions, trois réponses |
| Leistungsnachweise | les mots et le calcul de S5 (`lnZahlen1223.js`) : 18 sind offen, 6 davon fehlen (1 abgelehnt), 2 zu prüfen, 10 kommen noch |
| « Wer ist gerade krank? », « Fehlt heute jemand? » | aujourd'hui, plus la semaine prochaine. Le motif reste caché comme avant |
| Aussi | où dort l'équipe d'une Baustelle, total des pleins du mois, heures de la semaine, « was muss ich noch entscheiden » |

## Une réponse fausse trouvée en route
« Was passiert, wenn Falk ausfällt? » disait à la Geschäftsführung « keine Schicht wird offen ». Il en a deux. Son Schein est périmé : le moteur les compte déjà comme ouvertes et ne rend que ce qui change. Josan dit maintenant les deux Schichten, qui peut les prendre, et pourquoi le nombre d'heures ne bouge pas. La page « Ausfall » de la ville a peut-être le même vide : pas vérifié, c'est à COORD2.

## Tests
5056 en UTC et à Berlin. `integration-josan-reiter-1213-browser` ne démarre pas ici (navigateur absent). J'ai aussi mis au mot « Leitwerk » un test de `planung.test.js`, rouge dans la tête. Pas rejoué : la série entière du dépôt ; 768 et 1440 pour ces réponses (aucun changement de mise en page).

Image : `compte4/captures/zwilling-1223/S1-gesprochen-360.jpg`.
