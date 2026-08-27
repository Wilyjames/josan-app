# KONZEPT DU MOTEUR D'EXECUTION V10. FIGE LE 27.08.2026.

ETAT : FIGE. Elabore avec Wilfrid le 27.08 ; ses trois dernieres
decisions, verbatim : « 1 neuf   2oui 3 le neccessaire ». C'est a dire :
1. la session du navigateur des sondes est un PROFIL V10 NEUF, pose par
   la fenetre de connexion (fenetre-anmeldung.mjs), jamais la session
   du marathon ;
2. la cadence proposee est ADOPTEE : les trois couloirs actifs en
   permanence, la Porte toutes les deux heures, l'Oeil a chaque build
   neuf ;
3. le budget de la serie est LE NECESSAIRE : pas de plafond artificiel,
   la limite d'usage LUE est la seule borne, et la serie reste un
   worker a la fois.
La construction du moteur suit ce document. Son INSTALLATION et son
premier demarrage restent un geste de Wilfrid. Le STOP de la v6 reste
pose jusqu'a ce geste. Ordre fondateur, verbatim :
« le syteme d execution des test doit etre update et doit etre construit
par rapport a l architecture de la v10..donc construit dabord totalement
la v10 ..son moteur d execution on va elaborer le concept ensemble »,
puis « noublie pas que tout les tests doivent se jouer sur l ecran dans
le browser », puis « les test doivent se faire 24h/24 ne doivent jamais
s aretter » (decision du 27.08, DECIDEE, plus une question ouverte).


## 1. LA LOI DU VERDICT

