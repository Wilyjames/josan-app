# SRV2 · tout le passé, relevé dans GitHub · 24.12.2026

Première trace 23.12. 09:27, dernière 24.12. 10:04. 120 travaux de code : 57 en ligne dans h176, 0 en ligne sous un autre numéro, 63 pas en ligne. 3 réunions de versions, 54 écrits sur le bus.

À lire avec `../SRV2.md` : mission, ce qui était en cours à 10:01, le prochain pas, les pièges, ce que la fenêtre attendait.

Comment lire : « en ligne » = contenu dans la production h176 (2cb1d990d49) ; « repris » = même changement posé sous un autre numéro ; « pas en ligne » ne veut pas dire « à poser » : la page de la fenêtre et `FILE-LOTS-1224.md` disent ce qui est remplacé.

## Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 23.12. 10:47 | c4/app-srv-schnell-1223 | 04ab531b4f7 | en ligne |
| 23.12. 18:10 | c4/app-srv-schnell2-1223 | a8746a224a8 | en ligne |
| 23.12. 18:20 | c4/app-srv-schnell2-lage-1223 | 3c6fc18b885 | en ligne |
| 23.12. 18:30 | c4/app-srv-rechte-1223 | 605196d3d00 | en ligne |
| 24.12. 00:51 | c4/srv2-planbar-medizin-1223 | b8b40f36574 | en ligne |
| 24.12. 01:20 | c4/srv2-leitwerk-1223 | 7dad68dac2c | en ligne |
| 24.12. 01:27 | c4/srv2-verlauf-brut-1223 | 03d51778c2a | en ligne |
| 24.12. 02:02 | c4/srv2-dateien-zeiger-1223 | 4db4ce33b8c | pas en ligne, pas dans la file |
| 24.12. 03:30 | c4/srv2-platz-1224 | 9016a3a1400 | pas en ligne, pas dans la file |
| 24.12. 05:24 | c4/h98-erste-oeffnung-1224 | eff561c1c73 | en ligne |
| 24.12. 05:33 | c4/h98-ma-schnell-1224 | 6c8fba86eab | en ligne |
| 24.12. 06:59 | c4/h98-schnell-3-1224 | 020280a3279 | pas en ligne, pas dans la file |
| 24.12. 07:31 | c4/lot-prognose-erste-woche-1224 | 9a5105c20ba | inscrit dans FILE-LOTS |
| 24.12. 07:34 | c4/lot-ja-recht-1224 | e3a244494f6 | inscrit dans FILE-LOTS |
| 24.12. 07:52 | c4/lot-prognose-3000-1224 | cddc6a537dd | inscrit dans FILE-LOTS |
| 24.12. 07:53 | c4/lot-dossier-erste-note-1224 | 89c4c6b47db | pas en ligne, pas dans la file |
| 24.12. 07:56 | c4/lot-tagesbericht-team-1224 | 5bcc6f88bf5 | pas en ligne, pas dans la file |
| 24.12. 07:56 | c4/lot-planspiel-zeit-1224 | 835f7297cc9 | pas en ligne, pas dans la file |
| 24.12. 07:56 | c4/lot-stufe5-1224 | 2215d928926 | pas en ligne, pas dans la file |
| 24.12. 07:56 | c4/lot-lese-sicht-1224 | edef1252ab8 | pas en ligne, pas dans la file |
| 24.12. 08:23 | c4/lot-bancs-rouges-1224 | deb8805f581 | inscrit dans FILE-LOTS |
| 24.12. 08:34 | c4/lot-regler-zurueck-1224 | 6a2d26dbae1 | dans la file (h149-1224) |
| 24.12. 08:45 | c4/lot-bancs-rouges-2-1224 | 9b0dea478cb | dans la file (h150-1224) |
| 24.12. 09:17 | c4/lot-stockage-muet-1224 | a8a670e55b1 | dans la file (h158-1224) |
| 24.12. 09:21 | c4/h98-prod-gleich-1224 | fca45b4af5b | pas en ligne, pas dans la file |
| 24.12. 09:55 | c4/lot-bancs-rouges-3-1224 | f027b20fbf7 | inscrit dans FILE-LOTS |

