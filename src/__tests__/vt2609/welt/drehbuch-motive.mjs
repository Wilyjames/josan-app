// ============================================================
//  VT2609 · LES MOTIFS DES ÉLÉMENTS QU'AUCUN GESTE NE JOUE (08.10.2026)
//
//  Source : docs/AUTOPILOT/VT2609/APP-STRUKTUR-LAUF-3.md §2.
//  Produit : docs/AUTOPILOT/VT2609/DECKUNG-MOTIVE-LAUF-3.json.
//
//  LA RÈGLE. Chacun des 1 300 éléments de l'app reçoit dans le Drehbuch soit
//  un GESTE (champ `deckt` du geste), soit un MOTIF ÉCRIT, choisi dans une
//  liste FERMÉE de quatre :
//    prozess        un ordre de méthode, de déploiement ou de coordination :
//                   il n'y a rien à l'écran, et jamais rien eu ;
//    banc           prouvé au banc seulement, avec le NOM du banc ;
//    ausgeschlossen une décision écrite l'exclut, avec son numéro ;
//    teil-von       couvert par un autre élément NOMMÉ, qui a lui-même un
//                   geste (un composant monté dans un écran du registre).
//
//  CHAQUE CLAUSE EST JUGÉE EN LA LISANT AU REGISTRE, PAS SUR SON TITRE. Le
//  titre d'une clause est une majuscule de quelques mots ; son acte vit dans
//  son corps. Les 295 clauses depuis la 195 ont été relues une par une dans
//  docs/ANFORDERUNGEN-WORTLAUT.md le 08.10.2026, et le classement ci-dessous
//  est le résultat de cette lecture. Une clause qui ORDONNE un déploiement,
//  une coordination de fenêtres, un lancement d'agents, l'écriture d'un
//  concept ou une migration n'a rien à l'écran : c'est un `prozess`. Une
//  clause qui change ce que l'écran MONTRE a un geste, et son numéro se
//  retrouve dans le `deckt` d'un maillon de chaîne, d'un ajout du §4 ou d'une
//  passe de couverture.
//
//  CE FICHIER NE CONTIENT QUE DES MOTIFS. Tout ce qui n'y est pas doit avoir
//  un geste : si un élément n'a ni l'un ni l'autre, `motiveSchreiben` le rend
//  dans `ohne`, drehbuch.mjs l'imprime, et `deckung-plan.mjs` refuse le départ
//  du lauf. C'est le garde-fou : il ne cache aucun manque, il le nomme.
// ============================================================

import { AUSGESCHLOSSEN } from "./drehbuch-abdeckung.mjs";

/**
 *  LES CLAUSES QUI N'ONT RIEN À L'ÉCRAN, ET POURQUOI.
 *  Forme : identifiant de clause → { motif, texte, et selon le motif
 *  `decision`, `banc` ou `cible` }.
 */
