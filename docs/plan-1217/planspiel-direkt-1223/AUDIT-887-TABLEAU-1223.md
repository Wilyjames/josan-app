# Audit du Chef de 887 lignes : point, état, preuve

Tenu par C2-REGISTRE. État du 23.12.2026, 13:50. Production = h96g @ 309f79cdf0e.
Texte : `../compte2/AUDIT-CHEF-887-1222.md`. L'autre audit du jour : `AUDIT-REVUE05-TABLEAU-1223.md`.

**109 points** : 40 en production, 46 en production à revoir à l'écran (« EN PROD ? »), 1 prêt, 5 en travail, 10 à faire, 7 remplacés.
**22 points ont un reste que PERSONNE ne fait** : liste en premier ci-dessous.

À savoir : tout vient de la lecture du code et des fiches, rien n'a été vu à l'écran par moi. Beaucoup de « EN PROD » reposent sur les 17 épreuves de h95c (04:12). La page a été refaite depuis, et je n'ai pas trouvé de fiche qui les rejoue sur 309f79cdf0e. **Il faut les rejouer sur la page réunie** : C2-PLAN-ABNAHME.

## Ce que personne ne fait

| N° | Demande | État | Reste |
|---|---|---|---|
| 887-A1.2 | Même ville alimentée par les vraies données de Josan | EN PROD | Direction et Administrator seulement ; les 13 autres profils : PERSONNE (DEMANDES-CHEF-1223.md:29) |
| 887-A2.1 | Allumer ville h93, intérieurs et Wenn-Eins (trois clés du 22.12.) | REMPLACÉ | Les 13 autres profils gardent l'ancienne ville sans ces clés : PERSONNE |
| 887-A3.4 | À l'arrivée la ville est visible, rien ne la recouvre | EN PROD | Bouton des changements sur la légende à 1440 (prets/K11.md:98) : PERSONNE |
| 887-A3.6 | Personne sans identifiant ou homonymes : aucune capacité inventée | EN PROD ? | Essai des deux cas sur la nouvelle page : PERSONNE |
| 887-B1.2 | Valeurs en haut à gauche, changent selon le mode, cliquables | EN PROD ? | En Simulation le coût n'est pas dans ce groupe : PERSONNE |
| 887-B2.3 | Boutons de 42 px au bureau et 44 px au doigt | EN PROD ? | Zone au doigt de 44 px pour les outils de carte : à mesurer, PERSONNE |
| 887-B3.3 | Téléphone : quatre modes sur une ligne, panneau en une colonne | EN PROD | Vrai téléphone : PERSONNE (DEMANDES-CHEF-1223.md:98) |
| 887-B3.5 | Tourner l'appareil garde le sujet choisi | À FAIRE | Essai de rotation avec une fiche ouverte : PERSONNE |
| 887-C3.2 | Clavier : Espace lit, Échap ferme dans l'ordre, Entrée ouvre | EN PROD ? | Parcours complet au clavier non joué : PERSONNE |
| 887-C3.3 | Téléphone : la carte ne bloque pas le défilement de la page | À FAIRE | Corriger puis essayer au doigt : PERSONNE |
| 887-E1.2 | Tracé de recherche du conducteur vers le parc | À FAIRE | Écart avec le cahier, aucun ordre plus récent trouvé : PERSONNE |
| 887-F1.4 | Donnée arrivée pendant la visite d'une maison : annoncée et datée | EN PROD ? | La fiche d'une Schicht se ferme si son heure change (prets/K11.md:17) : PERSONNE |
| 887-F2.3 | Pastilles numérotées : même effet au doigt, clavier ou clic | EN PROD ? | Clavier non joué : PERSONNE |
| 887-I3.1 | Correction tardive : ancienne et nouvelle valeur gardées | À FAIRE | PERSONNE |
| 887-I3.3 | Droits respectés jusque dans les traits et les textes | EN PROD ? | Ouvrir aux 13 autres profils : PERSONNE |
| 887-I4.2 | Pause et vitesse agissent aussi à l'intérieur des maisons | À FAIRE | Figer toit, portes, chariot, personnes : PERSONNE |
| 887-I4.4 | Urgence réelle accessible dans tous les modes | EN PROD ? | Une urgence arrivée pendant Verlauf ou Simulation : non essayée, PERSONNE |
| 887-L1.1 | Comparer côte à côte avec la maquette, captures et tolérances | À FAIRE | Captures 1440×855, 504×900, 390×844, mouvements : PERSONNE |
| 887-L1.2 | Essais à 320, 504, 768, 950, 951 px et texte 200 % | À FAIRE | PERSONNE |
| 887-L2.1 | Chaque maison ouverte à chacun des neuf instants | À FAIRE | 54 combinaisons : PERSONNE |
| 887-L2.2 | Cent événements d'un coup sans ralentir ni doubler | À FAIRE | PERSONNE |
| 887-S3 | Seconde partie : clic sur une mesure ouvre le détail et quatre indicateurs | À FAIRE | Écart net, blocage principal, urgences, traité automatiquement : PERSONNE |

