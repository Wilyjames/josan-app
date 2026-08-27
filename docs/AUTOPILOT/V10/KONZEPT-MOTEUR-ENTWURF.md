# KONZEPT DU MOTEUR D'EXECUTION V10. ENTWURF DU 27.08.2026.

ETAT : BROUILLON, a elaborer AVEC Wilfrid. Rien de ce document n'est
lance. Le STOP de la v6 reste pose. Ordre fondateur, verbatim :
« le syteme d execution des test doit etre update et doit etre construit
par rapport a l architecture de la v10..donc construit dabord totalement
la v10 ..son moteur d execution on va elaborer le concept ensemble »,
puis « noublie pas que tout les tests doivent se jouer sur l ecran dans
le browser ».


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


## 2. DEUX TEMPS, DEUX MOTEURS

### 2.1 Le Nachtlauf, la nuit des programmes locaux, a zero token

Chaque nuit, sans un token, dans cet ordre :

1. La Porte rejoue le patrimoine entier (lint, suite, build, Oeil,
   SCHIRM local et production).
2. L'Oeil joue sa matrice complete et son volet mobile.
3. Les balayages des familles courent sur le code du jour.
4. Le Vigile projette l'avenir et ecrit la Morgenlage.
5. Le Confronteur calcule les ages de preuve et dresse la tournee.
6. Le Juge releve les predictions echues et ouvre les dossiers de
   rejugement.
7. Le Greffier compile le digest, met la couverture du Wortlaut a jour,
   et INSTRUIT les dossiers du jour : pour chaque entree de la file du
   matin, un dossier pret, avec les clauses verbatim, les faits ouverts
   des registres, l'etat des organes.

Au matin, la file du jour existe, priorisee, instruite. Personne n'a
cherche, personne n'a paye.

### 2.2 Le Tagesdienst, le superviseur seriel

Le jour, une boucle serielle, un seul travail a la fois, jamais deux,
jamais de sous agent :

1. Relever, dans l'ordre du concept v10 (chapitre 11) : les constats de
   la Sentinelle, puis les derives du Confronteur, puis les dossiers du
   Juge, puis la file ordinaire, puis le Revier courant de la Campagne
   Zero (R1 vers R26, l'ordre du danger).
2. Passer l'entree au ROUTEUR. Le mecanique part aux programmes locaux
   et ne coute rien. Seul le JUGEMENT lance un worker.
3. Lancer alors UN worker Claude, en processus separe, avec le dossier
   instruit pour tout bagage.


## 3. LE TICK D'UN WORKER : SEPT GESTES, L'ECRAN AU CENTRE

1. RECEVOIR : le dossier instruit du Greffier. Le worker ne fouille
   plus les registres ; le contrat de worker tient sur une page, parce
   que le dossier porte le detail. La conversation n'est pas l'etat, le
   depot est l'etat.
2. JOUER A L'ECRAN : ouvrir le navigateur de production avec la session
   du profil v10, jouer la couche scenario du Revier : lire les
   chiffres reellement rendus, semer P-* quand une unite l'exige,
   rendre le sol apres. La batterie (bancs, matrices) a deja tourne la
   nuit : le worker ne la rejoue pas, il la lit.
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
mecanique est nocturne et locale ; le token n'achete que du jugement,
sur dossier prepare, un seul a la fois. Le routeur fait monter le doute
au modele lourd et jamais l'inverse : sous payer un jugement coute un
defaut, sur payer une mecanique coute des tokens, et le premier prix
est le seul interdit.


## 7. CE QUI APPARTIENT A WILFRID DANS CE CONCEPT

1. La session du navigateur : celle du marathon, ou un profil v10 neuf.
2. La cadence et la fenetre du Nachtlauf.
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
