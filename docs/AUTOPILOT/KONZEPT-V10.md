# KONZEPT V10 : LE BETRIEB PROUVABLE

Rédigé le 27.08.2026 à la demande de le propriétaire, pendant que la campagne v6
joue ses derniers tests. Décision de cadrage, dictée par lui le même jour :
on passe directement de la v6 à la v10, sans versions intermédiaires. Tout
ce qui aurait pu s'appeler v7, v8 ou v9 est absorbé ici comme organe de la
v10, pas comme étape séparée. Ce document est donc le concept complet du
prochain système, et il se suffit à lui même.


## 0. D'OÙ L'ON PART, ET POURQUOI ON SAUTE

La v6 est une campagne : un superviseur ressuscité toutes les cinq minutes
par une tâche planifiée, un worker unique et sériel, un tick atomique à la
fois, la vérité dans le dépôt et jamais dans la conversation. Elle a joué
plus de soixante et onze des cent tests à l'écran de production, nommé plus
de deux cents défauts, corrigé et rejoué chacun, tranché dix sept questions
de fond, et forgé une doctrine entière : le Wortlaut fait foi, un banc
n'est pas un navigateur, un refus exige son motif, le sol se rend, nommer
n'est pas condamner.

Sa limite n'est pas sa rigueur, c'est son économie : chaque preuve est un
récit joué une fois, chaque worker renaît amnésique et paie sa propre
orientation, chaque re-mesure coûte un tick entier, et tout s'arrête quand
la fenêtre d'usage du plan est vide. La v10 garde la rigueur et change
l'économie : les preuves deviennent un patrimoine rejouable, la mécanique
devient un programme local à zéro token, et la vérification cesse d'être
un événement pour devenir un organe permanent de l'application.