const KLAUSEL_MOTIVE = {
  // --- prozess : ordres de méthode, de coordination, de déploiement -----
  "195": { motif: "prozess", texte: "Ordre d'AMÉLIORER LE CONCEPT de documentation, et de le réécrire. Ce que la clause fait produire (la chronique par Abteilung) est joué par T11 ⑥ ; l'ordre d'écrire le concept, lui, n'a pas d'écran." },
  "197bis": { motif: "teil-von", cible: "klausel:197", texte: "Seconde marque de la même clause 197 au registre : le même acte, joué une fois." },
  "207bis": { motif: "teil-von", cible: "klausel:207", texte: "Seconde marque de la clause 207 au registre : le réglage d'affichage qui vit sur l'appareil, mesuré par la passe d'expérience." },
  "222bis": { motif: "teil-von", cible: "klausel:222", texte: "Seconde marque de la clause 222 : le Lohn-Manager qui réajuste les heures sous trois regards, joué en T1 ⑫." },
  "198": { motif: "prozess", texte: "Plafond du pool de navigateurs de la vérification (JOSAN_V10_POOL_MAX) : un réglage de l'atelier, pas une fonction de l'app." },
  "209": { motif: "prozess", texte: "Inventaire des registres du premier lauf et ordre de rejouer ce qui n'a pas été joué : une méthode de campagne." },
  "210": { motif: "prozess", texte: "Ordre de remettre le sol du staging à zéro en septembre. Le LAUF 3 fait l'inverse par la clause 480 (aucune nouvelle donnée) : rien à jouer." },
  "210bis": { motif: "prozess", texte: "Seconde marque de la clause 210 : l'acte a précédé le mot, et cela se consigne. Un constat de méthode sur un semis de septembre." },
  "211": { motif: "prozess", texte: "Architecture du magasin (une table par processus) : un chantier de schéma, mesuré au banc et par migration, invisible à l'écran." },
  "212": { motif: "prozess", texte: "L'ordre des quatre gestes d'une migration (semer, migrer le staging, éprouver, porter en production) : une chaîne de déploiement." },
  "213": { motif: "prozess", texte: "Règle du semis (ne semer que ce qui est vide) : une méthode de semis, et le LAUF 3 ne sème que quatre compléments." },
  "213bis": { motif: "prozess", texte: "Seconde marque de la clause 213 : le semis doit se voir dans l'app et la migration se prouver depuis le navigateur. Une règle de méthode de preuve d'un semis, et le LAUF 3 ne sème que quatre compléments." },
  "214": { motif: "prozess", texte: "Le semis couvre tous les couloirs, pas seulement les clefs state: — une règle de semis." },
  "215": { motif: "prozess", texte: "Chaque processus a sa migration, aucun couloir oublié : un ordre de schéma." },
  "215bis": { motif: "prozess", texte: "Seconde marque de la clause 215 : les trois familles de couloirs que tous les inventaires oubliaient. Un ordre de schéma." },
  "216": { motif: "prozess", texte: "Une attribution se prouve par une source indépendante : une règle de méthode de preuve." },
  "216bis": { motif: "prozess", texte: "Seconde marque de la clause 216 : le nom d'une ligne est une donnée et se lit sans droit. Un défaut de schéma, corrigé par une migration." },
  "217": { motif: "ausgeschlossen", decision: "217", texte: "La sortie d'usine : irréversible, jamais jouée en test ([[werksreset-portee]]). Le geste existe à l'écran sous la Diagnose du Master et reste BLOCKED avec ce motif." },
  "219": { motif: "prozess", texte: "Le concept de professionnalisation est accepté et chaque recommandation devient une décision : un ordre de travail dont les quatorze updates sont joués, un par un, par les gestes des écrans qu'ils ont produits." },
  "221": { motif: "prozess", texte: "Les deux mondes au même niveau à tous les étages, migrations comprises : une règle de déploiement." },
  "223bis": { motif: "teil-von", cible: "klausel:223", texte: "Seconde marque de la clause 223." },
  "225": { motif: "prozess", texte: "Déversement des Stammdaten de PRODUCTION et marquage des dix sortis par une migration : un geste de production, hors du lauf (concept §11)." },
  "228": { motif: "prozess", texte: "Ordre d'écrire un LANGAGE DE DESIGN de la maison (jetons, échelle, espacements). Ce qu'il produit est mesuré par la passe d'expérience de l'acte 3 ; l'écriture de la charte n'a pas d'écran." },
  "240": { motif: "teil-von", cible: "klausel:239", texte: "Le point 12 des manuels FWD et FSG retiré : une correction des MANUELS, dont l'effet à l'écran est le remplissage du LNW, joué par T1 ⑦." },
  "261": { motif: "prozess", texte: "Abonnement Supabase, sauvegarde en pause, travail commité : trois décisions d'intendance." },
  "265": { motif: "prozess", texte: "Tout ce qui est vert se déploie maintenant dans les deux mondes : une cadence de déploiement." },
  "274": { motif: "prozess", texte: "Les versions 1 des concepts font foi, les versions 2 sont refusées : une règle d'écriture des concepts." },
  "275": { motif: "prozess", texte: "Tout est commité et poussé pour la reprise depuis l'autre compte : une règle de passation." },
  "276": { motif: "prozess", texte: "Tous les concepts du 30.09 s'exécutent, et le dossier de reprise en porte le plan : un ordre de travail." },
  "277": { motif: "prozess", texte: "Les concepts continuent, la fenêtre Tagesbericht n'est pas rouverte : une coordination de fenêtres." },
  "278": { motif: "prozess", texte: "Une seule fenêtre exécute les premiers messages : une coordination de fenêtres." },
  "279": { motif: "prozess", texte: "Les fenêtres voisines se rouvrent : une coordination de fenêtres." },
  "280": { motif: "prozess", texte: "Les deux registres se régénèrent avant toute tête, les agents sont permis : une règle de chaîne et d'atelier." },
  "281": { motif: "prozess", texte: "Les agents coupés repartent de leur branche : une coordination d'agents." },
  "285": { motif: "prozess", texte: "Les agents repartent sans attendre, jamais sous 500 Mo : une règle d'atelier ([[tout-en-fonction-de-la-ram]])." },
  "288": { motif: "prozess", texte: "Il n'y a aucune déclaration à envoyer à la Deutsche Bahn : la phase G produit des réformes de code, pas une lettre." },
  "289": { motif: "prozess", texte: "Les trente-sept décisions sont prises et écrites, chacune avec son prix de retour : un registre de décisions." },
  "290": { motif: "prozess", texte: "Le concept SMART revient à ses sept dimensions, version 1 : une règle d'écriture des concepts. Les sept dimensions elles-mêmes se lisent en T12 ⑧." },
  "291": { motif: "prozess", texte: "La fenêtre 1 gère et exécute tout, et lance les agents : une coordination." },
  "292": { motif: "prozess", texte: "Trois actes de monde et de chaîne (écriture sur le plan du staging, preuve en production en lecture seule, chaîne push posée) : des gestes de monde et de déploiement." },
  "295": { motif: "prozess", texte: "La carte des réformes R1 à R17 n'est pas urgente et se laisse : une décision d'ordre de travail." },
  "296": { motif: "prozess", texte: "Les neuf missions écrites et jamais lancées se lancent : une coordination d'agents." },
  "297": { motif: "prozess", texte: "Tout se fait en parallèle, par des agents Sonnet ou Opus : une coordination d'agents." },
  "298": { motif: "prozess", texte: "Tout ce qui n'a pas été touché se fait, et le travail se partage entre les fenêtres : une coordination." },
  "299": { motif: "prozess", texte: "Un deuxième ordinateur partage le travail : une coordination de machines." },
  "300": { motif: "prozess", texte: "La chaîne push et son horloge se posent dans les deux mondes, par la main de Wilfrid : une migration et un déploiement." },
  "301": { motif: "prozess", texte: "Toute question ouverte se tranche selon la proposition de la fenêtre 1 : une règle de décision." },
  "302": { motif: "prozess", texte: "Le plancher de mémoire passe de 500 à 200 Mo : un réglage d'atelier." },
  "303": { motif: "prozess", texte: "La fenêtre 1 coordonne toutes les fenêtres : une coordination." },
  "304": { motif: "prozess", texte: "On déploie dès qu'on peut, staging et production : une cadence de déploiement." },
  "310": { motif: "prozess", texte: "La Seiten-Abdeckung rend 100 % : c'est l'OBJECTIF du lauf, mesuré par le registre lui-même, pas un geste d'écran. Les fonctions qu'elle nomme ont chacune leur geste de couverture." },
  "311": { motif: "prozess", texte: "Tout ce qui est né depuis le 28.09 est redessiné d'urgence : un ordre de travail, dont le résultat est mesuré par la passe d'expérience de l'acte 3." },
  "315": { motif: "prozess", texte: "La fenêtre 1 fait tout ce qui reste en le partageant : une coordination." },
  "316": { motif: "prozess", texte: "La liste du reste est l'ordre de travail, entière : une coordination." },
  "317": { motif: "prozess", texte: "La fenêtre 1 tranche toutes les questions de toutes les fenêtres : une règle de décision." },
  "318": { motif: "prozess", texte: "Réécriture de l'historique git pour retirer une capture, et correction d'un masque : un geste de dépôt." },
  "321": { motif: "teil-von", cible: "klausel:319", texte: "La version 2 du concept de l'Assistant : ce qu'elle produit à l'écran est le module Assistent et sa couche, joués par la chaîne T12." },
  "323": { motif: "teil-von", cible: "klausel:319", texte: "La version 3 du concept de l'Assistant : dix types de questions et un champ d'action plus large, joués par T12 ④ et T12 ⑥." },
  "325": { motif: "prozess", texte: "Le concept version 4 de l'Assistant s'implémente, lots A à M partagés entre les fenêtres : un ordre de travail." },
  "326": { motif: "prozess", texte: "La fenêtre 1 sème elle-même les recettes sur le staging : une autorisation d'écriture, pas une fonction." },
  "328": { motif: "prozess", texte: "La mise à jour du Planungsassistent demandée à une fenêtre n'est pas faite : une coordination de fenêtres. Ce qu'elle visait est joué par T2 ① et par la passe d'expérience." },
  "329": { motif: "prozess", texte: "Ouvrir le site et tout voir à l'écran : un ordre de méthode de vérification." },
  "330": { motif: "prozess", texte: "Tout corriger sans oublier la Seitenabdeckung : un ordre de travail." },
  "331": { motif: "prozess", texte: "Ce qui n'a pas été fait se fait : une liste d'ordre de travail." },
  "335": { motif: "prozess", texte: "Le serveur SMTP de la production se corrige : un réglage de production, à la main de Wilfrid." },
  "340": { motif: "prozess", texte: "Quatre chantiers s'ouvrent en attendant la bascule : un ordre de travail." },
  "342": { motif: "prozess", texte: "Deux décisions ouvertes tranchées selon la proposition : un registre de décisions. Le lot I lui-même est repris par la clause 343, qui a son geste." },
  "347": { motif: "teil-von", cible: "klausel:346", texte: "Le concept du Tutorial version 1 accepté : le Tutorial par profil est joué par T13 ①." },
  "349": { motif: "prozess", texte: "Ce qui se vérifie au téléphone se vérifie aussi au bureau : une règle de méthode de mesure, tenue par la passe d'expérience." },
  "352": { motif: "prozess", texte: "Tout ce qui est à déployer part en production si tout est vert : un déploiement." },
  "353": { motif: "prozess", texte: "Le module Josan-Assistent se refait, donné à une autre fenêtre : une coordination. Le rendu est mesuré par la passe d'expérience (clause 430)." },
  "354": { motif: "prozess", texte: "Tout se corrige, et ce qui est vert bascule : un déploiement." },
  "355": { motif: "prozess", texte: "La chaîne 13 bascule en production maintenant : un déploiement." },
  "356": { motif: "prozess", texte: "josan-cockpit.de ne fonctionne plus, à corriger tout de suite : un incident de déploiement." },
  "358": { motif: "prozess", texte: "L'état se consigne dans le fichier de reprise : une passation." },
  "359": { motif: "prozess", texte: "Tout se corrige, puis on déploie : un déploiement." },
  "362": { motif: "prozess", texte: "La feuille est belle, on continue, on commite, on déploie : un déploiement." },
  "365": { motif: "prozess", texte: "La clé push de production d'abord : un réglage de production." },
  "366": { motif: "prozess", texte: "Les rouges de la suite se corrigent en parallèle : une règle de chaîne." },
  "367": { motif: "prozess", texte: "Le problème Supabase part à l'autre fenêtre : une coordination." },
  "368": { motif: "prozess", texte: "Le concept SMART entièrement programmé, bancs joués, puis déployé : un ordre de travail. Les sept dimensions se lisent en T12 ⑧." },
  "369": { motif: "prozess", texte: "Une correction vérifiée part en production sans attendre qu'on le demande : une cadence de déploiement." },
  "370": { motif: "prozess", texte: "Les deux fenêtres se synchronisent, toutes les corrections dans la même chaîne : une coordination." },
  "372": { motif: "prozess", texte: "Trois points corrigés (secret du staging, point Tutorial du menu, registre) : deux gestes d'atelier et un de menu, ce dernier joué par T13 ⑤ (clause 364)." },
  "380": { motif: "teil-von", cible: "klausel:385", texte: "Le concept SMART et Assistant version 5 : son exécution est la clause 385, et ses écrans sont joués par la chaîne T12." },
  "381": { motif: "teil-von", cible: "klausel:384", texte: "Le concept prend toutes les fonctions et s'adapte aux seize profils : tranché par la clause 384, jouée en T12 ① et T12 ⑨." },
  "382": { motif: "teil-von", cible: "klausel:385", texte: "Le Planungsassistent et le Prüfassistent ont chacun leur section du concept : les deux écrans sont joués, T2 ① et T3 ⑪." },
  "383": { motif: "teil-von", cible: "klausel:384", texte: "Un assistant adapté à chaque profil : la onzième question, tranchée par 384 et jouée en T12 ⑨ (un seul Josan à seize postes)." },
  "386": { motif: "prozess", texte: "Quand tout est fini : commit, puis déploiement sur les deux mondes : un déploiement." },
  "387": { motif: "prozess", texte: "Cette fenêtre coordonne aussi le travail de toutes les autres : une coordination." },
  "388": { motif: "prozess", texte: "Wilfrid dort, le travail continue jusqu'à la fin : une autorisation de travail." },
  "392": { motif: "prozess", texte: "Les migrations se font par cette fenêtre, les branches hotfix se jugent, la bascule suit la proposition : des migrations et un déploiement." },
  "394": { motif: "prozess", texte: "Aucune commande n'est laissée à Wilfrid, la fenêtre corrige et déploie : un déploiement." },
  "396": { motif: "prozess", texte: "Les lots Q5, Q6 et Q7 entrent dans ce déploiement-ci, ensemble : une règle de fusion et de déploiement. L'Audit-Mappe qu'ils produisent est jouée par T7 ⑩." },
  "398": { motif: "prozess", texte: "Tous les rouges se corrigent en amont de la chaîne, pas après : une règle de chaîne." },
  "409": { motif: "prozess", texte: "La Verwaltung invite et le SERVEUR l'accepte : ce qui manque est le DÉPLOIEMENT de la fonction serveur admin-accounts, geste réservé à Wilfrid (concept §11). L'écran, lui, est joué par le geste des comptes (clauses 390 et 391)." },
  "414": { motif: "prozess", texte: "KW 41 et 42, l'Excel fait foi et le vécu est gardé : un geste d'écriture sur les semaines réelles de la production, remplacé par la clause 433." },
  "415": { motif: "prozess", texte: "La maquette du Wochenplan se construit : un feu vert de construction, et non un verdict de détail." },
  "426": { motif: "teil-von", cible: "klausel:425", texte: "Le Wochenplan raffiné est accepté : la finition elle-même (clauses 421 à 425) est mesurée par la passe d'expérience." },
  "428": { motif: "prozess", texte: "Le staging et la production portent la même version : un critère de déploiement, mesuré par le témoin de build et non à l'écran." },
  "429": { motif: "prozess", texte: "Le staging et la production sont identiques à 100 %, morceau par morceau : un critère de déploiement, mesuré par la sonde marken-lesen." },
  "431": { motif: "prozess", texte: "Ce qui a été demandé n'est pas fait : la fenêtre s'arrête et demande lequel des ordres est en cause. Une coordination." },
  "432": { motif: "prozess", texte: "Le nom en KW 42 s'écrit maintenant en production : un geste d'écriture en production, hors du lauf." },
  "433": { motif: "prozess", texte: "KW 41 et 42 : sauvegarder, tout effacer, programmer uniquement ce qui est dans l'Excel. Un geste d'écriture sur les semaines réelles de la production. La RÈGLE de lecture qu'il porte est jouée par l'import Excel du lauf." },
  "434": { motif: "prozess", texte: "Le classeur de Downloads dans son état de 23 h 28 est la seule source des KW 41 et 42 : une règle de source pour un geste de production." },
  "438": { motif: "prozess", texte: "Tout ce qui reste se fait par des agents en parallèle : une coordination d'agents." },
  "439": { motif: "prozess", texte: "Ce que la coordination fait maintenant et tout ce qui reste est confié aux agents : une coordination." },
  "445": { motif: "ausgeschlossen", decision: "446 ②", texte: "La consécration de l'application. La clause 446 ② tranche : AUCUNE parole ni signe à l'écran. Il n'y a donc rien à jouer, et c'est la décision elle-même qui le dit." },
  "446": { motif: "ausgeschlossen", decision: "446 ②", texte: "La consécration vit dans quatre formes mais rien n'est visible à l'écran (point ②) : la dédicace est un commentaire de source, jamais dans le paquet servi. Ses points ③ et ④ (des messages chaleureux, chaque chiffre honnête, chaque refus avec son motif) sont tenus par la règle du refus motivé, jouée en T14." },
  "455": { motif: "prozess", texte: "Tout ce qui manque est programmé, et des agents sont lancés pour cela : une coordination. Les écrans qu'elle a produits ont chacun leur geste." },
  "455bis": { motif: "prozess", texte: "Seconde marque de la clause 455 : chaque concept de docs/ se relit pour y trouver ce qui manque. Un ordre de relecture et de coordination." },
  "456": { motif: "prozess", texte: "Aucun blocage sur une décision à prendre : la coordination tranche selon ses recommandations. Un registre de décisions." },
  "461": { motif: "prozess", texte: "Les clauses 458, 459 et 460 sont programmées par des agents : une coordination. Les trois ont chacune leur geste." },
  "468": { motif: "ausgeschlossen", decision: "468", texte: "Le lot A de la couverture est ANNULÉ : la déclaration DB du 13.10 et la porte ArbZG à l'écriture du plan ne se programment pas. Il n'y a rien à jouer, et l'agent du lot a été arrêté." },
  "470": { motif: "prozess", texte: "La chaîne 7 part dès que la chaîne 6 est finie : un ordre de chaînes." },
  "471": { motif: "prozess", texte: "Les rouges de la chaîne 6 se corrigent et la chaîne déploie : une chaîne." },
  "472": { motif: "prozess", texte: "Le lot H ne freine aucun déploiement : un ordre de chaînes." },
  "473": { motif: "prozess", texte: "La Seitenabdeckung va à 100 %, impératif : c'est l'OBJECTIF du lauf (concept §11), mesuré par le registre. Les écrans manquants qu'elle fait créer ont chacun leur geste." },
  "478": { motif: "prozess", texte: "La Seitenabdeckung part par sa propre chaîne : un ordre de chaînes." },
  "479": { motif: "prozess", texte: "Le test d'entreprise de quatorze jours est repris pour l'app d'aujourd'hui : c'est l'ordre qui fonde CE lauf. Il ne se joue pas, il se joue TOUT ENTIER." },
  "480": { motif: "prozess", texte: "Aucune nouvelle donnée n'entre, le test utilise les semis qui sont là : la règle de fond du lauf, tenue par le J0 et par les quatre compléments de stock." },
  "481": { motif: "prozess", texte: "Le test se prépare et se joue par des agents Sonnet 5 et Opus 5 : une coordination d'agents." },
  "482": { motif: "prozess", texte: "Les décisions du test se prennent selon ma proposition : une règle de décision, dont ce fichier-ci est une application." },
  "483": { motif: "prozess", texte: "Chaque chaîne déploie aussi en production : un déploiement." },
  "485": { motif: "prozess", texte: "L'ordre des chaînes 7, 8 et 9 : un ordre de chaînes." },

  // --- banc : prouvé au banc, et nulle part ailleurs --------------------
  "204": { motif: "banc", banc: "src/__tests__/design.schrift-einheitlich.test.js", texte: "Les deux défauts trouvés par la console (la police Inter refusée par notre propre politique de sécurité, et un banc qui gardait l'état cassé). Ce qui se mesure est la présence de la police dans le paquet et la politique des en-têtes : un banc statique le voit, un écran non — à l'œil, une retombée sur la police du système ne se distingue pas." },
  // 08.10.2026 (relecture de la phase 0) — CE MOTIF NOMMAIT UNE MÉMOIRE, PAS
  // UN BANC. Il portait « src/__tests__/banc-cascade-css-hors-ligne », qui est
  // le nom de la LEÇON ([[banc-cascade-css-hors-ligne]]), pas un fichier :
  // aucun banc de ce nom n'existe sur le disque. Un motif « banc » dont le banc
  // est introuvable ne motive rien — il dit seulement qu'on a cru prouver. Les
  // deux fichiers réels sont nommés ici (le banc de la clause, et le balayage
  // du conteneur), et drehbuch-v3.test.js vérifie désormais que chaque banc
  // cité par un motif EXISTE.
  "308": { motif: "banc", banc: "src/__tests__/wortlaut-308-die-textspalte-hat-wieder-einen-boden.test.js et src/__tests__/flex-zeilen.sweep.test.js (le balayage du conteneur)", texte: "« .grow{flex:1} » puis « .drow .grow{min-width:0} » laissait une colonne de texte se comprimer jusqu'à une lettre. La cause est une règle de la feuille de style, et c'est la cascade hors ligne qui la trouve PARTOUT ([[banc-cascade-css-hors-ligne]]) ; l'écran n'en voit qu'un endroit à la fois. Le symptôme, lui, est mesuré par la passe d'expérience." },
  "196": { motif: "ausgeschlossen", decision: "concept §11 point 5", texte: "Le Verlauf remis à zéro. Le geste existe sous la Diagnose du Master (« Alle System- und Materialprotokolle endgültig leeren »), mais l'effacer pendant le lauf DÉTRUIRAIT le journal des actes que le lauf produit, et qui est sa preuve. Comme le Werksreset et le cleanup, il reste hors du lauf. La LECTURE du Verlauf, elle, est jouée en T14 ⑥." },
};

