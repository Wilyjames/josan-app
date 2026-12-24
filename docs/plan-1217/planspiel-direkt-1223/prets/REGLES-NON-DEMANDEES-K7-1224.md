# Règles du Zwilling que le Chef n'a pas demandées (K7, 24.12, 01:37, demandé par COORD4)

Cherché dans : la ville (planspielFassung, planspiel1215/host), Zwilling neu, Zwilling-Steuerung, la page de LOTS-VILLE (seite/), les migrations des 22 et 23.12 et le moteur du Netz (01.12).
Lu dans le code, pas joué à l'écran. « Source » = ce qui est écrit dans le fichier ou dans vos listes ; je n'ai pas les messages du Chef eux-mêmes.

## 1. Bloquent ou limitent quelque chose, aucune source du Chef trouvée
| N° | Règle | Ce qu'elle empêche | Où | Clé, en prod | Mon avis |
|---|---|---|---|---|---|
| 0 | Deux erreurs de suite : l'action retombe seule à « il propose » | l'Autopilot agit moins | aussetzen_1222 | éteinte | **RETIRÉE** (c4/h98-k7-1224) |
| 1 | Nombres de plus de 60 min : tous les gestes de l'Autopilot attendent « Neu lesen », **aussi « Bereich anhalten »** | changer un niveau, et surtout ARRÊTER | ville-autopilot/wache.js (ALT_MS), Lage.jsx, VilleAutopilot.jsx | planspiel:ville_autopilot_1222, an | **RETIRÉE** (463d64a1b87) : le blocage est parti, l'heure de la lecture reste |
| 2 | Niveau changé : plus aucune proposition sur cette action avant une mesure nouvelle (28 jours au plus) | une proposition, pas un geste : le niveau se change toujours à la main | ville-autopilot/aufstieg.js (« neu ») | la même | **RETIRÉE** (463d64a1b87) : les 28 jours du serveur décident |
| 3 | Un lit, un trajet ou un véhicule manque : « Plan senden » de la semaine n'est pas proposé après « In der App übernehmen » | envoyer le plan depuis cette feuille ; le Wochenplan, lui, envoie toujours | geste/vertrag.js (SPERRT), geste/uebersetzen.js (halten) | planspiel:fassung_geste_1223, an | **RETIRÉE** (463d64a1b87) : la feuille dit ce qui manque, « Plan senden » est toujours proposé |
| 4 | Le moteur du Netz : 25 actions et 10 cloches au plus par passage (15 min), 3 cloches au plus par personne et par jour ; le reste attend | l'arriéré part lentement | migrations 20261201001000 et 001600 (M9) | netz:motor_1201, an | **RESTE** (COORD4) : se règle dans la Steuerung |
| 5 | Un motif de 3 lettres au moins pour changer un niveau ou un réglage | rien ne s'enregistre sans texte ; le serveur refuse aussi | Einstellen.jsx, regeln.js, zwilling_stufe_loesen et les fonctions du Regler | ancienne Steuerung, an | **RETIRÉE** (463d64a1b87) : motif facultatif ; vide, le journal dit « Ohne Grund ». Aucune migration : le serveur l'accepte déjà |
| 6 | Pas de prévision avant 3 semaines lues | la prévision, pas un geste | optimum/prognose.js, migration 20261222188100 | planspiel:prognose_datiert_1223, an | **RESTE** (COORD4) : dit honnêtement qu'il manque des semaines |

## 2. Des seuils demandés, mais dont le NOMBRE est de nous
| Règle | Source | Nombre choisi par nous |
|---|---|---|
| Monter d'un niveau demande un historique mesuré ; « folgt dem Bereich » le vérifie aussi | concept V1, ch. 14 | niveau 3 : 10 exécutions, 1 sur 10 corrigée ; niveau 4 : 30, 1 sur 20, aucune erreur (20261213090000) |
| L'Autopilot de la page s'arrête quand les données sont vieilles, un humain le relance | contrat ligne 36, revue du Chef, contrôle 3 (autopilotWache.js) | 60 minutes |
| L'Autopilot de la page n'attribue seul ni personne, ni véhicule, ni lit ; « Abfahrt gesperrt » tant qu'une condition manque | audit du 23.12, moteur 9, contrôle 3 (seite/autopilot.js, nehmen.js) | aucun ; dans la Probe seulement |
| Un problème vu 3 jours en 4 semaines devient une Aufgabe | K23.7 | 3 et 28, dans l'Entscheid |

## 3. Limites techniques, pas des règles
40 réglages, 60 Schichten ou 300 points par envoi ; 200 ordres lus au plus (dit « mindestens ») ; attentes et relectures en secondes ou minutes ; un ordre exécuté par une seule session à la fois. Elles n'arrêtent aucun geste du Chef.

**Tranché par COORD4** : 1, 2, 3 et 5 retirées, 4 et 6 restent.