La v10 inclut donc, comme sous ensembles : le patrimoine de preuves et le
routeur de modèles (l'ancienne idée v7), la Porte, le Greffier et la
Sentinelle (l'ancienne idée v8), la loi vivante et les questions chiffrées
(l'ancienne idée v9), puis ses apports propres : l'Œil (le front end
prouvé), le Confronteur (le monde réel), le Vigile (l'avenir), le Juge des
règles et l'Exécuteur borné.


## 1. LA THÈSE

Une application peut être fidèle à sa base et fausse à l'écran. Fidèle à
sa loi et fausse au monde : si l'inventaire affiche dix cônes et que le
Lager n'en contient que sept, l'écran est fidèle, la base est fidèle, et
le livre entier ment. Vraie aujourd'hui et ruineuse demain : douze permis
qui expirent la même semaine ne sont un défaut pour personne tant que la
semaine n'est pas arrivée. Et juste dans ses calculs mais infirme dans sa
chair : un montant exact qu'un chauffeur ne peut pas lire sur son
téléphone de chantier, un bouton exact que son pouce ne peut pas toucher,
un écran exact qui parle allemand à un homme qui lit le roumain, sont des
défauts au même titre que les centimes faux.

La v10 se donne donc cinq directions de preuve, toutes également
obligatoires : l'écran dit la base ; la base obéit à la loi ; la surface
(design, mobile, langues, thèmes) sert réellement les hommes qui s'en
servent ; le livre dit le monde ; le futur est joué avant d'être vécu. Et
une boucle de retour : chaque règle rend des comptes à sa propre
prédiction.

En une phrase : la v6 a trouvé les défauts ; la v10 fait que l'app ne peut
plus mentir, ni sur sa base, ni sur sa surface, ni sur le monde, ni sur
demain, et que la loi elle même rend des comptes.


## 2. LES INVARIANTS, NON NÉGOCIABLES

Tout ce qui suit respecte, sans exception, les règles que la campagne a
établies et que le propriétaire a confirmées :

1. Un seul processus, strictement sériel. Aucun sous agent, aucun
   parallélisme, jamais (confirmé le 27.08 : rien en parallèle, la
   Nutzung est la ressource rare). Tout ce qu'un programme local sait
   faire à zéro token doit être fait par un programme local.
2. Le Wortlaut est en lecture seule pour le système. Seule une session en
   conversation directe avec le propriétaire y transcrit ses mots. Une question
   de fond gèle son sujet jusqu'à sa réponse.
3. Un banc n'est pas un navigateur. Le verdict final se lit à l'écran de
   production, en chiffres. Une projection, un banc ou un miroir ne sont
   jamais cités comme verdict.
4. Le sol est rendu : toute donnée semée pour une preuve est retirée, et
   la restitution est revérifiée à l'écran.
5. Un refus exige son motif ; un filtre silencieux est un filtre
   dangereux.
6. Nommer n'est pas condamner. Aucun automate n'accuse un homme ; écrire
   à un salarié reste une décision humaine.
7. Les décisions de fond (argent, droits, obligations, plan comptable,
   règles d'exploitation) appartiennent à le propriétaire seul.
8. Pas d'environnement d'essai vivant. S'il en faut un, il est jetable,
   régénéré mécaniquement depuis la production, et un banc miroir prouve
   l'égalité (code au hash près, schéma, données, réglages) avant de
   servir ; sinon il refuse de servir (constat du 27.08 : l'ancien
   staging n'était pas l'exacte Abbildung, et un miroir déformé fabrique
   des preuves fausses).


## 3. L'ARCHITECTURE : NEUF ORGANES, UN MAGISTRAT

Le Patrimoine : toutes les preuves sous forme rejouable et commitée.

L'Œil : l'organe du front end ; il prouve la surface comme les bancs
prouvent le calcul.

La Porte : le déploiement rejoue le patrimoine ; un build qui casse une
preuve ne part pas.

Le Greffier : le programme local qui tient les registres, calcule les
curseurs, instruit les dossiers, propage les conséquences d'une décision.

La Sentinelle : les invariants vérifiés dans l'app, en vivant, qui
déposent leurs constats dans un journal.

La Loi vivante : la couverture du Wortlaut générée, le lignage des
chiffres à l'écran, les questions chiffrées avant décision.

Le Confronteur : le Weltabgleich, la réconciliation du livre et du monde.

Le Vigile : la Voraussicht, le futur joué chaque nuit.

Le Juge des règles et l'Exécuteur borné : le procès des décisions, et les
actes entièrement déterminés par la loi.

Le modèle (l'intelligence payante) n'est pas un organe : c'est le
magistrat que le Greffier saisit, dossier par dossier, un seul à la fois.
Toute l'architecture vise à ce qu'il n'ouvre les yeux que sur des dossiers
déjà instruits.


## 4. LE PATRIMOINE DES PREUVES

### 4.1 Le banc à trois étages

La campagne a imposé deux étages : UNIT (la fonction seule) et KETTE (la
chaîne de vrais voisins, dans les deux sens). La v10 en ajoute un
troisième : SCHIRM. Chaque preuve d'écran de la campagne est réécrite en
script rejouable (Playwright, commité dans le dépôt à côté du banc), qui
refait le geste exact, lit les mêmes chiffres aux mêmes endroits, et rend
vert ou rouge. Une re-mesure qui coûtait un tick d'API entier coûte
désormais des minutes de machine locale et presque zéro token. Quand une
décision de le propriétaire change une règle, le Greffier calcule quelles preuves
deviennent périmées et la suite SCHIRM les rejoue toutes : les preuves
STALE se repaient seules.

### 4.2 Les bancs génératifs

Les bancs actuels testent des exemples ; l'argent exige la combinatoire.
Un banc génératif fabrique des milliers de mois de paie aléatoires
(règles, Schichten, absences, bords de mois, cumuls de majorations) et
vérifie les invariants sur chacun : l'accord au centime des six surfaces,
jamais de négatif, un jour d'Urlaub jamais compté deux fois, l'Überzeit
transférée sans perte, les numéros de Lohnart immobiles. Cela tourne en
secondes, en local, et couvre ce qu'aucun test d'écran n'atteindra.

### 4.3 Les balayages des familles

Les trois familles de défauts de la campagne se cherchent mécaniquement :
pour chaque valeur exportée, qui la lit (la famille de la valeur que
personne ne lit) ; pour chaque promesse de texte d'écran, quel code la
tient (la famille du radar qui promettait sept jours) ; pour chaque
drapeau, ses consommateurs ; pour chaque règle, son déclencheur. Les
candidats tombent tout seuls dans la file ; le magistrat ne fait plus que
juger, l'écran ne fait plus que confirmer.

### 4.4 Le routeur

Tout travail a un prix adapté : le mécanique (rejeu de scripts, tenue de
registres, préparation de semis, captures) va aux programmes locaux ou, si
un modèle est indispensable, au modèle léger ; le jugement (diagnostic,
frontière de règle, rédaction de verdict) va au modèle lourd. Le
superviseur classe déjà les issues de ses workers ; il apprend à classer
les entrées. C'est la seule accélération honnête sous une limite d'usage :
non pas plus de workers, mais plus de travail par token.


## 5. L'ŒIL : LE FRONT END PROUVÉ

Exigence dictée par le propriétaire le 27.08 : le front end doit être testé, le
design, le mobile responsive. L'Œil est l'organe qui le fait, et la
campagne lui a déjà fourni ses précédents : la modale piégée par une
animation (n301), les diacritiques turques et roumaines perdues, le
cockpit qui parlait allemand dans un écran français (n335, n336), la porte
qui récitait une UUID au lieu d'un nom (n328), l'alerte grise qui aurait
dû être rouge (Q12). Aucun de ces défauts n'était un calcul faux ; tous
étaient l'app qui trahissait ses utilisateurs à la surface.

### 5.1 La matrice de rendu

Chaque écran de l'application est photographié par script dans une matrice
complète : trois largeurs (mobile 375, tablette 768, poste de travail),
les deux thèmes (clair et sombre), et les langues servies aux hommes
(allemand, français, roumain, turc, et toute langue ajoutée). La matrice
est le référentiel ; chaque build la régénère en local et la compare pixel
par pixel au référentiel approuvé. Un écart d'apparence est un défaut au
même titre qu'un centime faux : il est nommé, jugé (voulu ou subi), et
soit le référentiel est mis à jour sciemment, soit le code est corrigé.
Zéro token : c'est de la comparaison d'images sur le poste local.

### 5.2 Les lois du responsive

Des règles mesurables, vérifiées par script sur chaque écran de la
matrice : jamais de défilement horizontal du corps de page ; tout tableau
large défile dans son propre cadre ; toute cible tactile fait au moins la
taille d'un pouce (quarante quatre pixels) ; aucun texte tronqué sans
titre complet accessible ; les chiffres d'argent jamais coupés ni
arrondis par la mise en page. Le téléphone de chantier est l'écran
premier : soixante cinq hommes se servent de cette app dans un fourgon,
avec des gants, au soleil. Un montant illisible sur ce téléphone est un
montant faux pour celui qui le lit.

### 5.3 Les lois du design

L'application possède un style ; l'Œil en extrait les constantes
(couleurs, espacements, typographies, rayons, états des boutons) et
vérifie que chaque écran les emploie : aucune couleur hors palette, aucun
état de bouton inventé localement, le contraste suffisant dans les deux
thèmes pour lire au soleil. Le but n'est pas la beauté, c'est la
constance : un utilisateur qui a appris un écran a appris l'app entière.

### 5.4 Les lois des langues

Chaque chaîne visible passe par le dictionnaire ; le gardien de
couverture, réparé par la campagne, tourne à chaque build. S'y ajoutent
les preuves que la campagne a payées cher : les signes diacritiques
rendus dans chaque langue, les textes français plus longs qui ne cassent
aucun cadre, aucun mélange de langues dans un même écran, et les formats
de dates et de montants au goût de chaque langue.

### 5.5 Le paquet mobile

L'application vit aussi en paquet Android (TWA, validé sur téléphone).
L'Œil vérifie ce que le navigateur du poste ne voit pas : le démarrage
hors ligne et le comportement du Service Worker, le retour de connexion
sans perte de saisie, le clavier virtuel qui ne couvre pas le champ
actif, l'appareil photo du scan QR, la taille du paquet. Un jeu de
scripts joue les gestes vitaux (pointer, scanner, confirmer, écrire au
chat) dans un profil mobile émulé à chaque build, et sur l'appareil réel
à chaque jalon.


## 6. LA PORTE, LE GREFFIER, LA SENTINELLE

### 6.1 La Porte

Plus rien n'entre en production sans preuve. La commande de déploiement
cesse d'être un envoi pour devenir un procès : elle rejoue le lint, la
suite complète des bancs, les bancs génératifs, la matrice de l'Œil, les
scripts SCHIRM au moins sur les écrans touchés, et le banc miroir si un
environnement d'essai existe. Un seul rouge et le build ne part pas ; le
build rouge parti en production le 12.08 devient physiquement impossible.
Et tout défaut corrigé une fois laisse sa preuve en garnison à la Porte :
il ne peut plus revenir en silence, jamais.

### 6.2 Le Greffier

Un programme local, permanent, à zéro token, qui fait tout ce que les
workers de la v6 payaient en tokens : tenir l'index et les curseurs,
compiler le digest d'orientation (l'état du système en une page calculée,
plus dix minutes de relecture de registres), collecter les preuves
(captures, journaux réseau, extraits), propager les conséquences d'une
décision de le propriétaire à travers le graphe d'impact et dresser la liste
exacte de ce qui doit être rejoué, tenir les files et préparer chaque
dossier. Le magistrat ne cherche plus : il reçoit.

### 6.3 La Sentinelle

Les invariants de la campagne, installés dans l'application, vérifiés en
vivant : si les six surfaces de la paie divergent d'un centime, si une
écriture part qu'aucun geste ne prévoyait (la famille des n302 et n307),
si un réglage prive d'un coup les soixante neuf hommes de planification,
l'app le constate elle même, avec les chiffres, et le dépose dans un
journal de constats. Le worker sériel relève le journal ; il ne fouille
plus au hasard. La Sentinelle ne corrige rien et n'écrit rien d'autre que
ses constats : elle est un témoin, pas un acteur.


## 7. LA LOI VIVANTE

### 7.1 Le Wortlaut compile

Chaque entrée du Wortlaut est liée mécaniquement à ses preuves : la règle
des numéros de Lohnart à son banc d'immobilité, la lecture seule de la
vue empruntée à son banc de zéro écriture. La couverture cesse d'être un
registre tenu à la main : elle est calculée. Une règle sans preuve est
visible immédiatement ; un code qu'aucune règle ne couvre aussi. Le jour
où l'écart entre la loi et le code devient une erreur de construction,
la classe entière des défauts d'infidélité disparaît.

### 7.2 Chaque chiffre porte son pourquoi

Le lignage que la campagne tenait dans ses registres entre dans l'écran :
sur tout montant, un geste déplie sa généalogie, les Schichten sources,
la règle appliquée, l'entrée du Wortlaut qui la fonde, la date de la
décision. Le Steuerberater audite un centime en trois gestes ; un salarié
qui conteste reçoit une dérivation, pas une affirmation.

### 7.3 Les questions arrivent chiffrées

Le protocole des questions demeure (clauses verbatim, mesure, branches
opposées, aucune préférence), et gagne un membre : le prix. La machine de
simulation qui existe déjà dans l'Einsatzsteuerung joue chaque branche
sur les données réelles des derniers mois et chiffre ses conséquences.
le propriétaire a déjà tranché une fois avec un différentiel mesuré après coup
(quatre cent cinq euros ramenés à cent soixante cinq sur un décembre) ;
désormais le chiffre précède la décision au lieu de la suivre.


## 8. LE CONFRONTEUR : LE WELTABGLEICH

### 8.1 L'âge de preuve

Chaque fait matériel du registre reçoit une méta donnée : la date de sa
dernière confrontation au monde, son Beweisalter. Un cône scanné ce matin
a un âge de zéro jour ; un cône jamais revu depuis sa sortie a l'âge de
sa sortie. L'âge ne juge pas, il avoue : une ligne d'inventaire devient
une affirmation datée. Le principe s'étend à l'adresse confirmée, au
rapprochement entre l'export DATEV et le relevé bancaire, à l'heure
planifiée rencontrée par une présence réelle.

### 8.2 Les canaux et la tournée

Aucun capteur nouveau : le scan QR, la photo, l'Anwesenheit, la
signature, le protocole véhicule, le rapprochement d'argent existent et
sont éprouvés. Le Confronteur leur donne un calendrier : la Beweisrunde,
dont les fréquences se règlent par la valeur et par le risque, et
appartiennent à la direction. La tournée produit des demandes de preuve
actionnables, adressées au bon rôle, sans doublon ni bruit : tel article
n'a plus été vu depuis trente jours, un scan le prouve ; tel
rapprochement attend son relevé.

### 8.3 La quatrième famille

Quand une confrontation échoue (sept cônes où le livre en promet dix, un
paiement que la banque ignore), naît un défaut de la quatrième famille :
le livre ment sur le monde. La dérive est nommée, chiffrée, datée,
inscrite à son registre. Le système ne tranche jamais qui du livre ou du
monde a raison : la correction du livre est un acte humain habilité,
tracé ; et si la dérive révèle un trou de règle, elle devient une
question. Les écrans avouent leur fraîcheur : l'inventaire dit combien de
ses lignes ont été confrontées récemment, le tableau de la direction
porte l'indicateur de fraîcheur du livre entier.


## 9. LE VIGILE : LA VORAUSSICHT

### 9.1 Le futur joué chaque nuit

La machine capable de faire vivre des années au moteur réel tourne chaque
nuit vers l'avant : l'état réel du Betrieb (hommes, documents et leurs
dates, plans, compteurs, matériel, véhicules), les quatre vingt dix
prochains jours joués jour par jour, les douze prochains mois joués mois
par mois. En local, à zéro token, sur le vrai moteur et jamais sur une
copie approximative.

### 9.2 Ce qu'il surveille

Les documents et habilitations : qui devient implanifiable, quand, et ce
que la porte du planning en fera (le cas fondateur est mesuré : un régime
strict et deux documents au coffre ont bloqué les soixante neuf d'un
coup, découvert des semaines trop tard ; le Vigile l'aurait dit le jour
du réglage, avec les dates). La capacité : à quelle date un plan devient
intenable, chantier par chantier. Les compteurs : l'Überzeit transférée
et ce qu'elle imposera, les congés et le Verfall du 30.03, les échelons
TÜV. L'argent : la projection des coûts contre les recettes enregistrées.
Le matériel : ce qui manquera au rythme constaté.

### 9.3 La Morgenlage et le plan testé

Le produit est un rapport court du matin : ce qui casse sous sept jours
(date exacte, geste qui l'évite), ce qui casse sous quatre vingt dix
jours, et ce qui a changé depuis hier ; rien d'autre. Une alerte déjà
donnée ne se répète pas ; une alerte réglée disparaît en le disant ; une
classe d'alertes ignorée trois fois devient une question de réglage au
lieu d'un bruit répété. Et avant d'être vécu, un plan peut être joué :
l'Einsatzleiter demande la projection de sa semaine et lit les refus que
la porte prononcera, les heures que les compteurs accuseront, les coûts
que la paie calculera. Prévenir n'est pas décider : le Vigile ne
replanifie rien, ne débloque rien, ne règle rien.


## 10. LE JUGE DES RÈGLES ET L'EXÉCUTEUR BORNÉ

### 10.1 Le procès des décisions

Chaque décision transcrite au Wortlaut peut porter en annexe sa
prédiction chiffrée, son échéance, son instrument de mesure. À
l'échéance, le Greffier instruit le dossier de rejugement : prédiction,
faits, écart ; le verdict s'écrit au registre des jugements sous l'entrée
concernée : promesse tenue, dépassée, ou ratée, avec les chiffres. La loi
cesse d'être un texte qui vieillit : chaque article porte son casier de
résultats. Le système ne modifie jamais une règle, même ratée : un
rejugement défavorable produit un dossier et une question, jamais un
amendement.

### 10.2 L'Exécuteur borné

Les actes que la loi détermine entièrement s'accomplissent seuls :
relancer un document selon l'échelle décidée, réclamer le scan d'une
tournée, préparer l'export DATEV aux numéros figés, proposer les
affectations que la porte accepte. Trois conditions absolues : l'acte
figure sur une liste blanche décidée par le propriétaire, entrée par entrée ;
il est signé du système, tracé au Verlauf avec la règle qui le fonde, et
réversible ; tout cas ambigu remonte à un humain. Les interdits sont
définitifs : jamais d'argent, jamais de droits, jamais de message
disciplinaire ni de notation, jamais le Wortlaut, jamais les réglages
d'exploitation.


## 11. LA MÉCANIQUE SÉRIELLE ET LE COÛT

La nuit appartient aux programmes locaux : projection du Vigile, tournées
du Confronteur, matrice de l'Œil, bancs génératifs, balayages, diffs ;
zéro token. Le jour, le worker unique relève dans l'ordre : les constats
de la Sentinelle, les dérives du Confronteur, les dossiers du Juge, puis
la file ordinaire. Le magistrat n'est saisi que dossier par dossier, un
seul à la fois ; quand la fenêtre d'usage est vide, les organes locaux
continuent de mesurer et les dossiers attendent en file, comme la v6 a
attendu cinq heures quarante sept le 26.08 sans rien perdre.

Le Greffier gagne quatre registres : le registre des dérives, le journal
de Voraussicht, le livre des jugements, et le référentiel de l'Œil. Tous
suivent la discipline des registres de campagne : append only quand il le
faut, index qui fait foi, bancs d'unicité, la leçon des collisions de
numéros apprise deux fois.

Le coût, dit honnêtement : la v10 ne rend pas un jugement moins cher ;
elle réduit le nombre de choses qui en demandent un, et fait que plus
aucun token ne paie de la mécanique. L'estimation de la campagne vaut
ordre de grandeur : quatre cinquièmes du temps des workers v6 partaient
en mécanique désormais locale.


## 12. LES FAMILLES DE DÉFAUTS, PORTÉES À SIX

La campagne en a nommé trois : la porte de trop ; la valeur que personne
ne lit ; le déclencheur manquant. La v10 en ajoute trois : le livre ment
sur le monde (une confrontation échoue) ; le futur casse une promesse
(une projection nomme un mur que personne n'a décidé) ; la règle rate sa
prédiction (un rejugement défavorable). Les défauts de surface que l'Œil
attrape se classent dans les trois premières familles, appliquées à la
chair de l'app : une animation qui piège une modale est une porte de
trop ; une priorité déclarée qu'aucune couleur ne rend est une valeur que
personne ne lit ; un texte qui ne change pas de langue est un
déclencheur manquant.


## 13. CE QUE LA V10 NE FERA JAMAIS

Elle ne décidera jamais une règle de fond. Elle n'écrira jamais dans le
Wortlaut. Elle n'agira jamais hors de la liste blanche. Elle ne touchera
jamais l'argent ni les droits. Elle n'accusera jamais un homme. Elle ne
lancera jamais deux choses en parallèle ni un sous agent. Elle ne
prendra jamais un banc, une projection, une matrice ou un miroir pour un
verdict : le verdict reste l'écran de production. Une version qui
déciderait à la place de le propriétaire ne serait pas un progrès mais une
faute : la pyramide s'arrête exactement où commence le législateur.


## 14. LA CONSTRUCTION, EN QUATRE PHASES INTERNES

On passe de la v6 à la v10 directement ; les phases ci dessous sont les
phases internes du même chantier, pas des versions. Chaque phase se
termine par une campagne courte de la forme v6 (le mode d'emploi existe
et a fait ses preuves) qui éprouve l'étage neuf en production, à l'écran,
avec le sol rendu.

Phase A, le Patrimoine et l'Œil : réécrire les preuves de campagne en
scripts SCHIRM, construire la matrice de rendu (largeurs, thèmes,
langues), les bancs génératifs de la paie, les balayages, le routeur.
Livrable : plus aucune preuve jetable, le front end sous garde, la
Nutzung économisée.

Phase B, la Porte, le Greffier, la Sentinelle : le déploiement qui rejoue
tout, le digest calculé, les files instruites, les invariants en vivant
et leur journal. Livrable : plus aucun défaut corrigé ne peut revenir en
silence, plus aucun build rouge ne peut partir, plus un token pour la
mécanique.

Phase C, la Loi vivante : la couverture générée du Wortlaut, le lignage à
l'écran, les questions chiffrées. Livrable : la loi prouvée, le
législateur informé avant de décider.

Phase D, le monde et l'avenir : le Confronteur, puis le Vigile, puis le
Juge, puis l'Exécuteur, dans cet ordre, chacun avec son banc à deux
étages et sa preuve d'écran avant d'être déclaré vivant. Livrable : le
Betrieb prouvable.


## 15. CE QUI REVIENT À LE PROPRIÉTAIRE

Cinq décisions de doctrine, aucune ligne de code : la liste blanche de
l'Exécuteur, actes nommés un par un ; les fréquences de la Beweisrunde ;
l'horizon et les destinataires de la Morgenlage ; l'admission ou non d'un
environnement d'essai jetable sous banc miroir ; et l'approbation du
référentiel de l'Œil (la première matrice approuvée devient la référence
du design). S'y ajoute le pouvoir qui ne se délègue pas : trancher les
questions que chaque organe fera remonter, désormais avec leur prix.


## 16. LES RISQUES, NOMMÉS D'AVANCE

La fatigue d'alerte : une alerte ignorée trois fois devient une question
de réglage, jamais un bruit répété ; le paragraphe 39 gouverne aussi le
futur.

La fausse dérive : un canal de confrontation défaillant fabriquerait des
dérives fantômes ; chaque canal a son banc et sa contre épreuve, et une
dérive ne s'instruit qu'avec deux mesures indépendantes quand c'est
possible.

Le référentiel qui fige tout : une matrice d'écrans trop rigide
transformerait chaque évolution voulue du design en fausse alerte ; la
mise à jour du référentiel est un geste normal, tracé, d'un humain qui
dit que le changement est voulu.

La charge sur les hommes : une tournée de preuve mal dosée transforme le
magasinier en scanneur à plein temps ; les fréquences appartiennent à la
direction, et le Vigile mesure ce que les tournées coûtent en temps réel
pour que ce réglage se décide les yeux ouverts.

La tentation du miroir : projeter n'est pas mesurer ; aucun verdict ne
cite une projection, et le journal du Vigile le rappelle sur chaque
ligne.

La dérive du système lui même : chaque organe est surveillé par les
mêmes gardes que l'app ; ses registres ont leurs bancs d'unicité, ses
actes leur trace, ses promesses leur rejugement. Le testeur reste
testable ; la collision des numéros de questions, trouvée et réparée
pendant la v6, est la preuve que cette humilité est nécessaire.


## 17. CONCLUSION

La v10 ne rend pas l'application plus intelligente : elle rend le Betrieb
plus vrai. Ses calculs sont prouvés jusqu'au centime et jusqu'à la clause
qui les fonde. Sa surface est prouvée jusqu'au pouce du chauffeur et à la
langue du lecteur. Son livre est réconcilié avec le monde par des preuves
datées. Son avenir est joué chaque nuit et ses murs sont nommés avant
d'être touchés. Ses règles rendent des comptes à leurs promesses. Ses
actes déterminés s'accomplissent seuls, signés et réversibles. Et au
sommet demeure un seul rôle, intact et enfin dégagé de tout le reste :
écrire la loi, juger les exceptions, décider avec des chiffres. C'est le
métier de le propriétaire ; tout le reste est le métier de la machine.

## 18. LA SÉRIE UNIQUE : TOUT À ZÉRO (DÉCISION DU 28.08)

le propriétaire, le 28.08.2026, verbatim : « je veux que la v10 reprend tout a
zero » puis « ou idealement optimes les 3 test en 1 seul », et sa
confirmation dictée dans la foulée : « oui la v10 doit optimiser tout
les 3 test en 1 seul..donc a partir des 100 text , les traverseau et
les axes creer..un test qui englobe tout les question , tout les tests ,
scenariaux , tranversales et Axes en meme temps », et la loi qu'il y
attache : « la v10 ne doit oublier ou ignorer aucun aspect..tout doit
etre pris en compte.. ». Cette
décision gouverne le présent chapitre et remplace la réponse
d'inventaire qui occupait d'abord cette annexe : la v10 n'hérite pas des
verdicts de la v6, elle REJOUE TOUT, et les trois séries de la v6 (les
cent tests, les transversaux, les quinze axes) fusionnent en UNE SEULE.

### 18.1 Pourquoi tout à zéro est le bon choix

Les verdicts de la v6 sont des récits : vrais le jour où ils ont été
joués, sur le build de ce jour là. Deux cents corrections et vingt
décisions plus tard, une part inconnue est périmée sans le savoir. La v6
ne pouvait pas se payer le luxe de tout rejouer ; la v10 le peut, parce
que sa batterie est du code local à zéro token et que le magistrat ne
paie que le jugement. Repartir de zéro n'est donc pas un gaspillage :
c'est la première fois que c'est ABORDABLE.

### 18.2 La forme unique : les REVIERE

La série unique découpe l'application en territoires, les Reviere
(R1..Rn, l'ordre du danger : l'argent d'abord, puis les droits, puis le
reste). Un Revier est un morceau de métier qui se joue d'un seul tenant :
l'Anmeldung, le Wochenplan, la Bestätigung, le Lohn-Monat, l'export
DATEV, les documents Pflicht, le Material-QR, le radar, le Fuhrpark,
l'Unterkunft, le Kraftstoff, les notifications, les rôles, la
statistique, l'Abschluss, le Werksreset, et ainsi de suite jusqu'à
couvrir l'application entière, écrans, portes et clés comprises.

Chaque Revier reçoit exactement UN dossier, en trois couches jouées
ensemble, et c'est là que les trois séries fusionnent :

Première couche, la BATTERIE : les quinze questions des anciens axes,
posées par les organes, automatiquement, au Revier entier. L'Œil joue sa
matrice (largeurs, thèmes, six langues) sur les écrans du Revier ; les
bancs génératifs fabriquent ses bords et sa masse ; le balayage (iii)
cherche ses promesses sans mécanisme ; le balayage (ii) ses valeurs sans
lecteur ; la Sentinelle et l'oracle réseau comptent ses écritures ; la
couverture générée dit quelles clauses du Wortlaut le Revier doit tenir.
La batterie est du code : elle coûte zéro token et se rejoue à volonté.

Deuxième couche, le SCÉNARIO : le métier du Revier joué à l'écran de
production, chiffres lus, différentiels A vers B vers A, sol rendu.
C'est l'héritier direct des cent tests, mais écrit en sondes SCHIRM :
joué une fois par le magistrat, rejouable ensuite pour toujours.

Troisième couche, le TRANSVERSAL DU LIEU : la concurrence sur les clés
du Revier (deux sessions, le pas de deux du n°307), l'intégrité de ses
cascades et suppressions, sa panne (hors ligne, 401, clé vide), sa
répétition (double clic, F5). Les anciens tests 95 à 100 cessent d'être
un chapitre final : chaque Revier subit SES transversaux, chez lui.

### 18.3 Le verdict d'un Revier, et l'état SEC

Un Revier est SEC quand : sa batterie est verte ; son scénario est
prouvé en production ; ses transversaux sont joués ; et deux passages
consécutifs n'ont plus produit de défaut neuf. La différence avec la v6
tient en une phrase : la v6 rendait un axe sec UNE FOIS ; dans la v10,
la batterie du Revier reste armée à la Porte, et sec devient un ÉTAT,
revérifié à chaque déploiement. Un Revier qui retombe malade le dit tout
seul.

### 18.4 Le passage de la v6 à la série unique

La v6 termine proprement ce qui est entamé : la file de ses corrections
et la clôture de son ledger des cent tests, pour que rien ne reste à
moitié écrit. Sa phase 2 (les quinze axes joués comme série séparée) est
ANNULÉE : la série unique la remplace et la dépasse, puisque chaque
Revier porte les quinze questions dans sa batterie. La série unique
s'ouvre quand ses outils minimaux existent (la batterie de la phase A
est déjà vivante ; il lui faut encore la Porte et le Greffier de la
phase B), et elle devient alors LE registre de vérité : la CAMPAGNE
ZÉRO, R1 en premier, la série des défauts n<NNN> continuant sans
repartir de zéro. Les organes du monde et de l'avenir (Confronteur,
Vigile, Juge, Exécuteur) se construisent ensuite, pendant que la série
unique tourne.

### 18.5 Où vivent les quinze questions, pour mémoire

| axe v6 | où il vit désormais |
|---|---|
| A1 DROITS | la batterie de chaque Revier (matrice des profils du lieu) et la couverture générée |
| A2 LE CHIFFRE | le lignage à l'écran, vérifié au scénario de chaque Revier |
| A3 CYCLE DE VIE | la machine à années, jouée sur les objets du Revier |
| A4 DÉCLENCHEUR | le balayage (iii), membre de la batterie, vivant depuis le 27.08 |
| A5 LES BORDS | les bancs génératifs, membres de la batterie |
| A6 RÉPÉTITION | le transversal du lieu, dans chaque dossier |
| A7 LA PANNE | le transversal du lieu, dans chaque dossier |
| A8 LA LANGUE | l'Œil, membre de la batterie, première sonde verte le 27.08 |
| A9 L'ÉCRAN | l'Œil, membre de la batterie, vivant depuis le 27.08 |
| A10 ORPHELINS | le transversal du lieu (cascades), puis le Confronteur |
| A11 L'ARGENT | le banc génératif de la paie, vivant depuis le 27.08, et l'invariant MONEY |
| A12 LE TEMPS | la machine à années et, plus tard, le Vigile |
| A13 LA TRACE | le scénario de chaque Revier exige la trace de chaque acte |
| A14 LE POIDS | les mesures de charge de la batterie |
| A15 LE WORTLAUT | la couverture générée : chaque Revier connaît ses clauses, et la somme des Reviere doit couvrir le Wortlaut entier, clause par clause |

La dernière ligne porte la garantie de complétude : la série unique
n'est pas finie quand le dernier Revier est sec, elle est finie quand la
couverture du Wortlaut, clause par clause, ne montre plus aucun trou.

Le registre des Reviere lui même, avec sa loi de complétude en six
gardes exécutables (les cent tests revendiqués un à un, les quinze
rubriques obligatoires de chaque dossier, les transversaux logés, le
Wortlaut couvert clause par clause, la surface du code énumérée, et le
casier des défauts n<NNN> hérité Revier par Revier), vit dans
docs/AUTOPILOT/V10/REVIERE.md.