/**
 *  OÙ VIT UN COMPOSANT. Un fichier .jsx sous src/modules n'est pas un écran :
 *  il est MONTÉ dans un écran. Son motif est donc `teil-von`, et il nomme
 *  l'élément joué qui le monte — la vue du menu de son module, ou l'écran du
 *  registre P5 quand le module n'a pas de vue à lui.
 *  Un module dont rien de joué ne porte le nom tombe en `banc` : c'est le cas
 *  des deux modules de SOCLE (`gemeinsam`, `schale`), qui ne sont un écran de
 *  personne et dont les gardes se prouvent au banc.
 */
const MODUL_ZU_ELEMENT = {
  abschluss: "ansicht:monat", abwesenheit: "ansicht:abwesenheiten", anschlaege: "ansicht:msgs",
  antraege: "ansicht:antr", assistent: "ansicht:assistent", audit: "ansicht:auditmappe",
  bestaetigung: "ansicht:unbest", chat: "ma-tab:chat", dateien: "ansicht:dokumente",
  datencenter: "ansicht:datencenter", diagnose: "ansicht:diagnose", dokumentation: "ansicht:dokumentation",
  durchfuehrung: "ansicht:durchfuehrung", einsatzsteuerung: "ansicht:plan",
  erfahrung: "schirm-p5:erfahrung-karte", fahrgemeinschaft: "ansicht:fahrgemeinschaft",
  fuhrpark: "ansicht:fzliste", ketten: "ansicht:entscheidungen", koordination: "ansicht:koord",
  kraftstoff: "ansicht:fuel", ln: "ansicht:ln", lohn: "ansicht:lohn", material: "ansicht:material",
  navigation: "schirm-p5:navigation", notation: "ansicht:notation", notifications: "ansicht:postfach",
  pflichten: "schirm-p5:pflichten-deckung", phasec: "schirm-p5:baustellen-checkliste",
  projekte: "ansicht:projekte", smart: "schirm-p5:lage", statistik: "ansicht:statkosten",
  todo: "ansicht:todos", tutorial: "ansicht:showroom", unterkunft: "ansicht:unterkunft",
  verlauf: "ansicht:verlauf", verwaltung: "ansicht:stamm", zeitbefund: "schirm-p5:zeiterfassung",
};