## Tous les points

| N° | Demande | État | Preuve | Reste, qui |
|---|---|---|---|---|
| 887-A1.1 | Rejouer la minute du lundi en exercice, toujours pareille, sans envoi | EN PROD | planspiel-direkt-1223/prets/C4-ABNAHME-2.md:129 (test-12-bezug 73/76 ; les 3 manques viennent des données inventées) ; direkt-dc3a1785.js:4857 | Le jeu fixe est devenu la « Bezugsminute » ; égalité avec le fichier du Chef : voir L1.1 |
| 887-A1.2 | Même ville alimentée par les vraies données de Josan | EN PROD | planspiel-direkt-1223/DEMANDES-CHEF-1223.md:19 ; clé planspiel:fassung_1223 = an (registre/stand-prod.json) | Direction et Administrator seulement ; les 13 autres profils : PERSONNE (DEMANDES-CHEF-1223.md:29) |
| 887-A2.1 | Allumer ville h93, intérieurs et Wenn-Eins (trois clés du 22.12.) | REMPLACÉ | planspiel-direkt-1223/CLES-ETEINTES-1223.md:23-26 : éteintes, la page du 23.12. les remplace | Les 13 autres profils gardent l'ancienne ville sans ces clés : PERSONNE |
| 887-A3.1 | Rouvrir la page redonne exactement les mêmes heures | EN PROD ? | direkt-dc3a1785.js:1056 (une seule rechnung pour la tête) ; K5.md:62 (relecture identique = silence) | Deux ouvertures de suite comparées sur la vraie base : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-A3.2 | Plus de faux « tout va bien » pour lits et contrôle technique | EN TRAVAIL | planspiel-direkt-1223/prets/C2-PLAN-ABNAHME.md:192 (D12 : phrase et lits se contredisent) et :193 (D13, permis et véhicules) | C2-NICHT-GELESEN (SUITE-C2-1223.md:15) |
| 887-A3.3 | Pièce vide : dire source manquante, droit manquant ou aucune tâche | EN TRAVAIL | planspiel-direkt-1223/prets/C4-ABNAHME-3.md:59 (21 explications manquent encore) ; prets/C2-NICHT-GELESEN.md:22 | C2-NICHT-GELESEN (SUITE-C2-1223.md:15) |
| 887-A3.4 | À l'arrivée la ville est visible, rien ne la recouvre | EN PROD | planspiel-direkt-1223/prets/C4-ABNAHME-3.md:205 (24 maisons, 1440 et 390, 0 erreur) ; prets/C2-PLAN-ABNAHME.md:14 (0 texte coupé) | Bouton des changements sur la légende à 1440 (prets/K11.md:98) : PERSONNE |
| 887-A3.5 | Annuler des heures client à gain égal : solution écartée | EN PROD ? | direkt-dc3a1785.js:1447 (le chantier qui perd est nommé) | Contre-exemple non rejoué sur la page : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-A3.6 | Personne sans identifiant ou homonymes : aucune capacité inventée | EN PROD ? | src/modules/planspiel1215/host/plan1222/profile/quellen1222.js:64 (deux homonymes ou aucune fiche : rien) ; usage par la nouvelle page non établi | Essai des deux cas sur la nouvelle page : PERSONNE |
| 887-B1.1 | En-tête : logo, Planspiel, quatre modes, visite, aide | EN PROD | direkt-dc3a1785.js:1031 ; planspiel-direkt-1223/seite/abnahme/test-07.mjs ; planspiel-direkt-1223/AFFECTATION-1223.md:99 (17 épreuves vertes, h95c, données inventées) | Aide appelée « Legende » |
| 887-B1.2 | Valeurs en haut à gauche, changent selon le mode, cliquables | EN PROD ? | direkt-dc3a1785.js:1056 | En Simulation le coût n'est pas dans ce groupe : PERSONNE |
| 887-B1.4 | Outils : réduire, agrandir, recentrer, calques, carte agrandie | EN PROD | direkt-dc3a1785.js:1983 ; planspiel-direkt-1223/seite/abnahme/test-15-vollbild.mjs (plein écran) ; planspiel-direkt-1223/AFFECTATION-1223.md:99 (17 épreuves vertes, h95c, données inventées) | Réduire, agrandir, recentrer : seulement vus dans le code |
| 887-B1.5 | Étiquettes avec icône et tige ; lieu prioritaire coloré ; gares numérotées | EN PROD ? | direkt-dc3a1785.js:904 ; direkt-dc3a1785.js:955 | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-B1.7 | Lecteur : lecture, heure, curseur, repères, vitesse, retour au début | EN PROD | direkt-dc3a1785.js:1084 ; direkt-dc3a1785.js:5572 (0,5 à 4) ; planspiel-direkt-1223/seite/abnahme/test-06.mjs ; planspiel-direkt-1223/AFFECTATION-1223.md:99 (17 épreuves vertes, h95c, données inventées) | Rien |
| 887-B1.8 | Panneau droit : statut, cause, Schicht, ressources, faits, deux actions | EN PROD ? | direkt-dc3a1785.js:4543 ; ps-cbf31541.css:12 | Compte des cinq lignes et des deux actions à l'écran : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-B1.9 | Mots allemands : Jetzt, Verlauf, Simulation, Vorschau, Geführte Tour | EN PROD | direkt-dc3a1785.js:621 ; planspiel-direkt-1223/AFFECTATION-1223.md:99 (textes 0 défaut) | « Gefährdet » s'appelle « In Gefahr » |
| 887-B1.10 | Aide : explique modes, données, déplacement, touches ; focus rendu en fermant | EN PROD ? | direkt-dc3a1785.js:1040 ; page teile/c4-fenster.js | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-B2.1 | Police Inter, icônes au trait, couleurs exactes du fond et des modes | EN PROD ? | ps-cbf31541.css:3 ; ps-cbf31541.css:5 ; direkt-dc3a1785.js:621 (codes identiques au cahier) | Flou des surfaces flottantes : pas trouvé dans le style |
| 887-B2.3 | Boutons de 42 px au bureau et 44 px au doigt | EN PROD ? | ps-cbf31541.css:39 : outils de la carte 34×32 px sous 740 px de large ; planspiel-direkt-1223/seite/abnahme/test-17-finger.mjs | Zone au doigt de 44 px pour les outils de carte : à mesurer, PERSONNE |
| 887-B3.1 | Grand écran : panneau à droite, environ un quart de la largeur | EN PROD | ps-cbf31541.css:12 ; planspiel-direkt-1223/prets/C2-PLAN-DESIGN.md:11 (261/261, 1440 et 1920) | En-tête 64 px au lieu de 68 |
| 887-B3.2 | Tablette : carte en haut, panneau dessous | EN PROD | planspiel-direkt-1223/prets/C4-ABNAHME-3.md:126 (820×1180 et 1180×820) | Rien |
| 887-B3.3 | Téléphone : quatre modes sur une ligne, panneau en une colonne | EN PROD | ps-cbf31541.css:39 ; planspiel-direkt-1223/prets/C2-PLAN-ABNAHME.md:14 (390, 0 texte coupé) | Vrai téléphone : PERSONNE (DEMANDES-CHEF-1223.md:98) |
| 887-B3.4 | Très petit téléphone (365 px et moins) : commandes gardées | EN TRAVAIL | ps-cbf31541.css:36-46 (seuil 360) ; aucune fiche à cette largeur | C2-PLAN-BILD (SUITE-C2-1223.md:10) |
| 887-B3.5 | Tourner l'appareil garde le sujet choisi | À FAIRE | aucun essai de rotation trouvé ; seules des tailles fixes sont prouvées (C4-ABNAHME-3.md:126) | Essai de rotation avec une fiche ouverte : PERSONNE |
| 887-C1.1 | Cadrage exact de la maquette (échelle, origine, marges) | REMPLACÉ | maquette-1222/ATTENTE-VALIDATION.md:43 (ordre du 23.12. : « une meilleure répartition de l'image dans l'écran », Vollbild) ; direkt-dc3a1785.js:829 | Nouveau cadrage fait par COORD2 |
| 887-C1.2 | Glisser, recentrer ; au zoom, le point sous la souris reste | EN PROD ? | direkt-dc3a1785.js:829-865 (bornes 0,9 à 11 au lieu de 0,85 à 3,60) | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-C1.4 | Acteurs dessinés au bon étage, ne traversent pas les toits | EN PROD ? | direkt-dc3a1785.js:976 ; les acteurs suivent les rues, au-dessus des étiquettes | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-C2.1 | Les 30 repères présents aux mêmes positions | EN PROD ? | direkt-dc3a1785.js:7 (positions identiques, plus d'autres lieux) | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-C2.2 | Chaque repère ouvre le vrai lieu | EN PROD | direkt-dc3a1785.js:4597 ; planspiel-direkt-1223/prets/C4-ABNAHME-3.md:205 (24 maisons et 144 pièces ouvertes) | Vorausschau et Probe ouvrent la pièce du Zwilling, pas le mode |
| 887-C2.3 | Gares numérotées 1 à 7, bon dossier pour chacune | EN PROD ? | direkt-dc3a1785.js:397 (g1 à g7) | Clic successif 1, 3, 5, 7 non décrit dans une fiche : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-C2.4 | Étiquettes sans chevauchement, les secondaires cachées d'abord | EN PROD | direkt-dc3a1785.js:904-950 ; planspiel-direkt-1223/prets/C2-PLAN-ABNAHME.md:14 (0 texte coupé, 1440, 820, 390) | À 390, huit maisons sans enseigne à l'arrivée (C4-ABNAHME-3.md:205), atteintes par la recherche |
| 887-C3.1 | Cinq calques indépendants : noms, services, trajets, chaîne, sans mouvement | EN PROD ? | direkt-dc3a1785.js:1040 | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-C3.2 | Clavier : Espace lit, Échap ferme dans l'ordre, Entrée ouvre | EN PROD ? | direkt-dc3a1785.js:5633 | Parcours complet au clavier non joué : PERSONNE |
| 887-C3.3 | Téléphone : la carte ne bloque pas le défilement de la page | À FAIRE | ps-cbf31541.css:13 (touch-action:none sur la carte, aucune contre-règle) | Corriger puis essayer au doigt : PERSONNE |
| 887-D1.1 | Neuf états de la minute, de 05:39 à 13:32 | EN PROD | direkt-dc3a1785.js:4934 ; planspiel-direkt-1223/prets/C4-ABNAHME-2.md:129 (test-12-bezug 73/76 ; les 3 manques viennent des données inventées) | Rien |
| 887-D1.2 | Départ à 4,98 s ; curseur 0 à 60 s ; cinq repères cliquables | EN PROD | direkt-dc3a1785.js:4857 ; planspiel-direkt-1223/prets/C4-ABNAHME-2.md:129 (test-12-bezug 73/76 ; les 3 manques viennent des données inventées) | Rien |
| 887-D1.3 | Heures confirmées 82,5 puis 75 puis 82,5, incident unique | REMPLACÉ | maquette-1222/ATTENTE-VALIDATION.md:31 et :39 (vraies données) ; direkt-dc3a1785.js:4857 (la vraie prochaine Schicht) | Les comptes suivent la vraie Schicht ; sans Schicht calculable, pas de minute |
| 887-D1.4 | Lieu actif rouge, puis ambre, puis menthe selon l'étape | EN PROD ? | direkt-dc3a1785.js:4934 | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-D1.5 | Annonce courte en bas ; journal des trois derniers faits, « Tout voir » | EN PROD ? | direkt-dc3a1785.js:1166 (trois derniers, « Alles sehen ») ; direkt-dc3a1785.js:1101 | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-D2.1 | Comptes, conditions, carte et fiche changent ensemble | EN PROD | planspiel-direkt-1223/prets/C4-ABNAHME-2.md:129 (test-12-bezug 73/76 ; les 3 manques viennent des données inventées) | Rien |
| 887-D2.2 | Sauter à une minute reconstruit l'état, sans rejouer les animations | EN PROD | planspiel-direkt-1223/seite/abnahme/test-07.mjs et test-12-bezug.mjs ; planspiel-direkt-1223/prets/C4-ABNAHME-2.md:129 (test-12-bezug 73/76 ; les 3 manques viennent des données inventées) | Rien |
| 887-D2.3 | Jouer la minute n'écrit jamais rien | EN PROD | planspiel-direkt-1223/prets/C2-PLAN-ABLAEUFE.md:9 (rien écrit, zéro requête) ; prets/C2-PLAN-ABNAHME.md:171 | Rien |
| 887-D2.4 | Reçu et validé sont deux étapes distinctes du justificatif | EN PROD ? | direkt-dc3a1785.js:397 (gares 5 et 6 séparées) ; direkt-dc3a1785.js:5113 | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-E1.1 | Alerte puis proposition entre Mitarbeiter et Einsatzleitung, aux bonnes secondes | EN PROD | direkt-dc3a1785.js:4857-5320 ; planspiel-direkt-1223/prets/C4-ABNAHME-2.md:129 (test-12-bezug 73/76 ; les 3 manques viennent des données inventées) | Rien |
| 887-E1.2 | Tracé de recherche du conducteur vers le parc | À FAIRE | direkt-dc3a1785.js:5054 : la recherche va de l'Einsatzleitung à Mitarbeiter, pas au Fuhrpark | Écart avec le cahier, aucun ordre plus récent trouvé : PERSONNE |
| 887-E1.3 | Tracés véhicule A et minibus de renfort C | EN PROD ? | direkt-dc3a1785.js:5054 (variantes 1 et 2) ; planspiel-direkt-1223/seite/abnahme/test-06.mjs | Départ du renfort depuis le logement à voir : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-E1.4 | Tracés du matériel, du lit et du justificatif | EN PROD | planspiel-direkt-1223/seite/abnahme/test-06.mjs (lit 28–34 s, radio 30–42 s, preuve 54–60 s) ; planspiel-direkt-1223/AFFECTATION-1223.md:99 (17 épreuves vertes, h95c, données inventées) | Rien |
| 887-E1.6 | Ligne rouge vers le chantier que l'échange B découvre | EN PROD ? | direkt-dc3a1785.js:744 (szene, danachBau) | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-E2.2 | Véhicule roule de 36 à 45 s, puis relève à pied jusqu'à 49 s | EN PROD | direkt-dc3a1785.js:976-1018 ; planspiel-direkt-1223/seite/abnahme/test-06.mjs ; planspiel-direkt-1223/AFFECTATION-1223.md:99 (17 épreuves vertes, h95c, données inventées) | Phares et roues : non jugés à l'œil |
| 887-E2.4 | Grue du chantier bouge seulement quand le poste est occupé | EN PROD ? | direkt-dc3a1785.js:5091 | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-E3.1 | Traits : épaisseur par objet, pointillé tant que rien n'est sûr | EN PROD ? | planspiel-direkt-1223/seite/abnahme/test-23-stadt.mjs (plein maintenant, pointillé ensuite) ; direkt-dc3a1785.js:951-960 | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-E3.2 | Halos : trois tailles, deux pulsations, repère rouge sur le chantier | EN PROD ? | ps-cbf31541.css:34 ; direkt-dc3a1785.js:951-960 | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-E3.3 | Faits simultanés regroupés, comptes exacts | EN PROD | planspiel-direkt-1223/prets/K5.md:62 (dix changements : un parcours, « Dazu 9 weitere ») | Rien |
| 887-F1.1 | Entrer dans une maison et ressortir au même endroit de la ville | EN PROD | planspiel-direkt-1223/seite/abnahme/test-06.mjs (retour vue et zoom) ; planspiel-direkt-1223/prets/C4-ABNAHME-3.md:205 | Rien |
| 887-F1.2 | Trois groupes de lecture par maison | REMPLACÉ | maquette-1222/ATTENTE-VALIDATION.md:39-43 (données directes, nouvelle page) ; direkt-dc3a1785.js:4493 (6 à 7 vraies pièces par maison) | Les vraies étapes remplacent les trois groupes |
| 887-F1.3 | « Étape suivante », « Bâtiment suivant », « Revenir à la carte » | EN PROD ? | direkt-dc3a1785.js:4543 (« Tür zu », onglets de pièces) ; visite « Alle Gebäude » direkt-dc3a1785.js:4619 | Bouton « Nächstes Gebäude » dans une fiche pas retrouvé : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-F1.4 | Donnée arrivée pendant la visite d'une maison : annoncée et datée | EN PROD ? | direkt-dc3a1785.js:5895-5920 (« Neue Daten sind da ») | La fiche d'une Schicht se ferme si son heure change (prets/K11.md:17) : PERSONNE |
| 887-F2.1 | Vue en coupe 760×460, sol, murs, objets, portes, toit | EN PROD | direkt-dc3a1785.js:207-283 ; planspiel-direkt-1223/prets/C4-ABNAHME-3.md:205 (144 pièces, 0 erreur) | Rien |
| 887-F2.2 | Toit qui se soulève en 0,76 s ; chantier à ciel ouvert | EN PROD ? | direkt-dc3a1785.js:207-283 | Apparition en 0,35 s au lieu de 0,40 (ps-cbf31541.css:34) |
| 887-F2.3 | Pastilles numérotées : même effet au doigt, clavier ou clic | EN PROD ? | direkt-dc3a1785.js:207-283 (role=button) ; prets/C2-PLAN-DESIGN.md:8 (onglets 49/49) | Clavier non joué : PERSONNE |
| 887-F2.4 | Choisir une autre pièce ne relance pas l'ouverture | EN PROD ? | direkt-dc3a1785.js:4504 | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-F3.1 | Einsatzleitung : personne traverse, lettre avance de poste en poste | EN PROD ? | direkt-dc3a1785.js:5101 ; direkt-dc3a1785.js:207-283 (8 cases en 2,50 s) | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-F3.2 | Fuhrpark : véhicule quitte la travée en 2,46 s | EN PROD ? | direkt-dc3a1785.js:5109 ; direkt-dc3a1785.js:207-283 | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-F3.3 | Unterkunft : lits, bagage et tableau des clés changent | EN PROD ? | direkt-dc3a1785.js:5107 | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-F3.4 | Materialwirtschaft : palette, deux colis et magasinier partent ensemble | EN PROD ? | direkt-dc3a1785.js:5108 ; direkt-dc3a1785.js:207-283 (7 cases en 2,30 s) | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-F3.5 | Baustelle : grue, charge descend, véhicule arrive | EN PROD ? | direkt-dc3a1785.js:5091 ; direkt-dc3a1785.js:5108 | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-F3.6 | LN-Management : pièce reçue, contrôlée, transmise | EN PROD ? | direkt-dc3a1785.js:5113 | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-F3.7 | Portes bloquées ou libres selon le vrai état | EN PROD ? | direkt-dc3a1785.js:207-283 (porte, deux pulsations de 1,70 s) | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-G1 | Six haltes aux bonnes secondes et heures | EN PROD | planspiel-direkt-1223/seite/abnahme/test-06.mjs ; planspiel-direkt-1223/AFFECTATION-1223.md:99 (17 épreuves vertes, h95c, données inventées) | En réel, les heures suivent la vraie Schicht (maquette-1222/ATTENTE-VALIDATION.md:3) |
| 887-G2 | Halte 5,5 s, visite 88 s, accélérer ne saute rien, onglet caché attend | EN PROD | planspiel-direkt-1223/seite/abnahme/test-06.mjs ; planspiel-direkt-1223/AFFECTATION-1223.md:99 (17 épreuves vertes, h95c, données inventées) | Rien |
| 887-G3 | Pause, Weiter, Beenden ; pièce touchée, curseur ou autre mode : l'avance s'arrête | EN PROD | planspiel-direkt-1223/seite/abnahme/test-06.mjs ; planspiel-direkt-1223/AFFECTATION-1223.md:99 (17 épreuves vertes, h95c, données inventées) | Rien |
| 887-G4 | Fin de visite : rend mode, sélection et cadrage d'avant | EN PROD | planspiel-direkt-1223/seite/abnahme/test-06.mjs (vue, zoom, tempo) ; planspiel-direkt-1223/AFFECTATION-1223.md:99 (17 épreuves vertes, h95c, données inventées) | Rien |
| 887-G7 | Mouvement réduit : visite complète avec Weiter et Zurück | EN PROD | planspiel-direkt-1223/seite/abnahme/test-06.mjs ; direkt-dc3a1785.js:637 ; planspiel-direkt-1223/AFFECTATION-1223.md:99 (17 épreuves vertes, h95c, données inventées) | Rien |
| 887-G8 | Arrivée à 05:52 toujours réussie dans la visite | REMPLACÉ | maquette-1222/ATTENTE-VALIDATION.md:3 (deuxième revue : l'issue découle des contraintes) ; quatre issues, direkt-dc3a1785.js:4857-5320 | Rien |
| 887-H1.1 | Jetzt s'ouvre sur le dernier état réel et daté | EN PROD | planspiel-direkt-1223/prets/C4-ABNAHME-3.md:205 (« Direkt » avec l'heure) ; direkt-dc3a1785.js:5895 (« Live · Stand ») | Rien |
| 887-H1.2 | Un fait nouveau passe une seule fois dans la ville | EN PROD | planspiel-direkt-1223/prets/K5.md:62 (base inventée) | Rien |
| 887-H1.3 | Changement dans l'app visible dans la ville en moins de 5 s | EN TRAVAIL | planspiel-direkt-1223/prets/C2-PLAN-ABNAHME.md:1 (4,7 à 5,7 s, quatre mesures sur huit) | C2-PLAN-BILD (SUITE-C2-1223.md:10) |
| 887-H1.4 | Chaque ressource mène à son service et à sa preuve | EN PROD | planspiel-direkt-1223/prets/C2-PLAN-DINGE.md:4 (533 gestes sur 533 avec un écran) | Rien |
| 887-H2.1 | Verlauf : choisir un fait déplace la scène et met en pause | EN PROD ? | direkt-dc3a1785.js:1328 | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-H2.3 | Retour au direct : relire et résumer ce qui a changé | EN PROD | planspiel-direkt-1223/prets/K5.md:62 ; direkt-dc3a1785.js:5866 | Rien |
| 887-H3.1 | Options A, B, C fixes avec noms et montants du fichier | REMPLACÉ | maquette-1222/ATTENTE-VALIDATION.md:31 et :39 (vraies données) ; direkt-dc3a1785.js:1422 (vrais candidats) | Rien |
| 887-H3.2 | Deux cases, refus et panne : quatre combinaisons, causes gardées | EN PROD ? | direkt-dc3a1785.js:1448 ; planspiel-direkt-1223/seite/abnahme/test-01.mjs (absence seule) | Panne seule, puis refus et panne ensemble : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-H3.3 | Option choisie distincte de l'option recommandée | EN PROD ? | direkt-dc3a1785.js:2119 | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-H3.4 | B montre la perte de l'autre chantier et ne se joue pas | EN PROD ? | direkt-dc3a1785.js:1447 ; direkt-dc3a1785.js:744 | Bouton bien bloqué pour ce cas : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-H3.5 | Aucune option : dire ce qui manque et qui résout | EN PROD ? | direkt-dc3a1785.js:1462 (« Im Haus kann niemand einspringen ») | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-H3.6 | Jouer le plan, puis quitter sans rien appliquer | EN PROD | planspiel-direkt-1223/seite/abnahme/test-02.mjs ; planspiel-direkt-1223/AFFECTATION-1223.md:99 (17 épreuves vertes, h95c, données inventées) | Aperçu de quatre secondes au clic : non mesuré |
| 887-H3.8 | « Nach Bestätigung übernehmen » : le plan devient un vrai geste | PRÊT | clé planspiel:fassung_geste_1223 absente de registre/stand-prod.json | Allumer : COORD2 (DEMANDES-CHEF-1223.md:28) |
| 887-H4.1 | Vorschau à 1 heure, 7, 30 et 90 jours | EN PROD | direkt-dc3a1785.js:1701 ; planspiel-direkt-1223/seite/abnahme/test-21-voraus.mjs ; clé planspiel:prognose_datiert_1223 = an ; prets/C4-PROGNOSE.md:1 | « Heute » en plus |
| 887-H4.2 | Tracé jaune pointillé, horloge à 46 %, bouton vers le service | EN PROD | direkt-dc3a1785.js:2209 ; planspiel-direkt-1223/seite/abnahme/test-07.mjs ; planspiel-direkt-1223/AFFECTATION-1223.md:99 (17 épreuves vertes, h95c, données inventées) | Rien |
| 887-H4.3 | Prévision : base, hypothèses, date et part inconnue | EN PROD ? | direkt-dc3a1785.js:1730 (« Genauigkeit: nicht gemessen ») | Voir en production : C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-I3.1 | Correction tardive : ancienne et nouvelle valeur gardées | À FAIRE | DEMANDES-CHEF-PREUVES-1223.md, AU-9.1 (page teile/b10-voraus.js:322 : la ligne est écrasée) | PERSONNE |
| 887-I3.2 | Fait nouveau pendant un essai : copie gardée, annonce, recalcul proposé | EN PROD | planspiel-direkt-1223/prets/C2-PLAN-ABNAHME.md:8 (vert à deux passages) ; direkt-dc3a1785.js:5917 | Rien |
| 887-I3.3 | Droits respectés jusque dans les traits et les textes | EN PROD ? | planspiel-direkt-1223/prets/K12.md:1 (352/352 au banc, 15 profils, porte ouverte au banc seulement) | Ouvrir aux 13 autres profils : PERSONNE |
| 887-I4.1 | Une seule horloge pour tout ce qui bouge | EN PROD | direkt-dc3a1785.js:4576 ; planspiel-direkt-1223/seite/abnahme/test-06.mjs ; planspiel-direkt-1223/AFFECTATION-1223.md:99 (17 épreuves vertes, h95c, données inventées) | Rien |
| 887-I4.2 | Pause et vitesse agissent aussi à l'intérieur des maisons | À FAIRE | aucun pauseAnimations dans les trois scripts de la page ; ps-cbf31541.css:117 ne fige que les tirets | Figer toit, portes, chariot, personnes : PERSONNE |
| 887-I4.3 | Perte de connexion dite, dernière heure gardée, rattrapage au retour | EN PROD | planspiel-direkt-1223/prets/K11.md:15 (dite en moins de 0,2 s, rien de perdu) | Rien |
| 887-I4.4 | Urgence réelle accessible dans tous les modes | EN PROD ? | direkt-dc3a1785.js:5895 (bandeau de l'état dans chaque mode) | Une urgence arrivée pendant Verlauf ou Simulation : non essayée, PERSONNE |
| 887-I4.5 | Ville légère au repos | EN TRAVAIL | planspiel-direkt-1223/prets/K4.md:156 (41 % du fil au repos) | C2-PLAN-BILD (SUITE-C2-1223.md:10) |
| 887-J1 | Arrivée confirmée par des faits, jamais par une minuterie | EN PROD | planspiel-direkt-1223/prets/C4-ABNAHME-2.md:129 (test-12-bezug 73/76 ; les 3 manques viennent des données inventées) ; maquette-1222/ATTENTE-VALIDATION.md:3 (accord, faisabilité, heures séparés) | Rien |
| 887-J2 | Une absence ne libère pas le lit toute seule | EN PROD ? | direkt-dc3a1785.js:4857-5320 (lit lu comme condition) | Libération seulement après confirmation : à voir, C2-PLAN-ABNAHME (SUITE-C2-1223.md:14) |
| 887-J3 | Exercice, passé, essai et prévision jamais confondus avec le réel | EN PROD | planspiel-direkt-1223/seite/abnahme/test-07.mjs ; planspiel-direkt-1223/AFFECTATION-1223.md:99 (17 épreuves vertes, h95c, données inventées) | Rien |
| 887-K1 | Huit lots 01 à 08, séparés des lots 0 à 5 (index, seconde partie) | REMPLACÉ | planspiel-direkt-1223/CONTRAT-DIRECT-1223.md (missions du 23.12.) ; maquette-1222/ATTENTE-VALIDATION.md:43 | Rien |
| 887-L1.1 | Comparer côte à côte avec la maquette, captures et tolérances | À FAIRE | planspiel-direkt-1223/DEMANDES-CHEF-PREUVES-1223.md:85 (« Égalité avec la maquette du Chef : pas vérifiée ») | Captures 1440×855, 504×900, 390×844, mouvements : PERSONNE |
| 887-L1.2 | Essais à 320, 504, 768, 950, 951 px et texte 200 % | À FAIRE | aucune fiche à ces tailles ; DEMANDES-CHEF-PREUVES-1223.md, AU-11.2 | PERSONNE |
| 887-L2.1 | Chaque maison ouverte à chacun des neuf instants | À FAIRE | aucune fiche ; seules les six haltes et les 24 maisons sont prouvées (planspiel-direkt-1223/prets/C4-ABNAHME-3.md:205) | 54 combinaisons : PERSONNE |
| 887-L2.2 | Cent événements d'un coup sans ralentir ni doubler | À FAIRE | planspiel-direkt-1223/prets/K5.md:62 (dix seulement) | PERSONNE |
| 887-L2.3 | Retour possible vers l'ancienne ville sans perte | EN PROD ? | clé planspiel:fassung_1223 ; planspiel1215 toujours en place | Aller et retour en production non décrit dans une fiche lue |
| 887-S3 | Seconde partie : clic sur une mesure ouvre le détail et quatre indicateurs | À FAIRE | DEMANDES-CHEF-PREUVES-1223.md, AU-3.2 à 3.4 : absents de la tête (page teile/b2-werte.js) | Écart net, blocage principal, urgences, traité automatiquement : PERSONNE |
| 887-S8 | Seconde partie : coût dit incomplet quand le tarif du lit manque | EN PROD ? | planspiel-direkt-1223/seite/abnahme/test-14-naechste.mjs (« mindestens ») | Version complète des coûts : SEITE (DEMANDES-CHEF-PREUVES-1223.md, AU-8.0) |