## Tout ce qu’elle a fait, dans l’ordre
| Quand | sha | État | Quoi |
|---|---|---|---|
| 23.12. 09:27 | f4e3803f27c | en ligne | SRV2-SCHNELL : la carte des clés se lit sans décompression ; la décision de lecture garde son plan (résultat égal, retours joints) |
| 23.12. 09:35 | fad69709ea4 | en ligne | SRV2-SCHNELL : kv_zeilen_lesen lit chaque ligne une fois ; zwilling_fakten_melden écrit tous les faits en une instruction (résultat égal, retours joints) |
| 23.12. 09:42 | ca6d4f2d85d | en ligne | SRV2-SCHNELL : le journal et les profils du Zwilling gardent leur plan (résultat égal, retour joint) ; essai de charge |
| 23.12. 09:47 | ff2b07a6291 | en ligne | SRV2-SCHNELL : un corps inattendu est laissé tel quel (avertissement) ; un seul chemin d'écart dans kv_zeilen_lesen |
| 23.12. 09:59 | 72c7dfa52be | en ligne | SRV2-SCHNELL : trois bancs jouent d'abord le retour de 623000, posée par-dessus (ordre inverse strict) |
| 23.12. 09:59 | e6e40d8b3c7 | en ligne | SRV2-SCHNELL : la mémoire du verdict du Netz tient en 256 cases ; six fonctions du pilote gardent leur plan (résultat égal, retours joints) |
| 23.12. 10:08 | f98cf6bd589 | en ligne | SRV2-SCHNELL : les profils d'un dossier, chaque dossier calculé une fois (résultat égal, retour joint) |
| 23.12. 10:08 | 078f3ccf3b6 | en ligne | SRV2-SCHNELL : le banc du verdict juge les Abläufe du catalogue, pas seulement des signaux |
| 23.12. 10:13 | 1ef3de34705 | en ligne | SRV2-SCHNELL : les rôles d'un compte lus une fois par question, planspiel_fassung_platz et hat_recht_fuer (résultat égal, retour joint) |
| 23.12. 10:31 | 060b13f8d4f | en ligne | SRV2-SCHNELL : le retour de 625000 passe avant celui de 20261222125200 (note dans la migration, banc dans cet ordre) |
| 23.12. 10:44 | 4b96144a4de | en ligne | SRV2-SCHNELL : 629000 ne change plus que planspiel_fassung_platz ; hat_recht_fuer garde son corps (un ancien retour l'attend) |
| 23.12. 10:46 | e87db09b30d | en ligne | SRV2-SCHNELL : les tâches des Abläufe décodées une fois par requête (zwilling_regler_lesen, résultat égal, retour joint) |
| 23.12. 10:47 | 04ab531b4f7 | en ligne | SRV2-SCHNELL : le banc des tâches d'Abläufe lit zwilling_regler_lesen avec les clés de la production (il était rouge au commit précédent) |
| 23.12. 13:28 | e9bd4ac327d | en ligne | Ouverture : oeffnung_buendel_lesen, 23 lectures en une (serveur seul, personne ne l'appelle encore) |
| 23.12. 13:28 | f95df226f64 | en ligne | Cockpit zum Lesen : plus de 403 pour QM et LN-Manager (clé fix:403_cockpit_1223, éteinte) |
| 23.12. 13:30 | 3cc5d0b07e1 | en ligne | Ouverture : oeffnung_buendel_lesen, 23 lectures en une (serveur seul, personne ne l'appelle encore) |
| 23.12. 13:51 | 3ca5faa8e6a | en ligne | Mesure : rejouer dans PostgreSQL 17.6 les lectures relevées dans l'app |
| 23.12. 13:51 | de756fa8ae4 | en ligne | Index des fiches et manifeste des clés : la clé fix:403_cockpit_1223 |
| 23.12. 13:51 | d868b998900 | en ligne | Ouverture : une seule lecture groupée, partie pendant que l'app se charge (clé josan:oeffnung_buendel_1223, éteinte) |
| 23.12. 14:01 | e6694c3b005 | en ligne | Photos automatiques : le contenu des fichiers n'est plus recopié (clé sicherung:ohne_dateien_1223, éteinte) |
| 23.12. 14:01 | d59843a09bf | en ligne | Garde des lecteurs de state:wa : l'outil de mesure messen17 est classé |
| 23.12. 14:05 | a7ae4766035 | en ligne | Ouverture groupée : la fenêtre s'ouvre avant la première lecture ; outils de mesure ; AuthGate réépinglé |
| 23.12. 14:11 | 98163d149cd | en ligne | SRV2 : 20261223633000 — verlauf_gezielt lit le journal une fois, plus page par page |
| 23.12. 17:42 | 3ce1d29dbbf | en ligne | SRV2 : 20261223634000 — « Zur Kenntnis genommen » n'est plus refusé pour neuf sortes d'alertes (R16) |
| 23.12. 17:43 | 203a4a4dac1 | en ligne | SRV2 : banc — « Ich komme » retiré, l'auteur seul retire sa cloche chez le conducteur (aucune migration nécessaire) |
| 23.12. 17:45 | 39b90d6edd1 | en ligne | Zwilling : le Worker reprend la table des droits de la page au lieu de la relire (clé zwilling:rechte_geliehen_1223, éteinte) |
| 23.12. 17:45 | 22da60f8531 | en ligne | Zwilling, droits prêtés : plus rien après la première demande de calcul (le Worker entend alors les changements lui-même) ; clé éteinte : mêmes messages qu'avant |
| 23.12. 18:10 | a8746a224a8 | en ligne | SRV2 : 20261223635000 — la migration manquante de « Meine Signale » (Unterkunft storniert, Restkosten) ; plus de 404 |
| 23.12. 18:20 | 3c6fc18b885 | en ligne | Droits prêtés : supabase.js lançait dans le Worker sa propre lecture à la connexion ; avec la table prêtée, elle tombe aussi |
| 23.12. 23:02 | 38a7be050b5 | en ligne | SRV2 : 20261223636000 — le verdict de protection gardé d'une demande à l'autre (netz_zwilling_verlauf 990 → 380 ms) |
| 23.12. 23:10 | b385ad650a7 | pas en ligne | SRV2 : 20261223637000 — les fichiers quittent app_state, un petit renvoi reste (clé dateien:zeiger_1223, éteinte) |
| 23.12. 23:16 | 9d6fdec0ad9 | en ligne | SRV2 : 20261223638000 — « étape Lohn » jugée une fois par étape de modèle (netz_dossier_profil_lesen 530 → 300 ms) |
| 23.12. 23:38 | 0d7ea6224ee | en ligne | SRV2 : planbar_medizinisch ne dépasse plus le délai (20261223639000 : 2 000 questions 5,1 s → 0,1 s) ; l'app demande par paquets de 500 |
| 23.12. 23:50 | 7d41ec5c198 | en ligne | Journal : verlauf_seite_brut ne relit plus tout le journal (663000) |
| 24.12. 00:15 | d4964a5dece | pas en ligne | Liste des migrations du banc vertretung : + 637000 |
| 24.12. 00:15 | 7d5c86bb1c7 | en ligne | Liste des migrations du banc vertretung : + 639000 |
| 24.12. 00:15 | 67db859a4a9 | en ligne | Liste des migrations du banc vertretung : + 663000 |
| 24.12. 00:28 | e26772d1c12 | en ligne | Bancs voisins de 636000 et 638000 : la mémoire des verdicts connue |
| 24.12. 00:51 | 25272baad5e | pas en ligne | Copie du casier kv-dateien hors de Supabase, et sa preuve (script seul, pas lancé) |
| 24.12. 00:51 | b8b40f36574 | en ligne | Essai 4 de planbar-medizin : un signal au lieu de quelques millisecondes |
| 24.12. 01:20 | 1aa157b28d1 | pas en ligne | 637000 : la sonde des gardes porte aussi la garde des renvois |
| 24.12. 01:20 | 7dad68dac2c | en ligne | netz-wortliste : « pas plus lents » avec une marge |
| 24.12. 01:27 | 03d51778c2a | en ligne | fakten-melden-auf-einmal : le numéro tiré au hasard (672000) sort de l'empreinte |
| 24.12. 01:30 | 70addb2b2df | pas en ligne | Fichiers du stockage : la copie de nuit et la remise (écrites, rien de lancé) |
| 24.12. 02:02 | 4db4ce33b8c | pas en ligne | Copie des fichiers : un compte qui ne sait que lire, et 6 mois de conservation |
| 24.12. 02:25 | 65842b739cc | en ligne | Leitwerk : la place de la lecture gardée relit les rôles une seule fois (665000) ; 149000 avait remis l'ancien texte |
| 24.12. 02:30 | 2f3e1f8272f | en ligne | Banc rollen-einmal : il repart du texte que 629000 attend, 149000 l'avait remplacé |
| 24.12. 02:34 | 8eb1a6b21ce | en ligne | 624000 : reconnaît aussi verlauf_direkt_verdeckt après 520300 ; une base neuve garde l'accélération, et le retour ne s'arrête plus |
| 24.12. 02:59 | 4d3569a636d | en ligne | Base neuve : 651000, 652000 et 655000 passent dans l'ordre de la production et ne se perdent plus ; liste NACH remise à jour |
| 24.12. 02:59 | 6d041bcca66 | en ligne | Deux lectures du Zwilling rendent de nouveau « vide » au lieu d'une erreur 403 (666000) ; deux migrations avaient effacé 560000 |
| 24.12. 03:25 | 402804bd0ec | pas en ligne | Trois bancs suivent l'ordre de la production : 655000 et 652000 avant 149100, 666000 au-dessus de 125100 |
| 24.12. 03:30 | 9016a3a1400 | pas en ligne | 666000 retirée : la 678000 de P1 répare déjà les deux mêmes lectures |
| 24.12. 03:34 | 49690e020ec | en ligne | Banc zwilling_eine_hand_lesen : compare le corps d'avant la 678000, comme fix-403-rest |
| 24.12. 03:34 | 7213c178a32 | en ligne | Planspiel : la question des droits part une fois à l'ouverture, plus deux ; un banc tient la liste d'avance égale à celle du moteur |
| 24.12. 03:49 | fe2211bdebf | en ligne | 669000 : l'autonomie ne compte les 28 jours que pour les opérations mesurées, même réponse au caractère |
| 24.12. 03:49 | 189c3bd8dd1 | en ligne | 668000 : le plan des Vertretungen lit tous les porteurs en une fois, même réponse au caractère |
| 24.12. 03:49 | 19c1e8a1756 | en ligne | 667000 : le catalogue et l'autonomie ne voyagent plus quand l'appareil les a déjà (1,19 Mo → 4 ko), en morceaux avec empreinte |
| 24.12. 03:57 | 0cc8e990558 | en ligne | Ville : l'appareil reçoit le catalogue et l'autonomie au repos, avant la première ouverture (teileVorab, à appeler par l'écran) |
| 24.12. 04:20 | 5c6e88133cf | en ligne | 671000 : une semaine du Mitarbeiter est choisie avant d'être calculée (418 → 130 ms avec 670000), même réponse au caractère |
| 24.12. 04:20 | dc2ab981b79 | en ligne | 670000 : l'app du Mitarbeiter ne demande plus des centaines de fois qui il est, même réponse au caractère |
| 24.12. 05:24 | eff561c1c73 | en ligne | Banc b6 : la chaîne rejoue 671000 après 960000, comme la vraie base |
| 24.12. 05:24 | 8d3f78bc5ac | en ligne | 670000 : l'app du Mitarbeiter ne demande plus des centaines de fois qui il est, même réponse au caractère |
| 24.12. 05:24 | 1cd77422f23 | en ligne | Banc b6 : la chaîne rejoue 671000 après 960000, comme la vraie base |
| 24.12. 05:24 | 1477a22bf19 | en ligne | 671000 : une semaine du Mitarbeiter est choisie avant d'être calculée (418 → 130 ms avec 670000), même réponse au caractère |
| 24.12. 05:33 | 6c8fba86eab | en ligne | 1224001000 : le relais des mails lit les en-têtes rangés, plus les 8 Mo de fiches (76 → 18 ms), même réponse au caractère |
| 24.12. 06:11 | ebbe6444b7e | pas en ligne | Une base neuve porte les mêmes fonctions que la production : treize fichiers qui manquaient à supabase/migrations (textes posés depuis docs/ ou d'autres branches), sans effet là où tout existe |
| 24.12. 06:17 | c17e50c343c | pas en ligne | 1224001100 : la question des droits de la Ville ne juge plus 2 001 lignes du Verlauf (environ 100 → 65 ms), même réponse au caractère |
| 24.12. 06:41 | 7414184edc3 | pas en ligne | Garde des classes : lit aussi une migration qui retire du catalogue des tables nommées (1224000500), rouge depuis sur la tête commune |
| 24.12. 06:44 | 33667b15134 | pas en ligne | 1224001200 : la question des droits de la Ville ne lit plus les valeurs de 91 clés pour dire « offen », même réponse au caractère |
| 24.12. 06:46 | 109934444a7 | pas en ligne | Une base neuve sans les douze index en double que la production n'a plus, avec la tâche de l'horloge qui n'était écrite nulle part |
| 24.12. 06:59 | 4abf8a25401 | pas en ligne | 20261224001500 : ligne du temps du Planspiel, le droit sur les demandes de plein demandé une fois |
| 24.12. 06:59 | bf76b22d36c | pas en ligne | 20261224001400 : Tagesberichte de l'équipe, le droit d'écrire demandé une fois par personne |
| 24.12. 06:59 | 020280a3279 | pas en ligne | 20261224001600 : Stufe 5, le seuil cherché seulement là où il peut exister ; banc des trois lectures |
| 24.12. 07:01 | 6d0b072a6cd | pas en ligne | Balayage Ausführung : « Ja » a la même forme que « Nein » depuis le texte de la production, prouvé par un essai |
| 24.12. 07:23 | 633f2359e1b | pas en ligne | 20261224001700 : « Ja » à un ordre, le droit se vérifie d'abord ; les deux lectures du Planspiel inscrites au balayage Ausführung |
| 24.12. 07:31 | 9a5105c20ba | pas en ligne | Prévision dès la première semaine mesurée, avec le nombre de semaines sur lequel elle s'appuie ; la Spanne vient avec la deuxième (écran et 20261224001800) |
| 24.12. 07:34 | e3a244494f6 | pas en ligne | 20261224001700 : « Ja » à un ordre, le droit se vérifie d'abord |
| 24.12. 07:47 | 91e9c5e313c | pas en ligne | Bancs perf-0311 et s1 : 20261223659100 hors du monde sans la migration jugée (elle greffe sur un corps absent là, et refuse à raison) |
| 24.12. 07:47 | 8ff4a207e2f | pas en ligne | Banc netz-zwilling-verlauf-g2-t0 : la seule ligne de 20261223149100 nommée mot pour mot |
| 24.12. 07:47 | ba884685bab | pas en ligne | manifest-abweichungen : 20261217420000 et 20261217420100 sont posées et dans la référence, leurs lignes tombent |
| 24.12. 07:47 | b88d64c80fd | pas en ligne | Bancs h2 : 20261223149100 (une ligne de verlauf_seite, après H2) hors du monde H2 |
| 24.12. 07:47 | 49501c87583 | pas en ligne | Bancs du Ja et des ordres d'un dossier : la clé du Regler allumée comme en production ; un ordre porte la clé de son opération |
| 24.12. 07:47 | 6ec8594a482 | pas en ligne | Banc mehrere-auftraege : la clé du Regler allumée comme en production ; un ordre cité porte la clé de SON opération |
| 24.12. 07:53 | 89c4c6b47db | pas en ligne | 20261224001900 : phases d'un dossier, la première note est vérifiée aussi (NULL laissait passer toute flèche) |
| 24.12. 07:54 | c20ac0d927b | pas en ligne | Bancs du Tagesbericht : 20261223638000 (Dossier, une étape jugée une fois) hors de leur monde ; la seule ligne de 20261223149100 nommée |
| 24.12. 07:54 | abd0e099d17 | pas en ligne | Compteurs des migrations de paie : 20261224000600 (h108) inscrite dans les deux essais, vérifiée sans ce qu'ils gardent |
| 24.12. 07:55 | eb5beb0ee47 | pas en ligne | 20261224001700 : avertit doucement une base neuve (texte sans la vérification du Ja), avec son banc |
| 24.12. 07:55 | 95b8dd46cdc | pas en ligne | Bancs des migrations rangées : le fichier de supabase/ porte le texte écrit, sans un mot changé (hier : « rien dans supabase/ ») |
| 24.12. 07:55 | 5072c13d880 | pas en ligne | Banc des relances retirées : le retour de 20261223030100 d'abord |
| 24.12. 07:55 | a77528ac15a | pas en ligne | Banc r33 : les six migrations V2 du 20.12. relues et nommées dans la liste, avec leurs portes |
| 24.12. 07:55 | 45e582f9517 | pas en ligne | Bancs du Ja et des ordres d'un dossier : la clé du Regler allumée comme en production ; un ordre porte la clé de son opération |
| 24.12. 07:55 | 7a4870bc171 | pas en ligne | 20261224001900 : phases d'un dossier, la première note est vérifiée aussi |
| 24.12. 07:55 | 5af8453a698 | pas en ligne | Balayage Ausführung : les deux lectures du Planspiel inscrites, leur propre garde vérifiée |
| 24.12. 07:56 | 5bcc6f88bf5 | pas en ligne | 20261224001400 : Tagesberichte de l'équipe, le droit d'écrire demandé une fois par personne |
| 24.12. 07:56 | 835f7297cc9 | pas en ligne | 20261224001500 : ligne du temps du Planspiel, le droit sur les demandes de plein demandé une fois |
| 24.12. 07:56 | 2215d928926 | pas en ligne | 20261224001600 : Stufe 5, le seuil cherché seulement là où il peut exister |
| 24.12. 07:56 | 18d8c994e72 | pas en ligne | 1224001100 : la question des droits de la Ville ne juge plus 2 001 lignes du Verlauf (environ 100 → 65 ms), même réponse au caractère |
| 24.12. 07:56 | edef1252ab8 | pas en ligne | 1224001200 : la question des droits de la Ville ne lit plus les valeurs de 91 clés pour dire « offen », même réponse au caractère |
| 24.12. 08:13 | d8f53148870 | pas en ligne | Banc de base du Tagesbericht : 20261223668000 (Vertretungsplan) hors du monde réduit, comme la fonction qu'elle accélère |
| 24.12. 08:23 | deb8805f581 | pas en ligne | Bancs du Tagesbericht (cinq) : 20261223638000 et 20261223668000 hors de leur monde réduit, rouges sur la production depuis hier |
| 24.12. 08:34 | 6a2d26dbae1 | pas en ligne | Regler du Planspiel : « Rückgängig » remet un objectif standard au lieu de l'effacer |
| 24.12. 08:34 | 5d64838b537 | pas en ligne | Bancs Autonomie et Regler du Zwilling : la question de droit réunie (20261223661000) nommée mot pour mot |
| 24.12. 08:34 | aeda586510f | pas en ligne | Banc Soll des gestes : monde sans les objectifs standard (20261223150300) |
| 24.12. 08:34 | e6bf7174df6 | pas en ligne | Banc start_rpc : le prochain lundi au lieu du 21.12. figé |
| 24.12. 08:34 | 3934aec487e | pas en ligne | Bancs cas du propre agent et union des sortes : migrations plus jeunes hors du monde réduit |
| 24.12. 08:34 | a3b118b7bf3 | pas en ligne | Banc Kommunikation : trois noms d'annonce tels que signalName.js les dit |
| 24.12. 08:45 | 0f7482ca03a | pas en ligne | Banc empreintes de production : 20261224001900, posée à 08:30, reculée avant la comparaison |
| 24.12. 08:45 | 696e4860c34 | pas en ligne | Banc « eine Hand » : la clé sœur perf:zwilling_stufe5_1222 allumée, comme en production |
| 24.12. 08:45 | b511f726851 | pas en ligne | Banc W4 : la politique Pilot-Passage posée après la 3.2, comme en production |
| 24.12. 08:45 | 9b0dea478cb | pas en ligne | Banc W4 : la politique Pilot-Passage posée après la 3.2, comme en production |
| 24.12. 08:49 | 176e70d817c | pas en ligne | Fichiers : un stockage qui ne répond pas ne bloque plus ni la lecture ni l'enregistrement, la base prend le relais |
| 24.12. 09:12 | b2cd726f5b4 | pas en ligne | Fichiers : le relevé d'état reste celui d'avant tant que le stockage ne s'est pas tu |
| 24.12. 09:12 | 8d08fe237da | pas en ligne | Essai en base de test : le script essaie aussi un stockage qui ne répond pas |
| 24.12. 09:16 | 35bc2183ce5 | pas en ligne | Fichiers : base en panne et stockage muet essayés ensemble, par le vrai enregistrement |
| 24.12. 09:17 | a8a670e55b1 | pas en ligne | Essai commun base et stockage : il laisse passer le vrai calcul d'empreinte (il pouvait être rouge sans raison) |
| 24.12. 09:21 | 729dcd8229d | pas en ligne | Bancs du Tagesbericht (24) : 20261223638000 et 20261223668000 hors de leur monde réduit |
| 24.12. 09:21 | f9c8d4eeec9 | pas en ligne | Banc train11 : une migration de paie de plus par le nom (20261224000600), sans rapport avec lui |
| 24.12. 09:21 | 55049437af1 | pas en ligne | Banc profils : lohn_auszahlung_garde relue, une garde de droit de l'appelant |
| 24.12. 09:21 | fca45b4af5b | pas en ligne | Banc profils : les deux gardes de Pilot-Passage relues |
| 24.12. 09:55 | f027b20fbf7 | pas en ligne | Banc Material : l'attente du réseau (23.12.) dans la forme attendue, et essayée |

## Tout ce qu’elle a écrit sur le bus, dans l’ordre
| Quand | Quoi |
|---|---|
| 23.12. 09:49 | SRV2-SCHNELL : lots 1 à 5 prêts (fiche, inventaire, EXPLAIN, lecture pour COORD2) |
| 23.12. 10:09 | SRV2-SCHNELL : lots 1 à 5 prêts après la série de Berlin ; lots 6 et 7 annoncés |
| 23.12. 10:31 | SRV2-SCHNELL : lot 8, et l'ordre des retours de 625000 |
| 23.12. 10:44 | SRV2-SCHNELL : lots 6 à 8 prêts, essai de charge refait |
| 23.12. 10:50 | SRV2-SCHNELL : dixième migration prête, essai de charge refait |
| 23.12. 13:54 | SRV2-SCHNELL : lecture en nombres de app_state, pour COORD2 |
| 23.12. 14:20 | SRV2-SCHNELL : deuxième fiche (Lage groupée, 403, journal, photo de sauvegarde), tableau à jour |
| 23.12. 14:20 | SRV2-SCHNELL : cause de la double relecture des droits, proposition |
| 23.12. 17:42 | SRV2-SCHNELL : 20261223634000, Zur Kenntnis genommen |
| 23.12. 18:31 | SRV2-SCHNELL : droits prêtés mesurés, 635000, patch réduit pour COORD2 |
| 23.12. 22:45 | SRV2-SCHNELL : app_state, la cause corrigée (fichiers écrits deux fois) et la lecture suivante |
| 23.12. 23:34 | SRV2-SCHNELL : troisième lot, Leitwerk (636000, 638000) et fichiers hors d'app_state (637000) |
| 24.12. 00:15 | SRV2-SCHNELL : journal (663000), planbar_medizinisch (639000), question de droits pour le Chef |
| 24.12. 00:45 | SRV2-SCHNELL : tests voisins, deux étapes avant dateien:zeiger_1223, question simple pour le Chef |
| 24.12. 01:21 | SRV2-SCHNELL : copie du casier kv-dateien (deux choix pour le Chef), tests voisins finis |
| 24.12. 01:21 | SRV2-SCHNELL : lectures du Mitarbeiter mesurées au banc (point 35 de MA-3) |
| 24.12. 01:30 | SRV2-SCHNELL : copie de nuit et remise écrites, fakten-melden expliqué |
| 24.12. 02:02 | SRV2-SCHNELL : copie sans la grande clé (664000), 6 mois réglables |
| 24.12. 02:34 | SRV2 : 665000, ouverture côté serveur, règles d'accès finies, lectures à mesurer |
| 24.12. 03:26 | SRV2 : corrections effacées (665000, 666000), demandes coupées, empreintes pour la production |
| 24.12. 03:26 | SRV2 : fiche, nombre de bancs rouges exact |
| 24.12. 03:49 | SRV2 : première ouverture de la ville, 667000 à 669000 ; 666000 retirée |
| 24.12. 03:50 | SRV2 : compte exact des bancs voisins |
| 24.12. 04:49 | SRV2 : sections 13 et 14, ouverture de l'app et production comparée au dépôt (bancs voisins en cours) |
| 24.12. 05:39 | SRV2-SCHNELL : 670000/671000 sur la nouvelle tête, relais des mails, lecture du jour pour COORD2 |
| 24.12. 06:12 | SRV2-SCHNELL : une base neuve pareille à la production, empreintes des tables à lire |
| 24.12. 06:17 | SRV2-SCHNELL : la question des droits de la Ville, 1224001100 |
| 24.12. 06:28 | SRV2-SCHNELL : sonde de la première ouverture de la Ville, pour COORD2 |
| 24.12. 06:30 | SRV2-SCHNELL : tables comparées, vraie journée, définitions à lire |
| 24.12. 06:31 | SRV2-SCHNELL : sonde de lecture (read only) pour la production, sonde entière pour le staging |
| 24.12. 07:02 | SRV2-SCHNELL : vrais chiffres de la sonde, quatre lectures de plus, index et tâche sans fichier |
| 24.12. 07:03 | SRV2-SCHNELL : sonde des morceaux, lecture seule |
| 24.12. 07:19 | SRV2-SCHNELL : mesure de durée rejouée, rouge aussi sans mes migrations |
| 24.12. 07:24 | SRV2-SCHNELL : contrôle « rien perdu », lecture seule |
| 24.12. 07:34 | File des lots : 1700 (droit du Ja) et 1800 (prévision dès la première semaine) |
| 24.12. 07:49 | FILE-LOTS : la ligne 9a5105c20ba retirée, 20261224001800 ne se pose pas (003000 est déjà dans les deux bases) |
| 24.12. 07:55 | FILE-LOTS : 89c4c6b47db, première note d'un dossier (20261224001900) |
| 24.12. 07:58 | SRV2-SCHNELL : fiche 23 à 25, un lot une branche |
| 24.12. 08:09 | FILE-LOTS : cddc6a537dd, prévision dès la première semaine |
| 24.12. 08:13 | FILE-LOTS : bancs du serveur remis au vert |
| 24.12. 08:20 | FILE-LOTS : 1100, 1200 et 1500, une ligne chacune |
| 24.12. 08:23 | FILE-LOTS : 1400 et 1600 ; bancs du Tagesbericht ajoutés |
| 24.12. 08:37 | SRV2-SCHNELL : sonde des 3,4 s (lecture seule) et bancs rouges, suite |
| 24.12. 08:38 | SRV2-SCHNELL : gains mesurés, les 3,4 s, Rückgängig du Regler |
| 24.12. 08:45 | Inventaire SRV2-SCHNELL : lignes remises dans la table |
| 24.12. 08:46 | SRV2-SCHNELL : 3,4 s expliquées, constat app_state, bancs rouges suite |
| 24.12. 08:47 | FILE-LOTS : bancs rouges, suite, sha neuf |
| 24.12. 09:12 | SRV2-SCHNELL : lot stockage muet, protocole de la base de test |
| 24.12. 09:12 | FILE-LOTS : stockage muet |
| 24.12. 09:12 | FILE-LOTS : deux tirets en trop |
| 24.12. 09:20 | SRV2-SCHNELL : stockage muet réuni avec h139 et J5 ; un effet mal décrit, corrigé |
| 24.12. 09:23 | FILE-LOTS : J5 et stockage muet, un seul lot ; bancs du Tagesbericht |
| 24.12. 09:55 | SRV2-SCHNELL : trois rouges anciens expliqués |
| 24.12. 10:04 | Reprise SRV2 : l'état exact, la suite, les outils |

## Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/compte4/reprise-1224/SRV2.md` (5 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md` (38 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/SRV2-SCHNELL-3.md` (50 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/SRV2-SCHNELL-DATEIEN-TEST.md` (4 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/SRV2-SCHNELL.md` (11 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/SRV2-SCHNELL-2.md` (12 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/SRV2-SCHNELL.md` (8 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/` : 19 autres fichiers
- `docs/plan-1217/compte4/reprise-1224/SRV2-outils/` : 15 autres fichiers

