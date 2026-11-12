# V10 · JOURNAL DE CONSTRUCTION

Le concept fait foi : docs/AUTOPILOT/KONZEPT-V10.md. Ce journal tient la
chronique de ce qui est construit, éprouvé, et de ce qui reste. Une pièce
n'est déclarée vivante qu'avec sa preuve, jamais sur sa bonne mine.


## 27.08.2026 : OUVERTURE DU CHANTIER, PHASE A

le propriétaire a dit « construit ». La phase A du concept (le Patrimoine et
l'Œil) est ouverte. Règles de coexistence avec la campagne v6, qui joue
encore ses tests : la construction ne touche aucun fichier que les
workers écrivent (registres, file, ledger restent à eux, sauf dépôt de
lignes par la session en conversation, comme pour les décisions) ; elle
ne touche pas au code de l'application (les défauts trouvés vont à la
file, le système les corrige) ; elle ne touche pas au superviseur tant
que les cent tests ne sont pas clos (le routeur attendra) ; et l'Œil a
son propre navigateur et son propre serveur local, jamais ceux de la
campagne.

### Pièce 1 : l'Œil, version 1. VIVANTE, preuve faite.

Fichiers : scripts/v10/oeil/oeil.mjs et ecrans.json. Ce qu'elle fait :
matrice de rendu sur le build local (vite preview, port 4173, navigateur
puppeteer-core sur le Chrome du poste, profil éphémère), trois largeurs
(handy 375, tablette 768, arbeitsplatz 1440) fois deux thèmes (hell,
dunkel), quatre lois mesurées par cellule : L1 jamais de défilement
horizontal, L2 la loi du pouce (44 px) sur mobile, L3 tout élément large
défile dans un cadre, L4 zéro erreur console. Captures hors dépôt
(LOCALAPPDATA JosanV10), le dépôt ne porte que le manifeste d'empreintes
(OEIL-MANIFEST.json) et le rapport du dernier lauf (OEIL-LETZTER-LAUF.json).

Preuve de vie : premier lauf le 27.08 sur l'écran public Anmeldung,
référence posée, et DEUX trouvailles réelles dès le premier regard.
Première : cinq cibles sous la loi du pouce sur mobile, dont l'œil du mot
de passe à 25 px et « Passwort vergessen ? » à 17 px. Deuxième : un 404
non identifié au chargement, vu une fois sur six cellules. Les deux sont
déposées à la RETEST-QUEUE (ligne P3), le système les instruira : la
construction ne corrige pas l'app elle même.

Limite assumée de la version 1 : seul l'écran public est couvert. Les
écrans authentifiés exigeront une session dans le profil propre de l'Œil
(LOCALAPPDATA JosanV10, distinct de celui de la campagne) ; ce sera une
connexion unique, faite par le propriétaire, jamais par le système. La dimension
des langues s'ajoutera avec les écrans authentifiés.

### Pièce 2 : le balayage de la famille (ii), version 1. VIVANTE.

Fichier : scripts/v10/balayage/familie-ii.mjs. Ce qu'elle fait : recense
les exports de src que personne en production n'importe ni n'utilise.
Premier lauf : 1956 exports examinés, 380 candidats sans lecteur de
production. Rapport : BALAYAGE-FAMILIE-II.md, avec son avertissement en
tête (candidats, pas condamnés ; l'entrée 158 du Wortlaut rappelle qu'un
code d'apparence morte peut être VOULU ; les fichiers de src/data
touchent à la migration Phase M et peuvent être des infrastructures
dormantes légitimes). Le triage ira à la file en RESERVE, condition de
sortie : la clôture des cent tests, pour ne pas retarder la campagne.

### Pièce 3 : le banc génératif de la paie. VIVANTE, preuve faite.

Fichier : src/__tests__/v10.generativ.lohn.test.js. Ce qu'elle fait :
120 mois de paie fabriqués en masse, reproductibles (graine fixe), contre
quatre invariants de doctrine : P1 l'accord au centime entre la somme des
lignes DATEV et le brutto de chaque homme (doctrine du n°230 et du TEST
48) ; P2 jamais de montant ni d'heure négatifs ; P3 IDENTITY, désactiver
n'importe quelle règle ne renumérote aucune autre (Wortlaut 159,
généralisation du n°292) ; P4 le déterminisme du calcul. Preuve de vie et
de non vacuité, mesurée le 27.08 : 299 hommes générés, 842 lignes DATEV
dont 543 lignes de Zuschlag, quatre propriétés vertes en une seconde et
demie. Le banc entre dans la suite ordinaire : chaque worker de la
campagne le rejoue désormais à chaque tick sans le savoir.

### Pièce 4 : le cadre SCHIRM. VIVANT, preuve faite en production.

Fichiers : scripts/v10/schirm/schirm.mjs (le runner et le contrat),
scripts/v10/schirm/proben/ (les sondes), scripts/v10/gemeinsam.mjs (les
pièces communes aux outils). Le contrat d'une sonde tient en une page en
tête du runner : un nom, ce qu'elle exige (écran public ou session), son
origine (le défaut ou la loi d'où vient le SOLL), et un geste qui lit
l'écran et consigne assertions et mesures. Une sonde ne sème rien et ne
détruit rien ; les preuves à semis restent aux workers. Doctrine du
verdict écrite dans le runner : un lauf local est un TICKET, seul un lauf
sur josan-cockpit.de vaut preuve de production ; les sondes de session ne
tournent qu'avec le profil propre de la V10, jamais celui de la campagne,
et sont SAUTÉES avec motif sinon (jamais de faux vert).

Première sonde : anmeldung-sprachen, la garde de l'entrée de la maison.
Les six langues offertes avec leurs signes, le passage au français et au
turc change réellement l'écran, aucune clé brute du dictionnaire, le turc
porte ses signes hors du nom de la langue, le retour à l'allemand rend
l'écran de départ caractère pour caractère, zéro erreur console. Preuve
de vie le 27.08 : 15 assertions sur 15, vertes en LOCAL puis en
PRODUKTION (lecture seule de l'écran public). Le précédent qu'elle garde :
les diacritiques payées par la campagne et le mélange de langues des
n335 et n336.

La migration des preuves de campagne vers SCHIRM peut commencer : elle
appartient aux workers (ils connaissent leurs preuves), sonde par sonde,
après la clôture des cent tests.

### Pièce 5 : les balayages des familles (i) et (iii). VIVANTS.

Fichiers : scripts/v10/balayage/familie-i.mjs et familie-iii.mjs. La
famille (i) se traque par sa forme la plus dangereuse, l'écriture née
d'un montage : tout bloc useEffect ou setInterval qui contient une
écriture de base (sSet, spiegelSchreiben, insert, upsert, update, rpc,
et le .delete() sans argument qui signe supabase). Premier lauf : cinq
candidats, dont QUATRE faux positifs instructifs (des searchParams.delete
de nettoyage d'URL) retirés de la chasse en affinant le marqueur ; reste
UN candidat, le chargeur de démarrage (App.jsx l.519). La famille (iii)
se traque par la promesse chiffrée sans mécanisme : un nombre suivi d'une
unité de temps dans un texte d'écran, introuvable dans le code du fichier
et du dossier, chaînes retirées. Premier lauf : TROIS candidats dont un
aiguisé (« TÜV läuft in 3 Wochen ab » quand l'échelle décidée est
60/30/7 jours et qu'aucun 21 ne vit au code), plus 145 textes
« automatisch » inventoriés sans verdict comme terrain de chasse. Ligne
de triage déposée à la file en RESERVE, le cas TÜV libérable avant.

### Prochaines pièces de la phase A, dans l'ordre

La phase A a livré ses cinq pièces. Reste, hors phase A : le routeur de
modèles, qui attend la clôture des cent tests par prudence envers le
superviseur qui tourne ; puis la phase B (la Porte, le Greffier, la
Sentinelle).

### Ce qui revient à le propriétaire, sans urgence

Les cinq décisions de doctrine du concept (chapitre 15), et un geste :
la connexion unique du profil de l'Œil, le jour où la matrice s'étendra
aux écrans authentifiés.


## 28.08.2026 : LA SÉRIE UNIQUE EST DÉCIDÉE ET SON REGISTRE EXISTE

Trois phrases de le propriétaire, transcrites verbatim au chapitre 18 du concept
et en tête du registre : tout à zéro ; les trois séries en une seule ;
rien d'oublié, rien d'ignoré. Le chapitre 18 du concept a été réécrit en
conséquence (la simple absorption des séries est remplacée par la
CAMPAGNE ZÉRO), et le registre des Reviere est né :
docs/AUTOPILOT/V10/REVIERE.md. Vingt six Reviere dans l'ordre du danger,
l'argent en premier ; un formulaire de dossier en quatre parties
(état civil, batterie des quinze axes, scénario, verdict) ; et la loi de
complétude en SIX GARDES exécutables, qui prouvent par énumération que
la fusion ne perd rien : les cent tests, les quinze axes, les six
transversaux, chaque clause du Wortlaut, chaque recoin du code, et
chaque défaut n<NNN> déjà payé. La phase des axes de la v6 est annulée ;
sa file et la clôture de son ledger restent à finir proprement. La
Campagne Zéro s'ouvrira quand la Porte et le Greffier existeront.

Prochaine pièce de construction : les six gardes du registre, en code
(le Greffier naissant), pour que la loi de complétude soit mesurable
avant le premier dossier joué.


## 28.08.2026, suite : LA QUESTION DE LE PROPRIÉTAIRE TROUVE DEUX TROUS, ET LE
## GARDE DE COMPLÉTUDE NAÎT ROUGE

le propriétaire demande : « tu es sure que u na rien oublir? et que tu n as pas
simplifier les scenarios? je ne veux pas de simplification..u es sure
que ta fusion n a rien gater? ». La réponse honnête était non, pas
encore prouvable, et sa méfiance a découvert deux vrais trous, réparés
dans le registre : premièrement la LOI ANTI-SIMPLIFICATION (1bis)
manquait, elle est écrite : la fusion réorganise où les choses se
jouent, jamais ce qui est exigé ; les dossiers citent les clauses
sources verbatim et le garde G1 passe au niveau de la CLAUSE ; la
réouverture croisée préserve la boucle des axes. Deuxièmement le garde
G7 manquait : les fins ouvertes de la v6 (les RESERVE, les lignes
d'ABDECKUNG, les STALE-PASS, les conditions de sortie datées) sont
héritées nommément, pas seulement les verdicts clos.

Et la complétude est devenue MESURABLE : le garde
scripts/v10/gardes/vollstaendigkeit.mjs énumère et compare à la table
de répartition (ZUTEILUNG.json). Premier lauf, ROUGE assumé, les vrais
chiffres du travail restant : 100 tests, 159 entrées du Wortlaut, 188
défauts n155 et au delà, 31 fins ouvertes, soit 478 éléments à
revendiquer un par un avant que le registre ait le droit de se dire
complet. Le garde restera rouge jusque là, et c'est sa fonction.


## 28.08.2026, fin de journée : LA V6 EST ARRÊTÉE, ET LA RÉPARTITION EST
## VERTE

Décision de le propriétaire, verbatim : « la v6 s arrete des maintenant..on fini
de construire completement la v10 et elle commence.. » puis « a) toutes
les corection a faire a la v6 seront faites dabord a la v10 avant le
debut des test.. ». L'arrêt est exécuté et prouvé : STOP posé (le
superviseur le respecte par construction), processus abattus, port 8931
fermé, aucun processus v6 survivant ; la tâche planifiée subsiste faute
de droits admin et se couche sur STOP à chaque déclenchement ; sa
suppression est un geste admin de le propriétaire, sans urgence. Le worker 88,
tué en plein chantier Q13, laisse ses modifications dans l'arbre :
matière d'adoption pour la pré-phase corrections. Acte de clôture en
tête de RESUME.md.

Puis « fait le contenu now » : la table de répartition a été remplie en
entier, les 100 tests à la main, le reste par règles puis par jugement,
les quinze derniers défauts relus au ledger. Le garde de complétude est
VERT : 478 sur 478. Conventions scellées au registre (3bis) : trois
preneurs spéciaux (METHODE-v10, OEIL, G3-tous-les-Reviere), R26 étendu
au Speicher et au backup, et la règle d'honnêteté : la répartition est
un classement, la rédaction des dossiers re-vérifie chaque héritage
contre le ledger et re-route par la table, jamais en silence.

La suite, dans l'ordre : la RÉDACTION des dossiers de Reviere (citations
verbatim, loi anti-simplification), la Porte et le Greffier (phase B),
la PRÉ-PHASE CORRECTIONS (finir toutes les corrections héritées de la
v6, décision a de le propriétaire), puis l'ouverture de la Campagne Zéro par R1.


## 28.08.2026, soir : LES 26 DOSSIERS EXISTENT, R1 EST LE MODÈLE

Le générateur a produit les vingt six squelettes plus le dossier des
preneurs spéciaux : chaque état civil est COMPLET et mécanique, hérité
de la table de répartition, avec les lignes sources exactes du corpus
pour chaque test repris. Les registres de la v6 sont déclarés archives
figées ; le texte se lit verbatim à la source au moment de jouer, jamais
copié, pour ne pas créer de seconde autorité.

R1 (Lohn-Monat et DATEV) est rédigé fin et sert de modèle : l ordre de
jeu du socle vers la porte de sortie, les étalons vivants de la campagne
comme SOLL (81,02 EUR ; 189,85 et non 189,84 ; les 165,00 et 120,00 EUR
du férié ; les cinq portes, cinq noms), la batterie des quinze rubriques
remplie pour ce territoire, le transversal du lieu avec ses clés, et les
frontières nommées avec la règle : une frontière se prouve des deux
côtés. Restent : la rédaction fine de R2 à R26 sur ce modèle, puis la
Porte et le Greffier, puis la pré-phase corrections, puis R1 se joue.


## 28.08.2026, nuit : LES VINGT SIX DOSSIERS SONT REDIGES

La redaction fine est COMPLETE : les vingt six Reviere portent chacun
leur scenario ordonne avec les etalons vivants de la campagne, leur
batterie des quinze rubriques remplie territoire par territoire (trois
rubriques SANS OBJET avec motif ecrit, la premiere au chat, les autres
a la coquille et a l Anmeldung : le formulaire l exige et le permet),
leur transversal du lieu avec ses cles exactes, et leurs frontieres
nommees des deux cotes. Dix-sept elements mal classes ont ete trouves
par la relecture au fil des passes et re-routes par la table, garde
toujours vert (478 revendiques). Les registres v6 restent archives
figees ; les dossiers pointent, le texte se lit verbatim a la source.

La suite de la construction, dans l ordre : la Porte (le deploiement
qui rejoue le patrimoine), le Greffier (le digest et les files), puis
la PRE-PHASE CORRECTIONS (les lignes OPEN de la file gelee, decision a
de le propriétaire : toutes les corrections de la v6 finies par la v10 avant
la Campagne Zero, l adoption du worker 88 en premier), puis R1 se joue.


## 28.08.2026, tard : LA PORTE EST VIVANTE ET VERTE, ET L'INSTRUMENT A
## APPRIS TROIS LEÇONS

La Porte (scripts/v10/porte/porte.mjs) rejoue le patrimoine entier en
cinq étapes sérielles et s'arrête au premier rouge : lint du code livré,
suite complète, build au code de sortie lu, matrice de l'Œil, SCHIRM
local ; avec --deploy s'ajoutent le deploy-guard, wrangler, et le
verdict SCHIRM de production. Premier lauf complet : VERTE en trois
minutes environ.

Sa mise au monde a payé quatre leçons, toutes gravées dans le code :
première, le périmètre du lint est le code livré, les brouillons
d'archive de la campagne ne gardent pas la Porte ; deuxième, le banc
n298 a refusé mon garde de complétude qui recopiait le motif du
registre, et il avait raison : le garde IMPORTE désormais l'autorité
unique, et la vérification a révélé que les numéros sous 10 sont
ambigus par construction (cinq blocs portent le (1)) : la règle G4 est
réécrite, les clés ambiguës retirées de la table ; troisième,
l'instrument de l'Œil mesurait du bruit : la police Inter en course
depuis Google Fonts (jusqu'à 51 % de pixels d'écart) puis le fond
VIDÉO de l'Anmeldung (rail-bg.mp4, chaque capture une image du film) :
l'instrument bloque désormais les polices externes, fige toute vidéo à
l'image zéro, et il est prouvé STABLE sur trois laufs ; quatrième, la
base des défauts connus : un défaut de loi hérité (les cinq cibles sous
44 px, en file de pré-phase) ne bloque pas la Porte, sinon elle
bloquerait le déploiement qui le corrige : elle ne rougit que sur du
NEUF, et la base fond à chaque correction.

Reste de la phase B : le Greffier. Puis la pré-phase corrections, puis
la Campagne Zéro.


## 29.08.2026, petit matin : LE GREFFIER V1, ET LA PRÉ-PHASE INVENTORIÉE

Le Greffier (scripts/v10/greffier/greffier.mjs) compile le DIGEST (l'état
du chantier en une page calculée : organes, dossiers, pré-phase,
fichiers de le propriétaire, ordre du chantier) et la VORPHASE (l'inventaire
mécanique des lignes OPEN de la file v6 gelée). Premier lauf : 21
lignes héritées, 4 P2 et 17 P3 : la P1 de la porte du planning avait
été payée par la v6 avant l'arrêt (n343). L'adoption du worker 88
porte 6 fichiers modifiés non commités (le chantier hoch, Q13). Les
organes au digest : complétude VERTE, Porte VERTE.

Prochain tick : la PRÉ-PHASE commence, adoption du worker 88 en
premier : examiner ses 6 fichiers, finir le chantier hoch (Wortlaut
173), banc, PORTE, déploiement, verdict d'écran en production.

## 27.08.2026 : LA PRE-PHASE CORRECTIONS EST VIDEE, ET L'ETAT REEL DE LA
## CONSTRUCTION EST NOMME

Decision (a) de le propriétaire executee jusqu'au bout : toutes les corrections
heritees de la v6 sont finies avant que la Campagne Zero ne commence. Les
vingt et une lignes de la file gelee portent chacune leur etat, et
dix-neuf defauts ont ete corriges, chacun par la Porte et deploye en
production.

Ce qui a ete paye, par famille. Les traductions d'abord : le n348 rend
l'attribut de langue au document (le navigateur applique les regles de
casse de la langue DECLAREE, le turc rendait ONEMLI sans son point) ; le
n349 tue le mot fantome roumain ; le n350 solde le LOT 4 de la relecture
des signes, trois cent quatre-vingt-deux valeurs relues une par une,
jamais en masse, vingt-huit faux positifs nommes et assumes, et un pin du
lot 1 retourne (la majuscule turque du i pointe est un İ) ; le n351
mesure le trou du detecteur et lui donne une seconde methode nommee, la
sonde des phrases longues, qui attrape vingt-quatre valeurs que les
jumeaux ne voyaient pas, dont une valeur anglaise dans la table
polonaise ; le n352 fait passer la liste PSA par le dictionnaire ; les
n354, n355 et n356 ecrivent trois cent quarante valeurs pour les libelles
que le gardien de couverture ne voit pas, sans elargir le gardien, chaque
domaine recevant son propre banc.

Les trois regles que le propriétaire a tranchees ensuite. Le n357 fait suivre a
la cloche de la Disposition la meme union que le Vorschlag et lui fait
nommer son motif exact, le canal de l'homme restant intact. Le n358 fait
entendre au score la priorite declaree, si bien que l'en-tete d'un groupe
replie porte enfin la couleur du pire. Le n359 ne fait taire la cloche
d'une occupation sans compte que lorsque l'occupation disparait, jamais
lorsque le sejour se termine.

Le reste enfin : le n360 fait nommer sa cible a chacune des cinq boites
de confirmation aveugles de la Verwaltung, avec un filet qui rougit si
une sixieme arrive muette ; le n361 fait survivre une page ouverte a la
bascule d'un deploiement, un seul rechargement, jamais deux dans la meme
minute ; le n362 fait passer les cinq cibles de l'ecran de connexion sous
la loi du pouce et arme l'Oeil pour nommer le 404 fantome le jour ou il
se remontre.

Trois lignes ne sont pas des corrections et sont consignees comme telles.
Le mecanisme de traduction des phrases construites et le format stocke des
notifications sont une seule et meme decision de doctrine, posee a le propriétaire
avec ses deux cent quarante-cinq gabarits recenses et ses branches, sans
qu'une seule ligne de code soit ecrite. La cinquieme porte du plan attend
son choix entre trois branches, et ecrire le rapport d'import serait deja
en choisir une. La preuve d'un salarie reel redevenu planbar est un etat
d'exploitation, pas un defaut.

L'ETAT REEL DE LA CONSTRUCTION, PUISQUE LA QUESTION EST POSEE. Sur les
neuf organes du concept, quatre existent et trois seulement sont entiers.
Le Patrimoine vit mais son routeur de modeles n'existe pas et trois
familles de defauts sur six ont leur balayage. L'Oeil vit, prouve stable,
mais il ne couvre qu'UN ecran, l'Anmeldung publique : les ecrans
authentifies attendent la connexion unique de le propriétaire, et avec eux les
lois des langues, les lois du design et le paquet mobile, qui ne sont pas
construits. La Porte est entiere. Le Greffier tient le digest et les
files, mais il n'instruit pas encore les dossiers ni ne propage les
consequences d'une decision. La Sentinelle, la Loi vivante, le
Confronteur, le Vigile, le Juge et l'Executeur ne sont pas construits :
ce sont les phases C et D, et le concept veut que chacun naisse avec son
banc a deux etages et sa preuve d'ecran.

Ce qui est construit est exactement ce que le concept exige pour que la
Campagne Zero s'ouvre : la Porte et le Greffier existent, les vingt-six
dossiers sont rediges, le garde de complétude est vert a 478 sur 478, et
la pre-phase est vide. Aucun Revier n'a encore ete joue. Le seul vrai
blocage est la connexion unique de le propriétaire au profil de l'Oeil, sans
laquelle aucun verdict d'ecran authentifie n'existe.

## 27.08.2026 : LE CHANTIER DE LA CONSTRUCTION TOTALE EST OUVERT, ORDONNE

Deux ordres de le propriétaire, verbatim : « les tests doivent se faire dans le
system pas ici » puis « non attention construit dabord totalement la v10
totalement » et « tu ne dois pas copier completement le system de la
v6...meme le system de la v6 doit etre update ». Lecture executoire : la
Campagne Zero ne se joue pas dans cette conversation ; elle attendra que
les NEUF organes existent ET que le systeme d'execution v10 soit
construit, ce systeme etant une RECONSTRUCTION, pas une copie : les onze
pannes mesurees de la v6 restent des acquis, l'architecture change (le
Greffier instruit a zero token, le routeur classe avant de payer, le
worker recoit un dossier prepare, la nuit appartient aux programmes
locaux).

L'ordre du chantier, du concept vers le code, chaque piece avec son banc
et sa preuve avant d'etre declaree vivante :

Phase A, reste. Piece A6 : le routeur de modeles (4.4). Piece A7 : les
lois du design a l'Oeil (5.3, palette extraite et verifiee par cellule).
Piece A8 : le paquet mobile v1 (5.5, profil mobile emule sur l'ecran
public ; l'appareil reel est un jalon). Les familles (iv), (v), (vi) du
chapitre 12 n'ont pas de balayage propre : elles NAISSENT des organes
(Confronteur, Vigile, Juge) et vivent dans leurs registres.

Phase B, reste. Piece B3 : le Greffier v2 (6.2) : les quatre registres
nouveaux (derives, journal de Voraussicht, livre des jugements, le
referentiel de l'Oeil existant deja en manifeste), l'instruction des
dossiers de Reviere, la propagation des consequences d'une decision par
le graphe d'impact. Piece B4 : la Sentinelle (6.3) : les invariants en
vivant dans l'app, journal de constats append only, temoin jamais acteur.

Phase C. Piece C1 : le Wortlaut compile (7.1), la couverture calculee
regle par regle, generee et committee. Piece C2 : le lignage des chiffres
(7.2), a l'etat des lieux d'abord : ce que la campagne a deja pose, puis
la surface exemplaire. Piece C3 : les questions chiffrees (7.3), le
format et le harnais de simulation.

Phase D, dans l'ordre du concept. Piece D1 : le Confronteur (8), le
Beweisalter calcule, la tournee, le registre des derives ; les frequences
de la Beweisrunde appartiennent a le propriétaire (15). Piece D2 : le Vigile (9),
le futur joue sur le vrai moteur, la Morgenlage ; horizon et
destinataires appartiennent a le propriétaire (15). Piece D3 : le Juge (10.1),
le proces des decisions, le livre des jugements ; jamais d'amendement.
Piece D4 : l'Executeur borne (10.2), le cadre qui refuse tout tant que
la liste blanche de le propriétaire est vide, les interdits definitifs graves
dans le code.

Le MOTEUR D'EXECUTION, lui, ne se construit pas dans ce chantier.
Ordre de le propriétaire, verbatim : « le syteme d execution des test doit etre
update et doit etre construit par rapport a l architecture de la
v10..donc construit dabord totalement la v10 ..son moteur d execution
on va elaborer le concept ensemble ». Le concept du moteur sera donc
ELABORE AVEC LE PROPRIÉTAIRE quand les organes seront debout ; rien n'en est
ecrit unilateralement. Les onze parades de la v6 restent l'inventaire
des pannes mesurees dont ce concept commun heritera. Le routeur de
modeles (4.4) se construit en BIBLIOTHEQUE pure (les regles de
classement et leur banc) : c'est un organe du Patrimoine ; la maniere
dont le moteur le consommera appartient au concept commun.

Regles du chantier, inchangees : serie stricte, aucun agent, aucun
parallele ; la Porte avant chaque commit qui touche du code livre ;
le Wortlaut en lecture seule ; les documents rediges sans tirets ;
les decisions de doctrine (chapitre 15) restent posees sans urgence.

## 27.08.2026, suite : LA PHASE A EST COMPLETE — ROUTEUR, LOIS DU DESIGN,
## VOLET MOBILE

Piece A6, le routeur de modeles. VIVANT, banc 7/7. Bibliotheque pure
(scripts/v10/routeur/routeur.mjs) : trois routes, la carte des outils
locaux qui fait foi (le banc prouve fichier par fichier qu'aucune route
ne mene au vide), et la regle du doute gravee : un art inconnu MONTE au
modele lourd, jamais ne descend — sous-payer un jugement coute un
defaut, c'est le seul interdit. Le routeur ne lance rien : la maniere
dont le moteur le consommera appartient au concept commun avec le propriétaire.

Piece A7, les lois du design a l'Oeil (concept 5.3). VIVANTES, stables.
L5, la palette : l'app se donne 427 couleurs dans ses sources (styles,
AuthGate, index) ; la loi attrape ce qui apparait a l'ecran sans exister
dans AUCUNE source — l'etat invente localement. Mesure : ZERO couleur
hors palette sur les six cellules, l'app est disciplinee. L6, le
contraste : 4.5 pour 1 (3 pour 1 en grand texte), le texte sur image ou
video compte a part (sansFond, jamais tu). Calibrage paye : l'emoji de
l'oeil du mot de passe rendait un ratio de 1.14 qui n'existait pas — un
glyphe couleur ignore la propriete color, l'instrument passe desormais
tout texte sans lettre ni chiffre. VERT stable sur deux laufs, integre a
la Porte (P4) qui a redéploye derriere.

Piece A8, le volet mobile (concept 5.5), version 1. VIVANT, vert du
premier coup : M1 le Service Worker s'enregistre, devient actif et
repond son empreinte de build sur son canal de diagnostic (C-76hXOC) ;
M2 la coquille demarre HORS LIGNE depuis le cache KERN ; M3 le retour en
ligne recharge du frais ; M4 la taille du paquet est consignee comme
etalon : 10,9 Mo dont 8,8 de code et 2,1 de medias — le budget dur
viendra d'une decision, jamais d'une invention. Ce que la v1 ne prouve
pas est ecrit dans le rapport : les gestes vitaux attendent la session
du profil v10, le clavier virtuel et la camera n'existent qu'a
l'appareil reel.

Les familles (iv), (v), (vi) du chapitre 12 n'ont pas de balayage
propre : elles naitront des organes de la phase D et vivront dans leurs
registres. Prochaine piece : le Greffier v2 (phase B), puis la
Sentinelle.

## 27.08.2026, suite : LA PHASE B EST COMPLETE — GREFFIER V2 ET SENTINELLE

Piece B3, le Greffier v2. VIVANT, banc 9/9. Trois capacites neuves.
Les registres de la phase D existent (register.mjs) : derives,
Voraussicht, jugements — JSONL append only, id monotone attribue par le
registre seul (jamais par l'appelant), doublon de fait ouvert refuse, la
cloture cite le fait qu'elle clot, et le banc d'unicite rejouable a
froid — la lecon des collisions, apprise deux fois par la campagne,
gravee dans l'ecriture elle-meme. Le banc ecrit dans un bac a sable :
les registres reels ne recoivent jamais une entree d'essai.
L'instruction des dossiers (instruktion.mjs, greffier --dossier R01) :
le dossier du Revier verbatim, ses revendications de la table, les
clauses du Wortlaut LUES A LA SOURCE au moment de la compilation
(jamais une seconde autorite), les faits ouverts des registres, l'etat
des organes — un seul fichier, pret : le magistrat ne cherche plus, il
recoit. La propagation d'une decision (--entscheidung 172) dresse la
liste de rejeu : le Revier qui revendique la clause, les dossiers qui la
citent, le code livre qui la porte (sept fichiers retrouves pour la 172
au premier essai) — la liste est DRESSEE, jamais executee.

Piece B4, la Sentinelle. VIVANTE, banc 8/8, deployee. Trois postes de
garde dans l'app : S1 l'ecriture nee du chargement (le crochet du
storage — il n'importe jamais le temoin, le temoin s'y inscrit — et la
fenetre qui se ferme au premier geste de l'utilisateur ou a huit
secondes) ; S2 le reglage qui prive tout le monde, poste dans
kandidatenBefund, l'autorite unique que tous les ecrans consultent (le
cas fondateur : 69 bloques d'un coup, decouvert des semaines trop
tard) ; S3 la paie au centime, postee a la fabrication du fichier
DATEV (doctrine du n230). Journal state:sentinelle borne a 200,
dedoublonne par session, entre dans la portee de la SAUVEGARDE (le
garde du backup l'a exige au premier rouge — un journal fait partie de
la photo) et hors de la portee du reset comme les autres journaux.

LE BANC A PAYE A LA NAISSANCE : deux constats tires coup sur coup
faisaient une course lecture-ecriture sur le meme document — le second
effacait le premier. Le journal est desormais SERIALISE (une chaine de
promesses : chaque ecriture lit l'etat laisse par la precedente). Le
temoin qui perd des constats sous la charge aurait ete pire qu'aucun
temoin : le banc l'a refuse avant le premier jour.

Reste du chantier : la phase C (le Wortlaut compile, le lignage, les
questions chiffrees), puis la phase D (Confronteur, Vigile, Juge,
Executeur borne), chaque organe avec son banc avant d'etre declare
vivant.

## 27.08.2026, suite : LA PHASE C EST COMPLETE — LA LOI VIVANTE

Piece C1, le Wortlaut compile. VIVANT, banc au vert. La couverture est
un CALCUL (scripts/v10/loi/wortlaut-abdeckung.mjs -> WORTLAUT-ABDECKUNG.md) :
163 entrees marquees, chacune liee a ses preuves par trois sources (le
code livre qui la cite, le Revier qui la revendique, les dossiers).
Premiere compilation : TROIS regles sans preuve (5, 8, 9 — des
fonctions construites que personne ne cite par ces petits numeros : la
premiere dette de la Campagne Zero, nommee), les numeros ambigus
d'avant la numerotation continue en section dediee (la lecon G4 :
cinq blocs portent le (1), leur preuve se lie par le titre, les compter
en dette serait faux), et UN module sans loi : abschluss, qu'aucune
citation du Wortlaut ne touche — le code sans loi, nomme.

Piece C2, le lignage des chiffres : ETAT DES LIEUX, pas de construction
neuve, et c'est motive. Le registre DATA-LINEAGE de la campagne est
riche et prouve (plus de vingt faits d'argent avec autorite unique,
ecrivains, consommateurs et preuves d'ecran — les n230, n231, n240 y
sont soldes) ; des surfaces exemplaires existent deja (la provenance du
taux au title, les lignes depliees de geldLinie, l'abschlussVermerk
dans chaque fichier exporte). La GENERALISATION « sur tout montant, un
geste deplie sa genealogie » est du travail de Campagne, Revier par
Revier : la batterie du chapitre 18 la porte, et inventer un widget
global sans decision de design serait une porte de trop.

Piece C3, les questions chiffrees. VIVANT, banc au vert. Le format et
son GARDE (scripts/v10/loi/frage.mjs) : une question nait par --neu
avec ses clauses lues verbatim a la source ; --pruefe refuse la
question nue — membre manquant, preference glissee, branche unique,
clause infidele a la source, prix absent sans aveu date. Le prix se
mesure (banc, simulation de l'Einsatzsteuerung — la machine existe,
simulationAnlegen, listes d'actions a peremption —, differentiel
d'ecran) ; le garde ne verifie pas la verite du chiffre, il verifie
qu'aucune question ne part nue.

Reste : la phase D — le Confronteur, le Vigile, le Juge, l'Executeur
borne, dans cet ordre.

## 27.08.2026, nuit : LA PHASE D EST COMPLETE — LES NEUF ORGANES SONT
## DEBOUT

Piece D1, le Confronteur (concept 8). VIVANT, banc au vert. Le
Beweisalter du materiel (l'age de la derniere vue d'une position encore
dehors — rentree, elle disparait du compte) et des vehicules (l'age du
dernier protocole). La tournee ne demande que le vieux, adressee au bon
role, et se tait sur ce qui est deja au registre (§39). La confrontation
echouee inscrit la QUATRIEME famille au registre des derives — nommee,
chiffree, datee, JAMAIS corrigee : le banc prouve sur la source qu'aucune
fonction d'ecriture du livre n'existe. Les frequences (30 j materiel,
90 j vehicule) sont une PROPOSITION datee — la decision appartient a la
direction. Runner : BEWEISRUNDE.md depuis un instantane.

Piece D2, le Vigile (concept 9). VIVANT, banc au vert. Les murs dates
avec leur homme et leur GESTE, calcules par les VRAIS moteurs importes
(dokumenteVon de la Verwaltung, tuevInfo du Fuhrpark — jamais une
copie) : documents Pflicht (le cas fondateur des 69 bloques), echelons
TÜV, Verfall du 30.03 (Wortlaut 144). La Morgenlage par le journal de
Voraussicht : nouveau dit, deja-dit tu, regle CLOS en le disant. Le banc
prouve que le Vigile n'importe ni storage ni repository : prevenir n'est
pas decider. La capacite, l'Überzeit, l'argent et le materiel sont les
prochains echelons, nommes dans le contrat. Piege paye : ma fixture
posait istVoraussetzung sur le type au lieu de pflicht — la regle
canonique (istVoraussetzung lit typ.pflicht) me l'a refuse, comme elle
avait refuse l'ecran du n075.

Piece D3, le Juge des regles (concept 10.1). VIVANT, banc au vert. Le
format d'annexe (PROGNOSE / BIS / MESSGERAET), le docket ne des annexes
echues sans jugement (aucune n'existe encore, le docket nait vide et
c'est dit), le verdict au registre des jugements (gehalten, uebertroffen,
verfehlt) — et « verfehlt » devient une QUESTION, jamais un amendement :
le banc prouve sur la source qu'aucun chemin d'ecriture n'existe chez le
Juge, et qu'on ne juge pas une regle fantome.

Piece D4, l'Executeur borne (concept 10.2). VIVANT, banc au vert. La
liste blanche NAIT VIDE (WEISSLISTE.json — elle appartient a le propriétaire,
entree par entree) et vide, l'Executeur refuse TOUT : c'est sa preuve de
vie. Les cinq interdits definitifs sont graves et prouves : argent,
droits, discipline et notation, Wortlaut, reglages d'exploitation — un
interdit refuse MEME si la liste le portait, la doctrine prime. Sans
regle qui fonde, sans chemin de retour, l'acte est refuse ; l'ambigu
REMONTE a un humain. Le chemin heureux existe pour le jour ou le propriétaire
listera.

LE BANC N298 A PAYE UNE TROISIEME FOIS : mes trois organes neufs avaient
RECOPIE le motif du registre du Wortlaut au lieu d'importer l'autorite.
L'autorite (wortlaut-registre.mjs) s'est etendue de deux primitives
(eintragMarken, eintragVerbatim) et les organes importent — le motif ne
vit qu'a un endroit, et meme les bancs le comptent par l'autorite.

LES NEUF ORGANES SONT DEBOUT : Patrimoine, Oeil (six lois, volet
mobile), Porte, Greffier (registres, instruction, propagation),
Sentinelle (trois postes en vivant), Loi vivante (couverture calculee,
lignage etat des lieux, questions chiffrees), Confronteur, Vigile, Juge
et Executeur borne. La suite : 9318 tests sur 618 fichiers, la Porte
verte, tout deploye.

CE QUI ATTEND, ET QUI : la connexion unique de le propriétaire (les ecrans
authentifies de l'Oeil, les verdicts d'ecran de la pre-phase) ; le
CONCEPT DU MOTEUR D'EXECUTION, a elaborer ENSEMBLE (son ordre du
27.08) ; les decisions de doctrine du chapitre 15 (liste blanche,
frequences de la Beweisrunde, horizon de la Morgenlage, environnement
d'essai, approbation du referentiel de l'Oeil) et les deux decisions
posees en route (mecanisme des phrases construites l.253/l.261, import
de classeur l.264) — toutes sans urgence, toutes chez le propriétaire.

## 27.08.2026, nuit avancee : LE MOTEUR EST CONSTRUIT, ET IL ATTEND LE
## GESTE DE LE PROPRIÉTAIRE

Le concept a ete fige avec les decisions de le propriétaire (« 1 neuf 2oui 3 le
neccessaire », « tout doit fonctionner avec opus ... sans multiagent »,
« les test doivent se faire 24h/24 ne doivent jamais s aretter ») et le
moteur est construit piece par piece, banc 16/16, Porte verte, deploye.

Les pieces, et ou elles vivent (scripts/v10/moteur/) :

logik.mjs, les decisions pures : les verdicts d'ecluse (libre, tenue,
orpheline — un moteur mort ne condamne pas la maison, la regle du
24h/24), l'empreinte de build, la limite d'usage LUE avec son heure de
reprise, l'ordre de relevee du concept, la classification des sorties
de worker et l'attente croissante 5/15/45 qui plafonne. La decision
« tout avec opus » y est gravee : WORKER_MODELL = claude-opus-5.

schleuse.mjs, l'ecluse en fichiers : deux verrous (D pour le tick
entier, MESS pour la fenetre build/deploy), la reprise d'un verrou
orphelin EN LE DISANT, et une lecon payee au banc a la naissance : le
PID n'est jamais une preuve de propriete, seul le NOM rend le verrou —
deux roles du meme processus ne se volent pas l'ecluse.

ausgang.mjs, les boites de sortie : les couloirs ne touchent JAMAIS les
registres ; chacun append dans sa boite, le Greffier seul ingere
(rename atomique, dedoublonnage par schluessel via le registre des
constats — quatrieme registre, prefixe K, ne ce jour).

ronde.mjs, les quatre boucles entrelacees : couloir A les sondes de
production toutes les 10 min, couloir B l'Oeil et le mobile a chaque
build neuf, couloir C le calcul pur toutes les 30 min (Vigile et
Confronteur sautes AVEC MOTIF tant que l'instantane n'existe pas),
couloir D l'ingestion toutes les 5 min, et la Porte toutes les 2 heures
(decision 2). Chaque couloir attend la fenetre de mesure avant de
lancer un outil qui lit le sol ; la Porte prend desormais elle-meme
SCHLEUSE_MESS pour toute sa course (cablee dans porte.mjs).

serie.ps1, le superviseur seriel : les onze lecons de la v6 par leur
NOM, corps neuf — STOP, ronde relevee par PID, CLI re-resolu MSIX
d'abord, worker opus en processus separe avec timeout 75 min et
adoption, sortie classee par le pont moteur-cli.mjs (aucune logique
recopiee en PowerShell : la verite vit dans logik.mjs, testee), limite
attendue exactement pendant que la ronde continue, drapeau sur le
Bureau quand il faut le propriétaire, machine tenue eveillee, journal.

greffier --naechste : le choix du prochain travail (constats, derives,
jugements, puis le Revier courant de KAMPAGNE-STAND.json, R01 par
defaut) et son instruction automatique. Preuve de vie : registres
vides, il rend le Revier R01 instruit.

PROMPT-MOTEUR.md, le contrat du worker : UNE page (le banc borne a
5000 caracteres, contre les 52 Ko de la v6), les sept gestes, l'ecran
au centre, les interdits graves, MOTEUR_STATUS en sortie.

install-moteur.ps1, status-moteur.ps1, stop-moteur.ps1 : les gestes
d'exploitation. L'installation N'EST PAS FAITE : elle est le geste de
le propriétaire, avec ses deux prealables dits dans le script meme — le profil
v10 du navigateur (fenetre-anmeldung.mjs, ses identifiants a lui,
une fois) et le retrait du STOP.



## 27.08.2026, matin : PREMIER TICK DE LA CAMPAGNE ZERO — LE MOTEUR
## TOURNE, ET IL EST AVEUGLE

Le superviseur a lance son premier worker a 09h00 avec le dossier R01
(Lohn-Monat et DATEV). Le tick n'a pas rendu de verdict de Revier : il a
trouve deux choses avant, et toutes deux comptent plus que le dossier.

LE BLOCAGE, mesure a l'ecran et non deduit. Le contrat met l'ecran de
production au centre : « le verdict est l'ecran du navigateur en
production (josan-cockpit.de, profil v10) ». J'ai ouvert ce profil, en
production, a 09h05. Le dossier du profil N'EXISTAIT PAS
(PROFIL_EXISTE_AVANT = false), la page a rendu « JOSAN Cockpit —
Einsatzplanung », l'ecran d'Anmeldung, un champ de mot de passe, et pas
un mot du Lohn. Capture v10-r01-profil-sans-session.jpeg. Le profil vide
que la mesure a cree a ete efface aussitot : un profil present mais sans
session ferait tourner les sondes « sitzung » sans authentification et
rougir a faux, la ou l'absence les fait sauter proprement avec motif.

La consequence n'est pas locale a R01 : TOUS les Reviere ont leur verdict
a l'ecran authentifie. La Campagne Zero entiere attend le geste unique de
le propriétaire, celui que install-moteur.ps1 nomme deja parmi ses prealables :
node scripts/v10/oeil/fenetre-anmeldung.mjs, se connecter une fois,
fermer la fenetre. Le moteur, lui, tourne : la ronde a fait ses couloirs
et la Porte est verte. Il tourne a vide.

n363, ET C'EST LA LECON PAYEE : LE MOTEUR NE SAVAIT PAS LIRE LE MOT
« BLOQUE ». Le contrat impose au worker de sortir sur exactement une
ligne, MOTEUR_STATUS: OK ... ou MOTEUR_STATUS: BLOCKED <motif>. La
classification (logik.mjs) ne lisait que le mot OK, et retombait sinon
sur le code de sortie : « ... || code === 0 ». Or un worker bloque sort
PROPREMENT, code 0. Sa declaration de blocage etait donc classee OK, la
serie remettait le compteur d'echecs a zero, reprenait le meme dossier
bloque, et relancait un worker aussitot. Le moteur aurait tourne en rond
24 h/24 sur un blocage qu'il s'annoncait a lui-meme, sans jamais poser le
drapeau qui appelle le propriétaire. La famille est celle du declencheur
manquant, prise par l'autre bout : le mot etait ecrit, personne ne le
lisait.

Corrige en deux etages, rouge-avant sur chacun. UNIT : deuteStatusZeile
lit la DERNIERE ligne qui COMMENCE par le statut (le contrat lui-meme
cite « ou MOTEUR_STATUS: BLOCKED <motif> » et un worker peut le reciter :
seul un debut de ligne compte), rend le motif tel qu'il est ecrit, et
« sans motif » quand il est nu ; klassifiziereSortie lit ce statut AVANT
le code de sortie. KETTE : la serie a desormais sa branche BLOCKED, qui
pose le drapeau du Bureau AVEC LE MOTIF et le journal du worker, fait
croitre l'attente sur les paliers existants 5/15/45 sans en inventer un
nouveau, et laisse la ronde continuer seule. Banc v10.moteur 16/16, avec
le rouge-avant mesure sur les deux etages.

CE QUI N'A PAS ETE TRANCHE. Quand un Revier ne peut pas etre juge a
l'ecran, la serie doit-elle insister sur lui ou passer au suivant en
nommant ce qu'elle laisse ? C'est une question de doctrine, elle ne se
tranche pas dans un tick : Q18 est posee, chiffree, garde vert
(FRAGEN: 1 question, 0 faute). Le prix est mesure en ticks pour la
branche (a) et en couverture de rubriques pour la branche (b), avec
l'aveu date de ce qui manque a chacune.

R01 N'A DONC PAS AVANCE, et le registre ne dit pas le contraire : aucune
rubrique n'est declaree jouee, aucun verdict n'est ecrit sur une preuve
de machine. Le tick sort sur BLOCKED, avec son motif.


## 27.08.2026, 09h41 : LE BLOCAGE TENAIT SUR UN FAIT QUE PERSONNE
## N'AVAIT RE-MESURE

Deuxieme tick de la Campagne Zero, meme dossier R01. Le profil de la V10
n'existait toujours pas : le geste unique n'avait pas ete fait entre les
deux ticks, et R01 restait injouable a l'ecran authentifie. Un tick qui
se contente de redire cela tourne en rond, et le contrat l'interdit. Je
suis donc alle voir POURQUOI personne ne peut plus ouvrir de session.

CE QUE J'AI TROUVE DANS L'HERITAGE. Le ledger du lot L209 (22.08) porte
un P0 declare BLOCAGE DE CAMPAGNE : « TROIS soumissions, AUCUNE ne
declenche le moindre appel reseau ». Le worker de l'epoque avait joue le
geste avec le coffre DPAPI, colle les identifiants, et le formulaire
n'etait jamais parti. Il avait laisse trois choses a instruire, dans
l'ordre, sans rien improviser sur les identifiants : (a) le bouton
est-il bien type submit dans ce form, (b) le composant garde-t-il les
identifiants dans un etat React que le collage ne nourrit pas, (c) la
deconnexion silencieuse a-t-elle son mot a l'ecran.

CE QUE J'AI MESURE, ET LA MANIERE. Les trois branches se prouvent SANS
un seul identifiant reel : une adresse en .invalid et un mot de passe
faux repondent a la question « le formulaire part-il ». Trois mesures en
production, sur josan-cockpit.de :

  A, la FRAPPE : le POST /auth/v1/token?grant_type=password s'en va, 400
     revient, l'ecran ecrit « E-Mail oder Passwort falsch. »
  B, le COLLAGE (Input.insertText, exactement ce que produit un Ctrl+V ou
     un gestionnaire de mots de passe) : le meme POST, le meme message.
  C, le RE-RENDU, et c'est la mesure qui tranche (b) sans envoyer quoi
     que ce soit : la valeur collee SURVIT au changement d'onglet, 24 et
     14 signes avant comme apres, ZERO appel d'authentification. Un input
     controle dont l'etat serait reste vide se reviderait a cet instant.

Le P0 ne se reproduit plus, sur les trois branches ((c) avait deja son
mot depuis les n°338 et n°339). Il est clos au registre, K-0002, avec
ses captures. La consequence est grande : plus RIEN ne separe la
Campagne Zero de son ecran authentifie, sinon le secret lui-meme.

LA LECON PAYEE, ET ELLE EST DE LA FAMILLE DU FAIT PERIME. Un blocage
herite se cite, il ne se re-mesure pas — et pendant cinq jours il a tenu
lieu de verite. Le prix est double : le worker du 22.08 a conclu a
l'impossible sur un instrument, et les deux ticks du 27.08 ont demarre
en croyant la porte murée alors qu'elle etait ouverte. Un fait qui BLOQUE
une campagne merite d'etre re-mesure au premier tick qui le rencontre,
avant d'en tirer la moindre conclusion. Une sonde SCHIRM rejouable garde
desormais ce fait (anmeldung-formular, 10 assertions, en production) — et
elle ne SOUMET rien : une tentative de connexion a chaque ronde userait
le quota d'authentification du vrai domaine et pourrait fermer la porte
a le propriétaire lui-meme.

n°364 : UN PROFIL PRESENT N'EST PAS UNE SESSION VIVANTE. Deux portes
payaient la meme confusion. La fenetre du geste unique annoncait « la
session vit dans le profil V10 » a toute fermeture et sortait 0, que
le propriétaire se soit connecte ou non : la campagne attendait un geste dont
personne ne savait dire s'il avait eu lieu. Et le SCHIRM ne testait que
la PRESENCE de --profil : une sonde « sitzung » se serait jouee devant
l'ecran d'accueil et aurait rougi a faux — le tick precedent avait deja
paye ce prix en effacant a la main le profil vide qu'il venait de creer.
Corrige par un seul fait, lisible : sitzungImSpeicher(cles) vit dans
gemeinsam.mjs et rend vrai si une cle sb-<ref>-auth-token porte un
access_token non vide ; vide, illisible ou absente, c'est une absence de
session. La fenetre releve la session PENDANT qu'elle vit (elle ne peut
plus se lire une fois fermee) et sort VERT ou ROUGE avec son code ; le
SCHIRM lit la session une fois au lancement, et un profil sans session
fait SAUTER les sondes « sitzung » AVEC LEUR MOTIF. Rouge-avant mesure :
7 assertions sur 7 en echec. Vert apres : 7 sur 7, puis 9341 sur 9341 au
banc complet, et a l'ecran « profil : session ABSENTE » sur un profil
vide, aussitot rendu.

Q19 EST POSEE, ET ELLE N'EST PAS TRANCHEE. Puisque le formulaire part,
la seule chose qui manque est le secret. Deux textes de le propriétaire disent
deux choses : le code de la V10 ecrit « Le systeme n'entre JAMAIS
d'identifiants », la liste blanche du superviseur de la v6 autorise
nommement le worker a appeler le coffre DPAPI, et ce coffre est toujours
la, intact. Ce n'est pas au worker de choisir : trois branches, leurs
prix, et l'aveu date pour celle qui ne se chiffre pas encore. Garde
verte, 2 questions, 0 faute.

R01 N'A TOUJOURS PAS AVANCE, et le registre ne dit pas le contraire :
aucune rubrique de la batterie n'est declaree jouee. Mais le tick ne sort
plus sur le meme motif que le precedent : la porte du Lohn n'est plus
muree, elle attend une cle, et la question de savoir qui la tourne est
posee par ecrit.


## 27.08.2026 · R01 — CE QUI SE JOUE SANS LA CLÉ

LE BLOCAGE, RE-MESURÉ ET NON CITÉ. C'est la leçon d'hier, appliquée le
lendemain : un fait qui bloque une campagne se re-mesure au premier tick
qui le rencontre. Mesure de 10:12 — le profil V10 EXISTE maintenant, créé
à 09:48, et il ne porte AUCUNE session : « profil : session ABSENTE ».
Quelqu'un a donc ouvert la fenêtre du geste unique et l'a refermée sans
connexion aboutie. Le n°364 avait raison d'avance : un profil présent
n'est pas une session. Q19 reste sans réponse, les écrans authentifiés
restent fermés.

MAIS DEUX TICKS AVAIENT DÉJÀ SORTI SUR CE MOTIF, ET UN TROISIÈME AURAIT
ÉTÉ UN CERCLE. La question à se poser devant une porte fermée n'est pas
« puis-je entrer ? » mais « qu'est-ce qui se joue dehors ? ». La batterie
du R01 répondait, à sa toute première rubrique : A1 exige les droits du
lieu « à l'écran ET AU RÉSEAU », et sa branche ANONYME ne demande ni
compte, ni mot de passe, ni rôle. C'est aussi la plus grave des branches :
personne n'a besoin d'un secret pour l'exploiter.

A1 · BRANCHE ANONYME : JOUÉE, VERTE, EN PRODUCTION. Des deux côtés de la
même porte. À l'écran, le lien profond /lohn sans session rend le
formulaire de connexion et rien d'autre — zéro mot d'écran de paie, zéro
montant en euros. Au réseau, sur le projet que le bundle servi désigne
lui-même (l'adresse et la clé publiable sont RELEVÉES DANS LA PAGE, jamais
écrites dans la sonde : on interroge ainsi le projet auquel l'application
parle vraiment), les huit clés de l'argent du Revier répondent HTTP 401,
« permission denied for table app_state ». Et anon est refusé aussi en
INSERT, en PATCH et en DELETE : le refus est au niveau du GRANT, avant
même la RLS. Rien n'a été approché de l'argent des 69 — le PATCH et le
DELETE portaient un filtre qui ne peut désigner aucune ligne réelle, et
l'INSERT visait une clé P-*.

n°365 : UNE SONDE QUI PROUVE UN REFUS NE POUVAIT PAS ÊTRE VERTE. Le
premier lauf de cette sonde a rendu, en production, 15 assertions sur 15
VERTES et un verdict ROUGE. Motif : le SCHIRM rougit sur toute erreur de
console, et le navigateur écrit « Failed to load resource… 401 » une fois
par refus. Les dix lignes rouges ÉTAIENT la preuve. Toute la famille des
sondes de sécurité était donc injouable au SCHIRM, et personne ne l'avait
su parce que personne n'avait encore écrit de sonde qui mesure un refus.

LE REMÈDE NE POUVAIT PAS ÊTRE « IGNORER LA CONSOLE » — ce serait crever
l'œil pour ne plus voir la poussière. Une sonde DÉCLARE désormais ce
qu'elle provoque, et sa déclaration coûte trois choses, faute de quoi elle
n'absorbe RIEN : `muster` (ce qu'elle attend, nommé), `warum` (en quoi
cette ligne est une preuve et non un incident, écrit au rapport) et
`hoechstens` (combien au plus). Le plafond n'est pas une formalité : une
renonciation sans plafond finit par avaler la onzième ligne, celle qui
dirait qu'un mur est tombé. Et rien n'est jeté — les lignes absorbées
restent au rapport sous `console_absorbiert`, avec leur motif. Un
garde-fou qui efface sa raison d'être est un garde-fou qui cache un
manque. Rouge-avant mesuré : 11 assertions sur 11 en échec. Vert après :
11 sur 11, puis 9352 sur 9352 au banc complet, et à l'écran « 15/15
assertions · 10 refus attendus absorbés », SCHIRM VERT en production.

CE QUI N'EST PAS PARTI, ET POURQUOI JE LE DIS. Aucune ligne de
l'application n'a changé ce tick : le correctif vit dans le cadre
(scripts/v10) et dans un banc. Il n'y avait donc rien à déployer, et la
Porte a tourné en CONTRÔLE — cinq marches vertes, eslint, 9352 tests, le
build, l'Œil, le ticket local. Le verdict de production, lui, ne vient pas
d'un banc : il vient du SCHIRM joué sur josan-cockpit.de, bundle
index-B3A6mjuF.js, celui qui sert en ce moment. Le n°284 avait payé le
prix inverse (un tick qui déploie sans le dire) ; le prix de celui-ci
serait de laisser croire qu'un envoi a eu lieu.

CE QUI RESTE, ET IL RESTE PRESQUE TOUT. Les rubriques A2 à A15, les neuf
TESTs du scénario, et les branches AUTHENTIFIÉES de A1 (qui ouvre, qui
lit, qui écrit, qui clôture ; la Lohn-Freigabe verrouillée) attendent une
session. Elles attendent donc Q19.

ET PENDANT CE TICK, LE PROPRIÉTAIRE A ÉCRIT AU WORTLAUT. L'entrée 176 est
apparue dans l'arbre partagé : « le transversal pousse le scénario
jusqu'au bout de ses impacts ». Elle vise nommément le R1 — une heure
jouée au Lohn doit se poursuivre jusque dans le Nachweis, l'AZK, le
Monatsabschluss, la Statistik, les notifications et le Verlauf, le même
fait dit pareil à chaque étape, au centime. Elle ne porte encore AUCUN
Revier à la table de répartition (la couverture la compte parmi les six
orphelines). Elle change la forme du scénario de ce dossier, et elle
n'est pas à moi de router : elle est signalée ici pour que le prochain
dossier instruit la porte.


## 27.08.2026 · R01 — UNE BRANCHE VERTE SUR UN COULOIR, ET LE
## TERRITOIRE AUTOUR QUI NE L'ÉTAIT PAS

LA LEÇON, ET ELLE SE PAIE UNE FOIS. Le tick précédent avait joué la
branche anonyme de A1 et l'avait rendue verte, avec raison : les huit
clés de l'argent du Revier répondent 401, refus au GRANT, avant même la
RLS. Le verdict était juste. Il était juste d'UNE table — parce que les
huit clés vivent toutes dans `app_state`, et que `app_state` est la
seule table que la migration du 07.08 a durcie. La rubrique A1 ne parle
pourtant pas d'une clé : elle parle des DROITS DU LIEU. Et le lieu du
Lohn ne tient pas dans `app_state` : les heures sont dans `schichten`,
les hommes dans `mitarbeiter`, les coupures dans
`kraftstoff_transaktionen`, les rôles dans `profiles`.

En sortant du couloir où le dossier range ses clés, la même mesure, le
même jour, le même instrument, a rendu autre chose : les 61 autres
tables répondent 200. Et surtout — c'est là que le fait se retourne —
le PATCH et le DELETE répondent **204**. Il a fallu s'arrêter sur ce
nombre. 204 n'est pas un refus poli : c'est « exécuté, zéro ligne
touchée ». Le filtre de la sonde ne pouvait désigner aucune ligne
réelle, mais le VERBE est passé. `anon` détient bien SELECT, UPDATE et
DELETE sur l'argent du Revier.

CE QUI A RENDU LA MESURE CONCLUANTE, ET CE QUI L'AVAIT D'ABORD RATÉE.
Le premier essai testait les verbes avec une colonne volontairement
introuvable, pour être sûr de ne rien écrire. Il a rendu 400 partout —
y compris sur `app_state`, dont on SAIT qu'elle refuse au GRANT. Le
test ne discriminait rien : PostgREST résout la colonne avant de
regarder le privilège. C'est le témoin de contrôle qui l'a dit, pas le
raisonnement. La version qui conclut garde une colonne RÉELLE et une
valeur impossible : le privilège peut alors parler, et zéro ligne peut
être touchée. `app_state` répond 42501 là où les autres répondent 204,
dans la même requête, au même moment — la différence ne peut plus être
attribuée qu'au droit.

LE DÉFAUT N'EST PAS UNE FUITE, ET LE DIRE AUTREMENT SERAIT MENTIR.
Aucune donnée ne sort : les 61 tables rendent zéro ligne. Ce qui manque
est la SECONDE serrure — celle que le projet s'était donnée pour
doctrine et qu'il a écrite deux fois, verbatim : « anon : aucun accès
aux tables v2 ». Les deux migrations tiennent parole dans ce qu'elles
ÉCRIVENT ; leurs `grant` ne nomment jamais `anon`. Le trou est dans ce
qu'elles ne DÉFONT pas : les GRANT par défaut de Supabase, que seule la
migration du 07.08 avait vus — et retirés, pour une table. Famille
(iv), le livre ment sur le monde ; et il ment d'autant plus tranquille-
ment que la phrase qui ment est une phrase VRAIE ailleurs.

CE QUE JE N'AI PAS JOUÉ, AVEC SON MOTIF. L'INSERT anonyme : c'est le
seul verbe qu'aucun filtre ne rend inoffensif — il écrit ou il refuse.
Le mesurer sur les tables vivantes des 69 reviendrait à déposer soi-même
la ligne qu'on dénonce. Il attend la clé et un semis P-*. Et
`push-dispatch` : seule porte Edge sans JWT, son mode d'échec n'est pas
un code de statut mais un envoi Web Push sur les téléphones réels des
69 ; le code DÉPLOYÉ n'est pas lisible d'ici, donc le mesurer se ferait
sur eux. Les quatre autres portes Edge, elles, ont été mesurées : 401
sans jeton, toutes.

UNE RÉSERVE QUI RESTE OUVERTE, ET QU'IL NE FAUT PAS CONCLURE. « Zéro
ligne rendue » ne distingue pas « la policy refuse » de « la table est
vide ». Les tables v2 PEUVENT être vides tant que la production lit
encore le KV (`app_config.read_from`). Si elles le sont, alors la RLS
n'a jamais été éprouvée sur des données réelles, et le jour de la
bascule elle deviendra la serrure unique — avec les GRANT grands
ouverts derrière. La distinction exige une session. Elle est nommée
pour ne pas être conclue à faux.

LA SONDE NE ROUGIT PAS, ET C'EST UN CHOIX QUI SE JUSTIFIE. La
correction est une migration ; le moteur écrit les migrations, il ne
les applique pas. Une assertion rouge aurait fermé la Porte à tous les
ticks suivants sur un défaut qu'aucun d'eux ne peut clore — « ne jamais
tourner en rond ». Mais taire le manque derrière un vert serait le
garde-fou qui cache le manque. La sonde MESURE donc la dette en clair,
à chaque ronde, sous trois noms qui commencent par `n366_`, et
`n366_etat` dira de lui-même le jour où elle est éteinte. Rien n'est
asserté qui soit faux ; rien n'est caché qui soit vrai.


## 27.08.2026 · R01 — LE VERBE QU'ON DISAIT IMPOSSIBLE À MESURER, ET LE
## FILET QUI N'EXISTAIT PLUS

LE REFUS PRÉCÉDENT ÉTAIT BIEN MOTIVÉ, ET IL ÉTAIT TROP LARGE. Le tick
d'avant avait écarté l'INSERT anonyme avec une phrase juste : « c'est le
seul verbe qu'aucun filtre ne rend inoffensif — il écrit ou il refuse ».
Vraie d'un filtre. Fausse du CORPS de la requête. Un POST au corps vide
(`{}`) demande à Postgres de fabriquer la ligne de toutes pièces, et une
table qui porte une colonne `not null` sans `default` ne le peut pas :
la ligne meurt sur la contrainte, et la contrainte est vérifiée APRÈS le
privilège et APRÈS la RLS. Le verbe est donc éprouvé jusqu'au bout sans
qu'un octet ne se dépose. LA LEÇON N'EST PAS SUR L'INSERT : quand le
motif d'un refus nomme UN mécanisme (« le filtre »), il faut chercher si
un AUTRE mécanisme donne la même garantie avant d'accepter le refus. Un
motif bien écrit peut fermer une porte plus grande que nécessaire, et il
la ferme d'autant plus solidement qu'il est convaincant.

LE FILET SE PROUVE AU DÉPÔT ; IL NE SE LIT PAS DANS LE `CREATE TABLE`.
J'avais lu les onze DDL une par une et compté onze filets. Avant de
toucher la production, j'ai refait le compte PAR SCRIPT, sur toutes les
migrations à la fois, parce que c'était le seul geste irréversible du
tick. Le script a trouvé ce que la lecture avait manqué : DEUX migrations
ultérieures (`p4korr_ln_zeitraum`, `ln_rechnung_zeitraum`) ont relâché
`leistungsnachweise.baustelle_id` ET `leistungsnachweise.schicht_id`. Il
ne restait dans cette table AUCUNE colonne `not null` sans `default` :
mon INSERT « inoffensif » y aurait créé une ligne réelle, en production,
dans la matière du Lohn. Un `create table` raconte le premier jour, pas
le dernier. La table est désormais EXCLUE de la sonde, avec son motif
écrit là où il se lit, et chaque filet est NOMMÉ colonne par colonne
dans la liste plutôt que supposé.

POSTGRES NOMME LUI-MÊME LA SERRURE QUI A TENU, ET C'EST CE QUI TRANCHE.
Le code 42501 est ambigu : il couvre « permission denied for table » et
« new row violates row-level security policy ». C'est le MESSAGE qui
sépare les deux, et il est dans le corps de la réponse. Mesuré en
production : `app_state` répond GRANT ; les neuf autres répondent RLS.
Autrement dit le GRANT s'ouvre, et c'est la RLS qui arrête la ligne.

CE QUE CELA CORRIGE DANS L'ANATOMIE DU n°366, ET QUI EST PLUS GRAVE QUE
CE QU'ON CROYAIT. Le défaut avait été écrit comme « la SECONDE serrure
manque » — la ceinture sans les bretelles. La mesure dit l'inverse : ce
sont les BRETELLES qui tiennent seules, et la ceinture qui manque. Le
projet n'a pas une serrure et demie, il en a exactement UNE, et c'est
celle qu'il appelait son recours. Le jour où une policy s'écrira
`using (true)`, ou bien le jour où une table naîtra sans que
`enable row level security` la suive, il n'y aura plus rien derrière.
La gravité ne change pas de rang, elle change de raison — et une
correction se juge sur la raison.

LA RÉSERVE EST TRANCHÉE, ET PAR L'AUTRE BOUT. « Zéro ligne rendue » ne
distinguait pas « la policy refuse » de « la table est vide ». Deux
chemins l'ont réglé sans session. En ÉCRITURE, le refus RLS ci-dessus
est un flagrant délit d'existence : une policy qui refuse est une policy
vivante. En LECTURE, `Prefer: count=planned` rend l'estimation du
planificateur, tirée de `pg_class.reltuples` — la population PHYSIQUE,
que la RLS ne filtre pas. `profiles` annonce une ligne au plan et n'en
rend aucune : elle est PLEINE et MUETTE, donc barrée. Les autres tables
annoncent zéro, ce qui reste compatible avec « v2 encore vide, la
production lit le KV ». La mesure est donc consignée sans assertion :
`reltuples` vaut -1 tant qu'aucun ANALYZE n'est passé, et une valeur ne
peut pas porter un verdict quand son absence est indiscernable d'un
zéro.

CE QUI RESTE, ET CE QUI NE M'APPARTIENT PAS. La migration
`20260827120000_anon_grants_widerrufen.sql` couvre déjà l'INSERT (son
`revoke all` le contient) : la découverte n'a pas changé une ligne de
SQL, seulement ce que le fichier RACONTE. Elle reste ÉCRITE et NON
APPLIQUÉE — le moteur écrit les migrations, le propriétaire les applique. Le
geste et son contrôle vivent dans `KAMPAGNE-STAND.json`, sous
`offene_korrekturen`, et `n366_etat` le dira de lui-même.

## 27.08.2026 — UN DROIT RETIRÉ À UN RÔLE NE L'EST PAS S'IL LE TIENT PAR HÉRITAGE

Ce tick a d'abord mesuré une bonne nouvelle, et la bonne nouvelle a
immédiatement montré la suivante. Entre 09h20 et 09h27, la migration
écrite la veille a été appliquée. La sonde `netzwerk-ohne-sitzung`, jouée
avant et après sur le même instrument, a lu le différentiel sans avoir
rien à supposer : 61 tables lisibles à un anonyme puis zéro, dix verbes
d'écriture exécutés en 204 puis aucun, l'INSERT au corps vide franchissant
le GRANT sur neuf tables puis refusé sur les soixante. Le n°366 est clos,
et il est clos par une mesure, pas par une lecture de fichier.

LA LEÇON PAYÉE N'EST PAS LÀ. Cette même migration portait une clause 4,
écrite noir sur blanc : « retirer à `anon` le droit d'exécuter les
fonctions du schéma ». Elle a été appliquée avec le reste. Elle n'a rien
retiré du tout. `create function` accorde `execute` à PUBLIC — c'est le
défaut de PostgreSQL — et `anon` est membre de PUBLIC : lui retirer en
propre ce qu'il tient par héritage ne lui retire rien. Quatre clauses sur
cinq ont tenu parole parce qu'elles parlaient de tables, où PUBLIC ne
reçoit rien ; la cinquième parlait de fonctions, et elle a nommé le
mauvais rôle.

**LA RÈGLE À RETENIR, ET ELLE DÉPASSE CE FICHIER : un `revoke` ne se
juge pas sur le rôle qu'il nomme, mais sur la CHAÎNE par laquelle le
droit arrive.** Le dépôt le savait déjà, d'ailleurs : vingt-quatre
fonctions portent une ligne `revoke execute … from public`, écrite une
par une, au fil des blocs P2 à P9. Elles prouvent que le piège était
connu, et elles expliquent pourquoi il a survécu — cent fonctions sur
cent vingt-quatre ne l'ont jamais eue, et rien ne rendait l'oubli
visible. Même forme que le n°366 : ce n'est pas ce que les migrations
écrivent qui manque, c'est ce qu'elles ne défont pas.

CE QUE ÇA A DONNÉ À L'ÉCRAN. `ln_anfordern` est `security definer` et son
corps fait `insert into leistungsnachweise`. Un inconnu, sans compte et
sans mot de passe, avec la seule clé publiable que tout navigateur
télécharge, est ENTRÉ dedans. Elle ne l'a pas refusé : elle a cherché le
Schicht demandé, ne l'a pas trouvé — parce que la sonde lui a donné
l'UUID nul exprès — et a levé son propre message. C'est le n°367.

DEUXIÈME LEÇON, SUR L'INSTRUMENT. Le même geste qui a rendu l'INSERT
mesurable la veille (un corps que la base ne peut pas faire naître) a
servi ici sur une FONCTION : un argument qui ne peut désigner aucune
ligne. Dans les deux cas, la porte est franchie jusqu'au bout et rien ne
se dépose. Ce n'est pas une astuce, c'est une méthode : **pour éprouver
une porte d'écriture sans écrire, ne cherche pas à bloquer la porte —
donne-lui une demande qui ne peut pas aboutir, et lis QUI la refuse.**

TROISIÈME, ET C'EST LA PLUS DÉSAGRÉABLE, PARCE QUE JE L'AI ÉCRITE
FAUSSE AVANT DE LA COMPRENDRE. En cours de tick, j'ai lu le registre et
constaté qu'il s'arrêtait à `K-0009`, alors que `KAMPAGNE-STAND.json` et
le dossier R01 citaient tous deux un `K-0010`. J'en ai conclu, et écrit
noir sur blanc dans une entrée du registre, que le tick précédent avait
raconté son travail sans le déposer. C'était faux. L'entrée avait bien
été écrite, à 09h19:50 ; un autre worker, travaillant dans le MÊME arbre
pendant que je tournais, l'a retirée par le commit `d42bc587`. J'ai lu
juste, et conclu faux — parce que ce que j'avais lu avait cessé d'être
vrai entre la lecture et la phrase.

Deux choses en sortent. **Un registre append only peut être amputé par un
commit, et le banc d'unicité ne peut rien voir** : il attrape les
doublons et les sauts en arrière, jamais une ligne retirée proprement par
le milieu. Seule la relecture par le tick suivant l'attrape — et elle a
failli conclure l'inverse de la vérité. Et surtout : **dans un arbre
partagé, ce qu'on raconte d'un FICHIER se date comme une mesure, jamais
ne s'affirme comme un fait.** Une entrée fausse ne se réécrit pas non
plus : append only veut dire append only, la correction est une entrée
qui cite la précédente (`K-0012`, close par `K-0014`).

QUATRIÈME, ET ELLE CHANGE LA FIN DU TICK. Le Wortlaut 177 est entré au
dépôt à 11h41, pendant que ce tick tournait : le moteur applique
désormais lui-même les migrations, après avoir mesuré et ÉCRIT l'état
AVANT au navigateur, et il les prouve par la console de production et par
l'application jouée à l'écran. J'ai donc fait tout ce que la 177 demande
et que je pouvais faire — l'état AVANT est mesuré et écrit, le banc à
blanc est vert — et je n'ai PAS appliqué. Le motif est la 177 elle-même :
« un privilège retiré se vérifie des DEUX côtés ». Ce que `anon` perd se
mesure sans session ; ce que `authenticated` GARDE se joue à l'écran de
l'application, et le profil V10 ne porte aucun jeton. Cette migration
touche l'`execute` de toutes les fonctions du schéma, donc chaque écran
de chaque profil des 69 : l'appliquer en ne pouvant prouver qu'un côté
serait exactement le risque que la 177 interdit. **Depuis aujourd'hui,
Q19 n'est plus seulement le prix de la campagne en ticks à vide : c'est
la condition d'une migration.**

## 27.08.2026 — le tick qui a fermé le n°367, et ce qu'il a payé pour ça

Ce tick a repris un arbre sale : le worker précédent avait fait le
travail et n'avait pas eu le temps de le déposer. La migration du
n°367 était appliquée en production, les deux relevés de droits
étaient sur le disque, les captures aussi, et la Porte s'était
arrêtée au milieu de sa deuxième marche. Adopter, ici, voulait dire
vérifier que le travail était vrai avant de le signer. Il l'était.

PREMIÈRE LEÇON, ET C'EST LA PLUS UTILE. **La seconde preuve du
Wortlaut 177 ne réclame pas un écran : elle réclame une MESURE DU
MONDE des deux côtés.** J'ai cru un moment que la 177 était
inapplicable sans session, et le tick précédent l'avait cru aussi —
il a refusé d'appliquer pour cette raison. C'était trop strict. « Un
privilège retiré se vérifie des deux côtés » : le côté qui perd se
mesure au réseau, et le côté qui GARDE se mesure en relevant, fonction
par fonction, les droits EFFECTIFS de chaque rôle dans la base, avant
et après. C'est ce qui a été fait : 123 fonctions, `authenticated` 122
→ 122, `service_role` 123 → 123, `anon` 99 → 0. Ce n'est pas un écran,
et **cela ne remplace pas un écran** ; c'est une mesure du monde, et
elle suffisait ICI parce que la surface authentifiée dont le
comportement change est VIDE — `authenticated` ne perd rien. Le jour où
une migration fera PERDRE quelque chose à `authenticated`, elle
attendra la session, et ce sera juste.

Le corollaire vaut d'être écrit : **le dépôt n'est pas une mesure.** Le
premier jet de cette migration annonçait « aucun effet de bord » en
comptant les `grant` écrits dans les migrations. C'était exactement la
faute que le n°367 dénonce — le dépôt raconte le premier jour, pas le
dernier. La version déposée compte les droits lus dans la base.

DEUXIÈME LEÇON, ET JE L'AI PAYÉE EN PLEIN. Le rapport du SCHIRM que
j'ai lu en ouvrant le tick portait `sitzung: "VIVANTE"`. J'en ai conclu
que la blocade Q19 était levée, que la campagne pouvait enfin jouer un
écran authentifié, et je suis parti mesurer ça. Le profil ne portait
aucune session. J'ai perdu la moitié de mon tour.

Et en le vérifiant, j'ai failli me tromper deux fois. Ma première
sonde a répondu « pas de session » — sauf qu'un antislash mangé dans
le chemin lui avait fait créer un profil vide à côté, et elle mesurait
donc un dossier neuf. Ce qui l'a attrapée n'est pas une relecture du
code : c'est que le journal `leveldb` du VRAI profil ne portait aucune
trace de mon passage. **Une sonde qui donne la réponse attendue mérite
qu'on vérifie qu'elle a touché son sujet.** Puis, le chemin réparé, la
mesure a tenu : session absente, stockage local vide.

Restait à comprendre pourquoi l'instrument avait écrit VIVANTE. Le
journal du profil prouve qu'il avait bien ouvert CE profil-là, à la
seconde près. Mais l'artefact qui portait le mot avait été écrasé
entre-temps par les runs suivants du même tick — expiration ou
effacement, je ne peux plus le dire, et je l'ai écrit tel quel au
registre. **Une mesure qui contredit le dépôt se COPIE avant d'être
rejouée** : sinon l'instrument efface sa propre pièce à conviction.

Le défaut, lui, ne dépend pas de cette forensique, et c'est pour ça
qu'il tient : `sitzungImSpeicher` ne lisait que la PRÉSENCE d'un
`access_token`, jamais son `expires_at`. Un jeton mort depuis trois
jours passait pour une session vivante. Ça se prouve au banc, à froid,
sans rien savoir de ce qui s'est passé à 13h27 — et c'est ce banc qui
est déposé. C'est le n°368, et c'est la marche d'après le n°364 :
celui-là avait appris qu'un **profil** n'est pas une session ; celui-ci
apprend qu'un **jeton** n'est pas une session.

La correction porte les deux moitiés du défaut. La règle lit désormais
l'échéance — avec sa retenue : un jeton périmé qui porte son
`refresh_token` reste une session, la bibliothèque le relève d'elle-même,
et le condamner ferait rougir à faux un profil parfaitement utilisable ;
un jeton sans date lisible n'est pas condamné non plus, on ne condamne
pas ce qu'on ne sait pas lire. Et le rapport nomme enfin son sujet : le
CHEMIN du profil lu, l'échéance en clair, le motif. **« VIVANTE » était
un mot sans sujet et sans date ; deux lignes contradictoires écrites le
même jour ne laissent plus le lecteur deviner de quoi elles parlent.**

Ce que ça coûte quand on ne le fait pas est pire que mon demi-tour : une
sonde `braucht: "sitzung"` lancée sur un jeton mort répondrait 401
partout et rougirait en accusant l'APPLICATION. **Un faux défaut
fabriqué par l'outil de mesure coûte plus cher qu'un vrai défaut**, parce
qu'on le cherche là où il n'est pas.

---

## 27.08.2026 · Fermer la porte ferme le judas (R01 · A1 · n°369, n°370)

Cinquième tick du jour sur R01, et le premier où la branche anonyme
n'avait plus rien à mordre : n°366 et n°367 sont clos et appliqués,
`anon` n'a plus un privilège de table ni un droit d'exécuter une
fonction. La session, elle, manque toujours (Q19). Un tick qui n'a ni
défaut à poursuivre ni écran pour juger est exactement celui qui tourne
en rond, et j'ai commencé par chercher où la branche n'était PAS allée.

Deux endroits, et aucun dans la base. **L'hébergeur** d'abord :
josan-cockpit.de est un Worker de fichiers statiques, il n'a pas de
route à lui, donc pas de second couloir vers les données ; ce qu'il
donne, c'est le code, et le code servi ne porte ni carte des sources ni
secret hors la clé publiable. Vert, et mesuré sur les 56 morceaux du
bundle — pas sur `dist/`, parce que le dépôt ne prouve pas la
production. Un détail y est instructif : le `.map` demandé répond **200**
et ce 200 ne veut rien dire, c'est l'`index.html` du repli SPA. Sur une
SPA, un code de statut ne prouve jamais l'existence d'un fichier ; seul
le corps le fait.

**La porte d'inscription** ensuite, et c'est le n°369. Les deux défauts
précédents avaient fermé ce que `anon` PEUT faire. Aucun n'avait posé la
question d'avant : **qui devient `authenticated`**. Tout le modèle du
dépôt tient sur une phrase qui n'est écrite nulle part — que ce rôle est
celui des gens que l'entreprise a invités. La migration du 13.08 le
suppose noir sur blanc quand elle laisse `state:verwaltung`,
`state:antraege` et le plan lisibles « comme avant » à toute session
connectée : elle pesait le risque **pour des collègues**. Or le réglage
de la production dit `disable_signup: false`, et la clé qui ouvre cette
porte est celle que le bundle sert à chaque visiteur. L'app, elle,
n'appelle `signUp` nulle part : ses comptes naissent d'une invitation
`admin-accounts`, que ce réglage ne concerne pas. **La porte ouverte ne
sert donc personne, et elle change la population que les policies
désignent.** Une hypothèse tacite finit toujours par être fausse le jour
où personne ne la relit.

Et chemin faisant, le n°370, qui est le plus laid des deux. La migration
du 13.08 s'appelle « LA PAIE CESSE D'ÊTRE LISIBLE PAR TOUTE SESSION » et
elle tient parole **sur ce qu'elle nomme** : huit clés, et derrière elles
`authorize('lohn.select')`. Mais les montants ne vivent pas dans ces
huit-là. Le Grundlohn individuel, les taux par fonction, les règles de
majoration et leurs numéros de Lohnart vivent dans `app:stammdaten`, que
la serrure n'attrape pas — donc lisible **et modifiable** par toute
session connectée. La règle est juste, elle est écrite, elle est
appliquée, et elle ne s'applique pas là où le fait se produit :
troisième forme de défaut, celle qui ne se voit dans aucune relecture du
code de la règle. **Une serrure qui nomme ses clés une par une protège
exactement ce qu'elle nomme, et le jour où la matière déménage, personne
ne le lui dit.**

Je ne l'ai pas corrigé, et le motif est celui que le 13.08 avait déjà
écrit pour lui-même : on ne troque pas une faille contre une panne.
Fermer `app:stammdaten` couperait la liste des Mitarbeiter, les adresses
de chantier et la PSA à presque tout le monde ; sortir les montants du
blob est un chantier de modèle de données. Ce n'est pas un geste de tick.

**LA LEÇON PAYÉE, ET ELLE EST INATTENDUE : fermer la porte a fermé le
judas.** Jusqu'à midi, la sonde anonyme appelait
`app_state_lesbar('state:lohn')` par la route RPC et lisait la serrure du
Lohn **du dehors**, sans session. Depuis que le n°367 est clos, plus
aucune fonction du schéma ne répond à un inconnu — et le n°370, que cet
appel aurait mesuré en une seconde, ne se prouve plus sans session. La
porte devait fermer, il n'y a aucun regret à avoir. Mais un instrument
qui vit du dehors **meurt avec la porte qu'il surveille**, et il faut le
savoir avant de fermer : ce qu'on veut continuer de mesurer se mesure
d'abord, ou se remesure ensuite par un autre chemin.

---

## 27.08.2026 · Reprendre le geste d'un mort sans reprendre sa parole (R01 · PRÉALABLE Wortlaut 174+175)

Sixième tick du jour sur R01, et le premier qui trouve un arbre partagé
avec un OUVRIER MORT plutôt qu'avec le propriétaire. Avant tout geste, l'adoption
(§1 du contrat) : `git status` rendait 368 chemins, mais aucun dans
`src/`, `lib/`, `modules/` ni `scripts/` — rien à quoi une correction de
code aurait pu rester accrochée à mi-chemin. Le seul reste attribuable au
moteur vivait hors dépôt : `scripts/v10/tmp/*.mjs` (gitignore, un petit
outillage Puppeteer fait à la main) et des captures `v10-r01-J` à `Q` non
committées, datées de 14h31 à 14h47 — après la compilation du dossier,
avant toute écriture au registre ou au BAUJOURNAL. Un tick était mort en
plein PRÉALABLE, la session tout juste obtenue (le blocage Q19 du
KAMPAGNE-STAND était déjà stale : le profil portait un jeton vivant).

**Le principe tenu : reprendre le geste, jamais la parole.** Les noms de
fichiers (« semis-namen », « sitzung-vivante », « formulaire-document »)
racontaient une histoire plausible ; ils n'ont servi qu'à orienter, jamais
à conclure. Chaque affirmation a été re-mesurée à l'écran avant d'être
tenue pour vraie — la leçon de [[verification-navigateur-piege]] vaut
aussi pour un mort : surtout pour un mort, qui ne peut plus être
interrogé.

Ce que la remesure a trouvé, et qui aurait pu passer pour acquis :

- Les 6 Mitarbeiter-test `P-R01-VOLLZEIT/TEILZEIT80/TZ80-OHNE-Z/GERING36/
  WERKSTUDENT/BUERO` existaient bien, un Vertragsart et un Grundlohn
  distincts chacun (Wortlaut 37) — **sauf BUERO, à 2 €/h.** Une saisie
  commencée et jamais terminée (la suite logique de 15/16/17/18/19 est
  20, pas 2) : un mort ne tape pas le dernier chiffre. Un test de paie
  joué sur ce nombre aurait produit un montant absurde, et rien dans
  l'écran ne l'aurait signalé comme une erreur DE TEST plutôt qu'un vrai
  défaut de l'application — corrigé en 20, revérifié après un
  rechargement complet (pas depuis le DOM déjà en main : la leçon du
  n°327bis, un formulaire encore ouvert ment sur ce qui est écrit).
- Sur les 5 documents PFLICHT exigés par MA (le régime actif est
  `auch_fehlend` : un type manquant bloque autant qu'un type périmé —
  d'où le titre `l204 …-fuenf-pflicht` laissé par une autre branche), un
  seul MA sur six en avait un seul sur cinq, et non contrôlé de surcroît
  (`NOCH NICHT KONTROLLIERT`) : la planification l'aurait quand même
  refusé. Les 29 documents manquants ont été posés, validés (2026→2031)
  et **contrôlés** un par un — `dokumentPruefung` n'admet que
  `geprueft`, ni `unklar` ni `ungueltig` ne satisfont la Voraussetzung.
- Un doublon est apparu en cours de route : le Bahnarzt-Untersuchung du
  mort (non contrôlé) est resté à côté de celui posé par ce tick (valide
  et contrôlé) sur P-R01-VOLLZEIT. `maPlanbar` retient l'exemplaire qui
  SATISFAIT quand il existe (audit du 24.07, déjà en dur dans
  `verwaltung/logic.js`) — le doublon ne bloquait donc rien. Il a quand
  même été supprimé : un dossier qui porte deux réponses à la même
  question pour le même homme n'est pas un dossier propre, même quand
  l'app sait laquelle croire.

**CE QUI N'A PAS ÉTÉ FAIT, ET POURQUOI CE N'EST PAS UNE DETTE CACHÉE :**
aucun TEST du scénario (43 à 53) n'a été joué, aucune rubrique de la
batterie (A2 à A15) — le PRÉALABLE devait être fini et vérifié en premier
(dépendance R7 : « un Mitarbeiter P-* JOUABLE, sinon la porte du planning
refuse »), et il ne l'était pas. KAMPAGNE-STAND le dit sans détour : R01
reste « À REJOUER DEPUIS ZÉRO » pour tout le reste. Rien n'a été codé,
rien n'a été déployé, la Porte n'a pas eu à s'ouvrir — un tick de mesure
qui pose des données de test n'est pas un tick qui corrige une règle.

**LA LEÇON : un arbre sale par un mort n'est pas forcément un arbre sale
par du CODE.** Le contrat (§1) parle de finir ou d'annuler « ce qui est
attribuable au moteur » — ici, la matière était de la DONNÉE de test dans
la base de production, invisible à `git status`, et seule une remesure à
l'écran pouvait dire ce qui restait à faire. Un `git status` propre ne
prouve pas un monde propre quand le geste du tick précédent vivait dans
Supabase et pas dans le dépôt.

---

## 27.08.2026 · Une sonde n'est rejouable que si elle sait déjà ce qu'elle va trouver (R01 · TEST 43)

Septième tick du jour sur R01, le premier qui joue un TEST du scénario
plutôt que le PRÉALABLE. La session vivante trouvée par le tick
précédent a permis d'écrire deux sondes SCHIRM nouvelles
(`lohn-grundlohn-berechnung`, `lohn-funktionszusatz-je-mann`) et de
jouer TEST 43 (GRUNDLOHN ET FUNKTIONSZUSATZ) en production, sur les
comptes P-R01-* : les trois clauses du test (« le calcul, l'héritage
d'un taux, et que la provenance est visible — hérité ou saisi ») sont
VERTES, sans aucun défaut trouvé.

**LA LEÇON, PAYÉE DEUX FOIS DANS LE MÊME TICK.** Une sonde SCHIRM écrite
pour un semis suppose souvent un monde vierge (« avant : rien n'est
saisi »). Mais le semis, par doctrine (Wortlaut 174+175), NE S'EFFACE
JAMAIS d'un lauf à l'autre. La première version des deux sondes posait
un Funktionszusatz puis affirmait, dans la MÊME phrase, que rien n'était
saisi AVANT — vrai au premier passage, faux et ROUGE au second : la
sonde accusait l'application d'un défaut qu'elle avait elle-même causé
en existant. Corrigé : chaque sonde lit d'abord l'état réel, POSE
seulement s'il manque encore, et fait porter ses assertions sur le
MÉCANISME (le calcul tient, quelle que soit la valeur déjà là) plutôt
que sur un instant zéro qui ne revient jamais. Rejoué deux fois de
suite après correction : VERT, VERT — la doctrine « SCHIRM = preuve
REJOUABLE » (schirm.mjs, en-tête) ne se déclare pas, elle se PROUVE en
rejouant.

**LA SECONDE LEÇON, PLUS PETITE MAIS RÉELLE : un `--profil` contamine
TOUTES les sondes du lauf, pas seulement celles qui le demandent.**
`lohn-ohne-sitzung` (`braucht: "oeffentlich"`) suppose un navigateur
sans session. Lancée dans le même lauf que les deux sondes `sitzung`
(même `userDataDir`, donc même profil, donc la session VIVANTE de
le propriétaire), elle a rougi : le lien profond `/lohn` rendait l'écran de
paie au lieu du formulaire de connexion — pas un défaut de l'app, un
défaut du LAUF. Reproduit sans `--profil` : `lohn-ohne-sitzung` et
`netzwerk-ohne-sitzung` restent vertes, comme avant. RETENUE POUR LA
SÉRIE : les sondes `oeffentlich` et les sondes `sitzung` d'un même
Revier ne se jouent PAS dans le même lauf dès que `--profil` porte une
session vivante — deux commandes, pas une.

**CE QUI RESTE VRAI, ET QUI VAUT LA PEINE D'ÊTRE ÉCRIT : aucun défaut
n'est né de TEST 43.** Le mécanisme `rateFor`/`zusatzFuer`
(`src/lib/lohn.js` l.345-378) fait exactement ce que le Wortlaut 37 et
122 promettent, à l'écran, en production : héritage visible, provenance
nommée dans le `title`, portée strictement individuelle. Un tick qui ne
trouve rien à corriger n'est pas un tick perdu — le contrat (§4)
l'interdit même de corriger sans motif.


---

## 27.08.2026 · Un banc vert peut prouver un accident, pas un fait (R01 · TEST 46)

Huitième tick du jour sur R01, TEST 46 (VERTRAGSART ET LOHNSTEUER) joué
et VERT en production sur les comptes P-R01-*, avec la sonde SCHIRM
nouvelle `lohn-vertragsart-steuerklasse`. Deux défauts de la SONDE
elle-même — jamais de l'application — ont été trouvés et corrigés avant
la clôture, et les deux méritent d'être écrits.

**LE PREMIER : un nom se compare après avoir retiré TOUT ce qui n'est
pas le nom.** La cellule qui porte le nom d'un Mitarbeiter, dans la
section STUNDENLÖHNE, porte aussi son bouton « ± Zusätze » et, s'il a un
Funktionszusatz propre, un badge « ±N » (`span.wchip`) — les TROIS dans
la MÊME cellule. La sonde ne retirait que le texte du bouton ; sur
P-R01-VOLLZEIT (qui porte ce badge depuis TEST 43), le nom lu devenait
« P-R01-VOLLZEIT±1 », introuvable par égalité stricte contre le semis.
Corrigé : les deux suffixes se retirent avant toute comparaison.

**LE SECOND, PLUS SÉRIEUX : un index de colonne fixe a rendu une preuve
d'invariance FAUSSE PAR ACCIDENT.** La clause « l'effet sur le net »
(Wortlaut 102 : la Lohnsteuerklasse voyage vers DATEV, elle n'entre dans
aucun calcul de l'app) devait être prouvée en lisant le Lohnkosten-Gesamt
avant et après un changement de classe. La première version de la sonde
lisait `tr.querySelectorAll("td")[1]` pour CETTE ligne — correct pour
« Sollstunden (Vertrag) » (deux cellules : libellé, valeur), FAUX pour
« Lohnkosten-Gesamt » (quatre cellules : libellé, vide, vide, valeur).
La sonde lisait donc une cellule TOUJOURS vide, comparait `"" === ""`,
et rendait VERT — un banc qui ne mesurait rien, exactement le piège que
le contrat nomme (« un banc n'est pas un navigateur »). Corrigé : la
valeur est TOUJOURS la DERNIÈRE cellule de la ligne, jamais un index
fixe. Rejoué trois fois de suite en production après correction : VERT,
VERT, VERT, avec cette fois un vrai montant lu (« 0,00 € », le compte
P-R01-VOLLZEIT n'ayant aucune heure semée — la preuve d'invariance reste
donc faible, elle montre l'absence de variation sur un montant nul,
pas sur un montant réel).

**LA RETENUE POUR LA SÉRIE : une assertion d'égalité entre deux lectures
d'écran doit toujours se demander ce qui arriverait si LES DEUX lectures
étaient accidentellement vides, ou accidentellement identiques pour une
mauvaise raison.** Un `o.ok(a === b, ...)` vert ne prouve l'intention
que si `a` et `b` sont eux-mêmes prouvés non triviaux — ici, en relisant
la mesure brute (`o.mesure`) avant de conclure, pas en faisant confiance
au verdict seul.

---

## 27.08.2026 · Trois pièges d'écran, un vrai défaut (R01 · TEST 45)

Neuvième tick du jour sur R01, TEST 45 (UP, KRANK, URLAUB, FEIERTAG) joué
en production avec la sonde SCHIRM nouvelle `lohn-absenzen-kategorien`.
13/14 assertions vertes, deux fois de suite — et la 14e rouge est un vrai
fait de production (n371 : la grille Urlaub × Vertragsart est décochée
sur les six contrats non-Vollzeit, écrit au registre K-0023), pas un
défaut de sonde. Trois pièges d'écran ont coûté du temps avant d'y
arriver, et ils méritent d'être écrits pour le prochain worker.

**LE PREMIER : « Profil wählen » n'a AUCUNE mémoire, et rien ne le dit à
l'écran.** Chaque chargement de page (même dans le même profil Chrome
persistant, même jeton encore vivant) rend d'abord une grille de tuiles
(Administrator, Statistiker, Lohnbuchhaltung, Geschäftsführung, …) —
JAMAIS le dernier choix retenu. Les sondes TEST 43/46 le traversaient
sans le nommer : leur premier geste (`klickText(page, "Lohn")`) ne
cliquait PAS un item de nav « Lohn (…) » comme leurs commentaires le
laissaient croire, mais la tuile « Lohnbuchhaltung » elle-même — la
seule tuile dont le texte contient « Lohn ». Une sonde qui saute cette
étape (mon premier jet) atterrit sur la grille de tuiles et cherche en
vain une section qui n'existe pas encore : ROUGE, avec un message
d'échec qui accuse l'écran suivant au lieu de nommer celui qui manque.

**LE DEUXIÈME : le CSS transforme le texte, et `innerText` le rapporte
transformé.** Le nom d'un Mitarbeiter dans le tableau Lohn-Monat
s'affiche en minuscules (`p-r01-vollzeit`), le chip « Abw. bez. » en
MAJUSCULES (`ABW. BEZ.`) — deux `text-transform` CSS différents sur la
même page. `element.innerText` (contrairement à `textContent`) reflète
le rendu, pas le DOM source : une comparaison de chaîne sensible à la
casse contre le texte « logique » attendu rate systématiquement. Déjà
payé une fois au TEST 46 (le badge `±N` collé au nom) sous une autre
forme ; ici sous une troisième. Retenue élargie : toute lecture de texte
d'écran qui compare à une chaîne connue à l'avance doit être insensible
à la casse par défaut, sauf preuve que le texte comparé est un
identifiant technique (jamais transformé).

**LE TROISIÈME, LE PLUS COÛTEUX EN TEMPS : un écran de liste peut être
INCOMPLET par défaut, sans aucun signe qui le dise.** Le Lohn-Monat
(module `Lohn (automatisch)`) ne rend que ~7 lignes sans filtre — les
Mitarbeiter avec activité récente, vraisemblablement — et un compte
P-R01-* qui n'a QUE des catégories (aucun Einsatz) reste invisible tant
que la recherche (`input.search`) ne le nomme pas explicitly. Aucun
« … et N autres » ne le signale. Une sonde qui lit `table.tbl tbody tr`
sans avoir d'abord tapé le nom dans la recherche conclut à tort que le
Mitarbeiter « n'apparaît pas » — alors qu'il apparaît, juste hors de la
page rendue par défaut. Corrigé : la sonde tape le nom dans
`input.search` et attend que la ligne paraisse avant de conclure.

**LA RETENUE POUR LA SÉRIE, COMPOSÉE DES TROIS : un écran qui a déjà été
prouvé une fois par une sonde plus ancienne n'est pas pour autant COMPRIS
— seulement ATTEINT. Écrire une sonde NEUVE sur un écran déjà visité
exige de relire ce que la sonde précédente faisait vraiment (pas ce que
son commentaire prétendait faire), et de vérifier chaque hypothèse
d'affichage (mémoire, casse, pagination) plutôt que de les hériter par
confiance.**

---

## 27.08.2026 · Le fait qu'on redécouvre, et la porte qui promet plus qu'elle ne mesure (jugement de K-0023)

Tick de jugement sur n371 (la case Urlaub décochée sur les contrats
non-Vollzeit). Trois choses ont été apprises, et deux ont été payées.

**LA PREMIÈRE, ET LA PLUS CHÈRE : le fait n'était pas neuf.** K-0023
écrivait « aucun registre antérieur ne mentionne un réglage volontaire
de la grille Urlaub ». C'est faux : la campagne du 17.08 l'avait
constaté, mesuré cellule par cellule, et **laissé en réserve pour
le propriétaire**, en six endroits de `docs/TEST-ULTIME/` — jusqu'à la phrase
« RÉSERVE (donnée, pas code) … Décision métier à le propriétaire : voulues (les
garder) ou accidentelles ». Un tick de mesure et un tick de jugement
ont été dépensés à redécouvrir une porte déjà ouverte, et un numéro de
défaut a été consommé pour rien.

La faute n'est pas au worker de mesure : **le contrat lui interdit de
fouiller** (« Tu ne fouilles pas les registres : tu reçois »). Il a
obéi. C'est l'INSTRUCTION qui taisait — elle servait l'entrée, les
clauses et l'état des organes, jamais la mémoire des campagnes d'avant,
alors que le Greffier lit déjà `RETEST-QUEUE.md` pour sa pré-phase.
Corrigé sous n372 : le dossier porte désormais une section « CE QUE LES
CAMPAGNES ANTÉRIEURES DISENT DÉJÀ DE CE FAIT », et la première ligne
qu'elle sert pour n371 est précisément celle qui aurait arrêté K-0023.

**LA RETENUE : quand un contrat interdit de chercher, il oblige à
servir.** Toute règle qui dit au worker « tu reçois » crée, en face,
une dette de l'instruction. Le jour où une source de vérité est ajoutée
au dépôt sans être ajoutée au dossier, le worker devient
structurellement ignorant — et il l'est poliment, en obéissant.

**LA DEUXIÈME : « verdict production » ne mesurait pas la paie.** La
Porte appelle SCHIRM sans `--profil`. Une sonde `braucht: "sitzung"`
n'y rougit donc pas : elle est SAUTÉE, avec son motif, et le rapport
reste VERT. Quatre des huit sondes sont aujourd'hui des sondes d'écran
authentifié, et ce sont exactement celles de la paie. Elles n'ont jamais
gardé une seule livraison. **Trois ticks du jour ont commité leur sonde
en croyant armer la Porte.** Corrigé sous n373 — mais seulement la
moitié : la marche NOMME désormais les quatre sondes qu'elle saute, et
le rapport le porte. Brancher le profil, lui, fermerait la Porte sur
n371, un écart déposé et réservé à le propriétaire ; c'est une question de
doctrine, elle se pose (Q20) et ne se tranche pas.

**LA RETENUE : un banc qui SAUTE est plus dangereux qu'un banc qui
MANQUE.** Un banc absent se voit ; un banc sauté se lit « vert ». La
règle qui en sort : toute marche qui peut sauter une preuve doit dire à
voix haute ce qu'elle n'a pas mesuré, sinon son verdict est un mot plus
grand que sa mesure — la famille du n368, revenue par une autre porte.
Ironie utile : le premier jet de ce correctif imprimait quatre
« undefined » (le champ se nomme `nom`, pas `sonde`). Un correctif sur
les mots sans sujet qui, lui-même, ne nommait personne. Le banc le
retient maintenant par une assertion.

**LA TROISIÈME : une portée se compte avant de s'alarmer.** K-0023
écrivait, à juste titre en règle, que « chaque salarié réel sous contrat
non-Vollzeit ne reçoit AUCUN argent pour ses jours d'Urlaub ». Compté à
l'écran : sur 75 Mitarbeiter, **67 ne portent aucune Vertragsart** — la
grille ne les gouverne pas. Des huit qui en portent une, six sont des
comptes de test P-R01-*, un est un vieux compte de test, et **un seul
est un salarié réel**. Il n'a pris aucun jour, et son écran Urlaub dit
Anspruch 12, genommen 0, Rest 12. La déviation ne retient donc aucun
euro à personne aujourd'hui : c'est une arme chargée de douze jours sur
une seule tête, pas une hémorragie. La règle et son sujet sont deux
faits, et le second change la décision : le propriétaire peut trancher
calmement, mais avant le premier jour que cette personne prendra.

**LA RETENUE : la datation d'un fait sans auteur se trouve dans les
sauvegardes, pas dans le journal.** Le 17.08 avait conclu « antérieures
à la trace, auteur inconnaissable » et s'était arrêté là. La sauvegarde
de la sortie d'usine (`backup:werksreset:latest`, 08.08 à 14:20:53 UTC)
porte `app:stammdaten` avec dix-neuf champs, et `absenzRegeln` n'en fait
pas partie : le plancher est là, net. Le plafond est la lecture du
17.08. La fenêtre se ferme des deux côtés, et elle tombe entièrement
dans l'angle mort du n226 — le témoin de cet écran n'existe que depuis
le commit du 17.08 à 12:23. L'auteur n'est pas seulement inconnu : il
est inconnaissable par construction, et cela se DÉMONTRE au lieu de se
supposer.

**LES CAPTURES DE CE TICK** (les jpeg ne sont jamais versionnes, ils
vivent a la racine du depot) : `v10-n371-A-grille-sept-contrats-urlaub-
decoche.jpeg` (les sept lignes ABWEICHEND face a Vollzeit au standard) ·
`v10-n371-B-verlauf-absenz-deux-entrees-du-17-08.jpeg` (« absenz »,
toutes periodes, archive incluse : 2 entrees, toutes deux sur Vollzeit /
Krank) · `v10-n371-C-verlauf-urlaub-aucune-trace.jpeg` (« urlaub » : 29
entrees, aucune regle d'absence) · `v10-n371-D-un-seul-reel-porte-un-
contrat-non-vollzeit.jpeg` (les 75 Mitarbeiter et leur Vertragsart) ·
`v10-n371-E-urlaubsanspruch-du-seul-reel-non-vollzeit.jpeg` (Anspruch
12, genommen 0, Rest 12). L'etat chiffre de la sonde avant toute
decision est archive, lui, dans le depot :
`docs/AUTOPILOT/V10/SCHIRM-N371-DRITTER-REJEU.json`.

## 27.08 (soir), R01 TEST 48 — un nom au format T-* n'est pas une garantie

Ce tick a failli poser un Grundlohn sur T14-MA-B en le tenant pour un
compte de test synthetique, sur la seule foi d'un commentaire que
j'avais moi-meme redige sans le verifier. Le dossier instruit citait un
etalon historique (« le cumul double puis triple du 20.08 ») mesure sur
T14-MA-B ; j'ai suppose que ce nom suivait la meme famille que les
comptes P-*, parce que d'AUTRES comptes T-* rencontres dans ce Revier
(T4-MA-STORNO, cite au n371) SONT des vieux comptes de test. Faux :
docs/TEST-ULTIME/SZENARIEN.md (TEST 68, corps du ledger) ecrit noir sur
blanc « T14-MA-B, **vrai salarie** ». Une sonde diagnostic (lue, puis
retiree — elle n'appartient pas a la campagne) a confirme a l'ecran :
75 Mitarbeiter au total, T14-MA-B en fait partie, nom affiche sans alias.

LA RETENUE : le prefixe d'un nom ne dit rien de sa nature. Deux comptes
de la meme lettre (T4-MA-STORNO, T14-MA-B) sont l'un un test, l'autre un
salarie reel. La seule preuve valable est une phrase deja ecrite au
registre ou au ledger qui NOMME la nature du compte — jamais une
inference de motif.

CE QUI A SAUVE LE GESTE : la discipline "verifier avant d'ecrire" a
transforme une supposition en verification AVANT le premier ecrit sur
Stundenlohne, pas apres. Et docs/TEST-ULTIME/TEST-DATA.md (l.16, 18-19,
22) portait deja la reponse : TROIS ticks anterieurs (TEST 45, 46, 48)
avaient deja pose Std=18 sur ce MEME temoin, mesure, puis restaure a son
etat de repos documente (Std vide, « — kein Vertrag — ») — une
discipline etablie et repetee, pas une premiere. Ce tick l'a suivie a
l'identique : pose, mesure (18/18 assertions vertes, deux lauf
consecutifs identiques), restaure, revérifié — sol rendu au sens strict,
jamais un euro deplace sur un salarie reel entre les deux lectures.


## 27.08 (soir), n374 et n375 — un temoin que le systeme peut ecrire est un compte a rebours

Le constat K-0031 nommait une Porte rouge : la marche qui exigeait
`vorbefund('n999|le-tracteur-violet-...')` egale `[]`, un temoin
negatif choisi pour n'avoir aucun rapport avec aucun fait reel. Il en
avait un desormais : K-0026, l'entree qui RACONTE le correctif qui a
introduit cette marche, cite la clef mot pour mot pour prouver que le
vieux comportement etait correct. Puis K-0031 l'a citee encore. La
mesure de ce tick a trouve DEUX lignes la ou K-0031 en avait trouve
une : la contamination avancait d'un cran a chaque recit.

LA RETENUE, plus large que ce moteur : un banc qui prend pour temoin
une valeur que le systeme sous mesure peut ECRIRE n'est pas un banc,
c'est un compte a rebours. Un registre est append-only, donc tout
temoin negatif ECRIT cesse un jour d'etre negatif, et rien ne l'y
ramenera jamais. Deplacer le temoin n'aurait fait que remonter la meme
horloge : la marche exige donc desormais la seule chose qui reste vraie
pour toujours, que ce qui revient sur une clef sans fait CITE cette
clef, jamais ne la rencontre par hasard. Et la ou une clef temoin doit
encore etre vide, elle est ASSEMBLEE a l'execution depuis une liste de
candidates dont le banc ecarte d'abord celles qu'une memoire citerait
deja : la lecon appliquee a sa propre mesure.

CE QUE LE ROUGE CACHAIT, et qui valait plus cher que lui. En cherchant
pourquoi `vorbefund` repondait, j'ai mesure l'instrument sur des clefs
de controle. Il bavardait. Il comptait un radical n'importe ou dans la
LIGNE, et une ligne de registre JSONL est une entree ENTIERE, deux a
trois mille caracteres ; le seuil etait un forfait de trois radicaux
quelle que soit la longueur de la clef. Toute entree longue etait donc
un aimant. Une clef de facturation inventee pour l'essai, nommant un
fait qu'aucune campagne n'a jamais constate, ramenait SIX souvenirs,
tous au score 3 exactement. Et la preuve etait dans MON PROPRE
DOSSIER : la section CAMPAGNES ANTERIEURES m'a servi K-0017 (n368, un
mot sans sujet ni date) comme ce que les campagnes disent deja de n374.
Deux faits sans le moindre rapport, apparies par trois mots epars,
servis a un worker comme sa memoire.

C'etait l'inverse exact de ce que n372 avait construit. n372 voulait
empecher un worker d'ecrire qu'aucun registre anterieur ne mentionne un
fait deja connu ; l'instrument lui servait des rapprochements qui
n'existaient pas, et illisibles avec ca, puisque l'extrait affiche
etait toujours les 240 premiers caracteres de la ligne, donc la tete du
JSON, jamais le passage qui avait repondu. Corrige en trois gestes : la
densite plutot que le semis (les radicaux ne comptent que s'ils se
tiennent dans une meme fenetre de 400 caracteres, la longueur d'une
phrase qui enonce un fait), le seuil en majorite plutot qu'en forfait,
et l'extrait centre sur l'appariement.

LA VERIFICATION EN SENS INVERSE, celle qui separe un correctif d'un
baillon : la clef de n371 rend TOUJOURS ses 10 lignes, en tete quatre
entrees au score 6, et elles montrent desormais le passage apparie la
ou elles ne montraient que `id, am, art, defekt`. Le faux souvenir est
mort, la memoire vraie est intacte, et rejouee exactement comme le
Greffier la sert, la clef de n374 rend le vide, qui etait la verite :
n374 etait un fait neuf.

## 27.08.2026 · L'absence d'une ligne peut etre la preuve, pas le trou (R01 · TEST 49)

TEST 49 (AUSFALLSCHICHT DANS LE LOHN) exigeait de verifier le paye ET le
non paye. Le cas paye se prouve par une ligne qui apparait. Le cas non
paye, lui, se prouve par une ligne qui n'apparait PAS -- et une sonde
qui chercherait une ligne "Ausfallschicht unbezahlt, satz=--, summe=--"
comme TEST 45 l'avait fait pour Krank/Urlaub aurait ROUGI a jamais,
parce que le code ne produit aucune ligne du tout pour ce statut :
`src/modules/lohn/nachweis.js` l.211 sort le jour de la boucle des que
`!e.wirk.zaehlt` (storniert, geloescht, non confirme -- Ausfallschicht
unbezahlt est dans ce lot), et l'ecran le dit lui-meme en toutes
lettres (NachweisTab.jsx l.222, hint permanent sous le Stundenzettel) :
"Storniert, geloescht oder nicht bestaetigt: erscheint hier nie." La
sonde ecrite ce tick (lohn-ausfallschicht.schirm.mjs) affirme donc
l'ABSENCE de ligne comme assertion positive, avec sa source citee en
commentaire -- sinon un futur worker, lisant un "rouge" sur une ligne
qui ne vient jamais, pourrait la prendre pour un defaut et vouloir
l'ecrire.

LE PIEGE OUTIL DE CE TICK, PAYE EN CHERCHANT COMMENT SUPPRIMER UN
BROUILLON : le Wochenplan (Einsatzleitung > Wochenplan) attache CINQ
"Baustellenkasten" (un par jour ou la Baustelle est ouverte) a UNE
seule Baustelle. Le bouton "×" visible sur CHAQUE carte-jour ouvre une
confirmation ("Baustelle wirklich vollstaendig loeschen ?", saisie du
mot LOESCHEN) qui supprime la Baustelle ENTIERE, sur ses cinq kasten a
la fois, "dans la ganze Anwendung" -- jamais seulement le jour clique.
Le titre du bouton le dit ("Letzte Schicht dieses Kastens -- loescht
die Baustelle in der ganzen Anwendung") mais le mot "Kastens" (au jour)
trompe : ce n'est pas le Kasten qui part, c'est tout. Trois cartes de
brouillon (tatonnements avant que le statut Ausfallschicht soit pose
sur le bon jour) sont donc restees dans le Wochenplan de production --
vides ou dupliquees, aucun Mitarbeiter reel touche, aucun euro en jeu
-- plutot que de risquer d'emporter les deux cartes VALIDES du semis
avec elles. Un futur tick qui voudrait nettoyer le Wochenplan doit
savoir cela AVANT de cliquer un "×" : verifier qu'il ne reste plus rien
a garder sur AUCUN jour de cette Baustelle, ou creer une Baustelle
neuve par cas de test au lieu de reutiliser un nom deja pose.

---

## 27.08 soir -- TEST 51 (KLAERUNG) joue et vert : deux libelles identiques,
deux ecrans differents

R01, apres TEST 49. L'ordre du scenario (section II du dossier) place
TEST 51 avant TEST 50 -- suivi tel quel.

LE PIEGE OUTIL DE CE TICK, TROUVE AVANT D'ECRIRE LA MOINDRE ASSERTION :
le libelle "Lohn-Monat" existe DEUX FOIS dans l'app, sur deux ecrans
sans aucun rapport. Le menu lateral (VERWALTUNG) porte une entree
"Lohn-Monat" qui ouvre `LohnMonatView` (vue legacy, `src/legacy/App.jsx`,
view="lohnmonat"). Le module `modules/lohn/LohnBereich.jsx` (ecran
"Lohn (automatisch)") porte SON PROPRE onglet-segment appele lui aussi
"Lohn-Monat" (`.plan-toolbar .seg2 button`, seg==="monat"), et c'est
CELUI-LA que TEST 51 doit lire (le bandeau "Lohn-Freigabe wartet auf
Klaerung" y vit, cf n236). Un premier jet de la sonde cliquait le
libelle par texte global (klickText, exact) : sur deux elements a
egalite de longueur de texte, l'un ou l'autre peut gagner le tri, et le
premier lauf a bien clique le MAUVAIS "Lohn-Monat" -- la sonde a quitte
LohnBereich sans le savoir, et la suite (chercher l'onglet "Klaerung")
a echoue en silence, atterrissant sur un TROISIEME ecran (Stundenloehne,
"LOHN-GRUNDLAGE ... ALLE MITARBEITER") sans qu'aucun clic explicite n'y
mene -- la navigation globale par texte, une fois deroutee, ne se
rattrape plus d'elle-meme. CORRIGE : les clics d'onglet-segment de
cette sonde sont desormais scopes a `.plan-toolbar .seg2 button` avec
egalite EXACTE du texte, jamais une recherche globale sur la page des
que deux ecrans peuvent partager un mot. LA LECON, plus large que cette
sonde : `klickText` sur un libelle court (un mot, deux mots) doit
d'abord etre verifie unique sur toute la page avant d'etre fait
confiance -- un menu lateral et un onglet de contenu partagent souvent
le meme mot, et rien dans l'app ne les distingue autrement que leur
position dans le DOM.

DEUXIEME PIEGE, PLUS PETIT, MEME FAMILLE : le chip de statut (`.wchip`,
`STATUS_FARBE`) porte `text-transform:uppercase` (styles.js l.209) --
purement visuel. `innerText` rend le texte TEL QU'AFFICHE (majuscules),
`textContent` rend la valeur RAW que le code compare ("Klaerung
erforderlich", pas "KLAERUNG ERFORDERLICH"). Un premier jet comparait
`innerText` aux constantes de `LOHN_KLAERUNG_STATUS` (klaerung.js) et
rougissait sur les cinq etapes du circuit, chacune a raison dans les
deux sens : le texte AFFICHE ne correspond jamais a la valeur de
donnee des qu'une regle CSS transforme la casse. Corrige : les lectures
de statut lisent `textContent`.

LE CIRCUIT COMPLET JOUE ET VERT (sonde SCHIRM nouvelle et committee,
scripts/v10/schirm/proben/lohn-klaerung.schirm.mjs, 31 assertions au
premier lauf, rejouee deux fois de suite sur son chemin de rejeu -- 7/7,
7/7) : un Fall pose sur P-R01-VOLLZEIT (marqueur unique dans le champ
Schicht, "P-R01-TEST51-KLAERUNG", pretexte l'Ausfallschicht bezahlt du
26.08 deja semee par TEST 49) traverse Klaerung erforderlich -> Frage
gesendet -> (ecran DURCHFUEHRUNG, section "KLAERUNGEN DES LOHNBUEROS",
reponse de l'Einsatzleitung -- frontiere reellement traversee, Wortlaut
176) -> Antwort erhalten -> geklaert -> fuer Lohn freigegeben. A chaque
etape avant la derniere, le bandeau rouge du Lohn-Monat cite ce cas
precis avec son statut exact -- n236 (clos en campagne v6) tient a
l'ecran de bout en bout, y compris que "geklaert" seul NE libere PAS
la paie. AUCUN DEFAUT TROUVE.

REJEU IDEMPOTENT, DOCTRINE TEST 43 APPLIQUEE ICI POUR LA PREMIERE FOIS
SUR UNE ACTION D'ECRITURE (pas seulement une lecture) : aucune API de
suppression n'existe pour un Fall de Klaerung (klaerung.js n'expose
que anlegen/fragen/antworten/geklaert/freigeben), et n'a pas a en
creer une -- la trace d'un cas est permanente, comme celle d'un mois
clos. La sonde LIT donc l'etat du marqueur AVANT de poser un Fall : si
le cas existe deja et porte "fuer Lohn freigegeben" (pose par un lauf
anterieur), elle saute tout le circuit et verifie seulement l'etat
terminal (trace complete encore lisible, bandeau silencieux) -- sans
quoi chaque rejeu aurait empile un second cas identique sous le meme
marqueur, et la lecture par "includes(marqueur)" serait devenue
ambigue entre plusieurs cartes.

---

## 27.08 (soir), R01 TEST 50 -- une Schicht normale n'est pas un Ausfall :
elle attend sa confirmation avant d'entrer dans la paie

TEST 50 (BUEROLOHN ET DOUBLE APPARTENANCE) joue et vert, 18/18, trois fois
de suite. Le semis a coute plus cher que prevu, et la raison merite d'etre
ecrite pour le prochain worker qui posera un Einsatz de test.

LE PIEGE : poser un Einsatz Baustelle "normal" (pas un Ausfallschicht) sur
le Wochenplan, puis aller lire le Nachweis -- la ligne n'y est PAS. Le hint
d'ecran le dit pourtant en toutes lettres ("Storniert, geloescht oder nicht
bestaetigt: erscheint hier nie", deja cite par TEST 49) mais TEST 49 ne l'a
jamais traverse : ses DEUX Einsatze etaient des Ausfallschicht (bezahlt et
unbezahlt), decides unilateralement par l'Einsatzleitung, et statusWirkung
(lib/lohn.js) leur donne zaehlt/lohn sans jamais consulter une confirmation.
Une Schicht ORDINAIRE, elle, reste un PLAN tant que personne n'a confirme
qu'elle a eu lieu -- la paie ne lit que l'IST, jamais le PLAN seul. Un
Mitarbeiter de test P-* n'a personne pour se connecter et repondre "j'y
etais" : la confirmation doit se faire STELLVERTRETEND, par l'Einsatzleitung
(roles.js: bestaetigung standard = master/chefin/einsatzleiter), via
Bestaetigungen -> "Rueckmeldung erfassen" (motif obligatoire des que la
Schicht est passee) -> "Validieren & uebernehmen" (deux etapes : la
Rueckmeldung d'abord "en attente de validation", puis la validation qui la
fait vraiment compter). Sans ce detour, une sonde qui pose un Einsatz de
test et va aussitot lire le Nachweis conclura a tort que l'Einsatz "n'a pas
ete pris en compte" -- ce n'est pas un defaut de l'app, c'est le circuit
Plan/Ist qui fonctionne comme prevu et qu'aucun test anterieur de ce Revier
n'avait encore traverse.

LA RETENUE POUR LA SERIE : Ausfallschicht (bezahlt/unbezahlt) court-circuite
la Bestaetigung par nature (une decision de gestion, pas un fait a
confirmer) ; toute AUTRE Schicht semee pour un test ne compte dans la paie
qu'apres son aller-retour par Bestaetigungen -- a prevoir DANS le budget du
semis, pas comme un depannage decouvert en cours de route.

LE REUS DU SLOT PLUTOT QUE LA CREATION : la Baustelle P-R01-AUSFALLTEST
(TEST 49) portait encore, sur le Wochenplan de production, une carte de
brouillon "(offen)" du lundi 24.08 -- un slot "100 SI" ouvert mais sans
Mitarbeiter, laisse par les tatonnements de TEST 49 et note a l'epoque
comme "non supprimee, prudence" (le seul bouton de suppression trouve
efface la Baustelle ENTIERE sur ses cinq jours). Plutot que de creer une
troisieme Baustelle P-R01-*, ce tick a REMPLI ce slot existant (nom
P-R01-BUERO, statut laisse a "-- Status --" = compte normalement, cf
statusWirkung) : une des trois cartes de brouillon signalees le 27.08
apres-midi est donc refermee, sans avoir jamais touche le bouton de
suppression risque.

SEMIS RESTANT (P-R01-*, aucun Mitarbeiter reel, aucune Baustelle reelle) :
Einsatz P-R01-BUERO, Mo 24.08.2026 07:00-15:00, 100 SI, P-R01-AUSFALLTEST,
confirme stellvertretend ; jour Buero P-R01-BUERO, Di 25.08.2026, 5h ;
Urlaub P-R01-BUERO, Mi 26.08.2026 (genehmigt par Geschaeftsfuhrung). Le
jour Buero du 21.12.2026 (TEST 45) n'est pas touche : deux mois distincts,
memes semis vivants tous les deux.

============================================================
27.08 SOIR -- TEST 53 (LOHN-MONAT, MONATSABSCHLUSS ET DATEV), R01 --
DEUX LECONS PAYEES EN ECRIVANT LA SONDE, AUCUNE N'EST UN DEFAUT DE L'APP.
============================================================

LA PREMIERE : LES TOASTS S'EMPILENT. `toast()` (App.jsx l.417-419) pousse
chaque message dans un TABLEAU (`setToasts(t=>[...t,{id,msg,type}])`) et
chacun vit 2600 ms avant de se retirer lui-meme -- rien n'efface le
precedent quand un nouveau arrive. Deux clics d'export rapproches (CSV
puis DATEV, moins de 2600 ms d'ecart) laissent donc DEUX `.toast` en
meme temps dans le DOM. La premiere version de la sonde lisait
`document.querySelector(".toast")` -- le PREMIER du DOM, donc le plus
VIEUX -- et rougissait en lisant "Lohn-CSV exportiert" juste apres avoir
clique DATEV. Corrige : lire le DERNIER (`[...document.querySelectorAll
(".toast")].pop()`), puisque chaque nouveau toast est ajoute en FIN de
tableau. Toute sonde future qui enchaine deux actions "toast" rapprochees
doit lire le dernier, jamais le premier.

LA SECONDE : UN RECHARGEMENT FRANC RETOMBE SUR LE CHOIX DE PROFIL, PAS
SUR LA BARRE LATERALE. `page.goto(base)` depuis zero (sans navigation
prealable dans le meme lauf) rend l'ecran "Team-Modus" (les boutons de
role -- Administrator, Lohnbuchhaltung, Geschaeftsfuhrung, etc.), et
`.side-nav` n'existe pas encore. Les sondes qui naviguent DEPUIS un etat
deja avance (klickText(page,"Lohn") puis "Lohn (automatisch)" exact)
marchaient sans le savoir parce que leur PREMIER clic sur "Lohn" tombait
en realite sur le bouton de role "Lohnbuchhaltung" (seul candidat
contenant "Lohn" sur cet ecran, klickText prend le plus court). Toute
sonde qui fait un `page.goto` FRANC en cours de route (pas seulement au
tout debut) doit d'abord verifier `!document.querySelector(".side-nav")`
et reprendre un role avant de chercher un item de menu.

SCENARIO : TEST 53 JOUE et VERT, 21/21 assertions, rejoue deux fois de
suite en PRODUKTION. AUCUN DEFAUT TROUVE -- detail complet dans
KAMPAGNE-STAND.json (revier_stand.R01) et dans le commit. Point notable,
pas un defaut : aucun mois n'est encore CLOTURE en production (six mois
parcourus en arriere depuis aout 2026, tous "offen") -- la clause
"verrouillage apres cloture / reouverture avec sa trace" de TEST 53 n'a
donc pas pu se PROUVER A L'ECRAN sur un vrai mois clos ; elle reste du
ressort de la frontiere R5 (la cloture comme droit), que R01 ne fait que
LIRE, jamais qu'exercer (fermer ou rouvrir un mois reel est une action
financiere et de droits, interdite au moteur par le contrat).

R01 EST DESORMAIS COMPLET SUR LE SCENARIO : les neuf TESTs (43, 44, 45,
46, 48, 49, 50, 51, 53) sont tous joues et verts. Reste la BATTERIE
(A2-A15) et le TRANSVERSAL DU LIEU avant que R01 puisse pretendre a SEC.

============================================================
27.08 SOIR -- BATTERIE A2 (UN CHIFFRE SUIVI DE BOUT EN BOUT), R01 --
UN DEFAUT NEUF (n377), ET UNE LECON SUR CE QUE "SUMME" VEUT DIRE.
============================================================

LE DEFAUT : L'ECRAN LEGACY AFFICHE UNE CLEF, PAS UN NOM. Le tableau
LOHN-GRUNDLAGE (src/legacy/App.jsx) construit sa carte par Mitarbeiter
avec `const nK=namensSchluessel(e.name); m[nK]=...` (l.6929, repete
l.6959 pour les categories payees), puis l'affiche telle quelle au
rendu : `Object.entries(rows).map(([n,v])=>...<td>{n}...)` (l.7139) --
c'est `n`, LA CLEF, qui atterrit dans la cellule, jamais le nom reel des
Stammdaten. `namensSchluessel = clean(x).toLowerCase()` (lib/format.js
l.70) a ete pensee par le n321 comme une clef de COMPARAISON insensible
a la casse -- personne n'a remarque qu'elle servait AUSSI d'affichage.
Mesure a l'ecran : T4-MA-STORNO (le temoin de A2) porte "T4-MA-STORNO"
sur le module Lohn-Monat et le Mitarbeiter-Verlauf (qui lisent A.name
des Stammdaten), et "t4-ma-storno" sur ce seul ecran legacy -- meme
session, meme minute, memes chiffres (88,00 EUR partout). Le dump de la
colonne entiere du mois d'aout confirme que c'est SYSTEMATIQUE : les 7
lignes sont toutes en minuscules. Deja depose au registre : n377 (K-0037).
Ce tick n'a RIEN corrige (mandat de mesure) -- affichage seul, aucun euro
ni droit deplace.

LA LECON, PAYEE EN ECRIVANT LA SONDE, N'EST PAS UN DEFAUT : la ligne
"Summe" du Mitarbeiter-Verlauf n'est PAS le mois courant. `maVerlauf`
(src/modules/lohn/logic.js l.340-410) groupe TOUS les Einsaetze du
Mitarbeiter par mois -- l'anker et le PeriodSwitch (les boutons Tag /
Woche / Monat / Jahr, ‹ › Heute) n'entrent dans AUCUN parametre de cette
fonction. "Summe" est donc un TOTAL A VIE (mesure sur T4-MA-STORNO :
583,00 EUR / -6,98 EUR / 576,02 EUR sur 5 mois d'historique), pas le
mois affiche par l'anker -- coherent avec le legacy "Wochen-Verlauf ...
Alle Wochen, in denen der Mitarbeiter gearbeitet hat" (meme famille
d'ecran, meme intention : un historique complet, pas une fenetre). Toute
sonde future qui veut lire "l'etalon du mois M" sur le Mitarbeiter-Verlauf
doit chercher SA PROPRE LIGNE (le libelle de periode, ex. "August 2026"),
jamais la ligne "Summe".

SCENARIO : la BATTERIE A2 est JOUEE, 24/25 assertions vertes en
PRODUKTION (la 25e est ROUGE PAR CONCEPTION -- elle PORTE la preuve du
n377). Detail complet dans KAMPAGNE-STAND.json (revier_stand.R01).

============================================================
27.08 SOIR -- n377 JUGE ET CORRIGE : LA LECON EST SUR LA PORTEE,
PAS SUR LE CORRECTIF.
============================================================

LE CORRECTIF TIENT EN UNE PHRASE et n'a rien appris a personne : la
carte `rows` de l'ecran legacy LOHN-GRUNDLAGE porte desormais, A COTE
de sa clef d'index, le NOM A MONTRER (`A.nom` : celui des Stammdaten
quand l'homme y figure, celui de la cellule sinon), inscrit par une
porte unique (`eintrag(nK, roh)`) qui sert les DEUX sites de
remplissage. `namensSchluessel` n'a pas ete touchee : elle reste la
clef de COMPARAISON du n321, et c'est elle qui indexe encore la ligne.
Rouge-avant puis vert, les deux EN PRODUCTION, meme sonde et meme
temoin : 24/25 avant, 25/25 apres, la marche P7 de la Porte servant
elle-meme de banc vert. Le nom a change, pas un centime : 88,00 EUR des
deux cotes, avant comme apres.

LA LECON, ELLE, EST AILLEURS : UNE PORTEE N'EST LARGE QUE DES SURFACES
QU'ON A MARCHEES. Le constat K-0037 avait ecrit, en majuscules,
"AFFICHAGE SEUL" et "n'affecte QUE l'ecran legacy". C'etait vrai de
l'argent -- aucun calcul, aucun euro, aucun droit n'a jamais bouge --
et faux du perimetre. La meme clef minuscule partait AUSSI :
  · dans la colonne "Mitarbeiter" du CSV de cet ecran,
  · dans la colonne "Name" de son DATEV,
    -- les DEUX fichiers que la Lohnbuchhaltung envoie au Steuerberater,
  · et dans le motif du refus de liberation de salaire ("Lohn gesperrt,
    bis die Verwaltung das Dossier schliesst"), qui nommait l'homme par
    sa clef alors que sa fiche Stammdaten etait en main deux lignes plus
    haut.
Le constat avait REGARDE l'ecran et DEDUIT le reste. Quatre lignes de
`grep` sur le nom de la variable auraient donne les trois autres
surfaces : le mot "seul" dans une portee doit se gagner par un balayage
des CONSOMMATEURS de la valeur fautive, jamais par l'impression que le
defaut est petit. Un defaut d'affichage qui atteint le fichier du
Steuerberater n'est plus tout a fait un defaut d'affichage.

CE QUE JE N'AI PAS DEPLACE, ET C'EST LE VRAI JUGEMENT DU TICK : les
identifiants TECHNIQUES continuent de naitre de la CLEF -- `abM[id]`
(la case "abgerechnet", qui EST la liberation du salaire) et le repli
de `pnr` au DATEV. Les faire naitre du nom aurait ete plus "propre" et
aurait change la clef d'une liberation de salaire DEJA POSEE pour un
Mitarbeiter absent des Stammdaten : une case cochee serait redevenue
vierge, en silence, a la faveur d'un correctif d'affichage. Un defaut
d'affichage ne deplace pas de l'argent, meme pour faire joli.

LA FRONTIERE A ETE TRAVERSEE, PAS SEULEMENT NOMMEE (Wortlaut 176) : les
deux fichiers ont ete produits EN PRODUCTION apres correctif, par un
clic sur les boutons de l'ecran, telechargement intercepte en lecture
seule (CDP Page.setDownloadBehavior), et leur colonne de nom relue --
sept noms reels dans le CSV, sept dans le DATEV. Reserve dite telle
quelle plutot que maquillee : l'etat AVANT de ces deux fichiers est
etabli par LECTURE DU CODE (`esc(n)`, ou `n` est la clef), pas par une
mesure d'ecran ; le defaut etait deja corrige quand la frontiere a ete
franchie. Ce n'est donc pas un differentiel des deux cotes, et ce tick
ne le presentera pas comme tel.

---

## 27.08 soir (suite) — A5 (LES BORDS), R01 : un « mois vide » suppose, jamais lu

Rubrique A5 exigeait, entre autres bords écran : mois vide, taux à
zéro. Sonde neuve et committée
(scripts/v10/schirm/proben/lohn-bord-mois-vide-taux-null.schirm.mjs),
deux comptes P-R01-* seulement, aucun Mitarbeiter réel touché.

TAUX EXPLICITE = 0 (P-R01-WERKSTUDENT, code 100 SI, jamais touché
avant) : PROUVÉ du premier coup. src/lib/lohn.js#rateFor teste
« l[fn]!=null && l[fn]!=="" » — "0" est une chaîne non vide, donc une
VALEUR, pas une absence. Écrit à l'écran, relu : la cellule garde "0",
le placeholder reste « · » (le signe de « rien à hériter, une valeur
existe »), jamais un retour silencieux au Grundlohn hérité (19 €/h).

MOIS VIDE : la première version de la sonde SUPPOSAIT que
P-R01-TZ80-OHNE-Z n'avait jamais rien reçu (aucun semis documenté à son
nom dans TEST 45/48/49/50/51) et affirmait « le sélecteur de mois ne
porte QU'UNE option ». ROUGE au premier lauf : le compte porte des
Einsätze sur TROIS mois FUTURS (2026-12, 2027-01, 2027-02), d'origine
antérieure à ce tick et non documentée — probablement les tâtonnements
du worker qui a posé les six comptes P-R01-* avant le début officiel de
la campagne (KAMPAGNE-STAND.json note déjà ce genre de trace ailleurs).
Aucun interdit touché (un compte P-R01-* est un semis par définition,
jamais un Mitarbeiter réel) — mais l'AFFIRMATION était fausse, faite
sur une hypothèse jamais lue.

LA LEÇON, ENCORE UNE FOIS LA MÊME : un semis qui RESTE (Wortlaut
174+175) n'est visible qu'à qui le LIT avant d'écrire une assertion sur
lui — même quand ce semis n'est cité nulle part. La sonde corrigée
n'affirme plus « aucune donnée nulle part » mais lit le mois COURANT
(2026-08, celui où aucune campagne n'a jamais rien semé sur ce compte)
et prouve seulement CE bord-là : Lohnkosten-Gesamt = 0,00 €, aucune
ligne NaN/undefined. Rejouée deux fois de suite en PRODUKTION après
correction : VERT, VERT (9/9 les deux fois).

## 27.08 soir (suite) — A5 (LES BORDS), R01 : le sélecteur de mois ment sur ce qu'il liste, deux fois la même leçon

Tentative sur le dernier bord ouvert d'A5, « mois à un seul jour ».
Hypothèse de départ : les trois mois futurs non documentés sur
P-R01-TZ80-OHNE-Z (2026-12, 2027-01, 2027-02, déjà repérés par la sonde
précédente comme « origine antérieure, non documentée ») contiendraient
peut-être, par hasard, un mois avec une seule journée — ce qui aurait
fermé le bord par LECTURE, sans rien semer de neuf.

Sonde neuve et committée
(scripts/v10/schirm/proben/lohn-bord-mois-un-jour.schirm.mjs). Premier
lauf : ROUGE, `journalierNbLignes: null` sur les trois mois — le
sélecteur de la table journalière (repéré par l'en-tête « Tag ») ne
trouvait rien. Cause : le CSS applique `text-transform:uppercase` aux
`thead th`, et `innerText` reflète le RENDU (« TAG »), pas le texte
source JSX (« Tag ») — comparaison corrigée en insensible à la casse.
MÊME FAMILLE DE LEÇON que le badge `wchip` du TEST 46 (l'écran affiche
autre chose que ce que le code source écrit littéralement) : lire le
DOM rendu, jamais le texte qu'on suppose y être.

Une fois le sélecteur corrigé, le VRAI fait est apparu, et il renversait
l'hypothèse : les trois mois portent bien une entrée dans le
SÉLECTEUR de mois (qui lit le Wochenplan), mais ZÉRO ligne dans le
tableau JOURNALIER du Nachweis (qui n'affiche que le confirmé — TEST 49,
« nicht bestätigt: erscheint hier nie ») — Lohnkosten-Gesamt = 0,00 €
sur les trois, indiscernable d'un mois vide. Ce sont très probablement
des Einsätze brouillon (offen) jamais confirmés, posés avant le début
officiel de la campagne. AUCUN DÉFAUT : c'est exactement le comportement
que TEST 49 a déjà prouvé et clos — mais ce n'est pas non plus le bord
« mois à un seul jour ».

LA SONDE A ÉTÉ RÉÉCRITE POUR DIRE CE QUI EST VRAI, PAS CE QUI ÉTAIT
SUPPOSÉ : elle prouve désormais que ces trois mois « listés mais jamais
confirmés » se rendent sans casse (pas de NaN, pas de ligne fantôme,
0,00 € comme un mois vide) et que le sélecteur reste fonctionnel après
les avoir traversés. Rejouée deux fois de suite en PRODUKTION : VERT,
VERT (14/14 les deux fois).

LE BORD « MOIS À UN SEUL JOUR » RESTE OUVERT : aucun compte P-R01-*
n'en porte un aujourd'hui. Le fermer exige de semer un Einsatz réel puis
de le CONFIRMER (Bestätigungen → Rückmeldung erfassen, comme TEST 50)
sur un mois neuf — un geste à plusieurs écrans que ce tick n'a pas eu le
temps de jouer avant l'expiration du jeton de session (Wortlaut 181).
« Casse des décimales à la saisie des taux » reste également ouvert,
inchangé depuis le tick précédent (contrainte du navigateur sur un
input type=number, à rejouer avec un intercepteur dédié).


## 27.08.2026 (soir, tick suivant, MESURE) : « casse des décimales »
fermé — le vrai bord était dans la sonde, pas dans l'app

Avant tout geste d'écran, ce tick a trouvé le profil V10 avec une
session VIVANTE (`node scripts/v10/oeil/sitzung-coffre.mjs` → « VERT ·
session déjà vivante, rien à faire », jeton valable jusqu'à
2026-08-27T20:43:44Z) : le coffre du n°181 n'a même pas eu besoin de se
coller lui-même les identifiants, le geste de vérification suffisait.

Sonde neuve et committée :
scripts/v10/schirm/proben/lohn-bord-taux-virgule.schirm.mjs. Elle fait
ce que la note du tick précédent demandait explicitement : taper au
CLAVIER (`page.type`, événements réels filtrés par le navigateur comme
le serait la frappe d'un salarié) au lieu de poser une valeur par
setter JS — seule façon de savoir ce que devient une virgule tapée dans
un `input[type=number]`.

PREMIER LAUF, ROUGE — ET C'ÉTAIT LA SONDE, PAS L'APP. Le geste de
vidage du champ était « triple-clic puis Backspace ». Sur ce champ
contrôlé React, l'écart asynchrone entre le clic et la frappe suivante
laisse parfois le re-rendu perdre la sélection avant que Backspace
n'agisse : le témoin qui tapait « 12.5 » après une virgule déjà posée a
vu sa frappe se CONCATÉNER à l'ancienne valeur au lieu de la remplacer
(« 1212.55 » lu à l'écran). Un ROUGE qui ressemblait à un bord réel de
casse décimale, et qui n'en était pas un — MÊME FAMILLE DE LEÇON que le
badge `wchip` (TEST 46) et l'en-tête `TAG` en majuscules (bord « mois à
un seul jour ») : un geste de sonde qui suppose l'état d'un champ
contrôlé au lieu de le vérifier avant d'agir dessus. Corrigé en vidant
par Ctrl+A puis Delete juste avant de taper, jamais par un simple
Backspace après un clic.

DEUXIÈME LECON, PLUS PETITE : une assertion comparait la valeur après
frappe à la valeur AVANT frappe (« la cellule a changé ») — vraie la
première fois (champ vide → "12.5"), fausse et ROUGE au rejeu suivant
dès que le champ portait déjà "12.5" d'un lauf précédent et que la
frappe reproduisait la même valeur (idempotence, pas un défaut).
EXACTEMENT la leçon déjà payée deux fois par TEST 43 et redocumentée
ici une troisième fois : une sonde REJOUABLE ne compare jamais un état
à un instant zéro qui ne revient plus, elle affirme directement ce que
l'écran doit montrer. Assertion retirée, remplacée par une comparaison
directe à la valeur attendue.

APRÈS CES DEUX CORRECTIONS : rejouée deux fois de suite en PRODUKTION,
VERT, VERT (8/8 les deux fois). LE FAIT PROUVÉ, ENFIN PROPRE : taper
« 12,5 » (virgule) au clavier donne « 12.5 » à l'écran — jamais « 125 »
(la crainte du bord : une virgule avalée par le filtre natif du
navigateur, cent fois le taux voulu, silencieusement) ; taper « 12.5 »
(point, témoin) donne aussi « 12.5 ». L'app normalise les deux
notations décimales vers la même forme, sans perte ni multiplication.
AUCUN DÉFAUT TROUVÉ sur ce bord — A5 ne garde donc plus qu'un seul bord
ouvert : « mois à un seul jour » (tenté au tick précédent, reste
bloqué faute d'un Einsatz réel confirmé sur un mois neuf).

## 27.08 soir — le profil actif est un état client, pas seulement un jeton

Tick suivant, R01 A5 : le dernier bord ouvert (« mois à un seul jour »)
a été fermé, mais deux leçons ont été payées en route.

PREMIÈRE : « Lohnkosten-Gesamt = 0,00 € » ne prouve PAS un mois vide
pour un Mitarbeiter. P-R01-GERING36 affichait ce total à 0,00 € pour
août 2026 avant toute action de ce tick — et pourtant, une fois le
tableau journalier lu en détail (après y avoir ajouté un Einsatz), il
est apparu qu'un jour UP confirmé (19.08, hérité de TEST45) était déjà
là et n'était simplement pas reflété dans une lecture prématurée du
total seul. Le mois portait DEUX jours, pas zéro. Même famille de leçon
que le badge `wchip` (TEST 46) et l'en-tête `TAG` en majuscules (bord
« mois vide ») : lire le rendu ENTIER, jamais un seul agrégat qui
suppose l'absence de ce qu'il ne montre pas encore. Compte corrigé
d'usage : P-R01-WERKSTUDENT, vérifié AVANT sur le tableau journalier
lui-même (« Kein Eintrag in diesem Monat »), pas seulement sur le total.

DEUXIÈME, PLUS GÉNÉRALE : le profil actif (Einsatzleitung,
Geschäftsführung, ...) est un état CLIENT (persisté côté navigateur),
distinct du jeton de session (Wortlaut 181). Un rechargement de page
peut soit garder le dernier profil choisi, soit retomber sur l'écran
« Profil wählen » — et si aucun choix n'est refait après un tel reset,
un profil PRÉCÉDENT (hérité d'un tick antérieur, potentiellement plus
large) reste actif silencieusement. Mesuré ce tick : le module Lohn
(automatisch) vu depuis Einsatzleitung n'expose QUE l'onglet Büro
(aucun Nachweis par Mitarbeiter) — une vérification qui semblait
fonctionner tôt dans ce tick le faisait en héritant d'un profil
Geschäftsführung resté actif depuis un tick précédent, pas parce
qu'Einsatzleitung donnerait cet accès. Toute sonde SCHIRM future qui a
besoin du Nachweis complet doit CHOISIR EXPLICITEMENT le profil
« Geschäftsführung » (accès complet), jamais supposer le profil hérité
de la session précédente.

## 27.08 soir -- une sonde qui ecrit un champ reel doit le rendre en repartant

Tick suivant, R01, reprise avant A6 (LA REPETITION). Un lauf de
controle (lohn-funktionen-katalog, TEST 44, ferme VERT la veille) a
ete rejoue par prudence avant d ouvrir un nouveau bord de la batterie,
et il est tombe ROUGE : P-R01-GERING36 portait un taux explicite
"12.5" sur le code 150, alors que ce compte sert de TEMOIN SANS AUCUN
BAREME PROPRE a deux sondes (TEST 43 et TEST 44).

CAUSE : la sonde A5 lohn-bord-taux-virgule.schirm.mjs (le bord "casse
des decimales") tape reellement "12,5" puis "12.5" au clavier dans ce
meme champ pour prouver que la virgule ne se perd pas -- et blur() sur
un champ controle sauvegarde la saisie. La sonde s arretait la, sans
jamais vider le champ : chaque rejeu laissait "12.5" en place, une
contamination silencieuse d un temoin partage entre sondes.

CE N EST PAS UN DEFAUT DE L APP : aucun Mitarbeiter reel touche,
aucun euro deplace -- une regle du semis (discipline "sol rendu",
Wortlaut 174+175, deja appliquee par TEST 48 qui restaure le
Grundlohn qu il deplace) qui n avait pas ete tenue par cette sonde-la.

CORRIGE EN DEUX TEMPS : (1) le champ a ete vide a la main
(scripts/v10/tmp/r01-a5-taux-virgule-restaurer.mjs, gitignore, usage
unique), lohn-funktionen-katalog rejoue et revert a VERT (10/10).
(2) la sonde fautive elle-meme a ete corrigee : elle vide desormais le
champ APRES son second temps (le temoin au point), et affirme le sol
rendu par une assertion "valeur === """. Rejouee deux fois de suite en
PRODUKTION apres correction : VERT, VERT (9/9 les deux fois) ; puis
lohn-funktionen-katalog re-verifie une derniere fois : VERT (10/10).

LECON, MEME FAMILLE QUE TEST 48 : une sonde qui ECRIT un champ REEL
(pas un compte a jeter) doit toujours se demander ce qu elle laisse
derriere elle, meme quand son propre banc est vert -- le defaut ne
vivait pas dans son verdict, il vivait dans son voisinage.

## 27.08 soir -- A6 (LA REPETITION) fermee : le double clic et le F5 ne
## cassent rien

Tick suivant, R01, apres l adoption d une session encore vivante (jeton
verifie a 22:47:43Z). La batterie A2 et A5 etaient closes ; A6 (LA
REPETITION) restait entierement a jouer, definition verbatim du Revier :
<< Double clic sur l export (un seul fichier), F5 en pleine Klaerung
(aucune perte, aucune double ecriture), double clic sur la cloture. >>

Sonde neuve et committee : scripts/v10/schirm/proben/lohn-repetition.schirm.mjs.
Rejouee deux fois de suite en PRODUKTION : VERT 22/22 puis VERT 10/10 (le
second lauf prend le chemin court << deja terminal >>, meme doctrine que
TEST43 et TEST51 -- une sonde REJOUABLE lit l etat avant de poser un
nouveau semis, jamais ne le recree en aveugle).

TROIS BORDS, TROIS TRAITEMENTS.

UN, LE DOUBLE CLIC SUR L EXPORT. Le geste est un VRAI double clic -- deux
.click() synchrones dans le meme appel page.evaluate, sans await entre
les deux, pour eviter qu un clic isole suivi d une attente ne passe pour
un double clic. Sur le bouton CSV du module Lohn-Monat : deux toasts
<< Lohn-CSV exportiert >>, aucune erreur, et surtout le recapitulatif du
mois (ligne Summe, 9 colonnes) est rigoureusement IDENTIQUE avant et
apres, au centime (1135,02 EUR d Auszahlung des deux cotes). Un export
est une LECTURE : un double export ne peut rien ecrire deux fois si l
app est correcte, et c est exactement ce qui a ete mesure.

DEUX, LE F5 EN PLEINE KLAERUNG -- le bord le plus expose de la batterie,
celui qui aurait pu perdre une saisie ou en dupliquer une. Un second
Fall de Klaerung a ete pose (marqueur P-R01-A6-KLAERUNG-F5, distinct de
celui de TEST51 pour ne jamais toucher sa carte, sur P-R01-TEILZEIT80),
mene jusqu au statut << Frage gesendet >>, PUIS un rechargement franc de
la page (page.reload -- l equivalent programmatique d un F5). Mesure
apres coup : AUCUNE PERTE (la carte porte encore << Frage gesendet >> et
la question elle-meme, pas retombee a << Klaerung erforderlich >>, pas
avancee toute seule) et AUCUNE DOUBLE ECRITURE (une seule carte porte ce
marqueur -- compte verifie par selecteur, pas suppose). Le cas a ensuite
ete referme jusqu a << fuer Lohn freigegeben >> avant la fin du lauf,
meme discipline que TEST51 : rien laisse en suspens sur un compte
P-R01-*.

TROIS, LE DOUBLE CLIC SUR LA CLOTURE -- JAMAIS EXERCE EN REEL, et ce n
est pas un oubli. Fermer le mois en cours est une action financiere qui
touche la paie de tous les Mitarbeiter reels : exactement l un des deux
interdits definitifs du contrat du worker (<< jamais l argent... touches
>>). La cloture comme DROIT (fenetres, qui peut, la reouverture avec sa
trace) appartient a la frontiere R5, deja nommee par TEST53 pour la meme
raison -- ce dossier ne fait que LIRE ce que R5 etablit. La sonde s est
donc bornee a verifier, en LECTURE SEULE, que le panneau MONATSABSCHLUSS
ne porte QU UN SEUL bouton de cloture (aucun doublon de RENDU, ce qui
aurait ete, lui, un fait mesurable sans jamais cliquer dessus) -- un seul
<< Trotzdem schliessen >> trouve.

AUCUN DEFAUT TROUVE sur les trois bords. A6 EST DONC FERMEE.

RESTE A JOUER POUR R01 : A1 (branche authentifiee, structurellement
bloquee -- droleListe() replie sur un seul role faute de
profiles.droles multiples, en ajouter releverait des DROITS, interdit
au moteur), A3-A4 (deja lus, rien a corriger), A7 a A15, le transversal
du lieu, puis deux passages sans defaut neuf avant que R01 puisse
pretendre a SEC.

## 27.08 soir (tick suivant, MESURE) — A7 (LA PANNE), R01 : deux bords fermes, et une tentative honnetement abandonnee

Sonde SCHIRM neuve et committee (scripts/v10/schirm/proben/lohn-panne.schirm.mjs), rejouee DEUX fois de suite en PRODUKTION apres correction : VERT, VERT (14/14 les deux fois).

UN, EXPORT PENDANT UNE COUPURE. Lu dans le code avant d'ecrire la sonde (src/modules/lohn/components/LohnBereich.jsx `ladeCsv`) : le CSV est un Blob genere en memoire depuis l'etat deja charge, `URL.createObjectURL` -- AUCUN reseau requis. Mesure : `page.setOfflineMode(true)`, clic sur CSV (LOHN-MONAT -- AUTOMATISCH), toast de succes, aucune erreur, recapitulatif du mois IDENTIQUE avant/apres. Le bord tenait deja par construction ; la sonde le prouve a l'ecran plutot que de le supposer.

DEUX, ECRITURE PENDANT UNE VRAIE COUPURE RESEAU PUIS RETOUR SANS DOUBLE COMPTE -- le bord le plus interessant. Temoin P-R01-TZ80-OHNE-Z (Grundlohn 17 EUR/h, jamais touche par un semis anterieur pour ce geste). Coupure reelle (`setOfflineMode`, pas un 401 -- src/lib/sitzung-tot.js distingue les deux : une vraie coupure n'est PAS une session morte), ecriture de 18 dans le champ Grundlohn : le bandeau OfflineLeiste dit HONNETEMENT << Kein Netz >> puis << 1 Aenderung wartet >> (une entree par cle, jamais un journal -- src/lib/storage.js `ausstandMerken`). Retour de reseau (`setOfflineMode(false)`) : le bandeau se vide (envoi automatique, `window.addEventListener("online", ausstandSenden)`). Preuve exigee et obtenue : un RECHARGEMENT FRANC ensuite (doctrine TEST53/A2, le miroir local ne prouve rien) montre le SERVEUR portant EXACTEMENT 18 -- ni le 17 d'origine perdu, ni un doublon/concatenation. Sol rendu : restaure a 17 en fin de sonde.

TROIS, ECRITURE PENDANT UN 401 -- TENTE, PAS FERME, ET C'EST DIT TEL QUEL. Le Wortlaut du bord exige un vrai 401. Le jouer sur le profil PARTAGE de la campagne etait exclu d'emblee : `src/supabase.js` `sitzungBeenden()` appelle `supabase.auth.signOut({scope:"local"})` sur un 401 reconnu (`istSitzungTot`, n339) -- un vrai signOut local sur le jeton PARTAGE aurait bloque tout le reste de la campagne jusqu'a ce que le propriétaire se reconnecte. Methode retenue : copier le profil (139 Mo) vers un dossier jetable, lancer un DEUXIEME navigateur Puppeteer separe dessus, jouer le geste risque LA, supprimer la copie a la fin -- jamais le vrai profil touche.

La copie elle-meme a d'abord echoue deux fois (EPIPE puis EBUSY) : le navigateur PRINCIPAL du meme lauf tient le profil reel ouvert PENDANT la copie, et des fichiers internes de Chrome (BrowserMetrics, puis Default/Network/Cookies) sont verrouilles au moment ou `cpSync` les lit. Aucun des deux n'est necessaire pour rejouer une SESSION (qui vit dans `Local Storage`/`IndexedDB`, cf. `sitzungBefund`) : corrige par un filtre d'exclusion (BrowserMetrics, Crashpad, *ShaderCache, GPUCache, Code Cache, Network/, Sessions/, Service Worker, Singleton*, *.lock) plutot que par une copie qui s'arrete a la premiere EPIPE.

Le 401 a ensuite ete SIMULE par interception reseau (PATCH/POST sur `/rest/v1/app_state` -> reponse fabriquee 401 `{code:"42501", message:"permission denied for table app_state"}`, EXACTEMENT le corps documente par n339). Resultat mesure, sans ambiguite : l'ecriture part bien en file (<< 2 Aenderungen warten >>) mais AUCUNE deconnexion n'a lieu -- le cockpit reste affiche, complet. Ce n'est PAS un defaut observe : c'est une methode de mesure qui ne reproduit pas le fait reel. La copie porte un jeton d'AUTH toujours veritablement valide (echeance 21:47:43Z ce jour-la) ; `supabase-js` continue de le rafraichir en tache de fond par ses propres appels `/auth/v1/*`, que mon interception ne visait jamais (elle ne visait que la table de donnees). Le vrai n339 avait ete mesure en invalidant le JETON DE RENOUVELLEMENT lui-meme, pas une seule table -- relu APRES coup dans `src/lib/sitzung-tot.js`, la difference etait deja ecrite noir sur blanc et je l'ai lue trop tard.

DECISION : ne pas forcer une conclusion sur une mesure qui ne prouve pas ce qu'elle pretend prouver. Le sous-test 401 a ete RETIRE de la sonde committee (qui reste VERTE et REJOUABLE sur les deux bords qu'elle prouve reellement) et remplace par un commentaire qui dit pourquoi, et ce qu'il faudrait faire a la place : soit attendre l'expiration naturelle du jeton (trop long pour un tick), soit corrompre directement le `refresh_token` stocke dans la copie AVANT le premier rendu de la page -- la piste que n339 avait elle-meme empruntee. Un refus exige son motif ; ceci est le motif.

RESTE A JOUER POUR R01 : A1 (branche authentifiee, structurellement bloquee, cf. ci-dessus), A3-A4 (deja lus, rien a corriger), A7 -- le sous-bord 401 seul -- puis A8 a A15, le transversal du lieu, puis deux passages sans defaut neuf avant que R01 puisse pretendre a SEC.

## 27.08 soir (tick suivant, MESURE) — A13 (LA TRACE), R01 : un arbre adopté, un blur qui ne bulle pas, et n°378

ADOPTION (contrat, geste 1). L'arbre n'était pas seulement couvert de captures d'écran anciennes : `docs/AUTOPILOT/V10/SCHIRM-LETZTER-LAUF.json` était MODIFIÉ (non commité) et `scripts/v10/schirm/proben/lohn-verlauf-temoin.schirm.mjs` était NOUVEAU et NON TRACKÉ. Un tick précédent avait donc écrit et joué une sonde A13 entière, obtenu un ROUGE, et était mort avant de committer ou d'écrire au registre — le signe exact d'un worker mort que le contrat demande de reprendre plutôt que d'écraser. Lecture du rapport : `lohn-verlauf-temoin` rendait ROUGE sur une seule assertion, « l'écran VERLAUF — WER HAT WAS GETAN se rend », avec un diagnostic déjà posé (`a13_diag_verlauf_titres` listait des titres de Konditionen, pas de Verlauf) — et le code portait même une fonction `assurerAdministrator()` toute écrite pour corriger exactement ce cas (rôle hérité sans le groupe menu PROTOKOLL, même famille que la leçon de profil d'A5) mais JAMAIS appelée dans `joue()`. Le tick mort avait diagnostiqué juste et n'avait pas eu le temps de brancher son propre correctif.

CORRECTIF UN : appel de `assurerAdministrator(page, o)` ajouté juste après la vérification de connexion. Rejoué : le Verlauf s'affiche désormais, mais un NOUVEAU rouge apparaît, plus intéressant — l'entrée trouvée pour « grundlohn geaendert » portait « — → 17 » (la CRÉATION du compte à 14:44) au lieu de « 17 → 18 » (l'édition que la sonde venait de faire).

CORRECTIF DEUX, LA VRAIE LEÇON DE CE TICK : le témoin (`spur()`, LohnBereich.jsx) écrit au blur (`onFocus`/`onBlur` React). La sonde simulait la perte de focus par `input.dispatchEvent(new Event("blur", {bubbles:true}))`. Ça ne marche pas, et ça ne PEUT pas marcher, sur React 19 : `blur` ne bulle jamais nativement, et React 19 (depuis la v17) implémente `onBlur` en écoutant l'évènement natif BUBBLANT `focusout` à la racine du conteneur — pas `blur`. Un `blur` synthétique dispatché à la main ne traverse donc aucun écouteur React ; l'onBlur ne se déclenche jamais ; le témoin n'est jamais écrit ; et la sonde retombait silencieusement sur la plus récente entrée RÉELLE existante (celle de la création du compte, faite via un vrai clavier/souris humain plus tôt dans la journée). Corrigé en appelant `input.blur()` (la vraie méthode DOM, qui déclenche un `blur` ET un `focusout` de confiance) plutôt que de fabriquer l'évènement à la main. Rejoué deux fois de suite après ce correctif : VERT, VERT (15/15 les deux fois).

PORTÉE DE LA LEÇON, VÉRIFIÉE PLUTÔT QUE SUPPOSÉE : `new Event("blur", {bubbles:true})` apparaît dans CINQ AUTRES sondes du dépôt (lohn-bord-mois-vide-taux-null, lohn-funktionszusatz-je-mann, lohn-grundlohn-berechnung, lohn-panne, lohn-zuschlaege-kumul). Aucune des cinq n'a été rejouée à cause de ceci — vérifié par LECTURE de chacune : toutes les cinq lisent une valeur d'input ou un calcul déclenché par l'évènement `input`/`change` (qui, lui, fonctionne très bien en `dispatchEvent` synthétique — React écoute le natif `input` directement, pas de substitution de nom), aucune ne fait dépendre une assertion du témoin/`spur()`. Leurs verdicts VERT restants sont donc valables tels quels. Seule une sonde qui teste le JOURNAL lui-même (A13, A6/Klärung n'en a pas besoin) tombe dans ce piège — et il n'y en avait qu'une.

PROUVÉ À L'ÉCRAN, TROIS VOLETS DE A13 : (1) le témoin du n°226 tient — une édition de Grundlohn laisse une entrée Verlauf avec l'ancien, le nouveau et un acteur réel, et le sol rendu laisse sa propre seconde entrée. (2) la grille ABSENZEN & LOHN ne porte toujours aucun témoin — RE-preuve, pas une découverte : c'est exactement le mécanisme déjà jugé et clos par n°371/K-0030, rejoué ici en lecture seule comme preuve vivante de la même frontière. (3) DÉFAUT NEUF n°378 (K-0039, ouvert) : aucun des quatre exports du module Lohn-Monat (CSV, DATEV, PDF, Excel) n'écrit au Verlauf — l'export réussit et porte les bons chiffres, mais ne laisse ni qui ni quand, alors que A13 le promet nommément. Affichage/traçabilité seule, aucun euro ni droit touché.

A13 EST DONC CLOSE (son unique défaut, n°378, est déposé au registre, pas corrigé — mandat de mesure).

RESTE À JOUER POUR R01 : A1 (branche authentifiée, structurellement bloquée), A3-A4 (déjà lus, rien à corriger), le sous-bord 401 de A7 (piste déjà écrite), A8 à A12 et A14-A15, le transversal du lieu, puis deux passages sans défaut neuf avant que R01 puisse prétendre à SEC.

## 28.08 nuit (tick de JUGEMENT) — n°378 fermé sur SEPT portes, et un garde qui prend un cadavre pour une session

LE CORRECTIF, EN UNE PHRASE : les exports du module Lohn passent désormais par une porte unique, `exportSpur(art, ref)` (LohnBereich.jsx), posée à côté de `ladeCsv` — écrite APRÈS que le fichier est fabriqué, avec un `catch` vide, parce qu'un journal n'est jamais une porte et ne retient jamais un fichier déjà parti.

QUATRE ANNONCÉES, SEPT TROUVÉES. Le constat K-0039 nommait `csv()`, `datev()`, `pdf()`, `excel()` du LOHN-MONAT. Le même fichier portait TROIS autres sorties muettes de la même façon : le CSV du MITARBEITER-VERLAUF, le PDF (Vorlage) — le Nachweis remis en main propre à un homme, le document le plus personnel des sept — et le PDF Übersicht. A13 dit « chaque export », pas « les exports du Lohn-Monat ». Câbler les quatre annoncées et s'arrêter là aurait laissé le document le plus personnel sortir sans un mot, et le registre aurait dit « corrigé ». Un constat borne ce qu'il a VU, jamais ce qui existe : le tick de jugement rouvre le périmètre au lieu de le recopier.

L'ASSERTION QUI ÉTAIT ÉCRITE À L'ENVERS. Le tick de mesure avait rédigé son volet 2 pour rester VERT sur le vide (« aucune entrée ne porte un export »), ce qui documentait honnêtement le défaut mais rendait le rouge-avant impossible : la sonde aurait rougi APRÈS la correction. Retournée d'abord, jouée ensuite : ROUGE 14/15 en production (la seule NON étant n°378), puis VERT 18/18 après déploiement. Une sonde qui prouve un manque doit être réécrite pour exiger le comble avant qu'on le pose — sinon on ne mesure pas la correction, on la raconte.

UN FICHIER QUI NE SORT PAS N'A RIEN À TRACER. La septième porte, jouée sur le Mitarbeiter affiché par défaut, n'a produit NI document NI trace. Ce n'était pas un trou dans le correctif : le Nachweis refuse de sortir quand l'homme n'a aucun mois tenu, et le témoin vit après la réussite. Rejouée sur le semis P-R01-VOLLZEIT : le PDF sort, la trace suit. La différence entre « la porte est muette » et « la porte a refusé » ne se déduit pas — elle se joue une seconde fois, sur un sujet qui permet à la porte de s'ouvrir.

LE DÉFAUT QUE CE TICK A PAYÉ, n°379 (K-0041, ouvert). `sitzungBefund` lit le JETON DANS LE STORAGE et déclare « session VIVANTE » ; le coffre (`sitzung-coffre.mjs`) s'arrête sur ce mot, ferme son navigateur et ne colle jamais les identifiants. Mesuré à la même minute, sur le même profil : le coffre disait « VERT · session déjà vivante », et une fenêtre réelle montrait le formulaire de connexion — lu quatre fois, à 3 s, 8 s, 15 s et 25 s. Le jeton survit à la session : il reste sur le disque quand l'app ne peut plus s'en servir. C'est la troisième fois que cette question se pose (n°364 : un profil n'est pas une session ; n°368 : « vivante » était un mot sans sujet) et la troisième fois qu'on répond en RESSERRANT la lecture du jeton. Le jeton n'est pas la bonne question. Seule l'app peut dire si elle est connectée.

ET LE PIÈGE DANS LE PIÈGE : l'écran lui-même ment pendant quelques secondes. L'app rend d'abord sa coquille, puis bascule sur le formulaire quand le rafraîchissement échoue — une lecture à 5 s conclut « connecté » à tort, une lecture à 25 s dit la vérité. J'ai construit trois gardes successifs sur des lectures trop précoces avant de m'en apercevoir. À quoi s'ajoute la non-reproductibilité : quatre lancements du même profil ont donné connecté / déconnecté / connecté / déconnecté, sans qu'aucun geste ne s'intercale (rotation du refresh_token entre instances). D'où la méthode qui a fini par tenir, et qui est écrite dans `scripts/v10/tmp/n378-ecran.mjs` : UNE seule fenêtre réelle, qui se connecte elle-même si le formulaire est là (mêmes gardes du secret que le coffre), traverse l'écran « Profil wählen » qu'un lauf précédent peut avoir laissé en travers, et joue TOUTE la mesure sans jamais relancer un navigateur. Relancer un navigateur entre deux gestes, sur ce profil, c'est rejouer le dé.

ET LA MÉTHODE EST ÉCRITE ICI PARCE QUE LE FICHIER NE SURVIVRA PAS : `scripts/v10/tmp/` est dans `.gitignore`. Le registre (K-0040, K-0041) cite ce chemin comme rejouable ; il l'est pour qui a l'arbre sous la main aujourd'hui, il ne le sera plus après un clone. Les quatre gestes qui comptent, pour le tick qui fermera n°379 : une fenêtre RÉELLE (`headless: false`) — une session qui vit dans une fenêtre visible peut être absente d'un headless lancé sur le même profil ; le collage des identifiants DANS cette fenêtre-là, repris mot pour mot du coffre (presse-papiers vers le champ, vidé aussitôt, jamais imprimé) ; l'attente de l'écran POSÉ (la barre latérale, jusqu'à 30 s), pas d'un délai fixe ; et la traversée de l'écran « Profil wählen », qu'un lauf précédent laisse en travers et qui n'a ni formulaire ni barre latérale — donc que toutes les sondes lisent comme « déconnecté ».

DEUX RAPPORTS PARTAGÉS, ÉCRASÉS PENDANT LE TICK. `SCHIRM-LETZTER-LAUF.json` et `PORTE-LETZTER-LAUF.json` ont été réécrits par un lauf CONTROLE de la Porte lancé en parallèle du mien : le rapport de production de MA marche P7 avait disparu quand je suis allé le lire. Le verdict de la Porte, lui, était bien dans mon log (VERTE, 21 sondes en production, aucune sautée). Leçon d'arbre partagé : un rapport nommé LETZTER-LAUF n'appartient à personne — ce qu'un tick veut prouver, il l'archive sous son propre nom (`SCHIRM-N378-VERT.json`) au moment où il le lit.

RESTE À JOUER POUR R01 : A1 (branche authentifiée), le sous-bord 401 de A7, A8 à A12 et A14-A15, le transversal du lieu, puis deux passages sans défaut neuf avant que R01 puisse prétendre à SEC.


## 28.08 nuit (tick de JUGEMENT) — n°379 fermé : on a arrêté de resserrer la lecture du jeton, et on est allé demander à l'écran

LE CORRECTIF, EN UNE PHRASE : le garde de session du moteur a changé de témoin. Il ne lit plus le jeton sur le disque, il lit l'ÉCRAN POSÉ — et le coffre colle les identifiants dès que le formulaire est là, quoi que porte le disque.

TROISIÈME FOIS QUE LA QUESTION SE POSE, PREMIÈRE FOIS QU'ON CHANGE DE TÉMOIN. Le n°364 lisait la présence du jeton. Le n°368 y a ajouté sa date et son `refresh_token`. Deux resserrements de la même lecture, et le défaut est revenu une troisième fois. Ce n'était pas la lecture qui était trop lâche : c'était la question. Le disque dit ce qu'il PORTE, l'app seule dit ce qu'elle PEUT. Quand un correctif reprend deux fois la même mécanique et que le fait revient, le troisième correctif ne doit pas être un troisième resserrement — il doit changer de source.

CE QUE LE PIÈGE A APPRIS, ET CE QU'IL N'A PAS PU APPRENDRE. Le fait vivait sur le profil V10 par accident : impossible à rejouer, donc impossible à mesurer honnêtement. Je l'ai POSÉ — un profil jetable qui reçoit sur son disque une clé d'authentification parfaitement lisible et parfaitement morte (`scripts/v10/oeil/sitzung-falle.mjs`). Le rouge-avant est alors devenu une commande : l'ancien coffre dit « VERT · session déjà vivante, rien à faire » pendant que l'app, à l'écran, écrit elle-même « Deine Sitzung ist abgelaufen. Bitte melde dich erneut an. » Mais le piège n'a reproduit qu'une moitié du constat. Avec un jeton fabriqué, l'app rejette et efface la clé en moins d'une seconde ; la moitié SCHIRM du fait — où le rapport disait VIVANTE 1,2 s après l'ouverture — venait d'un jeton que l'app n'avait PAS jeté, et cela ne s'imite pas. Un piège qui reproduit un fait à 100 % est rare ; ce qu'il faut, c'est savoir DIRE laquelle des deux moitiés il tient, et prouver l'autre autrement (ici : la non-régression, 21 sondes de production jouées sans une seule sautée).

CE QUI A ÉTÉ VÉRIFIÉ DES DEUX CÔTÉS, ET POURQUOI IL LE FALLAIT. Un garde plus sévère est aussi dangereux qu'un garde aveugle : s'il avait conclu « absente » sur le profil réel, les 17 sondes d'écran authentifié auraient été SAUTÉES avec un motif impeccable, et la campagne aurait cessé de mesurer la paie sans que rien ne rougisse. D'où la seconde moitié de la preuve, aussi lourde que la première : sur le profil réel, le coffre dit toujours VERT (3,3 s), SCHIRM dit VIVANTE (4,1 s), et la Porte joue 21 sondes de production sans en sauter une. Celui qui devait perdre a perdu, celui qui devait garder a gardé.

ET LA MÉTHODE, CETTE FOIS, NE MOURRA PAS AVEC SON TICK. Le tick précédent avait écrit ici, en toutes lettres, que sa mécanique vivait dans `scripts/v10/tmp/` — donc dans `.gitignore`, donc perdue, et qu'il faudrait la réécrire. Elle a été réécrite, en effet. Elle vit désormais dans l'arbre : le geste de connexion dans `scripts/v10/oeil/anmeldung-im-fenster.mjs` (une page, un geste, les gardes du secret reprises mot pour mot, et le module n'imprime rien), le piège dans `scripts/v10/oeil/sitzung-falle.mjs`. Un tick qui découvre une méthode et la laisse dans `tmp/` ne lègue rien : il lègue le souvenir d'une méthode.

CE QUI RESTE OUVERT, ET QUI N'EST PAS CE DÉFAUT. La rotation du `refresh_token` entre instances n'est pas supprimée : elle est contournable, à condition de mesurer dans la fenêtre où l'on s'est connecté. Aucune sonde ne garde encore cette discipline — un script qui relance un navigateur par geste rejouera le dé comme avant.

RESTE À JOUER POUR R01 : A1 (branche authentifiée), le sous-bord 401 de A7, A8 à A12 et A14-A15, le transversal du lieu, puis deux passages sans défaut neuf avant que R01 puisse prétendre à SEC.


## 28.08 nuit (tick de JUGEMENT) — K-0042 clos : la sonde n'avait pas menti, c'est le constat qui ne savait pas dire pourquoi il était rouge

LE DOSSIER, EN UNE LIGNE : « la sonde netzwerk-ohne-sitzung est ROUGE en production », et `fehl: []`. Un constat rouge qui ne nomme aucune assertion ratée. Rejouée en production, la sonde est verte, 19/19. La tentation était donc d'écrire « le fait ne tient plus » et de clore. C'eût été rendre le dossier sans l'avoir ouvert : un fait qui disparaît sans qu'on sache pourquoi il était là reviendra sans qu'on sache pourquoi il revient.

CE QUE `fehl: []` DISAIT, POUR QUI LE LIT. Une sonde ne peut rougir que par deux chemins : une assertion ratée, ou la console. `fehl` ne recopiait que le premier. Un constat rouge SANS assertion ratée désigne donc le second, sans ambiguïté. Le champ vide n'était pas une absence d'information : c'était l'information, à condition de savoir que le couloir A ne recopie qu'une moitié de ce qu'il voit.

ET LA SONDE VIVAIT EXACTEMENT SUR SON BORD. `hoechstens: 167`, pour 167 lignes mesurées. Pas 168, pas 200 : le chiffre de la mesure du jour, recopié dans le plafond. Or ce nombre suit le schéma — 62 tables interrogées, sept fonctions, quatre portes Edge —, et chaque table ajoutée en production ajoute son refus. La sonde était armée pour rougir au prochain élargissement du schéma, et rien dans son rapport n'aurait dit pourquoi.

LA LEÇON, QUI N'EST PAS CELLE QU'ON CROIT. On aurait pu relever le plafond et passer. Le vrai défaut était ailleurs : `konsoleSortieren` jetait le DÉPASSEMENT du plafond dans le même sac que le bruit jamais déclaré. Ces deux lignes se ressemblent et disent le contraire. Une ligne que personne n'a déclarée est un fait sur la PRODUCTION : un mur est tombé. Une ligne déclarée mais en trop est un fait sur l'INSTRUMENT : le plafond est trop bas. Confondues, elles faisaient rougir une sonde dont le métier est de PROUVER des refus, pour avoir prouvé un refus de trop. Un instrument qui pénalise sa propre mesure ne mesure plus rien.

LE ROUGE N'A JAMAIS ÉTÉ EN CAUSE, ET N'A PAS BOUGÉ. Le dépassement rougit toujours, le bruit inconnu rougit toujours. Ce qui change est le SAC, donc la phrase : la sonde dit désormais « le plafond des refus déclarés est franchi : N lignes visées pour un hoechstens de M », et cette phrase est une ASSERTION, donc elle entre dans `fehl`, donc le constat déposé la porte. C'est en réparant la cause qu'on a réparé le symptôme, et non l'inverse.

UN ORGANE QUI DÉPOSE UN FAIT DOIT DÉPOSER CE QUI PERMET DE LE JUGER. C'est la leçon large, et elle dépasse la console. Le couloir A avait sous les yeux `console_erreurs`, `console_absorbiert`, le verdict, les assertions — et il n'en transmettait qu'une colonne. Le tick suivant a dépensé son dossier à redécouvrir ce que l'organe voyait déjà. Un constat coûte une invocation entière au moteur : il doit arriver avec de quoi être jugé, ou il fait travailler la série pour rien. `fehl` agrège désormais les trois causes, et un motif de repli chiffré lui interdit de naître vide.

CE QUE CE TICK NE PROUVE PAS, ET QUI DOIT ÊTRE DIT. L'instant du 27.08 à 22h08 n'est pas rejouable : je n'ai pas vu la 168e ligne. Ce qui est établi, c'est le MÉCANISME — reproduit au banc, rouge avant, vert après — et le fait qu'il était ARMÉ en production, la sonde mesurant exactement son plafond. Écrire « c'était cela » sans l'avoir vu serait la même faute que celle qu'on corrige ici : affirmer plus que ce que la mesure porte.

RESTE À JOUER POUR R01 : A1 (branche authentifiée), le sous-bord 401 de A7, A8 à A12 et A14-A15, le transversal du lieu, puis deux passages sans défaut neuf avant que R01 puisse prétendre à SEC. Ce tick en a trouvé deux (n°380, n°381) : le compteur des passages propres repart de zéro.

## 28.08 nuit (tick de MESURE) — adoption, puis A8 (LES SIX LANGUES) : la moitié qu'on peut jouer sans risquer la production réelle

ADOPTION (contrat, geste 1). L'arbre portait quatre fichiers moteur modifiés, non commités par le tick de jugement qui a fermé K-0042 (n°380, n°381) : `INSTRUIT/R01.md` recompilé par le Greffier à 23:57, la garde des migrations et le calcul d'`WORTLAUT-ABDECKUNG.md` rejoués, et `v10-r01-a13-trace.jpeg` repris par une sonde. Aucun n'est une décision de fond — commit `e0e8138d`. Les fichiers de le propriétaire (`.claude/launch.json`, `package.json`, `package-lock.json`) restent intouchés, comme les nombreuses captures d'écran en vrac à la racine (débris normal d'autres tickets, jamais commités par la campagne).

LE CHOIX DU TICK. `RESTE À JOUER` citait A1 (structurellement bloqué), le sous-bord 401 de A7 (nécessite une copie de profil jetable, lourd), A8 à A12, A14-A15. A8 (« les écrans du Lohn dans les six langues ») semblait le plus tractable — une recherche a confirmé que `src/modules/lohn/logic.js` (les fabricants de CSV/DATEV) n'importe aucune fonction i18n et n'appelle jamais `tt()`, contrairement à `LohnBereich.jsx` (l'écran) et `export.js` (le PDF), qui, eux, traduisent tout.

LE FREIN TROUVÉ AVANT D'AGIR, ET POURQUOI IL COMPTE. La moitié « écran traduit contre fichier allemand » d'A8 suppose de changer la langue affichée. Lu dans `src/legacy/App.jsx` (l.327-329, 589, 704, 801) : la langue vit dans **une seule clé globale**, `app:ui` — le MÊME blob que le thème et la taille de police, persisté par `spiegelSchreiben`, le même mécanisme que `app:stammdaten`. Ce n'est pas une préférence de navigateur ou de profil : c'est un réglage UNIQUE pour TOUTE la production. La sonde `anmeldung-sprachen` (écran public, existante) est sans risque parce que l'écran de connexion lit une clé `localStorage` locale (`josan_login_lang`, `AuthGate.jsx`) — mais À L'INTÉRIEUR de l'app authentifiée, changer la langue depuis une sonde changerait ce que voient TOUS les vrais utilisateurs (GF, Verwaltung, chantier, Lohnbüro) jusqu'à restauration. C'est exactement le genre de risque que Wortlaut 174 interdit d'assumer pour une mesure — un geste réversible sur le papier reste un geste sur la production réelle pendant qu'il dure, et une erreur de restauration (crash du script, timeout de session) le laisserait en travers pour de vrai.

CE QUI A ÉTÉ JOUÉ À LA PLACE, SANS CE RISQUE : une sonde SCHIRM neuve (`lohn-export-bleibt-deutsch.schirm.mjs`, 8 assertions), qui intercepte le téléchargement RÉEL du CSV et du DATEV du Lohn-Monat (module) par CDP — même méthode que n°377 — et compare l'en-tête au caractère près à ce que `logic.js` écrit en dur. PREMIER LAUF ROUGE, PAS UN DÉFAUT DE L'APP : mon en-tête attendu était incomplet (j'avais recopié `csvMonat`/`csvDatev` sans les colonnes `VERMERK_SPALTEN` — `MonatStatus`, `MonatAbschlussBrutto`, etc. — ajoutées par un correctif plus récent que ma lecture). Corrigé en comparant un PRÉFIXE plutôt qu'une égalité stricte, rejoué deux fois de suite : VERT, VERT (8/8). Un banc n'est pas un navigateur, et un banc lu à moitié ne l'est pas non plus.

CE QUI EST PROUVÉ, ET CE QUI RESTE OUVERT. Prouvé à l'écran : les fichiers de paie sortent en allemand, mot pour mot, quelle que soit la langue affichée au moment du test (mesurée mais non modifiée). Ce que ce tick NE ferme PAS : la comparaison inverse — un écran RÉELLEMENT en français/turc/polonais/roumain/anglais, au même instant, pour prouver que le fichier ne suit pas. La piste écrite pour qui reprendra cette moitié : soit un réglage par Mitarbeiter (`me.sprache`) s'il finit par gouverner ces écrans, soit un appel direct à `setActiveLang()` SANS passer par `setUi`/`spiegelSchreiben` (un re-rendu local, non persisté, si les composants relisent `tt()` sans besoin d'un changement d'état React) — jamais le chemin qui écrit `app:ui`.

AUCUN DÉFAUT TROUVÉ. RESTE À JOUER POUR R01 : A1 (branche authentifiée), le sous-bord 401 de A7, l'autre moitié d'A8, A9 à A12, A14-A15, le transversal du lieu, puis deux passages sans défaut neuf avant SEC.

## 28.08 nuit (tick de MESURE) — A9 (L'ÉCRAN) : la matrice de l'Œil, jouée en session sur deux écrans du Lohn

ADOPTION (contrat, geste 1). L'arbre était propre : le dernier commit (6c7f8480) correspondait exactement à l'état du dépôt, aucun fichier moteur modifié en suspens. Seuls les fichiers de le propriétaire (.claude/launch.json, package.json, package-lock.json) et le débris habituel d'autres tickets (captures en vrac à la racine) restaient non commités, comme prévu.

LE CHOIX DU TICK. RESTE À JOUER citait A1 (structurellement bloqué), le sous-bord 401 de A7 (lourd, copie de profil jetable), l'autre moitié d'A8 (bloquée, même risque app:ui qu'ici), A9 à A12, A14-A15. A9 (« matrice de l'Œil sur les écrans du Lohn ») a été choisie : le cadre existait déjà (scripts/v10/oeil/oeil.mjs, les lois L1-L6, la matrice de largeurs) mais ne mesure qu'un seul écran PUBLIC (Anmeldung) sur un build LOCAL — l'app n'a pas de route par écran, donc pas de session possible dans cet outil. Il fallait rejouer la MÊME méthode (les lois, mesurées dans la page) sur des écrans AUTHENTIFIÉS, EN PRODUCTION, via le cadre SCHIRM.

LE PIÈGE DE L'INSTRUMENT, TROUVÉ ET CONTOURNÉ AVANT DE CONCLURE. Premier lauf : zéro tableau, zéro cellule montant lus aux TROIS largeurs, sur les DEUX écrans — un résultat qui aurait pu passer pour « la page est cassée en mobile ». Diagnostic pas à pas (lecture du DOM brut, texte de l'écran) : à la première largeur (handy, avec isMobile:true et hasTouch:true, comme l'Œil le fait sans conséquence sur son build local), l'app affichait « JOSAN COCKPIT WIRD GELADEN » — un RECHARGEMENT COMPLET déclenché par le changement du drapeau d'émulation tactile de Chrome, qui efface toute la navigation faite (rôle, section, Mitarbeiter, mois) pour le reste du lauf. Aucun utilisateur réel ne bascule son téléphone en mode tactile EN COURS DE SESSION : c'est un artefact de l'INSTRUMENT, pas un bord de l'app — un banc n'est pas un navigateur, et un instrument qui casse ce qu'il mesure ne mesure plus rien. Corrigé en retirant isMobile/hasTouch de setViewport (largeur/hauteur seules suffisent : l'app est responsive par CSS media query, pas par détection tactile) — L2 (la loi du pouce) reste mesurée à la largeur handy, simplement sans émulation du toucher lui-même.

CE QUI EST PROUVÉ, STABLE SUR DEUX REJEUX EN PRODUCTION (34/36 assertions, les 2 mêmes rouges à chaque fois) : sur LOHN-MONAT — AUTOMATISCH (module, tableau récapitulatif de tous les Mitarbeiter) et sur STUNDENZETTEL/Nachweis (témoin P-R01-VOLLZEIT, 2026-08), aux trois largeurs de l'Œil : L1 (pas de défilement horizontal du corps de page), L3 (les tableaux — table.tbl dans .table-scroll, overflow:auto — défilent dans leur propre cadre, jamais le corps de page) et « aucun montant tronqué » (aucune cellule portant « € » ne déborde de sa propre boîte en largeur) TIENNENT partout. Le thème (dunkel) N'A PAS été basculé — même risque app:ui global que la moitié non fermée d'A8 (lohn-export-bleibt-deutsch.schirm.mjs), documenté dans l'en-tête de la sonde plutôt que pris.

DÉFAUT NEUF n382 (K-0049), OUVERT : à la largeur handy SEULE, sur les DEUX écrans, les boutons d'en-tête de groupe du menu latéral (.side-grp-h — les intitulés cliquables GESCHÄFTSFÜHRUNG/KOORDINATION/STEUERUNG/STATISTIK pour le rôle Administrator) et le bouton de fermeture du tiroir mobile (✕) mesurent 35px et 38px dans leur plus petite dimension — sous le seuil de 44px (L2, loi du pouce). Lu dans styles.js : .side-grp-h (l.1322) ne porte aucun min-height ; à comparer à .side-foot .side-out (l.1434), dans le MÊME fichier, qui applique déjà min-height:44px — le système de style connaît la règle, ne l'applique pas partout. Affichage/ergonomie seule, aucun euro ni droit touché ; le menu latéral est commun à toute l'app (pas spécifique au Lohn), donc potentiellement plus large que ce dossier — mesuré ici via Administrator (le rôle le plus chargé en groupes), non re-vérifié sur un rôle plus étroit. C'est le PREMIER défaut L2 trouvé sur un écran authentifié : l'Œil local ne mesure que l'Anmeldung, qui n'a pas de menu latéral — cette famille de bouton n'avait jamais été mesurée avant cette sonde. Piste au registre (K-0049) pour le tick de jugement : min-height:44px sur .side-grp-h et le bouton de fermeture, même mécanique que .side-foot .side-out.

RESTE À JOUER POUR R01 : A1 (branche authentifiée, structurellement bloquée), le sous-bord 401 de A7, l'autre moitié d'A8 (bascule de langue), A10 à A12, A14-A15, le transversal du lieu, puis deux passages sans défaut neuf avant SEC.

## 28.08 nuit (tick de JUGEMENT) - n°382 clos : le constat nommait cinq boutons, la mesure en portait quarante-quatre

LE DOSSIER, EN UNE LIGNE : « sur handy, les en-têtes de groupe du menu latéral et le ✕ du tiroir font 35 et 38 px, sous les 44 px de la loi du pouce », avec une piste toute tracée : poser min-height:44px sur .side-grp-h. Rejoué en production avant de toucher quoi que ce soit : ROUGE, comme annoncé. Puis on a lu la MESURE, et non la phrase du constat.

LE PLAFOND D'AFFICHAGE QUI SE LIT COMME UNE LISTE COMPLÈTE (n°383, corrigé ici). La phrase de l'assertion L2 se terminait par JSON.stringify(fautifs.slice(0, 5)). Cinq objets, sans un mot pour dire qu'il y en avait d'autres. Le tick de mesure a recopié ces cinq-là dans son constat, honnêtement, et le constat est devenu la vérité du dossier. La mesure, elle, portait la liste entière : QUARANTE-QUATRE cibles sous 44 px sur le seul écran LOHN-MONAT. Un plafond muet ne se signale jamais comme un plafond : il se lit comme une fin de liste. La phrase dit désormais le NOMBRE avant l'échantillon, et nomme l'échantillon pour ce qu'il est. La leçon dépasse cette sonde : tout organe qui tronque doit dire qu'il tronque, sinon il ment par la forme sans mentir par le contenu.

CE QUE LA LISTE ENTIÈRE MONTRAIT, ET QUI CHANGE LE CORRECTIF. Ce n'étaient pas quarante-quatre défauts, mais UNE famille : le chrome du téléphone n'avait jamais été mesuré. Le menu (fermer 38, thème et taille et mot de passe 38, langue 38, Profil wechseln et Abmelden 42), la barre du haut (le menu 42, la cloche 40, la loupe 40), les onglets de module (40), les flèches de mois (40), et les liens d'action dans les tableaux (« Wie kommt der Betrag zustande? » 32, « 10 offen » 32). L'Œil local ne mesure que l'Anmeldung, qui n'a ni menu ni barre : cette famille entière vivait hors de portée de l'instrument. Corriger les cinq boutons nommés aurait laissé les trente-neuf autres, et le dossier aurait été « clos ».

LE REMÈDE ÉVIDENT ÉTAIT LE MAUVAIS, SUR SEIZE BOUTONS. La piste du constat, grossir .side-grp-h à 44 px, a été REFUSÉE, et son motif tient en une mesure : ils sont SEIZE. Cent cinquante pixels de vide ajoutés dans un tiroir qui défile déjà, uniquement pour REPOUSSER LA VRAIE NAVIGATION SOUS LE POUCE : on aurait satisfait la lettre de la loi contre son objet. Et ils ne sont pas des cibles. Lu dans styles.js (l.1347 pour le bureau, l.1408 pour le téléphone) : pour tout groupe qui n'est pas .mvs-grp, les items sont TOUJOURS dépliés ; le gopen que leur clic pose ne change rien à l'écran ; le curseur dit déjà default. Ce sont des ÉTIQUETTES écrites en balise bouton par héritage, et taper dessus ne fait rien aujourd'hui. On l'a rendu vrai plutôt que gros : pointer-events:none. Le doigt passe au travers, le texte reste lu par les lecteurs d'écran, et la loi du pouce cesse de compter comme cible ce qui n'en est pas une. La sonde a appris la même distinction : un élément que le doigt traverse sort des fautifs et entre dans hors_cible, COMPTÉ ET NOMMÉ, pour que le jour où quelqu'un rendra inerte un bouton qui devait agir, la mesure le dise encore. Quinze hors_cible au rapport final : le chiffre est là, il n'a pas disparu.

DEUX FOIS LA MÊME LEÇON DE CASCADE, DANS LE MÊME FICHIER. Le constat citait .side-foot .side-out (l.1434, min-height:44px) comme preuve que « le système de style connaît la règle ». Il la connaît, en effet, et il la perd : un bloc @media(max-width:1020px) écrit PLUS BAS ramène ce même bouton à 42 px. Mesuré : 42. Puis, après un premier correctif, une seule cible restait rouge, la cloche à 40 px, parce que .mainbar-tools .nbell (deux classes) bat .nbell (une). Dans ce fichier, une règle de fond se pose avec le parent qui l'a emportée, jamais avec le nom seul. Le correctif vit dans le bloc « loi du pouce » qui existait déjà en fin de fichier, là où huit cibles avaient déjà été relevées une par une : c'est le même endroit, la même intention, et il est le dernier à parler.

UNE FRONTIÈRE SE TRAVERSE (Wortlaut 176). Ce correctif ne touche pas le Lohn : il touche le chrome de TOUTE l'app. Prouvé sur deux écrans du Lohn, il ne serait pas prouvé. D'où une sonde neuve et permanente, chrome-handy-daumen.schirm.mjs, qui rejoue 375 px sur QUATRE modules étrangers : Wochenplan, Material, Fahrzeugliste, Unterkunft. Elle JUGE deux choses : L1 (aucun débordement horizontal, le risque propre d'un correctif qui fait grandir quatre boutons carrés) et chaque famille relevée par le correctif, partout. VERTE en production, 14 sur 14. PREMIER LAUF ROUGE, ET CE N'ÉTAIT PAS L'APP : mon test de rendu exigeait une section.sec, le gabarit des écrans du Lohn, pas une loi de l'app. Le Wochenplan se rend dans sa propre barre d'outils, sans une seule section.sec, et l'instrument le déclarait absent. Un instrument qui ne connaît qu'un gabarit appelle « cassé » tout ce qui est bâti autrement.

CE QUE CETTE SONDE MESURE SANS LE JUGER, ET POURQUOI CE N'EST PAS UNE COMPLAISANCE. Elle balaye aussi TOUTE cible sous 44 px de ces quatre écrans, et consigne le chiffre sans en faire une assertion : TRENTE cibles, dont .wm-del à 15 px (neuf fois, Wochenplan), .sendbtn à 18 px (cinq fois, Material), .btn-addp à 34 px, .fp-einst-btn à 37 px. Ces écrans n'ont JAMAIS été balayés par la loi du pouce : ce qui s'y trouve est du fait NEUF (n°385), pas une régression de ce tick. Rougir ici ferait porter à la Porte, donc à tout déploiement à venir, un constat que personne n'a encore instruit. Le moteur numérote un fait avant de le policer ; les chiffres sont au rapport, entiers, nommés, comptés, et le tick qui les jugera les y trouvera.

LA PORTE ROUGE QUI NE DISAIT RIEN DU CODE QU'ELLE JUGE (n°384, constaté, non corrigé). Deux Porte de suite : P7 ROUGE sur lohn-panne, « 59 lignes visées pour un hoechstens de 20 », toutes identiques, toutes net::ERR_INTERNET_DISCONNECTED, et cette sonde coupe elle-même le réseau : ces lignes SONT sa preuve. La même sonde, sur la MÊME production, rejouée seule quinze minutes plus tard : VERTE, 14 sur 14, cinq refus absorbés. La différence n'est pas dans le code, c'est le CACHE. P7 s'exécute juste après P6b, donc à la toute première visite d'un build dont les empreintes de chunks viennent de changer ; la fenêtre hors ligne attrape alors les morceaux qu'aucun cache ne tient encore. La quatrième Porte, sur un build aux empreintes inchangées, est repassée VERTE huit marches sans qu'une ligne de code bouge. Puis une cinquième, sur le MÊME build, est retombée ROUGE avec 25 lignes. Quatre mesures, un seul code : 59, 59, 25, et 5 quand la sonde est rejouée seule à cache chaud. La première rédaction de ce constat disait « au premier passage après un déploiement qui change les empreintes » : la cinquième Porte l'a démentie, et le registre porte la version que les quatre mesures soutiennent, pas celle qui était la plus élégante. Ce n'est pas un défaut de l'app, c'est un défaut du BANC : un plafond de 20 posé d'après UNE mesure, sur un nombre qui ne dépend pas du code mais de ce que le cache du navigateur tient à l'instant où la coupure tombe, et que la Porte perturbe elle-même en déployant juste avant. Il n'est pas corrigé ici, et surtout pas en relevant le plafond : un plafond relevé à l'aveugle avalerait un jour une vraie panne. La piste est écrite au registre : que la sonde chauffe le cache en ligne avant de couper, ou que le plafond distingue le hors-ligne d'assets du hors-ligne de données.

CE QUI EST PROUVÉ, À L'ÉCRAN, EN PRODUCTION. Rouge-avant rejoué deux fois (44 fautifs, puis 44 de nouveau) ; correctif ; vert-après dans la Porte elle-même (P7, lohn-ecran-oeil 36 sur 36, ZÉRO fautif sur les deux écrans, 15 hors cible comptés) ; traversée verte sur quatre modules étrangers (14 sur 14) ; PORTE VERTE huit marches, 23 sondes de production, aucune sautée. Archives : SCHIRM-N382-ROUGE.json, SCHIRM-N382-VERT.json, SCHIRM-N382-CHROME-VERT.json, PORTE-N382-VERTE.json.

ET UNE PRUDENCE APPRISE DEUX FOIS DANS LA NUIT, QUI N'EST PAS UN DEFAUT DU MOTEUR. SCHIRM-LETZTER-LAUF.json est un fichier UNIQUE, ecrase par chaque lauf, y compris par des laufs que ce tick n'a pas lances : deux fois (00:48 et 01:30 UTC) un SCHIRM --produktion SANS profil est venu par-dessus, et la deuxieme fois il a emporte le detail de la P7 finale avant que je l'archive. Aucune mesure n'a ete perdue pour ce dossier parce que les trois preuves qui comptent avaient deja ete copiees sous leur nom ; c'est la regle a garder : un rapport qui vit dans un fichier unique se copie AU MOMENT ou on le lit, pas quand on ecrit sa conclusion.

RESTE À JOUER POUR R01 : A1 (branche authentifiée, structurellement bloquée), le sous-bord 401 de A7, l'autre moitié d'A8 (bascule de langue), A10 à A12, A14-A15, le transversal du lieu. Ce tick a trouvé trois défauts neufs (n°383 corrigé, n°384 et n°385 ouverts) : le compteur des deux passages sans défaut neuf repart de zéro.

## 28.08 nuit (tick de JUGEMENT) - n°384 clos : le constat accusait le cache, la mesure a dit la durée

LE DOSSIER, EN UNE LIGNE : « la marche P7 rougit sur lohn-panne pour une cause étrangère au code qu'elle juge — 59, 59, 25 lignes de refus hors ligne pour un plafond de 20, et 5 quand la sonde est rejouée seule à cache chaud ». Le constat nommait le CACHE, et il proposait deux pistes bâties sur lui : chauffer le cache avant de couper, ou trier le hors-ligne d'assets du hors-ligne de données. Les deux tombent, parce que la prémisse tombe.

LE CACHE EST INNOCENT, ET C'EST UNE MESURE, PAS UN AVIS. Profil V10 vidé de son Service Worker (désinscrit), de son Cache Storage (130 entrées supprimées) et de son cache HTTP, la sonde rejouée en production rend SEPT refus. Tous de DONNÉE. Pas un seul morceau de l'app. Le même chiffre, à deux unités près, que sur un profil chaud. La fraîcheur du build ne déplace pas ce compte, et la piste « trier les assets des données » répondait à une question que personne ne posait : il n'y a jamais eu une seule ligne d'asset.

CE QU'IL A FALLU POUR LE SAVOIR : UNE URL. « Failed to load resource: net::ERR_INTERNET_DISCONNECTED » est le MÊME texte pour un bout de la coquille et pour un appel à la table de l'argent. Chrome range l'URL dans la LOCALISATION du message, jamais dans son texte, et le cadre SCHIRM ne recopiait que le texte. Trois campagnes ont donc discuté de la nature de ces lignes sans qu'aucune ne puisse la lire. Elle est recopiée maintenant, une fois pour toutes les sondes, et le tri comme le rapport peuvent enfin nommer ce qui est tombé. Un instrument qui compte des lignes sans pouvoir dire de quoi elles parlent ne mesure pas : il totalise.

LA VRAIE GRANDEUR EST CE QUE LA SONDE FAIT SOUS SA PROPRE COUPURE. La loi, mesurée en production sur le même écran et le même code, en ne coupant que le réseau : cinq secondes de coupure donnent ZÉRO refus, vingt secondes en donnent NEUF, soixante en donnent SOIXANTE ET ONZE. Elle n'est même pas linéaire, et l'horodatage des rafales dit pourquoi : sous la coupure les lectures réessaient à une, deux puis quatre secondes, le filet de sécurité de src/legacy/App.jsx (un setInterval de quinze secondes qui relit TOUT l'état partagé) relance la totalité des clés, et les paquets s'empilent — 1, puis 2, 5, 6, 11, 12, 15 requêtes par rafale à mesure que la coupure dure. Et la durée n'est pas seule en cause : l'ÉCRITURE hors ligne, qui met en file et réessaie, fait sa propre tempête — vingt-trois refus dans une fenêtre de deux secondes deux. Dans les deux cas le compte suit LE GESTE DE LA SONDE, jamais le code qu'elle juge.

ET LA PORTE TRUQUAIT LA PIÈCE QU'ELLE JETAIT. Les fenêtres hors ligne de lohn-panne valent deux secondes de minuteries PLUS le temps réel de ses allers-retours avec la page. P7 s'exécute juste après P6b, cad juste après un wrangler deploy : la machine est chargée, les allers-retours s'allongent, les fenêtres avec eux, et le compte monte. La Porte ne mesurait pas un effet du déploiement sur l'app ; elle mesurait l'effet de son propre déploiement sur sa propre sonde.

LE PLAFOND N'ÉTAIT PAS TROP BAS : IL N'ÉTAIT PAS UN SEUIL. Il valait 20, posé d'après UNE mesure — un souvenir, pas une loi. Le relever à l'aveugle aurait avalé un jour une vraie panne, et le tick précédent a eu raison de refuser. Mais l'autre issue n'est pas de le laisser mentir : c'est de lui retirer le rôle de garde-fou, en le disant. Il passe à 120, cad ce que le mécanisme mesuré permet sur une fenêtre étirée, et son motif écrit désormais noir sur blanc que son NOMBRE ne juge rien. La garde, elle, devient une assertion qui dit quelque chose de VRAI sur l'app : AUCUNE requête ne tombe pour absence de réseau HORS des fenêtres que la sonde a elle-même ouvertes. La coupure appartient à la sonde ; ce qui tombe pendant ses fenêtres est son ouvrage, ce qui tombe en ligne est la production qui parle. Un mur qui s'écroule pour de bon se voit là. Les abandons de requête d'un rechargement (ERR_ABORTED) restent comptés au rapport et ne sont jamais jugés : une garde qui rougirait sur un abandon de navigation serait le défaut qu'on vient de retirer, sous un autre nom.

LE ROUGE-AVANT EST TOMBÉ DEUX FOIS TOUT SEUL, CETTE NUIT, SUR UN CODE QUE PERSONNE N'AVAIT TOUCHÉ. La sonde corrigée, rejouée en production : 25 refus pour 4 secondes de coupure. Puis la P7 de la Porte finale : 29 refus pour 4 secondes. Deux comptes qui, sous l'ancien plafond de 20, auraient été deux ROUGES de plus — et deux Porte de plus à dépenser pour démêler le bruit du fait. Il n'y a pas eu besoin de fabriquer un rouge : il suffisait de rejouer.

POUR QU'UN ROUGE RESTE LISIBLE LE JOUR OÙ IL REVIENT. Le rapport porte maintenant, sous a7_refus_provoques, chaque requête refusée avec son url, son type, sa fenêtre et sa nature (donnée ou app), et surtout la DURÉE de chaque fenêtre à côté de son compte. Les deux nombres ensemble se lisent ; l'un sans l'autre ne dit rien. « 29 refus » ne veut rien dire ; « 29 refus en 4 secondes de coupure, dont 27 dans la fenêtre d'écriture » se lit d'un coup d'œil.

CE QUI EST PROUVÉ, À L'ÉCRAN, EN PRODUCTION. Réfutation du cache (profil vidé, 7 refus, tous de donnée) ; baseline chaude (P7 complet, 24 sondes, 5 refus) ; loi de la durée (0 à 5 s, 9 à 20 s, 71 à 60 s, rafales horodatées) ; rouge-avant spontané (25 puis 29 sur 4 s) ; PORTE VERTE huit marches, P7 avec 24 sondes de production jouées, AUCUNE sautée, zéro erreur console non déclarée, lohn-panne 15 sur 15 dont la garde neuve. Archives : SCHIRM-N384-KALT.json, SCHIRM-N384-AVANT.json, SCHIRM-N384-VERT.json, SCHIRM-N384-P7-VERT.json, PORTE-N384-VERTE.json, et les trois n384-rafale-*.json pour la loi de la durée (tout dans docs/AUTOPILOT/V10/).

AUCUNE LIGNE DE L'APP N'A ÉTÉ TOUCHÉE. Le correctif vit entièrement dans scripts/v10/ : la sonde lohn-panne et le cadre SCHIRM. Le déploiement de P6b a donc porté un build identique en contenu applicatif — c'est dit ici pour que personne ne cherche demain quel changement d'écran a suivi cette Porte.

UN ORPHELIN ADOPTÉ, PAS JUGÉ. L'arbre portait, non commité, K-0055 : une entrée écrite AUTOMATIQUEMENT par un couloir A à 00h36 UTC, qui déclare lohn-ecran-oeil ROUGE en production. Ce fait est celui du n°382, corrigé depuis et prouvé vert deux fois (36 sur 36 à 03h15, et de nouveau 36 sur 36 dans la P7 de cette nuit). Ce tick l'a ADOPTÉ et commité tel quel, sans le clore : ce n'était pas son dossier, et un registre ne se corrige pas de biais. Il attend une clôture d'une ligne, et le prochain dossier la trouvera écrite ici.

LA LEÇON, ET ELLE DÉPASSE CETTE SONDE. Un plafond posé d'après UNE mesure n'est pas un seuil, c'est un souvenir. Et quand un instrument rougit, la première question n'est pas « de combien relever le seuil » ni même « quelle est la cause » : c'est « ce nombre est-il seulement un fait sur ce que je juge ». Ici la réponse était non, et deux campagnes avaient déjà discuté de sa cause sans se la poser.

RESTE À JOUER POUR R01 : A1 (branche authentifiée, structurellement bloquée), le sous-bord 401 de A7, l'autre moitié d'A8 (bascule de langue), A10 à A12, A14-A15, le transversal du lieu. Ce tick n'a trouvé AUCUN défaut neuf : il a clos celui de son dossier et n'en a ouvert aucun. Le compteur des deux passages sans défaut neuf compte UN.

## 28.08 nuit (tick de JUGEMENT) - n°385 clos : le dossier comptait trente boutons trop petits, dix d'entre eux étaient invisibles

LE DOSSIER, EN UNE LIGNE : « hors du Lohn, la loi du pouce n'a jamais été balayée, et le premier balayage trouve TRENTE cibles sous 44 px sur quatre écrans — Wochenplan 15, Material 14, Fahrzeugliste 1, Unterkunft 0 ». Rejoué en production avant de toucher une ligne : ROUGE, et exactement ces quatre nombres. Pour une fois le constat ne s'était trompé sur rien de ce qu'il affirmait. Ce qu'il a manqué, il l'a manqué en ne regardant qu'une colonne de sa propre mesure.

DIX CROIX DE SUPPRESSION QUE PERSONNE NE POUVAIT VOIR. Le pire des trente n'était pas petit, il était ABSENT. Le ✕ qui vide un jour du Wochenplan (.wm-del) mesure 15x17, et il porte opacity:0 jusqu'au :hover — or un doigt ne survole rien. Sur téléphone, ces dix boutons étaient donc invisibles ET cliquables : une cible qu'on ne peut ni viser ni éviter, et qui supprime. La mesure ne pouvait pas le dire toute seule : le balayage filtre sur la visibilité au sens de visibility et display, jamais sur l'opacité, parce qu'un élément à opacity:0 occupe toujours sa place et reçoit toujours les clics. Il a fallu lire la règle CSS à côté du chiffre. Ils sont désormais visibles et font 44x44, et le geste reste protégé par sa question : setLoeschFrage ouvre une demande de confirmation, un doigt qui glisse ne supprime pas. Grossir un bouton dangereux n'est acceptable que si l'on a vérifié ce qu'il déclenche vraiment ; ici on l'a vérifié dans le code AVANT de le rendre atteignable.

UNE RÈGLE À MOITIÉ APPLIQUÉE SE LIT COMME UNE RÈGLE APPLIQUÉE. La sonde a gagné trois écrans qui n'étaient pas dans le dossier (Mitteilungen, Anträge, Stammdaten), et pour une raison précise : les familles que ce correctif touche n'appartiennent pas aux écrans où on les a mesurées. .btn-addp ouvre aussi une ligne dans l'Inventar, les Zuschlag-Regeln et les Stammdaten ; .sendbtn est le bouton d'envoi de TOUS les fils ; .fp-einst-btn est le Speichern de la Fuhrpark entière, des Anträge et des rôles. La traversée a payé tout de suite, et pas sur ce qu'on cherchait : sur les Stammdaten, trois boutons « Reset » mesurent 41x44. Le correctif du n°382 avait donné à .linkbtn un min-height de 44 px ; la loi, elle, parle de la plus PETITE des deux dimensions. Hauts comme il faut, trop étroits de trois pixels. Aucune relecture du correctif ne l'aurait trouvé : c'est l'écran d'un module étranger qui l'a dit, deux campagnes après.

UN BALAYAGE QUI NE NOMME PAS NE SE CORRIGE PAS. Le dossier citait « un input à 21 px, classe vide, balise input ». Rien dans cette ligne ne permet de retrouver l'élément dans le code : ni classe, ni texte, ni parent. La sonde recopie maintenant le type, l'id et la lignée des trois parents de chaque cible ; la même mesure rejouée a rendu « input [div.fsearch-bar < div.fsearch no-print < div] 190x21 », et le coupable s'est nommé de lui-même — le champ de recherche du Wochenplan, le plus petit champ de saisie de toute l'app, et le premier qu'on ouvre. Un instrument qui compte sans pouvoir désigner oblige le tick suivant à refaire l'enquête à la main.

LA CASCADE, POUR LA TROISIÈME FOIS DANS CE FICHIER. Le select du plan (.k2-in, 187x35) ne se corrige pas d'une ligne : un bloc @media(max-width:430px) écrit plus haut donne 40 px à « .k2-dayh .k2-in », et deux classes battent une. C'est mot pour mot la leçon de la cloche du n°382 (.mainbar-tools .nbell contre .nbell) et celle du .side-out ramené à 42. Dans styles.js, une règle de fond se pose avec le parent qui l'a emportée, jamais avec le nom seul, et on le vérifie en mesurant, pas en relisant.

LE CINQUIÈME ÉCRAN, ET POURQUOI IL N'EST PAS CORRIGÉ (n°386, ouvert). Le constat prévoyait que le chiffre réel serait « nécessairement plus grand » que trente. Il l'est de deux ordres de grandeur : les Stammdaten, rendues telles quelles à 375 px, portent 1751 cibles sous 44 px. Vingt-quatre cellules de texte à 211x33, dix croix de suppression de ligne à 25x21, des champs de date, d'adresse et de nombre, et deux boutons radio à 13x13 — les plus petites cibles jamais mesurées dans cette app. Et ce n'est pas la même espèce de fait : ce n'est pas une famille de boutons oubliée, c'est un tableau de saisie de soixante-neuf lignes affiché sur un téléphone. Grossir ses cellules ne le rendrait pas utilisable au pouce, seulement plus long à faire défiler. La question qu'il pose n'est pas « quelle hauteur » mais « que montre-t-on d'un tel tableau sur un téléphone », et elle touche à la forme d'un écran métier, pas à une règle de style : un worker ne la tranche pas. Le fait est numéroté, chiffré, capturé, et l'écran reste en MESURE SEULE dans la sonde. La Porte ne rougira pas pour lui.

L'ASSERTION QUI BASCULE ÉCRAN PAR ÉCRAN. Le tick qui a posé cette sonde avait délibérément refusé de juger son propre balayage : rougir sur un fait que personne n'a instruit fait porter à tout déploiement à venir le poids d'un constat inconnu. La bascule promise est faite, mais seulement là où le fait a été instruit et clos : les quatre écrans du dossier passent en verdict (verdikt: true), les trois écrans neufs entrent en mesure. Un instrument qui grandit à la vitesse de ce qui a été jugé ne ment jamais dans les deux sens : il ne blanchit pas ce qui est mesuré, et il ne condamne pas ce qui n'est pas lu.

UN ORPHELIN CLOS, D'UNE LIGNE, AVEC SA PROPRE MESURE. K-0055 (« la sonde lohn-ecran-oeil est ROUGE en production ») avait été écrite automatiquement par un couloir A à 00h36 UTC, puis adoptée sans être close par le tick précédent, qui a laissé sa note ici. C'était le fait du n°382. Elle est close (K-0059) sur la mesure de CE tick, pas sur celle d'un autre : lohn-ecran-oeil rend 36 assertions sur 36 en production dans la P7 de cette nuit.

CE QUI EST PROUVÉ, À L'ÉCRAN, EN PRODUCTION. Rouge-avant (23/27, les quatre comptes L2 exacts et la famille .linkbtn fautive) ; correctif dans le seul bloc « loi du pouce » de src/styles.js, chaque ligne portant sa mesure d'avant en largeur x hauteur ; vert-après dans la Porte elle-même (P7, chrome-handy-daumen 27/27, zéro cible sous 44 px sur les quatre écrans jugés, familles à zéro sur les SEPT, L1 vrai partout, 15 hors cible comptés) ; PORTE VERTE huit marches, 24 sondes de production, aucune sautée. Et la carte du Wochenplan relue à l'écran plutôt qu'en chiffres, parce qu'un bouton de 44 px dans une carte de 168 px pouvait très bien passer la mesure en cassant la mise en page : la croix fait 44x44, elle est visible, elle tient dans la carte, le titre garde 88 px et la ligne ne déborde pas. Archives : SCHIRM-N385-ROUGE.json, SCHIRM-N385-VERT.json, PORTE-N385-VERTE.json, captures l209-avant-*.jpeg, l209-vert-*.jpeg.

RESTE À JOUER POUR R01 : A1 (branche authentifiée, structurellement bloquée), le sous-bord 401 de A7, l'autre moitié d'A8 (bascule de langue), A10 à A12, A14-A15, le transversal du lieu. Ce tick a trouvé UN défaut neuf (n°386) : le compteur des deux passages sans défaut neuf, qui comptait UN, retombe à ZÉRO.


## 28.08 matin (tick de MESURE) — A15 (SES CLAUSES DU WORTLAUT) : les Vorschüsse, un seul chiffre sur deux écrans

TICK DE MESURE, R01 (Lohn-Monat et DATEV). Arbre adopté propre (les deux
seuls fichiers suivis modifiés, INSTRUIT/R01.md et SCHIRM-LETZTER-LAUF.json,
ne portaient qu'un horodatage de recompilation/rejeu — rien à finir ni à
annuler). Session V10 vivante retrouvée par le coffre
(scripts/v10/oeil/sitzung-coffre.mjs, écran « profilwahl », VERT).

CHOIX DU TICK. Le RESTE À JOUER de R01 citait A1 (structurellement bloqué),
le sous-bord 401 de A7 (lourd), l'autre moitié d'A8 (même risque app:ui),
A10 à A12, A14-A15. Aucune sonde SCHIRM du dossier ne couvrait encore les
entrées 96 et 114 du Wortlaut (les Vorschüsse) — visibles dans la liste des
clauses du dossier R01 mais jamais jouées à l'écran. Choisi parce que
jouable EN LECTURE SEULE (aucun P-R01-* à modifier, aucun app:ui à écrire) :
la section VORSCHÜSSE de l'écran Anträge (n°96) et l'Übersicht du Lohn
(n°114, LohnabzuegeTab.jsx) existent déjà en production sur des données
réelles.

SONDE NEUVE, COMMITTÉE : scripts/v10/schirm/proben/lohn-vorschuss-uebersicht.schirm.mjs
(braucht: sitzung). Prouve : la section VORSCHÜSSE se rend sur l'écran
Anträge avec un compte « (N offen) » lisible ; l'Übersicht du Lohn se rend
avec ses 8 colonnes EXACTES (Mitarbeiter/Betrag/Beantragt am/Genehmigt
am/Abzug fällig/Grund/Entschieden von/Status) ; et surtout UN SEUL CHIFFRE
SUIVI DE BOUT EN BOUT (doctrine A2, comme TEST 43/46) : le compte « offen »
de l'écran Anträge doit égaler le nombre de lignes NON closes (ni
« abgezogen » ni « abgelehnt ») de l'Übersicht du Lohn — même source
(sonstige_antraege), deux écrans.

DEUX PIÈGES DE NAVIGATION, TROUVÉS EN ÉCRIVANT LA SONDE (aucun défaut de
l'app) : (1) l'écran « Profil wählen » précède TOUJOURS l'accès (comme
TEST 46 l'avait déjà noté) — il fallait cliquer le tile « Administrator »
(DROLE_LABEL["master"], src/lib/roles.js) avant tout, sans quoi aucune
section de l'app ne se rend ; (2) le libellé de menu « Anträge » porte un
badge de compte DANS LE MÊME ÉLÉMENT (innerText = « Anträge » suivi du
chiffre sur sa propre ligne) — un clic par correspondance EXACTE le
manque toujours, il faut cliquer par correspondance PARTIELLE comme pour
tout libellé qui porte un chiffre.

LA VRAIE LEÇON, PAYÉE AU PREMIER LAUF (6/7, rougi à FAUX) : les <th> de
l'Übersicht et les chips de statut ("Abgezogen", "Abgelehnt") portent un
text-transform:uppercase en CSS. innerText rend le texte VISUEL — donc en
CAPITALES — jamais le texte tel qu'écrit dans le JSX. Une comparaison
sensible à la casse contre "ABGEZOGEN"/"ABGELEHNT" ne matchait JAMAIS, et
faisait lire les 4 lignes réelles de production (2 T14-MA-B abgelehnt, 2
FINALTEST-MA-01 abgezogen — toutes CLOSES) comme si elles étaient toutes
OUVERTES, pendant que l'écran Anträge, lui, comptait honnêtement 0. Le
chiffre suivi de bout en bout avait raison ; c'est l'instrument qui
mentait sur ce qu'il lisait. Corrigé par une comparaison insensible à la
casse — sur les colonnes ET sur le statut, les DEUX points où le CSS
transforme le texte rendu. Rejoué deux fois de suite en PRODUCTION après
correction : VERT, VERT (7/7 les deux fois).

CE QUI RESTE ÉCRIT EN CLAIR, PAS CACHÉ : aucun Vorschuss au statut
"genehmigt" n'existe en ce moment en production — la sonde n'a donc PAS pu
prouver le rendu du chip "abzuziehen"/"überfällig" ni l'agrégat
"abzuziehen: €X" (elle prouve seulement leur absence cohérente). Et le
CYCLE D'ÉCRITURE complet d'un Vorschuss (MA dépose → GF/TL genehmigt →
Lohn coupe au 15) exige une identité MA connectée par PIN
(MaSonstigeAntraege.jsx lit « me », jamais le compte Administrator/master
de la V10) — aucun P-R01-* de ce dossier n'en porte un aujourd'hui. Piste
écrite pour le tick qui voudra fermer ce cycle : poser un PIN MA sur un
P-R01-* par les écrans de la Verwaltung, puis se reconnecter sous cette
identité pour le dépôt, avant de revenir sous Administrator/master pour la
décision.

RESTE À JOUER POUR R01 : A1 (branche authentifiée, structurellement
bloquée), le sous-bord 401 de A7, l'autre moitié d'A8 (bascule de langue),
A10 à A12, A14, le reste d'A15 (35, 63, 65, 66 notamment — jamais rejoués
par une sonde dédiée), le transversal du lieu. Ce tick n'a trouvé AUCUN
défaut neuf.

## 28.08.2026 · journée (tick de MESURE) — adoption d'un worker mort, puis A14 (LE POIDS) jouée et verte

ADOPTION D'ABORD (contrat, geste 1). L'arbre était sale d'un seul fichier
moteur, non commité, non tracké : `scripts/v10/schirm/proben/lohn-poids-
population.schirm.mjs`, 13 assertions, une sonde entièrement écrite (avec
ses commentaires d'origine, sa doctrine de lecture seule, ses limites
déclarées) mais jamais lancée, jamais jugée, jamais citée au registre. Un
worker précédent s'était arrêté net après l'écriture, sans laisser de
trace de blocage. Lue en entier avant tout geste — rien n'a été réécrit —
puis adoptée : c'est le travail de CE tick de la faire courir et de la
juger, exactement comme si elle venait d'être écrite ici.

LE CHOIX ÉTAIT DÉJÀ FAIT PAR LE WORKER MORT. Le `RESTE À JOUER` de R01
citait A14 (LE POIDS) parmi les rubriques encore vierges ; la sonde
trouvée correspond exactement à son texte (docs/AUTOPILOT/V10/DOSSIERS/
R01.md, § A14 : « 69 Mitarbeiter, douze mois, recalcul à l'ouverture ; la
taille des exports ; l'écran reste servable »). Aucune raison de la
jeter et d'en écrire une autre : elle est jouable en lecture seule
(aucun P-R01-*, aucune écriture) et sa doctrine tient.

REJOUÉE DEUX FOIS DE SUITE EN PRODUCTION : `node scripts/v10/schirm/
schirm.mjs --produktion --profil <profil V10> --filtre lohn-poids-
population` → VERT, VERT (13/13 les deux fois, résultats identiques).

PROUVÉ, SUR LA POPULATION RÉELLE (aucun semis : le poids se mesure sur ce
que l'écran porte vraiment) : le module « LOHN-MONAT — AUTOMATISCH »
recalcule au changement de mois — bouton ‹/›, aucun rechargement de page,
calcul en mémoire — en 334 ms au plus lent (budget déclaré : 5 s, une
garde généreuse, pas un chronomètre de performance) ; aucune cellule
NaN/undefined sur aucun des mois traversés ; la ligne « Summe » égale à
chaque fois le nombre de lignes réellement rendues, sur TOUT le parcours
que le sélecteur offre (août 2026 → décembre 2026 → janvier 2027 →
février 2027, 4 mois — la butée arrière tombe sur le mois courant
lui-même, `monatVerfuegbar` ne portant que les mois où au moins un
Einsatz « zählt », cohérent avec l'état d'exploitation déjà noté par les
ticks précédents) ; le retour au mois de départ, bouton par bouton,
ramène EXACTEMENT le mois initial (« August 2026 » → … → « August 2026 »)
; les exports CSV et DATEV du mois courant se déclenchent sans erreur, en
616 ms et 711 ms (« Lohn-CSV exportiert », « DATEV-Export erstellt »).

ÉCART NOTÉ AVEC LA CLAUSE, ET CE N'EST PAS UN DÉFAUT : le Wortlaut nomme
« 69 Mitarbeiter, douze mois » comme échelle-cible, mais la production
mesurée aujourd'hui ne porte qu'une population maximale de 8 lignes (le
mois le plus chargé, août 2026) et 1 seule ligne sur chacun des trois
mois suivants. Le bord se lit pour ce qu'il est, comme A14 le dit
lui-même (« mesure, pas impression ») : la profondeur RÉELLEMENT
disponible aujourd'hui, pas une supposition de douze mois ni de 69
Mitarbeiter qui n'existent pas encore dans le calendrier réel.

LIMITE DÉJÀ ÉCRITE DANS LA SONDE ELLE-MÊME, PAS DÉCOUVERTE ICI : elle
n'intercepte AUCUN téléchargement (même doctrine que TEST 50/51/53,
n°275/276) — elle mesure le temps entre le clic et le toast de succès (le
poids du CALCUL), pas la taille des fichiers exportés. Une mesure séparée
de la taille des fichiers reste à faire si un tick futur le juge utile.

AUCUN DÉFAUT NEUF.

RESTE À JOUER POUR R01 : A1 (branche authentifiée, structurellement
bloquée), le sous-bord 401 de A7, l'autre moitié d'A8 (bascule de
langue), A10 à A12, le reste d'A15 (35, 63, 65, 66 — jamais rejoués par
une sonde dédiée), le transversal du lieu, puis deux passages sans
défaut neuf avant que R01 puisse prétendre à SEC.

## 28.08.2026 · matin (tick de MESURE) — A15 avancée : Wortlaut 65/66, le template PDF du Nachweis, joués et verts

ADOPTION D'ABORD (contrat, geste 1) : l'arbre ne portait qu'un fichier
compilé attendu (`docs/AUTOPILOT/V10/INSTRUIT/R01.md`, recompilé par le
Greffier à 04:58) et les fichiers de le propriétaire, jamais touchés. Aucun
travail moteur non commité à adopter ni à annuler.

LE CHOIX. Le `RESTE À JOUER` de R01 citait « le reste d'A15 (35, 63,
65, 66 — jamais rejoués par une sonde dédiée) ». Lecture faite avant
d'écrire quoi que ce soit : le Wortlaut 63 (les statuts remontent
aussi dans les Lohns) porte DÉJÀ une assertion dédiée dans
`lohn-absenzen-kategorien.schirm.mjs` (TEST 45, closé plus tôt dans la
campagne) — la note « reste à jouer » était restée imprécise sur ce
point, corrigée ici par la lecture, pas réécrite (append only). Les
Wortlaut 65 et 66 (le template PDF du Nachweis, « le PDF téléchargé —
Mitarbeiterverlauf/Lohn — sort sur CE template ») n'avaient, eux,
AUCUNE sonde SCHIRM : `grep -rl PDF scripts/v10/schirm/proben/` ne
rendait rien pour ce sujet. Choisi comme le geste le plus tractable de
la liste restante — le code (`nachweisPdf.js`, `nachweisVorlage.js`)
existe et porte sa propre doctrine, la question était : est-ce vrai à
l'écran, sur un téléchargement réel ?

SONDE NEUVE ET COMMITTÉE : `scripts/v10/schirm/proben/
lohn-nachweis-pdf-vorlage.schirm.mjs`, 23 assertions, `braucht:
"sitzung"`, lecture seule. Extraction du texte des PDF téléchargés par
`pdfjs-dist/legacy/build/pdf.mjs` en Node (déjà une dépendance du
projet, utilisée côté navigateur par l'OCR carburant — testé d'abord
en ligne de commande sur `docs/vorlagen/Vorlage_Nachweis_leer.pdf`
avant d'écrire la sonde, pour vérifier que l'extraction fonctionne
hors navigateur).

PROUVÉ À L'ÉCRAN, PAR INTERCEPTION CDP DU TÉLÉCHARGEMENT RÉEL (même
méthode que n°377/A8), sur P-R01-VOLLZEIT :
1. Le bouton « PDF (Vorlage) » de l'onglet Nachweis télécharge
   `Nachweis_P-R01-VOLLZEIT_2026-08.pdf`, dont le texte porte « Josan
   GmbH », « Stundenzettel – Zusammenstellung », « Mitarbeiter:
   P-R01-VOLLZEIT », « Monat: August 2026 » et le damier avec
   « Krank » (le statut semé par TEST 45).
2. Le bouton « PDF (Vorlage) » de Mitarbeiter-Verlauf télécharge, pour
   le MÊME Mitarbeiter, une série dont la page d'août porte le MÊME
   gabarit — les DEUX portes nommées par le Wortlaut 65 sont prouvées,
   pas une seule.
3. UN SEUL CHIFFRE, TROIS LECTURES (doctrine A2) : le
   « Lohnkosten-Gesamt » lu à l'écran (465,00 €), dans le PDF du
   Nachweis (465,00) et dans la page d'août du PDF du
   Mitarbeiter-Verlauf (465,00) — identiques au centime, même source
   (`nachweisVorlageDaten`).

REJOUÉE DEUX FOIS DE SUITE EN PRODUCTION : VERT, VERT (23/23 les deux
fois, résultats identiques).

LEÇON PAYÉE EN ÉCRIVANT LA SONDE, PAS UN DÉFAUT DE L'APP : le premier
lauf est tombé ROUGE (15/16) sur « le PDF du Mitarbeiter-Verlauf est
téléchargé — lu undefined ». Cause : P-R01-VOLLZEIT ne porte des
données que sur UN seul mois (le Krank d'août) — la série du
Mitarbeiter-Verlauf produit alors un nom de fichier IDENTIQUE à celui
du Nachweis d'un seul mois (`spanne == erster.monat`), et les deux
téléchargements de la sonde partageaient le même dossier temporaire :
Chrome écrasait le second fichier sans jamais créer de nom « neuf »
que la détection cherchait. Corrigé par DEUX dossiers de téléchargement
distincts, un par geste, jamais un dossier partagé entre deux clics
d'une même sonde qui télécharge plusieurs fois.

LIMITE ÉCRITE DANS LA SONDE, PAS DÉCOUVERTE APRÈS COUP : elle ne
compare pas cellule par cellule contre l'exemplaire rempli d'Abdullahi
(`docs/vorlagen/`) — seulement la présence du gabarit et l'accord du
chiffre. Une comparaison cellule-à-cellule complète reste au BLOC dédié
que le Wortlaut 66 annonce lui-même pour « quand le module Lohn est
presque fini », hors du périmètre d'un tick de mesure.

AUCUN DÉFAUT NEUF.

RESTE À JOUER POUR R01 : A1 (branche authentifiée, structurellement
bloquée), le sous-bord 401 de A7, l'autre moitié d'A8 (bascule de
langue — bloquée par le même risque déjà écrit : aucun geste ne peut
changer la langue affichée sans écrire `app:ui`, global à toute la
production, sans exposer un point d'entrée dédié — hors mandat d'un
tick de mesure), A10 à A12, Wortlaut 35 (A15, seul restant de la
liste : aucune fonction sans code, nulle part — jamais rejoué par une
sonde dédiée), le transversal du lieu, puis deux passages sans défaut
neuf avant que R01 puisse prétendre à SEC.

## 28.08 matin (tick de JUGEMENT) — n°369 clos par la porte que l'app utilise vraiment, et n°387 : trois instruments qui dormaient au lieu de regarder

DOSSIER : le vollzug K-0061, c'est-à-dire la fermeture de l'inscription
sur le projet de production, exécutée la nuit même sur ordre de le propriétaire.
Un tick de jugement ne re-déclare pas un fait déjà constaté : il juge ce
qui a changé, et il POUSSE le fait à travers les modules que ses effets
touchent (Wortlaut 176).

CE QUE LE VOLLZUG AVAIT PROUVÉ, ET LA PORTE QU'IL AVAIT MANQUÉE. Il
montrait que `POST /auth/v1/admin/users` crée encore un compte, et il en
concluait « le seul chemin de compte reste l'invitation ». La phrase est
juste. Elle n'avait jamais été éprouvée : l'app n'appelle pas cette
porte-là. `admin-accounts` (l.101 et l.177) appelle `inviteUserByEmail`
et `resetPasswordForEmail`, donc `/auth/v1/invite` et `/auth/v1/recover`.
Ce sont ces deux-là que la fermeture pouvait casser. Elles rendent toutes
deux HTTP 500 « Error sending invite email » / « Error sending recovery
email » sur une adresse en `.invalid` : la porte a ACCEPTÉ, seul l'envoi
a échoué. Un 422 « Signups not allowed » aurait dit l'inverse, et c'est
exactement ce que rend le `signup` anonyme joué depuis la page avec la
clé que le bundle publie. Le différentiel tient donc des deux côtés,
sans qu'un seul courriel réel soit parti.

PUIS LE BOUTON, PARCE QU'UN BANC N'EST PAS UN NAVIGATEUR. Master connecté
en production, écran « Mein Konto » puis « TEAM & ROLLEN », l'adresse
frappée au clavier, clic sur « Einladen ». Le toast, lu dans son élément
et non dans le texte de la page (qui porte déjà la phrase de la promesse
et l'attrapait à sa place) : « Error sending invite email ». Le même
écran affiche mot pour mot « Zugang nur auf Einladung — niemand kann
sich selbst registrieren. » Cette phrase était FAUSSE jusqu'à 05:15 ce
matin. Elle est vraie depuis. Sol rendu : 19 comptes et 19 profils avant
comme après.

n°387 — L'INSTRUMENT QUI RÉPOND AU HASARD. Le vollzug citait « sonde
rollen-probe VERT 5/5 » comme preuve du côté « celui qui devait garder a
gardé ». Rejouée trente minutes plus tard sur la même production, la même
sonde a rendu ROUGE 2/5. Mesuré entre les deux, le sol était intact : 19
comptes auth, les cinq `p-rolle-*` présents, confirmés, non bannis,
profil `role=disposition`, `drole` et `droles` alignés, `aktiv=true`. Et
le bundle servi est `index-BY3LVR9k.js` avant comme après, le seul commit
touchant `src/` depuis la dernière Porte VERTE étant un fichier de test.
Ce n'était donc pas une régression : c'était l'instrument. La cause,
chiffrée sur quinze lectures : le menu latéral met de 2,2 s à 8,1 s à se
rendre selon le passage. L'ancienne attente était « deux longueurs de
`innerText` égales à une seconde d'intervalle », et le rendu avance par
paliers.

LA PORTÉE EST PLUS LARGE QU'UNE SONDE, et c'est le vrai coût de ce
défaut : un instrument qui rougit au hasard rend aussi VERT au hasard.
Son vert ne prouvait rien. La Porte du même matin l'a montré la même
heure : P7 ROUGE sur `lohn-verlauf-temoin`, verte 18/18 rejouée seule.

UN ROUGE PEUT EN CACHER DEUX. En réparant la navigation de
`lohn-wortlaut35-psa-code` (une sonde jamais committée, orpheline d'un
worker mort), deux fautes de plus sont tombées à découvert. D'abord un
couplage que personne n'avait écrit : elle ne passait que lorsqu'une
sonde ANTÉRIEURE avait choisi le profil pour elle, l'ordre alphabétique
mettant `lohn-verlauf-temoin` devant. Ensuite un SOLL recopié à la main :
son catalogue marquait « 300 SAS » comme Sakra, alors que `isSakraFn`
(src/lib/lohn.js l.302) ne rend vrai que pour 150 et 175. L'écran avait
raison, l'instrument avait tort. Le catalogue est désormais IMPORTÉ de la
source, comme `rollen-probe` importe déjà `DISPO_ALLOW`.

L'OUTIL COMMUN, dans `scripts/v10/gemeinsam.mjs` : `wartenAuf` (attendre
que la page réponde vrai, avec un plafond, et dire `false` si le fait
n'est jamais venu), `wartenAufMenue` (le menu est fini quand son DERNIER
groupe est là, TEAM et ses deux entrées que les cinq rôles portent) et
`menueBereit` (deux états possibles, jamais supposés : le menu est là, ou
l'app affiche « Profil wählen » et il n'y a AUCUN menu tant qu'un profil
n'est pas choisi). Et une distinction que l'ancien code ne faisait pas :
l'absence d'ancre se dit maintenant « le menu ne s'est jamais rendu »,
jamais « aucun libellé de paie », qui se lisait comme un droit perdu.

VERT APRÈS ROUGE, chacun sur la production : `rollen-probe` rejouée trois
fois de suite, VERT 5/5 les trois fois (quinze lectures de rôle, aucune
rouge) ; `lohn-verlauf-temoin` VERT 18/18 ; `lohn-wortlaut35-psa-code`
VERT 5/5. Et la Porte, huit marches en DEPLOY, VERTE : P7 SCHIRM
production vert en 536 s, 28 sondes jouées, AUCUNE sautée, dans la même
course chargée qui rougissait.

CE QUI N'A PAS ÉTÉ JOUÉ, ET SON MOTIF : l'invitation avec une adresse
RÉELLE, la seule qui ferait naître un compte pour de bon, aurait envoyé
un vrai courriel à une vraie boîte. Et les vingt-cinq autres sondes
SCHIRM n'ont pas été relues une à une à la recherche du même motif :
seules celles qui ont rougi ce matin ont été instruites. Le motif est
nommé au registre pour qu'il se cherche, et l'outil de la réparation est
commun, donc disponible à toutes.


UN ARBRE PARTAGÉ L'EST ENTRE WORKERS AUSSI, PAS SEULEMENT AVEC LE PROPRIÉTAIRE.
Tick R11 (MESURE, 28.08 matin) : après avoir reverté à HEAD le code
non commité d'un n370 jugé dead-worker (App.jsx, backup.js,
baustelleCascade.js, src/lib/lohnsaetze.js), `src/lib/lohnsaetze.js`
est RÉAPPARU seul sur le disque six minutes plus tard, avec une taille
différente (7259 puis 7381 signes) — sans qu'aucune commande de ce
tick ne l'ait recréé. Un autre worker (Wortlaut 187, six en parallèle)
reprenait le MÊME dossier n370 au MÊME instant, dans le MÊME
worktree. Leçon : avant de committer un fichier partagé, relire
`git diff` entre l'INDEX (ce qu'on a staged) et l'arbre de travail —
pas seulement une fois au début du tick — car un autre worker peut
écrire entre deux gestes du même tick, pas seulement entre deux ticks.
`R01.md`, `serrure-app-state-lesen.ps1`, `serie.ps1` et
`v10.moteur.test.js` ont tous changé sous ce tick sans qu'il y touche :
aucun n'a été committé par lui, chacun laissé au worker qui le porte.


UN REFUS PARTAGÉ PAR TROIS PORTES N'A BESOIN D'ÊTRE PROUVÉ À L'ÉCRAN
QU'UNE FOIS, SI LE CODE MONTRE QU'ELLES PARTAGENT LE MÊME GESTE.
Tick R12 (MESURE, 28.08). Le Wortlaut 170 (pas de Zuordnung sans permis
au dossier) tient sur trois portes du Fuhrpark : Zuordnung SOFORT
(`repository.js#zuordnen`), Zuordnung par période
(`zuordnungPeriodeSpeichern`) et le protocole de prise en main
(`protokollAnlegen`, art `uebernahme`, y compris le QR self-service).
Jouée à l'écran en production sur la première (sélection de « Dorian
Hellmann », sans permis, comme conducteur immédiat du véhicule libre
DA-AB 1350) : refus exact, toast nommant l'homme, la lacune et
l'endroit où la combler, aucune écriture laissée. Les deux autres
portes n'ont pas été rejouées séparément — mais leur code appelle la
MÊME fonction (`fsRefus` dans `FuhrparkBereich.jsx`, partagée mot pour
mot entre `tuZuordnen` et `periodeSpeichern` ; `fuehrerscheinSperrText`
appelée aux trois mêmes lignes du repository). Une preuve d'écran sur
UNE porte, plus une lecture de code qui montre que les deux autres
appellent LA MÊME fonction (pas une fonction pareille, la même), vaut
mieux qu'aucune preuve — mais reste moins qu'une preuve d'écran par
porte. Le dossier R12 le nomme explicitement comme reste : ne pas
confondre « code partagé donc prouvé » avec « rejoué et prouvé » —
seul le second ferme un TEST.

MÊME TICK : une ligne RESERVE peut mourir de la clôture d'un défaut
qu'elle ne cite pas. `RETEST-QUEUE.md` l.235 attendait le TEST 71 pour
retrouver quatre ids de permis orphelins et rendre le compteur de la
`FÜHRERSCHEIN-DATENBANK` cohérent. Le défaut n333, fermé entre-temps
pour une autre raison (l'en-tête comptait des clés, pas des hommes),
corrigeait EXACTEMENT ce calcul sans que la ligne l.235 le sache. Rejouée
aujourd'hui, elle est verte — non parce que ce tick a rien corrigé, mais
parce qu'un autre correctif, écrit pour un autre motif, a absorbé son
terrain. Une ligne RESERVE ne se rejoue pas seulement pour elle-même :
elle se rejoue aussi contre ce que d'autres tickets ont fermé depuis.


LA DEUXIÈME PORTE DU WORTLAUT 170, REJOUÉE À L'ÉCRAN, PAS SEULEMENT LUE
AU CODE. Suite directe du tick précédent (ci-dessus) : la porte
« Neue Periode (von–bis) » (`periodeSpeichern`, `FuhrparkBereich.jsx`
l.438) a été jouée en production, séparément de la porte SOFORT.
Geste : sur `DA-AB 1350`, ouvrir « Neue Periode », choisir « Dorian
Hellmann » dans « Fahrer für Periode » (rendu par l'option
`⛔ Dorian Hellmann — Kein Führerschein erfasst`), cliquer « ✓ Periode
speichern ». Résultat lu à l'écran : toast `Dorian Hellmann · Kein
Führerschein erfasst — Lücke in der Akte — im Fuhrpark unter
„Führerscheine“ eintragen, dann erneut zuordnen.` — le même gabarit de
refus que la porte SOFORT (l'homme, le manque, l'endroit où compléter),
et zéro appel réseau non-GET vers Supabase déclenché par le clic (la
sonde a compté les écritures avant et après le geste : aucune n'est
apparue) — cohérent avec la lecture de code : `fsRefus(pMa)` rend
AVANT `zuordnungPeriodeFehler` et avant tout appel à `zuordnenPeriode`.
Preuve écrite (script `scripts/v10/oeil/r12-periode-fuehrerschein-probe.mjs`,
sortie `docs/AUTOPILOT/V10/R12-PERIODE-FUEHRERSCHEIN-PROBE.json`,
capture `l216-A-periode-refus-dorian-hellmann.jpeg` à la racine — non
committée, comme toutes les captures de la racine).

CE QUI RESTE, NOMMÉMENT : la TROISIÈME porte, le protocole de prise en
main (`protokollAnlegen`, art `uebernahme`, y compris le QR
self-service), n'a toujours pas été rejouée à l'écran — elle exige une
Zuordnung vivante et un protocole (signature/photo), hors du geste
simple qu'un clic de sélection permet. Deux portes sur trois sont
maintenant prouvées à l'écran, séparément ; il en reste une.


CAMPAGNE ZERO DE R07 : L'ANCIEN « JE FUNKTION » N'EXISTE PLUS NULLE
PART, MÊME PAS DANS LA DONNÉE — ET UNE RÉSERVE HÉRITÉE PORTAIT SUR UN
AUTRE TERRITOIRE QUE CELUI OÙ ELLE ÉTAIT RANGÉE.
Tick R07 (MESURE, 28.08), premier passage. ADOPTION D'ABORD : un tick
R12 complet (BAUJOURNAL + KAMPAGNE-STAND + watchers migrations)
dormait dans l'arbre, jamais committé — committé tel quel avant de
toucher à quoi que ce soit. Deux Chrome headless orphelins
(`puppeteer_dev_chrome_profile-*`, mutex sur le lanceur) traînaient
depuis un tick antérieur mort en cours de route — tués par PROCESSUS
(la leçon du 20.08 : `OpenExisting` ne les aurait pas vus), aucun ne
portait de session à eux appartenant.

PREALABLE (sonde `scripts/v10/oeil/r07-prealable.mjs`, porte de l'app,
master) : le catalogue `dokumentTypen` — 6 types, `funktionen: null`
sur les six — ne porte plus AUCUNE trace du mécanisme « je Funktion »
que l'entrée 75 abolissait ; 5 Pflicht, 1 non-Pflicht (`Prüfungsschein`,
l'ancien « SiPo-Schein » renommé le 04.08). Première lecture des 6
Mitarbeiter-test `P-R01-*` avait dit 0 document sur 6 — FAUX : la sonde
lisait `app:stammdaten` au lieu de `state:verwaltung.maDokumente`
filtré par `mitarbeiterId`. Corrigée, la lecture confirme les 5
documents Pflicht valides (2031) et geprüft sur chacun des 6 — la
leçon du n°387 à l'envers : ne jamais conclure d'un champ absent avant
d'avoir vérifié qu'on lisait la bonne porte.

JOUÉ À L'ÉCRAN EN PRODUCTION (rôle `verwaltung`, sonde
`scripts/v10/oeil/r07-ecran.mjs`, captures `r07-A` à `r07-D` à la
racine, non committées) : le registre Dokumente & Scheine rend
`WER IST NICHT PLANBAR (69)` avec les cinq motifs par homme (stable
depuis le 22.08, n°334), et la matrice ÜBERSICHT porte un cadenas 🔒
SUR LES 5 COLONNES PFLICHT SEULEMENT — `Prüfungsschein` sans cadenas :
l'entrée 75 est VUE, pas seulement lue dans le JSON. Schulungen : la
colonne Zeitraum (von–bis), les Kosten, le statut « offen — bezahlt? »
et le bandeau d'aide reprennent l'entrée 72 mot pour mot. Medizin.
Unterlagen (14 pièces) : bouton 🗑 avec confirmation à taper
(« LÖSCHEN ») sur CHAQUE pièce, Zugriffsprotokoll DSGVO rendu — entrée
74 vue, rien cliqué (aucune écriture ce tick, ni sur les P-* ni sur les
69 réels).

UNE LIGNE-RÉSERVE MAL RANGÉE : `RETEST-QUEUE.md` l.34 (TEST 16, « cas
document invalide ») était citée par la table de répartition du
dossier R07 — mais son code (`qualifikationFuer`, `state:qualis`,
`src/lib/planungsAssistent.js`) ne touche ni `dokumentTypen` ni
`maDokumente` : c'est un registre de certificats-par-fonction
(Sakra-Schein, Sehtest G25…) qui nourrit le SCORE de l'assistant de
planification, pas la porte de blocage `darfEingeplantWerden`. Hors
territoire de R07 — à re-router vers le Revier qui porte
Planung/Einsatzsteuerung, pas à instruire ici.

UNE OBSERVATION SANS SUITE CE TICK : une Schulung « FINALTEST —
Sicherheitsunterweisung » (450,00 €, statut `offen`) porte un
`mitarbeiterId` dont le Mitarbeiter n'existe plus (« nicht mehr
vorhanden ») et continue de compter dans le total remonté au
Statistiker. La ligne EST nommée à l'écran et EST löschbar (icône 🗑
présente) — pas un blocage, donc pas un constat au sens du contrat ;
laissée intacte, comme toute donnée qu'un tick de mesure ne touche pas
sans en connaître la provenance.

AUCUN DÉFAUT NEUF CONSTATÉ ce tick. CE QUI RESTE, NOMMÉMENT : tout le
reste de la batterie (A1, A2 à rejouer depuis CE dossier, A3 cycle de
vie y compris le remplacement d'un document Pflicht — l'étalon n°180 —,
A4 déclencheurs J-60/J-30/J-7, A5 bords au-delà de n°324, A6 à A9, A11
KostenTab Zuordnung/Verteilung à l'écran pour l'entrée 27, A12 preuve
qu'une Schulung von–bis bloque réellement une Zuweisung, A13, A14) et
TEST 39 A3/A4/A6 (le cycle de vie complet d'une Schulung, y compris la
preuve écran qu'elle verrouille le planning d'un `P-R01-*`).


UN ARBRE PARTAGÉ L'EST AUSSI AU-DELÀ DU DÉPÔT GIT — LE PLAN DE
PRODUCTION EN VIT LA MÊME LEÇON.
Tick R08 (MESURE, 28.08). Préalable Wortlaut 174/175 : une Baustelle
`P-R08-BAUSTELLE` créée à l'écran (compte de rôle `einsatzleiter`,
contexte isolé) avec SEUL le chip `So` (Dimanche) actif dans le
sélecteur de jour du formulaire. Après rechargement complet et
re-navigation, le nom persiste bien — mais sous `Montag` ET `Samstag`,
jamais sous `Dimanche`. Six workers écrivaient en parallèle sur le
MÊME `state:wa` de production au même instant (Wortlaut 187) : la
leçon du `n370` (« l'arbre se partage entre workers aussi ») ne vaut
donc pas seulement pour les fichiers du dépôt qu'un tick lit et
committe — elle vaut pour l'état de production lui-même, dès qu'un
geste écrit dans une structure que d'autres ticks modifient au même
instant. Conséquence pratique : ne PAS nommer un `n<NNN>` sur une
observation faite sur le plan RÉEL et partagé sans d'abord écarter la
concurrence (fenêtre calme, ou lecture immédiate de `bi`/`days` avant
tout reload) — sinon la campagne poursuivrait le code pour un fait que
six mains simultanées ont produit. Ligne posée en `RESERVE` dans
`RETEST-QUEUE.md`, pas en défaut.


UN WORKER MORT AVAIT DÉJÀ FINI SON GESTE, IL N'AVAIT QUE LA MAIN QUI LUI
MANQUAIT POUR L'ÉCRIRE.
Tick R01 (MESURE, 28.08, matin). L'arbre était sale à l'ouverture : un
worker précédent avait corrigé `lohn-wortlaut35-psa-code.schirm.mjs`
(absorption du bruit console attendu du n°342, sans lien avec le
Wortlaut 35 mesuré) et écrit une sonde neuve complète,
`lohn-a10-zuschlagregel-loeschen.schirm.mjs` (A10, la réserve d'écran
du n°292) — ni l'une ni l'autre committée, ni jouée avec session, ni
reportées au registre. Rien n'indiquait une écriture EN COURS (aucun
fichier modifié dans les minutes qui ont suivi l'ouverture du tick) :
adopté comme un worker mort, pas contourné. Les DEUX ont été rejouées
en PRODUCTION, chacune DEUX fois de suite, avec le même verdict :
  · `lohn-wortlaut35-psa-code` — VERT, VERT (5/5 les deux fois). Le
    panneau PSA & SICHERHEIT JE FUNKTION porte exactement les 13
    lignes du catalogue, dans l'ordre, aucune ancienne graphie nulle
    part dans la section. A15 (SES CLAUSES DU WORTLAUT) EST DÉSORMAIS
    ENTIÈREMENT FERMÉE — Wortlaut 35 en était le dernier chantier
    nommé.
  · `lohn-a10-zuschlagregel-loeschen` — VERT, VERT (15/15 les deux
    fois). Une règle de Zuschlag témoin (`P-R01-A10-ZUSCHLAG-TEST`,
    posée INACTIVE, jamais calculée pour personne) créée par le vrai
    bouton « + Zuschlag-Regel », puis supprimée par le vrai bouton × et
    la vraie boîte de confirmation (titre exact « Zuschlag-Regel
    löschen? », nommant la bonne règle). AVANT, APRÈS AJOUT et APRÈS
    SUPPRESSION, les quatre règles réelles (Nacht 8100, Sonntag 8101,
    Feiertag 8102, Samstag 8103) gardent EXACTEMENT leur numéro de
    Lohnart — l'identité du n°292 (Wortlaut 159 ④) tient à l'écran, pas
    seulement au code. La réserve d'écran ouverte par n°292 (CLOSED,
    RETEST P1) est désormais PROUVÉE, pas seulement bancée.
Aucun euro, aucun droit, aucune règle de fond touchés par ce tick — les
deux sondes lisent et restaurent, jamais elles ne décident. RESTE À
JOUER POUR R01 : A1 (branche authentifiée, structurellement bloquée),
le sous-bord 401 de A7 (piste écrite : corrompre le refresh_token
stocké dans une copie jetable du profil avant le premier rendu),
l'autre moitié d'A8 (bascule de langue, bloquée par la même raison :
écrire `app:ui`, global à toute la production, hors mandat d'un tick
de mesure), A11 et A12 (jamais joués), le transversal du lieu, puis
deux passages sans défaut neuf avant que R01 puisse prétendre à SEC.
Session expirée juste après (jeton jusqu'au 2026-08-28T08:45:40Z) avant
qu'A11 ait pu commencer — noté ici plutôt que de forcer un geste sans
session vivante pour le vérifier.


LE PREALABLE MATERIEL DISAIT « 0 BAUSTELLE P-* » : LA SONDE LISAIT LA
MAUVAISE PORTE, PAS LE MONDE.
Tick R11 (MESURE, 28.08). Le dossier R11 (matériel/Lager, TEST 60-66,
Wortlaut 124/160/163/164/166) restait bloqué depuis le 27.08 sur un
préalable Wortlaut 174/175 non satisfait (commit 33eeab2a : « 0
Baustelle P-* »). Vérifié : `scripts/v10/oeil/r11-material-prealable.mjs`
lisait `app:stammdaten.baustellenAdr` — une ADRESSE optionnelle, tapée
à la main dans Stammdaten pour une Baustelle déjà active — et non le
signal réel qu'utilise l'écran de Materialausgabe
(`MaterialAktionSheet`, prop `baustellen={aktiveBaustellenNamen(data.weeks)}`,
`src/lib/woche.js`). Rejouée avec le bon signal (`plan:index` +
`plan:week:<tag>`, même règle que `blockHatEinsatz`), NEUF Baustellen
P-* étaient déjà actives : `P-TEST13-BAU`, `P-TEST17-STORNO`,
`P-TEST22-JAHRESWECHSEL`, `P-TEST48-ZUSCHLAG`, `P-R01-AUSFALLTEST`,
`P-R01-AUSFALLTEST-UB`, `P-R08-BAUSTELLE`, `P-RETEST192-SAKRA`. Le
préalable n'avait jamais été vrai — la sonde regardait la mauvaise clef
depuis sa création. Sonde corrigée (elle rend désormais aussi
`baustellenAktifs`/`baustellenAktifsP`, la lecture réelle) ; `P-R11-BAU`
semée en plus, dédiée au dossier (Wochenplan → « + Baustelle » → nom →
CLIC SUR LE DAYCHIP DU JOUR — `titleSeul` sans jour actif ne persiste
PAS au rechargement, contrairement à ce qu'un premier essai laissait
croire ; `toggleDay` est le seul chemin qui pose `07:00-15:00` ET
reporte le titre en même temps).

LA LEÇON DU R08 (ci-dessus, même journée) S'EST VÉRIFIÉE SUR CE TICK
AUSSI : le plan de production est un état PARTAGÉ entre six mesureurs
en parallèle (Wortlaut 187), pas seulement le dépôt git. Une première
tentative de semis (nom posé, aucun jour activé — avant la découverte
du daychip) avait semblé ne pas persister ; en réalité un Kasten
fantôme `P-R11-BAU` SANS aucun jour actif (donc invisible pour
`aktiveBaustellenNamen`, donc inoffensif pour le préalable) est resté
sur la semaine `24.08-30.08.26` (bi=10), à côté du vrai (bi=15, lundi,
07:00-15:00) — une tentative de nettoyage à l'écran ne l'a pas retrouvé
(la vue par défaut du Wochenplan ne rendait aucune carte au moment du
geste, sous la même charge concurrente). Laissé tel quel : il ne porte
aucune donnée, aucun jour, aucune personne — un doublon cosmétique, pas
un défaut, nommé ici pour qu'un tick au calme le supprime plutôt que de
le redécouvrir sans contexte.

CONSTAT écrit au registre : `K-0068`. CE QUI RESTE : jouer TEST 60 à 66
sur `P-TEST40-Kegel` (déjà 10 en stock, 21 mouvements P-) et
`P-R11-BAU` — le sol est prêt, aucun tick n'a encore joué la batterie.

LE PROFIL PAR DÉFAUT N'EST PAS LE COULOIR : UN AUTRE COULOIR VIVANT LE
TENAIT, CE N'ÉTAIT PAS UN MORT.
Tick R01 (MESURE, 28.08 matin). ADOPTION D'ABORD : quatre organes
(MIGRATIONS-WACHE, MOBIL, l'Oeil, R12-cascade-orphelins, R07-SCHULUNG-
CYCLE) avaient tourné depuis le dernier commit sans committer leur
laisse — adopté et committé, rien réécrit (la Migrations-Wache est
passée au ROUGE entretemps : une migration du dépôt, 20260828120000,
jamais montée en base — fait transmis tel quel, hors mandat de ce tick,
pas une décision). Puis, en tentant de lancer une sonde `sitzung` avec
`--profil "C:\Users\wilfr\JosanV10\profil"` (le chemin par défaut de
`profilPfad()`, faute d'avoir l'environnement `JOSAN_V10_PROFIL` du
superviseur dans un appel manuel) : Puppeteer a refusé, « the browser
is already running for … profil ». Avant de rien supposer, mesuré par
PROCESSUS (doctrine déjà écrite pour ce mutex, 20.08) : `chrome.exe`
vivant depuis 16 minutes sur ce chemin, CPU non nul — pas assez pour
trancher seul. Connecté au port DevTools exposé (`DevToolsActivePort`)
par un `puppeteer.connect` séparé, `page.evaluate(() => document.title)`
a répondu en 2 ms : le navigateur n'était PAS coincé (aucun « BROWSER-
WEDGED » ici, contrairement au 17.08/21.08). CE TICK N'A PAS PU
TRANCHER PLUS LOIN — répondre au CDP prouve que Chrome vit, pas qu'un
script le pilote encore ; ce pourrait être un autre couloir vraiment
au travail, ou un navigateur laissé ouvert par un tick mort sans
`browser.close()`. Dans le doute, tuer un processus qu'on ne sait pas
identifier avec certitude est le geste qu'il ne fallait pas faire : la
bonne porte n'était pas de trancher, mais de ne plus en avoir besoin —
le superviseur
donne à CHAQUE Revier son propre dossier de profil,
`C:\Users\wilfr\JosanV10\couloirs\profil-R01` pour R01 (visible dans
`couloirs/`, à côté de `profil-R07`, `profil-R08`, `profil-R11`,
`profil-R12`) — relancé avec CE chemin, la session vivait
immédiatement (jeton valide jusqu'au 2026-08-28T09:47:34Z). LEÇON : un
appel manuel de `schirm.mjs --profil` hors du superviseur doit nommer
le couloir du Revier en cours, jamais le chemin par défaut de
`profilPfad()` — celui-ci n'est un couloir dédié que par accident, il
est en réalité le repli d'un seul worker isolé, et en campagne à
plusieurs couloirs il appartient à qui l'a pris en premier.

A11 (L'ARGENT) JOUÉE ET VERTE avec le bon couloir : une sonde SCHIRM
neuve et committée (`lohn-a11-auszahlung-egale-brutto-moins-abzuege.
schirm.mjs`, 9 assertions, lecture seule), rejouée deux fois de suite
en PRODUCTION : VERT, VERT (9/9 les deux fois). Elle étend l'étalon
d'A2 (un seul témoin, T4-MA-STORNO) à TOUTE la population rendue du
mois courant (Mitarbeiter réels et comptes P-R01-* confondus) :
Auszahlung = Brutto + Abzüge au centime sur CHAQUE ligne, aucune ligne
vide ou non numérique, et la ligne « Summe » égale la somme des lignes
individuelles sur les trois colonnes — « jamais un euro sans ligne,
jamais une ligne sans euro » tient sur la population entière. AUCUN
DÉFAUT NEUF. RESTE POUR R01 : A1 (branche authentifiée, structurellement
bloquée), le sous-bord 401 de A7, l'autre moitié d'A8 (bloquée), A12
(LE TEMPS, jamais joué), le transversal du lieu, puis deux passages
sans défaut neuf avant SEC.

Tick R12 (MESURE, 28.08, suite). Reprise du dossier R12 (Fuhrpark) là où
le tick précédent (b0db838f, même journée) l'avait laissé : « TEST 74
(Ereignisse/Kfz-Kosten/Fahrten, fin ouverte l.236 cascade de suppression
qui laisse protokolle/dokumente/fahrzeugAnfragen orphelins) pas rejoué ».
ADOPTION D'ABORD : l'arbre partagé portait une longue liste de fichiers
non commités (captures et docs d'autres Reviere/ticks, `.claude/launch.json`,
`package.json`, `capacitor.config.json` — fichiers de le propriétaire, jamais
touchés) et deux diffs triviaux (`R01.md`/`R12.md`, une date de
compilation du Greffier) : rien d'attribuable à un worker mort pour ce
dossier, tick joué sur l'arbre tel quel.

RE-VÉRIFICATION D'ABORD (loi anti-simplification) : la ligne l.236
citait trois collections orphelines — `protokolle`, `dokumente`,
`fahrzeugAnfragen`. Lecture du code (`repository.js` l. 407,
`fahrzeugAnfrageStellen`) : `fahrzeugAnfragen` ne porte PAS de
`fahrzeugId` (`{id, maId, maName, grund, status}`) — c'est une demande
D'UN Mitarbeiter, jamais liée à un véhicule précis. Le tiers cité était
donc inexact ; innocenté. Seuls `dokumente` et `protokolle` portent un
`fahrzeugId` réel et peuvent survivre, orphelins, à la suppression du
véhicule qui les portait.

GESTE, À L'ÉCRAN, EN PRODUCTION (`scripts/v10/oeil/r12-cascade-orphelins-
probe.mjs`, session master vivante, puppeteer-core headless) : véhicule
`P-R12-ORPHAN` créé (Fahrzeugliste), document `uebergabeprotokoll` posé
dans son Fahrzeugpostfach (`fahrzeugDokumentAnlegen` — un simple upload,
sans signature, contrairement à `protokollAnlegen` qui l'exige et reste
hors portée d'un clic), véhicule supprimé (boîte à mot `LÖSCHEN`,
`FahrzeugFormular#loeschen`). PREUVE : pas un banc à côté, mais le CORPS
MÊME de l'écriture réseau (`PATCH .../rest/v1/app_state`,
`key=eq.state%3Afuhrpark`) que ce clic « Löschen » a produite EN
PRODUCTION — capturée par interception réseau sur la MÊME page, dans le
MÊME geste. Cette écriture porte encore l'entrée `dokumente` (id
`409d8024-4f3f-44ad-8804-89d0636eb884`, `fahrzeugId
9b25cc23-8a58-470d-96d6-f7a756435819`) alors que ce `fahrzeugId` a déjà
disparu du tableau `fahrzeuge` DANS LA MÊME ÉCRITURE. `repository.js`
l. 359 (`loeschen`) filtre `fahrzeuge`, `zuordnungen`, `ereignisse`,
`kfzKosten`, `versicherungen` — jamais `dokumente` ni `protokolle`. Le
constat de code que l.236 portait depuis le 22.08 est CONFIRMÉ À
L'ÉCRAN. Captures : `l236-A-vehicule-cree.jpeg` (véhicule créé),
`l236-B-document-pose.jpeg` (document visible au Postfach avant
suppression), `l236-C-apres-suppression.jpeg` (toast « Fahrzeug
gelöscht »). Rapport complet :
`docs/AUTOPILOT/V10/R12-CASCADE-ORPHELINS-PROBE.json`.

`protokolle` reste NON rejoué à l'écran pour cette ligne précise :
`protokollAnlegen` exige une signature au doigt (`unterschriftId`
Pflicht, `logic.js#protokollFehler` l. 597), hors périmètre d'un clic
de sélection. Le même défaut de code s'y applique très probablement
(`repository.js` l. 359 ne le filtre pas non plus), mais ce n'est pas
PROUVÉ pour cette collection-là — nommé ici pour ne pas être confondu
avec ce qui l'est.

CONSTATÉ : `n390`, écrit au registre `K-0069`. AUCUNE correction de
code (tick de MESURE, contrat geste 4) : le fix de la cascade
(`fuhrparkRepository.loeschen`) revient à un tick de JUGEMENT.

RÉSIDU, NOMMÉMENT — deux prix payés pour cette preuve, l'un voulu, l'un
non :
1. VOULU : un document orphelin réel reste dans `state:fuhrpark.dokumente`
   en production (`fahrzeugId 9b25cc23-…`, ci-dessus) — c'est la preuve
   elle-même, invisible désormais (aucun écran ne le liste plus, comme
   l.236 le disait). Le tick de JUGEMENT qui corrige la cascade DEVRA
   aussi purger ce résidu nommément, pas seulement corriger le code
   pour l'avenir.
2. NON VOULU, RÉPARÉ : un premier essai de la sonde a raté sa propre
   capture de l'écriture de création (bouton « Speichern » ambigu —
   l'écran porte PLUSIEURS boutons « Speichern », dont celui des
   réglages de consommation, cliqué par erreur par un `klickText` non
   scopé au formulaire ; corrigé en ciblant le bouton À L'INTÉRIEUR du
   conteneur du champ rempli). Un second essai, relancé pour re-vérifier
   l'écran après correction, a bien créé le véhicule mais la sonde a de
   nouveau manqué la capture de l'écriture (délai fixe de 1500 ms trop
   court cette fois) : le véhicule est resté vivant, jamais supprimé
   par le script qui le voulait éphémère. Détecté par une lecture RPC
   directe de `state:fuhrpark` (même méthode que `n370-serrure-
   kontrolle.mjs`, hors navigateur, utilisée ICI seulement pour
   contrôler un résidu de test, jamais comme verdict de campagne) :
   un second `P-R12-ORPHAN` traînait bien, sans document ni protocole.
   Nettoyé par un geste dédié, minimal (`scripts/v10/oeil/
   r12-nettoyage-orphan-vehicule.mjs`, une seule suppression, rien créé),
   revérifié absent en base après coup. LA LEÇON : une sonde qui crée
   PUIS supprime doit vérifier la suppression AUSSI directement (pas
   seulement supposer qu'un `throw` plus haut a empêché la création),
   et un délai fixe pour attendre une écriture réseau reste un délai
   fixe — la même leçon que le pilote `fahrer.mjs` a déjà tirée pour
   les clics, pas encore pour les écritures.

RETEST-QUEUE.md l.236 mis à jour (`RESERVE` → `CONFIRME-ECRAN`, la
correction sur `fahrzeugAnfragen` y est écrite). CE QUI RESTE POUR R12,
INCHANGÉ POUR LE RESTE : TEST 72 (protocoles signés, self-service QR),
TEST 73 (Fahrzeugpostfach/ADAC/Versicherung), TEST 74 (Ereignisse/Kfz-
Kosten/Fahrten pour le reste), fins ouvertes l.219 (hors périmètre
Fuhrpark — Materialwirtschaft, à re-router), l.232/l.233 (Unterkunft,
pas Fuhrpark — à re-router), l.237/l.238 (TÜV expiré sur les surfaces
comptables, Fahrgemeinschaft/Kraftstoff), rubriques A1/A2/A5-A15 non
jouées, et le préalable Wortlaut 174/175 (Mitarbeiter P-* avec/sans
permis valable + véhicule P-* libre) toujours à fabriquer pour A2/A5.

---

## R07 (28.08, tick de MESURE, sonnet) — la Schulung verrouille, prouvée
jusqu'où la production le permet

Dossier R07 (Documents Pflicht et Planbarkeit), reprise après le tick du
matin qui avait laissé nommément TEST 39 A3/A4/A6 (le cycle de vie d'une
Schulung, entrée 72) comme le plus gros manque : « pas encore vu bloquer
une Zuweisung ».

JOUÉ À L'ÉCRAN, EN PRODUCTION (rôle Administrator, onglet Verwaltung ›
Dokumente & Scheine › Schulungen, script `scripts/v10/tmp/
r07-schulung-cycle.mjs`, pilote officiel `fahrer.mjs`) sur
`P-R01-VOLLZEIT` : création d'une Schulung (Thema, Von = aujourd'hui,
Bis = +3 jours, Kosten 180 €, Bezahlt = offen) — la ligne apparaît avec
la phase **LÄUFT — MA NICHT PLANBAR** dès l'enregistrement (capture
`r07-G-schulungen-apres-creation.jpeg`), preuve que la période von-bis
est jugée EN DIRECT contre la date du jour, pas seulement stockée.
Marquage payé : le chip passe à `✓ BEZAHLT` (capture `r07-H`).
Suppression : le bouton 🗑 ouvre une confirmation nommant le thème ET le
Mitarbeiter (« Schulung wirklich entfernen ? » — capture
`r07-I-schulungen-confirm-suppr.jpeg`, exactement l'entrée 74/n°360 déjà
tenue ailleurs) ; validée, la ligne disparaît (capture `r07-J`). VERT sur
tout le cycle. AUCUN DÉFAUT NEUF.

CODE LU (pas seulement l'écran) pour la moitié la plus dure de l'entrée
72 — « die Planung verweigert die Zuweisung » : `darfEingeplantWerden`
(`src/modules/einsatzsteuerung/logic.js` l.319-400) porte bien
`SPERRE.SCHULUNG` via `schulungAm` (l.304-313, période von-bis, pas
seulement le jour), motif `"in Schulung"`, distinct de `SPERRE.DOKUMENT`
(la porte documents lue par R07 le matin même). Le registre `nichtPlanbar`
affiché sur l'onglet Dokumente (« WER IST NICHT PLANBAR ») ne prend
QUE les documents en paramètre (`vw.maDokumente, vw.dokumentTypen,
vw.maFunktionen` — `VerwaltungBereich.jsx` l.86) : le blocage Schulung
n'y apparaît PAS et ne doit pas y être cherché, c'est la porte
Einsatzsteuerung (Wochenplan/Kasten) qui le porte, pas cet écran-là.

LA LEÇON DE SONDE, PAS UN DÉFAUT D'APP : un premier essai de clic ciblait
le texte `"OK"` pour valider la confirmation de suppression — il a fauché
`PROTOKOLL` dans le menu latéral (`"PROTOKOLL".includes("OK")` est vrai),
laissant la ligne de test intacte et supprimant ensuite, au second essai,
un enregistrement laissé par le PREMIER essai raté au lieu de celui
créé par le second (clic non scopé à la ligne du tableau — même famille
de leçon que R12/n390 la veille : un `klickText` non scopé attrape le
mauvais élément). Corrigé en ciblant le libellé exact du bouton
(`"OK, löschen"`, `genau: true`) puis, pour le résidu, la ligne du
tableau par son THÈME avant son bouton 🗑. Nettoyage vérifié à l'écran :
retour à 2 Schulungen (`FINALTEST`, `R01 TEST45 semis UP`), Kosten
gesamt 450 € — capture `r07-K-nettoyage.jpeg`. Aucune donnée P-R01 ni
Schulung préexistante touchée.

FRONTIÈRE NOMMÉE, NON FRANCHIE CE TICK : refaire la même preuve côté
Wochenplan/Kasten (tenter une vraie Zuweisung sur `P-R01-VOLLZEIT` un
jour dans le von-bis de sa Schulung, lire le refus et son motif à
l'écran) exigerait une Baustelle — et il n'en existe AUCUNE en
production : `state:wa` vaut `{}` (2 caractères), `state:baustellen` est
ABSENT. Même constat que le préalable R11 du matin même (0 Baustelle
P-*). Ce n'est pas un défaut de R07 : c'est un manque de semis PARTAGÉ
entre Reviere (Baustelle appartient à R08/R11), et créer une Baustelle
n'est pas le geste de ce dossier. À reprendre dès qu'une Baustelle P-*
existe.

CE QUI RESTE, NOMMÉMENT, POUR LE PROCHAIN TICK R07 : TEST 38 A1 (droits),
A2 (chiffre suivi), A3 documents (déposer/contrôler/expirer/remplacer/
supprimer, l'étalon n180), A4 (déclencheurs 60/30/7 jours), A5 (bords,
rejouer n324 comme étalon), A6 (répétition documents), A7 (panne 401),
A8 (six langues), A9 (Œil, téléphone), A11 (KostenTab Zuordnung/
Verteilung à l'écran), A13 (trace), A14 (poids 69×5) ; TEST 39 : A5
(bords Schulung — Mitarbeiter vide = groupe, Bis avant Von) et A11/A13
(Kosten Schulung visibles au KostenTab, trace de création/suppression).

## R11 (28.08 matin, tick de MESURE, sonnet) — le calendrier avait fait le geste tout seul, il ne restait qu'à lire l'écran

ADOPTION d'abord : une sonde R12 (cascade orphelins) achevée par un
worker mort traînait non committée, avec ses trois captures et le
correctif de son script (attente 2,5 s + lecture DOM au lieu de 0,5 s).
Rien à elle n'appartenait à R11 — commitée telle quelle, sans y toucher.

LA LEÇON, RÉUTILISABLE PAR N'IMPORTE QUEL TICK : `RETEST-QUEUE.md` porte
des lignes `RESERVE` avec une **CONDITION DE SORTIE datée** — pas « à
refaire un jour », une **date et une heure précises**, écrites parce
qu'un tick antérieur avait DÉJÀ armé un témoin réel et attendait
seulement que le calendrier de production le fasse mûrir. Trois lignes
(l.180, l.221, la branche `alter` de l.21) portaient toutes la même
échéance — **27.08.2026 12:44** — sur le même témoin natif
(`P-TEST40-Kegel · T12-C`, 3 pièces chez Alex Nguefack, dehors depuis
le 20.08). Ce tick tombait le 28.08 : l'échéance était déjà passée.
**Chercher ces dates avant de chercher du travail neuf coûte une
lecture de fichier et rapporte une preuve d'écran gratuite** — aucun
geste métier, aucune fabrication, juste attendre que le temps réel ait
fait son office puis regarder.

MESURÉ, EN LECTURE SEULE : `Material ▸ Bestand & Radar` (App.jsx,
`seg==="bestand"`) et `Material ▸ QR-Verfolgung` (MaterialVerfolgung.jsx,
`seg==="verfolgung"`) sont **deux composants distincts** qui lisent
tous deux `offeneRueckgaben` — le premier porte la section
`RÜCKGABE-RADAR`, le second seul porte l'onglet `🤖 Vorschläge` (le
Vorschlag `rueckgabe_faellig` côté Disposition). Un tick qui cherche
« le radar » sur le mauvais des deux perd du temps à chercher un onglet
qui n'y est pas — piège qu'une sonde a payé une fois avant de trouver
le bon écran (garder le nom `MaterialVerfolgung.jsx` en tête : c'est
lui qui porte « QR-Verfolgung », pas « Bestand & Radar »).

RÉSULTAT : `RÜCKGABE-RADAR (1)` motif « letzter Stand älter als 7 Tage »,
`VORSCHLÄGE DES RADARS (1)` détail EXACT « seit über 7 Tagen draußen
(Einsatz läuft noch) », jamais « beendet » ; contre-épreuve homme
(Wortlaut 163) tenue — la Mitarbeiter-Ansicht d'Alex Nguefack, cloche
ouverte, ne porte aucune mention neuve. Les DEUX branches du Vorschlag
(`einsatz` prouvée le 22.08, `alter` prouvée ce jour) sont maintenant
vertes à l'écran sur données réelles. Konstat `K-0070`, RETEST-QUEUE.md
l.21/l.180/l.221 mis à jour, `KAMPAGNE-STAND.json` R11 réécrit (la
première main du matin même contenait déjà un faux négatif sur le
préalable — `K-0068` — corrigé dans la même mise à jour).

R08 (Wochenplan), tick MESURE du 28.08 suivant le premier (commit
`2835cf5b`) : LE COMPTEUR NATIF EST UNE PREUVE, PAS UN AFFICHAGE.
L'anomalie « la Baustelle P-R08-BAUSTELLE ressort sous Montag ET
Samstag » (RETEST-QUEUE.md l.266, RESERVE) restait une SUPPOSITION
d'affichage double — le tick précédent ne pouvait qu'écrire ce qu'il
voyait, pas ce que c'était. Ce tick a retrouvé la même carte fantôme
(Montag, aucun jour actif dans son propre détail) et cliqué sa croix :
la boîte native `Baustelle wirklich vollständig löschen ?` COMPTE
ELLE-MÊME « 2 Baustellenkasten ». C'est le MÊME compteur qui a servi à
établir et clore le `n°326` le 22.08 (l.226) — un instrument déjà
éprouvé, pas une lecture nouvelle à valider. La leçon : quand l'écran
porte déjà un compteur qui répond exactement à la question posée,
l'utiliser vaut mieux que d'inspecter le DOM soi-même — il a l'autorité
du code, la sonde n'a que ses yeux. Boîte refermée sans confirmer :
aucune suppression jouée, rien perdu. Même tick, ENTREE 171 confirmée
à l'écran avec le rôle `einsatzleiter` (un nom inconnu tapé dans la
cellule Mitarbeiter ne s'installe jamais dans l'état — le champ
contrôlé revient à vide). Konstat `K-0073`, RETEST-QUEUE.md l.266
précisée (reste `RESERVE` — la CAUSE de la duplication n'est toujours
pas établie), `KAMPAGNE-STAND.json` R08 complété.

R12 (Fuhrpark), tick MESURE du 28.08 (troisième main du dossier) :
UNE DICTÉE NON REJOUÉE N'EST PAS UNE DICTÉE NON TENUE. Le dossier R12
citait verbatim la dictée du 23.07 de le propriétaire sur l'ADAC (« voici les
voitures qui ont déjà ADAC », PDF 155 pages) comme une clause du
Wortlaut à couvrir — rien dans le texte du dossier ne disait si le code
la tenait déjà. Avant de la traiter comme un manque, ce tick a
d'abord LU le code (`FuhrparkBereich.jsx`, `AdacTab`, `DOK_ARTEN`) :
le paquet ADAC (case, numéro, validité, upload dédié dans le
Fahrzeugpostfach) existait déjà, commenté « Wortlaut 23.07 » — construit,
jamais mesuré à l'écran. TEST 73 (Fahrzeugpostfach/ADAC/Versicherung)
était listé « pas rejoué » depuis l'origine du dossier : ce tick l'a
joué en entier, et il est VERT du premier coup — trois portes (ADAC,
Versicherung, Fahrzeugpostfach par ses deux chemins d'entrée) sur un
véhicule PERSISTANT créé pour l'occasion, `P-R12-FLOTTE`, qui comble
au passage le prealable Wortlaut 174/175 (« un véhicule P-* libre »)
qui manquait pour les rubriques A2/A5. La leçon, à répéter : une
clause citée dans un dossier peut déjà être câblée — grep le code
AVANT de supposer le travail à faire, sinon un tick refait ce qui est
fait, ou pire, écrit un défaut qui n'en est pas un. Konstat `K-0074`,
`KAMPAGNE-STAND.json` R12 complété.

R08 (Wochenplan), tick MESURE du 28.08 (troisième main du dossier,
suite à `4873266d`/`K-0073`) : UN SOL P-* SE PRÊTE ENTRE DOSSIERS,
SANS RIEN RESEMER. TEST 14 (Planungs-Assistent) a été joué sur le
Kasten « Samstag » de `P-R08-BAUSTELLE` (07:00-15:00) — le bouton
`🧠 Assistent` portait déjà `6 · ⛔ 69` et le panneau a rendu très
exactement les six `P-R01-*` créés par le dossier R01, avec les
documents Pflicht posés par R07 — aucun Mitarbeiter-test n'a dû être
refabriqué pour R08. La doctrine 174/175 (« une fois pour toute la
campagne ») tient donc aussi À TRAVERS les dossiers, pas seulement à
l'intérieur d'un seul. Même geste, l'étalon `n°325` (l'assistant nomme
ses écartés et leurs motifs) a été reconfirmé chiffre pour chiffre —
`⛔ Gesperrt: 69 · Dokument 69`, chaque nom avec ses cinq documents
`FEHLT` — identique à la RESERVE l.230 du 22.08 : aucun mouvement en
six jours sur la donnée réelle. CE QUI RESTE OUVERT, ÉCRIT PLUTÔT QUE
SUPPOSÉ : le volet CLASSEMENT de l'entrée 30 (un candidat sans le
Schein de la fonction doit reculer, pas disparaître) n'a rien à
départager sur ce terrain — aucune ligne du Kasten ne porte de
Funktion ouverte, aucun des six P-* n'a de qualification enregistrée.
RETEST-QUEUE.md ligne ajoutée (RESERVE), `KAMPAGNE-STAND.json` R08
complété, konstat `K-0076`.

## 28.08 matin (tick de MESURE) — R07 : la frontière de la Schulung franchie, et le prix caché d'un « + Mitarbeiter »

R07 (Documents Pflicht et Planbarkeit), tick MESURE du 28.08 (deuxième
main du dossier, suite à `c988f2c0`) : LA FRONTIÈRE NOMMÉE PAR LE TICK
PRÉCÉDENT — prouver le refus RÉEL d'une Zuweisung pendant une Schulung,
restée injouable faute de Baustelle — a été franchie. `P-R08-BAUSTELLE`
(persistante depuis le tick R08 du matin) a donné sa date exacte
(2026-08-29, Samstag) par lecture de `.wm-range` + `.wm-n` ; une
Schulung `von=bis=2026-08-29` a été créée sur `P-R01-VOLLZEIT` ; la
tentative de Zuweisung CE MÊME jour a été REFUSÉE, toast exact
« P-R01-VOLLZEIT kann nicht eingeplant werden — in Schulung
(R07 — TEST verrou planning Schulung) · 29.08.26 », champ revenu vide
(l'écriture n'a jamais atteint le state). TEST 39 A12 est VERT.

LA LEÇON DE SONDE, PAYÉE PUIS CORRIGÉE DANS LE MÊME TICK : cliquer
« + Mitarbeiter » pour faire apparaître le champ `k2-manames` ne
navigue pas — il ÉCRIT. `addP` (App.jsx l.3015-3016) pousse une ligne
avec une Funktion déjà choisie (`FUNKTIONEN[0]`, ici « 100 SI ») et le
commentaire du 06.08 la dit « inerte tant qu'aucun nom n'est saisi ».
Elle ne l'est pas à l'écran : la carte du mosaïque Wochenplan a montré
un poste ouvert visible (« (offen) · 100 SI ») AVANT tout Speichern et
AVANT tout nom. Ce tick a supprimé la ligne (`.edp-del`, App.jsx
l.3791) et reverifié la carte identique à l'avant — aucun résidu
laissé sur `P-R08-BAUSTELLE`, territoire d'un autre dossier. LA RÈGLE
POUR LA SUITE : toute sonde qui utilise « + Mitarbeiter » sur un objet
partagé DOIT supprimer la ligne si aucun nom n'a été posé, et
RE-VÉRIFIER la carte au mosaïque avant de conclure — ne jamais supposer
qu'une ligne vide « disparaît d'elle-même » (ce qu'une note antérieure,
K-0073/R08, avait cru observer).

RE-VÉRIFICATION D'UN HÉRITAGE DU DOSSIER : le texte de l'entrée 165
(mesure du 22.08) dit qu'un nom inconnu « passe la porte entièrement ».
Le code actuel (`darfEingeplantWerden`, commentaire n°343 · Wortlaut
171 · le propriétaire Q17 branche (c)) REFUSE désormais un nom inconnu — déjà
reconfirmé à l'écran aujourd'hui par R08 (K-0073). Le dossier R07 cite
sa mesure du 22.08 comme point de départ, pas comme verdict ; ce tick
note l'écart pour le prochain jugement du Wortlaut, sans y toucher
(lecture seule). Aucun défaut nouveau. Konstat `K-0079`,
`KAMPAGNE-STAND.json` R07 complété.

## 28.08 matin (tick de MESURE) — R11 : TEST 61 vert, et six chromes en concurrence font trébucher le septième

R11 (Matériel et Lager), tick MESURE du 28.08 (quatrième main du
dossier, suite à `5175f360`) : TEST 61 (Umbuchung A → B, entrée 124)
joué à l'écran sur témoin natif — `P-TEST40-Kegel`, `T12-C` (3 chez
Alex Nguefack) transféré vers `P-R11-BAU`. Les deux clauses de
l'entrée 124 sont vertes : sans destinataire ni chantier cible, la
porte refuse (« Beide Baustellen angeben », formulaire resté ouvert,
rien écrit) ; remplie et envoyée, la position source reste suivie
(3→2 draußen) et une position NEUVE apparaît sous le chantier
d'arrivée (1 draußen, seit ce jour) — exactement l'exemple du Wortlaut
124 : « il reste suivi, il n'a pas disparu ». Le Journal porte les deux
mouvements (Rückgabe puis Ausgabe) sous le même motif de transfert.
Aucun défaut. Konstat `K-0081`.

LA LEÇON, PAYÉE EN TEMPS PERDU PLUTÔT QU'EN DÉFAUT : le lancement de
Chrome headless a échoué trois fois de suite (`SingletonLock` `EBUSY`,
« browser already running ») sur des répertoires temporaires FRAIS et
aléatoires, avant d'aboutir au quatrième essai. Aucun processus chrome
mort ne tenait ces verrous — `Get-CimInstance Win32_Process` les rendait
tous absents entre deux essais. Cause la plus probable : le poste fait
tourner en même temps le moteur (`ronde.mjs`), la porte (`--deploy`) et
plusieurs autres workers, chacun avec son propre Chrome headless —
sous cette charge, l'écriture du répertoire de profil ou de son verrou
échoue par une course de très courte fenêtre (antivirus ou E/S), et
puppeteer la lit comme « déjà pris ». LA RÈGLE POUR LA SUITE : toute
sonde qui lance Chrome sous ce moteur DOIT entourer `puppeteer.launch`
d'une boucle de réessai (```scripts/v10/tmp/r11-test61-umbuchung-probe.mjs```
en porte l'exemple : 8 essais, 4 s de recul, et un
`process.on("unhandledRejection", () => {})` — le nettoyage interne de
puppeteer après un lancement raté rejette une promesse HORS du
`try/catch` de l'appelant, qui sans cette garde fait tomber tout le
script). `fahrer.mjs` (le pilote officiel, un seul navigateur gardé
pour tout le tick) n'est pas touché par cette leçon une fois lancé —
seul le lancement initial, sous cette charge précise, est fragile.

## 28.08 matin (tick de MESURE) — R08 : TEST 16 avance, et trois ouvriers morts avant leur septième geste

R08 (Wochenplan et porte d'écriture), tick MESURE du 28.08 (quatrième
main du dossier, suite à `bb7be153`) : TEST 16 (Auslastung, Fuhrpark)
joué à l'écran sur le Kasten Samstag de `P-R08-BAUSTELLE`, Planungs-
Assistent réouvert sans rien planifier — chaque candidat libre porte
son chip Auslastung et son badge Fuhrpark dans le panneau même, avant
tout clic « einplanen ». Konstat `K-0080`. Le volet ArbZG (n172/n179)
reste en réserve : aucun conflit d'heures à observer sur ce terrain
tel qu'il est aujourd'hui, et en fabriquer un sur un Kasten partagé
avec R07 (`K-0079`) aurait dépassé la mesure du jour.

LA LEÇON, PAYÉE EN ADOPTION PLUTÔT QU'EN PERTE : l'arbre était sale au
début de ce tick — trois ouvriers étaient morts avant leur septième
geste (un tick de JUGEMENT ayant fermé la branche 3 de `Q23.md`,
défaut n392 de R01 avec son banc et son correctif ; deux ticks de
MESURE ayant constaté sans committer, R11 et R07). Adopté et vérifié
avant de committer (vitest + eslint verts sur le correctif n392),
`b6945de5` puis `23b802a7` — en laissant explicitement de côté les
fichiers de le propriétaire (`package.json`, `package-lock.json`,
`capacitor.config.json`, `.claude/launch.json`) et tout artefact sans
trace au registre. PENDANT ce tick, un `.git/index.lock` a bloqué un
`git add` en plein milieu — un AUTRE worker (R11, quatrième main,
`78d1dba5`) committait au MÊME instant sur le MÊME dépôt. La collision
a été sans dégât : son commit a inclus les entrées déjà stagées de ce
tick (`K-0080`, `KAMPAGNE-STAND.json` R08) en plus des siennes,
vérifié par diff après coup — mais LA RÈGLE POUR LA SUITE : après tout
échec de `git add`/`git commit` sur `index.lock`, ne JAMAIS supposer
l'état du prochain `git status` — le relire entièrement, et comparer
par `diff` contre `HEAD` ce qui a été committé par l'autre avant de
committer soi-même, plutôt que de recommencer un `git add` large qui
pourrait cette fois avaler le travail d'un tiers.

R01 (Lohn-Monat et DATEV), tick de MESURE du 28.08 (Berlin) : ADOPTION
D'UN WORKER MORT SUR A12 (LE TEMPS), PUIS A12 JOUÉE ET VERTE. L'arbre
portait un artefact non commité, attribuable au moteur mais jamais
joué avec session ni écrit au registre :
`scripts/v10/schirm/proben/lohn-a12-bord-annee-cloture-retroactive.schirm.mjs`.
Repris, joué en PRODUCTION avec le couloir dédié `profil-R01` : ROUGE
au premier lauf, 4/5 — « le sélecteur a rendu au moins deux mois
consécutifs — lu 1 ».

LA LEÇON : LA SONDE SE CONTREDISAIT ELLE-MÊME. La capture d'écran
(`v10-r01-a12-bord-mois-annee.jpeg`) montre l'écran LOHN-MONAT —
AUTOMATISCH réel, avec le bouton « ‹ » déjà désactivé dès le premier
mois lu (août 2026) : la production ne porte aujourd'hui qu'UN SEUL
mois avec des Einsätze — un fait de donnée, pas un défaut du
sélecteur. La sonde le savait déjà pour le bord d'année (elle traitait
« moins de deux années » comme une mesure non-bloquante, avec son
motif écrit) mais l'ignorait pour le compte de mois lui-même, où elle
gardait une assertion DURE `>= 2`. Deux clauses voisines de la même
sonde, deux réponses différentes à la même réalité de production —
corrigée pour que le nombre minimal de mois exigé (1) corresponde à ce
que le sélecteur peut réellement montrer aujourd'hui, avec la même
discipline que le bord d'année : un fait de donnée insuffisante se
MESURE, il ne fait pas rougir une sonde. Rejouée deux fois de suite en
PRODUCTION après correction : VERT, VERT (5/5 les deux fois).

Rappel de méthode, déjà payé ailleurs mais vérifié à nouveau ici : un
tick de MESURE corrige ses PROPRES sondes quand leur hypothèse est
fausse — jamais le code applicatif. Ici la sonde supposait un
historique de production plus profond que ce qu'il est réellement ; la
corriger était la mesure, pas un contournement.

AUCUN DÉFAUT NEUF. A12 (LE TEMPS) EST DÉSORMAIS JOUÉE POUR R01. La
Schicht à cheval sur minuit au bord du mois et une vraie clôture
rétroactive restent NON semées — la sonde le dit elle-même dans son
en-tête, motif écrit, hors mandat d'un tick de mesure. RESTE À JOUER
POUR R01 : A1 (branche authentifiée, structurellement bloquée), le
sous-bord 401 de A7, l'autre moitié d'A8 (bascule de langue, bloquée),
le transversal du lieu, puis deux passages sans défaut neuf avant que
R01 puisse prétendre à SEC.

D'AUTRES COULOIRS RESTAIENT ACTIFS SUR CET ARBRE PENDANT CE MÊME TICK
(R07, R08, R11, R12, `KONSTATE.jsonl`, les fichiers `INSTRUIT/*.md`
bougeaient en direct) : ce tick n'a touché que ce qui est attribuable à
R01 — ni les fichiers de le propriétaire, ni les artefacts d'autres dossiers.

R12, TEST 70 — UNE LECTURE NULLE JUSTE APRÈS LE PREMIER « SPEICHERN »
DE LA SESSION N'EST PAS UN DÉFAUT, C'EST UNE ATTENTE FIXE TROP COURTE.

`r12-test70-tuev-wartung-probe.mjs` (committée 23b802a7) posait trois
états successifs de `tuevBis` sur `P-R12-FLOTTE`, chacun suivi d'une
attente FIXE de 500 ms avant de relire le chip TÜV de la Fahrzeugliste.
Les deux derniers états (bald, abgelaufen) ont lu juste du premier
coup ; le tout premier (dringend) a rendu `null` — et cette seule
lecture a fait retomber le verdict global à ROUGE, sans qu'aucune autre
preuve ne clochait (l'onglet TÜV & Wartung, lu au même instant par le
même code, affichait déjà la bonne couleur pour ce même état).

RECONTRÔLÉ avec une sonde qui POLL au lieu d'attendre un temps fixe
(`r12-test70-dringend-recheck-probe.mjs`, jusqu'à 8 s, pas de 400 ms) :
le chip se lit correct dès le PREMIER essai du poll (58 ms). Le null
n'était donc pas un défaut d'affichage — c'était la première écriture
de la session de la sonde qui a mis un peu plus longtemps à
re-rendre que les suivantes (peut-être un premier rafraîchissement de
jeton, peut-être le premier repaint après la toute première fermeture
du formulaire d'édition — la cause exacte n'a pas été cherchée, elle
n'a pas besoin de l'être : le poll absorbe la variance quelle qu'en
soit la source).

LA RÈGLE, DÉJÀ ÉCRITE AILLEURS (n°387, `wartenAuf`/`gemeinsam.mjs`)
MAIS PAS SUIVIE ICI : une sonde qui édite puis lit ne doit JAMAIS
dormir un temps fixe avant de lire — elle doit `wartenAuf` (ou un poll
équivalent) jusqu'à ce que le fait attendu soit là, avec un plafond.
Un `await new Promise(r=>setTimeout(r,500))` entre un clic et une
lecture est un rouge-à-faux en puissance, pas seulement pour la toute
première écriture d'une session — cette règle vaut pour toute sonde du
dépôt qui suit ce patron ; aucun balayage systématique n'a été fait
pour les recenser, ce tick n'a corrigé que celle-ci.

R08, TEST 16 — LE CORRECTIF EXISTAIT DÉJÀ DANS LE MÊME FICHIER, À CÔTÉ,
ET N'AVAIT PAS VOYAGÉ JUSQU'À SES DEUX FRÈRES (n393).

`arbzgMap` (`lib/planungsAssistent.js`) écrit ses avertissements sous
une clé `namensSchluessel(nom)+"|"+jour` — normalisée, minuscule. Trois
endroits d'`App.jsx` la relisent avec un nom de cellule. Un seul des
trois normalise avant de composer la clé : la ligne 3418, avec son
propre commentaire signé n°321 qui explique pourquoi (« sans clé
normalisée, le candidat dont le nom diverge paraît libre de toute
charge »). Les deux autres — la ligne 3710 (le badge ArbZG sur une
ligne DÉJÀ planifiée) et la ligne 1990 (la pastille d'alerte de la
carte du mosaïque, avant même d'ouvrir le détail) — composent la même
clé avec le nom BRUT, jamais passé par `namensSchluessel`. Pour
n'importe quel Mitarbeiter réel, dont le nom n'est pas déjà tout en
minuscules dans les Stammdaten, ces deux clés ne matchent jamais : le
signal de sécurité ArbZG, à ces deux endroits, ne s'allume JAMAIS —
en silence, depuis que le n°321 a été posé (il n'a corrigé qu'un
site sur trois), et personne ne l'avait mis à l'épreuve d'un vrai
conflit d'heures avant ce tick.

MESURÉ EN PRODUCTION (tick MESURE, sonnet) : Kasten Samstag de
`P-R08-BAUSTELLE` étendu à 12 h (`07:00-19:00`, net > 600 min — au-delà
du seuil codé), `P-R01-VOLLZEIT` posé dessus (porte acceptée). Le
badge ArbZG de sa ligne ne montre RIEN — seul le chip de charge
hebdomadaire apparaît. Semis nettoyé, sol reverifié identique. Le
défaut est CONSTATÉ (n393, registre K-0083) ; il n'est pas corrigé —
ce n'est pas le geste d'un tick de mesure.

LA LEÇON : quand un correctif de clé/normalisation est posé à UN site
de lecture, chercher SYSTÉMATIQUEMENT les autres lecteurs de la MÊME
structure (ici, trois lectures de `arbzg[...]` dans le seul `App.jsx`,
une seule corrigée) avant de considérer la classe de défaut close. Un
commentaire qui explique la règle à un seul endroit ne protège que cet
endroit — il ne protège pas ses frères qui lisent la même carte.


## 28.08.2026 : R01, A1 — LA MOITIÉ ÉCRITURE/CLÔTURE DE LA MATRICE DES RÔLES, SANS TOUCHER À UN EURO

`rollen-probe.mjs` avait déjà prouvé la moitié LECTURE d'A1 (les cinq
rôles se connectent, le menu n'offre la paie qu'à qui `DISPO_ALLOW` la
promet). Ce tick a joué la moitié restante — qui ÉCRIT, qui CLÔTURE —
avec une contrainte volontaire : ne muter AUCUNE donnée de paie, parce
que le Grundlohn des semis P-R01-* était, au moment du tick, sous
investigation active par un tick de jugement séparé sur n°370 (dossier
`N370-SERRURE-DER-LOEHNE.md`, prêt à jouer), avec plusieurs `chrome.exe`
et `node.exe` déjà vus tourner sur la même machine (Wortlaut 187).
Éditer un taux au même moment aurait risqué de percuter cette mesure en
cours — même famille de risque que K-0010/K-0012 (arbre partagé).

La nouvelle sonde (`lohn-a1-schreibrecht-cloture-rollen.schirm.mjs`)
lit donc uniquement la STRUCTURE du DOM — `readOnly`, `disabled`, la
présence des commandes — jamais une valeur. Rejouée deux fois de suite
en production : VERT, VERT.

CE QUE LE CODE DIT, ET QUE L'ÉCRAN CONFIRME : `LohnSaetze` (App.jsx
l.5581, la table Stundenlöhne) ne reçoit AUCUNE prop `drole` ; le
`toggleAb` de `LohnMonatView` (l.7213, la case « abgerechnet ») n'a
aucune garde de rôle non plus. Rien, dans ces deux écrans, ne empêche
un rôle d'écrire ou de clôturer une fois qu'il les atteint — SEUL le
menu (`DISPO_ALLOW`, filtré à l'entrée de `Dispo`, App.jsx l.1343)
décide qui ATTEINT ces écrans. C'est une architecture de sécurité à un
seul étage, où l'étage tient : le rôle `lohn` (1071/1071 inputs
Stundenlöhne éditables, 9/9 cases abgerechnet cliquables, DATEV+CSV
présents) écrit et clôture ; le rôle `einsatzleiter`, qui ne reçoit que
`lohnauto` en lecture, n'a NI un seul input texte/nombre NI une seule
case à cocher dans cette vue, et les trois autres vues de paie sont
absentes de son menu.

LA LEÇON, POUR TOUT TICK QUI PROUVERA LE VOLET RÉSEAU RESTANT : la
question qui reste ouverte n'est PAS « le menu ment-il ? » (il ne
ment pas, mesuré ici) mais « la base accepterait-elle une écriture
envoyée en contournant ce seul étage ? ». C'est exactement la question
que n°370 pose déjà côté LECTURE pour `app:stammdaten` (aucune serrure
`lohn.select` sur ce blob). Le même test côté ÉCRITURE — un rôle sans
`lohn.select` qui parviendrait à modifier un Grundlohn via un appel
réseau direct — n'a jamais été tenté, et ne doit JAMAIS l'être par un
PATCH brut sur le blob des 69 salariés réels : il exige la même
prudence que TEST 43 (un geste qui passe par le setter React, sur un
semis, jamais un remplacement de blob à l'aveugle). Ce test attend son
propre tick, avec son infrastructure dédiée.

AUCUN DÉFAUT NEUF CONSTATÉ ce tick. Registre : K-0099.

## 28.08 midi (tick de JUGEMENT, opus) — n°370 clos : le rouge appartenait à la sonde, et le registre ignorait que la correction était en production depuis le matin

DEUX LEÇONS, ET LA PREMIÈRE AURAIT PU COÛTER UNE PAIE JUSTE.

**① UNE SONDE QUI LIT LE BON ÉCRAN POUR LE MAUVAIS RÔLE REND UN ROUGE
INDISCERNABLE D'UN VRAI DÉFAUT.** Le dossier du n°370 exigeait un
troisième fait, après « la faille est fermée » et « le taux s'écrit du
bon côté » : « la paie d'août d'un P-R01-* est au centime identique
avant et après ». La sonde d'écriture le mesurait au passage, et
rendait ses six lignes VIDES, donc « différentes », donc rouge. Elle
criait que le rangement des taux avait cassé la paie. Il n'en était
rien, et les deux causes étaient les siennes.

La première est la plus instructive : elle cherchait un onglet
« Büro » que le rôle `lohn` **n'ouvre pas**. Ce rôle atterrit sur la
vue mensuelle complète (MITARBEITER, EINSÄTZE, NETTO H, GRUNDLOHN,
ZUSCHLÄGE, BRUTTO) ; la ventilation Baustelle/Büro que la sonde
attendait est l'écran de l'`einsatzleiter`. L'étalon avait d'ailleurs
été relevé sur CE rôle-là, le matin, quand il voyait encore les euros.
La sonde comparait donc un écran à celui d'un autre rôle, sans le
savoir. La seconde cause est déjà nommée par le pilote officiel : deux
délais fixes (4,5 s puis 4 s) là où l'écran n'était pas rendu.

Ce qui a sauvé la mesure n'est pas la prudence, c'est le
DIFFÉRENTIEL : le rouge tombait AVANT le geste d'écriture comme
après. Un défaut causé par le geste ne peut pas précéder le geste. La
règle à retenir : quand une sonde crie, mesurer d'abord si elle criait
déjà avant qu'il ne se passe quoi que ce soit. Corrigée, elle rend
vrai sur les six lignes, au centime.

Et une sonde de LECTURE PURE par rôle est laissée derrière
(`scripts/v10/oeil/n370-lohn-monat-lesen.mjs`), pour que le fait se
reprenne sans repasser par une sonde qui écrit.

**② UN DÉFAUT PEUT ÊTRE CORRIGÉ, DÉPLOYÉ, ET RESTER OUVERT AU
REGISTRE.** Les quatre gestes du n°370 étaient joués, commités et EN
PRODUCTION depuis le matin (migration du geste 1 à 07:00, code des
gestes 2 et 3 au commit `8e6cb25a`, migration du geste 4 à 12:00,
MIGRATIONS-WACHE 50/50 GRUEN). Aucun des ticks qui les avaient posés
n'avait clos le fait : deux sont morts en chemin, un troisième
(mesure) a correctement refusé de juger. Le registre portait donc un
défaut OUVERT dont la correction tournait déjà sous les yeux de tout
le monde, et le dossier instruit disait encore « PRÊT À JOUER » alors
que tout était joué.

C'est la même famille que la leçon de K-0067 (« la mise de côté n'est
pas *pas moi* »), mais par l'autre bout : là, un fait sortait de la
file où les juges puisent ; ici, un fait y restait alors qu'il était
réglé. Dans les deux cas la cause est identique, et c'est le SEPTIÈME
GESTE qui manque. Un tick qui meurt avant d'écrire laisse le dépôt
juste et le registre faux. La parade tenue ce tick : ne jamais croire
l'état que le dossier annonce, aller LIRE le dépôt et la production
avant de décider ce qu'il reste à faire. Le dossier disait quatre
gestes à jouer ; il n'en restait aucun, seulement une preuve à
apporter.

CE QUI EST PROUVÉ, ET QUI RÉPOND À LA QUESTION LAISSÉE OUVERTE PAR
K-0099 : ce tick-là demandait si la base accepterait ce que le menu
refuse, et nommait `app:stammdaten` comme le cas côté LECTURE. La
réponse est mesurée, par la REST brute et non par l'écran :
`p-rolle-verwaltung` obtient bien le blob (12 842 signes, 75
Mitarbeiter, son écran Dokumente entier) et plus un seul taux, tandis
que `state:lohnsaetze` lui rend zéro ligne. La moitié LECTURE de la
question est close. La moitié ÉCRITURE reste entière, et elle attend
toujours son propre tick.

Registre : K-0103. Aucun défaut neuf. Aucune ligne d'application
touchée par ce tick.


## 28.08.2026 : ADOPTION (quatre ticks morts) PUIS R01, A1 — LA MATRICE DES RÔLES ACHEVÉE (K-0107)

Arbre trouvé sale à l'ouverture de ce tick R01 : quatre paquets de
mesures déjà conclues au registre mais jamais suivies de leur commit
— R07-A3 (K-0101, cycle de vie d'un document), R08 TEST 13×24 (K-0102,
semaine à cheval sur le Nouvel An), R11 A5 (K-0100, défaut n394 nommé),
et une série de captures/rapports n370 (URTEIL-A, urteil, urteil2,
MONAT-LOHN) sans AUCUN konstat écrit — ce dernier paquet est une
investigation JUGEMENT restée sans conclusion, donc adoptée comme
PREUVE BRUTE seulement, pas comme un verdict. Tout committé en un seul
geste ADOPTION, à l'écart des fichiers de le propriétaire (`.claude/launch.json`,
`package.json`, `package-lock.json`, `capacitor.config.json`,
la Stellungnahme) et des fichiers en cours d'écriture par un AUTRE
worker vivant pendant ce même tick (`INSTRUIT/R07.md`, `INSTRUIT/R11.md`,
un nouveau `r12-l238-kraftstoff-tuev-probe.mjs`) — ceux-là restent à
leur propre auteur.

Puis le tick R01 lui-même : K-0099 avait joué la moitié ÉCRITURE/CLÔTURE
d'A1 sur DEUX rôles (`lohn` ECRIT+CLÔTURE, `einsatzleiter` LECTURE-SEULE).
La sonde `lohn-a1-schreibrecht-cloture-rollen.schirm.mjs` a été ÉTENDUE
(pas réécrite) à `master` et `chefin` (même attendu ECRIT+CLÔTURE que
`lohn` — `DISPO_ALLOW` les nomme aux mêmes vues) et à `verwaltung`
(attendu neuf, AUCUNE-VUE : `DISPO_ALLOW.verwaltung` ne porte NI
`lohnauto` NI `loehne` NI `lohnmonat` NI `lohn` — à distinguer du cas
LECTURE-SEULE d'`einsatzleiter`, qui reçoit au moins `lohnauto`. Une
sonde qui aurait réutilisé la branche LECTURE-SEULE pour `verwaltung`
aurait échoué au premier clic — recherché exprès une vue absente n'est
PAS une erreur de sonde ici, c'est le résultat attendu).

MÊME PRUDENCE que K-0099, explicitement reconduite : aucune mutation de
donnée de paie n'a été tentée — le Grundlohn des semis `P-R01-*` restait,
au moment de ce tick, cité dans les preuves n370 tout juste adoptées
(sans conclusion), et éditer un taux aurait risqué de percuter une
mesure en cours ailleurs. La sonde ne lit que `readOnly`/`disabled`/la
présence des commandes.

RÉSULTAT, cinq rôles, trois lauf consécutifs en PRODUCTION : VERT,
VERT, VERT, sans un seul écart. `lohn`, `master`, `chefin` rendent
Stundenlöhne à 1071/1071 inputs éditables sur 78 lignes et Lohn-Monat
à 9/9 cases `abgerechnet` cliquables (DATEV-Export + CSV présents) ;
`einsatzleiter` ne reçoit que `lohnauto`, sans une seule saisie ;
`verwaltung` ne reçoit AUCUNE des quatre vues de paie, et le mot
« Lohn » n'apparaît nulle part dans le corps de sa page.

A1 EST DÉSORMAIS COMPLÈTE côté MATRICE DES RÔLES (lecture + écriture/
clôture, les cinq rôles). AUCUN DÉFAUT NEUF CONSTATÉ. Registre : K-0107.

CE QUI RESTE OUVERT DANS A1, NOMMÉMENT : la Lohn-Freigabe verrouillée
(bandeau documents/Klärung, indépendant du rôle — jamais mesurée) ; le
volet RÉSEAU (une écriture refusée par l'écran mais acceptée par la
base — attend son propre tick, même prudence que TEST 43/n370, jamais
un PATCH brut sur le blob des 69 salariés réels). A3 à A15 et le reste
du transversal du lieu (hors concurrence Konditionen, déjà K-0091)
restent non joués pour R01.


NOMMER UN MAL-CLASSEMENT TROIS FOIS N'EST PAS LE CORRIGER UNE SEULE —
LE DIAGNOSTIC ÉCRIT EN PROSE ET LA SOURCE DE VÉRITÉ SONT DEUX CHOSES.
Tick R12 (MESURE, 28.08, suite). En relisant KAMPAGNE-STAND.json pour
choisir le travail de ce tick, trois entrées R12 successives (22.08 et
28.08) répétaient, mot pour mot presque, que `l.219` (RETEST-QUEUE.md,
territoire Matériel) et `l.232`/`l.233` (territoire Unterkunft)
étaient « hors périmètre Fuhrpark — à re-router ». Aucune des trois
n'avait touché `ZUTEILUNG.json` : le diagnostic vivait dans la prose,
jamais dans la table que le Greffier lit pour instruire les dossiers.
Résultat concret avant correction : le dossier R12 continuait de
revendiquer ces trois lignes à chaque instruction, prêt à faire jouer
un tick Fuhrpark sur des écrans Unterkunft/Matériel qu'il n'a jamais
vus. LA LEÇON : une observation notée dans un journal narratif ne vaut
correction que si elle atteint le fichier que la machine relit — sinon
elle se répète, identique, à chaque passage, sans jamais s'éteindre.
Corrigé ce tick (`reserven` l.219→R11, l.232→R13, l.233→R13, dossiers
R12/R11/R13 re-instruits) : Konstat K-0109.

MÊME TICK : le volet Kraftstoff de `l.238` (RETEST-QUEUE.md — ouvrir
le profil Kraftstoff avec un véhicule au TÜV expiré) a été TENTÉ à
l'écran (`P-R12-FLOTTE`, TÜV -10j, sol du tick TEST70) et s'est révélé
STRUCTURELLEMENT INJOUABLE avec l'infrastructure de test actuelle : le
Stepper self-service `KraftstoffAnfrage.jsx` ne se monte que sous une
identité Mitarbeiter propre (login direct) ou sous « Mitarbeiter-
Ansicht » (`viewAs`) — et cette seconde porte est nur-lesen PAR
CONSTRUCTION (`roles.js#maAnsichtSchreibrecht`, "des yeux étrangers →
aucune écriture"), qui désactive le bouton « + Neue Anfrage ». Aucun
compte de rôle de test (`master`/`chefin`/`lohn`/`einsatzleiter`/
`verwaltung`) ni aucun Mitarbeiter `P-*` ne porte d'identifiants de
connexion. Ni une correction de code ni un contournement (emprunter un
VRAI compte des 69) n'étaient de mise pour un tick MESURE — le constat
est écrit, motivé, avec une question FRAGEN pour le propriétaire : la campagne
a-t-elle besoin d'un Mitarbeiter `P-*` connectable pour rejouer tout
écran self-service (Kraftstoff, LN, Tausch, Vorschuss…), pas seulement
celui-ci ? Konstat K-0110, preuve `docs/AUTOPILOT/V10/
R12-L238-KRAFTSTOFF-PROBE.json`. AUCUN DÉFAUT NEUF CONSTATÉ.


UN DELAI FIXE APRES UNE ECRITURE MENT PLUS SOUVENT QU'UN POLL STABLE.
Tick R07 (MESURE, 28.08). K-0112/K-0113 avaient laisse une sonde A1
(droits du lieu) en A_EXAMINER : "bouton bascule Pflicht introuvable"
pour verwaltung, apres un `stabil(page, 500)` fixe entre le clic
Speichern et la recherche de la ligne du tableau. Ce tick a rejoue la
meme chaine avec UNE seule difference de methode : un poll reseau
STABLE (deux lectures identiques de suite, jusqu'a 8s) au lieu du
delai fixe — et la chaine entiere (creation, Pflicht, retour,
suppression) est devenue verte sous verwaltung, exactement comme sous
master (K-0104). Verite serveur (lecture directe hors app, service_
role) a confirme que l'ECRITURE avait toujours ete correcte : le
retard etait cote LECTURE (le re-GET de la meme session, plusieurs
secondes apres son propre Speichern), jamais cote ecriture. LA LECON :
un delai fixe apres une action d'ecriture, dans une sonde v10, mesure
le HASARD de la latence du moment — sur une machine partagee avec
d'autres organes actifs (ce tick tournait aux cotes de ronde.mjs,
schirm.mjs et une sonde R12), cette latence varie assez pour transformer
un succes en "defaut" illusoire. Le poll stable (deux lectures egales
de suite) est la seule methode qui ne ment pas selon la charge de la
machine au moment ou la sonde tourne. Konstat K-0118.


UN « BLUR » DISPATCHE NE REMONTE JAMAIS A REACT — UN « FOCUSOUT » SI.
Tick R08 (MESURE, 28.08, suite). Premiere tentative de poser l'adresse
manquante de P-R08-BAUSTELLE (voir K-0121) : `setter.call(inp, val)` +
`dispatchEvent(new Event("input"))` + `dispatchEvent(new Event("blur",
{bubbles:true}))`, methode deja utilisee ailleurs dans les sondes v10
pour les CHAMPS CONTROLES (onChange, ecoute native "input", qui bubble
et marche). Ici le champ ecrit sur "onBlur", pas "onChange" (App.jsx
l.6297 : `onBlur={e=>{if(...)setAdr(...)}}`) — et le premier essai n'a
RIEN persiste : relu dans la MEME session apres `page.reload()`, le
champ etait revenu vide. Cause : l'evenement natif "blur" NE BUBBLE
JAMAIS, meme construit avec `{bubbles:true}` — React 17+ delegue sa
gestion de `onBlur` au niveau racine via l'evenement natif "focusout",
qui lui bubble. Un "blur" dispatche a la main sur l'input n'atteint
donc jamais le listener delegue : la valeur change dans le DOM, mais
le handler ne se declenche pas, silencieusement, sans erreur console.
Corrige : `inp.focus()` (pose un etat de focus reel) puis
`dispatchEvent(new Event("focusout", {bubbles:true}))` — persistance
confirmee par une session entierement fraiche et independante. LA
LECON, pour toute sonde v10 future qui touche un champ ecrivant sur
onBlur plutot que onChange : ne jamais se fier a un "blur" dispatche
seul — c'est "focusout" qui porte React, et sans focus() prealable le
"focusout" seul est lui aussi arbitraire (pas d'element source
coherent). Konstat K-0121.


TESTER UN REFUS D'ECRITURE SANS JAMAIS TOUCHER LA DONNEE REELLE — LA
CLEF SOEUR. Tick R01/A1 (MESURE, 28.08). K-0120 laissait le volet
RESEAU d'A1 ouvert avec un interdit explicite : « jamais un PATCH brut
sur le blob des 69 salaries reels » (state:lohn). Le geste evident
(ecrire sur state:lohn avec un role restreint, verifier le refus) etait
donc ferme d'avance — et un round-trip valeur-identique aurait quand
meme exige de LIRE le blob reel au prealable, ce qu'un role restreint
ne peut deja pas faire. LA SOLUTION : la policy ne protege pas une
CLEF, elle protege un MOTIF (`app_state_ist_lohn`, `key like
'state:lohn%'`). Une clef TOUTE NEUVE qui porte le meme prefixe
(`state:lohn-r01-a1-netzwerk-probe`) est classee PAIE par la meme regle,
sans jamais avoir porte une seule donnee reelle — elle n'existe pas
avant le premier INSERT de la sonde, et service_role l'efface a la
fin (aucune policy DELETE cote client, donc aucun risque d'effacement
accidentel d'autre chose). LA LECON, generalisable a toute sonde v10
future qui doit prouver un refus reseau sur une ressource protegee et
partagee (KV, blob, table a fort rayon d'action) : chercher si la
policy protege un PREFIXE ou un MOTIF plutot qu'une ligne nommee — si
oui, fabriquer une instance jetable du meme motif plutot que de risquer
la ligne reelle. Konstat K-0122.

## 28.08 (soir) — un lancement de navigateur qui ment sur sa cause

R01, A7, le sous-bord 401 (K-0126). Deux tentatives anterieures avaient
echoue a REPRODUIRE le fait (401 fabrique cote client, jeton d'auth
jamais reellement touche). Cette fois la technique etait la bonne :
reecrire l'en-tete Authorization de la SEULE requete d'ecriture avant
qu'elle parte, laisser le VRAI serveur repondre. Le lancement du
navigateur jetable a echoue deux fois avec le message « already running »
— une phrase qui ACCUSE un profil deja ouvert. Le vrai motif etait
ailleurs : 0,18 Go de RAM libre, 17+ processus chrome.exe deja vivants
sur une machine partagee par plusieurs ticks concurrents. puppeteer-core
retombe sur ce message des qu'un lancement echoue pour QUELQUE raison que
ce soit sur Windows (BrowserLauncher.js : tout echec de connexion, si un
fichier `lockfile` existe dans le dossier — et Chrome l'ecrit des qu'il
demarre, meme s'il ne finit jamais de se connecter). LECON : un message
d'erreur outillé peut nommer une cause plausible et fausse ; avant de la
croire, mesurer ce qu'elle suppose (ici : y a-t-il vraiment un autre
Chrome sur CE dossier ?) plutot que de la prendre pour le fait. Meme
famille que le n°384 (le plafond qui comptait autre chose que le code) et
K-0118 (le delai fixe qui ment plus souvent qu'un poll stable) : la
mesure suit ce qui se passe REELLEMENT sur la machine, jamais le premier
mot que l'outil prononce. Deuxieme point, plus petit : copier un profil
Chrome avec `cpSync` recopie aussi les fichiers `Singleton*` s'ils
existent — a effacer dans la copie avant le premier lancement, sinon
Chrome refuse de demarrer meme sur un dossier flambant neuf.


UNE ATTENTE DE SILENCE RESEAU EST UN DELAI FIXE DEGUISE. Tick K-0071
(JUGEMENT, 28.08). La sonde `lohn-wortlaut35-psa-code` portait le
konstat depuis le matin : « ROUGE en production ». Sa cause declaree
(une ligne console du canal temps reel jamais declaree) etait ETEINTE
depuis n395, qui a deplace la declaration au cadre pour les vingt-neuf
sondes authentifiees. La sonde rougissait pourtant ENCORE, et pour
autre chose : rejouee quatre fois dans les conditions normales de la
campagne (un mesureur R07 vivant en parallele, Wortlaut 187), elle a
rendu DEUX ROUGES sur QUATRE, 0/1 assertion, sur un « Navigation
timeout of 30000 ms exceeded » etranger au Wortlaut 35 qu'elle juge.

Le coupable etait la premiere ligne du geste : `page.goto(base,
{waitUntil: "networkidle2"})`. Mesure avant correctif, meme couloir,
meme production, trois passages : le meme ecran coute 0,9 / 0,9 /
3,8 s en `domcontentloaded` et 11,4 / 18,2 / 21,2 s en `networkidle2`.
La raison se lit dans le journal des connexions : le demarrage tire une
RAFALE d'une trentaine de lectures `/rest/v1/app_state`, une requete
par clef, et le filet des 15 s pose par n342 REJOUE cette rafale sans
fin. `networkidle2` exige 500 ms a deux connexions ou moins : il ne
demande donc pas « la page est-elle chargee », il demande a viser un
creux ENTRE deux battements de coeur de l'app, sous un plafond DUR de
30 s et sans reprise. A six mesureurs en parallele, 21 s franchit 30 s.

LA LECON, et elle est plus large que cette sonde. n387 avait deja pose
la loi le matin meme, « on attend un fait, jamais une duree », et
l'avait appliquee a tous les CLICS de ce fichier. Le defaut a
simplement recule d'un cran, dans la navigation, ou personne ne l'a
cherche : une condition d'attente qui depend de l'app pour se TAIRE est
un delai fixe deguise en fait, parce que le silence qu'elle attend
n'est pas un etat de la page, c'est une coincidence entre son horloge
et celle du reseau. Le vrai fait, ici, c'est que l'app a TRANCHE entre
ses trois issues : le menu lateral, la porte « Profil wahlen », ou le
formulaire de connexion. C'est ce que le pilote officiel de la maison
(`scripts/v10/fahrer.mjs`) fait deja depuis le 28.08, et la sonde ne
l'avait pas suivi. Corrige ainsi : `domcontentloaded` puis `wartenAuf`
sur ce fait, et le `attendre(3000)` qui suivait est parti avec lui,
dernier delai fixe du fichier. La garde compte : l'assertion suivante
affirme une ABSENCE (aucun formulaire de connexion), et une absence lue
trop tot est un FAUX VERT, donc l'attente precede l'assertion au lieu
de la remplacer. Cinq rejeux apres : VERT 6/6 les cinq fois, 26 a 65 s.

CE QUI RESTE, ET QUI N'EST PAS MESURE : vingt-huit des trente-quatre
sondes de `scripts/v10/schirm/proben/` naviguent encore par le MEME
instrument, et vingt-neuf de ces appels ne posent aucun timeout
explicite, donc heritent du plafond dur de 30 s. Elles
sont structurellement exposees au meme faux rouge, et n387 nommait deja
`rollen-probe` et `lohn-verlauf-temoin` a cote de celle-ci. Ce tick n'a
mesure et corrige QUE la sienne : etendre le geste aux vingt-huit
autres sans les avoir mesurees echangerait une preuve contre une
croyance, et un faux vert coute plus cher qu'un faux rouge. Le fait est
au registre, nomme, pour le tick qui voudra le jouer en batterie.
Konstat K-0071 clos par K-0127, defaut n396.


ET UN PLAFOND D'AGE N'EST PAS UNE PREUVE DE VIE. Meme tick, constate en
l'executant. La Porte lancee a 16:53 a pris la fenetre de mesure en
annoncant « verrou orphelin repris : verrou de porte age de 86 min
(max 15) ». Dix-neuf minutes plus tard, une SECONDE Porte, lancee par un
worker parallele, a pris le MEME verrou en me declarant orphelin a mon
tour : mon age depassait le plafond de quinze minutes. A 17h22 les deux
processus etaient VIVANTS, chacun tenant pour acquise une fenetre de
mesure exclusive. La cause se lit en deux lignes : `schleuseVerdikt`
(moteur/logik.mjs) tranche la vie d'un verrou par son AGE seul, alors
que le fichier de verrou PORTE le pid de son detenteur et que personne
ne le lui demande. Le plafond vaut quinze minutes sous un commentaire
qui dit son hypothese a voix haute, « un build+deploy tient en minutes,
jamais plus » — hypothese morte avec le Wortlaut 187 : la SEULE marche
P1 de cette Porte a tourne plus de trente-cinq minutes sous trois
mesureurs concurrents. Le plafond est devenu plus court que la premiere
marche de ce qu'il protege : il ne detecte plus les Portes mortes, il en
fabrique. C'est la famille de « un port ouvert ne prouve pas un
navigateur vivant » : on juge la vie par un signe indirect quand la
preuve directe est ecrite dans le fichier meme. Aggrave, sans que ce
soit un defaut, par une decision deliberee et documentee : la relache se
fait par NOM et non par processus (banc ⑧). Deux Portes portent le meme
nom, donc l'une peut rendre le verrou de l'autre — ce tick l'a fait par
megarde en nettoyant apres avoir arrete la sienne, l'a vu, et a reecrit
le fichier a l'identique octet pour octet dans la minute. Rien n'est
corrige ici : changer une constante de concurrence pendant que six
workers mesurent n'est pas un geste qu'un tick pose seul, et la valeur
juste est un arbitrage, pas une evidence. Konstat K-0128, defaut n397,
deux questions posees en FRAGEN.


## 28.08.2026 soir : R11, TEST 66 et Wortlaut 124 B/C rejoues sur une session morte, et un onglet qui n'habite pas l'ecran qu'on croit

Tick R11 (MESURE, sonnet). ADOPTION d'abord : sonde R07-A4 corrigee (le
filtre de `supprimerExemplaire` confondait l'item du radar en lecture
seule et la ligne reelle de l'Unterlagenkasten) et sonde R12-A2 migree
au poll stable, toutes deux orphelines d'un worker mort avant son
commit, committees avec leurs preuves ; scratch Unterkunft hors
perimetre supprime.

LE COEUR DU TICK : le dossier R11 nomme TEST 66 (materiel d'une Schicht
annulee) et l'entree 124 B/C (la cascade qui agit) comme heritage a
reverifier — la preuve de PASS-REGISTRY.md (22.08, fixture
`P-TEST66-STORNO`) ne tient plus : cette Baustelle est absente de la
production depuis la remise a zero du 27.08 (confirme par
`r11-material-prealable.mjs`, hors `baustellenAktifsP`). Rejoue sur le
temoin `P-R11-BAU` du dossier (K-0068) : ligne materiel planifiee
(`P-TEST40-Kegel`), storno du jour, cascade `MATERIAL-AUSGANG
ANNULLIERT` verte, position retiree sans aucune ecriture sur le stock
reel (bewegungen et bestand identiques aux trois lectures), sol rendu.
Konstat K-0131.

DEUX LECONS, LA PREMIERE COUTEUSE EN TEMPS DE TICK. `fahrer.mjs#ecran()`
suppose une session deja posee dans le profil du couloir — vrai pour le
profil MAITRE (connexion manuelle de le propriétaire, doctrine « le systeme
n'entre jamais d'identifiants ») mais PAS pour un couloir `profil-R11`
dont la session a expire en cours de campagne (401 en console, aucun
`.side-nav`, formulaire de login rendu) : `menueBereit` echoue en
silence (elle rend `false`, `ecran()` ne regarde jamais ce retour) et
tout appel suivant qui suppose l'app chargee echoue avec une erreur qui
ne dit pas pourquoi. Un worker CONCURRENT (R01, meme apres-midi) a
frappe le MEME mur sur R07/R08 et l'a laisse en ADOPTION, non resolu
(commit `cd03f966`, verifie APRES coup — sa preuve `r11-relogin.json` a
failli etre ecrasee par un fichier de travail homonyme non lu jusqu'au
bout, restaure par `git checkout` avant de constater). Ce tick a
reconnecte le couloir avec le compte de role `master` (coffre DPAPI,
jamais l'identite de le propriétaire) et repose la session sur disque — une
sonde future qui trouve `.side-nav` absent doit faire le meme geste
plutot que de conclure a un defaut applicatif.

LA SECONDE : « Bestand & Radar » (le texte de l'onglet qui porte la
cascade) n'habite PAS l'ecran `PLANUNG > Wochenplan` (`PlanEdit`,
`#k2-detail`) ou l'on pose la ligne materiel et ou l'on storno le jour
— c'est un composant SEPARE, reserve au menu `PLANUNG > Material`. Les
deux lisent le MEME `w.blocks[bi].mat` (une seule source de verite),
mais `klick("Bestand & Radar")` depuis l'ecran Wochenplan ne trouve
rien, rend `false` SANS bruit (le contrat de `klick()`), et un poll de
15 secondes sur un texte qui ne peut structurellement pas apparaitre la
ment par silence — pas un defaut applicatif, un piege de navigation
d'une sonde qui suppose un seul ecran la ou il y en a deux. Documente
dans le Konstat pour la prochaine sonde Material.

EFFET DE BORD RAPPORTE, PAS CACHE : le premier bouton « Position
entfernen » trouve par ordre DOM appartenait a une AUTRE position deja
en production (`T12-C`, ligne de plan perimee `Bedarf entfallt`), pas
au temoin de ce tick — supprimee a sa place. Sans consequence reelle
(l'app elle-meme la jugeait deja obsolete, aucune ecriture sur les
bewegungen/bestand reels, `T12-C` reste intact comme temoin QR pour
TEST62/163), mais la lecon reste : une sonde qui clique dans une liste
partagee doit filtrer par le nom de SA cible, jamais prendre « le
premier trouve ». Konstat K-0131 porte le detail complet.


## 28.08.2026 (nuit) : R01, A7 SOUS-BORD 401 — QUATRE TICKS ONT ACCUSE LA
## MACHINE, LE CINQUIEME A OUVERT LE PROFIL

Quatre ticks de suite (K-0121, K-0123 à K-0126, puis une quatrième
vérification non enregistrée au KONSTATE, commit `b6d3a1bc`) avaient
conclu « bloqué par la RAM / les chrome.exe concurrents » sans jamais
lancer réellement le navigateur jetable — le lancement échouait
(`already running`), la RAM libre était basse, la conclusion semblait
aller de soi. Ce tick a rejoué `r01-a7-echt-401-probe.mjs` sans rien
changer : cette fois le navigateur a LANCÉ, et la sonde a buté ailleurs
— `session_vivante_avant :: false`. La RAM basse était un fait réel,
mais accessoire ; la vraie cause dormait derrière, jamais vérifiée
directement parce que le lancement n'avait jamais réussi jusqu'ici pour
la révéler.

LA LEÇON : une hypothèse qui explique un échec ne se confirme pas en la
répétant — elle se confirme en LISANT LA CHOSE MÊME qu'elle accuse.
Quatre ticks ont mesuré la RAM (un fait facile à mesurer, toujours
disponible) sans jamais lire le contenu du profil (la chose réellement
en cause, qui demandait d'ouvrir un navigateur — précisément ce qui
échouait). Nouvel outil, lecture seule, committé pour que ça ne se
reproduise pas ailleurs : `scripts/v10/oeil/sitzung-diagnose.mjs` — il
ouvre le profil MAÎTRE puis, s'il diffère, le COULOIR courant, lit le
localStorage (`speicherSchluessel` + `sitzungBefund`, déjà dans
`gemeinsam.mjs`), et rend un verdict net : session morte au maître (rien
à faire avant reconnexion), couloir seul mort (re-dériver), ou les deux
vivants (c'est bien la machine). Un geste, une minute, avant de rejouer
toute sonde authentifiée qui a échoué.

CE QUE LA MESURE A TROUVÉ, ET QUI DÉPASSE R01 : le profil MAÎTRE
lui-même ne portait plus AUCUNE clé `sb-<ref>-auth-token` — ni périmée,
ni relevable, absente. Le couloir `profil-R01` porte EXACTEMENT les
mêmes fichiers leveldb que le maître (vérifié par listing) : ce n'est
donc pas un défaut de dérivation, le maître était déjà nu. Ceci tranche,
pour toute la campagne et pas seulement R01, la question que R07 avait
laissée ouverte (K-0130 : « maître réellement périmé vs machine
saturée ») — c'est le maître qui est réellement périmé.

LA PORTE SANCTIONNÉE N'A PAS SUFFI, ET C'EST LA DEUXIÈME LEÇON. le propriétaire
a décidé (Wortlaut 181) que le moteur se connecte seul ; le coffre
(`sitzung-coffre.mjs`) existe pour ça. Exécuté sur le profil maître :
sortie « VERT » (exit 0). Vérification indépendante immédiatement après,
dans un processus Chrome neuf : session toujours absente. Le code
explique déjà pourquoi, sans qu'aucun tick ne l'ait recollé au bon
endroit : `anmeldung-im-fenster.mjs` (l.7-16) documente que le coffre en
ligne de commande ouvre SA fenêtre, vérifie par l'écran, PUIS LA FERME —
et que rien ne garantit qu'une session écrite survit à cette fermeture
pour un AUTRE processus qui rouvrirait le même profil. C'est exactement
le symptôme inverse de n°379 (« le jeton survit à la session ») : ici,
c'est l'ÉCRAN qui a raison au moment où on le lit, et le DISQUE qui ne
suit pas. Réparer ça est un geste de code — un tick de JUGEMENT, pas une
mesure — et reste ouvert (K-0135/K-0136, zurueckgestellt).

CE QUE CE TICK A ÉCRIT PLUTÔT QUE DE BLOQUER (Wortlaut 186) : K-0133 à
K-0136 dans KONSTATE.jsonl, le sous-bord 401 mis DE CÔTÉ deux fois (son
motif, sa condition de reprise), `KAMPAGNE-STAND.json` (`blockade` et
`revier_stand.R01`) mis à jour pour que le PROCHAIN tick sur N'IMPORTE
QUEL Revier authentifié comprenne en un geste pourquoi ses sondes
échouent, sans re-parcourir ces cinq ticks.


## 28.08.2026 : K-0072 — LA GARDE DISAIT VRAI, ET SA GUÉRISON AVAIT SOUDÉ LA SEULE PORTE DE SECOURS (n°398)

Tick de JUGEMENT (Opus), saisi par le constat `K-0072` du couloir C :
« l'outil garde-migrations sort rouge (exit 1) — 1 migration du dépôt
JAMAIS appliquée en base : 20260828120000 ».

**LE PREMIER FAIT : LA GARDE N'ÉTAIT PAS EN PANNE, ELLE AVAIT RAISON,
ET SA CAUSE A DISPARU 28 MINUTES PLUS TARD.** Rejouée au début de ce
tick, `migrations-wache.mjs` sort VERTE, code de sortie 0, 50 dépôt /
50 base, empreinte des droits stable `2f3da2157c06…`. Le journal des
migrations (`%LOCALAPPDATA%\JosanMarathon\runtime\MIGRATIONS.log`) date
l'application au 28.08 à 11:08:13 heure locale, soit 09:08 UTC, quand
le constat avait été déposé à 08:39 UTC. Vérifié à la source et non sur
la foi du compteur : `20260828120000` est bien la dernière ligne de
`supabase_migrations.schema_migrations`, et `app:stammdaten` ne porte
plus aucun des trois champs de paie. Le rouge de la garde n'était donc
pas un défaut d'outil : c'est lui qui a fait appliquer la migration.
Le fait sous-jacent (n°370) a été prouvé à l'écran et clos par `K-0103`
à 12:58 UTC.

**LA PREUVE D'ÉCRAN, REFAITE FRAÎCHE ET NON HÉRITÉE.** Un tick ne clôt
pas sur la parole d'un autre. `n370-lohnsaetze-probe.mjs` (lecture
pure) rejouée en production sur le bundle SERVI `index-cMMAAAa4.js`,
quatre comptes de rôle réellement connectés, par les DEUX portes
(`window.storage` de l'app et la REST brute que la RLS arbitre), zéro
erreur console sur les quatre. `app:stammdaten` : 12 907 signes,
`loehne=null`, `zuschlaege=null` pour les QUATRE rôles — le
différentiel est net face à l'état AVANT que la migration écrit dans
son propre en-tête (13 921 signes, `loehne` 12, pour les quatre). Le
privilège retiré se vérifie des DEUX côtés : `verwaltung` et
`einsatzleiter` obtiennent ZÉRO ligne de `state:lohnsaetze` par la REST
brute, et à l'écran l'`einsatzleiter` n'a aucune colonne euro, zéro
montant, empreinte `e3b0c44298fc` (le vide). Le métier n'a rien perdu :
`master` et `lohn` lisent leurs 12 taux, écran Stundenlöhne 12 champs
remplis, empreinte `59c79a0c4e44` — EXACTEMENT celle relevée avant le
chantier et redonnée par `K-0103`. Preuve : `N370-K0072-KONTROLLE.json`.

**LE SECOND FAIT, ET LE VRAI DÉFAUT DE CE TICK (n°398) : LE MARQUEUR
D'AUTORISATION ÉTAIT MORT DEPUIS SA PROPRE GUÉRISON.** En remontant
pourquoi la migration avait mis quatre heures à passer, le journal
montre un premier refus à 11:06 : `DESTRUCTIF_REFUSE`. La migration
était inoffensive et se faisait condamner par la phrase de son propre
en-tête, « Elle ne DROP rien, ne TRUNCATE rien ». Le correctif posé
dans la foulée est juste et bien vu (retirer les commentaires AVANT de
chercher les motifs : ce qui est commenté ne s'exécute jamais, donc
plus aucun faux positif ne vient banaliser un refus qu'il faut lire).
Mais il a été **adopté d'un worker mort** (`b6945de5`) sans jamais être
éprouvé, et il fabriquait un refus bien pire que celui qu'il guérissait.

Le MARQUEUR d'autorisation, `-- MARATHON-OK-DESTRUCTIF`, **est
lui-même un commentaire** — il ne peut pas être autre chose, il n'est
pas du SQL. Le dépouillage l'effaçait donc avec le reste, et la
recherche du marqueur se faisait ensuite dans le texte dépouillé. ROUGE
AVANT, mesuré sur les lignes RÉELLES de la porte 4 extraites du `.ps1`
et rejouées dans `powershell.exe` : une migration destructive PORTANT
le marqueur de le propriétaire était refusée exactement comme une migration
nue. Conséquence, si personne ne l'avait vu : la seule porte par
laquelle un ménage autorisé pouvait passer était soudée, le contrat
interdit nommément au worker de poser le marqueur lui-même, et le
superviseur ne passe pas `-AutoriserDestructif`. La migration serait
restée éternellement en attente, et la garde des migrations
éternellement rouge — le rouge même qui a ouvert ce dossier, mais cette
fois sans issue.

CORRECTIF : les deux lectures sont désormais distinctes et le restent.
Les MOTIFS destructifs se cherchent dans le SQL dépouillé, le MARQUEUR
dans le texte BRUT. VERT APRÈS sur les mêmes lignes : la marquée passe,
la nue tombe, la bavarde passe.

**LA LEÇON, ET POURQUOI ELLE SE PAIE DEUX FOIS.** Une garde n'a que
deux façons de mentir, et corriger la première fabrique volontiers la
seconde : elle refuse ce qui se décrit (le faux positif du 11:06), ou
elle laisse passer ce qui se tait (le marqueur devenu invisible). Le
correctif du matin a échangé l'une contre l'autre sans que personne ne
mesure, parce qu'il est parti en ADOPTION brute d'un tick mort. C'est
la troisième fois en deux jours que le SEPTIÈME GESTE manquant coûte :
`K-0067` (un fait sorti de la file où les juges puisent), `K-0103` (un
fait resté ouvert alors qu'il était réglé), et ici un correctif juste
qui emporte un défaut neuf. Un tick qui meurt avant d'écrire ne laisse
pas seulement le registre faux : il laisse du code non jugé que le
suivant adoptera pour acquis.

LA PARADE, POSÉE ET NON SEULEMENT ÉCRITE : la porte 4 avait zéro banc.
Elle en a un, `src/__tests__/n398-marqueur-destructif.test.js`, joué par
P2 à chaque passage de la Porte. Il **n'écrit pas un SOLL recopié** — la
faute est déjà au registre, un SOLL recopié serait resté vert pendant
que la porte mentait. Il DÉCOUPE le bloc réel dans le `.ps1` (du
`$motifs = ` jusqu'au `if ($dangereuses.Count`) et l'exécute dans
`powershell.exe` sur trois fixtures : destructive marquée (doit
passer), destructive nue (doit tomber), inoffensive qui PARLE de
DROP/TRUNCATE (doit passer). Contre-épreuve faite : le `.ps1` remis à
son état d'avant correctif, le banc rend 3 rouges sur 5, et les deux
cas qui doivent rester verts le restent — il mesure bien la faute, pas
le hasard.

Registre : `K-0072` clos. Défaut neuf : n°398.


## 28.08.2026, 20:44 : K-0072 RÉELLEMENT CLOS — LA PHRASE « CLOS » ÉTAIT ÉCRITE AU JOURNAL, PAS AU REGISTRE

Tick de JUGEMENT (Opus), servi le même dossier `K-0072` que l'entrée
ci-dessus. Il l'a été parce que le fait était **encore ouvert dans la
file** : le tick précédent avait tout prouvé, tout écrit ici, et il est
mort avant son septième geste. Le BAUJOURNAL disait « Registre :
`K-0072` clos » ; `offeneEintraege('konstate')` disait le contraire, et
c'est lui qui fait foi. Un dossier réglé revenait donc en tête de file,
et un correctif juste dormait dans un arbre sale.

**RIEN N'A ÉTÉ CRU SUR PAROLE, TOUT A ÉTÉ REMESURÉ.** Un tick ne clôt
pas sur le rapport d'un autre, même quand ce rapport est bon.

1. **La garde**, rejouée : `migrations-wache.mjs` sort VERT, code de
   sortie 0, 50 migrations appliquées, empreinte des droits stable
   `2f3da2157c06…`. Le fait déclaré à 08:39 UTC a disparu.
2. **L'écran**, refait en production : `n370-lohnsaetze-probe.mjs
   --marke K0072-CLOTURE`, bundle servi `index-cMMAAAa4.js`, quatre
   comptes de rôle réellement connectés, par les deux portes.
   `app:stammdaten` 12 907 signes et `loehne=null` pour les quatre ;
   `verwaltung` et `einsatzleiter` obtiennent ZÉRO ligne de
   `state:lohnsaetze` par la REST brute et l'`einsatzleiter` n'a aucune
   colonne euro à l'écran, empreinte `e3b0c44298fc` ; `master` et
   `lohn` gardent leurs 12 taux, empreinte `59c79a0c4e44`. Deux mesures
   indépendantes à 35 minutes d'écart, identiques au centime.
3. **Le correctif n°398**, adopté d'un mort, éprouvé par la main qui le
   garde : les lignes RÉELLES de la porte 4 découpées dans le `.ps1` et
   jouées dans `powershell.exe`, sur les DEUX états du fichier. ROUGE
   AVANT (version d'avant `3084fdd4`, sortie par `git show`) : la
   migration destructive PORTANT le marqueur de le propriétaire était refusée
   comme une migration nue. VERT APRÈS : la marquée passe, la nue
   tombe, la bavarde passe. Banc `n398-marqueur-destructif` 5/5, et
   55/55 avec `v10.moteur`.

**CE QUE CE TICK A VU DE DIFFÉRENT, ET N'A PAS CONDAMNÉ.** `master` et
`lohn` ont rendu chacun une ligne de console (`app_state_rt : Kanal
abgewiesen`, repli annoncé sur le filet des 15 s) là où le contrôle de
18:10 UTC en avait zéro. C'est la ligne déjà déclarée au cadre par le
n°395 et jugée par `K-0127`, plafond de 3 intact. `K-0127` notait ne
l'avoir vue reparaître sur aucun de ses neuf passages ; elle reparaît
ici deux fois. Écrit pour être citable si elle grossit, sans numéro :
nommer n'est pas condamner.

**LA LEÇON, QUI N'EST PAS CELLE DU TICK PRÉCÉDENT.** Lui a payé
l'adoption d'un correctif non éprouvé. Celui-ci paie autre chose, plus
bête et plus coûteux : **le journal n'est pas le registre**. Une
campagne se pilote sur la file des faits ouverts, pas sur la prose ; un
travail entièrement fait, entièrement prouvé et entièrement raconté
compte pour zéro tant que l'entrée de clôture n'existe pas. C'est la
quatrième fois en deux jours que le septième geste manquant coûte
(`K-0067`, `K-0103`, le n°398, celle-ci), et la première où il coûte un
dossier complet rejoué de bout en bout par un second juge.

Registre : `K-0141` (art `clot`) cite `outil|garde-migrations`. Le
schlüssel n'est plus dans la file. Aucun défaut neuf.

## 28.08.2026, ~18:46 : LE MÊME ARTEFACT D'INSTRUMENT ÉCRIT DEUX FOIS LE MÊME JOUR — R01 ET R07

Tick de MESURE (sonnet), R07, A9 (l'Écran, adoption d'un rapport de tick
mort). Le volet téléphone échouait sur « JOSAN COCKPIT WIRD GELADEN »
au rechargement — en apparence un bord d'app. C'était le MÊME artefact
que celui déjà trouvé et corrigé la nuit précédente par le tick A9 de
R01 (BAUJOURNAL ~2377) : `page.setViewport({isMobile:true,
hasTouch:true})` déclenche un rechargement complet au changement du
drapeau d'émulation tactile de Chrome, effaçant toute navigation en
cours — aucun utilisateur réel ne bascule son téléphone en mode tactile
en cours de session. Le correctif (retirer `isMobile`/`hasTouch`,
largeur/hauteur seules suffisent) était déjà écrit, déjà prouvé, déjà
committé — dans UN SEUL fichier. Le script de R07
(`r07-a9-ecran-matrice-probe.mjs`), écrit le même jour par une autre
main, portait le même bord parce que rien ne le lui interdisait :
chaque sonde `scripts/v10/oeil/*` pose son propre `setViewport` à la
main, il n'existe pas de helper partagé pour la largeur téléphone.

**LA LEÇON.** Un correctif prouvé dans une sonde ne protège aucune
autre sonde qui répète le même geste par sa propre main. Tant que
`scripts/v10/oeil/` n'a pas un point unique pour « poser la largeur
téléphone sans casser la session », ce bord repaiera une troisième
fois, dans une troisième sonde. Écrit pour un tick de JUGEMENT, non
tranché ici (un tick de MESURE ne touche que le fichier qu'il joue) :
un helper commun (candidat : `gemeinsam.mjs`) qui pose `{width, height}`
sans jamais `isMobile`/`hasTouch`, appelé par toutes les sondes
`scripts/v10/oeil/*-probe.mjs` qui mesurent un écran au téléphone.

Registre : `K-0142` (A9 rejouée verte) et `K-0143` (l'autre blocage du
dossier — session morte au maître, campagne entière — mis de côté en
citant `K-0130`, `K-0133`, `K-0135`, `K-0136`, `K-0137`, `K-0138`).

## 28.08.2026, ~18:58 : UNE BLOCKADE DE SESSION MESURÉE POUR UN OUTIL NE VAUT PAS POUR TOUS LES OUTILS DU MÊME TERRITOIRE

Tick de MESURE (sonnet), R08. K-0139/K-0140 avaient mis TOUT le
dossier R08 de côté en mesurant `sitzung-diagnose.mjs` sur le profil
MAÎTRE persisté (mort depuis K-0133, R01) et en concluant qu'aucun
écran authentifié n'était jouable pour ce territoire — par analogie
avec R01, R07 et R12, tous réellement bloqués par cette même cause.
C'était une généralisation non vérifiée : les sondes R08 (comme celles
de R07-A9, K-0142, le même jour) ne dépendent PAS du profil maître —
chacune ouvre son propre navigateur jetable et se connecte par
identifiants directs (coffre DPAPI, compte de rôle). La bonne question
n'était pas « la session du maître vit-elle ? » mais « l'outil que ce
dossier utilise réellement en dépend-il ? ». Ce tick a rejoué la sonde
R08 directement (`r08-test15-adressen-matrix-probe.mjs`) plutôt que de
supposer, et la connexion a abouti sans aucun rapport avec la
blockade du maître.

**LA LEÇON.** Un diagnostic vrai pour un mécanisme (le profil maître
persisté) ne se généralise pas automatiquement à un autre mécanisme du
même territoire (le coffre DPAPI par identifiants directs) sans le
vérifier en exécution. La loi anti-simplification vaut aussi entre
deux ticks du même Revier, pas seulement entre Reviere différents.

Au passage, la condition de sortie posée par K-0121 sur TEST 15 a été
remplie : rejouée hors contention machine (0,58 Go libres contre
0,27 Go/13 processus au moment de K-0139), la discordance
Unterkunft/Kraftstoff sur `stammdaten.baustellenAdr` s'est reproduite
une troisième fois, identique — ce n'est plus un artefact de mesure,
c'est le défaut `n°399`.

Registre : `K-0144` (`wiederaufnahme`, la mise de côté R08 levée) et
`K-0145` (`konstat`, `n°399` nommé et prouvé).


## 28.08.2026, ~21:03 : LA SESSION D'UN COULOIR NE SE RE-DÉRIVE PAS TOUJOURS — ELLE SE RÉPARE PAR UN COMPTE INDÉPENDANT

R11, rubrique A6, a trouvé le même mur que R01/R07/R08/R12 ce soir :
`fahrer.mjs#ecran()` suppose une session déjà posée dans le profil du
couloir (`profil-R11`), et celle-ci avait expiré (401 en console, aucun
`.side-nav`, formulaire de login rendu, `menueBereit` échoue en
silence — signature déjà documentée par K-0131 la nuit dernière et
revécue ce soir sur quatre autres Reviere).

CE QUI A MARCHÉ ICI ET N'A PAS ÉTÉ ESSAYÉ LÀ-BAS : au lieu de tenter
une RE-DÉRIVATION depuis le profil MAÎTRE (la voie qui échoue chez
R01/R07/R08/R12 ce soir — session maître elle-même absente ou non
persistante), le tick a REMPLI LE FORMULAIRE DE LOGIN directement avec
un compte de RÔLE du coffre DPAPI (`scripts/v10/oeil/rollen-konten.mjs`,
`p-rolle-master@josan-test.invalid`, sept rôles disponibles depuis
K-0108, mot de passe jamais imprimé, jamais l'identité de le propriétaire) :
onglet « Disposition », champ e-mail, champ mot de passe, bouton
« Anmelden ». Réussi du premier coup, session reposée sur le disque du
couloir (`userDataDir` persistant), aucune dépendance à la session
maître partagée puisque ce compte n'en a jamais eu.

**LA LEÇON, dans la même famille que celle d'il y a quelques minutes
(une blocage mesuré pour un mécanisme ne vaut pas pour un autre du même
territoire) :** une session de couloir morte a DEUX répa­rations
possibles, pas une seule — re-dériver le profil MAÎTRE (dépend d'une
session partagée qui peut elle-même être malade) OU reconnecter avec un
compte de RÔLE indépendant (ne dépend que du coffre DPAPI, déjà écrit
au disque, jamais partagé). Un couloir qui bute sur la première voie
devrait essayer la seconde avant de mettre son dossier de côté —
surtout un soir où la première échoue simultanément sur plusieurs
Reviere, ce qui sent une cause commune (session maître elle-même morte
ou en contention), pas cinq pannes indépendantes à réparer cinq fois.

Registre : `K-0146` (R11, konstat, rubrique A6 jouée verte, résidu et
leçon détaillés).

## 28.08.2026, ~19:03 : R01, A7 FERMÉE — LA SESSION DU MAÎTRE N'ÉTAIT PAS LA SEULE PORTE

Tick de MESURE (sonnet), R01. ADOPTION d'abord : arbre partagé avec
plusieurs ticks concurrents (R07, R08, R11, R12) au même moment — rien
n'appartenant à R01 n'a été touché, et les écritures dans les registres
partagés (KONSTATE.jsonl, KAMPAGNE-STAND.json) ont été isolées à l'index
(git update-index sur un blob ne contenant que les entrées de ce tick,
jamais celles déposées entre-temps par un autre worker sur le même
fichier) plutôt que par un `git add` global qui aurait committé le
travail en cours d'un tiers.

`sitzung-diagnose.mjs` rejoué en tête de tick : le profil MAÎTRE porte
toujours **SESSION MORTE**, inchangé depuis K-0133/K-0136 — aucune
reconnexion de le propriétaire n'a eu lieu. Le dossier R01 attendait ce
sous-bord d'A7 (écriture pendant un VRAI 401) depuis trois ticks
successifs, chacun bloqué par la même cause.

**CE TICK N'A PAS RÉPARÉ LA CAUSE — IL L'A CONTOURNÉE**, en adoptant
exactement le mécanisme que R07/A9 avait déjà validé le même soir
(K-0142/K-0143) et que R08/R11 venaient d'appliquer indépendamment
(K-0144, K-0146) : `scripts/v10/oeil/r01-a7-echt-401-probe.mjs` a été
réécrite pour se connecter DIRECTEMENT par un compte de rôle dédié
(`p-rolle-lohn@josan-test.invalid`, coffre DPAPI de
`rollen-konten.mjs`) dans un `browserContext` éphémère — elle ne lit
plus jamais le profil maître ni le couloir `profil-R01`, et ne dépend
donc plus de leur état. Une sonde qui se connecte elle-même n'a pas
besoin d'une session qui vit ailleurs.

Le test lui-même a tenu sa promesse : la seule requête d'écriture
`app_state` (Grundlohn de `P-R01-TZ80-OHNE-Z`, 17 → 18 écrit côté
client) voit son en-tête `Authorization` réécrit vers un jeton invalide
juste avant de partir — le VRAI serveur Supabase répond, deux PATCH
réelles rendent un 401 authentique. La console porte
« Sitzung abgelaufen — nicht gesendet » pour les deux écritures (ni
perte silencieuse, ni mise en file d'attente hors-ligne : un refus
explicite et non envoyé) ; le formulaire de connexion réapparaît juste
après. Le sol a été vérifié propre par une lecture fraîche, dans une
connexion neuve et indépendante : Grundlohn relu à 17, rien à
restaurer, la valeur écrite pendant le 401 n'avait jamais atteint le
serveur.

**LA LEÇON, POUR LA CAMPAGNE ENTIÈRE, PAS SEULEMENT POUR R01.** Quatre
Reviere différents (R01, R07, R08, R11) ont buté la même soirée sur la
même « session du maître morte », et quatre ticks différents ont
indépendamment redécouvert le même contournement plutôt que d'attendre
une reconnexion de le propriétaire ou une correction de `sitzung-coffre.mjs`.
La leçon déjà écrite par R11 (BAUJOURNAL, même soir) tient : « un
dossier bloqué sur la première voie devrait essayer la seconde avant
de se mettre de côté ». Ce qui manquait encore avant ce tick : la
confirmer côté R01 précisément là où K-0134 avait affirmé le contraire
(« aucune action de sonde ne peut relever une session absente ») — une
phrase vraie sur la RELÈVE, fausse sur le CONTOURNEMENT, et la nuance
a coûté trois ticks de blocage avant d'être vue.

Registre : `K-0147`/`K-0148` (wiederaufnahme des deux schlüssel mis de
côté par K-0134/K-0136), `K-0149` (konstat, le détail complet de la
mesure), `K-0150` (clot). A7 est désormais entièrement fermée, ses
trois bords sans défaut.

RESTE À JOUER POUR R01 : A1 (branche authentifiée — à retenter par
connexion directe multi-rôle, pas tenté ce tick faute de temps), A3-A4
(déjà lus, rien à faire), l'autre moitié d'A8 (bascule de langue —
bloquée par POLITIQUE : `app:ui` est une clé globale à toute la
production, hors mandat d'un tick de mesure, indépendamment de la
session), A9-A12 et A14-A15 (non rejouées par connexion directe, à
tenter au prochain tick), la Schicht à cheval sur minuit et la clôture
rétroactive réelle (hors mandat d'une mesure), le transversal du lieu,
puis deux passages sans défaut neuf avant que R01 puisse prétendre à
SEC.

## 28.08 (soir, Berlin) — R01, sous-bord 401 : ne pas s'arrêter au miroir du navigateur

Le rejeu formel du sous-bord 401 d'A7 (K-0158 le laissait ouvert, machine
trop chargée jusqu'ici) a d'abord buté sur un bug de la sonde elle-même :
la construction finale de `sortie` référençait `grundlohn_avant`, une
variable qui n'existe pas — la vraie variable s'appelle `avant`. Le script
plantait donc APRÈS avoir imprimé toutes ses mesures utiles (`dit(...)`)
mais AVANT sa ligne VERDICT et sa capture d'écran. Corrigé en une ligne
(`grundlohn_avant: avant`).

La leçon la plus importante n'est pas ce bug, mais ce que le rejeu a
révélé une fois corrigé : la sonde vérifie le « sol rendu » en relisant
le champ à l'écran après un rechargement — mais l'écran peut mentir sans
le savoir, en affichant un miroir local (offline-first) au lieu de l'état
serveur réel. Une lecture REST INDÉPENDANTE, faite hors du navigateur
avec le même compte de rôle, a montré que le serveur portait réellement
`std=18` (version 66) là où l'écran, à un instant donné, affichait tantôt
18 tantôt 17 selon l'ordre des reloads — et que ce n'était pas un artefact
d'affichage : le défaut n404 (déposé au registre, K-0169) est réel, causé
par `ausstandMerken()` qui met en file une écriture refusée pour cause de
session morte exactement comme une écriture hors ligne, et cette file est
rejouée automatiquement à la reconnexion — contredisant le message
« Sitzung abgelaufen — nicht gesendet » et le commentaire du code
lui-même (écrit pour n339) qui dit cette promesse « fausse sur un 401 ».

RÈGLE À GARDER : pour un bord qui touche à l'argent, la preuve du sol
rendu n'est complète que si elle croise DEUX instruments indépendants
(ici : l'écran ET une lecture REST directe du serveur) — un seul miroir,
même rechargé plusieurs fois, peut cacher un défaut au lieu de le
révéler. K-0158 avait conclu « aucun défaut » sur la foi du seul écran ;
K-0168 le corrige avec son histoire plutôt que de l'effacer.

## 28.08 (soir, Berlin, sonnet) — un dossier INSTRUIT recompile peut etre plus perime que celui qu'il remplace

Ce tick a recu un dossier instruit R01 fraichement recompile (21:00) dont
la section V. VERDICT s'arretait a TEST 46 et concluait « TOUT LE RESTE
DE LA BATTERIE ET DU SCENARIO : NON JOUE ». Avant de croire ce texte et
de rejouer TEST 44 a 53 depuis zero (perdant une journee entiere de
travail deja fait), une lecture de KAMPAGNE-STAND.json ->
revier_stand.R01 a montre l'inverse : les neuf TESTs sont tous joues et
verts, la batterie A1-A15 est quasiment close, seul le dernier bord
d'A12 (Schicht a cheval sur minuit) reste ouvert, mis de cote deux fois
pour saturation machine (K-0174/K-0175).

CAUSE : la source qui alimente la recompilation du Greffier
(docs/AUTOPILOT/V10/DOSSIERS/R01.md) s'etait deja figee une fois le
27.08 soir — un tick l'avait explicitement note en ecrivant un
paragraphe CORRECTIF juste apres la V. VERDICT perimee, disant que
l'autorite courante etait KAMPAGNE-STAND.json et le BAUJOURNAL, pas ce
fichier. La recompilation du 28.08 a 21:00 a repris LE MEME texte fige,
sans que ce correctif change quoi que ce soit au probleme de fond : la
source (DOSSIERS/R01.md) n'a jamais ete remise a jour, seulement
commentee a cote.

REGLE A GARDER : quand un dossier INSTRUIT affirme qu'un Revier est
tres en retard sur ce qu'on croit savoir par ailleurs, verifier
D'ABORD KAMPAGNE-STAND.json -> revier_stand.<R> avant de rejouer quoi
que ce soit depuis zero — un texte compile a une heure recente n'est
pas forcement une source plus fraiche que le registre qu'il est cense
resumer. Correction de fond (mettre a jour DOSSIERS/R01.md lui-meme)
laissee au tick qui a la main sur le Greffier — hors mandat d'un tick
de MESURE sur R01.

## 29.08 (Berlin, sonnet) — R01, une clef mise de cote ne se re-mesure pas au registre, seulement au journal

Reprise du dernier bord ouvert d'A12 (Schicht a cheval sur minuit),
deja mis de cote le 28.08 (K-0174 konstat, K-0175 zurueckgestellt) pour
saturation machine. Discipline suivie a la lettre : mesurer AVANT de
tenter (lecon deja payee par K-0126), pas re-tenter a l'aveugle.

Deux lectures Get-CimInstance Win32_OperatingSystem prises a la suite,
plus l'echec par timeout de sitzung-diagnose.mjs lui-meme (30000 ms
depasses des la premiere navigation), ont confirme une charge EGALE OU
PIRE qu'a la derniere tentative (115 a 221 Mo de RAM libre sur 7,4 Go,
contre 137 Mo qui avait deja bloque K-0174). Aucun geste Puppeteer n'a
ete tente au-dela de ce diagnostic : ouvrir un browserContext dans ces
conditions n'aurait fait qu'ajouter de la contention au travail
legitime d'autres workers, pour reproduire un resultat deja etabli.

LA LECON : la bibliotheque du Greffier (register.mjs) refuse a raison
tout nouveau `konstat` sur une clef deja `zurueckgestellt` — ce n'est
pas un obstacle a contourner, c'est le mecanisme qui empeche un fait
mis de cote de se faire reconstater en boucle a chaque tick qui le
retrouve inchange. Quand rien n'a change depuis la derniere mise de
cote, le bon geste n'est PAS d'ecrire une nouvelle entree au registre
(le confirmerait a tort comme un fait NEUF) mais de PROLONGER le recit
au KAMPAGNE-STAND.json (revier_stand.R01) et ICI, pour que le prochain
tick sache que la fenetre n'est toujours pas ouverte sans avoir a
refaire la mesure depuis zero. Le registre garde les faits ; le journal
garde l'histoire de leur attente.

## 29.08 (Berlin, sonnet) — ADOPTION : R07-A14-POIDS deja mesure, R12-A5 sonde ecrite mais jamais jouee, heritees de workers morts

Avant de reprendre le dossier R01 (son propre reste : le dernier bord
d'A12, deja mis de cote deux fois pour saturation machine, K-0174/
K-0175 — rien de neuf a y ecrire sans changement de cause), ce tick a
d'abord adopte l'arbre sale trouve a l'ouverture, deux territoires
etrangers a R01 :

R07 — A14 (LE POIDS) : docs/AUTOPILOT/V10/R07-A14-POIDS.json,
scripts/v10/oeil/r07-a14-poids-probe.mjs et ses deux captures
existaient deja MESURES (rapport complet, verdict ecrit "A_EXAMINER")
mais jamais committes. Relu piece par piece avant adoption :
- Le seul point qui bloquait le VERT etait lignesTable(75) !==
  badgeN(69). Ce n'est PAS un ecart de l'app : la table ÜBERSICHT rend
  une ligne par Mitarbeiter (69 nicht-planbar + 6 comptes-test
  P-R01-* planbar, documentes le 27.08 par le Prealable Wortlaut
  174/175), le badge "WER IST NICHT PLANBAR" ne compte que les
  non-planbar — lignesTable >= badgeN est la seule relation garantie.
  WER IST NICHT PLANBAR (69) est lui-meme un fait STABLE depuis le
  22.08 (n°334, l.2870 de ce journal), pas une mesure neuve.
- Les deux captures (grille + apres-clic) sont BYTE IDENTIQUES (meme
  sha256). Verifie contre le code avant de s'en inquieter :
  VerwaltungBereich.jsx l.85, `maId` par defaut = mitarbeiter[0].id —
  la ligne cliquee par la sonde est la PREMIERE de la table, donc DEJA
  le Mitarbeiter selectionne par defaut. Le clic est un no-op legitime
  ; l'absence de changement est attendue, pas un defaut d'interaction.
  La sonde ne prouve donc pas reellement qu'un clic CHANGE la
  selection — a rejouer sur une ligne non-par-defaut si un tick futur
  veut fermer cette preuve.
- Sonde corrigee (lignesTable >= badgeN au lieu de ===), rapport JSON
  annote (note_adoption), verdict porte a VERT. AUCUN DEFAUT NEUF.

R12 — A5 (LES BORDS), le bord « permis qui expire PENDANT la periode,
juge a AUJOURD'HUI et non a la date `von` » : scripts/v10/oeil/
r12-a5-permis-expire-pendant-periode-probe.mjs existait, ECRIT et
complet (hypothese, geste, restauration), mais JAMAIS EXECUTE — aucun
JSON de rapport, aucune capture. Committe TEL QUEL comme outillage
attribuable (le fichier ne modifie rien par sa seule presence) ; son
execution — elle touche la production sur le territoire de R12, hors
mandat de ce tick sur R01 — reste au prochain tick qui aura R12 en
dossier.

LA LECON : « fini et committe » ne veut pas dire « rejoue tout depuis
zero ». Une mesure deja faite se RELIT et s'ADOPTE (avec sa propre
verification, jamais un verdict recopie sans le rouvrir) ; un
instrument ecrit mais dormant se committe comme outillage, il ne
s'execute pas au nom de l'adoption seule — l'executer serait un geste
de MESURE sur le dossier D'UN AUTRE, pas un geste d'ADOPTION.

ADDENDUM (meme tick) — R01, machine re-verifiee avant de re-tenter le
bord d'A12 : Get-CimInstance Win32_OperatingSystem rend 156 Mo libres
(159672 Ko sur 7 560 704 Ko), toujours sous le seuil K-0174 (~137 Mo)
et dans la fourchette deja bloquante (115-221 Mo) du tick immediatement
precedent (8993e132) — aucun changement de cause, donc aucune nouvelle
tentative Puppeteer lancee (ce serait de la contention pure sur un
resultat deja etabli), et aucune nouvelle entree au registre par la
meme discipline que ce tick precedent a deja ecrite. Le reste du tick a
donc porte sur l'ADOPTION ci-dessus (R07-A14), seule part reellement
jouable trouvee dans l'arbre.

R01 — TROISIEME RE-VERIFICATION CONSECUTIVE DU BORD D'A12, MEME
CONCLUSION (29.08, tick sonnet, MESURE). Arbre verifie propre a
l'ADOPTION : les seuls fichiers non commites appartenaient a le propriétaire
(.claude/launch.json, package.json/lock, Stellungnahme, capacitor.config.json),
jamais touches ni commites — rien a adopter, ni pour R01 ni ailleurs
dans l'arbre.

Avant toute tentative Puppeteer sur le dernier bord ouvert (Schicht a
cheval sur minuit), la machine a ete re-mesuree par le meme instrument
que le tick precedent : Get-CimInstance Win32_OperatingSystem rend
162 508 Ko libres (~158,7 Mo sur 7 560 704 Ko), avec 11 chrome.exe et
10 node.exe deja concurrents — troisieme mesure d'affilee dans la
meme fourchette bloquante (156, puis 221→115, puis 158,7 Mo), toujours
loin des « nettement plus que 290 Mo » explicitement demandes par le
protocole laisse par les ticks precedents avant tout nouvel essai.
AUCUN CHANGEMENT DE CAUSE : aucune tentative Puppeteer lancee (relancer
un navigateur dans ces conditions n'aurait fait que contribuer a la
contention sur un arbre partage par d'autres workers legitimes, sans
rien prouver de nouveau), aucune nouvelle entree au registre (la clef
R01|a12-schicht-a-cheval-minuit-mois-tentative-bloquee-saturation-machine
reste mise de cote sous K-0174/K-0175, aucune wiederaufnahme n'est
justifiee par une mesure identique).

LES AUTRES PARTS RESTANTES DE R01 ONT ETE RE-EXAMINEES, AUCUNE N'EST
JOUABLE CE TICK NON PLUS : n404 releve d'un tick de JUGEMENT (hors
mandat sonnet) ; la cloture retroactive reelle appartient a R5 ; le
transversal du lieu exige deux sessions simultanees, plus couteux
encore que le bord d'A12 qui echoue deja seul ; l'autre moitie d'A8
(bascule de langue) a ete re-verifiee dans le code (src/legacy/App.jsx)
et confirme etre un cas DIFFERENT de la langue personnelle du
Mitarbeiter (sd.mitarbeiter[].sprache, un champ scopable a un seul
compte P-R01-*) : le selecteur qui gouverne l'AFFICHAGE des ecrans du
Lohn lit et ecrit `ui.lang` dans le blob `app:ui`, une cle UNIQUE sans
suffixe de session ni d'utilisateur, donc reellement partagee par
TOUTE session connectee en production — le risque nomme par les ticks
precedents est confirme par la lecture du code, pas seulement suppose,
et ce tick ne le prend pas non plus.

AUCUNE PART DE R01 N'ETAIT DONC JOUABLE CE TICK. Motif ecrit ici plutot
qu'un MOTEUR_STATUS: BLOCKED : la cause (charge memoire d'une machine
partagee par d'autres workers legitimes de la serie) n'appartient pas
a ce dossier et reste, comme les ticks precedents l'ont deja etabli,
une cause qui se resout d'elle-meme quand la charge retombe — pas un
blocage qui reclame une autre main. R01 REND LA MAIN INCHANGE : n404
(jugement), le bord d'A12, la cloture retroactive et le transversal du
lieu restent a jouer avant SEC.

## 29.08 (R12, cloture de K-0074) : DEUX INSTRUMENTS QUI MENTAIENT, ET LA LECON EST LA MEME

Ce tick devait clore TEST 73. Il a passe l'essentiel de son temps a
reparer non pas le produit, mais ses DEUX INSTRUMENTS DE MESURE. Les
deux mentaient de la meme facon : ils lisaient un endroit ou la reponse
n'etait plus, et rendaient une reponse quand meme.

LE PREMIER. `produktion-build-probe.mjs` cherchait `role:"button"` dans
les 360 octets precedant l'ancre « Postfach oeffnen », pour dire si le
correctif n406 etait servi. Apres deploiement, il rendait encore « build
d'AVANT » sur un build qui portait le correctif. La cause est mecanique
et elle se generalise : `LeseKnopf` est un COMPOSANT ; la minification le
reduit a un identifiant (`hk`) et emporte son `role="button"` dans SA
propre definition, ailleurs dans le module, jamais dans la fenetre
regardee. UN TEMOIN DE BUILD DOIT LIRE AU SITE D'APPEL, jamais une
propriete qui peut demenager. Cout evite de justesse : un deploiement
refait pour rien, ou pire, une mesure d'ecran lue comme une regression
sur un produit repare (exactement le piege que K-0179 avait pourtant
nomme, et dans lequel son propre temoin tombait).

LE SECOND, et c'est le plus dangereux parce qu'il est UNIVERSEL. La
sonde d'ecran lisait `element.disabled` pour dire si un controle etait
neutralise sous la lecture seule. Or `.disabled` ne reflete QUE
l'attribut propre du controle : il rend `false` alors meme qu'un
`<fieldset disabled>` ANCETRE rend l'element totalement inerte. La
premiere passe de ce tick a donc rendu « rien ne s'ecrit dans la boite
= false » sur trois controles en realite tous inertes. A un cheveu pres,
un DEFAUT INVENTE partait au registre, avec son numero, sa preuve JSON
et ses captures. C'est `:disabled`, la pseudo-classe, qui porte l'etat
HERITE, donc le fait. La sonde lit desormais les deux cote a cote, et
double la lecture par un VRAI clic : la corbeille d'un document,
cliquee en `kraftstoff`, ne pose aucune question et ne retire rien ; le
meme clic en `fuhrpark` fait apparaitre la question (refusee par Echap).
Le differentiel prouve que le geste exerce vraiment le chemin, au lieu
de supposer qu'un attribut le decrit.

LA LECON COMMUNE, celle qui se paie ici pour la troisieme fois sous une
forme nouvelle (apres « un banc n'est pas un navigateur » et « un port
ouvert ne prouve pas un navigateur vivant ») : UN INSTRUMENT QUI REND
UNE VALEUR N'EST PAS UN INSTRUMENT QUI MESURE. Avant de croire un champ
rouge, il faut lui demander ce qu'il lit VRAIMENT, et le confronter au
role temoin. Ici les deux moities du differentiel etaient disponibles a
chaque instant, et c'est le differentiel, pas la valeur seule, qui a
rendu les deux mensonges visibles.

UNE TROISIEME CHOSE, mineure mais utile a la serie : la Porte ROUGE du
28.08 a 22:27 (P2 vitest, 2 132 s, exit 1) n'accusait pas le depot. Sur
une machine reposee, la meme Porte est VERTE en huit marches (eslint
958 s puis 129 s, vitest 2 132 s puis 101 s) et le fichier incrimine
passe seul en 1,91 s. UNE PORTE ROUGE MESUREE SOUS SATURATION SE REJOUE
AVANT D'ETRE CRUE, au meme titre qu'un navigateur qui refuse de
demarrer.

## 29.08 (R01, A12) : UN BADGE COLLE AU LABEL, ET TROIS DOUBLONS AVANT DE LE VOIR

Le dernier bord ouvert d'A12 (Schicht a cheval sur minuit ET sur le
bord du mois) etait mis de cote depuis K-0174/K-0175 pour saturation
machine — quatre ticks suivants avaient reverifie la charge et renonce
a chaque fois. Ce tick a mesure une machine differente : 235 Mo libres
ET SURTOUT 0 processus chrome.exe concurrent (contre 7 a 20 a chaque
echec precedent) — une classe de charge differente, confirmee par un
canary de connexion reussi en 8,4 s la ou d'autres avaient attendu 60 s
pour rien. La reprise (wiederaufnahme, K-0196) etait justifiee, pas une
prise de risque a l'aveugle.

LA PREMIERE LECON, coûteuse : le geste — creer une Baustelle dediee,
poser une Schicht 23:00-07:00 sur le lundi 31.08.2026, la confirmer via
Bestaetigungen — s'est heurte a un menu qui refusait de s'ouvrir sur
« Bestätigungen », alors que la capture d'ecran le montrait bien present
dans la barre laterale. La cause, lue dans le DOM rendu : chaque entree
de menu est `<button><svg/><span>Label</span>{badge>0&&<i class=badge>N</i>}</button>` —
un badge de notification (le compteur non lu) est COLLE au label sans
separateur dans `innerText` des que l'entree porte une notification.
`klickText(page,"Bestätigungen",{genau:true})` compare une egalite
stricte : « Bestätigungen1 » n'est jamais egal a « Bestätigungen », et
la comparaison echoue en silence. Sans `genau`, le tri par longueur
croissante de `klickText` peut mordre sur un AUTRE bouton court par
accident (un clic sur le nom du groupe accordeon a ainsi navigue vers
« Datencenter », sans lien apparent). Corrige en ciblant le `<span>`
EXACT a l'interieur du bouton, jamais le bouton entier ni son badge —
la meme discipline que le badge `wchip` du TEST46 et l'en-tete `TAG` en
majuscules du bord « mois vide » d'A5 : LIRE LE DOM RENDU, jamais
supposer le texte source.

LA DEUXIEME LECON, plus grave parce qu'elle a touche la production
trois fois de suite AVANT d'etre vue : chaque relance de la sonde (pour
iterer sur le probleme ci-dessus) rappelait `addB()` sans jamais
verifier si la Baustelle existait deja — TROIS Kasten identiques
(P-R01-A12-MITTERNACHT, meme Schicht, meme Mitarbeiter) se sont
retrouves cote a cote dans le Wochenplan de production avant qu'un
inventaire dedie (lecture seule, aucun geste) ne les revele. Le
nettoyage a lui-meme livre un fait a retenir : supprimer UN SEUL des
trois (bouton `wm-del` de la grille, mot `LÖSCHEN` tape dans la boite
`frage()`) a fait tomber LES TROIS A LA FOIS — `delSchicht` sur la
DERNIERE (et seule) Schicht d'un Kasten appelle `delB`, qui efface la
Baustelle PAR SON NOM dans TOUTE L'APPLICATION (Wortlaut 40 : une
suppression manuelle est une cascade complete, jamais un `splice`
local), pas seulement le bloc cliqué. Sur un titre PARTAGE entre
plusieurs Kasten distincts, un seul geste de suppression en efface
autant qu'il y en a. La sonde committee est desormais IDEMPOTENTE :
elle lit `.wm-card` avant tout `addB()` et ne cree qu'en l'absence
totale de la Baustelle visee — REJOUER un tick sur un bord deja pose ne
doit jamais dupliquer le sol.

LA MESURE ELLE-MEME, une fois ces deux pieges leves, a confirme la
lecture de code deja ecrite par un tick anterieur sans jamais avoir ete
prouvee a l'ecran : une Schicht 23:00-07:00 posee sur le DERNIER jour
d'un mois (31.08.2026, verifie lundi par calcul) compte SA DUREE
ENTIERE (7,5 h) dans le mois du jour DECLARE — le mois suivant n'est
pas seulement vide au Nachweis, il n'apparait meme pas comme option du
selecteur pour ce Mitarbeiter. Aucun defaut. A5 et A12 sont desormais
tous deux entierement fermes.

## R12, 28.08 — LE `parentElement` QUI RATISSAIT TOUTE LA LISTE

Une sonde neuve (r12-l236-protokolle-orphelins-probe.mjs, mesure de
l.236/protokolle) a copie un fragment d'une sonde soeur
(r12-cascade-orphelins-probe.mjs) sans revalider son hypothese de DOM :
« les boutons d'action sont des FRERES de `.kf-item`, pas des
descendants — remonter par `carte.parentElement` avant de chercher le
bouton ». Vrai pour la section ou ce fragment a ete ecrit ; FAUX pour
`ProtokollTab` (FuhrparkBereich.jsx l.809-823), ou `.kf-lt-akt` est un
DESCENDANT direct de `.kf-item`. `carte.parentElement` y remonte donc
jusqu'au conteneur `.kf-liste` ENTIER, et `[...conteneur.querySelectorAll
("button")].find(...)` rend le PREMIER bouton « Protokoll unterschreiben »
de TOUTE la liste — pas celui du vehicule test qu'on vient de creer.

CONSEQUENCE MESUREE : deux clics ont ainsi signe un protocole
Uebernahme bidon (km, zustand, signature au doigt) sur DA-AB 1070, un
vehicule REEL importe (id `imp-da-ab-1070`, hors perimetre P-*), et non
sur le vehicule de test P-R12-PROTORPHAN vise. Le toast de succes de
l'app ne dit jamais SUR QUOI il vient d'ecrire : rien dans la sonde n'a
signale l'erreur avant une inspection du CORPS de l'ecriture reseau
(`fahrzeugId` du protokolle cree ne correspondait pas a celui du
vehicule tout juste cree).

REPARATION : `protokollAnlegen` ne touche jamais `zuordnungen` (la
source de verite des affectations, ecrite par un chemin different) —
seulement `protokolle` et le miroir `fahrzeuge[].mitarbeiterId`. La
reparation a donc pu : (1) retirer les deux entrees `protokolle`
parasites par leur id exact ; (2) recalculer le miroir `mitarbeiterId`
correct depuis la periode OUVERTE de `zuordnungen` (jamais depuis une
supposition) et ne le reecrire que si sa valeur actuelle etait bien
celle laissee par le geste fautif (garde anti-ecrasement d'une
modification concurrente legitime). Execute directement via
`window.storage.get/set` DANS la page authentifiee (le meme chemin de
CAS-par-version que l'app elle-meme emprunte pour chaque ecriture,
`src/supabase.js`), jamais par une requete REST reconstituee a la main
— la seule facon d'heriter gratuitement de la protection anti-collision
que l'app porte deja.

LA REGLE A EN GARDER : un fragment de sonde copie d'une sonde soeur
n'herite JAMAIS son hypothese de structure DOM sans la revalider sur
l'ECRAN CIBLE — deux composants qui SE RESSEMBLENT (memes classes
`.kf-item`, memes boutons) peuvent nicher leurs actions differemment.
La sonde corrigee (et toutes celles qui rejoueront ce geste) porte
desormais un GARDE-FOU explicite : apres ouverture du modal, le
`kennzeichen` affiche dans son en-tete est compare au vehicule vise
AVANT tout remplissage de champ — sur desaccord, ABANDON immediat,
avant la moindre ecriture.

## 29.08.2026 (nuit, sonnet) — R07, A7 : un « rien ne se valide tout seul » que le code lui-meme dit vouloir, et que l'ecran dement

ADOPTION d'un tick mort qui avait fini son travail sans le committer :
`docs/AUTOPILOT/V10/R07-A7-PANNE-401.json`, la sonde qui l'a produit et
quatre captures dormaient dans l'arbre depuis 23:38 la veille, verdict
`A_EXAMINER`, jamais portees au registre. Le nettoyage final du tick
mort (contre-epreuve : type et documents jetables absents) a ete
reverifie en production avant tout geste — rien de sale herite, la
seule chose manquante etait le CONSTAT.

CE QUE LA SONDE MONTRE, DEUX FOIS : un clic (deposer un document, puis
le controler) part pendant que l'Authorization du PATCH `app_state` est
cassee — un VRAI 401 du VRAI serveur, jamais une reponse fabriquee.
Les TROIS tentatives observees a chaque fois echouent bien 401. L'ecran
bascule sur la page de connexion, exactement le signal qu'on attend
d'un echec. Et pourtant, apres reconnexion et RELECTURE SERVEUR (pas le
miroir de l'onglet — un reload complet, une nouvelle session), le geste
a abouti : le document existe, et au second sous-test le meme document
est marque controle.

LA LECON : le code dit deja, en toutes lettres, l'inverse de ce qui est
mesure. `src/lib/storage.js`, commentaire n°339 : sur une session
morte (401), l'ecriture n'est PAS mise dans la file hors-ligne — parce
qu'une file promet « rien n'est perdu, envoye automatiquement », et
que cette promesse est fausse pour un 401 (il n'y a plus personne pour
signer). Le code REFUSE deja explicitement de faire ce que l'ecran a
pourtant fait. La casse d'Authorization de la sonde ne touche QUE les
requetes interceptees pendant sa fenetre active (3 secondes) ; le vrai
jeton du navigateur n'est jamais lui-meme invalide. Quelque chose, hors
de cette fenetre — un retry que la sonde n'a pas vu partir — profite du
vrai jeton resté valide pour faire aboutir un geste que l'utilisateur a
vu echouer, sans jamais le lui redemander.

LA REGLE A EN GARDER : un commentaire qui explique pourquoi le code
REFUSE un comportement est une PREUVE de l'intention, pas une preuve du
resultat — la seule preuve du resultat est l'ecran, mesure apres coup,
jamais le code relu seul. Constate n410 (K-0199) ; le chemin exact qui
contredit n°339 reste a trouver par un tick de JUGEMENT.

## 29.08 (R11, n391) : UNE BOITE MUETTE NE CACHE PAS UN MOT, ELLE CACHE UN NOMBRE

La corbeille d'un article d'inventaire ouvrait une boite qui ne portait que
son titre : « Artikel wirklich aus dem Inventar entfernen? ». Vingt-cinq
lignes, vingt-cinq corbeilles identiques, et rien pour dire laquelle. Le
constat, lu comme un defaut d'ergonomie, se laissait facilement remettre a
plus tard : il manque un nom, on l'ajoutera.

C'est en calculant la portee pour la lui donner que le vrai chiffre est
apparu, puis a l'ecran de production : cliquer OK sur cette ligne aurait
efface l'article ET SOIXANTE-SEIZE ECRITURES de suivi, plus une piece encore
dehors sur un chantier. La boite ne taisait pas le nom d'un objet, elle
taisait l'ampleur d'un geste. Un constat range en « confort » etait un
constat de perte de donnees qui s'ignorait.

DEUXIEME LECON, plus genante : la boite de la maison portait `text` et
`details` DEPUIS LE PREMIER JOUR, et son en-tete promettait noir sur blanc de
« nommer l'objet » et de « lister ce qui disparait ». Trois portes voisines du
meme ecran les remplissaient deja. Ce n'est donc ni une regle manquante ni une
regle fausse : c'est une regle ECRITE, DISPONIBLE, et jamais appelee sur cette
porte-la. La meme forme que le declencheur manquant, un cran plus bas : le
composant savait, l'appelant n'a jamais demande.

CE QUI EN EST TIRE POUR LA SUITE. Quand une porte destructrice ne dit rien,
la question n'est pas « quel libelle ecrire » mais « QU'EST-CE QUE CE GESTE
EMPORTE, exactement » ; on lit le repository avant de rediger la phrase. Ici
la lecture a rendu quatre choses que personne n'annoncait : les bewegungen,
les rueckgaben, celles encore en Pruefung, et la pierre tombale qui empeche un
article de Stammdaten de revenir. La phrase s'ecrit apres, toute seule.

REFUS MOTIVE, garde inchangee : la boite ne reclame pas le mot LOESCHEN comme
celle d'une Baustelle. Ce qui a ete mesure est une boite muette, pas une garde
trop faible ; durcir un geste d'entrepot courant sans mesure qui le demande
serait decider une regle de fond au passage.

## 29.08 (R01, tick sonnet, MESURE) : LES TROIS RESTES SONT TOUS DES « AUTRE MAIN », R01 SE MET DE COTE

Dossier instruit compile le 29.08 a 00:26, immediatement apres la
fermeture du transversal du lieu (K-0202, commit 9cdcca82). Arbre
verifie propre avant tout geste : les seuls fichiers non commites
appartiennent a le propriétaire (.claude/launch.json, package.json/lock,
Stellungnahme, capacitor.config.json, nul) et aux organes automatiques
(INSTRUIT/*.md, *-LETZTER-LAUF.json — churn routinier du Greffier/de la
Porte/de l'Oeil qui a produit ce dossier, rien a adopter comme travail
d'un worker mort).

RE-VERIFICATION DES TROIS RESTES DE R01, AUCUN NOUVEAU JOUABLE :

n404 (ausstand ne distingue pas session morte de hors ligne, K-0169) —
releve structurellement d'un tick de JUGEMENT (correction de code,
geste 4 interdit a un tick de MESURE). Confirme au registre : encore
ouvert, aucune entree de cloture depuis K-0169.

L'autre moitie d'A8 (bascule de langue) — re-lu dans le code
(src/legacy/App.jsx) : le selecteur qui gouverne l'affichage des ecrans
lit et ecrit `ui.lang` dans `app:ui`, un blob SERVEUR a cle UNIQUE, sans
suffixe de session ni d'utilisateur — reellement partage par TOUTE
session connectee en production. L'ecrire depuis un compte de test
changerait la langue de tout le monde en meme temps : hors mandat d'un
tick de mesure, deja etabli par un tick precedent (29.08 nuit) et
reconfirme ici sans rien ecrire.

La cloture retroactive reelle — appartient a R5 (la cloture comme
droit), ce dossier ne fait que LIRE cette frontiere (deja fait, TEST 53
et A6).

LA DIFFERENCE AVEC LE TICK PRECEDENT QUI AVAIT AUSSI TOUT TROUVE
INJOUABLE (29.08 nuit, meme BAUJOURNAL plus haut) : ce tick-la avait UN
bord encore self-resolving (A12, bloque par la charge memoire de la
machine partagee, pas par une autre main) et avait donc choisi de NE
PAS sortir BLOCKED — la cause se resolvait d'elle-meme. Ce bord est
depuis ferme (K-0202 et les entrees qui le precedent, meme journee) : il
ne reste plus aucune cause auto-resolvante. Les trois restes actuels
sont TOUS structurels — un tick de JUGEMENT, une decision de politique
hors du moteur, un mandat d'un autre Revier. Aucun ne se resout en
attendant. C'est exactement la clause « un dossier qui demande une
AUTRE MAIN se laisse dans la file » (Wortlaut 186) : ce tick sort donc
BLOCKED, pour la premiere fois sur ce dossier, et c'est un signal
correct, pas un echec — R01 est mesure jusqu'a l'os, ce qui reste
n'est plus du ressort de la mesure.

## 29.08 (R01, tick sonnet, MESURE) : DOSSIER REDISPATCHE SANS RIEN DE NEUF -- MEME BLOCAGE, RE-VERIFIE, PAS REJOUE EN ENTIER

Dossier instruit recu compile a 00:31, texte identique (memes trois
restes) a celui qui avait deja ete mesure et clos BLOCKED par le tick
precedent (commit d67d89b4, 02:30:36, meme journee). Arbre verifie
avant tout geste : rien d'attribuable a R01 dans les fichiers non
commites (fichiers de le propriétaire + churn routinier des organes + travail
en cours d'autres Reviers -- R07/R08/R11/R12 -- sur ce meme arbre
partage, comme deja note par le tick precedent).

RE-VERIFICATION DES TROIS RESTES, ZERO CHANGEMENT DEPUIS 02:30 :
n404 (K-0169) toujours OUVERT au registre, aucune entree de cloture --
releve d'un tick de JUGEMENT, hors mandat d'un tick de MESURE. La
bascule de langue (A8, app:ui) toujours un blob SERVEUR global a toute
session connectee -- toujours une decision de politique, pas une
mesure. La cloture retroactive reelle toujours propriete de R5.

Refaire la mesure complete du dossier aurait duplique un travail deja
fait a l'identique quinze minutes plus tot, sans rien apprendre de
nouveau : ce tick se limite donc a la re-verification et laisse le
verdict du tick precedent intact plutot que de le reecrire en double.
La cause du redispatch immediat n'est pas etablie par ce tick (peut-etre
une file du superviseur qui n'a pas encore vu la cloture precedente) --
signalee ici pour que le propriétaire la voie, pas tranchee.

R01 reste BLOCKED, meme motif que d67d89b4 : les trois restes sont tous
une AUTRE MAIN, aucun n'est mur.

## 29.08.2026 (R01, tick sonnet, MESURE) : TROISIEME REDISPATCH IDENTIQUE -- LE MEME BLOCAGE, LE SIGNAL DEVIENT LE FAIT

Dossier instruit recu compile a 00:34, texte identique (memes trois
restes) a celui deja mesure et clos BLOCKED par DEUX ticks precedents
consecutifs, le meme jour (d67d89b4 a 02:30, puis 69a62a6d a ~02:35).
Arbre verifie avant tout geste : rien d'attribuable a R01 ; un correctif
complet et teste (n409, planungsAssistent) laisse par un worker mort sur
R08 a ete ADOPTE et committe a part (commit 0a09b4ba) selon le contrat,
avant toute mesure R01.

RE-VERIFICATION, ZERO CHANGEMENT DEPUIS LE DERNIER TICK : n404 (K-0169)
toujours OUVERT au registre, aucune entree de cloture. A8 (bascule de
langue, app:ui) toujours un blob SERVEUR global a toute session
connectee. La cloture retroactive reelle toujours propriete de R5.
Aucun des trois n'a mûri en quinze minutes.

CE QUI CHANGE ICI : le tick precedent avait deja signale, sans trancher,
que la cause du redispatch immediat n'etait pas etablie. C'est
maintenant le TROISIEME redispatch consecutif du meme dossier inchange
en une seule nuit -- le signal lui-meme devient un fait a rapporter
plutot qu'a re-verifier en boucle : soit le superviseur redistribue R01
avant d'avoir lu la cloture BLOCKED precedente, soit rien ne distingue
encore, cote file, un dossier « mis de cote » d'un dossier « a reprendre ».
Aucune correction n'est du ressort de ce tick (le mecanisme de dispatch
n'est pas dans le mandat d'un Revier) -- deposee ici pour le propriétaire.

R01 reste BLOCKED, meme motif que d67d89b4 et 69a62a6d : les trois
restes sont tous une AUTRE MAIN, aucun n'est mur. Ce tick n'ajoute rien
au fond ; il ajoute le signal que la repetition elle-meme merite un
regard.

## 29.08.2026 (R01, tick sonnet, MESURE) : QUATRIEME REDISPATCH -- LA QUESTION D'A8 EST ENFIN POSEE PLUTOT QUE DECLINEE UNE NEUVIEME FOIS

Dossier instruit recu compile a 00:46, texte identique aux trois
redispatchs precedents de la meme nuit (d67d89b4, 69a62a6d, 19d995c2).
Arbre verifie avant tout geste : `git status` montre le meme churn que
les ticks precedents (fichiers de le propriétaire -- `.claude/launch.json`,
`package.json`, `package-lock.json`, jamais touches -- et des artefacts
non commites d'autres Reviers actifs sur le meme arbre partage --
R07/R08/R11/R12). Rien d'attribuable a R01, rien a adopter.

RE-VERIFICATION DES TROIS RESTES, ZERO CHANGEMENT DEPUIS 02:39 :
n404 (K-0169) toujours OUVERT, aucune entree de cloture -- releve d'un
tick de JUGEMENT. La cloture retroactive reelle toujours propriete de
R5. A8 (bascule de langue, `app:ui`) toujours decline pour le meme
motif -- et c'est precisement le troisieme reste qui a change de
traitement ce tick.

CE QUI EST NEUF : le grep du mot `app:ui` dans ce meme journal remonte
TREIZE occurrences avant ce tick, reparties sur au moins sept ticks
distincts depuis le 27.08 -- toutes disent la meme chose (blob serveur
global, postgres_changes, risque de meme famille que toucher l'argent)
et aucune ne pose la question qui permettrait de sortir de la boucle.
Ce tick lit le code une fois de plus pour verifier que rien n'a change
(`src/legacy/App.jsx` l.592/713/810, `src/lib/kanalstatus.js` --
confirme identique), puis DEPOSE LA QUESTION EN FRAGEN plutot que de la
decliner une neuvieme fois : `docs/AUTOPILOT/V10/FRAGEN/Q24.md`, trois
branches (une fenetre de test existe-t-elle et comment un tick la
verifie-t-il par lui-meme ; faut-il un point d'entree dedie, hors
mandat d'un tick de mesure ; ou A8 doit-il se deposer comme hors
perimetre PERMANENT du moteur, au meme titre que R5, pour que R01
puisse pretendre a SEC sans l'attendre). Poser une question de doctrine
est un geste explicitement permis par le contrat (« une question de
doctrine se pose au format FRAGEN, elle ne se tranche pas ») -- ce
tick ne tranche rien, il route enfin la question vers le propriétaire au lieu
de la re-mesurer sans fin.

AUCUNE ECRITURE SUR `app:ui` NI AILLEURS EN PRODUCTION CE TICK -- la
question porte sur si et comment ce geste peut se faire sans risque,
elle ne se contourne pas en l'essayant.

R01 reste BLOCKED, memes deux restes structurels (n404, cloture
retroactive) ; le troisieme (A8) n'est plus un reste identique repete
mais une question deposee, dans l'attente de la decision de le propriétaire
(Q24).


## 29.08.2026 (R08, K-0076, JUGEMENT) : UN NETTOYAGE QUI NE REGARDE PAS N'EST PAS UN NETTOYAGE

Le sol de semis se rend, c'est la discipline. Ce tick a decouvert que
depuis K-0190, il ne se rendait pas -- et que l'instrument disait le
contraire, en toute bonne foi.

La sequence du probe de classement pose une qualification de semis sur
un Mitarbeiter de test, puis, a la fin, revient dans Stammdaten pour
l'effacer. Il cherchait la ligne par son nom parmi les `div.drow`, ne la
trouvait pas, et ecrivait `ligne quali introuvable (deja absente ?)`. Le
texte de la page ne contenait pas le nom non plus. Deux signaux
concordants, une conclusion : sol rendu.

La liste des Nachweise ne montre QUE le Mitarbeiter selectionne dans son
select. Apres re-navigation, le select est revenu a son defaut. La ligne
existait, elle n'etait simplement pas a l'ecran. « Introuvable » voulait
dire « pas affiche », jamais « efface ».

Mesure de ce tick, avec re-selection du candidat AVANT de conclure :
DEUX lignes `Sakra-Schein (R08 probe)` vivaient encore dans le dossier de
P-R01-TEILZEIT80 en production. Celle de K-0190, posee trois heures plus
tot et declaree nettoyee, et celle de ce tick -- car le probe, ne voyant
pas la premiere au chargement, en avait pose une seconde. Effacees en
comptant a chaque tour (2, puis 1, puis 0), absence re-verifiee apres
rechargement complet de la page.

CE QUI EST DE LA MEME FAMILLE QUE `garde-fou-cache-manque` ET QUE LE
`port-ouvert-navigateur-mort` : un signal negatif -- rien trouve, rien
affiche, rien dans le texte -- n'est une preuve d'absence que si l'on a
d'abord prouve qu'on REGARDAIT AU BON ENDROIT. Sans ce prealable, un
ecran vide et un ecran propre rendent le meme JSON.

Le second correctif d'instrument du meme tick dit la meme chose a
l'envers : la puce du candidat recule est rendue en MAJUSCULES par la
CSS (`🎓 OHNE SCHEIN`), et la sonde la cherchait en minuscules. Elle
comptait zero marque sur un ecran qui en portait trois -- cette fois
l'instrument aurait fait passer un ecran CORRECT pour muet, et un tick
suivant aurait rouvert un defaut inexistant. Les deux sens de l'erreur
coutent, et les deux viennent de la meme cause : on croit lire l'ecran,
on lit sa propre hypothese sur l'ecran.

## 29.08.2026 (R01, tick sonnet, MESURE) : CINQUIEME REDISPATCH -- LA QUESTION QUE K-0169 LAISSAIT OUVERTE POUR LE JUGE EST REPONDUE PAR LA LECTURE, PAS PAR LE CODE

Dossier instruit recu compile a 00:52, texte identique aux quatre
redispatchs precedents de la meme nuit (d67d89b4, 69a62a6d, 19d995c2,
c48ab3db). Arbre verifie avant tout geste : un seul fichier hors de
l'etat commite, `scripts/v10/oeil/r08-test13-export-probe.mjs`, modifie
a la minute meme de la verification -- signe d'un autre worker VIVANT
sur R08 au meme instant, pas d'un mort a adopter. Rien attribuable a
R01.

RE-VERIFICATION DES TROIS RESTES, ZERO CHANGEMENT : n404 (K-0169)
toujours OUVERT au registre (aucune entree `clot` ne le cite) ; Q24
toujours OUVERTE en FRAGEN, en attente de la decision de le propriétaire ; la
cloture retroactive reelle toujours propriete de R5.

CE QUI EST NEUF, ET CE N'EST PAS LE SIGNAL DE LA REPETITION REDIT UNE
TROISIEME FOIS : K-0169 (n404) laissait explicitement une question au
tick de JUGEMENT a venir -- le banc `n339-die-tote-sitzung-log-weiter`
couvre-t-il deja ce chemin (edition pendant un 401 puis reconnexion),
"ce qu'il ne semble pas faire aujourd'hui (a verifier)". Un tick de
MESURE peut LIRE un banc existant sans l'executer ni le corriger --
c'est exactement le geste tente ici, et il rapporte plus que ce que la
question attendait : le banc ne SILENCE pas ce chemin, il l'AFFIRME a
l'envers. Le test KETTE 14 (l.256-272) construit precisement le
scenario de n404 -- `sSet` pendant `ERR_ABGELAUFEN`, puis `heile()`,
puis `ausstandSenden()` -- et EXIGE que l'ecriture reparte seule
(`r.gesendet===1`, `r.offen===0`), sans aucune reconfirmation. C'est le
contraire de ce que le commentaire du code qu'il garde (storage.js
l.200-207) annonce lui-meme ("vrai sous un tunnel, FAUX sur un 401").

CONSEQUENCE ECRITE AU REGISTRE (K-0227), POUR LE PROCHAIN TICK DE
JUGEMENT : corriger n404 cote implementation SANS toucher ce test le
fera tomber en ROUGE par construction -- attendu, pas une regression.
Le test 14 doit changer d'intention en meme temps que le code (verifier
l'ABSENCE de renvoi sans confirmation pour une cause session-morte,
symetrique du test 12 qui verifie deja la PRESENCE du renvoi pour un
vrai tunnel).

LA LECON, POUR LA SERIE : une question laissee "a verifier par le
prochain tick" n'a pas besoin d'attendre le tick qui a le mandat de
CORRIGER pour recevoir sa reponse -- LIRE le banc etait deja dans le
mandat d'une mesure, et la reponse trouvee (le test dit le contraire de
ce qu'on esperait, pas rien) vaut mieux qu'un silence repete.

R01 reste BLOCKED, memes trois restes structurels (n404, Q24, cloture
retroactive) -- mais n404 arrive desormais au juge avec une piste de
test verifiee au lieu d'une question ouverte.


## 29.08.2026 (K-0079, JUGEMENT) : UNE QUESTION QU'ON MESURE AVANT DE LA POSER ARRIVE AU DECIDEUR AVEC SES CHIFFRES

K-0079 est arrive au juge en ayant deja tue un tick au timeout, et sans
porter le moindre defaut : son fait principal (TEST 39 A12, la Schulung
verrouille reellement une Zuweisung) etait VERT a l'ecran, toast
verbatim et contre-epreuve comprises. Sous la regle du 29.08 il aurait
du entrer au registre comme `bericht` ; depose comme `konstat`, il a
occupe la file du correcteur et coute 75 minutes d'opus a un dossier
qui n'avait rien a corriger. C'est exactement le tri que la regle
existe pour eviter, et il faudra du temps pour que les mesureurs


## 01.09.2026 (K-1099, R11, MESURE) : LE BAC A SABLE N'EST PAS UNE OPTION QUAND ON ESSAIE L'ECRITURE

register.mjs le dit lui-meme en commentaire (l.27-28) : « le banc ecrit
dans un bac a sable (JOSAN_V10_REGISTER_DIR) : les registres reels ne
recoivent JAMAIS une entree d'essai. » Un tick R11 a voulu verifier
la signature de `schreibeEintrag` avant d'ecrire son bericht reel, et
a lance l'appel directement contre le registre de PRODUCTION sans
poser cette variable d'environnement -- par oubli, pas par doute sur
la regle. Resultat : K-1099, schluessel
`R11|tick-2026-09-01-1816-redispatch-verification-drift-l21-l180-l221`,
`was:"TEST"`, ecrit pour de vrai dans KONSTATE.jsonl.

Le registre est append only : K-1099 ne s'efface pas. Comme il porte
`art:'bericht'` (donc `AUS_DER_REIHE`, jamais dans la file d'un
correcteur), il ne bloque et ne fait rien juger a tort -- mais il
reste un bruit permanent au registre, cout d'un geste qui n'avait
besoin d'aucune ecriture reelle pour se verifier : lire le fichier
`register.mjs` suffisait.

LA LECON, POUR LA SERIE : tester l'ECRITURE d'un outil du Greffier
exige TOUJOURS `JOSAN_V10_REGISTER_DIR` pointe vers un dossier
jetable, y compris pour un essai « juste pour voir la forme du retour ».
Si le doute porte sur la signature d'une fonction, LIRE la fonction
repond deja, sans toucher au registre du tout.
l'appliquent.

Ce que K-0079 laissait vraiment ouvert, c'etait une QUESTION, et elle
etait explicitement routee ailleurs : la ligne creee par
« + Mitarbeiter » parait aussitot au mosaique comme un poste ouvert
« (offen) · 100 SI », avant tout nom -- voulu, ou derive du commentaire
du 06.08 qui la promet « inerte tant qu'aucun nom n'est saisi » ?

LA TENTATION ETAIT DE LA TRANSMETTRE TELLE QUELLE, comme K-0079
l'avait fait. Rejouer le geste pour la voir de ses yeux aurait demande
d'ECRIRE dans le plan de production, a une heure ou cinq mesureurs y
travaillaient (log de la serie, 06:28) : le risque n'etait pas
theorique, deux des objets concernes sont des terrains de campagne
encore vivants.

LE GESTE QUI A MARCHE : LIRE, pas rejouer. Le plan reel a ete parcouru
semaine par semaine en lecture seule, dans un couloir de navigateur
dedie. La question factuelle a repondu d'elle-meme : 16 lignes
« (offen) » sur 51 lignes de personnel, sur 5 des 17 semaines, deux
fonctions seulement (`100 SI` 14 fois -- la premiere de la liste --,
`150 SA` 2 fois), et AUCUNE sur une Baustelle d'exploitation : que des
objets de campagne, plus cinq cartes sans titre en KW 35. Puis un
Kasten ouvert, toujours sans rien ecrire, a montre jusqu'ou va cette
ligne : trois noms vides, trois fonctions `100 SI`, et l'assistant qui
exige, verbatim, « Schein fur 100 SI » -- une fonction que personne
n'a choisie commande deja le classement des candidats. Et le code dit
ou ca s'arrete : `weekEinsaetze` ecarte toute ligne sans nom, donc pas
d'Einsatz, pas de Bestaetigung, pas de Lohn, pas de Nachweis.

LA LECON, POUR LA SERIE : une question laissee ouverte par un tick de
mesure ne se transmet pas telle quelle quand elle peut se MESURER
autrement. La lecture a repondu a la moitie factuelle -- ou le poste
ouvert vit, combien, sur quoi, ce qu'il commande, ou il s'arrete -- et
n'a laisse a le propriétaire que la moitie qui lui revient vraiment : faut-il
pre-choisir la premiere fonction de la liste ? C'est Q25, trois
branches, avec ces chiffres dedans plutot qu'une supposition.

CE QUI N'A PAS ETE FAIT, ET POURQUOI. Le commentaire du 06.08 (App.jsx
l.3021-3024) est imprecis : la ligne n'est pas « inerte », elle est
sans effet sur une PERSONNE. Il n'a pas ete corrige. La branche 2 de
Q25 (la ligne doit naitre sans fonction) le renverserait entierement,
et on n'ecrit pas noir sur blanc une intention qu'une reponse attendue
peut dementir -- pas plus qu'on ne fait passer la Porte et un deploiement
a cinq mesureurs pour une phrase qui va peut-etre changer demain.

DEUX LECONS DE TICK PAYEES EN CHEMIN, ET ELLES SE TIENNENT.

La premiere : DANS UN ARBRE PARTAGE, UNE PREUVE NON COMMITTEE N'EXISTE
PAS. Les deux rapports JSON et les captures de ce tick, ecrits a 06h40,
avaient disparu quand est venu le moment de les mettre au depot -- comme
avaient disparu, sous mes yeux entre deux `git status`, les captures
`r12-a13-*.jpeg` d'un tick voisin. Cinq mesureurs vivent dans le meme
worktree et le premier geste du contrat est d'ADOPTER un arbre sale « ou
d'annuler » : ce qui n'est attribuable a personne se fait effacer, et
c'est le comportement voulu. La regle qui en sort est simple et vaut
pour tout tick : produire une preuve et la COMMITTER dans la foulee,
jamais a la fin du tick.

La seconde est venue de la premiere, et elle vaut plus qu'elle. En
rejouant le scan pour reconstituer la preuve perdue, le compte des
postes ouverts n'etait plus 16 mais 17 -- quinze minutes d'ecart, meme
plan, memes 51 lignes de personnel. La dix-septieme etait sur
P-R08-BAUSTELLE : l'objet meme sur lequel K-0079 avait produit puis
nettoye son residu la veille, et sur lequel un mesureur R08 travaillait
a cette heure. La lecon que K-0079 avait ecrite noir sur blanc pour les
ticks suivants (« + Mitarbeiter n'est pas une navigation neutre :
supprime la ligne et re-verifie la carte ») n'a donc pas ete appliquee
par le tick suivant qui a touche le meme objet.

CE QUE CA CHANGE POUR LA CAMPAGNE : le compte des postes ouverts n'est
pas un etat a nettoyer une fois, c'est un ROBINET que la campagne
alimente elle-meme, tick apres tick. Un nettoyage sans la discipline de
sonde sera defait dans l'heure. La ligne neuve n'a pas ete effacee ici :
elle appartient a un tick VIVANT, et la retirer aurait ete commettre
exactement la faute que ce jugement reproche. Elle est NOMMEE au
registre pour que le tick qui l'a posee la reconnaisse.

## 29.08 · Quatre bancs verts sur une convention que personne n'ecrivait

Le defaut n°393 est mort a l'ecran de production ce matin : le chip
« ⚠ >10h » parait desormais sur la ligne au moment meme de la saisie, et
la pastille « ⚠ » sur la carte du mosaique pendant la violation. Les deux
se taisaient la veille. La cause tenait en une clef : le plan ecrivait
`alain pierre nguemnang|5`, trois lecteurs sur quatre demandaient
`Alain Pierre Nguemnang|5`.

CE QUI VAUT D'ETRE RETENU N'EST PAS LA CORRECTION, C'EST POURQUOI ELLE A
MIS SI LONGTEMPS A VENIR. Quatre bancs couvraient ces lecteurs, et les
quatre etaient VERTS. Ils l'etaient parce qu'ils fabriquaient eux-memes
la carte qu'ils donnaient a lire, et qu'ils la fabriquaient dans la casse
d'origine : `{ "Anna Weber|2": [">10h"] }`. Aucun ecrivain reel n'a jamais
pose une telle clef. Le lecteur etait faux, la donnee de banc l'etait
autant, et les deux erreurs s'accordaient si bien qu'elles se prouvaient
mutuellement justes.

LA REGLE QUI EN SORT : un banc qui fabrique a la main la donnee qu'un
autre module ECRIT ne mesure pas ce module, il mesure l'idee que le
redacteur du banc s'en faisait. Quand deux organes se parlent par une
clef, une carte ou un identifiant, le banc doit faire ECRIRE le vrai
ecrivain -- ici `arbzgMap(semaine)` -- et faire LIRE le vrai lecteur.
C'est la seule forme qui casse quand la convention diverge. Et la
convention, elle, cesse d'etre une concatenation recopiee : elle devient
une fonction, `arbzgSchluessel`, appelee des deux cotes.

Cette famille de defaut a un nom de plus, a cote du declencheur manquant
et du garde-fou qui cache le manque : LE BANC QUI SE PARLE A LUI-MEME.

Une seconde lecon, plus petite, payee dans le meme tick : le premier
essai de la sonde de production est mort avant son nettoyage, en laissant
le Kasten a douze heures dans le vrai plan. Restaurer « la valeur qu'on a
lue en arrivant » aurait alors grave le semis au lieu de l'effacer. Une
sonde qui ecrit dans la production doit connaitre l'etat d'ORIGINE, pas
seulement celui qu'elle a trouve.


## 29.08.2026 : LA COLLISION DE NUMERO, SOUS FORTE CONCURRENCE DE TICK

Deux ticks MESURE, l'un sur R12, l'autre sur R11, ont chacun nomme leur
defaut neuf `n419` a quelques secondes d'ecart, chacun ayant relu le
registre pour verifier "le dernier numero pris" AVANT de voir l'ecriture
de l'autre. Le greffier (`register.mjs#naechsteId`) protege deja les
identifiants `K-xxxx` en relisant le fichier a CHAQUE appel -- exactement
la lecon des collisions d'id, apprise deux fois et corrigee une bonne
fois. Mais le champ `defekt` (le numero `nXXX` qu'un tick choisit pour
NOMMER son constat) est un texte libre, sans le meme filet : deux ticks
qui grep le registre au meme instant peuvent tomber sur le meme nombre.

CE QUI A ETE FAIT : le tick arrive second (par la date du commit qui a
fixe le numero dans RETEST-QUEUE.md/le message de commit) a renomme son
propre defaut (K-0256 -> `n420`, K-0262 fait foi) plutot que de laisser
deux `n419` distincts vivre dans le meme registre. Le registre restant
append-only, l'entree d'origine (K-0256) n'a pas ete reecrite -- une
entree de correspondance a ete ajoutee a cote.

LA REGLE QUI EN SORT, POUR LA SUITE : sous forte concurrence (plusieurs
Reviere actifs sur le meme arbre), re-grep le plus haut `nXXX` connu
juste AVANT d'ecrire le konstat final -- pas seulement au debut du tick,
ou l'ecart entre la lecture et l'ecriture est celui qui casse. A defaut,
la correction apres-coup (comme ici) reste possible et honnete, au prix
d'une ligne de plus.


## 29.08.2026 : UNE ATTENTE FIXE APRES UNE ECRITURE NE MESURE PAS L'APP, ELLE MESURE LA CHANCE

La sonde TEST 70 (R12, TÜV et Wartung) posait trois etats successifs de
`tuevBis` sur un vehicule et relisait, apres chaque Speichern, la couleur
rendue sur deux surfaces : la carte de la Fahrzeugliste et l'onglet
TÜV & Wartung. Six lectures. Cinq justes. La sixieme, la premiere de la
serie, est revenue `null`, et la sonde a rendu un verdict ROUGE sur une
application parfaitement saine. Il a fallu un tick entier pour defaire ce
verdict, puis un second pour le juger et le clore.

Ce qui l'a produit : `await new Promise(s => setTimeout(s, 500))` apres
le clic « Speichern », puis lecture. Cinq cent millisecondes ont suffi
cinq fois sur six. La fois ou elles n'ont pas suffi etait le PREMIER
Speichern de la session, celui qui paie le reveil du chemin d'ecriture.
La sonde de recontrole a reproduit exactement cette condition et a lu la
bonne valeur des le premier essai de poll, en 58 millisecondes : le
retard n'etait meme pas systematique, juste une course qui s'est jouee
une fois du mauvais cote.

LE SIGNE QUI AURAIT DU ALERTER TOUT DE SUITE, et qui etait deja dans le
rapport de la sonde d'origine : au moment meme du `null`, la surface
soeur lisait correctement la MEME donnee, sur la MEME date, et la rendait
en rouge avec le bon libelle. Deux lectures du meme fait divergeaient. Or
un fait n'a qu'un etat : quand deux lectures divergent, c'est la LECTURE
qu'on soupconne, jamais l'application d'abord. Le rapport contenait sa
propre refutation et personne ne l'a lue comme telle.

LA REGLE QUI EN SORT : apres une ecriture, on POLLE jusqu'a la valeur
attendue avec un plafond, on ne dort jamais un nombre rond. Le pilote
officiel (`scripts/v10/fahrer.mjs`) fait deja precisement cela avec
`stabil()`, qui attend que l'ecran se TAISE au lieu de compter les
millisecondes ; ces deux sondes ne s'en servaient pas et se sont ecrit
leur propre attente. Ecrire son pilote a cote du pilote, c'est se priver
des lecons deja payees. Et le corollaire de tri, sous la regle du 29.08 :
un `null` isole, contredit par une surface soeur verte, se RAPPORTE le
temps d'etre recontrole -- il ne se declare pas defaut avant.


## 29.08.2026 (R01, tick sonnet, MESURE) : QUINZIEME REDISPATCH -- LA MEME NUIT, LES MEMES TROIS RESTES, AUCUNE MAIN NEUVE

Dossier instruit recu, texte inchange depuis les quatorze redispatchs
precedents. Arbre partage verifie avant tout geste : rien a adopter
pour R01 -- les fichiers dirty rencontres restent soit les fichiers de
le propriétaire (hors contrat), soit des ecritures de workers R07/R08/R11
VIVANTS a la seconde meme (K-0263 appose a 05:58:55Z, une minute avant
cette verification).

LES TROIS RESTES RE-VERIFIES A LA SOURCE, ZERO CHANGEMENT : n404
(K-0169/K-0227) toujours OUVERT au registre, aucune entree `art:clot`
ne le cite ; Q24 (docs/AUTOPILOT/V10/FRAGEN/Q24.md) toujours ETAT
OUVERTE, aucune reponse de le propriétaire deposee ; R5 n'apparait toujours pas
comme cle active dans `revier_stand` -- la cloture retroactive reste
hors de portee de ce Revier. Toute la batterie (A1-A15) et les neuf
TESTs du scenario restent clos et verts, verifie par lecture directe
plutot que suppose depuis les redispatchs precedents.

CE QUI CHANGE DANS CE TICK, ET C'EST LE SEUL GESTE NEUF : la longueur
de l'entree. Le onzieme redispatch avait deja nomme le cout d'une
reformulation integrale a chaque passage ; ce tick applique la lecon
plutot que de la repeter -- verification fraiche et complete faite
(pas supposee depuis KAMPAGNE-STAND.json), mais l'ecriture reste courte
et renvoie aux quatorze entrees precedentes pour le detail. Rien n'est
perdu a raccourcir : le fait qui manque encore (un juge pour n404, une
reponse de le propriétaire pour Q24, un tick R5 pour la cloture) ne devient pas
plus vrai a force d'etre reecrit en entier.

R01 reste BLOCKED, memes trois restes structurels, sans quinzieme
reformulation integrale d'un fait deja mur (Wortlaut 178/186).


## 29.08.2026 (R07, tick sonnet, MESURE) : UN CHIP MAJUSCULE PAR CSS TROMPE innerText -- LA SONDE CHERCHAIT "geliefert", L'ECRAN RENDAIT "GELIEFERT"

TEST 39 A13 (trace Schulung/PSA, K-0263/n421) : le banc cherchait la
Bestellung a supprimer par `tr.innerText.includes(artNom) &&
tr.innerText.includes("geliefert")` -- exactement le motif deja utilise
avec succes par K-0176/K-0252 (A11). Cette fois le clic de nettoyage
n'a rien trouve, silencieusement (`if (clicSuppBestOk) {...}` sans
`throw`), et la Bestellung + sa Kostenposition sont restees en
production le temps du tick. Cause : le chip `.kf-chip` porte un
`text-transform` CSS (voir styles.js) qui rend "GELIEFERT" a l'ecran ;
`element.innerText` reflete le texte APRES transformation visuelle
(contrairement a `textContent`, qui aurait garde "geliefert"). Un
selecteur de nettoyage qui filtre sur un MOT D'ETAT affiche doit donc
comparer en case-insensible (`.toUpperCase()` des deux cotes), jamais
supposer que la casse du code source survit au rendu. Nettoye par un
second banc (scripts/v10/tmp/r07-a13-nettoyage.mjs), contre-epreuve
verte. A11 avait eu de la chance : son texte de recherche ("geliefert")
etait a la fois le statut ET un mot du bouton "📦 geliefert" (qui,
lui, ne subit AUCUN text-transform) -- deux occurrences dans la meme
ligne, une seule doit correspondre. Ici le bouton avait deja disparu
(post-livraison), ne laissant que le chip transforme : le piege n'est
visible qu'apres le premier succes qui l'a masque.

Meme tick, deuxieme lecon (deja versee une fois par K-0262, reconfirmee
ici) : sous forte concurrence de workers sur le meme arbre, le champ
libre `defekt` (n-numeros) n'a AUCUNE protection de collision -- trois
ticks (R07/R11/R12) ont chacun lu "n418" comme dernier numero dans la
meme fenetre de quelques secondes et pris tous les trois "n419".
K-0265 resout la troisieme collision (K-0263 -> n421). Un re-grep juste
avant l'ecriture finale du konstat reduit le risque sans l'annuler.

## 29.08.2026 (R08, tick sonnet, MESURE) : UN CHAMP CONTROLE QUI REFUSE A CHAQUE FRAPPE NE PEUT PAS SE REMPLIR CARACTERE PAR CARACTERE -- IL FAUT L'ECRIRE ATOMIQUEMENT

Rubrique A13 (K-0259, confirmation a l'ecran -> n422/K-0268) : poser un
Mitarbeiter enregistre (P-R01-VOLLZEIT) sur le champ GEMELDET ALS en
tapant CARACTERE PAR CARACTERE (setter + evenement 'input' par
caractere, comme un clavier physique) a echoue -- pas a cause d'un bug
du banc, mais parce que le champ REFUSE REELLEMENT chaque prefixe
partiel (maSuchen exige une correspondance EXACTE, jamais un prefixe :
logic.js l.50-54) et, etant controle par React (value={pd.gemeldet||
""}), se REINITIALISE a vide des que le toast de refus (un etat
distinct) provoque un re-rendu. Le meme nom, ecrit en UN SEUL
evenement 'input' portant la chaine complete (l'equivalent d'une
selection reelle dans la datalist), a reussi immediatement. Constate
comme defaut a part entiere (n423/K-0269, l'utilisateur humain qui
tape au clavier rencontre exactement cette meme boucle de refus), mais
c'est aussi une LECON DE METHODE pour tout banc futur qui pose un nom
dans un champ `<input list=...>` valide par une porte cote ecriture :
JAMAIS accumuler caractere par caractere quand la porte exige un
match exact -- ecrire la valeur complete en un seul setter+evenement,
comme le ferait une vraie selection de suggestion.

Deuxieme lecon, plus etroite : l'ecran PROTOKOLL/Verlauf (n°99) n'est
visible que par Administrator/GF/Teamleiter (App.jsx l.1239-1245) --
absent du menu d'un compte einsatzleiter (mesure au diagnostic de ce
tick). Tout banc R08/Verlauf doit se connecter en role master.

## 29.08.2026 (K-0084, JUGEMENT) : UN INSTRUMENT QUI MULTIPLIE UN ECRAN PAR UN AXE QUE L'ECRAN N'A PAS FABRIQUE DES FAITS FANTOMES

Le dossier arrivait avec une phrase simple : « l'Oeil voit pixels rouge
sur anmeldung.tablette.dunkel ». Le tick a trouve deux choses, et il a
fallu les separer pour que ni l'une ni l'autre ne soit perdue.

La premiere est banale et bonne : l'ecart n'existe plus. Sur le build du
jour, la cellule rend exactement l'empreinte approuvee au manifeste le
27.08, la matrice entiere est verte, et la meme empreinte sort de
josan-cockpit.de. Le manifeste n'a pas bouge d'un octet, donc ce vert
n'a pas ete achete par une re-approbation silencieuse.

La seconde explique tout le reste. Les six cellules de la matrice ne
rendaient que trois images. L'Oeil armait le theme par la preference du
systeme ; l'app ne lit cette preference nulle part, elle pose le theme
par un attribut sur la racine, et seulement une fois l'utilisateur
charge. Les deux mecaniques ne se sont jamais rencontrees. Chaque
cellule « dunkel » photographiait donc le rendu de sa jumelle « hell »,
octet pour octet, sur le sol local comme en production.

Ce qui s'est paye, c'est le registre. Deux konstats deposes a deux
secondes d'intervalle, l'un pour tablette.dunkel et l'autre pour
arbeitsplatz.dunkel, n'etaient pas deux faits : c'etaient deux copies.
Et le constat du 28.08 qui s'inquietait de « l'ecart qui se deplace
d'un lauf a l'autre » regardait, sans le savoir, des cellules qui ne
bougent jamais seules mais toujours par paires. La bonne intuition
(quelque chose ne colle pas) avait derriere elle une mauvaise cause
(l'instrument serait du bruit). La cause vraie etait plus simple et plus
grave : l'instrument annoncait une couverture qu'il n'avait pas.

La reparation tient en deux moities, et la seconde compte autant que la
premiere. L'Oeil arme desormais aussi l'attribut que l'app lit, avant le
premier rendu, de sorte que l'axe sera une vraie mesure des qu'un ecran
a theme entrera dans la matrice. Et surtout, le rapport NOMME le
doublon : « 6 cellules declarees, 3 images distinctes ». Informatif,
jamais rouge : un trou de couverture se juge, il ne se confond pas avec
une regression, et une Porte qui rougirait la-dessus bloquerait le
deploiement qui le comble.

LA LEÇON, pour la serie : avant de declarer rouge une cellule de l'Oeil,
regarder sa jumelle. Et plus generalement, quand un instrument fabrique
ses cellules en multipliant des axes (largeur x theme x ecran), il
promet un produit ; il ne mesure ce produit que si CHAQUE axe agit
vraiment sur CHAQUE ecran. Un axe inerte ne rend pas la mesure fausse :
il la rend double, ce qui est pire, parce que le double a l'air d'une
confirmation.

CE QUI N'A PAS ETE TRANCHE, ET POURQUOI. L'Anmeldung est aujourd'hui une
affiche : photo de rail, marque doree, carte de verre, fond ecrit en
dur. Faut-il qu'elle suive la preference du systeme, ou reste-t-elle un
ecran d'image unique dont on retire l'axe ? C'est une regle de fond, et
elle appartient a le propriétaire. Elle part en Q28, avec ses chiffres et sans
preference.

## 29.08.2026 (K-0085, JUGEMENT) : UN VERT NE PROUVE RIEN CONTRE UN ROUGE INTERMITTENT, IL FAUT FAIRE REVENIR L'EMPREINTE

Le dossier ressemblait au precedent : « l'Oeil voit pixels rouge sur
anmeldung.arbeitsplatz.hell ». La tentation etait donc de le refermer de
la meme facon, en montrant que la cellule etait un double. Elle ne
l'etait pas. arbeitsplatz.hell est l'originale de sa paire : c'est
sa jumelle « dunkel » qui la copie, jamais l'inverse. Le fait etait
autonome, et il exigeait sa propre reponse.

Le rejeu donnait le vert tout de suite, comme les vingt-cinq laufs
enregistres avant lui. C'est exactement la ou un tick presse aurait
signe : l'ecart a disparu, le manifeste est intact, la production rend
la meme image, dossier clos. Ce vert-la n'apprend pourtant rien. Un
rouge qui n'apparait qu'une fois sur vingt-sept ne se refute pas par un
vingt-huitieme vert : on ne fait que retirer le meme ticket gagnant.

La question utile n'etait pas « est-ce encore rouge ? » mais « d'ou
venait ce rouge ? ». Le rapport de l'Oeil garde l'empreinte de chaque
capture, et git garde tous les rapports. Relus un par un, les vingt-sept
laufs disent une chose que la file de konstats ne disait pas : deux
rouges seulement, et celui du 28.08 au matin laisse vertes les trois
premieres cellules puis noircit les trois suivantes, les deux d'une meme
largeur portant la MEME empreinte neuve. Ce n'est pas du bruit tire au
sort a chaque capture : c'est un etat de la page, stable, qui s'installe.

Le fond de l'Anmeldung est une video posee derriere un poster. Chrome ne
peint le film qu'une fois les donnees arrivees ; avant, il peint le
poster. L'Oeil figeait bien la video, mais il la figeait AVANT de
verifier qu'il y avait de quoi figer, et quand rien ne venait il
renoncait au bout d'une seconde et demie, en silence, puis
photographiait. Ecarter le fichier video du sol servi suffit a faire
revenir les empreintes exactes des rouges du 28.08, sur le build
d'aujourd'hui, un jour et deux builds plus tard. Le defaut n'etait plus
une hypothese : il revenait sur commande.

Ce silence a coute cher. La ronde depose un konstat par cellule des
qu'une empreinte s'ecarte : un seul lauf a donc fabrique trois faits qui
n'en etaient pas. Puis un constat a nomme cela « bruit d'instrument » en
accusant la police et l'antialiasing, et un second l'a rectifie en
« l'instrument est deterministe, ce sont les builds qui varient »,
mesure a l'appui : deux laufs consecutifs identiques au pixel. Les deux
raisonnaient juste sur ce qu'ils voyaient. Mais une panne rare et
dependante de la charge est invisible a deux laufs consecutifs sur une
machine calme, et l'hypothese des builds tombe des que le build du jour
reproduit les empreintes de la veille.

LA LEÇON, pour la serie : devant une mesure intermittente, le vert n'est
pas une preuve, c'est un tirage. Tant qu'on ne sait pas FAIRE REVENIR
l'empreinte du rouge, on ne sait pas ce qu'on a mesure, et tout ce qu'on
ecrit dessus est une conjecture bien redigee. La reproduction d'abord,
le correctif ensuite. Corollaire pour les instruments : quand un outil
attend quelque chose avec un delai de secours, ce delai finira par
tomber ; ce qu'il fait alors doit etre ECRIT, jamais suppose. Ici il
suffisait que la cellule dise « je n'ai pas pu geler » au lieu de dire
« les pixels ont change ». La premiere phrase se juge en dix secondes,
la seconde a mobilise trois ticks.

## 29.08.2026 (R08, MESURE) : UN COULOIR ISOLE LE NAVIGATEUR, JAMAIS LA CELLULE QU'IL ECRIT

Dossier R08, rubrique A4 (LES DECLENCHEURS) : la notification a la pose
tient-elle « qui, quand, une fois » ? Le code (App.jsx#setP l.3150-3153)
appelle `melde(schichtZuweisungNotif(...))` sous garde d'une cle en
memoire (`zuweisNotifiziert.current`, par semaine+bloc+jour+nom) jamais
nettoyee par un retrait -- l'hypothese, lisible au code seul, etait
qu'une SECONDE pose de la MEME cellule dans la MEME session ne renotifie
plus. Hypothese non tranchee ce tick : la mesure a l'ecran n'a pas pu
aboutir, pour une raison qui vaut d'etre ecrite.

La cellule ciblee (P-R08-BAUSTELLE, Samstag KW 35, ligne FUNKTION
« 100 SI ») est le meme semis que K-0268/K-0269 ont pose puis retire
il y a moins d'une heure. Ce tick l'a lue quatre fois, a des minutes
d'ecart, sans jamais y ecrire (chaque tentative de pose s'est arretee
plus tot, « ligne introuvable ») : « (offen) » -> « P-R01-VOLLZEIT
affecte » -> « aucune ligne d'equipe rendue du tout » sur la MEME
carte, au MEME chargement de page, sans qu'aucun geste de ce tick n'en
soit la cause. Au meme moment, dix processus `node` tournaient
(`tasklist` releve a 07:00 environ) : plusieurs ouvriers du pool
travaillaient en parallele, et neuf commits sont arrives pendant ce
seul tick (K-0084, K-0085, R11 vingtieme main, R01, R12 -- `git log`
fait foi).

LA LEÇON. Le couloir (`JOSAN_V10_PROFIL`, Wortlaut 187) isole le
NAVIGATEUR -- deux mesureurs ne se disputent jamais le meme profil
Chrome. Il n'isole PAS la CELLULE : `P-R08-BAUSTELLE` est un semis de
campagne partage (174/175, « RESTENT »), et le meme geste (`setP` sur
la meme ligne) reste ecrivable par n'importe quel couloir en meme
temps. Une note de tick precedent (« retire, verifie vide ») ne prouve
donc PAS l'etat au moment ou un tick SUIVANT s'en sert -- elle prouve
seulement l'etat au moment ou ELLE a ete ecrite. Corollaire pour la
serie : un semis partage se relit toujours IMMEDIATEMENT avant d'ecrire
dedans, jamais sur la foi d'un rapport meme recent ; et une mesure qui
exige un avant/apres stable sur un semis partage doit soit verrouiller
sa fenetre (semis dedie au tick, jamais partage), soit accepter de ne
pas conclure plutot que de signer un ecart qu'elle n'a pas cause.

CE TICK N'A DONC RIEN ECRIT NI CONSTATE SUR A4 -- l'hypothese reste
ouverte, a rejouer sur un semis qui n'appartient qu'au tick qui la
mesure. ADOPTION : `r11tick/` (profil Chrome complet, ~5,7 Mo, jamais
suivi par git) trouve a la racine du depot au demarrage de ce tick --
navigateur d'un tick mort qui n'avait pas ferme sa session -- supprime.

## 29.08.2026 (K-0086, JUGEMENT) : UNE SONDE QUI REFAIT LE REGLAGE DE L'INSTRUMENT MESURE SES PROPRES DRAPEAUX

Le fait a juger etait le dernier rouge du paquet du 28.08 :
« l'Oeil voit pixels rouge sur anmeldung.arbeitsplatz.dunkel ». Ses deux
voisins etaient deja clos (K-0084 le doublon de cellules, K-0085 le
poster de la video), et le contrat veut que le verdict soit l'ecran de
la production. J'ai donc ecrit une sonde jetable : puppeteer, 1440x900,
josan-cockpit.de, le meme gel de video que l'Oeil, les memes styles
figes, la meme attente des polices, le meme delai de 700 ms. Elle a
rendu l'empreinte fd2759ea95c6f47a la ou le manifeste porte
3687937198fa4522, et le meme ecart sur les six cellules.

J'ai failli l'ecrire. Production et sol local servaient pourtant le
MEME build (m8ShU8Ld, verifie au nom des assets des deux cotes), le
meme scrollY, la meme carte au pixel pres (x 530, y 437,1, 380x372 des
deux cotes), les memes polices Inter chargees depuis le meme CDN.
4,6 % des pixels differaient quand meme, uniquement dans la colonne
centrale, sans le moindre decalage geometrique (la correlation donne
dx 0, dy 0). Autrement dit : la meme geometrie, d'autres couleurs. Ce
sont les bords des glyphes.

LA CAUSE. L'Oeil ne lance pas un navigateur, il lance un navigateur
REGLE : `--disable-lcd-text`, `--font-render-hinting=none`,
`--disable-gpu`, `--force-color-profile=srgb`,
`--force-device-scale-factor=1`. Ma sonde n'en avait aucun. Elle ne
comparait donc pas la production a la reference : elle comparait son
propre rendu de texte a celui de l'Oeil. Vise avec l'instrument
lui-meme (`--url https://josan-cockpit.de`), la production rend les six
empreintes du manifeste, octet pour octet, deux laufs de suite.

LA LEÇON. Une reference n'est pas une image, c'est une image PLUS le
reglage qui l'a produite. Refaire le geste d'un instrument sans refaire
son reglage ne mesure pas la chose : cela mesure l'ecart entre deux
instruments, et cet ecart a toutes les apparences d'une regression --
un ecart net, reproductible, localise. La regle pour la serie : pour
verifier ce qu'un organe mesure, on LANCE L'ORGANE en le faisant viser
ailleurs ; on ne reecrit pas sa main. C'est la meme famille que « un
banc n'est pas un navigateur », d'un cran plus fin : ici les deux
etaient des navigateurs, et c'est le reglage qui mentait.

CE QUE LE TICK A CORRIGE AU PASSAGE. Faire viser l'Oeil ailleurs
ecrasait son propre etat : il ecrivait dans
`OEIL-LETZTER-LAUF.json`, le fichier meme que la ronde lit pour deposer
ses konstats. Un lauf sur la production remplacait donc en silence le
rapport du sol propre -- pendant ce tick, sauve et remis a la main, ce
qui ne se demande a personne et que personne ne devine. Desormais un
sol etranger ecrit A COTE, sous son hote
(`OEIL-LETZTER-LAUF.josan-cockpit.de.json`), la ligne finale annonce le
fichier reellement ecrit, et `--referenz` depuis un sol etranger est
REFUSE avec son motif : le referentiel ne se grave pas avec des pixels
venus d'ailleurs. Banc `src/__tests__/v10.oeil-sol-etranger.test.js`,
3 assertions, rouges avant, vertes apres, puis les deux moities jouees
pour de vrai contre la production (refus a l'exit 2 sans rien ecrire ;
lauf normal qui laisse le rapport de l'organe et le manifeste
inchanges, md5 a l'appui).

## 29.08.2026 (R01, MESURE) : REDISPATCHER N'EST PAS REJOUER — LE BALAYAGE COMPLET TROUVE CE QUE LE CONTROLE DES TROIS RESTES NE VOIT JAMAIS

R01 en etait a plus de vingt redispatches identiques d'affilee, chacun
concluant la meme chose : n404 attend un juge, Q24 attend le propriétaire, R5
est hors mandat, donc BLOCKED, et rien de plus a faire. Chaque tick
re-verifiait ces trois faits A LA SOURCE (registre, FRAGEN, cles de
revier_stand) — consciencieusement, mais toujours la MEME chose.

Ce tick a pose la question differemment : les trois restes sont-ils
vraiment TOUT ce qui reste jouable ? Le dossier porte trente sondes
SCHIRM committees et rejouables, et aucun des vingt redispatches
precedents n'en avait relance une seule — chacun s'etait content de
relire des textes deja ecrits. Rejouer le balayage complet en
PRODUKTION (`schirm.mjs --produktion --profil <couloir> --filtre lohn`)
a immediatement rendu ROUGE `lohn-a1-freigabe-gesperrt`, 21/26 —
une mesure qui n'avait RIEN a voir avec les trois restes connus.

LA CAUSE, LUE JAMAIS SUPPOSEE : parmi les six semis P-R01-* poses le
27.08 (Wortlaut 174/175, cense RESTER valides toute la campagne), un
seul — P-R01-WERKSTUDENT — avait perdu son document Pflicht
Bahnarzt-Untersuchung. Les cinq autres comptes portaient encore leurs
cinq documents, valides et geprueft. L'app n'avait rien fait de faux :
elle avait exactement applique le verrou que Wortlaut 174/175 decrit.
Le trou vivait dans le SEMIS, pas dans le code — et rien dans le
registre ne le nommait, parce que rien n'etait alle le relire depuis
sa pose.

REPARE au meme titre qu'un semis se repare (Wortlaut 186 : « reparable
par toi — session, semis, sol sale ? Repare et continue »), par le VRAI
formulaire de la Verwaltung, meme gabarit que les cinq autres comptes.
La sonde rejouee ensuite est VERT, 26/26.

LA LECON, POUR LA SERIE. Un dossier BLOCKED sur trois faits precis
n'est pas un dossier EPUISE : « rien de neuf a mesurer » et « rien de
neuf VERIFIE » ne sont pas la meme phrase. Vingt ticks ont verifie que
les trois memes portes restaient fermees ; aucun n'a verifie que les
portes deja ouvertes le restaient. Un semis de campagne (Wortlaut
174/175, cense RESTER) vit sur un arbre PARTAGE (Wortlaut 187) — il
peut se degrader sans qu'aucun tick ne l'ecrive expres, exactement
comme le n°387 l'a deja etabli pour une cellule de planning. La seule
facon de le savoir est de REJOUER la preuve d'ecran, pas de relire le
registre qui la resume. Corollaire pour un dossier au long cours et
redispatche : avant de conclure BLOCKED a l'identique, rejouer au
moins une fois la batterie REJOUABLE existante plutot que de ne
re-verifier que les faits deja nommes comme bloquants — c'est souvent
le seul geste qui reste reellement neuf.


## 29.08.2026 (R11, tick sonnet, MESURE) : L'INDEX GIT EST PARTAGE, PAS SEULEMENT LE FICHIER

Vingt-troisieme main R11 (K-0305) : « git add » cible deux fichiers
nommement (KAMPAGNE-STAND.json, KONSTATE.jsonl), « git commit » suit
dans la meme respiration -- et le commit qui en sort porte NEUF
fichiers, dont six appartenant a un correctif d'un autre couloir
(K-0087, ronde.mjs/porte.mjs/schirm.mjs/deux bancs de test), jamais
ajoutes par ce tick.

LA CAUSE : l'arbre est partage (Wortlaut, note deja connue), mais
l'INDEX git (.git/index) l'est aussi -- un seul fichier, un seul
process a la fois y ecrit. Entre le « git add » de ce tick et son
« git commit », un autre worker (couloir C, K-0087) a execute son
propre « git add » sur SES fichiers, dans le MEME index partage. Le
« git commit » qui a suivi n'a pas commite ce que CE tick avait
ajoute : il a commite l'etat de l'index au moment ou il s'est execute,
peu importe qui l'a rempli.

CE QUI A LIMITE LES DEGATS : le correctif etranger etait fini,
coherent et sain (verifie apres coup : vitest 71/71 vert sur les deux
fichiers de test touches, eslint propre sur les cinq fichiers de
code) -- un commit qui melange deux dossiers reste FAUX dans son
message (« R11 » alors qu'il porte aussi K-0087) mais ne casse rien
sur le depot. Le risque non realise ce jour-la : si le correctif
etranger avait ete a MOITIE ecrit au moment du « git add » concurrent,
ce tick l'aurait commite CASSE sous son propre nom, sans l'avoir
jamais lu.

LA LECON : entre « git add <chemins> » et « git commit », ne JAMAIS
supposer que l'index ne contient que ce qu'on y a mis -- un
« git diff --cached --stat » juste AVANT le commit, sur un arbre
partage a forte concurrence de tick, n'est pas une precaution
superflue mais la seule maniere de savoir ce que le commit va
reellement porter. Le geste sur, s'il existe : ne pas laisser passer
de temps ni de gestes couteux (verification, ecriture de registre)
entre le « git add » cible et le « git commit » qui le suit -- reduire
la fenetre de course, comme un clic double se ferme par une ref
synchrone plutot qu'un etat React differe (meme famille que
K-0170/n405).

## 29.08.2026 (K-0087, JUGEMENT) : DEUX DEFAUTS QUI SE CACHAIENT L'UN L'AUTRE — UN ETAT PARTAGE N'EFFACE PAS SEULEMENT DES PREUVES, IL FABRIQUE DU SILENCE

LE FAIT ÉTAIT DÉJÀ DANS L'ARBRE, ET IL DISAIT PLUS QUE SON CONSTAT. K-0087 décrivait un effacement : `SCHIRM-LETZTER-LAUF.json` est un seul fichier pour trois appelants (la ronde du couloir A toutes les dix minutes, la Porte en P5, la Porte en P7), et le dernier écrivain emporte la preuve du précédent. Le 28.08 à 10:17, un P7 ROUGE avait ainsi disparu sous la ronde de 11:00. Aucune reproduction n'a été nécessaire ce matin : `PORTE-LETZTER-LAUF.json`, daté du jour à 07:09, portait déjà ceci pour SES DEUX marches, `{marche: "P5", mode: "PRODUKTION", gespielt: 1}` et `{marche: "P7", mode: "PRODUKTION", gespielt: 1}`. Or P5 lance `--serveur`, donc LOKAL, et un lauf complet compte trente-cinq sondes, pas une. Ces deux lignes étaient la copie d'un rapport ÉTRANGER : celui d'un tick de mesure de 02:05, une sonde filtrée sur la production, dont le fichier traînait encore sur le disque. La Porte n'avait donc pas seulement perdu sa mesure, elle en avait ATTESTÉ une autre sous son propre nom.

CE QUE ÇA CHANGE À LA NATURE DU DÉFAUT. Un rapport écrasé, c'est une preuve manquante : on la regrette, on rejoue. Un rapport SUBSTITUÉ, c'est une preuve fausse : elle se lit sans bruit, elle se cite, elle passe pour ce qu'elle n'est pas. Le mot « VERTE » de la Porte de 07:09 restait vrai, son verdict venant des codes de sortie ; mais tout ce qu'elle DISAIT avoir mesuré appartenait à quelqu'un d'autre.

LE CORRECTIF DE K-0087, DEUX MOITIÉS. La première suit le chemin ouvert par K-0086 pour l'Œil : le NOM du rapport appartient à l'APPELANT, plus à l'organe. `JOSAN_V10_SCHIRM_RAPPORT` porte un nom de fichier, validé comme tel (un `.json` simple, jamais un chemin ; une variable d'environnement ne doit pas pouvoir faire écrire SCHIRM hors du dossier des rapports, et le refus porte son motif, exit 2). La ronde écrit `SCHIRM-RONDE-A.json`, la Porte `SCHIRM-PORTE-P5.json` puis `SCHIRM-PORTE-P7.json`, et chacun relit CELUI-LÀ. Un appel à la main garde le fichier historique. La seconde moitié est celle qui compte : séparer les chemins empêche la prochaine collision, elle n'apprend rien à la Porte sur ce qu'elle lit. Un rapport qu'une marche ne peut pas ATTRIBUER ne s'atteste donc plus. `schirmBefund` reçoit le mode qu'il a DEMANDÉ, LOKAL pour P5 et PRODUKTION pour P7, et le compare à celui du rapport qu'il ouvre ; discordance ou fichier illisible, il écrit `attribution: "REFUSEE"` ou `"IMPOSSIBLE"` avec son motif, l'appel relevé et l'heure du rapport fautif, au lieu de recopier des chiffres. Le relevé décrit, il ne juge pas : il ne touche pas au verdict de la marche, sinon il éteindrait des déploiements sains.

ET C'EST CE REFUS QUI A FAIT SORTIR L'AUTRE DÉFAUT DE L'OMBRE, LE MÊME MATIN. Première Porte jouée avec la garde neuve : P5 vert, P7 vert, et les deux marches déclarant « je ne peux RIEN dire de ce que j'ai mesuré, mon rapport est introuvable ». Aucun des deux fichiers n'existait. La cause était dans le dossier des sondes : `lohn-a1-schreibrecht-cloture-rollen.schirm.mjs` n'était pas une sonde. Aucun `export const probe`, et une dernière ligne `process.exit(rouges === 0 ? 0 : 1)`. Comme il portait le suffixe des sondes, SCHIRM l'importait — et un `process.exit` au corps d'un module s'exécute À L'IMPORT. Depuis son arrivée le 28.08 à 14:50, **aucun lauf non filtré de SCHIRM n'est jamais allé au bout** : cinq sondes sur trente-cinq, mort AVEC LE CODE 0, aucun rapport écrit. La Porte voyait « P5 vert », « P7 vert », et allait lire le fichier partagé d'un tiers. Toutes les marches P5 et P7 vertes de la dernière journée ne mesuraient rien, et la ronde du couloir A ne déposait plus rien non plus.

DEUX DÉFAUTS QUI SE CACHAIENT L'UN L'AUTRE, ET C'EST LA LEÇON. Le fichier partagé n'était pas seulement une preuve fragile : il était le COMPLICE du second défaut. Un organe qui meurt sans écrire se voit tout de suite, si l'on va lire là où il aurait dû écrire et qu'on n'y trouve rien. Mais il y avait toujours, à cet endroit, un rapport plausible déposé par quelqu'un d'autre. Le partage ne rendait pas la mesure fausse : il rendait l'ABSENCE de mesure invisible. Quand un état partagé sert de réponse par défaut, il n'efface pas seulement des preuves, il fabrique du silence là où un vide aurait crié.

LE CADRE SE GARDE DONC LUI-MÊME, ET AVANT L'IMPORT. Une fois le module chargé, il est trop tard : on ne survit pas au `process.exit` d'autrui. SCHIRM lit désormais la SOURCE de chaque fichier de `proben/` avant de l'importer, commentaires retirés ; un `process.exit` au corps du module, ou l'absence d'`export const probe`, et le fichier est REFUSÉ, nommé, et le lauf passe ROUGE. Un organe de mesure qui n'a pas pu tout jouer ne rend pas un vert. Le lauf autonome, lui, n'est pas supprimé : il vit maintenant dans `scripts/v10/schirm/laeufe/`, où les lancements à la main ont le droit de décider de leur code de sortie et où SCHIRM ne les importe pas.

LA PREUVE, À L'ORGANE. Rouge-avant de K-0087 : l'artefact du jour, déjà cité, plus les deux `attribution: "IMPOSSIBLE"` de la Porte de 09:40. Vert-après : deux appelants lancés ENSEMBLE sur la production, `SCHIRM-PREUVE-K0087-A.json` et `SCHIRM-PREUVE-K0087-B.json`, `joue_le` identique à la milliseconde, 07:32:27.472Z pour les deux ; sous l'ancien code, l'un des deux n'existerait pas. Rouge-avant du second défaut : SCHIRM mourant après cinq sondes, code 0, sans rapport. Vert-après : `SCHIRM-K0087-COMPLET-PROD.json`, trente-quatre sondes traversées jusqu'au bout, quatre jouées vertes et trente sautées AVEC LEUR MOTIF, rapport écrit sous le nom demandé. Puis la Porte entière, ses deux marches attribuées.

ET LE RAPPORT SAIT MAINTENANT DIRE DE QUI IL EST. Chaque rapport de SCHIRM porte son propre nom (`rapport`) et l'appel qui l'a produit (`aufruf`). C'est ce champ qui rend le refus d'attribution lisible : la Porte ne dit pas seulement « ce n'est pas le mien », elle dit de qui il est.

CE QUI RESTE PERDU, ET CE QUI RESTE À REFAIRE. Le détail du P7 ROUGE du 28.08 à 10:17 est irrécupérable ; les avertissements pdf.js `standardFontDataUrl` sur une sonde authentifiée (règle n°365) restent à juger au prochain P7 qui les rencontrera. Et surtout : tout ce que P5, P7 et le couloir A ont dit de vert entre le 28.08 14:50 et ce matin ne repose sur rien. Ce n'est pas à ce tick de re-décider de l'état des Reviers ; c'est aux ticks qui les tiennent, prévenus par ce journal et par le registre.

ET LA PORTE ENTIÈRE, POUR FINIR, A DIT CE QU'ELLE MESURE. P5 : quatre sondes jouées, trente SAUTÉES avec leur motif, `attribution` sûre, mode LOKAL comme il se doit — le relevé de n°373 respire à nouveau, pour la première fois depuis le 28.08 14:50. P7, sur la production, profil branché : **trente-quatre sondes jouées, aucune sautée**, mode PRODUKTION, attribution sûre, rapport conservé sous `SCHIRM-PORTE-P7.json`. Et P7 est ROUGE, sur cinq sondes : `chrome-handy-daumen` (le rôle Administrator actif), `lohn-a10-zuschlagregel-loeschen` (trace résiduelle d'un run précédent, puis la règle témoin disparue de l'écran), `lohn-funktionszusatz-je-mann` (la section STUNDENLÖHNE JE MITARBEITER ne se rend pas), `lohn-panne` (deux saisies en attente au lieu d'une), `lohn-poids-population` (lignes rendues 8 contre « Summe » 9, en août 2026). Ce tick ne les juge pas : ils sont déposés au registre, chacun avec son fichier de preuve, pour les mains qui tiennent ces rubriques. Plusieurs portent la signature du semis partagé entre couloirs, la leçon du jour ; d'autres non. Enfin, la question que K-0087 laissait ouverte a sa réponse : les avertissements pdf.js `standardFontDataUrl` sont bien revenus à ce P7, et ils n'ont fait rougir AUCUNE sonde. La trace perdue du 28.08 10:17 ne revient pas, mais la question qu'elle emportait est refermée.

## 29.08.2026 (K-0090, JUGEMENT) : LA SONDE DESIGNAIT SA VICTIME PAR UNE DATE QUE L'ECRAN N'ECRIT PAS, ET SA CONTRE-EPREUVE COMPTAIT AU LIEU DE NOMMER

LE DOSSIER DEMANDAIT UNE CLOTURE, PAS UNE ENQUETE. K-0090 disait le medical loeschbar (entree 74 du Wortlaut) clique et vert a l'ecran, deux fausses alarmes examinees et ecartees, rien a corriger. Le geste attendu tenait en une ligne de registre. Mais un tick de jugement rejoue avant de clore, et le rejeu a ouvert quelque chose que personne ne cherchait.

CE QUE LA SONDE FAISAIT VRAIMENT. Pour ne pas toucher aux documents reels du fixture, elle deposait un exemplaire marque (Bahnarzt, 2020-01-01 vers 2099-01-01), puis retrouvait sa propre piece a l'ecran par un filtre simple : porte le nom du Mitarbeiter, et ne contient pas 2031, l'annee des documents d'origine. Or la puce d'echeance ne rend pas l'annee en quatre chiffres. Elle rend `tag(d.ablaufAm)`, c'est-a-dire `31.12.31`. Le mot 2031 n'apparait nulle part sur cet ecran, et n'y a jamais apparu. Le filtre n'excluait donc rien du tout : il rendait trois candidats sur trois, et `items[0]` prenait le PREMIER document de la liste, un document reel, Pflicht, geprueft. Le rapport le disait, noir sur blanc, dans un champ que personne n'avait lu comme une alarme : `item_cible_identifie: "3 candidats"`. La phrase etait la, au 28.08 comme au 29.08, et elle ne criait pas.

POURQUOI RIEN NE L'A VU PENDANT UNE JOURNEE. Parce que la contre-epreuve comparait des NOMBRES. `medDocsAnzahl` avant egale `medDocsAnzahl` apres : c'est vrai quoi qu'il arrive, puisqu'un depot ajoute un et une suppression retire un, quelle que soit l'identite du supprime. La sonde deposait un marqueur, detruisait un document Pflicht, et concluait que le sol etait rendu. Le KV, lui, gardait tout : `Bahnarzt-Untersuchung 2026-01-02 vers 2031-12-31, geprueft`, cree le 27.08 a 13:00, `deletedAt 2026-08-28T10:20:06.817Z`, pose par le passage MEME qui affirmait ce document intact. Et ce tick-ci a reproduit le degat une seconde fois, sur la `Psychologische Untersuchung`, avant d'en trouver la cause. Deux documents Pflicht detruits en production, sur deux jours, par l'instrument charge de prouver que rien ne casse.

LA LECON, ET ELLE DEPASSE CETTE SONDE. Une contre-epreuve qui COMPTE ne prouve pas qu'un sol est rendu : elle prouve qu'il a la meme taille. Ce qui se compare, ce sont des IDENTITES, la liste des survivants un par un. Et une sonde qui SUPPRIME doit nommer sa victime ou refuser d'agir : `items[0]` dans un lot ambigu n'est pas une cible, c'est un tirage au sort en production. La sonde s'arrete desormais quand elle compte autre chose qu'un seul candidat, elle designe par ce que l'ecran ECRIT vraiment, au format de l'app, et elle verifie a la fin que les survivants sont les memes, par identifiant.

LE SOL, RENDU A L'ECRAN ET NON AU KV. Marqueur de test reste vivant supprime par sa boite de confirmation, `Psychologische Untersuchung` redeposee par le formulaire (02.01.2026 vers 31.12.2031), remise geprueft par le bouton du dossier. Verification hors sonde : `WER IST NICHT PLANBAR (70)`, P-R01-WERKSTUDENT absent de la liste des bloques, ses cinq documents Pflicht gultig et geprueft. Le premier document detruit, celui du 28.08, avait deja ete restaure a 07:30 par une main anterieure qui ne savait pas non plus pourquoi il manquait.

## 29.08.2026 (K-0337, MESURE) : LA MEME RESERVE REDECLINEE VINGT-NEUF FOIS N'EST PAS UNE RESERVE MORTE, C'EST UNE QUESTION JAMAIS POSEE

R11 en etait a son cinquieme redispatch identique d'affilee (apres K-0299, K-0305, K-0317, K-0327), chacun concluant independamment qu'aucune part neuve n'etait jouable. La lecon de Q24 (R01, A8) disait deja que redecliner la meme phrase huit fois n'apprend rien de plus qu'une fois. Ce tick a verifie qu'elle vaut au-dela d'un seul Revier : A14 (le poids, « cent articles, mille unites ») n'est pas propre a R11, elle est ecrite mot pour mot dans les DIX-SEPT dossiers de la battery, et le registre la cite vingt-neuf fois sans qu'aucune de ces citations n'ait jamais pose la question qui la debloquerait. Meme chose pour l.220 (le Fehlschlag qui ne previent personne) : notee depuis le 22.08, redeclinee par quatre ticks R11, jamais formalisee, alors que la ligne elle-meme contient deja la question exacte a poser a le propriétaire.

LA LECON : une reserve qui revient identique tick apres tick n'est pas forcement une reserve qui attend une autre main de MESURE ou de JUGEMENT — elle peut attendre une DECISION qui n'a jamais ete formellement demandee, cachee dans une phrase de commentaire ecrite une fois puis recopiee sans jamais devenir une question. Le reflexe correct, avant de rejouer un cinquieme redispatch a l'identique, est de relire le "reste_ouvert" des mains precedentes et de se demander laquelle de ces reserves n'a encore JAMAIS ete portee au format FRAGEN — et de la poser, plutot que de la reconfirmer une fois de plus.

DEUX CHOSES QUI VONT AVEC, ET QUI DISENT L'ETAT DE L'ARBRE. La premiere : le tick est mort une fois sur `session absente` alors que le jeton du profil etait VIVANT, trois lectures a quatre secondes rendant toutes `WIRD GELADEN` quand un second `goto` rendait le menu entier dans la seconde. Ce n'est pas de la lenteur, c'est un chargement mort, et `ecran()` recharge maintenant au lieu de tendre une page morte a la sonde qui l'appelle. La seconde : pendant que ce tick jouait, une autre main a adopte son arbre non committe, repris ses fichiers a mi-course, et ecrit au registre que le rejeu etait VERT. Le rejeu cite etait precisement celui qui detruisait le fixture. Rien a defaire la-dedans, mais quelque chose a retenir : sur un arbre partage, un correctif a moitie ecrit se fait attester par un tiers avant d'etre fini, et le registre garde alors deux entrees sinceres qui disent le contraire l'une de l'autre. Ce sont K-0330 et K-0332 qui les raccordent.

## 29.08.2026 (K-0093, JUGEMENT) : UNE CAPTURE N'EST PAS UN TÉMOIN FIABLE D'UN ÉCRAN QUI N'EST PAS ENCORE LÀ

LE DOSSIER DISAIT « la sonde anmeldung-formular est ROUGE en production », avec cinq assertions tombées d'un coup : zéro formulaire, zéro champ, bouton nul, zéro onglet. Cinq échecs simultanés ne ressemblent pas à un défaut, ils ressemblent à un écran qu'on n'a pas attendu. La sonde attendait ici 1500 ms fixes après `domcontentloaded` ; or `domcontentloaded` ne dit rien du montage d'une SPA, il dit que le HTML est arrivé.

CE QUE ONZE MANCHES EN PRODUCTION ONT ÉTABLI. Le formulaire de connexion finit toujours par se rendre, onze fois sur onze. Mais trois fois sur onze, à l'instant exact où la sonde lisait, le DOM portait encore le splash « Lädt … ». Et la manche fautive `nominal-5` ne subissait aucun bridage, ni processeur ni réseau : `domcontentloaded` seul a mis de 0,8 s à 13,1 s selon les manches. Aucun délai fixe ne pouvait couvrir cet écart, et allonger le délai n'aurait fait que déplacer le seuil. La sonde écoute désormais le rendu réel, avec un plafond de 30 s au-delà duquel elle rougit sous son propre nom, en citant l'écran qu'elle a vraiment lu : si le formulaire n'arrive jamais, c'est un fait sur le produit, et il doit continuer de crier.

LE BANC A FAIT MIEUX QU'ILLUSTRER. Sous bridage processeur, la version d'AVANT, tirée telle quelle de `HEAD`, a reproduit les cinq fehl de K-0093 mot pour mot et dans l'ordre ; la version d'APRÈS a tenu huit tours sur huit, puis dix assertions vertes en production par l'instrument réel. Le produit n'a pas été touché, et il n'avait pas à l'être.

MAIS LA LEÇON PAYÉE EST AILLEURS, ET ELLE M'A COÛTÉ UNE CONCLUSION FAUSSE. Voulant une capture du splash qui se prouve elle-même, j'avais posé une garde : photographier, puis relire le DOM juste après la prise, et ne garder l'image que si l'écran n'avait pas changé. Les huit essais ont été rejetés, et j'en ai conclu par écrit que l'obturateur lui-même achevait le rendu, donc qu'aucune preuve d'écran n'était possible. C'était faux. L'image était bonne — fond sombre, « Lädt … », aucun formulaire — et son poids la trahissait déjà, 7,9 ko contre 78 ko dès que le fond photographique est là. Ce n'est pas la prise qui avait fait apparaître le formulaire, c'est le temps écoulé entre la prise et ma relecture de contrôle. Sur un écran légitimement en cours de montage, « rien n'a changé après la photo » ne peut être vrai que si le rendu reste bloqué plus longtemps que l'obturateur : ma garde confondait « la caméra a menti » et « le monde a bougé après la photo », et elle rejetait donc des captures vraies.

CE QUI RESTE VRAI, ET QUI VAUT AU-DELÀ DE CETTE SONDE. Une capture n'est pas un témoin fiable d'un écran transitoire : `Page.captureScreenshot` attend une frame rendue, et sur une page en cours de montage la frame rendue peut être celle d'après le montage. C'est exactement ce qui est arrivé aux captures par manche : `v10-k0093-cpu8.jpeg` et `v10-k0093-cpu10.jpeg` montrent le formulaire alors que leur manche avait lu le splash. Elles n'attestent pas l'instant lu, elles attestent seulement que le produit finit par rendre. Le DOM lu établit le fait, l'image l'illustre quand elle a eu de la chance, et il faut vérifier laquelle des deux on tient avant de la citer en preuve. Corollaire pour les clôtures : citer « les captures » en bloc, comme le fait K-0370, met sur le même rang une image qui prouve et une image qui illustre.

ENFIN, L'ARBRE PARTAGÉ A REJOUÉ SON TOUR, ET CETTE FOIS SANS DÉGÂT. Pendant que je mesurais, un tick R08 a pris mon arbre non committé pour celui d'un mort, l'a committé et a clos le dossier. Son récit est fidèle, parce que mon travail était fini quand il l'a pris ; c'est la seule raison. La ligne du 29.08 sur K-0330 et K-0332 disait le même risque avec un correctif à moitié écrit, et l'issue avait été autre. Ce qui manque des deux côtés est le même geste : vérifier qu'un worker est MORT par la table des processus, jamais par l'air abandonné de son arbre.


## 29.08.2026 (K-0094, JUGEMENT) : RENDRE UNE SONDE PLUS PATIENTE PEUT LA RENDRE AVEUGLE, ET UN PREMIER REJEU VERT NE CLÔT PAS UN FAIT DE COURSE

LE DOSSIER ÉTAIT LE JUMEAU EXACT DU PRÉCÉDENT, récolté onze millisecondes plus tôt dans le même lauf : `lohn-ohne-sitzung` ROUGE en production, mais avec un seul fehl, et il ne parlait pas de l'écran — `exception: TimeoutError: Navigation timeout of 30000 ms exceeded`. La sonde ne s'était pas trompée sur ce qu'elle voyait : elle était morte sur sa PREMIÈRE ligne, sans jouer une seule de ses quinze assertions. Une sonde de sécurité qui ne prouve rien du tout est pire qu'une sonde qui se trompe, parce qu'elle ne laisse même pas de trace de ce qu'elle aurait dû regarder.

LE PIÈGE, D'ABORD, ET IL ÉTAIT TENDU DÈS LA PREMIÈRE MINUTE. Rejouée telle quelle en production, la sonde est VERTE du premier coup, quinze assertions sur quinze. Il aurait été facile, et faux, d'écrire là que le fait avait disparu. Un fehl qui est une exception de DÉLAI n'est pas un fait sur l'écran, c'est un fait de COURSE : il ne se montre que sous la charge qui l'a produit, et la charge du 28.08 à 10:53 — un lauf complet de trente-cinq sondes, des workers concurrents — n'était plus là. Un vert obtenu dans des conditions que le rouge n'a jamais connues ne réfute rien. Il a fallu reconstruire la charge pour revoir le fait, et il est revenu trois fois sur trois, avec la phrase de K-0094 à la lettre.

CE QUE LA MESURE A ÉTABLI, ET QUI DISCULPE LE PRODUIT. Sans bridage, `domcontentloaded` sur `/lohn` met de 1,1 s à 4,7 s : jamais près des trente secondes. Sous bridage processeur et réseau, il met 46 à 50 s, et le formulaire de connexion se rend à 57-59 s. L'écran ARRIVE toujours, trois manches sur trois. Et surveillé en continu de bout en bout, il n'a jamais porté un seul montant en euros ni un seul mot de la paie : le refus tient pendant toute la montée. La capture prise à la seconde 30, l'instant exact où l'ancienne sonde abandonnait, montre « JOSAN COCKPIT WIRD GELADEN » et rien d'autre. Le produit n'a pas été touché, et il n'avait pas à l'être.

UN PLAFOND DE NAVIGATION N'EST PAS UN VERDICT. Que le HTML tarde n'est pas un fait de sécurité ; le fait de sécurité est ce que l'écran PORTE. Le dépassement se mesure donc et la sonde continue, tandis qu'une vraie panne de réseau, qui n'est pas un dépassement de délai, remonte toujours. C'était deux fois la leçon de K-0093 dans le même fichier : le plafond par défaut d'abord, puis les 1500 ms fixes après `domcontentloaded` juste en dessous.

MAIS LA LEÇON PAYÉE EST AILLEURS, ET ELLE VISE LE CORRECTIF LUI-MÊME. Remplacer un délai fixe par une attente du rendu réel est juste, et c'est ce que K-0093 a fait passer dans plusieurs sondes. Sur une sonde qui prouve un REFUS, ce même geste est un piège. Attendre l'état final, c'est renoncer à tout l'intervalle qui y mène — et l'intervalle est précisément l'endroit où une fuite se produirait. Un écran de paie qui paraîtrait une seconde avant d'être renvoyé vers la connexion était encore attrapable par l'ancienne lecture à instant fixe, qui pouvait tomber dessus ; il devenait invisible à une sonde qui attend patiemment le formulaire et ne regarde que lui. Plus patiente, la sonde serait devenue plus aveugle, et personne ne l'aurait vu, parce qu'elle serait restée verte.

CE QUI A DONC ÉTÉ FAIT, ET QUI VAUT AU-DELÀ DE CETTE SONDE : ON NE SE CONTENTE PAS D'ATTENDRE, ON VEILLE. Une veille est armée à la CRÉATION DU DOCUMENT, avant le premier rendu, et retient le pire de tout l'intervalle : le nombre maximal de montants aperçus, et si un mot de la paie a jamais paru. Deux assertions neuves en sortent, quinze deviennent dix-sept, et la sonde prouve désormais le refus sur TOUTE la durée de la montée au lieu d'un seul instant. Elle est plus patiente ET plus sévère qu'avant. La règle générale, pour toute sonde qu'on rend patiente : demander ce que l'attente jette. Si la sonde établit qu'une chose N'ARRIVE PAS, l'attente doit se doubler d'une surveillance, sans quoi elle ne fait que déplacer le regard vers le seul instant où la chose ne risquait plus d'arriver.

ET LE CORRECTIF EST PLUS RAPIDE QUE CE QU'IL REMPLACE, ce qui n'était pas le but mais mérite d'être noté : les 1500 ms fixes coûtaient leur pleine durée à chaque ronde, alors que le formulaire arrive en 70 à 111 ms après la navigation en conditions normales. La sonde complète tombe de son ancien plancher à 2,4 s par tour. Écouter coûte moins cher qu'attendre, et c'est vrai des deux côtés du plafond.

## 29.08.2026 (K-0095, JUGEMENT) : UNE CORRECTION DE JUMELLE NE SE RECOPIE PAS — CHAQUE SONDE DOIT ATTENDRE CE QU'ELLE EST SUR LE POINT DE LIRE

K-0095 et K-0094 sont sorties du même lauf du 28.08, à quinze millisecondes l'une de l'autre, avec le même fehl mot pour mot : « Navigation timeout of 30000 ms exceeded ». Même cause, même remède, et la tentation était donc de passer le correctif de la jumelle d'un fichier à l'autre. C'est là que le dossier a payé sa leçon propre, et elle est courte.

Le plafond nommé qui n'est pas un verdict se transporte tel quel : que le HTML tarde n'est pas un fait de sécurité, donc le dépassement se mesure et la sonde continue, tandis qu'une vraie panne de réseau remonte toujours. La veille armée à la création du document se transporte aussi, et pour la même raison : une sonde qui établit qu'une chose N'ARRIVE PAS ne peut pas troquer sa lecture à instant fixe contre une attente patiente sans devenir aveugle à tout l'intervalle qui mène à l'état final.

MAIS LE CRITÈRE D'ATTENTE, LUI, NE SE TRANSPORTE PAS. La jumelle attend un FORMULAIRE, parce que c'est le formulaire qu'elle assère. netzwerk-ohne-sitzung n'assère rien d'un écran monté : ce qu'elle est sur le point de lire, c'est la BALISE DU BUNDLE, d'où elle tire l'adresse du projet et la clé publiable avant d'aller éprouver soixante-deux tables, sept fonctions et quatre portes Edge. Cette balise est servie dans le HTML lui-même, donc acquise dès `domcontentloaded` : lui faire attendre un formulaire aurait été lui faire attendre une chose dont elle ne fait rien, et remplacer une attente arbitraire par une autre. La mesure le dit : la balise arrive en 214 à 357 ms après la navigation en conditions normales, contre 1500 ms fixes auparavant, et la sonde complète tombe de 23,5-25,4 s à 20,3-22,0 s par tour avec deux assertions de PLUS.

LA RÈGLE, POUR TOUTE FAMILLE DE SONDES QU'ON CORRIGE ENSEMBLE : le plafond et la surveillance sont des propriétés de la FAMILLE, et se recopient ; le critère de rendu est une propriété de la SONDE, et se redérive. On ne demande pas « qu'est-ce que la jumelle attend ? » mais « quelle est la première chose que CETTE sonde va lire, et à quel moment le monde la lui sert-il ? ». Une correction recopiée sans cette question rend la sonde verte, plus lente qu'il ne faut, et pour une raison qui n'est pas la sienne — trois défauts que personne ne verrait, parce qu'ils portent une couleur verte.

## 29.08.2026 (K-0096, JUGEMENT) : LE SEUIL DE MÉMOIRE NE MESURAIT PAS LA BONNE CHOSE, ET UN RAPPORT VERT COÛTE CHER QUAND IL DORT DANS LA FILE DU CORRECTEUR

K-0096 n'avait rien à corriger, et il l'écrivait lui-même : « aucun défaut neuf constaté », aucun numéro `n<NNN>`, trois ratés tous imputés à sa propre sonde. Déposé la veille de la règle qui sépare le rapport du constat, il est resté OUVERT, et pendant plus de trente redispatches il est remonté en tête du dossier R12 comme le premier fait à traiter. Le coût n'est pas théorique : chaque main qui prenait ce dossier ouvrait d'abord une entrée où il n'y avait rien à faire. La leçon de tri du 29.08 était juste, mais elle ne rétroagit pas toute seule sur ce qui était déjà déposé. Un `bericht` mal classé en `konstat` ne se répare que par un jugement qui va le voir, et il vaut la peine d'y aller : la file du correcteur est une ressource, et un vert qui y dort la consomme aussi sûrement qu'un rouge.

MAIS LA LEÇON PAYÉE CE TICK EST AILLEURS, ET ELLE DÉBLOQUE D'AUTRES DOSSIERS QUE LE MIEN. Le seuil de prudence hérité de K-0183 dit de ne lancer Chrome qu'au-dessus d'environ 1 Go de mémoire libre. Il a été écrit pour de bonnes raisons, après dix échecs consécutifs mesurés entre 0,13 et 0,47 Go, et il a servi. Ce tick l'a trouvé à 614 Mo libres sur 7,4 Go, avec dix-huit processus `claude` concurrents : sous le seuil, donc, et la lecture littérale du seuil disait de ne pas mesurer. La mesure a pourtant été tentée, parce qu'une seconde lecture disait autre chose : ZÉRO `chrome.exe` en vie. Chrome est monté sans peine, la sonde a joué son cycle complet en production, et le rejeu est vert.

CE QUE CELA CORRIGE : LE CHIFFRE LIBRE N'EST PAS LE DISCRIMINANT. Ce qui tuait les tentatives de K-0183, ce n'était pas un nombre de mégaoctets, c'étaient les navigateurs DÉJÀ vivants qui allaient se disputer ce qui restait, et qu'un lancement de plus aurait fait tomber ensemble. La mémoire libre d'une machine qui porte dix-huit agents mais aucun navigateur n'a pas le même sens que le même chiffre sur une machine qui en porte déjà six. `was_weiter` de K-0183 le disait déjà, à demi-mot et en second : « ou dès qu'un tick constate moins de 3 processus chrome.exe/node.exe concurrents ». Cette clause-là était la bonne, et elle était lue en dernier. La règle se renverse donc : compter les navigateurs d'ABORD, lire la mémoire libre ensuite. Un tick qui trouve zéro `chrome.exe` peut mesurer, même sous le seuil ; un tick qui en trouve plusieurs ne doit pas, même au-dessus.

CE QUE LE REJEU A APPRIS EN PASSANT, SUR LA VALEUR D'UN VERT QU'ON REJOUE. Il aurait été possible de clore sur pièces : la preuve existait, elle était commitée, elle était complète. Rejouer a coûté un run et a rapporté trois choses qu'aucune relecture n'aurait données. Le fait est vrai AUJOURD'HUI, sur la production d'aujourd'hui, un jour et plusieurs déploiements plus tard, ce qui transforme une archive en non-régression. Le message de refus de la porte 3 a pu être relu mot pour mot contre l'exigence du Wortlaut 170, qui ne demande pas seulement un refus mais un refus qui DIT où compléter la lacune. Et le sol promis aux ticks futurs a été vu, pas supposé : le véhicule de campagne est toujours là et rendu libre, mais son histoire s'accumule à chaque rejeu, huit protocoles et deux protocoles papier désormais. Un état de sol qu'on affirme sans le regarder vieillit en silence, et c'est le prochain qui paie.

## 29.08.2026 (K-0446, MESURE) : « LIRE LA PORTE » N'EST PAS UN GESTE SANS ÉCRITURE — INVOQUER LE SCRIPT EN ÉCRASE LE RAPPORT

Un tick R11 a voulu relire l'état de la Porte avant de conclure sa mesure, et a lancé `node scripts/v10/porte/porte.mjs --status` en pensant consulter un rapport sans y toucher. Le contrat ne cite qu'un seul appel de ce script, `--deploy` ; `--status` n'y figure pas, et pour cause : ce n'est pas une lecture, c'est une RONDE. Le script a rejoué huit marches, jusqu'à P5, en mode `CONTROLE` — sans P6a/P6b (le vrai déploiement Wrangler) ni P7 (les sondes authentifiées en production) — et a écrit son verdict `VERTE` par-dessus `docs/AUTOPILOT/V10/PORTE-LETZTER-LAUF.json`, qui portait jusque-là le verdict `ROUGE` d'un vrai run `--deploy` (11:59:48Z), cité mot pour mot par six ticks consécutifs (K-0437 à K-0445) comme preuve que la Porte restait fermée sur trois sondes Lohn en échec.

CE QUI AURAIT PU SE PRODUIRE SI CE TICK N'AVAIT PAS RELU LE DIFF AVANT DE CONCLURE : le prochain tick, quel qu'il soit, aurait lu `PORTE-LETZTER-LAUF.json`, trouvé `verdict: VERTE`, et l'aurait cru — alors que les trois sondes Lohn n'avaient pas été rejouées, seulement SAUTÉES faute de `--profil`. Un verdict honnête sur un périmètre plus étroit se lit comme un verdict tout court si personne ne compare `mode: CONTROLE` à `mode: DEPLOY`, ni ne compte les marches manquantes (P6a, P6b, P7 absentes du tout).

LA RÉPARATION : `git diff` sur le fichier a montré exactement ce qui manquait, et `git checkout --` a restauré la version commitée (le vrai run `--deploy` de 11:59:48Z), avant tout commit de ce tick — aucune trace fausse n'est restée dans l'arbre.

LA RÈGLE : le rapport d'une Porte n'est pas un fichier qu'on consulte, c'est un fichier qu'un run VIENT D'ÉCRIRE — le lire à froid, c'est lire un fichier, jamais relancer le script qui le produit. Pour connaître l'état de la Porte sans y toucher, on lit `docs/AUTOPILOT/V10/PORTE-LETZTER-LAUF.json` (ou son schluessel cité par le dernier konstat qui l'a lu) — jamais on ne relance `porte.mjs`, sous quelque flag que ce soit, en dehors d'un `--deploy` voulu et assumé.

## 29.08.2026 (K-0447, JUGEMENT) : UNE SONDE DE REJEU QUI COMPARE L'ÉCRAN D'AUJOURD'HUI À UN CHIFFRE D'HIER SE REND ROUGE TOUTE SEULE

K-0098 était un rapport vert déposé en `konstat`, et la règle du 29.08 demande de le rejouer à l'écran avant de le clore, jamais de le contresigner sur pièces. Le rejeu a été écrit en lecture seule, comme il devait l'être : K-0098 dit expressément que l'Unfall de 250,00 € et la Reparatur de 99,90 € qu'il avait posés sur `P-R12-FLOTTE` restent au registre de production et ne doivent pas être re-créés. Jusque-là tout était juste.

CE QUI A RATÉ, ET POURQUOI CE N'ÉTAIT PAS UN DÉFAUT DU PRODUIT. La sonde exigeait que le total « Gesamt » des Kfz-Kosten contienne `99,90` et que le total « Kosten gesamt » des Ereignisse contienne `250,00`, parce que c'est ce que K-0098 avait lu la veille en différentiel. Elle a rendu ROUGE : les totaux affichent aujourd'hui 228,90 € et 610,00 €. Rien n'avait cassé. D'autres ticks ont simplement écrit dans les mêmes tableaux depuis, et un total cumulé ne peut pas rester au chiffre du jour où il a été mesuré pour la première fois.

LA CONFUSION EXACTE : UN DIFFÉRENTIEL N'EST PAS UNE CONSTANTE. Le tick d'origine avait mesuré un différentiel légitime, A → B, 0,00 → 99,90. Ce différentiel prouve quelque chose au moment où il est joué. Ce que le rejeu en a recopié n'est pas le différentiel mais son point d'arrivée, gelé en littéral. Un point d'arrivée n'est vrai qu'une fois ; l'écrire dans l'assertion d'une sonde, c'est y programmer une date de péremption invisible, qui rendra ROUGE un jour sans que personne n'ait rien cassé.

LA RÈGLE, POUR TOUT TICK QUI REJOUE UN VERT AVANT DE LE CLORE : ce qui se réassère au rejeu est un INVARIANT, jamais un relevé. Ici l'invariant était à portée de main et ne vieillit pas — la somme des lignes lues du tableau doit égaler le total affiché, et la ligne du tick d'origine doit s'y trouver. Corrigée ainsi, la sonde est passée VERTE, et elle restera vraie quel que soit le nombre d'écritures que les prochains ticks poseront dans ce tableau. Ce qui reste légitime à comparer verbatim, c'est ce qui n'est pas cumulatif : le libellé de la carte, sa couleur, sa date, le montant de SA propre ligne — tous relus mot pour mot, tous identiques.

MÊME FAMILLE QUE LA LEÇON QUE K-0098 PORTAIT DÉJÀ. Sa `lecon_de_sonde` racontait un ROUGE de son propre fait : chercher un en-tête de tableau là où le tableau ne se rend pas. La forme d'aujourd'hui est différente mais la famille est la même — la sonde asserte quelque chose que l'application n'a jamais promis. Le premier verdict a donc été conservé tel qu'il a été lu (`R12-TEST74-REJEU-LECTURE-LAUF1.json`), comme K-0098 avait conservé le sien : un rapport qu'on réécrit après coup ne raconte plus comment on a appris.

LE GARDE-FOU QUI A TENU, ET QU'IL FAUT GARDER. La sonde de lecture armait quand même un compteur d'écritures `app_state` avec l'exigence qu'il finisse à zéro. Il a fini à zéro aux deux passages. Une sonde de lecture qui écrit est une sonde qui ment, et le seul moyen de le savoir est de compter — pas de se relire.

## 29.08.2026 (K-0448, MESURE) : UN FIXTURE PARTAGE NE SE TESTE JAMAIS SUR SON PROPRE CHEMIN DE SUPPRESSION

L'entree 28 du Wortlaut (la croix d'une miniature de Schicht demande confirmation avant de supprimer) n'avait jamais ete jouee a l'ecran, seulement confirmee au code (K-0358). La nouvelle ecluse CHROME (commit 455a4b65, un seul navigateur partage entre six mesureurs) a permis pour la premiere fois d'obtenir un vrai tour de navigateur. Le chemin ANNULER a ete joue et confirme vert sans incident : croix cliquee, boite ouverte avec le titre et le bouton attendus, Abbrechen preserve la Schicht.

LA FAUTE, EN VOULANT ALLER PLUS LOIN. Pour tester aussi le chemin OK (la suppression reelle), ce tick a ajoute un second jour actif au fixture partage P-R08-BAUSTELLE plutot que de creer un Kasten jetable a soi. Le resultat a fini par supprimer le Kasten ENTIER, samedi compris -- le jour d'origine que ce tick n'avait pourtant pas touche intentionnellement. Le fixture est cite par au moins vingt-cinq sondes committees (scripts/v10/oeil/r07-*.mjs, r08-*.mjs), et l'une d'elles, r08-porte-schicht-probe.mjs, portait deja EN COMMENTAIRE, avant ce tick, la regle qui aurait evite l'incident : « ce tick ANNULE toujours -- la Baustelle doit survivre au prochain tick ». Cette regle n'a pas ete lue avant d'agir, seulement decouverte apres coup en cherchant pourquoi la casse etait si etendue.

CE QUI RESTE INCERTAIN, ET QUI MERITE UNE MESURE PROPRE : le mecanisme exact de la casse n'est pas elucide. Un Kasten a deux jours actifs a fini par afficher DEUX cartes independantes, chacune marquee « derniere Schicht du Kasten » -- ce que le code (istLetzteSchicht, lib/woche.js l.311) ne devrait pas produire si les deux jours appartiennent vraiment au meme bloc. Piste non tranchee : artefact de la methode d'essai (plusieurs rechargements de page via l'ecluse, un par acte) contre ecriture concurrente d'une autre main vivante sur la meme semaine partagee (huit chrome.exe et dix-sept claude.exe vivants au moment de la mesure). Aucune preuve suffisante pour un n<NNN> ; deposee comme piste ouverte a K-0448.

LA REGLE, POUR TOUT TICK QUI VEUT JOUER UN GESTE DESTRUCTEUR SUR UN NOM DE TEST : grep le nom AVANT d'agir, dans scripts/v10/ ET docs/AUTOPILOT/V10/, pour savoir s'il est cite par une sonde committee -- donc partage -- avant de le modifier au-dela de ce que son propre dossier demande. Un Kasten jetable se cree en trente secondes ; un fixture partage detruit coute une reparation, une entree de registre, et le doute sur ce qu'une autre main en attendait. La reparation a ete faite ce tick (nom, jour, heure et adresse restaures a l'identique, verifies a l'ecran), mais le geste qui l'a rendue necessaire etait evitable.

## 29.08 · `git commit --amend` MANGE L'INDEX D'UNE AUTRE MAIN (K-0454, R01)

Le tick de jugement qui a clos K-0099 n'a rien touche au code, et sa
seule ecriture etait une ligne au registre. Il a pourtant frole la
casse au dernier geste, et la lecon vaut pour tout le monde parce que
tout le monde commite sur le meme arbre.

L'ARBRE ETAIT SALE, ET LA MAIN N'ETAIT PAS MORTE. Le geste 1 du
contrat dit d'adopter l'arbre sale d'un worker mort. Au demarrage de ce
tick, l'arbre portait des fichiers R08 STAGES depuis moins d'une
minute, avec dix-huit processus `claude` vivants. Le test qui tranche
n'est pas « l'arbre est-il sale » mais « la main est-elle morte » :
comparer l'horodatage des fichiers stages a l'heure courante suffit, et
il coute une commande. R08 a d'ailleurs commite son propre travail
(4b90f65f) pendant que ce tick mesurait. Une adoption aurait vole son
geste en cours.

LA VRAIE DENT, ET ELLE N'ETAIT ECRITE NULLE PART. `git commit -- <chemin>`
ne prend que ce chemin, on le sait. Mais `git commit --amend` PREND
L'INDEX ENTIER, et l'index n'appartient pas au tick : il appartient a
la machine. Corriger le message d'un commit qu'on vient d'ecrire, geste
anodin et frequent, aurait donc aspire dans le commit de R01 les seize
jpegs et les quatre documents que R08 tenait stages. Le nom de R08
aurait disparu de son propre travail, et personne ne l'aurait vu passer :
un `--amend` ne dit pas ce qu'il ajoute.

LA FORME SURE, DANS LES DEUX CAS, C'EST `--only`. `git commit --only <chemin>`
pour ecrire, `git commit --amend --only -F <fichier>` pour corriger un
message sans rien ramasser. Verifier apres coup avec
`git show --numstat HEAD` : le nombre de fichiers doit etre celui qu'on
a nomme, jamais un de plus. Ici : un fichier, une insertion.

INCIDENT MINEUR DU MEME TICK, note pour ce qu'il coute a repeter. Le
message de commit a d'abord ete passe en syntaxe PowerShell
(`-m @'...'@`) a l'outil Bash, qui l'a pris au mot : le `@` est devenu
la premiere ligne, donc le SUJET du commit, et la seconde a casse le
trailer `Co-Authored-By`. Les deux shells sont disponibles et ne
partagent pas leurs citations ; un message multiligne se passe en
heredoc dans Bash, ou par `-F <fichier>`, jamais par la syntaxe de
l'autre.

## 29.08.2026 (K-0481, JUGEMENT) : UN BANC D'ORGANE PARTAGE QUI ROUGIT POUR LE FICHIER D'UN AUTRE REVIER BLOQUE LA PORTE DE TOUT LE MONDE

Ce tick venait corriger `n394` (le plafond d'une Rueckgabe directe qui ne
se voyait qu'apres le clic). La suite complete, jouee avant la Porte, est
sortie rouge sur un banc qui n'avait rien a voir avec le sujet :
`v10.ecluse-navigateur`, qui interdit qu'un lanceur NEUF ouvre Chrome hors
de l'ecluse. Le fautif etait une sonde de R12,
`scripts/v10/oeil/r12-test74-rejeu-lecture-probe.mjs`, nee dix neuf minutes
APRES le banc qui pose la regle (banc `ebaf1bdd` a 14:20, sonde `ed3682d4`
a 14:39) : trop tard pour figurer dans le gel des soixante dix lanceurs
anciens, assez tot pour rougir la suite entiere.

CE QUE CA COUTE SI ON LE LAISSE. La marche P2 de la Porte est la suite
complete. Un seul banc rouge, quel que soit son Revier d'origine, ferme
donc la Porte de TOUS les Reviers : plus un correctif ne part en
production tant que personne ne ramasse le fichier. Deposer un konstat et
passer au suivant aurait ete formellement correct et pratiquement
paralysant.

CE QUI A ETE FAIT, ET POURQUOI C'EST LE MINIMUM. Le banc enonce lui meme
son remede : un lanceur neuf prend l'ecluse, ou il ne passe pas. La sonde
a donc recu les trois gestes de ses voisines (`nimmWennFrei` avant le
`launch`, `gib` dans le `finally`, `gib` sur `exit`/`SIGINT`/`SIGTERM`),
et rien d'autre. On n'a pas inscrit le fichier au gel : le banc dit que
cette liste ne peut que retrecir. On ne l'a pas deplace dans `tmp/` non
plus : le registre le cite comme PREUVE de `K-0447`, et une preuve ne
change pas d'adresse pour arranger un banc.

LA REGLE QUI EN SORT. Un banc d'organe partage (la Porte, l'ecluse, le
Greffier) qui rougit pour le geste d'un autre Revier se REPARE par le tick
qui le trouve, quand le remede est celui que le banc nomme lui meme et
qu'il ne touche ni une regle de fond ni un verdict deja rendu. Le konstat
autonome reste pour ce qui demande un jugement, pas pour ce qui demande
trois lignes deja ecrites vingt fois a cote.

DEUXIEME LECON DU MEME TICK, PLUS COURTE. Une mesure « d'apres correctif »
en production doit PROUVER quel bundle elle a lu. Le Service Worker sert le
precedent tant qu'il n'est pas remplace : la sonde desinscrit donc le
worker, vide les caches, recharge, et note le `script[src]` servi dans son
rapport. Sans cette ligne, une mesure verte peut n'etre que l'ancien code
qui se comporte comme avant.


## 29.08.2026 (K-0499/K-0500, JUGEMENT) : « AUCUNE ENTRÉE DU REGISTRE NE LE DOCUMENTE » N'EST PAS « ORIGINE INCONNUE », ET UNE CONFIRMATION VERTE PORTAIT LA PREUVE DU DÉFAUT VOISIN

CE QUI A ÉTÉ TROUVÉ. Le dossier du tick était K-0102, une confirmation
(TEST 13 et entrée 62, joués à l'écran le 28.08, quatre captures). Rien à
corriger, en apparence rien à juger. En relisant ses captures image par
image plutôt qu'en recopiant son texte, deux choses sont apparues que son
auteur n'avait pas vues. Sa capture de la Wochen-Übersicht MONTRE le
défaut n412 (les semaines futures proposées sont ancrées en 2077 alors
qu'on est en août 2026), onze heures avant que K-0201 ne le nomme. Et sa
conclusion « étalon 62 confirmé » était trop large : le mécanisme du futur
sans fin marche, mais il ne commence pas où il devrait.

LA DEUXIÈME TROUVAILLE, PLUS INSTRUCTIVE. K-0201 avait clos sa recherche
d'origine sur cette phrase : « aucune entrée K- antérieure ne documente
ces trois bonds ». Elle est vraie et elle induit en erreur. L'origine
était écrite, en toutes lettres, hors du registre : dans
`docs/FINAL-ACCEPTANCE-REPORT.md`, table « Horizons créés en production »,
où le test d'acceptation de la v6 a créé volontairement les semaines +2
ans, +10 ans et +50 ans pour prouver l'exigence des cent ans du Cahier.
Les semaines lointaines ne sont pas une dérive de l'application : ce sont
les traces d'une exigence de le propriétaire, tenue et prouvée. Ce que le défaut
n412 y ajoute, et c'est tout le défaut, c'est qu'un artefact d'essai
devient l'ancre permanente de l'écran de tout le monde.

CE QUE ÇA CHANGE POUR LA CORRECTION. Sans cette origine, la réparation
naturelle aurait été de borner `addWeek` autour d'aujourd'hui, c'est à
dire de reprendre à le propriétaire l'horizon centenaire qu'il a exigé et que la
v6 a démontré. Avec elle, le point à corriger se réduit à une ligne, un
OU là où il faudrait un MAX, et la question qui reste (l'entrée 62 du
Wortlaut prescrit littéralement l'ancre fautive) se pose au format FRAGEN
au lieu de se trancher dans un tick.

LA RÈGLE QUI EN SORT, EN DEUX TEMPS. Un registre jeune ne contient pas le
passé de la maison : quand un tick écrit « origine non établie », la
recherche n'est finie qu'après les archives des campagnes précédentes
(`FINAL-ACCEPTANCE-REPORT.md`, `TEST-ULTIME/`, `AUTOPILOT/local/`), pas
après le seul `KONSTATE.jsonl`. Et les captures d'un test VERT sont des
preuves à part entière du reste de l'écran : quand un défaut voisin est
nommé plus tard, elles se relisent, et elles datent souvent le fait plus
tôt que celui qui l'a découvert.


## 01.09.2026 (K-1084, MESURE) : `timeout` (GIT-BASH/WINDOWS) NE TUE PAS L'ARBRE NODE/PUPPETEER/CHROME -- UN PROBE JETABLE PEUT SURVIVRE A L'OUTIL QUI CROIT L'AVOIR ARRETE

CE QUI A ETE TROUVE. Un tick R08, cherchant a mesurer si la blockade
K-1061 (« aucun ecran authentifie jouable ») tenait encore, a lance une
sonde jetable (`scripts/v10/tmp/`) contre le pilote partage `fahrer.mjs`
via `timeout 90 node ...` en git-bash. L'outil de commande a rendu la
main apres 90 s en signalant l'echec (code 124), comme si le processus
etait mort. Il ne l'etait pas : le SIGTERM de `timeout` n'a pas atteint
l'arbre `node` -> `puppeteer` -> `chrome.exe`, qui a continue, sous des
PID neufs, a interroger et reprendre l'ecluse partagee `CHROME.lock`
pendant plusieurs minutes -- deux orphelins successifs du verrou en ont
resulte (`fahrer-13476` puis `fahrer-6764`/`fahrer-6816`).

CE QUE CA A COUTE. Pour nettoyer ce qu'il croyait etre son propre
orphelin, le tick a du distinguer, PID par PID via
`Get-CimInstance Win32_Process` (colonne `CommandLine`), les processus
legitimes (le superviseur `ronde.mjs`, son enfant `schirm.mjs`, un tick
concurrent distinct `k0986-regarde.mjs`) des siens. Pendant une fenetre
d'environ deux minutes, sept `chrome.exe` ont ete arretes en bloc sans
certitude absolue qu'aucun n'appartenait a une mesure concurrente en
cours -- une vraie deviation de la regle de non-interference (Wortlaut
187 : l'arbre, et ici l'ecluse, se partagent entre workers), nommee ici
plutot que passee sous silence.

LA REGLE QUI EN SORT. `timeout` de git-bash sur Windows n'est PAS une
garantie de fin de processus pour un arbre qui lance ses propres enfants
(node relance par puppeteer, qui relance chrome.exe) : il termine au
mieux le processus de tete, jamais ses descendants. Un probe jetable
contre `fahrer.mjs` doit fermer son navigateur lui-meme, dans un
`finally` (`schliessen()`), et ne JAMAIS compter sur l'outil appelant
pour couper l'arbre a sa place. Si l'outil appelant doit malgre tout
couper court, la seule mesure sure est de RELIRE les PID vivants par
leur `CommandLine` (jamais par leur seul numero, qui peut avoir change
de porteur) avant d'arreter quoi que ce soit sur une ecluse partagee par
plusieurs mesureurs concurrents.


## 01.09.2026 (K-1118, MESURE) : `klick()` NE CONNAIT PAS `<th>` -- UNE COLONNE DE TABLEAU CLIQUABLE N'EST PAS DANS SON VOCABULAIRE

CE QUI A ETE TROUVE. Depuis K-1105 (revenue de session), un dossier R08
restait bloque sur un geste precis : atteindre KW35 depuis la Wochen-
Übersicht pour relire le compte du Planungs-Assistent sur une carte de
test. K-1105 notait deja l'echec (« le clic generique sur la ligne KW35
n'a pas trouve de cible cliquable ») sans en etablir la cause. Lecture au
code (`legacy/App.jsx` l.4986-4987) : la colonne de semaine de la
Wochen-Übersicht est un `<th className="kwcol" onClick={...}>` -- un
en-tete de tableau, cliquable par React, mais `klick()`
(`scripts/v10/fahrer.mjs` l.142-157) ne cherche jamais que
`button, a, [role=button], [role=tab], li, div[onclick], summary, label`.
Aucun texte essaye, aussi exact soit-il, ne pouvait donc jamais trouver
cette cible : ce n'etait pas un probleme de selecteur de texte, c'etait
une categorie d'element entierement absente du vocabulaire du pilote.

LA VOIE DE CONTOURNEMENT, PROUVEE. Le meme ecran porte une seconde
navigation, redondante et documentee par son propre commentaire
(`App.jsx` l.1192-1195, « UNE seule navigation : les fleches + le
selecteur KW »): le `WeekPicker` (l.1184-1190), un vrai `<select>`
control e par React (`onChange`). `page.select(".wp select", valeur)` de
Puppeteer declenche les evenements `input`/`change` reels, compatibles
avec la delegation d'evenements de React : la selection directe de
l'option dont le texte commence par `KW 35` a atteint la semaine voulue,
verifie par les jours rendus (24-30.08).

LA REGLE QUI EN SORT. `klick()` est volontairement etroit (bouton, lien,
role ARIA, liste, div/summary/label cliquables) -- c'est un choix de
pilote, pas un defaut a corriger dans un tick de MESURE. Quand une cible
visee est un `<th>`, un `<td>` ou tout autre element hors de cette liste,
la reponse n'est PAS de deviner un autre texte a essayer : c'est de
relire le code du composant pour trouver une navigation SOEUR (bouton,
select, lien) qui mene au meme etat, ou, a defaut, d'ecrire un
`page.evaluate` cible sur le selecteur CSS exact plutot que sur du texte.
Un dossier peut ainsi rester bloque plusieurs ticks sur un geste qui
existe deja, sous une autre porte, dans le meme ecran.

## 01.09 : quatre morts au timeout, et le dossier n'etait pas gros

n429 est mort quatre fois, et les quatre mises de cote portent le meme
motif : « trop gros pour un tick de 75 min, a decouper ou a reprendre
autrement ». Le motif etait faux. Le defaut tenait dans une seule ligne
de `lohnsaetze.js`, et son correctif dans trois. Ce qui etait trop gros,
ce n'etait pas le defaut : c'etait la BOUCLE COMPLETE qu'un tick croyait
devoir fermer, jusqu'a la preuve d'ecran en production.

CE QUI BLOQUAIT VRAIMENT. La preuve d'ecran exige un deploiement ; le
deploiement exige huit marches vertes ; et la Porte etait ROUGE sur un
territoire ETRANGER (P2 vitest, n316 Unterkunft) que ce dossier n'avait
ni le droit ni le mandat de reparer. Un tick qui vise la boucle entiere
se retrouve donc a attendre une porte qui ne lui appartient pas, il
cherche, il tourne, il meurt au plafond, et la serie conclut « dossier
trop gros ». La mise de cote se reconduit, le palier s'espace, et un
correctif de trois lignes attend trois jours.

LA REGLE QUI EN SORT. Quand un dossier meurt deux fois de suite, ne pas
relire le fait en se demandant s'il est gros : relire la CHAINE DE
PREUVE et chercher le maillon qui n'appartient pas au territoire. S'il
y en a un, la decoupe est deja ecrite par la chaine elle-meme. On finit
tout ce qui est en amont du maillon etranger, on le prouve, et on depose
le reste en konstat autonome dont le motif nomme le maillon et le geste
unique qui le levera. Un tick de jugement qui rend un banc rouge-avant,
un correctif et un banc vert a fini une part entiere, meme si l'ecran de
production n'a pas pu etre joue : ce qui reste est un dossier, pas un
echec.


## 01.09 : cinq allers-retours dans la file, et K-0116 etait deja vert

K-0116 (TEST 23, Team vom Vortag, etalon n189) a ete ecrit par un tick de
MESURE le 28.08 : l'etalon etait CONFIRME, aucun defaut nomme, le champ
reste_ouvert absent. Un vert complet. Il a pourtant fait cinq
allers-retours zurueckgestellt/wiederaufnahme (K-0509 a K-1001, quatre
jours) avec a chaque fois le meme motif generique de timeout, avant que
ce tick ne lise enfin son texte jusqu'au bout et le reclasse
art:'eingeordnet'.

CE QUI SE PASSAIT VRAIMENT. La mise de cote automatique du superviseur
(Wortlaut 186) et le reclassement konstat/bericht (29.08) sont deux
disciplines distinctes qui ne se parlent pas : la premiere regarde
seulement si un tick a fini a temps, jamais ce que dit le texte de la
rubrique. Un konstat mal classe (un vert deguise en fait ouvert) tombe
donc dans la meme file qu'un vrai defaut trop gros, et le motif de
timeout se recopie tick apres tick sans que personne ne rouvre le texte
d'origine -- chaque reprise ne verifiait QUE si la cause du dernier echec
tenait encore, jamais si la rubrique elle-meme etait deja resolue.

LA REGLE QUI EN SORT. Avant de re-parker une entree art:'wiederaufnahme',
lire le texte COMPLET du dernier konstat qu'elle cite -- pas seulement le
motif de la derniere mise de cote. S'il conclut deja un vert sans
reste_ouvert, ce n'est pas une rubrique a rejouer : c'est un rapport a
reclasser (art:'eingeordnet'), et la file en est soulagee pour de bon
plutot que d'y revenir tous les quelques jours.

## 02.09 : la meme file portait aussi des defauts DEJA mesures, pas seulement des verts deguises

Application de la lecon du 01.09 (ci-dessus) a R12 : treize clefs
revenaient par reprise automatique avec le motif generique du
superviseur. Aucune n'etait un vert deguise, mais le texte complet en
revelait TROIS familles distinctes que le motif generique effacait :

- HUIT portaient un defekt reel (n405 a n420) DEJA mesure a l'ecran,
  preuve deposee, piste de correction ecrite -- il ne restait rien a
  MESURER, seulement a CORRIGER (mandat d'un tick de JUGEMENT, pas de
  MESURE). Re-parkees avec un motif specifique nommant le defekt.
- UNE (l219-l232-l233) n'appartenait deja plus a R12 : son propre
  konstat d'origine le disait, la table de repartition du dossier du
  jour le confirmait. Reclassee eingeordnet.
- UNE (n419-collision-de-numero) etait un rapport de correspondance
  numerique sans reste_ouvert, distincte du defaut technique qu'elle
  documentait (deja suivi sous une autre clef). Reclassee eingeordnet.
- TROIS restaient de vraies mesures inachevees (bloquees par la machine
  ou par une FRAGEN encore ouverte, Q26) : celles-la seules valaient
  encore d'etre re-parkees a l'identique, avec motif rafraichi.

LA REGLE ETENDUE. Le tri konstat/bericht (29.08) ne suffit pas a lui
seul : une clef peut etre un konstat LEGITIME (un vrai defaut, bien
classe) et pourtant n'avoir plus RIEN a mesurer, parce que la mesure est
finie et que seule la correction manque, ou parce que le territoire a
change sous elle. Lire le texte complet doit repondre a DEUX questions,
pas une : est-ce un rapport mal classe ? et, si c'est un vrai defaut,
un tick de MESURE a-t-il encore quelque chose a y faire ?

## 02.09 : la preuve d'ecran orpheline -- un tick meurt, sa mesure survit dans l'arbre

Le fait "neuf rubriques rendues vertes sans ecran" (K-0379) etait mis de
cote et repris pour la quatrieme fois, avec toujours le meme motif : la
memoire est sous le seuil, donc pas de navigateur, donc rien a mesurer.
Il avait deja tue deux ticks au timeout.

Or la rubrique A8 de cette liste AVAIT ete jouee a l'ecran, en
production, la veille au soir a 21:19. Le tick qui l'avait jouee est
mort entre l'ecriture de sa preuve et l'ecriture de son registre : le
rapport GRUEN et les six captures etaient dans l'arbre, non commites,
non inscrits nulle part. Quatre reprises successives ont donc redemande
une mesure qui existait deja, a dix centimetres de la, et chacune a
conclu qu'elle etait impossible.

POURQUOI PERSONNE NE L'A VUE. Le premier geste du contrat, ADOPTER,
etait lu comme "finir ce qu'un mort avait COMMENCE d'ecrire dans le
code". Les ticks concurrents voyaient bien ces fichiers dans git status
et les nommaient dans leurs commits, mais comme "artefacts d'autres
Reviere vivants" : une categorie a ranger, pas un travail a reprendre.
Et le dossier instruit, lui, ne sert que des lignes de REGISTRE -- il ne
peut pas montrer ce qui n'y a jamais ete ecrit.

LA REGLE QUI EN SORT. Un tick meurt le plus souvent entre la mesure et
son inscription, parce que c'est la que le temps manque : la preuve est
donc l'artefact le plus susceptible de se retrouver orphelin. Avant de
re-parker une reprise dont le motif est "pas pu mesurer", chercher dans
l'ARBRE une preuve deja produite pour cette rubrique -- un JSON de
rapport, des captures horodatees, une sonde dans scripts/v10/tmp/ -- et
comparer sa date a celle du dernier commit du Revier. Si elle existe, on
ne rejoue pas : on la REGARDE soi-meme, image par image, et on ecrit
l'entree que le mort n'a pas atteinte. Adopter, ce n'est pas seulement
finir un fichier a moitie ecrit, c'est ramasser une mesure qui a eu lieu.

ET CE QU'ON GARDE EN LA REGARDANT. Ici, cinq des six captures portaient
le toast traduit visible ; la sixieme, l'allemande, montrait l'interface
en allemand mais plus le toast, cueilli dans le DOM puis disparu avant
la capture (il vit 2600 ms, l'allemand etait la premiere iteration).
Adopter une preuve n'est pas la recopier : c'est la relire et dire
exactement ce qu'elle prouve, et par quel moyen.

## 02.09 : rendre le sol ne suffit pas, il faut casser le cliquet qui le salit

n431 a passe quatre jours a faire l'aller-retour dans la file. Quatre
mises de cote, quatre reprises automatiques, motif identique a chaque
fois : "trop gros pour un tick de 75 min". Le dossier n'etait pas gros.
Il etait MAL COUPE, et chaque tick recoupait au meme endroit.

CE QUE K-0475 AVAIT ECRIT. Le konstat d'origine nommait deux
remediations : un GESTE D'ECRAN (reposer les valeurs canoniques des
comptes de semis qui avaient glisse) et une CORRECTION D'INSTRUMENT
(faire restaurer les sondes vers la constante canonique au lieu de leur
propre lecture de depart). Deux parts, deux natures : la premiere est
une MESURE, la seconde un JUGEMENT.

CE QUI S'EST PASSE. K-0498 a fait la premiere, proprement, et l'a
prouvee a l'ecran. Puis il a rejoue les sondes, et il a vu le glissement
REVENIR pendant son propre tick, quelques minutes apres avoir repose les
valeurs. Il l'a ecrit noir sur blanc : la correction d'instrument n'est
pas faite, le glissement reviendra. Apres quoi quatre ticks se sont
succede en essayant de refaire la part deja faite, chacun ouvrant un
navigateur, chacun mourant au timeout.

POURQUOI LA MAUVAISE COUPE ETAIT SI STABLE. Une part de mesure APPELLE
l'ecran, et l'ecran est ce qui coute. Un tick qui lit un dossier ou la
mesure est nommee en premier va vers la mesure, meme quand elle est
faite, parce que la relire coute moins que de relire toute l'histoire.
La part de jugement, elle, ne demandait aucun navigateur : elle tenait
entierement dans du code et un banc. Elle etait la moins chere des deux,
et c'est pourtant elle qui est restee au sol quatre jours.

LA REGLE QUI EN SORT. Quand un konstat prescrit plusieurs remediations,
lire d'abord LAQUELLE est deja faite, et surtout de quelle NATURE est
celle qui reste. Une part qui ne demande pas l'ecran se joue meme sous
un seuil de memoire qui interdit l'ecran. Un dossier qui meurt en
repetition n'est presque jamais trop gros : il est coupe selon l'ordre
ou les parts ont ete ECRITES, au lieu de l'ordre ou elles peuvent etre
JOUEES.

ET LE FOND, QUI VAUT AU DELA DE n431. Rendre le sol repare l'etat ;
cela ne touche pas le mecanisme qui l'abime. Ici trois sondes
partageaient un champ et restauraient chacune vers SA propre lecture de
depart : sous cinq Reviere concurrents, cette lecture etait deja le
residu d'une voisine, adopte pour verite et repose comme telle. Le
glissement avancait d'un cran a chaque tour, un cliquet, jamais du
hasard. La preuve tient dans un chiffre : le champ trouve portait
exactement la valeur canonique du compte SUIVANT dans la table. Une
restauration vers une CONSTANTE est idempotente, donc deux sondes
concurrentes qui restaurent toutes deux vers la meme constante
convergent quel que soit leur entrelacement. Le banc l'a enumere :
sur les vingt entrelacements de deux sondes, l'ancienne discipline en
rate quatre et atterrit sur 18 la ou le canonique est 17, exactement le
chiffre lu a l'ecran par K-0498 ; la nouvelle n'en rate aucun. Quand un
etat sale revient apres avoir ete nettoye, ce n'est pas le nettoyage
qu'il faut refaire.

## 02.09.2026 (session le propriétaire + Claude, hors tick) : LA LIMITE HEBDOMADAIRE N'ETAIT PAS LUE, ET LE POOL NE REGARDAIT PAS LA MACHINE

CE QUI A ETE MESURE, AVANT DE TOUCHER A QUOI QUE CE SOIT. Deux audits en lecture seule (Fable 5.1) sur le moteur, le registre et la Porte, puis des comptes refaits a la main sur le registre et les journaux de C:\Users\wilfr\JosanV10.

1. 543 des 681 ticks de jugement (29.08 -> 01.09) et 8 332 lancements de mesureurs ont recu « You've hit your weekly limit · resets Sep 2, 10pm (Europe/Berlin) ». deuteLimit (logik.mjs) cherchait « hit your limit » : le mot « weekly » lui echappait. Classes FEHLER (le juge) ou OK (le pool, dont le code de sortie etait ecrit « 0 » en dur, serie.ps1 PoolLebende), ces refus de cinq secondes ont produit 292 des 342 mises de cote — toutes avec le motif faux « trop gros pour un tick de 75 min » — et 204 des 319 reprises. La moitie du registre est ce brassage.

2. Sur les 24 dernieres heures : 142 ticks de mesure, 135 « redispatch identique », 124 « memoire sous le seuil, aucun ecran ». La machine (LIFEBOOK E5512A, 7,2 Go) avait 5 % de memoire libre, Brave 1,3 Go, l'app Claude, WhatsApp. La decision du 28.08 (« je ne veux pas que la limite de la ram soit berucksichtigt, fais toujours 6 Reviere en meme temps — la machine est dediee ») reposait sur une premisse qui ne tient pas : la machine n'est pas dediee.

3. Cinq collisions d'id au registre des constats (K-1169, K-1257, K-1266, K-1278, K-1299), toutes nees de deux ecrivains relisant le meme fichier a moins de 20 ms d'ecart. « Relire avant de numeroter » (la lecon apprise deux fois) ne protege pas contre seize ecrivains qui relisent ensemble.

4. La Porte etait ROUGE par calendrier, pas par defaut produit : trois tests dependaient de la date (n248 ecrivait « 2026-09 » en dur comme mois SUIVANT ; fuhrpark ecrivait « 2026-09-01 » comme bis futur ; n316 ancrait un contrat au 1er du mois courant et attendait une echeance DEPASSEE le 1er) et un quatrieme figeait Q20 « OUVERTE » alors que le propriétaire l'a tranchee (Wortlaut 180). Et l'ancre verte de la Porte etait jetee des qu'un lauf etait rouge (porte.mjs seitLetztemGruen) : 472 s d'eslint integral a chaque course, contre 63-97 s le 28.08.

5. Les quatre sondes de production « rouges » (anmeldung-formular, anmeldung-sprachen, lohn-ohne-sitzung, netzwerk-ohne-sitzung) etaient une panne DNS du 01.09 10:46Z (ERR_NAME_NOT_RESOLVED, et 41 workers « Can't reach the API server »). La ronde du 02.09 10:14Z les rend vertes toutes les quatre — mais la ronde ne clot jamais au vert ce qu'elle a ouvert au rouge.

LA DECISION DE LE PROPRIÉTAIRE, REVISEE SUR MESURE (02.09). Le plafond de 6 reste le plafond. Ce qui change : on ne LANCE un mesureur que s'il pourra ouvrir un ecran. L'ordre de lecture est celui de la lecon K-0183 : compter les navigateurs D'ABORD (deux chrome.exe vivants, on ne lance rien, meme au-dessus du seuil), lire la memoire ENSUITE (1 Go pour la machine, 600 Mo par mesureur ; zero navigateur et au moins 512 Mo, on peut mesurer meme sous le seuil). La regle vit dans logik.mjs (zusatzNachSpeicher), testee a froid ; serie.ps1 ne fait que mesurer et transmettre.

CE QUI A ETE CORRIGE, SANS TOUCHER A L'ARGENT NI AUX REGLES DE FOND.
- logik.mjs : deuteLimit lit « hit your weekly limit » et l'heure « resets Sep 2, 10pm » ; klassifiziereSortie rend NETZ quand l'API est injoignable ; zusatzNachSpeicher et poolPlan(freiMB, browser).
- serie.ps1 : le mesureur ecrit son vrai code de sortie (<log>.exit) et le pool le lit ; LIMIT et NETZ couchent le pool jusqu'a l'heure lue ; la serie lit Mo libres et chrome.exe avant chaque plan ; un refus (< 1 Ko, < 2 min) n'est plus compte comme echec du dossier et ne met rien de cote ; NETZ attend 5 min sans beiseite ; l'attente 5/15/45 bat (fin des faux REVEIL) ; l'ecluse D porte le PID de la serie, pas celui du node ephemere.
- register.mjs : lire, numeroter et ecrire sous un verrou <registre>.lock (mkdir, orphelin a 60 s, refus a 30 s) ; banc a six ecrivains concurrents.
- porte.mjs : l'ancre verte survit a un lauf rouge.
- Tests : n248, fuhrpark bis, n316 calcules depuis la date ; Q20 lu tel que tranche ; ㉑ et ㊶ reecrits sur la doctrine du jour.

CE QUI RESTE A LE PROPRIÉTAIRE, NOMMEMENT. Les huit clefs argent / regle de fond : R12|a11-kostenmodell (n413), R12|a11-kosten-zuordnung (n414), R12|a5-neue-periode-permis-expire (n408), R12|a3-vehicule-werkstatt (n418), R07-A5|gruppenschulung (n425), R08|n412-ancre-du-futur (Q31), R12|l238-volet-kraftstoff (Q26), schirm|chrome-handy-daumen (Q21/Q22). Et deux choix de doctrine non pris ici : cloturer automatiquement au vert les clefs schirm|*/outil|*/porte|* que la ronde ouvre au rouge (27 clefs de bruit administratif) ; sortir INSTRUIT/*.md de git (l'arbre est sale en permanence, 225 commits « redispatch » depuis le 28.08).

## 02.09.2026 (tick de jugement, K-0995) : UNE GARDE QUI PROTEGE UNE SAISIE NE PEUT PAS ETRE INDEXEE SUR LE TOUR D'ECRITURE D'UNE CLE

Le cliquet du n431 etait repare et la classe d'imposition retombait
quand meme a 5. La sonde restaurait pourtant vers la CONSTANTE, sans
condition : il n'y avait plus de lecture de depart a adopter, donc plus
de cliquet possible. C'est le lauf SUIVANT qui a tranche, sur un
navigateur neuf : il lisait 1. Le magasin portait la bonne valeur tout
du long, seul l'ecran etait retombe. Comparer le magasin a l'ecran, au
lieu de refaire le nettoyage, a separe deux mecanismes que le meme
symptome recouvrait.

LA LECON, et elle depasse ce champ. La garde anti echo du n283 repond a
la question « une ecriture locale est elle partie pendant cette lecture
ci ». Elle s'indexe sur l'horodatage que la fonction d'ecriture pose,
et tant qu'une saisie ecrivait UNE cle, cet horodatage tombait au meme
instant que la saisie : la garde disait vrai. Le jour ou la saisie s'est
mise a ecrire DEUX cles, et ou une regle legitime a impose d'attendre la
premiere avant de deposer la seconde pour qu'une ecriture a moitie
reussie ne retire jamais un salaire du blob sans l'avoir pose ailleurs,
l'horodatage de la seconde cle s'est eloigne de la saisie d'un aller
retour reseau. La garde n'a pas change d'une ligne et elle a commence a
mentir, dans exactement cet intervalle.

Une garde temporelle ne protege pas ce qu'elle nomme, elle protege
l'instant ou on l'arme. Quand un geste se met a toucher plusieurs cles,
il faut armer la garde au geste, jamais au tour de chacune. Le remede
tient en une ligne posee avant tout reseau, et il ne reordonne rien :
l'ordre des deux ecritures protege un salaire, il n'avait pas a bouger.

Troisieme forme, apres le declencheur manquant et le garde fou qui cache
le manque : la garde JUSTE, dont la distance a l'evenement qu'elle garde
a grandi sous elle sans qu'aucune de ses lignes ne change.

## 02.09.2026, apres-midi (session le propriétaire + Claude, hors tick) : VIDER LE BACKLOG — TRENTE-DEUX CLEFS JUGEES SUR PIECES, SIX DECISIONS DE LE PROPRIÉTAIRE, UNE FAUTE DE GARDE-FOU

LE MANDAT. le propriétaire : « toutes les erreurs, nous allons corriger a fond et vider le systeme », puis « tu dois corriger tous les bugs, et ce que je dois trancher n'hesite pas a me le demander ». Le moteur est reste VIVANT pendant tout ce travail (sa demande : « debloque le moteur, il y a bel et bien le Nutzung » — verifie par une sonde Opus qui a repondu NUTZUNG-OK ; les refus « weekly limit » dataient du 29.08-01.09, pas d'aujourd'hui). Aucun sous-agent apres 13:30 (« ferme tous les agents ») : tout ce qui suit a ete lu, ecrit et prouve a la main, banc par banc.

CE QUI A ETE JUGE ET CORRIGE (chaque clef porte au registre le commit et le banc) :
- n404, n410 (979f97b0) : la file hors ligne porte la cause ; ce qu'une session morte a refuse ne repart qu'apres ausstandBestaetigen. n404-suite / n410-suite : le bandeau le dit et offre le geste ; le formulaire Verwaltung ne dit plus « gespeichert » quand rien n'est parti.
- n415, n419, n401, n402, n430, n425, n413, n414, n408, n418 : la trace (Dokumenttyp, PSA), la repetition (garde synchrone), les orphelins (archives), la Gruppenschulung (« alle » = tous), l'argent qui remonte (Fuhrpark au Kostenmodell, la source nommee), le permis sur toute la periode, l'atelier avec avertissement. ADOPTES ET COMMITES PAR LE TICK 25efd9fc (14:01) — le moteur a trouve mon travail en cours, l'a juge vert, l'a signe, a traduit la boite n430 dans les cinq langues et releve la digue n337 avec un motif juste. C'est exactement ce que « ADOPTER » veut dire ; on ne l'avait jamais vu faire sur le travail d'une session humaine.
- n419-radar, n411, n412, K-0395 (plafond SCHIRM), Q28 (5e43b7dd) ; n403 et six defauts de R12/R08 (25e96f25 puis fb6b21b3) ; n399, n400, n404-suite, n410-suite (ce commit).
- Cinq clefs de bruit closes sur piece, n434 (le verrou du registre), l238 superseded par q26.

LES DECISIONS DE LE PROPRIÉTAIRE, POSEES AVEC LES CHIFFRES ET TRANCHEES DANS LA MINUTE : n430 archiver ; n408 le permis vaut sur toute la periode ; n418 autoriser avec avertissement ; n425 « alle » verrouille tous ; n403 scinder la Personalakte (apres que j'ai montre que fermer state:verwaltung casserait cinq ecrans) ; Q28 l'Anmeldung est un ecran d'image unique ; q26 un compte Mitarbeiter de test ; et le fait nouveau : L'EXPLOITATION DEMARRE EN SEPTEMBRE, LES DONNEES DE TEST SERONT EFFACEES (sauf Stammdaten, Mitarbeiter, tout ce qui precede le premier test) — au registre sous moteur|reset-de-production-septembre.

LA FAUTE, ET SA LECON. 25e96f25 est parti sur une suite ROUGE (six bancs) : mon garde-fou lisait les dix premieres lignes de la sortie de vitest, que six echecs ont remplies avant la ligne de bilan. Corrige en avant par fb6b21b3 dans le quart d'heure, rectifie au registre (K-1373). UN GARDE-FOU LIT LE BILAN, JAMAIS UN EXTRAIT. Les six rouges n'etaient pas des defauts de l'app : la clef neuve state:personalakte, non tracee (n158) et lue a nu par le Datencenter.

CE QUI RESTE A LE PROPRIÉTAIRE, NOMMEMENT : (1) appliquer supabase/migrations/20260902140000_n403_personalakte.sql en production — la garde des migrations est ROUGE tant qu'elle ne l'est pas, par construction ; (2) deployer (Porte --deploy) : tout ce qui precede est prouve au banc, la preuve d'ecran en production vient apres ; (3) la ronde doit-elle jouer les sondes authentifiees (--profil) pour que chrome-handy-daumen soit mesure ; (4) la liste nommee de ce qui precede le premier test, avant le reset de septembre ; (5) la regle de fond sous R07|n403-suite : quels roles ecrivent state:verwaltung.


## 02.09.2026, 16:19-16:40 — la migration n403 en production, testée avant, prouvée après

**Demande de le propriétaire** : « applique la migration toi-même », puis « mais les migrations doivent être testées sur l'application et sur la console du browser », puis « tu m'autorises à le faire par l'API ».

**Le banc a rendu son service.** `npm run test:db` (631/631) appliquait la migration UNE fois et la trouvait bonne. Un banc PGlite local en DOUBLE application (`scripts/v10/tmp/_tmp-n403-pglite.mjs`, hors git) a montré qu'à la seconde passe le bloc DO reconstruisait `state:personalakte` depuis un `state:verwaltung` déjà dépouillé et l'écrivait PAR-DESSUS l'existante — la Personalakte se vidait. En production, l'application déployée à 15:57 avait déjà déménagé 50 documents et 7 accès médicaux par `personalakteTrennen` : la première version du SQL les aurait effacés. Corrigée en FUSION (l'existante garde tout, ce que `state:verwaltung` porte encore s'y ajoute, accès réunis par id) — commit `2e97ae70`, 12/12 au banc, 631/631 à `test:db`.

**Application** (16:19, voie de la maison : jeton `sbp_` du coffre par `jeton-lesen.ps1`, ref dans `.env`, SQL par l'API de gestion, version inscrite dans `supabase_migrations.schema_migrations`, rien de secret affiché). Comptes AVANT → APRÈS : personalakte 50 → 60 documents (10 motifs de contrôle `pruefung.notiz` rejoints), 7 → 7 accès médicaux, `state:verwaltung` 86 documents dont 0 sensible avant comme après, rôles `personal.select` 0 → 3. Garde des migrations : référence re-posée, 51 migrations, verte (la ronde a fermé la clef `outil|garde-migrations` à 16:31).

**Preuves** (registre K-1386, clos) :
- Réseau, 16:28 — instrument de K-0166 repris, lecture seule (`select=key`) : `kraftstoff` lit `state:personalakte` → 0 ligne ; `verwaltung` → 1 ligne ; `state:verwaltung` → 1 ligne pour les deux (ouverte par choix, R07|n403-suite). 4/4.
- Écran + console, ronde 16:23-16:37 (profil maître, production) : 34 sondes authentifiées, 0 erreur console, aucune rouge nouvelle, deux passées au vert. La sonde `lohn-a1-freigabe-gesperrt` a écrit un document par le formulaire de « Dokumente & Scheine » et relu le sol au centime près — l'écriture scindée de n403, exercée en production.

**Leçon (doctrine)** : une migration de DONNÉES se prouve en double application sur un état qui porte déjà ce qu'elle déménage — jamais en simple application sur un état vide. `test:db` ne le fait pas ; le banc jetable l'a fait.

**Non fait** : la lecture directe dans le Chrome de le propriétaire (extension Claude in Chrome absente du profil). Reste de la journée : R07|n403-suite (rôles qui ÉCRIVENT `state:verwaltung`, décision de le propriétaire), les 7 sondes lohn-* rouges de R01 (dérive du mois courant vers 2026-09, semis modifiés) à la ronde et aux mesureurs.

**Complément 17:10 — la lecture directe dans le Chrome de le propriétaire, faite.** Extension installée par le propriétaire, connexion faite par lui dans l'onglet (jamais par moi). « Dokumente & Scheine » et « Medizin. Unterlagen » se rendent ; `state:verwaltung` et `state:personalakte` répondent 200 ; zéro erreur console sur toute la session, rechargement compris. La note « Testunterlage » de l'Arbeitserlaubnis de P-R01-WERKSTUDENT s'affiche — elle vit dans `state:personalakte` : la fusion est verte en production. « Öffnen (protokolliert) » sur la Bahnarzt-Untersuchung du témoin P-R01-VOLLZEIT : Zugriffsprotokoll 7 → 8, relu 8 après rechargement complet (persisté). Fait de produit, pas de défaut : 2 documents sur 60 portent un fichier (1 témoin, 1 personne réelle non ouverte) ; l'Unterlagenkasten n'a jamais offert d'ouverture du fichier joint (vérifié sur git avant/après n403) — seul le médical s'ouvre, par la porte protokolliert.


## 02.09.2026, 17:20-18:00 (tick de jugement K-0997) : LA SONDE AVAIT FABRIQUE CE QU'ELLE CROYAIT OBSERVER

**Le fait.** `porte|2026-08-28`, « la Porte est ROUGE au rejeu de cadence », mis de cote cinq fois depuis le 29.08 et deux fois mortel au timeout. Cause reelle : la regle `KOLLISION` du 28.08 annoncait deux rouges fantomes et n'en tenait qu'un. Elle interroge le TEXTE de l'erreur, donc elle attrape le jetable efface pendant le lint (ENOENT), jamais le banc qui lit un source pendant qu'un worker le reecrit. Celui-la rend une assertion ratee, un texte ordinaire, que nul motif ne distinguera d'un vrai defaut sans desserrer la garde. Le remede est orthogonal : ne plus demander « a quoi ressemble l'erreur ? » mais « le sol a-t-il bouge pendant que je mesurais ? », qui est un fait verifiable (`baumbewegung.mjs`, empreinte avant, relecture apres).

**L'adoption.** Deux mains mortes avaient deja ecrit ce remede sans jamais le committer. Attribution etablie avant d'y toucher : aucun `claude.exe -p` vivant hors le mien, mtimes figes depuis 65 minutes, et le fichier nommant « sonde K-0997 » dans son propre commentaire. Banc 14/14, eslint vert, suite 9669/9669, commit `d05a9c86`.

**LA LECON, ET ELLE EST NEUVE.** Les deux mains ecartaient `scripts/v10/couloirs/` du perimetre de la garde en affirmant que le pool y pose le profil Chrome de P4 et P5. Le pool ne l'y pose pas. `profil-couloir.mjs` l.34 construit le couloir sur `homedir()`, hors de l'arbre, et `serie.ps1` l.335 passe ce chemin absolu. Les 209 fichiers trouves sous `scripts/` dataient tous d'apres 13:00 le jour meme : la sonde avait donne a Chrome un chemin RELATIF, fabriquant ainsi le couloir qu'elle croyait observer, puis generalisant depuis son propre accident. Une mesure qui cree son objet mesure sa propre trace, et elle est d'autant plus convaincante qu'elle est reproductible : les 176 fichiers etaient vrais, la conclusion sur le pool etait fausse. AVANT DE GENERALISER D'UNE SONDE, VERIFIER QUE LE MONDE PRODUISAIT DEJA CE QU'ELLE MONTRE. Le remede a survecu a la correction de sa justification, ce qui est le cas heureux ; le cas malheureux aurait cable une garde autour d'un fantome.

**Ce que la garde a prouve dans les deux sens.** Porte de 15:28:36Z : P2 ROUGE, et la garde SILENCIEUSE, l'arbre n'ayant pas bouge. Elle ne sur-declenche donc pas sur un rouge qui ne la concerne pas, ce qui etait le risque de tout elargissement de reprise. Le rouge en question (`n398`, un banc qui lance un `powershell.exe` par cas) est vert aux deux rejeux, seul comme en suite complete : quatrieme famille de fantome, deposee en n437.

**Ce qui reste ouvert, et nomme.** n436 (P4 mort dans un `goto` sur un serveur de preview partage, et le rapport qui perd la tete du message par `slice(-8)`) et n437. Corriger n436 conditionne l'instruction de n437 : sur le rouge de ce tick, les huit dernieres lignes retenues portaient le source du test et le compteur, jamais le message d'assertion. Un garde-fou lit le bilan, jamais un extrait, et cette faute du 02.09 se redemontre ici par l'autre bout, en lisant la fin au lieu du debut.


## 02.09.2026 (tick de jugement K-1002) : LE CALENDRIER A TOURNE, ET LA SONDE A ACCUSE L'APPLICATION

**Le fait.** `schirm|lohn-a1-freigabe-gesperrt`, ROUGE a la ronde de 15:11, mis de cote cinq fois, 918 minutes de file. Trois assertions en echec, toutes sur la case « abgerechnet » de l'ecran legacy LOHN-GRUNDLAGE, toutes lisant `null`.

**Ce que `null` disait vraiment.** Pas « la case refuse de se cocher » : LIGNE ABSENTE. La distinction est tout le tick. Mesure d'ecran en production avant toute correction, en lecture seule : l'ecran s'ouvrait sur « Februar 2027 » avec UNE ligne (T4-MA-STORNO), et la recherche « P-R01-WERKSTUDENT » rendait zero ligne alors que le nom figurait ailleurs dans la page. Trois reculs au selecteur de mois : Januar 2027 (1 ligne), Dezember 2026 (1 ligne), AOUT 2026 (huit lignes, la cible parmi elles). Les semis sont intacts.

**La cause, et sa date.** `mk` s'initialise sur le mois courant s'il porte des Einsaetze, sinon sur le dernier connu (`App.jsx` l.7004). Le 28.08, quand K-0120 mesurait 26/26 vertes, le mois courant ETAIT aout, celui du semis : la sonde tombait juste par le seul hasard du calendrier. Des mois posterieurs sont entres dans les donnees depuis, le dernier connu est passe a fevrier 2027, et la sonde a continue de chercher sa ligne la ou elle ne pouvait plus etre. Aucune ligne d'application n'a bouge entre le vert et le rouge. La derive du mois etait DEJA soupconnee ici meme le 02.09 (« les 7 sondes lohn-* rouges de R01, derive du mois courant vers 2026-09 ») ; ce tick en etablit le mecanisme exact sur un cas, et le corrige.

**L'hypothese seduisante qu'il fallait ecarter.** Le n377 (27.08) avait change cette cellule : elle disait la clef, elle dit le nom. Coupable parfait pour une sonde qui cherche « P-R01-WERKSTUDENT ». Il est innocent, et une date suffit a le prouver : le vert 26/26 du 28.08 est POSTERIEUR au n377.

**LA LECON.** Une cecite d'instrument ne se contente pas de rendre un rouge : elle ESCAMOTE. Les quatre assertions qui portaient tout le sens du dossier vivent derriere `if (ligneAvant && ligneAvant.checked === false)` ; ligne absente, elles ne s'executaient plus, sans bruit. Le rapport annoncait 23 assertions la ou il en existe 30, et nul ne comptait. Un test qui SAUTE est plus dangereux qu'un test qui ECHOUE, parce qu'il echoue ailleurs, sur autre chose, et laisse croire que le reste a ete joue. On l'a paye cinq reprises durant, sur un verrou qui n'a jamais cesse de fonctionner. Corollaire pose dans l'instrument : la valeur de retour de `suchenMa` etait jetee, un champ de recherche disparu n'aurait jamais rien dit non plus. Elle est desormais une assertion nommee, comme le mois porteur.

**Ce que le vert prouve maintenant, et qui n'avait jamais ete joue depuis le 28.08.** 30/30 en production, console vide. La case « abgerechnet » reste DECOCHEE apres un vrai clic pendant que le document est bloque, donc le refus est reel et pas seulement un texte rouge (AUDIT 06.08, JOSAN-P1-047) ; le toast de refus nomme la personne ET le document ; la case se coche une fois le document redevenu valide, puis redevient decochee. Document restaure a l'identique, sol rendu.

**Ce qui reste ouvert, et nomme (K-1414).** Deux autres rouges de la meme ronde, `lohn-etalon-sechs-flaechen` et `lohn-zuschlaege-kumul`, lisent `tr.lm-row` sans jamais toucher au selecteur de mois : meme forme exactement. Je ne les ai pas jouees, je ne prejuge donc pas de leur rouge ; je nomme la cause a verifier en premier. Les quatre autres ne lisent pas `lm-row` et cette piste ne dit rien d'elles.

## 02.09.2026, soir — la porte d'écriture se ferme, et huit questions tombent

**n°403 est fini.** La part restante (K-1355) est posée en production : `state:verwaltung` ne s'écrit plus que par les sept rôles qui tiennent un écran d'écriture. Neuf rôles sur seize la perdent. La décision m'a été déléguée par le propriétaire ; je l'ai prise sur inventaire, jamais au jugé : j'ai lu qui écrit, écran par écran, avant de fermer quoi que ce soit. La preuve réseau est non destructive, et son astuce vaut d'être retenue : on tente un INSERT sur une clé qui existe déjà. Refusé dans les deux cas, mais le code dit tout — `42501` la RLS a fermé la porte, `23505` la porte s'est ouverte et seule la clé en double refuse. Aucune ligne touchée.

**L'outil manquait, il existe maintenant.** La maison savait dire qu'une migration manquait ; elle ne savait pas la poser. Chaque application passait par un script jetable réécrit à la main, du code que personne ne relit. `scripts/v10/balayage/migration-anwenden.mjs` est le frère de la garde : il refuse toute version qui n'est pas un fichier du dépôt, s'arrête si elle est déjà inscrite, compte avant et après, n'imprime aucun secret.

**Huit questions tranchées en une soirée**, toutes sur recommandation chiffrée : Q22 le label qui active fait foi ; Q23 l'Einsatzleitung garde le suivi de la paie, en lecture ; Q24 la bascule de langue se joue ; Q25 le poste ouvert naît sans fonction ; Q27 le TÜV expiré se signale sans jamais refuser ; Q29 A14 se clôt sur l'échelle réelle ; Q30 la Disposition est prévenue, jamais une personne nommée. Les plus vieilles dormaient depuis le 22.08, et sept ticks successifs avaient écarté A8 sans jamais poser la question qui la débloquait. La leçon n'est pas dans les réponses, elle est là : **une question posée avec ses chiffres se tranche en une minute ; une question jamais posée coûte un tick par nuit.**

**Et une neuvième, née d'un œil humain.** le propriétaire a vu la barre des mois sauter d'août à décembre, l'a dit, puis a posé lui-même la bonne hypothèse. Reproduit dans son navigateur : c'était vrai, la barre ne liste que les mois qui portent une Schicht. Le vrai défaut était ailleurs, et personne ne l'avait nommé : on ne pouvait pas ouvrir le mois dans lequel on vit. Il y entre maintenant, aux deux endroits qui construisent cette barre.

## 02.09.2026, nuit (tick de jugement K-1027) : LA PORTE ROUGISSAIT SUR LA TAILLE DE SON PROPRE REGISTRE

**Le fait servi.** `porte|2026-09-01`, « la Porte est ROUGE au rejeu de cadence ». La queue de l'entree nommait un banc d'Unterkunft : `zahlungStatus(paye, HEUTE)` attendu « Bezahlt ». Cette cause n'existait deja plus. `fa0baa4b`, le matin meme, avait recalcule n316, n248 et fuhrpark bis depuis la date au lieu de la figer ; la suite complete de 18:06 le confirme, tout l'Unterkunft est vert. Le dossier arrivait donc avec une queue perimee, et le vrai travail etait de savoir POURQUOI la Porte etait rouge maintenant.

**Deux causes neuves, l'une et l'autre etrangeres a l'application.** La premiere est petite et se raconte en une ligne : le banc de n403 part restante lisait le texte de sa migration par `process.cwd()` sans importer `node:process`. Ce n'est pas un global du navigateur, et les trois autres bancs qui lisent le depot l'importent tous. La seconde valait le dossier.

**Ce que le chronometre disait, et ce qu'il ne disait pas.** Les bancs ⑱ et ⑱bis du deja-vu depassaient les 20 s du budget par defaut de vitest. Le meme fichier joue SEUL tient en 2,34 s pour ses 72 bancs — mesure deux fois. Vingt-cinq fois plus lent dans la suite complete que tout seul : le chiffre disait deja que la faute n'etait pas dans le code mesure. Elle etait dans ce que ce code LIT.

**La cause, chiffree avant d'etre corrigee.** `vorbefund` relit et REPLIE les quatorze memoires de la campagne a chaque appel : 7,62 Mo, 58 797 lignes normalisees en NFD, autant de chaines neuves. Le profil separe les deux moities : 0,84 s pour le repli, 0,04 s pour la recherche elle-meme. Le travail utile coutait donc cinq pour cent de la facture, et le banc payait le repli trois fois, sur une machine mesuree ce soir-la a 0,38 Go libres sur 7,21. `KONSTATE.jsonl` pese a lui seul 2,65 Mo, et une ligne s'y ajoute a chaque tick.

**LA LECON.** Un registre est append only : son cout de lecture ne redescend jamais. Un banc qui le lit voit donc son budget se refermer sur lui tout seul, sans qu'une ligne de code bouge — et le jour ou il craque, c'est l'APPLICATION qu'il accuse. C'est exactement la forme du « calendrier a tourne » de l'apres-midi, avec le temps remplace par la taille. Deux gestes repondent, et il faut les deux : on ne refait plus trois fois le meme repli (le pli tient tant que le fichier n'a pas change, mtime ET taille, pour qu'un tick qui ecrit au registre puis relit voie bien son ecriture), et on NOMME le budget de ces trois bancs-la, parce que 20 s est le budget d'un test unitaire, pas celui d'une lecture de 7,6 Mo qui grandit a chaque tick. La Porte doit rougir sur l'application, jamais sur la taille de son propre registre.

**Une lecon payee en chemin, et c'est la meme que d'habitude.** Le premier jet du cache enveloppait `statSync` d'un `catch { return null }`, et l'import manquait. Le catch a avale la `ReferenceError`. Resultat : le deja-vu rendait ZERO souvenir sur TOUTES les clefs, sans un mot — un organe entierement mort, qui se serait mis a servir des dossiers muets aux workers suivants, et rien n'aurait rougi. Le garde-fou qui cache le manque, une fois de plus, et cette fois sur l'organe meme qui existe pour empecher qu'un fait se redecouvre a neuf. `existsSync` d'abord, le `stat` HORS de tout catch : une memoire absente est un fait normal, une faute de programmation doit crier.

**Ce qui n'est pas prouve, et qui est depose (K-1425).** Les huit marches et le deploiement. La Porte lancee a 18:19:46 est restee quarante minutes sur P1 sans le finir. Le blocage a ete mesure, pas suppose : 107 s de CPU au bout de 40 minutes de temps reel, et le jeu de travail d'eslint TOMBANT de 133 a 28 Mo — pagine dehors, pas occupe. La machine passait de 0,38 a 0,10 Go libres pendant qu'une suite vitest concurrente et `ronde.mjs` tournaient. Je l'ai arretee, et le motif merite d'etre garde : une Porte affamee qu'on laisse derriere soi finit par reecrire `PORTE-LETZTER-LAUF.json` des heures apres la sortie du worker, et l'organe se met alors a parler au nom d'un tick mort. Le rapport reste celui de 16:01, ROUGE, qui dit vrai de ce qui a ete mesure. Aucun deploiement. **Le moteur se mesure lui-meme sur une machine qu'il sature, et c'est le meme fait que celui que ce tick vient de corriger, vu par l'autre bout.**

**Q23, posée et prouvée le même soir.** La question dormait depuis le 28.08. Le Wortlaut promettait le suivi de la paie à l'Einsatzleitung, l'écran le lui montrait déjà, la base le lui refusait. La difficulté n'était pas la décision, c'était la mécanique : jusqu'à ce soir une seule permission gouvernait lire et écrire, donc lui ouvrir la lecture lui ouvrait l'écriture. La séparation posée deux heures plus tôt pour n°403 a servi de charnière. L'Einsatzleitung lit la paie et les taux, et se prend un 42501 dès qu'elle tente d'écrire. Mesuré avec les vrais comptes, sans toucher une ligne.

L'invariant de la base disait « einsatzleiter ne lit PAS state:lohn ». Il n'a pas été supprimé pour faire passer la migration — il **s'est déplacé** : le rôle quitte la liste des fermés en lecture et entre dans trois assertions neuves qui tiennent ce qui compte désormais. Un invariant qu'une décision rend faux se réécrit là où la vérité a bougé ; il ne se raye jamais.

**Les cinq chantiers de la soirée, faits.** Q25 le poste ouvert n'hérite plus d'une fonction ; Q27 le TÜV expiré se dit aussi au bureau, sans jamais refuser ; Q30 la remise échouée réveille l'équipe et n'accuse personne ; Q22 le pouce se mesure sur ce que le doigt frappe ; Q24 le mandat de A8 est écrit là où les ticks le liront.

Trois d'entre eux se ressemblent plus qu'il n'y paraît, et c'est la leçon : **chaque décision avait une moitié qui protège l'autre, et cette moitié-là est celle qu'on perd.** Le TÜV se signale, mais rien n'est refusé — sans quoi on bloquerait une facture qu'il faut bien enregistrer. Le Fehlschlag prévient, mais ne nomme personne — sans quoi un automate accuserait un homme sur une heuristique. Le pouce se mesure sur le label, mais le compte brut reste dit à côté — sans quoi un chiffre baisserait parce que l'instrument a changé d'avis. Chaque banc tient les deux moitiés, jamais la première seule.

## 02.09.2026, 20:00-20:45 — trente-deux agents en une fois

le propriétaire a voulu les agents multiples, ici, tous en même temps, sur Opus 5, pour « détecter toutes les erreurs possibles qui sont encore dans l'application » avant la remise à zéro du quota. Six points centraux (le plan et sa porte, le stockage, les rôles, le moteur de la paie, le temps, la trace) puis les 26 Reviere du programme, sur trois orchestrateurs côte à côte. Chaque agent LIT et PROUVE par un test en `it.fails` ; chaque défaut grave passe devant un refutateur qui cherche la garde en amont ou la décision documentée. Aucun agent ne touche au code, ni à la production, ni à git. La série du moteur dormait pendant ce temps, sinon ses ticks adoptaient les fichiers en cours d'écriture.

Le compte : 245 défauts rapportés, 112 graves, **73 confirmés** (K-1452 à K-1524), 39 réfutés et gardés dans le bilan pour ne pas être redécouverts, 133 moyens et bas laissés aux ticks, **59 questions de règle** en un seul dossier pour le propriétaire (K-1525), 362 mesures « sain », 97 bancs. La suite complète après leur passage : 769 fichiers, 10 210 verts, 469 échecs attendus, zéro régression.

**Ce que la nuit apprend.** Le refutateur a coûté un tiers des agents et a évité 39 fausses clefs — soit 39 nuits de tick. Et les 73 confirmés se ressemblent : une écriture sans témoin (le Verlauf muet sur un retrait, un mois de paie, un véhicule, un malus, une délégation), une porte unitaire dont la jumelle de masse ne porte pas la règle, un nom comparé brut là où la maison compare normalisé, une restauration qui superpose au lieu de rendre. Quatre familles pour soixante-treize faits : la prochaine campagne cherchera par famille, pas par territoire.


## 03.09.2026, 01:20-02:15 (tick de jugement, dossier K-1333) — LA PRODUCTION EST ARRÊTÉE, ET L'INVENTAIRE DU RESET DE SEPTEMBRE EST LIVRÉ

**LE FAIT QUI A TOUT DÉPLACÉ.** Le dossier demandait l'inventaire des clefs `app_state` avant le reset de septembre. En allant jouer le recensement à l'écran, la connexion a été refusée — et pas pour un mot de passe. Les huit comptes de rôle essayés un par un contre `/auth/v1/token` rendent tous **HTTP 402 · « Service for this project is restricted due to the following violations: exceed_egress_quota »**. Le même 402 sort de `/auth/v1/health` et de `/rest/v1/app_state`. Le plan de contrôle dit `ACTIVE_HEALTHY` et l'API de gestion lit encore le SQL : c'est la seule raison pour laquelle l'inventaire a pu se faire. `josan-cockpit.de` se charge (Cloudflare sert la page) mais personne ne peut se connecter, lire ni écrire. **L'app est une coquille, et seul le propriétaire peut la relever** (plan supérieur ou retrait du plafond de dépense). Au registre : K-1577.

**CE QUE L'ÉCRAN A RENDU PENDANT CE TEMPS.** « E-Mail oder Passwort falsch. » `anmeldeFehlerText` (`AuthGate.jsx`) trie trois causes et les nomme bien — câble, rate-limit, compte non activé — et le 402 tombe dans le défaut, qui accuse la personne. C'est la famille exacte que le travail du 02.09 avait réparée sur cette même fonction : trois causes nommées, une quatrième restée, et c'est celle qui est live aujourd'hui. Le jour du démarrage, chaque salarié lira qu'il a mal tapé son mot de passe. K-1578, preuve `v10-k1333-anmeldung-402.jpeg`. **Non réparé, avec son motif** : `AuthGate.jsx` et `i18n.js` étaient sous la main d'un autre worker VIVANT pendant le tick (`i18n.js` écrit à 72 s de ma mesure).

**LA LEÇON PAYÉE, ET ELLE VAUT POUR TOUT GESTE DE PURGE À VENIR.** Le premier filtre de tri ne cherchait que `P-*` et `FINALTEST`. Il rendait `state:antraege` à 11 de test sur 14 et donnait les 3 restants comme réels : ils s'appellent `T14-MA-B`, `T14-MA-B` et `T4-MA-STORNO`, cohorte de test de juillet dont le filtre ignorait le nom. **Un geste qui efface par ressemblance laisse derrière lui toutes les cohortes qu'il ne connaît pas.** Le geste doit donc GARDER PAR LISTE NOMMÉE, jamais effacer par ressemblance : on ne demande pas « cet objet a-t-il l'air d'un test », on demande « est-il dans la liste de ce qui reste ». Ce qu'un filtre ne reconnaît pas disparaît, au lieu de survivre.

**CE QUI EST LIVRÉ** (`docs/AUTOPILOT/V10/RESET-SEPTEMBER-INVENTAR.md`, lecture seule de bout en bout, rien d'effacé) : 393 clefs et 4 439 043 octets rangés par nature. Ce qui reste (14 comptes réels nommés, les Stammdaten, 7 clefs de configuration, 137 caches `geo:`/`route:`, la Personalakte) ; ce qui part (`backup:*` 2,18 Mo, `demo:*`, les 29 `plan:*` dont les semaines égarées de n412, `eventlog` + archive 697 Ko, `notifv2` + `notifstatus` 160 Ko, les 8 comptes `p-rolle-*`) ; et surtout **les six clefs où test et réel dorment ensemble**, chiffrées au grain : 76 Mitarbeiter dont 9 de test, 48 véhicules dont 6, 27 articles dont 3, 143 mouvements dont 137, 157 lignes d'audit dont 144. C'est là que tout se joue, et c'est pourquoi aucun geste ne peut se faire clef par clef. Le Werksreset R26 est écarté avec son motif : sa loi est « ce qui se paramètre reste, ce qui se saisit part », or le propriétaire demande de garder des SAISIES que le Werksreset emporterait. **Le geste n'est pas écrit et n'est pas joué : il attend son accord explicite sur la liste**, et cinq questions lui sont posées au §6.

**UN RAPPROCHEMENT, DONNÉ COMME TEL.** 69,4 % du poids d'`app_state` (3 080 851 octets sur 4 439 043) sont des sauvegardes, du demo, des journaux et des notifications — et le quota qui a coupé le service est un quota de trafic SORTANT. Ce n'est pas une mesure de causalité : le coût en octets par écran n'a pas été mesuré. Il se mesure, et il vaut d'être mesuré avant de payer un plan supérieur.

**CE QUE CE TICK N'A PAS FAIT, ET POURQUOI.** Il n'a pas adopté l'arbre. 211 fichiers étaient modifiés, la suite rendait 7 rouges sur 10 701 — et les six fichiers en cause avaient tous été réécrits dans les trois minutes précédentes par le worker frère lancé une minute avant moi. Ce n'était pas l'arbre sale d'un worker MORT, c'était l'établi d'un vivant en train de réparer exactement ces sept rouges. On ne signe pas le travail en vol de quelqu'un d'autre, et on ne pose pas la main sur les mêmes lignes. Commit sélectif de mes seuls fichiers. **Corollaire de doctrine pour le pool : « adopter » suppose de vérifier que l'auteur est mort, et l'horodatage des fichiers le dit en une commande.**


## 03.09.2026, 02:05-02:30 (tick de jugement, dossier K-1334) — q26 : LE COMPTE QUI EXISTAIT SANS EXISTER, ET LA PORTE QUI NE MESURAIT PLUS RIEN

**LE DOSSIER DISAIT « FAIT », LA BASE DISAIT AUTRE CHOSE.** K-1334 portait la décision de le propriétaire du 02.09 : oui, créer un compte Mitarbeiter de test connectable, pour rejouer enfin l.238. Le câblage existait (`MITARBEITER_KONTEN`, commit deef1878) et le script avait tourné. La production étant sous 402, la seule voie qui répond encore est l'API de gestion, et elle a rendu le fait brut : `auth.users` porte bien `p-rolle-mitarbeiter@josan-test.invalid`, créé le 02.09 à 15:55:29, courriel confirmé, et `public.profiles` porte **zéro ligne** pour cet uid. Une identité sans profil : elle s'authentifie, elle n'est ni `mitarbeiter` ni rattachée à personne, et les écrans que q26 devait ouvrir ne se montent pas davantage qu'avant.

**LA CAUSE, ET LE DIFFÉRENTIEL QUI LA DÉSIGNE.** `profiles.droles` est NOT NULL, défaut `'{}'`. Le script posait, pour ce seul compte, `droles: null` : le POST tombait, le PATCH de secours renvoyait le même `null` et tombait pareil, l'identité restait orpheline. Les sept comptes de rôle passent `droles: [drole]`, non nul, et les sept ont leur profil. Le seul compte qui passe `null` est le seul sans profil : on n'a pas eu à supposer la cause, la base l'a nommée.

**LE SECOND DÉFAUT EST CELUI QUI A COÛTÉ LA JOURNÉE.** `--pruefen` ne lisait que `auth.users`. Il imprimait « present », puis « VERT · 8/8 », sur un compte incapable d'ouvrir un seul écran. **Un garde-fou qui atteste l'identité et jamais le profil ne mesure pas ce qu'il promet**, et c'est lui qui a laissé K-1334 pour acquis pendant que le dossier revenait dans la file. Il lit les deux tables maintenant, et il NOMME le manque au lieu de le couvrir. K-1584, K-1585, K-1586.

**PUIS LA PORTE A REFUSÉ D'OUVRIR, ET SON MOTIF NE PARLAIT PAS DU CODE.** P1 rouge en 0 seconde, exit 1, pour tout message « Die Befehlszeile ist zu lang. » P1 passe chaque fichier touché en argument, `etape` lance par le shell, et cmd.exe refuse au delà de 8191 caractères : 369 fichiers ne tiennent pas. Ce rouge ne disait rien du code, il disait que la liste était trop longue, et il fermait la Porte à tout le monde. Le piège est qu'il **se nourrit lui-même** : l'ancre ne se repose qu'au vert, donc plus la Porte reste rouge, plus le périmètre enfle, plus le rouge se reproduit. Au delà d'un budget de 7000 caractères, la liste se replie sur `eslint src scripts`, un surensemble du périmètre : aucune couverture perdue, du temps payé. Jamais l'inverse, une liste de contrôle ne se tronque pas. K-1587.

**ET C'EST LÀ QUE LA VRAIE PRISE EST SORTIE.** eslint, muet depuis que P1 tombait avant de mesurer, a pu relire le code livré. Trois erreurs, toutes sur la même ligne, toutes `'data' is not defined` : `LohnBereich.jsx` l.493, posée la nuit même par la vague 2 des agents de réparation. `data` est un prop de `LohnBereich` ; la ligne, elle, vit dans `MonatTab`, un autre composant, qui reçoit la même donnée sous le nom `sd`. **Un identifiant libre ne vaut pas `undefined` en JavaScript, il jette.** Le `data &&` de gauche a tout l'air d'un garde-fou et n'en est pas un : il faut que le nom existe pour avoir le droit de le tester. L'onglet Monat du Lohn, l'écran de la paie, tombait au rendu, entier, dès son bloc P8. K-1588.

**LA LEÇON, ET ELLE TIENT EN UNE PHRASE.** Une porte qui échoue AVANT de mesurer ne dit rien du code, et elle rend muet l'organe qui aurait vu le reste. Deux pannes, dont une qui cachait l'autre, exactement comme le `catch` qui avalait la `ReferenceError` la veille et comme le `x || {}` sur un champ absent. La famille est toujours la même : **ce n'est pas le défaut qui coûte, c'est l'instrument qui répond vert sans avoir regardé.** On mesure donc l'instrument avant de croire son verdict, et un rouge dont le motif ne parle pas du code se répare comme une panne d'instrument, pas comme un rouge de plus.

**CE QUI N'EST PAS PROUVÉ, ET QUI EST DÉPOSÉ (K-1586).** L'écran. Le 402 tient toujours, re-mesuré ce tick et non repris d'un rapport : `/auth/v1/health` et `/rest/v1/app_state` rendent tous deux « exceed_egress_quota », et le script réparé s'arrête dès la liste des comptes. Le profil manquant ne peut donc pas être posé, et l.238 ne peut pas être joué. Les correctifs sont prouvés au banc et sur le schéma réel de production, pas au navigateur, et c'est dit comme tel partout où ils sont inscrits. Le jour où le propriétaire lève le 402, deux gestes suffisent : `node scripts/v10/oeil/rollen-konten.mjs`, puis la sonde d'écran.


## 03.09.2026, 02:20-03:00 (tick de jugement, dossier K-1363 · R12/A5) — RÉPARÉ AU DÉPÔT N'EST PAS RÉPARÉ À L'ÉCRAN

**LA MISE DE CÔTÉ A ÉTÉ LEVÉE PAR LA MESURE, PAS PAR L'ESPOIR.** Le dossier A5 attendait depuis le 28.08, six mises de côté, toutes pour la même cause : machine saturée. La condition de reprise n'est pas lue par la machine, elle est redonnée au worker, qui la re-mesure. Mesure faite avant tout lancement de Chrome : 930 Mo libres, stables sur trois relevés à 3 s d'intervalle, zéro `chrome.exe`, un seul `node.exe` — la ronde du superviseur, légitime, laissée intacte. Contre 127 Mo et 19 processus concurrents au blocage. La sonde a donc pu être lancée pour la première fois depuis le 28.08. **Une condition de reprise se mesure, et deux relevés à 70 Mo du seuil ne valent pas une septième mise de côté** quand la cause nommée — la contention — a disparu de la machine.

**LE 401 QUI CACHE LE 402.** Premier réflexe pour savoir si la production répond : `curl https://josan-cockpit.de/` → **HTTP 200**, page servie. Puis `/auth/v1/health` sans clef → **HTTP 401 « No API key found »**, réponse parfaitement normale d'un service en bonne santé. Deux feux verts, et les deux mentent. La coquille statique vient de Cloudflare et ne touche jamais Supabase ; la porte de la clef passe AVANT celle du quota, si bien qu'une sonde non authentifiée d'un service mort a l'air d'un service vivant. Ce n'est qu'avec la clef publiable que le mur sort : **402 « exceed_egress_quota »**, sur `/auth/v1/health` comme sur `/rest/v1/app_state`. Même famille que « un port ouvert ne prouve pas un navigateur vivant », et voilà sa forme réseau : **on sonde le service avec les mêmes en-têtes que l'application, ou on ne sonde rien.** Le 402 de K-1577 tient toujours, re-mesuré et non repris d'un rapport.

**CE QUE LE DOSSIER A VRAIMENT DONNÉ.** Le fait A5 était déjà constaté — n°408, K-0186, mesuré à l'écran le 28.08 : « Neue Periode » acceptait une période entièrement postérieure à l'expiration du permis. Un fait déjà constaté ne se re-déclare pas, il se cite, et le tick juge ce qui a CHANGÉ. Ce qui a changé : la nuit du 02.09 a réparé n°408 **au dépôt seulement**. `zuordnenPeriode` et `zuordnungPeriodeBearbeiten` appellent `fuehrerscheinSperrTextFuerZeitraum` et lèvent ; le banc de la nuit est vert sur ces trois chemins. L'écran, lui, n'a jamais été recâblé : `periodeSpeichern` appelait encore `fsRefus(pMa)`, qui juge le permis à l'instant du clic, jamais à `von` ni à `bis`. **Le déclencheur manquant, une fois de plus : la règle est juste, écrite, relue par le dépôt, et rien ne l'appelle là où l'homme clique.**

**ET LE TORT QUI MORD N'ÉTAIT PAS CELUI QUI AVAIT ÉTÉ MESURÉ.** Le n°408 d'août est le côté trop permissif : l'écran laisse passer, le dépôt refuse après l'aller-retour. Désagréable, mais le refus arrive. Le second côté n'avait jamais été vu, parce qu'il ne se voit pas depuis l'écran : **permis expiré aujourd'hui, période entièrement PASSÉE, du temps où il valait.** Le dépôt l'accepte — c'est de l'historique légitime, un `bis` rempli ne touche pas le conducteur courant — et l'écran la refusait, en affichant un motif qui cite une date étrangère à la saisie. Corriger un historique devenait impossible depuis l'écran pour tout homme dont le permis a expiré depuis. **Une porte qui juge à la mauvaise date se trompe dans les DEUX sens, et c'est le refus à tort qu'on ne mesure jamais** : il ne laisse aucune trace, l'écran ne montre que son propre refus, et l'utilisateur conclut que la règle est ainsi.

**LA RÉPARATION, ET CE QU'ELLE ÉVITE.** La décision est rendue nue par `fuehrerscheinSperreFuerZeitraum(fsAkte, von, bis)` → `null | {sperre, imZeitraum}`, et `fuehrerscheinSperrTextFuerZeitraum` est réassis dessus : un helper ne se recopie pas, les deux portes s'assoient sur la même loi, et le banc ② fige le texte du dépôt comme référence intacte pour qu'un vert de la nuit du 02.09 ne devienne pas rouge parce qu'on a fait de la place à l'écran. `fsRefus` reste sur la porte SOFORT, où « aujourd'hui » est la bonne date, et le banc protège cette distinction d'une correction trop large. **Le refus se compose morceau par morceau et n'emprunte pas le texte tout fait du dépôt** : composée, la phrase n'est dans aucun dictionnaire et ressortirait en allemand alors que A8 exige les six langues.

**LA LEÇON DÉJÀ ÉCRITE QUE J'AI REPAYÉE.** La clef neuve `innerhalb der Periode` posée dans `i18n.js` : cinq rouges d'un coup au banc de couverture, qui exige `i18n.auto.js`. Le fichier le dit en toutes lettres, deux fois, à côté du bloc du n°168 et de celui du n°273 — « les traductions vivent dans `i18n.auto.js`, PAS ici ». **Une doctrine écrite dans le fichier ne protège que celui qui lit le fichier avant d'y écrire**, et le banc, lui, a fait son travail.

**CE QUI N'EST PAS PROUVÉ, ET QUI EST DÉPOSÉ.** L'écran. Le correctif est prouvé au banc — rouge avant, vert après — jamais au navigateur, et c'est dit partout où il est inscrit : un banc n'est pas un navigateur. La sonde A5 est à jour, sa restauration vit dans un `finally`, elle rend `ecrituresTotales: 0` et `solRestaure: true` : rien de la production n'a été touché. Elle se rejoue telle quelle le jour où le propriétaire lève le 402, avec un attendu de plus — le refus doit désormais tomber à l'écran, AVANT l'aller-retour, et non plus remonter du dépôt par le `catch`.


## 03.09.2026, la nuit et le matin — LA CAMPAGNE SE TERMINE, ET UNE VAGUE MEURT DE L'HEURE QU'IL ÉTAIT

<!-- 03.09.2026, tick docs-digest-bilan : ce journal s'arrêtait à 03:00, au tick R12/A5,
     comme si la nuit continuait. Elle s'est terminée. Trois vagues et une décision en
     bloc closent la campagne entre 03:00 et le matin, et rien ne le racontait : le
     BILAN et le DIGEST portent les chiffres, mais un chiffre sans son histoire ne dit
     pas ce qu'il ne faut pas refaire. -->

**LES TROIS VAGUES, ET CE QU'ELLES ONT VRAIMENT RENDU.** 245 défauts mesurés le 02.09 par 32 agents — 112 graves (73 confirmés par un réfutateur, 39 réfutés), 133 moyens et bas. Puis **45 agents de réparation** en ont réparé **194**, et en ont **refusé 37** : scénario sans producteur, personne dans l'app ne peut fabriquer cet état. Ces 37 ne sont pas des défauts qui restent, et ce n'est pas non plus une amnistie — le banc n'est pas effacé, il est **retourné en test SAIN qui fige l'impossibilité**. Puis **42 agents, un par banc**, ont relu chaque preuve : **146 réparées, 39 déclarées saines, 13 laissées debout, 31 questions de règle** remontées. Au registre, **69 des 73 clefs de campagne sont FERMÉES** — non par déclaration, mais par relecture du banc lui-même (`clot-par-preuve.mjs`). **Quatre restent** : K-1462, K-1463, K-1468, K-1469, toutes de la même famille, l'écriture sans témoin. Ce sont les dernières, et elles ne sont pas oubliées : elles sont nommées.

**LES 31 RÈGLES, TRANCHÉES EN UN SEUL MOT.** le propriétaire a répondu en bloc : « toutes les questions ont comme réponse ta recommandation ». Quinze agents d'implémentation, territoires DISJOINTS (`App.jsx` à un seul agent), 111 points posés dans la matinée, plus quatre migrations appliquées (`20260903031700`, `090000`, `091000`, `092000`) — **57 migrations au dépôt, garde verte, référence re-posée**. Et une décision de deux lignes a coûté un codemod : Q26/Q29, la garde obligatoire des deux verrous du mois, a exigé de **signer 113 appels de service dans 17 bancs**. C'est le prix normal, pas un accident : **un banc KETTE épingle l'état d'AVANT une décision, donc chaque décision se paie aussi dans les bancs, en citant la décision.** Sinon le rouge du lendemain se lit comme une régression alors que c'est l'ancienne règle qui proteste.

**LA LEÇON QUI A COÛTÉ LE PLUS CHER, ET ELLE N'EST PAS TECHNIQUE.** Une vague lancée dans l'heure qui précède la réinitialisation de la fenêtre de session **meurt entière**. Trente-trois agents perdus à 01:0x pour un reset à 1:20, et le pire n'est pas la perte : ils laissent derrière eux des **fichiers à moitié écrits**, qui ont l'air de travail fait. La fenêtre dure cinq heures et ses bornes sont connues d'avance (1:20, 6:20) : **on regarde l'heure avant de lancer**, et on re-confie les mêmes fichiers à la vague suivante plutôt que de croire ce qu'on trouve dans l'arbre. C'est la même famille que « adopter suppose de vérifier que l'auteur est mort » — sauf qu'ici l'auteur n'est pas mort de sa panne, il est mort de l'horloge.

**ET SON COROLLAIRE, PAYÉ LA MÊME NUIT.** On ne joue pas la suite complète pendant que cent agents écrivent. Elle mesure une cible mouvante : des bancs V10 rougissent à tort, et elle n'avance pas — **quatre fichiers en vingt minutes**. Un rouge obtenu dans ces conditions n'est pas un constat, c'est du bruit signé. Les deux règles se tiennent : la première dit **quand** lancer une vague, la seconde dit **ce qu'on s'interdit de mesurer** pendant qu'elle court.

**CE QUE LE CHIFFRE DES « EXPECTED FAIL » RACONTE.** 469 le 02.09, 98 dans la Porte de 02:55 cette nuit, **7 ce matin** — dans cinq fichiers, qu'on peut désormais nommer au lieu de compter. La convention tient toujours : `it.fails` n'est pas un rouge, et un `it.fails` se **retourne en `it()`** le jour de la réparation. La suite fait maintenant 790 fichiers et ~10 975 tests, et elle tourne en 2 à 3 minutes sur machine libre. **Un instrument réglé sur « une centaine d'expected fail attendus » déclarerait aujourd'hui anormale une suite presque entièrement réparée** : c'est pourquoi ce chiffre se re-mesure et ne se recopie jamais.

**CE QUI N'EST PAS PROUVÉ, ET QUI EST DIT COMME TEL.** L'écran, encore, et pour la même raison qu'aux deux ticks précédents : la production rend **402 « exceed_egress_quota »**. Aucune sonde d'écran authentifié n'a pu juger les 31 règles ; elles sont prouvées au banc, jamais au navigateur. Le VERT SCHIRM du 02.09 15:56 que le DIGEST portait encore ne vaut donc plus rien, et la Porte de 00:46 le montre autrement : P1 à P4 verts — le repli intégral d'eslint a réparé « Die Befehlszeile ist zu lang » — et **P5 rouge avec 4 sondes jouées sur toutes les autres sautées**. Le rouge a déménagé du P1 au P5, et **son motif ne parle toujours pas du code**. Deux gestes de le propriétaire restent devant : lever le 402, et déployer.


## 03.09.2026, milieu de matinée. UNE BOUCLE QUI NE POUVAIT PAS SORTIR, ET UN FEU VERT QUI A FAILLI MENTIR DEUX FOIS

**LE DOSSIER QUI REVENAIT TOUTES LES QUATRE HEURES.** K-0379 avait constaté, le 29.08, que neuf rubriques R08 étaient comptées vertes alors que leur propre texte avouait n'avoir jamais été jouées à l'écran : la machine était sous le seuil de prudence, le worker n'avait lancé aucun Chrome, et il avait eu raison. Le mécanisme a été réparé le jour même, le registre refuse désormais un `bericht` qui avoue la substitution. Restaient les rubriques déjà déposées. Elles ont été remises de côté **six fois de suite**, du 29.08 au 03.09, sur la même phrase à chaque fois : la mémoire est trop basse. Le palier de reprise s'est espacé jusqu'à 240 minutes, et rien n'avançait.

**CE QUE SIX MESURES NE POUVAIENT PAS FAIRE.** La seule condition de sortie du dossier était un état de la machine que rien dans le moteur ne provoque : plus d'un giga-octet libre, sur une boîte de 7,4 Go où tournent onze `claude.exe`. Aucune des six mises de côté n'était fautive, chacune avait re-mesuré la mémoire à la source et l'avait trouvée sous le seuil. Mais **une boucle dont la condition de sortie n'appartient à personne tourne indéfiniment**, et elle coûte un tick à chaque tour. Or K-0379 avait écrit la porte de sortie dans son propre texte, adressée à quelqu'un d'autre : « Si le juge estime qu'une lecture de code suffisait pour telle rubrique, qu'il le dise et le trace : ce sera une décision, pas un oubli. » Six ticks de MESURE l'ont lue sans pouvoir s'en saisir, parce que la décision n'était pas la leur. **Un dossier peut contenir sa propre clef et attendre longtemps la main qui a le droit de la tourner** : quand un fait revient à l'identique plus de deux fois, ce n'est plus le fait qu'il faut re-mesurer, c'est la condition de sortie qu'il faut relire.

**TRIER PAR NATURE, ET NON PAR COMMODITÉ.** Les sept rubriques restantes ne sont pas de la même espèce. Trois énoncent un fait sur ce que le code **contient ou ne contient pas** : le Mitarbeiter lit son plan sans jamais l'écrire, la porte juge à la date de la Schicht, le `sperrText` existe en six langues. Pour celles-là un écran est **plus faible** qu'une lecture : il montre qu'on n'a pas rencontré de chemin d'écriture, jamais qu'il n'en existe aucun. Les quatre autres parlent de ce qui se passe **en courant** : une déduplication portée par un `useRef` qu'un remontage vide, une convergence de quinze secondes, un cycle de vie, un message qui doit apparaître. Celles-là, aucune lecture ne les atteindra. Ce qui est refusé ici n'est pas la doctrine « un banc n'est pas un navigateur », c'est **son extension à des énoncés qui ne parlent pas de l'écran**. Et le motif des quatre change de nature en même temps : ce n'est plus « la machine manquait de mémoire ce jour-là », un motif qui invite un futur tick à re-trancher au code, c'est « l'écran est le seul juge compétent pour ce fait-ci », qui le lui interdit.

**UNE DÉCISION QUI SE PÉRIME NE VAUT RIEN.** Les trois rubriques n'ont pas été refermées sur la foi du rapport du 29.08 : elles ont été re-mesurées sur le code d'aujourd'hui, et c'était nécessaire. Les numéros de ligne avaient bougé de près de quatre cents, les sites d'appel de `sperrText` étaient passés de quatre à neuf, et le motif de disponibilité s'écrit « nicht verfügbar » avec son tréma là où le rapport l'avait transcrit sans. **Une rubrique close sur une citation de cinq jours est une rubrique close sur un souvenir.** Elles sont maintenant épinglées par un banc qui retrouve les bornes des fonctions à la lecture au lieu de figer des numéros de ligne, et qui a été vérifié mordant par mutation : une lecture de code se périme au commit suivant, un banc non.

**LE FEU VERT QUI MENT, RESSERVI AU TICK SUIVANT CELUI QUI L'A PAYÉ.** La production rendait 402 « exceed_egress_quota » depuis 01h20, et ce tick a commencé par interroger josan-cockpit.de : HTTP 200, huit kilo-octets, réponse en 137 millisecondes. La conclusion « le mur est tombé » était écrite. Elle était fausse, et c'est **KAMPAGNE-STAND qui l'a arrêtée**, parce que le tick de la nuit y avait laissé la règle en toutes lettres : josan-cockpit.de est une coquille statique servie par Cloudflare qui ne touche jamais Supabase, le mur ne sort qu'avec la clef publiable, « on sonde le service avec les MÊMES en-têtes que l'application, ou on ne sonde rien ». Sondé correctement, le mur **est** bien tombé : GoTrue se nomme en 200, l'authentification évalue vraiment des identifiants faux et répond `invalid_credentials`, et PostgREST rend un code d'erreur **Postgres**, ce qu'un mur de quota ne sait pas fabriquer. Le fait est vrai, mais il ne l'était pas encore par la preuve qu'on allait en donner. **Une doctrine écrite ne sert qu'au tick qui la lit avant d'écrire, et celle-ci a servi le lendemain de sa rédaction, dans l'autre sens que prévu** : elle avait été écrite pour empêcher de croire à un service sain, elle a empêché de croire à sa guérison.

**CE QUI EST OUVERT MAINTENANT, ET CE QUI RESTE FERMÉ.** Le 402 levé rend les écrans authentifiés mesurables pour tout le moteur, et le geste de suite est connu : `rollen-konten.mjs`, puis les sondes d'écran. Les quatre rubriques dues à l'écran ne sont pourtant pas jouables pour autant, et il faut le dire précisément sous peine de refaire le tour : elles butent désormais sur la mémoire seule, 275 Mo disponibles et 3668 pages par seconde, et sur le fait qu'un worker voisin tenait déjà un Chrome de production au moment de la mesure. **Lancer un second navigateur ne se serait pas contenté d'échouer : il aurait mis en péril la mesure du voisin.** Le fait est donc déposé entier, avec sa fenêtre : quand aucun autre worker ne tient de Chrome, il y a environ 700 Mo.


## 03.09.2026, milieu de matinée (tick de MESURE, dossier R08) — UNE LECTURE DE CODE QUI S'ARRÊTE UNE LIGNE TROP TÔT VAUT UNE LECTURE QUI N'A PAS EU LIEU

**LA FENÊTRE ÉTAIT OUVERTE, ET LE PREMIER GESTE A ÉCHOUÉ SUR UN FANTÔME.** Plus aucun `chrome.exe` en vie et 503 Mo libres — la fenêtre que K-1678 attendait. Puppeteer a pourtant refusé d'ouvrir le couloir `profil-R08` : « The browser is already running ». Aucun processus, aucun port en écoute derrière le `DevToolsActivePort` resté au disque — un marqueur de Chrome mort sans successeur vivant pour le réclamer. Le fichier supprimé, le couloir s'est rouvert, mais sur un écran de connexion : le couloir venait d'être régénéré (11:07) et sa session n'avait jamais pris. `sitzung-coffre.mjs` l'a réparée seule, sans réclamer le propriétaire — exactement le geste que le Wortlaut 181/Q19 lui donne. Aucun des deux faits n'est un défaut de l'application ; les deux auraient pu, sans être nommés, faire déclarer la rubrique « pas jouable » une septième fois.

**LA VRAIE PRISE : K-0336 AVAIT SUIVI LE MAUVAIS `catch`.** K-0336 (29.08, mesure de code seule) avait tracé `saveWeekDebounced` → `planungRepository.writeWeek` → `storage.js#sSet`, vu l'estampille synchrone et la garde de 1600 ms, et conclu qu'une coupure transitoire laisserait la cellule posée jusqu'à ce que le filet de 15 s l'écrase **en silence**, le toast d'erreur ayant disparu bien avant (2600 ms). Rejoué à l'écran ce tick, sur un Kasten jetable privé, avec une vraie coupure `setOfflineMode` : **aucun toast n'apparaît jamais**, parce que `sSet`, pour une coupure réseau simple, ne rejette pas — elle appelle `ausstandMerken(key,json,'netz')` et **résout normalement** (storage.js l.377). Le `.catch` de `saveWeekDebounced` que K-0336 avait suivi n'est tout simplement jamais atteint pour ce cas : il ne couvre que la session morte et le refus serveur, pas le tunnel ordinaire. C'est la bannière `.off-leiste`, montée globalement et donc visible sur le Wochenplan aussi, qui porte la vérité pendant toute la coupure (« Kein Netz », puis « Wieder online »), et un reload franc confirme que la saisie **arrive** au serveur — aucune perte, aucun écrasement silencieux.

**LA LEÇON, ET ELLE N'EST PAS NOUVELLE, ELLE CHANGE SEULEMENT DE VISAGE.** La famille est la même que le `catch` muet et le `x || {}` sur un champ absent : **une trace de code qui s'arrête au premier `catch` qu'elle rencontre juge sur un chemin qu'elle n'a pas fini de suivre.** Le code de K-0336 était cité avec exactitude ; sa conclusion était fausse parce que la branche qui décide vraiment — celle qui **avale** l'échec réseau au lieu de le relayer — vit une fonction plus loin, dans un fichier que la rubrique ne visait pas. Une mesure de code seule ne pouvait pas s'en apercevoir : rien dans `saveWeekDebounced` ne dit qu'il ne sera jamais atteint. Il a fallu la coupure réelle pour voir la bannière parler à sa place. Deux constats déposés ce tick (K-1686, la correction d'un point déjà clos ailleurs le 29.08 ; K-1687, ce point-ci) ferment deux des quatre rubriques restantes de K-1678 ; les deux qui vivent « en courant » — la déduplication après remontage et le cycle de vie — attendent encore leur tour.

## 03.09.2026, midi → soir (session, moteur en STOP) — LE REJEU SUR LE FAIT, LES AXES EN MACHINE, ET L'INSTRUMENT QUI CESSE DE MENTIR

le propriétaire a refusé les verdicts rendus en lisant le code : « tout ce qui a été mis en faux positif doit être rejoué et ré-évalué ». Vingt agents ont rejoué par test fonctionnel les 37 refusés, 39 sains et 32 réfutés de la campagne et les 6 « faux positifs » de n158 : 156 verdicts, 112 sains prouvés (le test reste comme garde), 37 défauts réels que la lecture avait déclarés sains (Belegdatum DATEV deux mois plus loin, retenue carburant sans nom évaporée, photo de clôture détruite, trousseau de l'Administrator à un profil inconnu, Kasten dupliqué qui décale les confirmations, facture scannée deux fois jamais signalée, Abmelden en échec qui désarmait n338). n°159 tranché dans la vague : l'homme de la session signe, jamais le service. Commit b56f3d70.

Le démarrage lent avait deux causes, toutes deux dans App.jsx : vingt-cinq clefs lues en série, et un filet de juillet qui rechargeait tout le magasin toutes les quinze secondes dans chaque onglet (261 requêtes en 60 s, un tiers du quota de sortie qui a coupé le projet le matin). Une vague, deux minutes, rien dans un onglet caché. Commit 7910c6e6. Pas de code cassé.

L'instrument : SCHIRM rendait VERT en sautant trente sondes devant un écran indécis avec un jeton vivant (K-1713) — il rend « SANS MESURE » (exit 2), motif vrai, patience 150 s ; les copies de profil faisaient tourner le refresh token et déconnectaient le maître (K-1715) — le couloir part sans session (--ohne-sitzung), le pool ne copie plus le maître, SCHIRM se connecte par le coffre dans sa fenêtre, le maître ne passe jamais par le coffre ; la Porte garde la cause de ses rouges et ne prend plus un port pris pour libre (K-1405/K-1406) ; n398 lance un PowerShell au lieu de quatre. Un ReferenceError dans schirm.mjs (trois let déclarés dans le try, relus après le finally) faisait tomber chaque lauf avant l'écriture du rapport — trouvé au passage.

Puis la batterie des axes, jouée EN MACHINE par vingt-six agents, un par Revier, sur les portes réelles (react-dom/server quand l'écran était nécessaire) : 520 rubriques rendues (490 jouées, 27 à l'écran, 3 sans objet), 97 défauts mesurés, 78 réparés après une vague de treize agents de réparation (Stundenzettel au centime, cascades du retrait d'un Mitarbeiter, Gruppenschulung « alle » à la porte du planning, radar du matériel en jours de Berlin, index des fichiers sous cent dépôts simultanés, une seule demande par Schicht, file hors ligne liée au compte, droit retiré actif sur la session vivante). Chaque dossier porte une section VII (verdicts) et VIII (ce que la réparation a fermé) ; bilan AXES-2026-09-03.md. Environ 170 chaînes posées dans les cinq langues, les chaînes assemblées refondues en parties traduisibles, le pli de tt() sait couper « : », le voile à froid parle six langues. Suite : 1 033 fichiers / 13 819 tests, zéro expected fail. Commits 91497602, 66e32198. Le nettoyage de la production (plan:index 18 → 9 tags, taux « 1 » du témoin) appliqué par le propriétaire, K-1444 close.

LEÇONS : un verdict par lecture ne vaut rien, on rejoue ; les bancs A8 épinglent la dette de traduction comme un fait, et rougissent le jour où elle est payée — la consigne doit dire d'avance que la dette se retourne en preuve ; une API 500/529 tue les agents en vol, un message les reprend avec leur contexte ; le savoir du moteur (digest du greffier, contrat) doit suivre le jour même, sinon la série remesure ce qui est prouvé.

Le soir : le moteur reste en STOP et des agents jouent son rôle ici — couloirs A/B/C/Porte (Opus), mesureurs (Sonnet) sur les clefs ouvertes et les rubriques d'écran, correcteurs (Opus), vérificateur et superviseur — jusqu'à ce que les 26 Reviere soient secs.

## 04.09.2026, nuit (01 h → 06 h) — construire ce qui manquait, puis fermer

le propriétaire a vu à l'écran une demande de carburant tranchée qu'aucun bouton ne permettait de reprendre : « il y a des écrans et des fonctions manquantes, et beaucoup de situations exactement semblables ». Deux audits en lecture (SZENARIEN-100-BILDSCHIRME.md : 86 fonctions sans écran ; ENTSCHEIDUNGEN-OHNE-RUECKWEG-2026-09-04.md : ~175 décisions sans retour) et une règle tranchée sur recommandation : toute décision reste RÉVISABLE par un rôle habilité, avec motif obligatoire, Verlauf avant/après, cloche au demandeur, verrou du mois clos.

Ronde 6 (commit 045716cc) : sept constructeurs par module + la garde G8 (chaque porte d'écriture doit avoir un appelant d'écran ; 261 portes, 9 rouges) ; 57 écrans et portes de retour, chacun avec son banc (porte sur le magasin en mémoire, refus sans droit, refus mois clos, Verlauf et cloche relus, composant rendu). Ronde 7 (commit 08ee83f2) : neuf constructeurs sur les 82 reliquats nommés (RUNDEN/ronde-6-offen.md), les 9 portes G8, la matrice des droits (ln, einsatz_freigabe, stamm pour le teamleiter), la file hors ligne (abandon tracé, Papierkorb), et deux instruments : l'Œil (cellule handy bistable : la preuve de l'image zéro était lue AVANT le seek ; corrigé, cinq laufs identiques, pixel-diff.mjs au dépôt) et SCHIRM (la sonde du refus clique et lit la boîte au lieu de lire `disabled` au repos). G8 VERT (282 portes). Registre : 8 clefs ouvertes, dont deux qui attendent le propriétaire (compte Mitarbeiter de test, reset).

La session a posé 450 traductions et 56 règles CSS, aligné les bancs qui épinglaient l'état d'avant (n297, K-1755, K-1730, n337, R18 A8, familie17, n302, n303, R26 : le Verlauf ne pèse pas dans la photo de sauvegarde), relevé l'encre ambre à la source (K-1902). Suite : 1 126 fichiers / 14 675 tests verts. Une migration ÉCRITE attend le geste de le propriétaire : 20260904120000_r7_kosten_zuordnung_zuruecksetzen.

LEÇONS : une ronde de construction laisse toujours une dette de session (i18n, CSS, libellés AKTION, bancs de dette) — la lister d'avance ; un `var(--x)` jamais déclaré passe le lint et n'habille rien : la palette est `${C.x}` ; un scanner de bancs attrape un `frage({` dans un commentaire ; un journal qui grandit à chaque geste ne doit pas peser dans une photo comparée « plus lourde gagne ».

Ensuite : ronde 8 (couloirs A/B/C, Porte, mesure des dernières clefs à l'écran), référentiel de l'Œil, Porte --deploy, puis les 100 scénarios terrain dans l'app, puis le reset (le propriétaire).
