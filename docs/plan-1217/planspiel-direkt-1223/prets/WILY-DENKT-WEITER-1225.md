# Wily pense plus loin (S1, 25.12.2026)

Clé neuve `josan:wily_denkt_weiter_1225`, éteinte. Branche `c4/wily-eins-1225`. Aucune migration, aucune IA, aucun nouveau droit.

## 1. Après une carte exécutée : « Das kommt als Nächstes »

Chaque pas est une phrase que Wily connaît déjà : même carte, même droit, mêmes contrôles, même retour. Un pas n'apparaît que si sa carte passe à ce moment-là. Un bouton par pas, avec son effet ; « Alles machen » dès deux pas. Ce qui ne se reprend pas garde son propre « Ja ». Ce que la personne ne peut pas faire elle-même devient une Aufgabe pour l'équipe qui le peut.

| Ordre exécuté | Pas suivants |
|---|---|
| Krank, Urlaub, Schulung | un remplaçant nommé par jour de travail ; la personne sort de la Fahrt ; le lit libéré si l’absence le justifie ; rappel de l’attestation (Krank). Verwaltung : une Aufgabe pour l’Einsatzleitung |
| Sorti du plan, « kann nicht » | remplaçant, lit, Fahrt |
| Ajouté au plan | place dans une voiture, Fahrten du jour |
| Schaden, Panne | autre véhicule pour qui l'avait, Werkstatt-Termin, déclaration à l'assurance |
| Werkstatt, véhicule bloqué | autre véhicule, déjà choisi (« XX-UE 107 statt XX-UE 103 ») |
| Leistungsnachweis reçu | Aufgabe « Rechnung vorbereiten », rappel des Nachweise qui manquent encore |
| Nouvelle personne | invitation, formations, vêtements et protection, contrat et papiers |
| Personne qui part | matériel, véhicule, lit, accès |
| Lit réservé | envoyer l'adresse |
| Fahrt créée | annoncer le départ |
| Abweichung | mesure, message à l'Auftraggeber |
| Projet créé / terminé | besoin / matériel, dernière facture, lits et Fahrten |
| Commande de matériel | rappel de la livraison dans cinq jours |

## 2. À l'ouverture : ce que la personne aurait demandé

Existait : « … fertig vorbereitet » (S5, `zwilling:dossier_1225`), les choses de la Lage déjà prêtes avec leur bouton. Neuf : une ligne par question du métier, lue une fois ; où il n'y a rien, rien n'est écrit. L'ancien tableau du jour reste à un appui (« Der ganze Tag »).

| Métier | Questions |
|---|---|
| Geschäftsführung, Master | ce qui attend mon Ja ; ce qui expire ; ce qui a changé depuis hier |
| Einsatzleitung | postes vides demain ; changements du plan ; ce qui expire |
| Teamleitung | postes vides demain ; qui n'a pas confirmé ; changements |
| Projektmanager | postes vides demain ; projets qui finissent |
| Verwaltung | Anträge ouverts ; ce qui expire ; changements |
| Fuhrpark | TÜV et permis ; Werkstatt ; Schäden |
| Fahrgemeinschaft | Fahrten sans données ; Fahrten à revoir après le plan |
| Unterkunft | qui n'a pas de lit ; contrats qui finissent |
| Material | ce qui manque ; Rückgaben en retard |
| LN-Management | Nachweise qui manquent ; à contrôler |
| Lohn | heures qui manquent ; Vorschüsse |
| QM | Abweichungen en retard ; ce qui expire ; changements |
| Statistiker | Auslastung ; heures comparées |

## 3. Ce qui part tout seul, et Wily le raconte

Ce qui est réglé exprès à 4 part par le serveur, comme aujourd'hui (Leitstand). Neuf : à l'ouverture, une ligne « Was lief von selbst? » pour chaque métier, seulement s'il y a eu quelque chose. Planning et salaire : rien ne part seul par standard.

## Mesuré dans l'app montée

Personnes inventées, profil Master, base relue après chaque appui : Krank avec deux jours de travail → deux remplaçants, « Alles machen » écrit les deux dans le plan ; Werkstatt → l'autre véhicule est donné et l'ancien libéré ; LN → Aufgabe et rappel ; nouvelle personne → deux Aufgaben ; fin de projet → trois Aufgaben.

Par métier aussi : Einsatzleitung (Krank), Fuhrpark (Werkstatt, Schaden), QM (Abweichung → mesure et message à l’Auftraggeber), Verwaltung (Krank → Aufgaben, commande → rappel).

Pas mesuré jusqu’à la base : départ d’une personne, Fahrt créée, annonce du départ. Les phrases sont contrôlées par essai.

Images : `bilder-S1-WEITER/`.

## Trouvé en route

Une boucle sans fin dans le calcul du lundi (`montag`) : une date vide bloquait le programme. Corrigée aux six endroits. Un essai restait coincé depuis 14:40 à cause d'elle ; dans l'app je n'ai pas vu le cas.
