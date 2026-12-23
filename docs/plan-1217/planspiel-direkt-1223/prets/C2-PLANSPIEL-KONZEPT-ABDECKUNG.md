# C2-PLANSPIEL-KONZEPT-ABDECKUNG · ligne 28 « Rien ne se perd »

FINI · première liste complète (23.12.2026) · 119 clés du Planspiel actuel : 34 meilleures, 33 présentes, 34 en partie, 18 absentes · 19 lots

PRÊT · L7 « Josan fragen » · c2/direkt-josan-1223 @ 75bd41c34e29b999c3af9e4d2aa439b25f2d6c21 + `seite/josan.js`, `seite/stil-josan.css`, une ligne dans `reihenfolge.txt` · pas un Teil, donc pas d'égalité ; aucune requête
PRÊT · L10 « Übung » · `seite/uebung.js`, `seite/stil-uebung.css` · 25 cas de la semaine d'exemple, réponse juste = résultat du moteur 5 · quatre pannes d'exécution, réponse juste = règle de l'app · 1440 et 390 verts
PRÊT · L18 « Alles finden » · `seite/suche-mehr.js` · inventaire du 22.12 : écrans 72/72 (avant 63), Abläufe 684/700 (avant 636), Signale 117/117, règles 11/11, anciens mécanismes 4/4, bâtiments 22/22

**L18, reste** : 16 Abläufe pas retrouvés sous leur nom (sans doute renommés, à voir par C2-PLAN-ABLAEUFE) ; 30 dossiers techniques sans maison (mon `module.json` est un remplaçant, à revoir avec le vrai).
**Pour C2-PLAN-ABLAEUFE** : 87 mots des Abläufe sont écrits sans umlaut dans `muster/d2` (« Buero », « schliessen », « Fuehrerschein », « Traeger »). La recherche les trouve maintenant, mais l'écran les montre encore ainsi.