/** Les modules de socle : aucun écran ne porte leur nom, leurs gardes sont au banc. */
const MODUL_AM_BANC = {
  gemeinsam: "src/__tests__/gate-sweep.test.js (les portes partagées du socle)",
  schale: "src/__tests__/gate-sweep.test.js (la coque : menu, droits, session)",
};

/**
 * Écrit les motifs des éléments qu'aucun geste ne joue.
 * @param {object} struktur  APP-STRUKTUR-LAUF-3.json
 * @param {object} abdeckung src/diagnose/seiten-abdeckung.json
 * @param {Set<string>} gedeckt les `art:id` couverts par un geste du Drehbuch
 * @returns {{liste: Array, zaehlung: object, ohne: Array}}
 */
export function motiveSchreiben({ struktur, abdeckung, gedeckt }) {
  void abdeckung;
  const liste = [];
  const ohne = [];
  const zaehlung = { prozess: 0, banc: 0, ausgeschlossen: 0, "teil-von": 0 };

  for (const el of struktur.elemente || []) {
    const id = `${el.art}:${el.id}`;
    if (gedeckt.has(id)) continue;

    let m = AUSGESCHLOSSEN[id] || null;
    if (!m && el.art === "klausel") {
      m = KLAUSEL_MOTIVE[el.id] || null;
    } else if (el.art === "komponente") {
      const cible = MODUL_ZU_ELEMENT[el.modul];
      if (cible && gedeckt.has(cible)) {
        m = { motif: "teil-von", cible, texte: `Composant du module « ${el.modul} » : il n'est pas un écran, il est monté dans ${cible}, qui a son geste.` };
      } else if (MODUL_AM_BANC[el.modul]) {
        m = { motif: "banc", banc: MODUL_AM_BANC[el.modul], texte: `Composant du module de socle « ${el.modul} » : aucun écran ne porte son nom, ses gardes se prouvent au banc.` };
      }
    }

    if (!m) { ohne.push({ art: el.art, id: el.id, titel: el.titel }); continue; }
    // UN MOTIF `teil-von` DOIT NOMMER UN ÉLÉMENT QUI A LUI-MÊME UN GESTE
    // (APP-STRUKTUR §2). Sinon il renvoie vers un vide, et deux éléments se
    // couvrent l'un l'autre sans que personne joue rien : c'est la forme exacte
    // d'un garde-fou qui cache un manque. On ne le corrige pas en silence, on
    // le rend dans `ohne` pour que le lauf refuse de partir.
    if (m.motif === "teil-von" && !gedeckt.has(m.cible)) {
      ohne.push({ art: el.art, id: el.id, titel: el.titel,
        raison: `motif teil-von vers ${m.cible || "une cible absente"}, qui n'a pas de geste` });
      continue;
    }
    zaehlung[m.motif] += 1;
    liste.push({
      id, art: el.art, titel: el.titel, motif: m.motif,
      ...(m.cible ? { cible: m.cible } : {}),
      ...(m.banc ? { banc: m.banc } : {}),
      ...(m.decision ? { decision: m.decision } : {}),
      texte: m.texte,
    });
  }
  return { liste, zaehlung, ohne };
}
