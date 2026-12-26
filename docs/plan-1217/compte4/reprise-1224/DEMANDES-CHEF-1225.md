# CE QUE LE CHEF A DEMANDÉ ET QUI N'EST PAS FINI · 25.12.2026, 09:35 (COORD)

Règle : une ligne ne sort d'ici qu'avec « en production » et sa preuve.

| Demande (jour, heure) | État vrai | Qui | Pour |
|---|---|---|---|
| Écrans cachés ou cassés par le CSS, tous les modules (24.12., redit le 25.12. 09:15) | les relevés prenaient le 22.12. comme référence : déjà changé ; refait contre le 17.12. | 10 fenêtres, ECRANS-REVENIR | tout de suite |
| Fonctions sans écran, audit et correction (24.12.) | 236 fichiers, 16 écrans ; CODES-SANS-ECRAN-1225 | par module | tout de suite |
| Changer de semaine et de date dans chaque module | LN : écran « Ausgabe · Rückgabe » enfoui depuis le 03.12. | LOTS-RESTES, puis tous | tout de suite |
| Réglage du Zwilling, tout relié (25.12. 09:03), accord donné 09:2x | S2 niveaux, Z1 délais, Z2 argent | S2, Z1, Z2 | 018200 à 018400 |
| Wily comprend tout et fait tous les ordres | 79 ordres joués sur 406 ; 34 % juste sur phrases jamais vues sans IA | S2, S1, Z0, MA-1 | en cours |
| Concept 1 et 2 à 100 % | dossier : 8 essais sur 10 | SMART-2, SMART-3 | 48 |
| Ultra premium partout, polices, menus | Smart et ville faits (47) ; reste par module | MAQUETTE, CSS-BUERO | après les écrans |
| Premium au téléphone, badge 99+ | carte faite (47) ; badges non | MA-TELEFON | 48 |
| Micro | dictée du Chat en ligne ; ville : FONCTIONS-2, prêt | FONCTIONS-2 | 48 |
| App en allemand seulement | accident gardé dans la langue de la personne | MA-3 | 48 |
| Train 47 en production | listes en cours | COORD | aujourd'hui |

## Éteint ou pas posé en production
Migrations du code absentes : 15. Six (20261220700100 à 700600) sont déjà en base sous un autre nom. Les autres : interdites ou en attente (016200, 017200 : Ersatz au serveur ; 016800, 017100 : pièces hors de la base ; 030000, 030100, 631100, 506321, 001300).
Clés récentes éteintes : 29 sur 2 109.

## État à 11:18 (COORD)
| Demande | État vrai | Preuve ou manque |
|---|---|---|
| Train 47 en production | **fait** | 10:41, POSE-47-1225.md |
| Écrans remis, tous les modules | **en production, 11:30 (train 48)** | 261 ouvertures d’écran, 0 faute ; tableau dans ECRANS-REVENIR-1225.md |
| Changer de semaine dans chaque module | LN et Kraftstoff **en production** ; Material et les autres modules en cours | A4 et FONCTIONS-2, train 50 |
| Réglages : délais | **en production** | 018200, 018300 |
| Réglages : consommation des voitures 8 → 8,5 | **en production** | 018400, 65 pleins, 8 voitures ; Rückgängig dans l'écran avec le 49 |
| Réglages : niveaux | **en production, 11:23** | 018900 : 89 et 32 → 3 et 28, paie jamais au-dessus de 3 |
| Onglets des droits rouverts (Stammdaten) | **en production** | clé stamm:rechte_zu éteinte |
| Coûts de paie août à décembre | **recalculés en production** | 11:00, cinq mois, 0 erreur |
| Wily fait les ordres | Mitarbeiter 59/59, Teamleiter 60/60, bureau 350/409 | joué ou prouvé hors production ; part avec le 48 et le 49 |
| Wily comprend sans IA | 28 à 30 % sur 176 phrases neuves | nouvelle méthode donnée à MA-1 |
- 12:33 « Il n'y a plus le Vollbild modus dans le Zwilling » → cause trouvée, LOTS-VILLE le remet, 51.
- 12:35 « Comment on utilise le moteur inversé ? » → expliqué : moteur « Woche » (Wochenziel) dans la ville.
- 12:45 « le truc inversé est très mal fait… même pas un peu compréhensif. Comment tu peux appeler ça Woche ? » → JUMEAU-1 le refait maintenant : nom « Ziel », trois temps (question, étapes, un bouton) ; JUMEAU-3 passe les huit autres moteurs au même test.

