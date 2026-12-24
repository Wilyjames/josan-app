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
Pas essayé : Ausgabe déposée avec photo, matériel au téléphone, pièces jointes du Postfach.
À savoir : le champ « Mitarbeiter » du Lohnabzug est un texte libre ; un nom mal écrit part tel quel dans la cloche du Lohn. Rien n'est retenu sans la décision du Lohn.

## Relecture : le 1er du mois précédent (Z4, 84078b3726a) : BON
- **Calcul**, chaque jour de 2020 à 2044, huit heures du jour (300 mois, 73 056 cas) : à l'heure de Berlin, l'app ajoute un seul jour, le 1er du mois précédent, et rien d'autre. Jamais une question que le serveur refuserait. Avant, ce jour manquait dans plus de la moitié des cas.
- **App montée**, novembre 2026, avec et sans la correction, trois personnes à surveiller : au travail le 01.11. avec un certificat valable : bloquée → plus bloquée. Au travail le 01.11. avec un certificat expiré le 20.10. : reste bloquée, seul le faux motif « +1 » part. Certificat expiré le 10.11. : reste bloquée.
- **Personne ne devient libérable à tort** : la correction pose seulement la question ; le serveur donne la réponse, jour par jour.
- Reste comme avant : un appareil dont l'horloge retarde, juste après minuit le 1er d'un mois, voit « Prüfung nicht möglich » jusqu'à la demande suivante. Bloqué, jamais libéré.
