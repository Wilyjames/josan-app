# A6 · Les gestes jamais cliqués : Kaution, Schlüssel, Protokoll, matériel, Klärung (24.12.2026)
Branche `c4/a6-gesten-1223` @ 1341fa8bcb8feb99aa7e318a32fa3ed98e2c2ea5, base `c4/next-tout-1223` @ e700281af1d. Sans clé, sans migration, aucun droit touché. App montée, clés de la production, données inventées, vrais clics, serveur en panne puis page rechargée. Pour la tête `c4/h98-essai-1224` @ 9ed1a0987f6, prendre `c4/a6-gesten-h98-1224` @ 0a63632a1d1 (même correction, sans conflit).

| Geste | Avant | Après |
|---|---|---|
| Kaution 1.500 €, double clic | **deux écritures, 3 000 €** | une écriture, 1 500 € |
| Protokoll d'entrée, double clic | deux protocoles | un |
| Formulaire Kaution rouvert | portait encore l'ancien montant, l'ancien motif et « einbehalten » | vide |
| « Lohnabzug vorschlagen » sans nom | « Kaution gebucht ✓ », la proposition disparaît | « Mitarbeiter für den Lohnabzug fehlt. », la saisie reste |
| Protokoll sans « Zustand » | refusé, mais la photo était déjà envoyée | refusé avant l'envoi |
| Schlüssel ausgeben et zurück, double clic | une écriture, puis un message d'erreur à tort | une écriture, sans erreur |
| Serveur en panne pendant la Kaution | gardée, part au retour | pareil |
| Ausgabe de matériel, double clic | juste : une sortie | pareil |
| Ausgabe sans Empfänger, puis serveur en panne | juste : refusée ; gardée, part au retour | pareil |
| « Entscheidung festhalten », serveur en panne puis page rechargée | juste : la décision reste, une seule fois | pareil |

Essais : 4 neufs (3 rouges avant) ; 2 523 voisins verts, 3 rouges, `r58-hote-architektur`, rouges aussi sans ma correction.
Essayé ensuite : voir « Double clic et réponse perdue ».
À savoir : le champ « Mitarbeiter » du Lohnabzug est un texte libre ; un nom mal écrit part tel quel dans la cloche du Lohn. Rien n'est retenu sans la décision du Lohn.

## Relecture : le 1er du mois précédent (Z4, 84078b3726a) : BON
- **Calcul**, chaque jour de 2020 à 2044, huit heures du jour (300 mois, 73 056 cas) : à l'heure de Berlin, l'app ajoute un seul jour, le 1er du mois précédent, et rien d'autre. Jamais une question que le serveur refuserait. Avant, ce jour manquait dans plus de la moitié des cas.
- **App montée**, novembre 2026, avec et sans la correction, trois personnes à surveiller : au travail le 01.11. avec un certificat valable : bloquée → plus bloquée. Au travail le 01.11. avec un certificat expiré le 20.10. : reste bloquée, seul le faux motif « +1 » part. Certificat expiré le 10.11. : reste bloquée.
- **Personne ne devient libérable à tort** : la correction pose seulement la question ; le serveur donne la réponse, jour par jour.
- Reste comme avant : un appareil dont l'horloge retarde, juste après minuit le 1er d'un mois, voit « Prüfung nicht möglich » jusqu'à la demande suivante. Bloqué, jamais libéré.

## Double clic et réponse perdue sur tout ce qui écrit de l'argent ou une pièce (suite du 24.12.)
Branche `c4/a6-gesten-h98-1224` @ 4bf06ac42cbf21964e2dbc5b269467fd3eb35f5d, base `c4/h98-essai-1224` @ 9ed1a0987f6. À prendre après 0a63632a1d1 : 25e6996f0342d4d176439a8da09baa43bbb11676, 35939edeadce382aae78ae6bc88f47d61d104726, 4bf06ac42cbf21964e2dbc5b269467fd3eb35f5d. Sans clé, sans migration, aucun droit touché.
« Réponse perdue » = le serveur a écrit, mais l'écran reçoit une erreur 503 et la personne reclique.

| Geste | Double clic | Réponse perdue, second clic |
|---|---|---|
| **Verlust buchen** (matériel perdu, Baustelle passée) | une perte (pas recliqué à l'écran) | **avant : deux pertes, stock 30 → 28. Après : une perte, 29** |
| **Rückgabe du Mitarbeiter**, au téléphone | une | **avant : 2 pièces notées deux fois. Après : une fois** |
| Kaution, Protokoll (corrigés en 0a63632a1d1) | une | une |
| Vorschuss du Mitarbeiter, au téléphone | une | une |
| Ereignis du Fuhrpark, avec son coût | une, message affiché deux fois | une |
| Kfz-Kosten | une, message affiché deux fois | une |
| Kostenposition de la Verwaltung | une | une |
| Ausgabe déposée avec photo | une ; sans photo, le bouton est fermé | rien n'est écrit tant que la photo n'est pas partie, puis une |

Lus dans le code seulement. Lohnabzug d'un Strafzettel : une seule proposition possible par Ereignis, la seconde est refusée. Clef unique du début à la fin : Schaden du Mitarbeiter, PSA-Ausgabe, Arbeitsunfall, Tankbeleg et Leistungsnachweis du Postfach, documents du véhicule. La photo du Postfach n'a pas de clef d'envoi : au pire un fichier en trop, jamais une ligne double.
Essais : 6 neufs verts ; Material 2 099 verts ; 148 fichiers voisins verts, dont `ma-04`, d'abord rouge sur l'ordre d'un champ, corrigé dans mon code et rejoué. Grande série complète : pas jouée.
Reste possible : si le premier envoi tourne encore au serveur quand le second part, le Verlust peut encore doubler. Il faudrait que la porte SQL `material_verlust_nachtraeglich` connaisse la clef.