## 13:18 et 13:30 · Planification et salaire : des recommandations, jamais automatiquement ; seule l'Einsatzleitung planifie
- **En ligne test et production 13:35** : clé `planung:nur_einsatzleitung_1225`, migrations 20261224019800 et 019900 (c4/zug52-stand-1318, 7e859dfed46), banc 5/5, inverses.
- Mesuré en production : 198 Abläufe bornés à « proposition, attend un Ja » ; 432 réglages descendus à 3 (l'avant est dans zwilling_regler_verlauf) ; 0 peut encore partir seul ; personne ne peut les remonter. Rien de planifié n'était jamais parti seul.
- `autopilot:plan_1214` et `autopilot:res_1214` éteintes test et production (13:20).
- **Changement de droits** : Ja, Nein, Rückgängig d'une proposition de planification = Einsatzleitung et Administrator (7 comptes) ; les 14 autres comptes du bureau lisent « Das entscheidet: Einsatzleitung. » Paie : qui dit Ja ne change pas.
- **Pas encore fait** : planifier à la main dans les écrans (A5, clé `planung:hand_nur_einsatzleitung_1225`, livrée éteinte, tableau des gestes par profil avant d'allumer).
- Règle pour toutes les fenêtres : aucun texte « wird automatisch … » ni délai de 24 h pour un geste de planning ou de paie.

## 14:10 · Wily doit faire tous les Aufträge de son répertoire, toutes ses phrases, et bien plus ; relancer tout ce qui s'est arrêté
Plan et partage : WILY-ALLE-AUFTRAEGE-1225.md. Fenêtres relancées : A1 (disque vidé, machine neuve), Z1, Z2, A4, K7, S5, SMART-1.

## 14:33 · « Où en est le concept Smart et Wily et leur intégration avec le Zwilling ? »
- Dix essais du dossier : 9/10 sur le train 49, le dixième vert avec cfab7fdaae2 (en production depuis). Pas encore rejoués ensemble sur le 52 ou le 53, ni avec la clé planning : demandé à Z4, avec une ligne par V1 à V10.
- Wily, examen neuf de Z0 (14:30, 176 phrases, sans IA) : 37 % juste, 2 cartes dangereuses. But 95 %.
- Train 53 retenu : grande série 14 269 verts, 12 rouges (S1 : Fuhrpark « ab Montag », rouge aussi dans le 52 en production ; A6 : verwaltung-kurz ; LOTS-RESTES : français visible, s5-lohnauto ; COORD : paquet lohn-server).

## 14:55 et 14:56 · Deux corrections du Chef (elles priment sur 13:18 et 13:30 tels que nous les avions lus)
- « Il doit pouvoir tout faire, du planning et du salaire, mais il faut qu'on le lui demande. Et il faut laisser aussi la possibilité de pouvoir les paramétrer dans tous les modes, même automatique. […] de façon standard, il ne doit rien faire automatiquement. »
- « Pourquoi tu leur enlèves ces droits alors que c'est leur travail ? » → on n'enlève à personne les droits de son travail. `planung:hand_nur_einsatzleitung_1225` est abandonnée.
- **Fait, test et production, 14:59** : 20261224020700 (3 = standard, 4 réglé exprès vaut, paie comprise) et 20261224020800 (le Ja revient aux métiers). Mesuré en production : 0 peut partir seul aujourd'hui ; Ja lit et véhicule : tous les comptes comme avant 13:35 ; réglable jusqu'à 4.
- App : dans le 53 @ 3b294296794. Les essais de la règle retirée sont rouges : S1, SMART-2, JUMEAU-1, FONCTIONS-1 les récrivent. **Aucune fenêtre ne ferme plus un bouton à un métier au nom de la planification.**

## 15:06 · « Et le Zwilling ? Fautes réparées ? 100 % ? Moteurs optimisés ? Calculs bons ? Fait-il vraiment ce qu'il doit faire ? »
- Mesuré en production 15:05 : horloges sans panne sur 24 h ; 109 ordres exécutés seuls depuis le 21.12., 3 en erreur ; 69 « faellig » du 21.12. sont des restes déjà faits par un ordre plus récent (JUMEAU-2 les ferme, sans message) ; première nuit au serveur : 26.12., 02:00 (0 lauf jusqu'ici) ; prévision : 3 valeurs écrites, exactitude pas mesurable.
- Preuve des calculs, moteur par moteur, contre un calcul à part : JUMEAU-3, MOTEURS-PREUVE-1225.md. Agit-il vraiment : JUMEAU-2, ZWILLING-AGIT-1225.md.

## 15:10 et 15:15 · « Il faut l'entraîner, à chaque fois, lui dire comment il doit répondre », « sans IA », « corriger ses erreurs, lui apprendre à faire ce qu'il doit faire »
- MA-1 : entraînement en continu du lecteur sans IA, WILY-TRAINING-1225.md. SMART-4 : « Falsch verstanden? » sous chaque réponse, écran « Wily trainieren ». A5 : wily_lernt est vide en production, vérifier que les phrases arrivent. Z0 : examen après chaque passage, verdict pour la clé du lecteur.

## 15:20 · « Optimiser les 9 moteurs, ultra performants, précis, justes ; animations en temps réel, jamais interrompues, un feeling réel »
- Cause lue (teile/c3-bild.js) : étapes de 2,8 s avec carte refaite, arrêt à l'ouverture d'une fenêtre ou d'une maison, « Jetzt » qui se fige.
- JUMEAU-1 : scène continue à l'heure réelle, mesure images par seconde et arrêts, vidéo avant/après. MAQUETTE : le mouvement. JUMEAU-3 : Fristen, Wirkung, Machbarkeit, Ziel, Empfehlung. SMART-3 : Absicherung, Mehrkosten, Autopilot, Erfahrung. MOTEURS-PREUVE-1225.md.

## 15:20 et 15:25 · Deux ordres
- « C'est toi qui dois t'occuper de cet entraînement continu, jusqu'à arriver à 95 % » → **COORD conduit l'entraînement de Wily** ; MA-1 et Z0 fournissent phrases, étiquettes et examens.
- « La cause est peut-être dans le concept. […] une animation comme une vidéo […] quand le curseur du temps passe, on voit en temps réel exactement ce qui est en train de se passer » → nouveau concept : ZEITFILM-1225.md.

## 15:30 · « Voir tout ce qui se passe en temps réel dans l'application, tous les profils, même au niveau des métadonnées, dans le jumeau »
- Concept et partage dans ZEITFILM-1225.md, « Le direct » : Z1 (courant au serveur), SMART-2 (bande Live), JUMEAU-1 (dans le film).

## 16:01 · « Continue de l'entraîner. […] ultra performant. […] Il doit pouvoir faire même des choses qu'on ne lui demande pas. »
- Entraînement : COORD continue (WILY-TRAINING-1225.md), 20,5 → 74,4 % au passage 3.
- « Même ce qu'on ne lui demande pas » : ① les Aufträge qui n'existent pas encore se construisent (FEHLT-1225.md) ; ② Wily pense plus loin : il dit de lui-même ce qui manque, ce qui vient, le pas suivant déjà préparé, et fait seul ce qui est réglé à 4. Planning et salaire : sur demande par standard, seul seulement si réglé exprès (Chef, 14:55).

## 16:17 · « L'animation doit représenter un événement réel qui se passe en temps réel sur l'application. Ça ne doit pas être des animations inventées. L'animation doit correspondre à ce qui se passe en temps réel dans toute l'application. »
- Règle du film, ajoutée à ZEITFILM-1225.md : aucun mouvement sans donnée réelle derrière.

## 16:37 · « Continue d'entraîner Willy, il doit être ultra méga puissant, ultra méga excellent, ultra méga performant dans les réponses aux questions et même dans la façon de faire les aufträge »
- COORD mesure désormais trois choses à chaque passage : le bon ordre, la bonne réponse aux QUESTIONS (valeur juste, S5), la façon de faire (valeurs lues, rien redemandé, peu d'appuis). S2 relève la qualité des 100 réponses les plus utiles.

## 16:39 à 17:20 (COORD)
- 16:39 « Hotfix, l'app n'est pas utilisable » : WLAN faible du téléphone, serveur sans erreur ; l'app demande trop (370 à 670 demandes par minute) et ne montre pas sa copie. → MA-TELEFON (copie), LOTS-VILLE (moins de demandes).
- 16:44 « de la dispo on doit pouvoir mettre une photo en pièce jointe » (Alle Mitarbeiter) → fait, train 53c.
- 17:02 « Willy très médiocre, surtout le micro ; il faut télécharger avant ; le 27 décembre il ouvre le plan au lieu de répondre » → jour : fait, 53c ; micro, téléchargement : FONCTIONS-2 ; répondre d'abord, ville comprise : S2.
- 17:06 « Willy c'est un homme, parfois une voix de femme ; conversation pas fluide ; le texte écrit est 1000 fois différent » → FONCTIONS-2.
- 17:12 et 17:15 « Frag Wily dans Team côté Disposition, liens vers le Zwilling, tous les profils, plus poussé et premium, donner les Aufträge, tout ce que Smart et Wily savent faire » → CSS-BUERO, SMART-1 (team:wily_dispo_1225).
- 17:18 et 17:20 « un concept pour intégrer Team dans le Zwilling », « tu dois intégrer Team dans le Zwilling » → MAQUETTE (concept), JUMEAU-2 (construction, zwilling:team_1225, migrations 022600, 022700).
- Production : train 53 à 17:00:44. Allumées : angaben, angekuendigt, konflikt_weg, ln_anfordern, alle_tueren, aufbewahrung, plan_ersetzt_ungelesen, server_rappel, autopilot:plan_1214 et res_1214 (n'agissent seuls que si quelqu'un choisit 4). Les 69 « faellig » : 0 reste.
- 18:41 « La voix peut sortir de la maison je n ai rien interdit » → wily-hoeren posée test et production, josan:ohr_server_1225 allumée test et production à 18:48. Seul le son sort, la liste des noms n'est pas transmise. Suite FONCTIONS-2.
- Train 54 en production à 19:12:40 (94d6a23a12a). Migrations 022000, 022100, 022300, 022400, 022500 : test 17:31, production 19:05. Fonctions lohnkosten-rechnen, zwilling-ersatz, zwilling-nacht reposées. Allumées : stimme_bereit, nur_mann, gespraech_fluss, wily_trainieren, wily_denkt_weiter, kachel_fuhrpark_ganz (19:14). live_1225 attend le lot 62 (train 55).
- **~19:51** « Cest toi qui doit faire lentrainemnt » → COORD entraîne lui-même le lecteur de Wily (professeur en cours, 74 565 phrases, examen de 4 753 phrases jamais apprises). MA-1 ne touche plus aux poids.
- Train 55 : retenu 25 min par le contrôle de démarrage. Les liens reçus par mail (mot de passe oublié) ne connectaient plus dans cette version ; corrigé (fccaf61f0d4), jamais arrivé en production.
- **Train 55 en production à 21:01:30** (826b9c289ed). 254 écrans, 16 profils, 0 faute. Migrations 022600, 022700, 022800 : production 20:54. Fonctions zwilling-ersatz, zwilling-nacht, lohnkosten-rechnen reposées. Allumées : zwilling:live_1225, team:wily_buero_1225, netz:lese_sammler_1225. Éteinte : team:wily_aus_chat_1225 (SMART-4 répare les noms dans les groupes créés à la main).
- Train 56 : base c4/zug56-stand-2105 (réseau très faible, photo chez un seul Mitarbeiter et Sakra-Kanal, paie réglable, Live du serveur, un seul lecteur du plan). Attend S1 et la page de LOTS-VILLE.
- **Hotfix zug55e-1225 en production à 22:12:11** (cf5ca7680b1) : une Baustelle avec une parenthèse dans son nom rendait Wily muet. Possible dès 19:12 (une partie du bureau), pour tous dès 21:01. Dit au Chef.
- **~22:21** « Quest ce que je t ai demandè de faire que u n a pas encore fait er qui n es pas en prod? » → répondu à 22:25, clés de production relues. Train 56 : réseau faible, Frag Wily complet, Wily depuis le chat, photo à une personne, paie réglable, Wily répond d'abord. Train 57 : Team dans le Zwilling, film, moteurs, nouveaux Aufträge. Pas fini : 95 %, micro prouvé, Aufträge manquants, premium et changement de semaine module par module.
- Train 56 : 108e83f7139, pose sur le test commencée à 22:28. Défaut « motif d'une autre personne » (A6) : réparation à part, c4/a6-motiv-1225.
- **~22:33** « Dans le jumeaux comme tout 3st en live et que rien ne se passe..tt semble etre immobile..je pense quon doit pouvoir egalement voir ce qui s est passé les 5 dernieres heures », « Sur le live on doit pouvoir rentrer sur öes 5 derniere heures » → bouton « Letzte 5 Stunden » : bande Live (SMART-2, c4/smart2-live5-1225), ville (JUMEAU-1, page par LOTS-VILLE). Mesuré en production : 24 lignes au journal de 17 à 22 h, 18 de 21 à 22 h, 1 à 2 par heure avant.
- Changer de semaine par module : relu, réparations 75977d14d57, 4d51768bb0c, 1a8840e918d, be83b40b06f en production ; joué surtout en Administrator.
- **Train 56 en production à 22:52:37** (6927c92fb0a). 254 écrans, 16 profils, 0 faute. Migrations 021100, 022900 : production 22:43. Fonctions zwilling-ersatz, zwilling-nacht, lohnkosten-rechnen reposées 22:54 (401). Allumées test et production 22:54 : netz:letzter_stand_1225, team:wily_aus_chat_1225.
- **~22:49** « mets le train 57 en prod dès que c'est vert » → 57 : Team dans le Zwilling, film, « Letzte 5 Stunden » (Live), motif d'une autre personne, Wily jamais muet, « du » dans le chat. Attend une page corrigée (Autopilot « Nichts wartet auf dich » pendant la lecture).
- **~22:59** « mets le train 58 en prod dès que c'est vert » → 58 : Wily réuni (S5), page suivante de la ville avec « Letzte 5 Stunden », saut à la minute (SMART-2 073fa16ea01 avec JUMEAU-1 f95ffc89e9d), Nachricht en double, adresses inconnues, migrations 023000 et 023100. Part après le 57.
- **~23:11** « allume Team dans le jumeau dès que le 57 est en prod » → zwilling:team_1225 ; allumée au test 23:16, production avec le 57.
- **~23:17** « allume les 5 dernières heures dès que le 58 est en prod » → Live : arrive avec le 57 ; ville : page du 58, sans clé.
- **~23:18** « allume l'animation dès qu'elle ne saccade plus au téléphone » → zwilling:zeitfilm_1225, quand la mesure à 390 (processeur ÷ 4) donne ≥ 50 images/s et aucun arrêt de plus de 200 ms, trois fois. LOTS-VILLE et JUMEAU-1.
- **~23:19** « allume le nouveau lecteur de Wily dès qu'il est prêt » → josan:wily_trainiert_1225 (« buero », puis « an »). Prêt = le nouveau modèle bat celui d'aujourd'hui à l'examen jamais appris, ne remplace aucune carte juste, n'ouvre aucune carte qui efface, annule, bloque ou paie sans que la phrase le demande, et Z0 l'a jugé dans l'app montée.
- **Train 57 en production à 23:40:01** (ee99bffd06b), 254 écrans, 0 faute, sans migration. `zwilling:team_1225` allumée test 23:16, production 23:41 (ordre du Chef). « Letzte 5 Stunden » du Live en ligne.
- Hotfix 57b en préparation : 53 fichiers demandés ensemble au repos bouchaient la liaison (A5, 100 s sans réponse au banc) ; Wily du chat tirait 5 Mo sur le téléphone ; le micro du serveur prenait l'allemand avec accent pour du français (FONCTIONS-2, 33 sur 60).

## 26.12.
- 00:05 : 57b en production (8a35a5a829c), réseau faible.
- 00:33 : **train 58 en production** (d8d296aca25, base e4d3d71ba7a). Test : 254 écrans, 0 faute ; 1 289 essais verts. « Letzte 5 Stunden » dans la ville : page servie identique au code. `planung:bester_plan_woche_1225` allumée au test et en production.
- Train 59, liste fermée : Wily réuni (S5) avec A1 2003bae931b, MA-1 8e0d0ab1773 (jugé bon par Z0 : allumer josan:wily_trainiert_1225 « buero » puis « an »), MA-3 e3763a0ebc7, SMART-1 3728da4f4eb, Z0 (prochain vert) ; JUMEAU-2 81deb9eab94 ; page LOTS-VILLE ; migration 20261224023000.
- 00:41 / 01:07 : **KW 53 en production** depuis le classeur du Chef (15 Kästen, 105 Schichten ; 441 cases comparées, 0 écart) ; deux fiches neuves sur son ordre ; aucune cloche. Outils : scripts/dispo/woche-ersetzen-tabellen.mjs (année corrigée), scripts/stammdaten/fichen-anlegen.mjs (branche c4/zug60).
- ~01:28 : **train 59 en production** (d5264032e3c) : micro (appareil d'abord), wily-hoeren reposée test+production, réseau lent, JUMEAU-2. Test : 254 écrans, 0 faute.
- Train 60 : K7 721531a43d4 réuni ; attend S5 (~01:45), page LOTS-VILLE, migration 20261224023000. Train 61 : Z2 810a9cad49a, accents (FONCTIONS-2), A5.
- 02:32 : **train 60 en production** (2668c5c7aa3, tête 2eeb92ec705 de c4/zug60-stand-0145 : base des trains suivants) : Wily réuni (S5 c73089a54cd), K7 721531a43d4 + A5 15ed32a9ab3 (démarrage), page LOTS-VILLE b61c73f4a62. Migration 20261224023000 posée test + production. Test : 254 écrans, 0 faute. **`josan:wily_trainiert_1225` = « an » au test et en production.** Connu : à 400 kbit/s, Unterkunft juste après l'ouverture 14 → 55 s, A5 répare, sort seul derrière.
- Train 61 (S5 réunit) : K7 e8388188b1a, S2 9748b2da765, SMART-1 d9233769cdb, Z3 84569de6d41, SMART-4 3244f1c9aa0, A1, Z2, Z0 ; à part LOTS-RESTES 98b46a72eb6. Droits tranchés par COORD : bureau avec sa fiche meldet SES Arbeitsunfälle (20261226010000) ; Sakra écrit dans son Sakra-Kanal (20261226010100, sauf mot écrit contraire du Chef) ; Wily dit ce que l'écran montre (Einsatzleitung : Stundenzettel, Unterschriften ; QM : Arbeitsunfälle).
- Z0 passage 12 : 55 sur 80 questions de direction, sans IA (69 %).
- 02:36–02:45 : le Chef redemande la relecture clés / migrations / fonctions (base : train 60). **0 migration oubliée, 0 clé finie éteinte, 55 clés éteintes avec leur raison.** Une fonction en retard trouvée par `--pruefen` : `zwilling-nacht` (rechner.gen.js), refaite, posée au test (un jour rejoué, bon) et en production 02:43. **À partir de maintenant, avant chaque pose : les quatre `*-buendel-1224.mjs --pruefen`.** Base des trains : c4/zug60 046d50f81a29.
- Train suivant : JUMEAU-1 app 5c1a8bcd231 (dedans), page c5f7725390b par LOTS-VILLE ; A5 (Unterkunft lente) ; LOTS-RESTES ; SMART-4 ; S5 réunit le reste.

## 26.12., 03:12–03:25 · le Chef : « oui » aux fichiers ; « Synchronise toi avec tes fenetres et donne leur le prochain schritt »
- Fichiers : 20261224016800, 017100 et `dateien-auslagern` posées test + production. Test : 88 pièces identiques, aller, retour, aller. Production : relues, **pas encore sorties** (K7 prouve chaque lecteur, FONCTIONS-1 les mails et Lexoffice au banc).
- `lohn:vertrag_anteilig_1223` : oui si rien ne dérange → A6 le prouve. `notifications:purge_gelesen_1216` et `verlauf:personendaten_ohne_wert_1223` : dérangent (effacent ou enlèvent), restent éteintes tant que le Chef ne redit pas oui. `speicher:platz_1225` : marche déjà sans clé.
- **Base de tous : c4/zug61-stand-0250. S5 seul réunit le 62 ; LOTS-VILLE seul réunit la page.**

| fenêtre | prochain pas |
|---|---|
| S5 | réunion du 62 | 
| LOTS-VILLE | page réunie (03:25), « Live vollständig » faux |
| JUMEAU-1 | derniers arrêts du film, trois mesures au test |
| JUMEAU-2 | essais rouges anciens de la page |
| JUMEAU-3 | Machbarkeit sous 200 ms, puis le régleur |
| K7 | lecteurs de fichiers et renvoi |
| FONCTIONS-1 | ln-mail et Lexoffice : la pièce par le stockage (banc) |
| FONCTIONS-2 | accents, bruit |
| A1 | sa réunion avec S5, grande passe |
| A4 | mesure sur la tête de S5 |
| A5 | 3,1 Mo du démarrage |
| A6 | lohn:vertrag_anteilig, preuve |
| MA-1 | l'hésitation du lecteur, chargement au téléphone lent |
| MA-3 | phrases Teamleiter, Sakra, Mitarbeiter |
| MA-TELEFON | app Mitarbeiter 390 et 360 |
| S1 | conversations suivies |
| S2 | argent : Wily = l'écran |
| SMART-1 | 25 cartes fausses |
| SMART-2 | Team sait tout ce que Smart et Wily savent |
| SMART-3 | vitesse au clic |
| SMART-4 | Sakra-Kanal, 30 phrases Mitarbeiter |
| Z0 | tête pour S5, passage 13, jugement des poids |
| Z1 | tranches de la nuit, lecture 07:40 |
| Z2 | Sperrpause |
| Z3 | réseau coupé ou lent |
| Z4 | temps réel, tous profils |
| CSS-BUERO | ronde de photos |
| LOTS-RESTES | Arbeitsunfall du bureau (20261226010000) |
- ~03:25 : le Chef dit NON : `notifications:purge_gelesen_1216` et `verlauf:personendaten_ohne_wert_1223` restent éteintes. Refusées, ne plus redemander.
- 03:19 : **train 61 en production** (7b6abcc3464, tête 51f14caea47) : Unterkunft au réseau faible 55 → 13 s, Lage plus calme. Test : 254 écrans, 0 faute.
- 03:33 : 20261224023200 (la nuit enchaînée, Z1) posée test + production ; test : sept jours en 12 s.
- 03:50 : **train 62 en contrôle** (c4/zug62-stand-0350) : S5 e18c2a09b3c, A5 da3c973382e, Z1 1697de59558, A6 e4df92b94a9, FONCTIONS-1 9792717f52a, MAQUETTE dea47103023, MA-TELEFON 6b6d8e868e7. Fonctions à reposer avec lui : lohnkosten-rechnen, zwilling-nacht, zwilling-ersatz, ks-schaetz-waechter, ln-mail, lexoffice-tankbeleg. Puis clé `lohn:vertrag_anteilig_1223` (A6 : rien ne bouge avant janvier 2027).
- 20261226010200 (K7) : lue, attend le « oui » du Chef ; aucune pièce ne sort de la base en production avant.
- Lecteur neuf 27d948a492a (c4/coord-leser-1226) : 77,0 → 81,2 % en premier ; attend le jugement de Z0.
- 04:05 : train 62 RETENU, ni au test ni en production. Z2 a compté 25 mauvaises cartes sur 800 phrases dans e18c2a09b3c et les corrige. Réparé en attendant : « Frag Wily » sans réseau garde ses lectures (ma-leicht 20/20). Ajouté : FONCTIONS-2 ab05a125fdb (accents, 159 essais verts). Tête e29d64ed632. S2 b69e3b2dc25 est prêt pour le 63.
- 04:05 : migration 20261226010000 (le bureau meldet SES Arbeitsunfälle) lue, posée test + production, contrôlée (anonyme : non). La page qui s'en sert (LOTS-RESTES a77995d471e) part avec le 63.
- 04:51 : **train 62 au TEST** (644a86c35a8, tête 4fd82e58796) avec la correction de Z2 : 800 phrases 768 justes, 0 carte dangereuse ; 100 phrases neuves : 50 ordres justes sur 70. Essais Wily 7 918 verts, 3 hors temps puis 35/35 seuls. Écrans en cours, puis production.
- **Train 63** monté : page LOTS-VILLE d15356eb101 + MA-TELEFON 48e95617734 (tête poussée c4/zug63-stand-0450). **Train 64** : S5 (Z0, S1, S2, SMART-1, Z1 34c2afa31eb, Z2+A1 d140b209b76, LOTS-RESTES a77995d471e, JUMEAU-3 app 0673d8386bc).
- Film : Jetzt 55–56 im/s, Wiedergabe 48,5–52,5, arrêts jusqu'à 283 ms : `zwilling:zeitfilm_1225` reste éteinte.
- 20261226010400 réservée à MA-TELEFON : geldwert_zurueck et ln_zeitraum_setzen, 40001 → PT409.
- JUMEAU-2 B2 : 0 « durchgeführt » depuis le 24.12., donc 0 malgré un refus ; aucune Durchführung saisie depuis le 30.11.
- 05:06 : **train 62 EN PRODUCTION** (644a86c35a8). 254 écrans, 0 faute ; démarrage propre bureau et 390. Six fonctions reposées test + production : lohnkosten-rechnen, zwilling-nacht, zwilling-ersatz, ks-schaetz-waechter, ln-mail, lexoffice-tankbeleg (401 sans clé).
- 05:08 : `lohn:vertrag_anteilig_1223` = « an » test + production (oui du Chef 03:12). Agit à partir de janvier 2027.
- 05:08 : 20261226010400 (40001 → PT409, deux fonctions) posée test + production. L'app qui lit PT409 : MA-TELEFON 55bf347a302, à réunir au 64/65.
- **Train 63** : au test maintenant (tête e1918d10de4).
- lohnkosten-rechnen : quatre 546 en production à minuit, 500 en boucle au test : chez FONCTIONS-1. 20261226010500 réservée.
- 05:26 : **train 63 EN PRODUCTION** (a6ad545f648) : page LOTS-VILLE d15356eb101, app téléphone 48e95617734. 254 écrans, 0 faute.
- 05:11 : 20261226010100 (Sakra-Kanal) posée test + production ; clé `ln:sakra_schreibt_1226` après la pose du 63b.
- 05:26 : 20261226010500 + lohnkosten-rechnen (FONCTIONS-1 e4243d5c62c) test + production : le mois bloqué du test s'est calculé, production sans mois manquant. À lire cette nuit à 00:00 : aucun 546.
- **Train 63b** en essais : MA-TELEFON 57bf16b07ba, FONCTIONS-1, JUMEAU-2 59026bb8d57 (clé `durchfuehrung:absage_bleibt_1226`), SMART-4 7715d8abb70. Branche c4/zug63b-stand-0530.
- LOHN, mesuré en production (nombres) : zugesagt sans Feststellung ni Ist-Zeit : oct. 235/495, nov. 104/461, déc. 379/398. Chez JUMEAU-2. À faire par la Verwaltung avant la paie de décembre.
- Wily, phrases vraiment neuves : direction 36/80 (45 %), lecteur 100/208 (48 %), argent et Nachweise 59/70 (84 %) après réparation. Les 69 % d'avant étaient faux.
- 20261226010600 réservée à MA-TELEFON (Träger choisi dans les conversations).
- 06:12 : **train 63b EN PRODUCTION** (ccc2efef7e9). Écrans verts. Clés `ln:sakra_schreibt_1226` et `durchfuehrung:absage_bleibt_1226` = « an » test + production. Fonctions lohnkosten-rechnen et zwilling-ersatz reposées aux deux.
- 05:59 : 20261226010600 (Träger choisi, MA-TELEFON) posée test + production.
- LOHN, cause (production, nombres) : dans le plan, dit oui, rien ne le prouve : oct. 10 Schichten / 93,5 h ; nov. 11 / 116,5 h ; déc. 261 / 2 402,8 h. Oui perdu au changement de place : oct. 16, déc. 8. Bouton : JUMEAU-2 6228b29ac37, clé `lohn:konstat_monat_1226`, au prochain train.
- **64 (S5)** : prendre S2 a12d9068d1b, JAMAIS e2c3b2b7ec4 (quatre faux montants) ; geld-schirm vert exigé.
- **65** : JUMEAU-2 6228b29ac37, CSS-BUERO a9a4e7ccbce (commits un par un), MA-TELEFON 1799634db58, A5 cdc7d361ba4, LOTS-RESTES (avec MA-1 ef5ffe63983), SMART-3 (nuit 14b45c1ae74 + Absicherung), Z0 (poids 27d948a492a + aiguillage). 0df1bd74922 et a564414c0b3 : NE PAS POSER (la nuit ne démarre pas).

## 26.12., 08:10 · COORD
- Le Chef, ~07:30 : « Toutes les migrations doivent être faites. Toutes les clés allumées. » puis « sauf celles dont j'ai interdit. » ; « les questions non tranchées, tu dois trancher ».
- Posées test + production : 20261226010200, 010300, 20261219506321, 20261223030100, 20261223631100, 20261224001300 ; 20261224016200 aussi en production (le serveur juge, il n'écrit jamais le plan).
- Allumées test + production : lohn:konstat_monat_1226, team:wily_alles_1226, josan:wily_ohne_netz_1225, dateien:nacht_1226 ; en production : dateien:auslagern_1225, zwilling:ersatz_server_1224.
- Pièces : 280 sorties de la base en production, 15 gardées, 0 écart. Vacuum full : la nuit (K7 prépare).
- Encore éteintes, pas interdites, pas finies : zwilling:zeitfilm_1225 (JUMEAU-1), zwilling:stadt_stimme_1225 (FONCTIONS-2), planung:plan_ungeprueft_1226 (SMART-2, lot 74), planung:zusage_folgt_1226 (JUMEAU-2, prochain train).
- Le Chef, 07:37 : une proposition doit se voir comme Vorschlag. Carte de Smart corrigée, 63d en production à 08:08 (8dad6a5baf9). CSS-BUERO et JUMEAU-3 font les autres.
- Fiche créée sur son mot : 1 (la troisième personne de la KW 53).
- Numéros : 20261226010700 SMART-4, 010900 MA-TELEFON, 010800 libre. Prochain libre : 20261226011000.
- 26.12. ~11:03 : « Les 7 dimensions de smart sont il comoletenent progrannées et optimisée? Wily continue il d etre traibiert? Les probleme avec le micro sont ils resolue y a il des quota coté IA? » → répondu 11:08.
- 26.12. ~11:17 : « Les 7 dimensions du smart doivent etre optmisées urgemment .meme  wily et son motwur doivent etre optimisée » → SMART-7-DRINGEND-1226.md, 12 fenêtres.
- 26.12. ~11:33 : « Le zwilling n est vraiment pas optimisée… le zwilling doit devenir un veritable poste de pilotage » → ZWILLING-LEITSTAND-1226.md, priorité 1.
- 26.12. : trains 64 (09:09), 65 (10:59), 66 (11:36) en production ; migrations 010800, 010900, 011000 posées test+prod.
