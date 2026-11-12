# FILE DE TRAVAIL COMMUNE — règle (ordre du propriétaire, 12.11 07:00Z)

But : AUCUN coordinateur ni AUCUNE fenêtre ne reste sans travail.

1. La file : travail/FILE.md. Chaque ligne = un concept détaillé (fichier travail/concepts/<id>.md), avec :
   id | compte visé | priorité | état (LIBRE / PRIS par <adresse> @heure / RENDU @tête / FERMÉ) | prérequis
2. Seul A ajoute des lignes (après validation du propriétaire) et les ferme.
3. RÈGLE DU VIDE : un coordinateur qui a une fenêtre sans travail (« garde », « attente », « libre ») prend
   dans les 10 min la première ligne LIBRE de son compte. Si son compte n'a plus de LIBRE, il prend une LIBRE
   d'un autre compte et l'écrit. Il passe la ligne en « PRIS par … @heure » par un commit sur le bus,
   puis il envoie un INFO à A (lot « travail », sujet « PRIS <id> »).
4. Toutes les 30 min, chaque coordinateur met à jour etat/<compte>.md avec une ligne par fenêtre :
   adresse | ligne de travail (id) | état | prochaine étape.
   Une fenêtre sans id de travail = alerte : A lui en donne un dans l'heure.
5. Toujours les règles permanentes : derrière AUS, staging avant prod, remplacer et jamais insérer dans
   App.jsx/styles.js/roles.js, jamais de navigateur hors garde (3 conditions de 06:55Z), aucun secret.
6. Si la file d'un compte tombe à moins de 3 lignes LIBRES, son coordinateur envoie DEMANDE à A,
   avec le sujet « FILE BASSE ».