Le verdict est l'ecran du navigateur, en production, sur
josan-cockpit.de. Un banc prepare, une matrice garde, un balayage
cherche : aucun des trois ne prouve. Un Revier n'avance que quand son
scenario a ete joue a l'ecran, chiffres lus, differentiel de l'etat A
vers l'etat B puis retour a l'etat A, sol rendu. Cette loi vient de la
campagne elle-meme (la lecon du 10.08 : les pires defauts vivent entre
le calcul et l'ecran) et du chapitre 13 du concept v10 : le systeme ne
prendra jamais un banc, une projection, une matrice ou un miroir pour
un verdict.


## 2. LE CYCLE CONTINU : DEUX RYTHMES ENTRELACES, JAMAIS D'ARRET

Decision de Wilfrid, verbatim : « les test doivent se faire 24h/24 ne
doivent jamais s aretter ». Le moteur tourne donc en continu, ressuscite
par la tache planifiee s'il meurt, et seul le fichier STOP le couche.
Deux rythmes s'entrelacent dans la meme boucle serielle :

### 2.1 La RONDE, permanente, a zero token

Elle tourne sans interruption, meme quand la fenetre d'usage est vide,
meme la nuit, meme un dimanche. Un tour de ronde :

1. La flotte des sondes SCHIRM joue A L'ECRAN de production, sonde
   apres sonde : chaque Revier deja joue par le magistrat est devenu
   rejouable pour toujours (concept 18.2), et la ronde le rejoue.
   L'ecran est donc teste EN CONTINU, dans le navigateur, sans un
   token. Un ecart devient un constat, mis en file pour la serie.
2. L'Oeil joue sa matrice et son volet mobile sur le build courant.
3. La Porte rejoue le patrimoine (suite, build, lint) a cadence
   espacee, pour que la machine ne chauffe pas pour rien.
4. Le Vigile projette et tient la Morgenlage ; le Confronteur met les
   ages de preuve a jour et dresse la tournee ; le Juge releve les
   predictions echues ; les balayages courent sur le code du jour.
5. Le Greffier compile le digest et INSTRUIT les dossiers que la serie
   jouera : file a jour, dossiers prets, en permanence.

La ronde ne decide rien et ne corrige rien : elle mesure, elle
constate, elle instruit. C'est elle qui garantit le « jamais d'arret » :
quand les tokens manquent, LES TESTS CONTINUENT, parce que tester
l'ecran ne coute rien.

### 2.1bis Les couloirs : le parallele du zero token, et ses trois goulets

Question de Wilfrid du 27.08 : « ce qui se fait a zero token peu il se
faire en parallelle egalement 24h sur 24? ». Reponse : OUI, en
couloirs. La regle « jamais de parallele » protege la Nutzung : elle
vaut pour les workers Claude, pas pour les programmes locaux. La ronde
tourne donc en TROIS COULOIRS paralleles, chacun seriel a l'interieur :

Couloir A, les sondes SCHIRM en LECTURE sur la production, leur
navigateur, en continu. Couloir B, l'Oeil et le volet mobile, son
navigateur propre et son serveur local, en continu. Couloir C, le
calcul pur : Vigile, Confronteur, Juge, balayages, couverture du
Wortlaut, la suite de tests, lecteurs du depot et d'instantanes.

LE COULOIR D, LA VOIE UNIQUE DU CHANGEMENT (nomme le 27.08 sur la
question de Wilfrid). Les couloirs A, B et C REGARDENT et ne modifient
rien : ils peuvent tourner ensemble. Tout ce qui ECRIT passe par une
seule ecluse, un par un, dans l'ordre : les ecritures de registres, les
scenarios qui ecrivent a l'ecran, la Porte, et le worker de la serie
pendant tout son tick (il ecrit du code, commite, deploie : il est un
passager du couloir D). Les inspecteurs n'attendent jamais l'ecluse
pour inspecter ; l'ecluse ne laisse jamais passer deux barques a la
fois. Le detail des trois goulets, mesure et pas suppose :
Premierement les ecritures de registres : la bibliotheque numerote en
relisant le fichier, deux ecrivains paralleles feraient la collision
d'ids apprise deux fois ; les couloirs ne touchent JAMAIS les
registres, chacun depose dans sa boite de sortie et le Greffier, seul
ecrivain, ingere en serie. Deuxiemement la Porte, le build, le deploy
et les commits : exclusifs par nature, et la Porte suspend brievement
les couloirs de mesure quand elle deploie, sinon ils mesureraient un
build en train de changer. Troisiemement les scenarios qui ECRIVENT a
l'ecran (semis P-*) : un seul a la fois, deux ecrivains sur la
production c'est le pas de deux du n307 qu'on teste, jamais qu'on
s'inflige.

La limite honnete : une seule machine. Les couloirs ont un plafond de
ressources (trois navigateurs plus la suite plus un build se bornent),
et ce plafond se regle, il ne se devine pas.

### 2.2 La SERIE, les workers de jugement, seriels

Des qu'un dossier instruit attend et que la fenetre d'usage le permet,
le superviseur lance UN worker Claude, en processus separe, jamais
deux, jamais de sous agent. L'ordre de relevee (chapitre 11 du concept
v10) : les constats de la Sentinelle et de la ronde, puis les derives
du Confronteur, puis les dossiers du Juge, puis la file ordinaire, puis
le Revier courant de la Campagne Zero (R1 vers R26, l'ordre du danger).
Le routeur fait le tri avant chaque depense : le mecanique reste a la
ronde, seul le jugement paie.

Quand la limite d'usage tombe, elle est LUE, l'heure de reprise est
LUE, la serie attend exactement jusqu'a la fenetre suivante, et la
ronde, elle, ne s'arrete pas : c'est l'acquis du 26.08, cinq heures
quarante sept d'attente sans rien perdre, porte au continu.

## 3. LE TICK D'UN WORKER : SEPT GESTES, L'ECRAN AU CENTRE

1. RECEVOIR : le dossier instruit du Greffier. Le worker ne fouille
   plus les registres ; le contrat de worker tient sur une page, parce
   que le dossier porte le detail. La conversation n'est pas l'etat, le
   depot est l'etat.
2. JOUER A L'ECRAN : ouvrir le navigateur de production avec la session
   du profil v10, jouer la couche scenario du Revier : lire les
   chiffres reellement rendus, semer P-* quand une unite l'exige,
   rendre le sol apres. La batterie (bancs, matrices) a deja tourne a
   la ronde : le worker ne la rejoue pas, il la lit.
3. CONSTATER : chaque defaut neuf recoit son numero n<NNN>, la serie
   continue sans repartir de zero. Un constat sans preuve d'ecran n'est
   pas un constat.
4. CORRIGER si c'est du jugement : banc rouge avant, correctif, banc
   vert, gels d'ancienne loi reecrits avec leur histoire.
5. LA PORTE : le deploiement rejoue le patrimoine entier. Un build qui
   casse une preuve ne part pas.
6. ECRIRE : les registres, l'etat du Revier. SEC est un ETAT, pas un
   trophee : la batterie du Revier reste armee a la Porte et le
   reverifie a chaque deploiement ; un Revier qui retombe malade le dit
   tout seul.
7. SORTIR : commit, une ligne d'etat lisible par le superviseur, fin du
   processus. Le worker suivant reprendra la ou le depot le dit.


## 4. LE NAVIGATEUR DU MOTEUR

Un seul serveur navigateur persistant, herite de l'acquis v6 : il
survit a la mort du superviseur, le suivant l'adopte par fichier PID et
sonde de port. Il porte la session de Wilfrid, entree UNE fois par lui,
jamais par le systeme. Les sondes SCHIRM y lisent ; les scenarios y
ecrivent sur semis P-* seulement ; le regime et les documents reels des
soixante neuf ne sont jamais touches. L'Oeil garde son navigateur
propre et son serveur local : la matrice ne partage rien avec la
campagne, c'est deja la regle.

Question ouverte, a trancher ensemble : reutiliser la session du
serveur navigateur du marathon v6, ou poser un profil v10 neuf par la
fenetre de connexion existante (fenetre-anmeldung.mjs). Les deux
marchent ; le profil neuf est plus propre, la session v6 est deja la.


## 5. L'HERITAGE NOMME DES ONZE PANNES DE LA V6

Heritees comme LECONS MESUREES, jamais comme code copie. Le corps du
superviseur est reecrit autour du Greffier et du routeur.

1. La resurrection : une tache planifiee toutes les cinq minutes,
   IgnoreNew, qui releve un superviseur mort. Rien ne depend d'une
   session ouverte.
2. Le STOP : un fichier que tout respecte, du superviseur au worker.
3. Le worker en processus separe, avec timeout dur ; au dela, il est
   abattu et le suivant ADOPTE le tick interrompu.
4. La regle d'adoption de l'arbre sale : ce qui est attribuable au
   moteur est fini et committe, ou proprement annule et requeue.
5. La limite d'usage LUE, l'heure de reprise LUE, l'attente exacte
   jusqu'a la fenetre suivante. Les organes locaux, eux, continuent.
6. Le jeton perdu : detection nommee, drapeau sur le Bureau, reprise
   seule des que Wilfrid s'est reconnecte.
7. Le CLI re-resolu a chaque tick (chemin MSIX d'abord).
8. La veille de la machine tenue eveillee tant que le moteur vit.
9. Le serveur navigateur qui survit au superviseur (chapitre 4).
10. L'echec rapide en boucle : classification des sorties, attente
    croissante, jamais une retentative aveugle.
11. Le journal du superviseur : chaque decision du moteur est ecrite,
    datee, relisible.


## 6. L'ECONOMIE

La v6 payait ses workers pour quatre cinquiemes de mecanique. Ici la
mecanique vit a la ronde, permanente et locale ; le token n'achete que
du jugement,
sur dossier prepare, un seul a la fois. Le routeur fait monter le doute
au modele lourd et jamais l'inverse : sous payer un jugement coute un
defaut, sur payer une mecanique coute des tokens, et le premier prix
est le seul interdit.


## 7. CE QUI APPARTIENT A WILFRID DANS CE CONCEPT

1. La session du navigateur : celle du marathon, ou un profil v10 neuf.
2. TRANCHE le 27.08 : le moteur tourne 24 h sur 24 et ne s'arrete
   jamais (verbatim en tete). Reste a regler la CADENCE INTERNE de la
   ronde : l'espacement des tours de Porte et d'Oeil (proposition : la
   flotte SCHIRM en continu, la Porte toutes les deux heures, l'Oeil a
   chaque build neuf).
3. Le budget de workers par jour, et la fenetre d'usage.
4. L'ordre exact des priorites du matin, si celui du chapitre 11 doit
   changer.
5. Le nom de la tache planifiee, et le jour du premier lancement.
6. Les decisions de doctrine deja posees restent posees : liste blanche
   de l'Executeur, frequences de la Beweisrunde, horizon de la
   Morgenlage, environnement d'essai, referentiel de l'Oeil.


## 8. CE QUE CE MOTEUR NE FERA JAMAIS

Ce que la v10 ne fera jamais (chapitre 13), le moteur ne le fera pas
non plus : jamais deux choses en parallele, jamais un sous agent,
jamais une regle de fond decidee, jamais le Wortlaut ecrit, jamais un
banc pris pour un verdict. Et une chose de plus, propre au moteur :
il ne se lancera pas lui meme. Son installation et son premier
demarrage sont un geste de Wilfrid, apres que ce concept aura ete
elabore ensemble et fige.