**L7, pour C2-VITESSE (ligne 2)** : à la pose de l'iframe, `const aus = josanAnschliessen({ rahmen: () => iframe.contentWindow })` (`planspielFassung/josan/anschluss.js`), et `aus()` quand la page est quittée. Sans cet appel, la page dit « Die App hat nicht geantwortet ».
Ce que ça fait : jusqu'à trois questions sur la maison ou l'objet ouvert, ou la sienne ; l'app ouvre son assistant, la phrase dans son champ ; la personne l'envoie. Au téléphone, « J » était caché : l'entrée est aussi dans le menu de la carte.
Essayé : 12 tests en UTC et Berlin (les 26 phrases proposées sont reconnues par l'assistant) ; la page dans une iframe avec le vrai module de l'app, 1440 et 390, tout vert. Pas essayé : dans l'app montée (l'hôte n'existe pas encore), donc le retour depuis le vrai écran de l'assistant.

## En bref
- **La nouvelle page montre et calcule mieux.** Maisons, gares, voies A / B / C, plan de la semaine, coûts, mémoire, réglages : tout y est, souvent mieux.
- **Ce qui se perdrait surtout, c'est AGIR.** Aujourd'hui on règle pour de vrai depuis la ville (Soll, Stufe, Fristen, Vertretung, Netz, Stopp). Dans la page, tout « Ja » finit par « In diesem Entwurf wird nichts gespeichert ». La ligne 26 du contrat ne couvre que la Schicht.
- **18 clés n'ont pas d'équivalent.** Les plus visibles : poser une question à Josan, « Eine Baustelle fällt weg », jouer un Ablauf, l'exercice, la crise jusqu'au paiement.

## Comment c'est vérifié
- Page bâtie depuis `seite/` avec les données anonymes de `muster/`, ouverte dans Chromium : 683 relevés à 1440 (toutes les maisons et leurs pièces, 230 fiches d'objets, simulations, réglages, 17 profils), 0 erreur. À 390 : seulement le parcours court de `rauch.mjs`, 0 erreur.
- Planspiel actuel : les 119 fiches `docs/schalter/planspiel-*.md` de h94 et l'inventaire du 22.12. (117 signaux sur 117 retrouvés par leur nom dans la page.)
- « absent » = mot cherché dans les écrans relevés et dans le code de la page, rien trouvé. Une pièce vide dans l'exemple est dite « vide dans l'exemple », pas « absente ».
- **Pas vérifié** : les données en direct, les droits par profil, l'aspect de la ville (image et positions remplacées chez moi), les phrases des 52 modules.

## À savoir pour tous : la page ne se bâtit pas depuis le bus
1. Il manque `module.json`, `logo-gold.png`, `stadt.webp`, `inter-latin.woff2` et `/WERKSTATT/maq/stadt.json` (positions).
2. `muster/d3` n'a ni `profil` ni `zeit`, annoncés par le contrat. Sans `profil`, la page reste sur « Die Stadt wird aufgebaut … » (`ZUSATZ.profil.liste`). Concerne la ligne 11. La page ne lit `zeit` nulle part.
3. `bauen.py` prévient : `vorab` est plus ancien que `rechner.js`. À recalculer (ligne 16).

COORD2 : peux-tu déposer les fichiers du point 1 ? Chacun pourra alors essayer son Teil dans la page.

## Les lots, par ordre d'importance

| Lot | Ce qui manque | C'est fini quand… | Fenêtre la mieux placée |
|---|---|---|---|
| **L1** | **Régler pour de vrai.** « Ja, übernehmen » dans Einstellen n'enregistre rien. | La page envoie la clé, la valeur et la raison ; l'app écrit par ses fonctions d'aujourd'hui (`src/modules/planspiel1215/gesten/` : soll, selbst, fristen, vertretung, netzSteuerung, autonomie), avec les mêmes droits ; la nouvelle valeur revient par le direct ; « Zurück » la retire. Et les essais comptent aussi dans la panne simulée. | C2-PLAN-EINSTELLEN, avec C2-UEBERNEHMEN pour l'envoi |
| **L2** | **72 gestes sans écran.** Chaque « Handgriff » ouvre une fenêtre d'explication (`d3-act.js`, `geste`). Et des objets n'ont aucun geste : Material 97 sur 97, Funk 35 sur 36, Nachweise 164 sur 254, LN 171 sur 417, Signale 120 sur 200. | Une table : geste → écran de l'app, déjà placé sur l'objet, avec le retour à la même maison. Aucun geste sans écran. Un objet sans geste dit pourquoi. | C2-UEBERNEHMEN (Schicht), K3 (Fahrzeug, Material), K4 (Nachweise, Belege), K2 (LN, Rechnung) |
| **L3** | **Stopp réel et réponses aux propositions.** « Unterbrochen » n'arrête que la Probe. Les 203 propositions renvoient à « Mein Zwilling ». | Stopp et reprise par Bereich passent par la fonction de l'app (direction seule) ; Ja, Nein ou Einspruch depuis la page ; la trace revient. | K7 (Stopp), K10 (réponses) |
| **L4** | **Source et heure sur chaque fiche.** 9 fiches d'objets sur 230 en parlent ; aujourd'hui il y a six états. | Chaque fiche dit d'où vient la donnée, son heure, et un des six états : lu, en partie, non lu, pas permis, contradictoire, trop vieux. | C2-NICHT-GELESEN |
| **L5** | **Simulation libre.** On ne peut pas choisir : une Baustelle qui disparaît, un nouveau chantier (lieu, date, équipe ; variantes A et B), une Frist ou un Nachweis qui tombe. La fiche n'ouvre pas la Probe de son objet. | Une seule entrée, événements ajoutés les uns aux autres, même calcul que le reste ; « Fällt aus » sur la fiche d'une personne, d'un véhicule, d'une Baustelle. | C2-PS-WENN-EINS, calcul avec C2-SIM-KERN |
| **L6** | Du chantier joué au vrai projet. | « Als Projekt vorbereiten » ouvre l'écran Projekte rempli ; un humain valide. | C2-UEBERNEHMEN, après L5 |
| **L7** | **Parler à Josan.** « J » dit une phrase et c'est tout. | On écrit une question, ou on en choisit une qui va avec l'objet ouvert ; la réponse vient de l'Assistent de l'app ; une demande d'action est seulement vérifiée. | **moi** · PRÊT, voir en haut |
| **L8** | **Le passé.** 9 jours d'événements ; aujourd'hui 12 semaines pour toute la ville. « Depuis ta dernière visite » manque. | On choisit une des 12 semaines passées, lecture seule, « nicht gelesen » si elle n'est pas lue ; marque de la dernière visite. | C2-PS-KONZEPT-ENTSCHEIDUNG-2 |
| **L9** | **Jouer un Ablauf.** On lit les pas des 705, on ne les joue pas. | « Durchspielen » sur chaque Ablauf : pas après pas, de maison en maison, avec l'acteur et ce qui suit ; rien d'écrit. | C2-PLAN-ABLAEUFE |
| **L10** | **L'exercice** (minute figée, panne d'exécution) avec question, réponse et correction. | Un vrai cas de cette minute, figé ; l'utilisateur répond ; la page compare avec le calcul. | **moi** · PRÊT |
| **L11** | **La crise jusqu'à l'argent** : facture, Storno, paiement, résultat. | « Alle Folgen » va jusqu'au résultat ; ce qui n'est pas lu est nommé. | C4-PLAN-WIRTSCHAFT |
| **L12** | Préférences du bureau, et vue du téléphone du salarié. | Les préférences ne départagent que deux voies égales, et la page le dit ; dans la maison d'une personne : ce que son téléphone montre et ce qu'elle a confirmé. | C2-KONZEPT-OPTIMUM (préférences), K12 (téléphone) |
| **L13** | **Kommunikation** : pièces vides dans l'exemple, pas d'histoire des échanges de Schicht ni des relances retirées. | Fils et tâches comptés sans leur texte ; échanges et relances avec leur date. | C2-PLAN-STUNDE (`eingang`) |
| **L14** | Deux problèmes sur une Schicht : heures gagnées si un seul est réglé. | Dit sur la fiche de la Schicht, même calcul. | K9 |
| **L15** | Les trajets communs proposés sont-ils encore bons ? | Dit dans la maison Fahrgemeinschaft, avec la raison. | K3 |
| **L16** | Les dates d'un même fait : arrivé, signalé, inscrit, valable. | Sur la fiche ; une date absente est dite absente. | C2-PS-KONZEPT-ENTSCHEIDUNG-2 |
| **L17** | Stratégie à 30 et 90 jours. | Dans Vorschau : comparer deux choix sur 30 et 90 jours, hypothèses écrites. | C4-PROGNOSE |
| **L18** | « Alles finden » : règles de distribution, anciens mécanismes, points des quatre lieux. | Les entrées de l'inventaire du 22.12 se trouvent toutes. | **moi** · PRÊT, reste dit en haut |
| **L19** | Pilot-Pult de la V2, résultats du tour des contrôles. | « Prüfen » montre le dernier résultat de chaque contrôle, sa date, et l'état du Pilot. | C2-PLAN-ABNAHME |

L7, L10 et L18 sont prêts. Les autres : chaque fenêtre prend son lot après sa ligne du contrat.

## La liste, clé par clé

### A. La ville et la lecture

| Clé | Aujourd'hui | Nouvelle page | Où, ou ce qui manque | Suite |
|---|---|---|---|---|
| `plan-konzept-1222` | la ville lisible, valeurs réelles | meilleur | ville, chiffres Gedeckt / Gefährdet / Offen |  |
| `design-premium-1218` | dessin premium, pleine fenêtre | meilleur | toute la page |  |
| `baustellen-1218` | toutes les Baustellen de la semaine | meilleur | 96 Baustellen, chacune sa maison de 8 pièces |  |
| `liste-1218` | liste à la place de la carte ; bandeau Réel / Probe | présent | « Liste aller Orte » ; bandeau « Probe mit n Annahmen » |  |
| `inventar-1222` | « Alles finden », modules, règles, anciens mécanismes, vue de départ | **en partie** | 4.178 lieux trouvables ; règles et anciens mécanismes absents de la recherche | L18 |
| `karte-fuenf-fragen-1222` | cinq questions, « Warum? », six gestes sur chaque point | **en partie** | cinq questions dans 186 des 230 fiches vues ; gestes selon l'objet | L2 |
| `fiche-sechs-gesten-1222` | les mêmes gestes partout, « Person fällt aus » depuis la fiche | **en partie** | la fiche n'ouvre pas la Probe de SON objet | L2, L5 |
| `karte-josan-frage-1222` | question à Josan depuis un point | **MANQUE** | « J » donne une seule phrase, on ne peut rien demander | L7 |
| `gruppen-namen-1222` | mots simples dans les bâtiments | meilleur | pièces nommées par étape |  |
| `fiche-vertrag-1221` | contrôle des données et temps de calcul sous « Stand » | **MANQUE** | la fiche d'un objet n'a ni source ni contrôle | L4 |
| `audit-1218` | six états par source (lu, en partie, non lu, interdit, contradictoire, vieux), heure de lecture | **en partie** | « nicht gelesen » dit par endroits ; une seule heure pour toute la page | L4 |
| `jumeau-live-1218` | le pouls : la ville suit l'app | **en partie** | prévu, c'est la ligne 2 et 24 du contrat ; « Wiedergabe » des 60 derniers faits en plus | lignes 2, 24, 40 |
| `seit-blick-1218` | ce qui s'est passé depuis ta dernière visite | **en partie** | « Letzte 24 Stunden », pas « depuis ta visite » | L8 |
| `zeit-1218` | curseur : 12 semaines en arrière, 4 en avant, pour toute la ville | **en partie** | passé : 9 jours d'événements ; futur meilleur (1 h, jour, 7, 30, 90 jours) | L8 |
| `spiegel-1217` | envois de signaux et file du Kompass | **en partie** | 117 signaux avec compte de 30 jours ; « Stimme » vide dans l'exemple, à voir en direct | ligne 9 |
| `ohne-maquette-1218` | aucune donnée inventée | présent | la page n'a que des données lues |  |
| `eingestellt-1221` | chaque réglage a un standard | meilleur | 4.165 réglages, origine et standard dits |  |

### B. Les intérieurs

| Clé | Aujourd'hui | Nouvelle page | Où, ou ce qui manque | Suite |
|---|---|---|---|---|
| `innen-ansicht-1218` | un clic ouvre l'intérieur | meilleur | une seule façon de dessiner toutes les maisons |  |
| `innen-modell-1222` | intérieurs dessinés, une pièce par étape | meilleur | 24 maisons, 7 gares, 8 ponts, 4 lieux |  |
| `innen-antraege-1218` | Anträge | présent | 5 pièces |  |
| `innen-baustelle-1218` | Baustelle | meilleur | 8 pièces |  |
| `innen-berichte-1218` | Tagesberichte, LN | présent | 7 pièces, retard des semaines passées compris |  |
| `innen-fahrgemeinschaft-1218` | Fahrgemeinschaft | présent | 6 pièces |  |
| `innen-finanzen-1218` | Finanzen | présent | 7 pièces |  |
| `innen-fuhrpark-1218` | Fuhrpark | présent | 6 pièces |  |
| `innen-kommunikation-1218` | Kommunikation | **en partie** | 4 pièces, toutes vides : messages et fils non lus dans l'exemple | L13 |
| `innen-kraftstoff-1218` | Kraftstoff | présent | 6 pièces |  |
| `innen-material-1218` | Material | **en partie** | 7 pièces ; aucun geste sur les 97 objets « Material » | L2 |
| `innen-mitarbeiter-1218` | Mitarbeiter | meilleur | une maison par personne (106), 9 pièces |  |
| `innen-profile-1218` | les profils | présent | 17 profils, chacun son arrivée |  |
| `innen-projekte-1218` | Projekte | présent | 7 pièces |  |
| `innen-qm-1218` | QM | présent | 6 pièces ; Einweisungen vides dans l'exemple |  |
| `innen-quellen-1218` | les sources données aux intérieurs | présent | « nicht gelesen: … » au bas de la maison |  |
| `innen-signale-ohne-ablauf-1218` | cinq signaux sans Ablauf | présent | dans les 117 |  |
| `innen-unterkunft-1218` | Unterkunft | présent | 6 pièces |  |
| `innen-verwaltung-1218` | Verwaltung | présent | 6 pièces |  |
| `innen-wochenplan-1218` | Wochenplan | meilleur | 8 pièces |  |
| `innen-zwilling-1218` | le Zwilling et ses organes | meilleur | 9 pièces |  |
| `ablauf-innen-1218` | un intérieur par Ablauf | présent | 705 Abläufe avec leurs pas et leurs acteurs |  |
| `reste-orte-1222` | quatre lieux disent ce qui reste à clarifier | **en partie** | « Werkstatt » : 10 parties pas encore construites ; les autres points pas retrouvés | L18 |

### C. Simuler et décider

| Clé | Aujourd'hui | Nouvelle page | Où, ou ce qui manque | Suite |
|---|---|---|---|---|
| `wenn-simulation-1221` | une personne ou un véhicule tombe | meilleur | 33 pannes déjà calculées, plus les haches du cas |  |
| `wenn-eins-1222` | UNE entrée, événements combinés | **en partie** | on ajoute des pannes les unes aux autres ; pas de Baustelle, Frist, Nachweis ni nouveau chantier au choix | L5 |
| `wenn-eins-optionen-1222` | possibilités côte à côte, conséquence dans la ville | meilleur | voies A, B, C, carte de décision, ville recolorée |  |
| `wenn-eins-montag-1222` | lundi 05:40 → 05:52 calculé | meilleur | rejoué, plus la « Bezugsminute » de 88 s |  |
| `baustelle-weg-1222` | « Eine Baustelle fällt weg » | **MANQUE** | le mot n'existe pas | L5 |
| `konzept-neu-ab-1221` | nouveau chantier, variantes A et B | **en partie** | un scénario tout fait ; on ne choisit ni lieu, ni date, ni équipe | L5 |
| `wenn-neues-projekt-1222` | du chantier joué au vrai projet | **MANQUE** | — | L6 |
| `machbarkeit-1221` | Machbarkeit par Baustelle | meilleur | « Geht es auf? », toute la semaine ensemble, preuve à copier |  |
| `konzept-inverse-1221` | partir du résultat ; fragilité ; stratégie | **en partie** | « Vom Ziel her » et « Was hält es aus? » meilleurs ; stratégie 30/90 jours absente | L17 |
| `konzept-krise-1221` | une crise complète, trois plans | meilleur | « Der beste Plan », 235 combinaisons |  |
| `konzept-krise-1640-1221` | choisir un plan, écran de 16:40, chronologie | meilleur | « Montag 16:00 → 17:00 », protocole |  |
| `krise-finanzende-1222` | la crise jusqu'à facture, Storno, paiement | **MANQUE** | s'arrête à « 48 Std. fehlen auf der Rechnung » | L11 |
| `konzept-versuche-ausfall-1222` | la panne avec MES essais de réglage, avant / après | **en partie** | les essais de réglage changent l'Autopilot ; effet sur la panne pas vu | L1 |
| `konzept-versuche-wenn-1222` | les essais d'« Einstellen » vont à « Wenn? » | **en partie** | comme la ligne d'avant | L1 |
| `konzept-entscheidung-1221` | décider et exécuter | **en partie** | tout le parcours existe, en Probe | ligne 26 |
| `konzept-engagement-1221` | promesse de service par Baustelle × jour × bloc | présent | dans chaque Schicht : conditions et sept gares ; le mot « Einsatzzusage » n'y est plus |  |
| `konzept-lernen-1221` | mémoire du résultat, six niveaux de preuve | meilleur | « Gelernt », quatre onglets |  |
| `konzept-zeit-1221` | horizons, dates d'un même fait | **en partie** | horizons meilleurs ; dates d'un fait absentes | L16 |
| `stunden-gewinn-1222` | deux problèmes sur une Schicht : que gagne-t-on si un seul est réglé | **MANQUE** | — | L14 |
| `uebung-minute-1222` | exercice sur la copie de cette minute | **MANQUE** | — | L10 |
| `uebung-panne-1222` | exercice : une exécution échoue | **en partie** | « Störung proben » dans l'Autopilot, sans question ni réponse | L10 |
| `wirtschaft-1222` | argent par projet, prévu contre réel | meilleur | projet, Vertrag, consommé, « fehlt » jamais 0 |  |
| `summen-1222` | ce qui est connu, ce qui manque | présent | « Kosten unvollständig » |  |
| `fahrt-analyse-1222` | les trajets communs proposés sont-ils encore bons | **MANQUE** | — | L15 |

### D. Régler et piloter

| Clé | Aujourd'hui | Nouvelle page | Où, ou ce qui manque | Suite |
|---|---|---|---|---|
| `soll-gesten-1217` | régler le Soll | **en partie** | essai avec effet ; rien n'est enregistré | L1 |
| `autopilot-netz-1217` | Stufe par domaine et du Netz | **en partie** | comme la ligne d'avant | L1 |
| `pupitre-1217` | Steuerpult : tout voir | meilleur | « Alle Einstellungen », huit onglets |  |
| `pupitre-motor-1217` | régler le moteur | **en partie** | visible, pas enregistré | L1 |
| `pupitre-probe-1218` | essai avant de prendre | meilleur | effet calculé avant |  |
| `pupitre-regeln-1217` | régler règles et Abläufe | **en partie** | visible, pas enregistré | L1 |
| `pupitre-stopp-1217` | Stopp réel par Bereich, reprise | **en partie** | « Unterbrochen » arrête la Probe, pas l'app | L3 |
| `eingestellt-real-1221` | les réglages agissent pour de vrai | **en partie** | règle du moteur, elle reste dans l'app ; la page doit la montrer | L1 |
| `ablaeufe-takt-1221` | les Abläufe se lancent seuls | présent | règle de l'app, inchangée ; la page montre 30 en cours |  |
| `montagen-1218` | Zentrale, Quartiere | **en partie** | 203 propositions visibles ; dire oui ou non quitte la page | L3 |
| `katalog-1217-1218` | catalogue des Abläufe | présent | 705 |  |
| `quartier-autopilot-1218` | quartier Autopilot | meilleur | panneau Autopilot, quatre onglets |  |
| `quartiere-echt-1218` | quartiers sur données réelles | présent | maisons |  |
| `t5-ablaeufe-spiel-1222` | jouer un Ablauf du début à la fin | **MANQUE** | on lit les pas, on ne les joue pas | L9 |
| `t5-ersatz-nachtrag-1222` | Abläufe remplaçants | présent | dans les 705 |  |

### E. Les écrans V2 dans la ville

| Clé | Aujourd'hui | Nouvelle page | Où, ou ce qui manque | Suite |
|---|---|---|---|---|
| `v2-lage-1221` | Lage | meilleur | accueil de chaque profil |  |
| `v2-stadt-echt-1221` | couche V2 sur la vraie semaine | meilleur | la page entière |  |
| `v2-tafel-bahnhof-1221`, `l2-ecrans-v2-1221` | Tafel dans les gares | meilleur | 7 gares, table Soll / Ist / Fehlt / Unterwegs / Verloren |  |
| `v2-zeit-ort-1221`, `l3-ecrans-v2-1221` | lieu Zeit | meilleur | 6 pièces, 129 délais |  |
| `v2-dossier-innen-1221`, `l4-ecrans-v2-1221` | Dossier | présent | « Entscheidungen » : choix, raison, autres voies, réponse, résultat |  |
| `v2-wenn-r3-1221`, `l5-ecrans-v2-1221` | lieu Probe | **en partie** | voir stratégie | L17 |
| `v2-gedaechtnis-ort-1221`, `l6-ecrans-v2-1221` | Gedächtnis | meilleur | « Gelernt » |  |
| `v2-quartiere-team-1221`, `l7-ecrans-v2-1221` | Team, Posten, Ressourcen | présent | Schicht, Person, Fahrzeug |  |
| `v2-kanal-ort-1221`, `l8-ecrans-v2-1221` | Tausch et relances retirées | **MANQUE** | pièces vides, aucune histoire des échanges | L13 |
| `v2-terrain-ort-1221`, `l9-ecrans-v2-1221`, `l9-vue-reelle-1221`, `l9b-status-1221` | ce que le salarié voit et confirme | **en partie** | maison de la personne et du Sakra ; pas la vue de son téléphone | L12 |
| `v2-assistent-stimme-1221`, `l10-ecrans-v2-1221` | Josan répond à six sortes de questions | **MANQUE** | — | L7 |
| `v2-pilot-pult-1221`, `l11-ecrans-v2-1221` | Pilot-Pult de la V2 | **MANQUE** | — | L19 |
| `rundgang-recette-1221` | tour des contrôles | **en partie** | « Prüfen » : une liste d'écrans à ouvrir, sans résultat de contrôle | L19 |
| `l13-ecrans-v2-1221` | la fiche avec ses preuves | **MANQUE** | voir fiche-vertrag | L4 |
| `v2-praeferenzen-1221`, `l14-ecrans-v2-1221` | préférences du bureau, pour départager deux solutions égales | **MANQUE** | — | L12 |

### F. Les paquets du compte 4

| Clé | Aujourd'hui | Nouvelle page | Où, ou ce qui manque | Suite |
|---|---|---|---|---|
| `ville-autopilot-1222` | Autopilot, 28 jours | meilleur | protocole et essai |  |
| `ville-chiffres-1222` | vérité des chiffres | présent | à prouver en direct (ligne 38) |  |
| `ville-entscheidungen-1222` | quatre décisions, certitude | meilleur | carte de décision |  |
| `ville-fristen-1222` | ce qui expire | meilleur | lieu Zeit et Vorschau |  |
| `ville-modi-1222` | cinq modes | présent | Jetzt, Verlauf, Simulation, Vorschau |  |
| `ville-module-ln-geld-1222`, `ville-module-planung-1222`, `ville-module-ressourcen-1222` | ce que le Zwilling fait dans chaque module | présent | 52 modules, une phrase chacun ; phrases non vues (fichier absent du bus) | ligne 6 |
| `ville-passation-1222` | passation et retour du titulaire | **en partie** | scénario tout fait | ligne 34 |
| `ville-propagation-1222` | 17 événements, conséquences au moment du fait | présent | « Alle Folgen », puis en direct (ligne 35) |  |
| `ville-terrain-1222` | salarié et Sakra, une seule prochaine action | meilleur | maison « Sakra vor Ort » |  |
| `ville-uploads-1222` | chemin d'une pièce, du téléphone au classement | présent | pièces de la Verwaltung ; en direct : ligne 33 |  |
