# KONZEPT DU MOTEUR D'EXECUTION V10. FIGE LE 27.08.2026, EN SERVICE DEPUIS, RELU LE 03.09.2026.

<!-- 03.09.2026, tick d'adaptation : l'en-tete racontait un moteur pas
     encore installe, avec le STOP de la v6 pose. Fait mesure la nuit du
     02 au 03.09 : scripts/v10/moteur/ existe et porte serie.ps1,
     ronde.mjs, logik.mjs, install-moteur.ps1 ; aucun fichier STOP dans
     %USERPROFILE%\JosanV10 ; ce document est relu PAR un tick du moteur.
     L'etat fige n'est pas efface, il est date et depasse. -->
ETAT : le TEXTE reste fige au 27.08 (il ne se reecrit pas au fil de
l'eau) ; les FAITS, eux, ont avance — le moteur a ete installe, il
tourne, et les paragraphes que la realite a depasses portent desormais
leur note datee. Elabore avec le propriétaire le 27.08 ; ses trois dernieres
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
premier demarrage restent un geste de le propriétaire. Le STOP de la v6 reste
pose jusqu'a ce geste.
<!-- 03.09.2026, tick d'adaptation, fait mesure : le geste a eu lieu.
     install-moteur.ps1, stop-moteur.ps1 et status-moteur.ps1 sont
     livres ; %USERPROFILE%\JosanV10 porte aktuell/, ausgang/, couloirs/
     et les journaux des rondes depuis le 28.08 ; aucun fichier STOP au
     03.09 a 01h37. Les deux phrases ci-dessus decrivent donc l'AVANT du
     28.08 et se lisent au passe. -->
ETAT AU 03.09.2026 : le geste a ete fait, le STOP est leve, le moteur
tourne et se releve seul ; ce qui reste a le propriétaire est ci-dessous au
chapitre 7, sans les deux points qu'il a tranches depuis. Ordre
fondateur, verbatim :
« le syteme d execution des test doit etre update et doit etre construit
par rapport a l architecture de la v10..donc construit dabord totalement
la v10 ..son moteur d execution on va elaborer le concept ensemble »,
puis « noublie pas que tout les tests doivent se jouer sur l ecran dans
le browser », puis « les test doivent se faire 24h/24 ne doivent jamais
s aretter » (decision du 27.08, DECIDEE ; la question ouverte de
l'epoque — session du marathon ou profil neuf — est CLOSE le meme jour,
voir le chapitre 4).


## 0. ETAT AU 03.09.2026 (nuit) — CE QUI A CHANGE DEPUIS LE GEL

Le corps du concept ci-dessous reste FIGE : rien n'y est efface. Ce
chapitre 0 est pose au-dessus parce que les faits que le moteur doit
connaitre ont bouge, et qu'un en-tete qui raconte un etat disparu se
met a jour.

1. LA NUIT DU 02.09, HORS MOTEUR. Sur ordre de le propriétaire (« lance les
   agents multiples… lance les 32 en 1 fois »), 32 agents de mesure ont
   lu le code de 32 territoires et rapporte 245 defauts, dont 112
   graves, dont 73 GRAVES CONFIRMES par un refutateur (registre
   K-1452..K-1524) ; le dossier des regles K-1525 est clos par K-1542,
   le propriétaire ayant retenu toutes les recommandations. Puis 45 agents de
   reparation en ont repare la quasi-totalite. Bilan :
   docs/AUTOPILOT/V10/AGENTEN-BILAN-2026-09-02.md ; listes de travail :
   docs/AUTOPILOT/V10/INSTRUIT/AGENTEN/FIX-ARBEITSLISTE.json et
   -2.json. Ces agents n'ont touche ni a la production, ni a git, ni au
   moteur : voir le chapitre 8, qui dit pourquoi cela ne contredit pas
   « jamais un sous agent ».
2. UNE PREUVE QUI SE LIT A L'ENVERS. Les bancs de ces agents
   s'appellent `src/**/__tests__/agenten-<territoire>-*.test.js` (97
   fichiers au 03.09) et prouvent un defaut par it.fails(...) : le test
   PASSE tant que le defaut vit, et se RETOURNE en it(...) le jour de
   la reparation. Consequence pour le moteur : un bilan vitest compte
   des « expected fail » qui NE SONT PAS des rouges. Aucun organe — ni
   la Porte, ni le Vigile, ni le lecteur de bilan du superviseur — n'a
   le droit de compter un expected fail comme un echec.
3. LA TAILLE REELLE DU PATRIMOINE. La suite fait ~770 fichiers (769 au
   03.09) et ~10 700 tests, et tourne en 6 a 10 MINUTES. Tout timeout
   du moteur qui touche a la suite se regle sur ce chiffre mesure, pas
   sur un souvenir de suite de deux minutes (chapitre 5, lecon 3).
4. LE SOCLE DE DONNEES A BOUGE. Deux migrations posees le 02.09
   (20260902180000, droit d'ecrire state:verwaltung ; 20260902190000,
   l'Einsatzleitung lit la paie) ; la garde des migrations est a 53.
   Une migration nommee s'applique par
   scripts/v10/balayage/migration-anwenden.mjs — c'est une ECRITURE,
   donc un passager du couloir D (chapitre 2.1bis).
5. CE QUE L'ECRAN DIT MAINTENANT, et qu'une sonde perimee lirait de
   travers : « + Mitarbeiter » ne pre-choisit plus 100 % SI, la carte
   affiche « (offen) » (Q25) ; les balises `<select>` de Kfz-Kosten, Versicherung
   et Ereignisse portent « — ⚠ TÜV abgelaufen » (Q27) ; la barre des
   mois porte TOUJOURS le mois courant (K-1417) ; un profil inconnu
   ouvre « konto » avec KEIN_PROFIL_TEXT et jamais le menu master
   (Q06/Q41) ; l'ecran de connexion passe ses chaines par tt, en six
   langues ; la loi du pouce se mesure sur le LABEL qui active (Q22) ;
   la garde n158 (ecritures sans Verlauf) couvre TOUS les repositories
   avec une liste BEKANNT.


## 1. LA LOI DU VERDICT

Le verdict est l'ecran du navigateur, en production, sur
josan-cockpit.de. Un banc prepare, une matrice garde, un balayage
cherche : aucun des trois ne prouve. Un Revier n'avance que quand son
scenario a ete joue a l'ecran, chiffres lus, differentiel de l'etat A
vers l'etat B puis retour a l'etat A, sol rendu.
<!-- 03.09.2026 : « sol rendu » etait une intention ; les ecritures
     ratees de la campagne ont montre qu'une exception au milieu du
     scenario laissait le semis en place. Regle d'ecriture, pas de
     voeu : le retour a l'etat A vit dans un finally, jamais dans la
     branche heureuse. -->
Le retour a l'etat A s'ecrit TOUJOURS dans un finally : une sonde qui
rend le sol seulement quand tout va bien ne rend pas le sol. Cette loi
vient de la
campagne elle-meme (la lecon du 10.08 : les pires defauts vivent entre
le calcul et l'ecran) et du chapitre 13 du concept v10 : le systeme ne
prendra jamais un banc, une projection, une matrice ou un miroir pour
un verdict.


## 2. LE CYCLE CONTINU : DEUX RYTHMES ENTRELACES, JAMAIS D'ARRET

Decision de le propriétaire, verbatim : « les test doivent se faire 24h/24 ne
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
   <!-- 03.09.2026, K-1417 et banc v10.keine-sonde-friert-ein-datum-ein :
        une ronde qui tourne 24 h sur 24 traverse minuit et change de
        mois ; une sonde qui portait un mois en dur devenait fausse le
        1er du mois suivant sans que personne le voie. -->
   TROIS REGLES DE LA RONDE PERMANENTE, nees de sa duree meme : (a) le
   mois courant se lit a l'horloge, jamais en dur — le banc
   v10.keine-sonde-friert-ein-datum-ein garde cette regle pour toute la
   flotte ; (b) une sonde CHOISIT son mois avant de lire, par l'outil
   partage scripts/v10/schirm/lohn-monat-suchen.mjs
   (monatMitZeileSuchen, monatSuchenNachLabel, monatFehlschlagSatz), qui
   recule dans la barre des mois — cette barre porte TOUJOURS le mois
   courant (K-1417) ; personne ne se refait ce helper chez soi, ni
   celui-la ni ceux de scripts/v10/gemeinsam.mjs ; (c) un fichier de
   scripts/v10/schirm/proben/ ne contient qu'UNE sonde *.schirm.mjs
   (K-0087), et le profil Chrome d'un couloir se donne TOUJOURS en
   chemin ABSOLU sous ~/JosanV10/couloirs — les chemins relatifs ont
   fabrique R08/ et UserswilfrJosanV10profil/ a la racine du depot
   (K-0997), les deux dossiers y sont encore.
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

Question de le propriétaire du 27.08 : « ce qui se fait a zero token peu il se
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
question de le propriétaire). Les couloirs A, B et C REGARDENT et ne modifient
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

### 2.1ter LES HUIT LOIS DE L'INSTRUMENT (ajoutees le 03.09.2026)

Les trois regles citees au 2.1 sont les trois premieres ; ce chapitre
les REPREND et les complete, il ne les remplace pas — si les deux
listes divergent un jour, celle-ci fait foi et celle du 2.1 se corrige.
Pose apres que des sondes ont rendu ROUGE, deux jours de suite, sans
qu'une ligne de l'application ait bouge. La ronde ne vaut que si son
instrument est honnete : une rougeur qui ne dit rien de l'application
coute plus cher qu'un defaut non vu, parce qu'elle use la confiance du
seul homme qui relit. Chaque loi est nee d'une mesure, pas d'une idee.

1. AUCUNE DATE EN DUR POUR DIRE « AUJOURD'HUI ». Deux sondes du Lohn
   portaient « 2026-08 » ecrit a la main ; le 1er septembre a minuit
   elles sont devenues fausses toutes seules. Le mois courant se LIT a
   l'horloge. Un etalon, lui, reste date — c'est le mois du semis, pas
   le mois d'aujourd'hui. Banc de garde :
   src/__tests__/v10.keine-sonde-friert-ein-datum-ein.test.js.
2. UNE SONDE CHOISIT SON MOIS AVANT DE LIRE (K-1414). La barre des mois
   ne porte que les mois qui comptent une Schicht ; l'atterrissage suit
   les donnees. Une sonde qui lit `tr.lm-row` sans toucher au selecteur
   `.mp` mesure le hasard. Elle recule dans les mois par l'outil
   partage scripts/v10/schirm/lohn-monat-suchen.mjs
   (monatMitZeileSuchen, monatSuchenNachLabel) — jamais par une copie
   locale de la meme boucle.
3. PAS DE HELPER DUPLIQUE. Ce qui existe dans scripts/v10/gemeinsam.mjs
   (profilPfad, chromePfad, wartenAuf, menueBereit, klickText,
   schirmLesen…) ou dans lohn-monat-suchen.mjs s'importe. Un helper
   recopie vieillit tout seul et fait mentir la sonde qui l'a copie.
4. UN PROFIL CHROME SE DONNE EN CHEMIN ABSOLU, sous
   ~/JosanV10/couloirs (K-0997, 02.09 au soir). Les chemins relatifs
   ont fabrique des dossiers R08/ et UserswilfrJosanV10profil/ a la
   racine du depot. Tout outil navigateur passe par profilPfad().
5. LE SOL SE REND DANS UN FINALLY. Une sonde qui ECRIT (semis P-*)
   restaure l'etat A meme quand elle echoue au milieu ; un sol non
   rendu apres une erreur laisse la production dans un etat que
   personne n'a decide.
6. JAMAIS DE CATCH SILENCIEUX, JAMAIS DE BOUCLE SANS BORNE. Un catch
   qui avale l'erreur transforme une panne en vert ; une boucle
   d'attente sans borne transforme un ecran mort en tick eternel. Toute
   attente porte son nombre d'essais et son message d'echec.
7. UN FICHIER DE proben/ NE CONTIENT QU'UNE SONDE *.schirm.mjs
   (K-0087). Deux sondes dans un fichier et le rapport ne sait plus
   laquelle a parle.
8. UN SELECTEUR OU UN LIBELLE SE VERIFIE DANS src/ AVANT D'ETRE CRU.
   Une sonde qui cherche un texte que l'application n'ecrit plus rend
   un faux rouge : voir la liste des libelles du chapitre 0, point 5.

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
   <!-- 03.09.2026, fait mesure de la nuit : la suite pese ~770 fichiers
        et ~10 700 tests, 6 a 10 minutes ; et depuis la campagne des
        agents du 02.09 elle compte des « expected fail » qui ne sont
        PAS des rouges. Un lecteur de bilan qui l'ignore declare la
        Porte cassee alors qu'elle est verte. -->
   TROIS CHOSES A SAVOIR AVANT DE LIRE UN BILAN DE LA PORTE. D'abord la
   taille : ~770 fichiers, ~10 700 tests, 6 a 10 MINUTES ; tout timeout
   se regle sur cette mesure, jamais sur une suite imaginaire de deux
   minutes — un timeout tare abat un tick sain. Ensuite la convention
   des agents : un defaut se prouve par it.fails(...), donc le test
   PASSE tant que le defaut existe et se RETOURNE en it(...) le jour de
   la reparation ; le bilan affiche ces cas en « expected fail », qui
   comptent comme VERTS. Un lecteur de bilan qui prend un
   « expected fail » pour un echec ment sur l'etat du patrimoine.
   Enfin la garde d'arbre : la Porte empreinte HEAD avant et apres, et
   refuse de conclure sur un arbre qui a bouge sous elle
   (v10.porte-baum-bewegt-kollision).
6. ECRIRE : les registres, l'etat du Revier. SEC est un ETAT, pas un
   trophee : la batterie du Revier reste armee a la Porte et le
   reverifie a chaque deploiement ; un Revier qui retombe malade le dit
   tout seul.
   <!-- 03.09.2026 : deux regles d'ecriture posees hors du moteur le
        02.09 et que le worker doit connaitre — la garde n158 elargie a
        TOUS les repositories, et les deux migrations du 02.09 qui font
        passer la garde des migrations a 53. -->
   DEUX GARDES SUR CE GESTE. La garde n158 (une ecriture sans Verlauf)
   ne couvre plus un module mais TOUS les repositories, avec une liste
   BEKANNT des exceptions nommees : ajouter une ecriture sans trace,
   c'est rougir. Et la base : 53 migrations au 03.09, dont les deux du
   02.09 (20260902180000, droit d'ecrire state:verwaltung ;
   20260902190000, l'Einsatzleitung lit la paie) ; une migration se
   pose par scripts/v10/balayage/migration-anwenden.mjs, qui applique
   une migration NOMMEE, et le compte de la garde monte avec elle.
7. SORTIR : commit, une ligne d'etat lisible par le superviseur, fin du
   processus. Le worker suivant reprendra la ou le depot le dit.


## 4. LE NAVIGATEUR DU MOTEUR

Un seul serveur navigateur persistant, herite de l'acquis v6 : il
survit a la mort du superviseur, le suivant l'adopte par fichier PID et
sonde de port. Il porte la session de le propriétaire, entree UNE fois par lui,
jamais par le systeme. Les sondes SCHIRM y lisent ; les scenarios y
ecrivent sur semis P-* seulement ; le regime et les documents reels des
soixante neuf ne sont jamais touches. L'Oeil garde son navigateur
propre et son serveur local : la matrice ne partage rien avec la
campagne, c'est deja la regle.

<!-- 03.09.2026 : ce paragraphe s'annoncait « question ouverte » alors
     que l'en-tete du document porte deja la reponse de le propriétaire du 27.08
     (« 1 neuf »). Etat disparu mis a jour, question conservee pour son
     histoire. -->
Question posee le 27.08, TRANCHEE le meme jour : reutiliser la session
du serveur navigateur du marathon v6, ou poser un profil v10 neuf par
la fenetre de connexion existante (fenetre-anmeldung.mjs) ? Les deux
marchaient ; le propriétaire a repondu « 1 neuf », donc PROFIL V10 NEUF, et la
session du marathon n'est plus une option.
<!-- 03.09.2026, K-0997, fait mesure : deux dossiers parasites, R08/ et
     UserswilfrJosanV10profil/, existent encore a la racine du depot,
     nes de profils donnes en chemin relatif. -->
Regle d'ecriture qui accompagne ce profil : son chemin se donne
TOUJOURS en ABSOLU, sous ~/JosanV10/couloirs (un couloir, un
sous-dossier, par exemple ~/JosanV10/couloirs/profil-R08). Un chemin
relatif fabrique un dossier fantome a la racine du depot au lieu
d'ouvrir le profil voulu.


## 5. L'HERITAGE NOMME DES ONZE PANNES DE LA V6

Heritees comme LECONS MESUREES, jamais comme code copie. Le corps du
superviseur est reecrit autour du Greffier et du routeur.

1. La resurrection : une tache planifiee toutes les cinq minutes,
   IgnoreNew, qui releve un superviseur mort. Rien ne depend d'une
   session ouverte.
2. Le STOP : un fichier que tout respecte, du superviseur au worker.
3. Le worker en processus separe, avec timeout dur ; au dela, il est
   abattu et le suivant ADOPTE le tick interrompu.
   <!-- 03.09.2026, fait mesure : la suite pese 6 a 10 minutes. Un
        timeout tare plus court abat un worker qui travaillait bien et
        fabrique un faux mort a chaque passage de Porte. -->
   Le timeout se TARE sur la mesure : un tick qui passe la Porte
   contient une suite de 6 a 10 minutes, donc aucune borne ne descend
   sous cette duree plus sa marge.
4. La regle d'adoption de l'arbre sale : ce qui est attribuable au
   moteur est fini et committe, ou proprement annule et requeue.
5. La limite d'usage LUE, l'heure de reprise LUE, l'attente exacte
   jusqu'a la fenetre suivante. Les organes locaux, eux, continuent.
6. Le jeton perdu : detection nommee, drapeau sur le Bureau, reprise
   seule des que le propriétaire s'est reconnecte.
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


## 7. CE QUI APPARTIENT A LE PROPRIÉTAIRE DANS CE CONCEPT

<!-- 03.09.2026 : le point 1 se lisait encore comme un choix a faire ;
     il est tranche depuis le 27.08 (« 1 neuf »), et le point 5 l'est
     depuis l'installation du moteur. Les lignes restent, datees. -->
1. TRANCHE le 27.08 : la session du navigateur est un PROFIL V10 NEUF,
   pose par fenetre-anmeldung.mjs, en chemin absolu sous
   ~/JosanV10/couloirs (K-0997). Plus rien a decider ici.
2. TRANCHE le 27.08 : le moteur tourne 24 h sur 24 et ne s'arrete
   jamais (verbatim en tete), et la CADENCE INTERNE proposee est
   ADOPTEE — reponse « 2oui » : flotte SCHIRM en continu, Porte toutes
   les deux heures, Oeil a chaque build neuf. Plus rien a decider ici ;
   ce qui reste est de MESURER si ce reglage tient sur une seule
   machine (chapitre 2.1bis, le plafond de ressources).
3. TRANCHE le 27.08 : le budget est LE NECESSAIRE — reponse
   « 3 le neccessaire ». Pas de plafond de workers par jour, la limite
   d'usage LUE est la seule borne, un worker a la fois.
4. L'ordre exact des priorites du matin, si celui du chapitre 11 doit
   changer. TOUJOURS OUVERT.
   <!-- 03.09.2026 : la nuit du 02.09 a depose une file hors du moteur —
        les restes des 245 defauts (docs/AUTOPILOT/V10/INSTRUIT/AGENTEN/
        FIX-ARBEITSLISTE.json et -2.json). Ou cette file entre dans
        l'ordre de relevee du chapitre 11 n'a PAS ete tranche. -->
   S'y ajoute une question neuve : a quel rang la file des agents du
   02.09 se releve-t-elle, face aux constats de la Sentinelle et au
   Revier courant ?
5. TRANCHE par l'installation (28.08) : la tache planifiee existe et le
   moteur a demarre ; le nom et le jour ne sont plus a choisir.
6. Les decisions de doctrine deja posees restent posees : liste blanche
   de l'Executeur, frequences de la Beweisrunde, horizon de la
   Morgenlage, environnement d'essai, referentiel de l'Oeil.


## 8. CE QUE CE MOTEUR NE FERA JAMAIS

Ce que la v10 ne fera jamais (chapitre 13), le moteur ne le fera pas
non plus : jamais deux choses en parallele, jamais un sous agent,
jamais une regle de fond decidee, jamais le Wortlaut ecrit, jamais un
banc pris pour un verdict. Et une chose de plus, propre au moteur :
il ne se lancera pas lui meme. Son installation et son premier
demarrage sont un geste de le propriétaire, apres que ce concept aura ete
elabore ensemble et fige.

<!-- 03.09.2026 : la nuit du 02.09, 32 agents de mesure puis 45 agents
     de reparation ont tourne EN MEME TEMPS sur cette machine. Lu sans
     note, l'interdit ci-dessus ferait croire que le moteur s'est
     parjure. Fait mesure : ces agents ont ete lances a la main par
     le propriétaire (« lance les 32 en 1 fois »), par trois orchestrateurs
     hors du moteur ; le moteur n'en a lance aucun. -->
CE QUE L'INTERDIT VEUT DIRE, PRECISE LE 03.09. « Jamais deux choses en
parallele » et « jamais un sous agent » bornent LE TICK DU MOTEUR : un
worker de la serie reste seul, en processus separe, et n'engendre
personne. La regle ne borne pas le propriétaire : la campagne d'agents du
02.09 (32 mesureurs, 45 reparateurs, chapitre 0) a ete ordonnee et
conduite par lui, HORS moteur, sans toucher a la production ni a git.
Le moteur en herite le RESULTAT — des bancs agenten-* et une file de
travail — jamais le droit de refaire le geste tout seul.

<!-- 03.09.2026, fait mesure : install-moteur.ps1 a tourne, aucun STOP
     dans %USERPROFILE%\JosanV10 a 01h37, les journaux de ronde courent
     depuis le 28.08. La derniere phrase decrit un avant. -->
ETAT DE LA DERNIERE PHRASE : le geste a eu lieu le 28.08. Le concept
avait ete elabore et fige la veille, le propriétaire a installe et demarre. Ce
qui reste vrai pour toujours, c'est la regle et non l'attente : le
moteur ne se REINSTALLE pas lui meme et ne se relance pas apres un
STOP pose par le propriétaire — seule la tache planifiee le releve d'une mort
subie, jamais d'un arret voulu.

<!-- 03.09.2026 : la nuit du 02 au 03.09 a vu 32 agents de mesure puis
     45 agents de reparation tourner ensemble. Sans cette note, le
     chapitre se lit comme un interdit viole ; il ne l'est pas, la
     campagne s'est jouee HORS du moteur, sur decision de le propriétaire. -->
PRECISION DU 03.09, pour qu'on ne lise pas un interdit viole : la
campagne du 02.09 (32 agents de mesure, 245 defauts rapportes dont 73
graves confirmes, registre K-1452..K-1524, puis 45 agents de
reparation) a tourne HORS du moteur, lancee par le propriétaire lui-meme —
bilan dans docs/AUTOPILOT/V10/AGENTEN-BILAN-2026-09-02.md, listes de
travail dans INSTRUIT/AGENTEN/FIX-ARBEITSLISTE.json et -2.json. La
regle ci-dessus vise LE MOTEUR : sa serie reste un worker a la fois, et
un worker ne s'ouvre pas de sous agent. Ce que le propriétaire lance a la main
a cote ne devient pas la doctrine du moteur.


## 9. LES DEUX DEFAUTS D'INSTRUMENT QUE LES HUIT LOIS NE DISENT PAS

<!-- 03.09.2026, fin de tick : ce chapitre listait les dix formes de
     defaut d'instrument ; entre-temps le chapitre 2.1ter a pose LES
     HUIT LOIS et le chapitre 0 point 5 la liste des libelles. Trois
     listes qui disent la meme chose vieillissent mal et divergent :
     celle-ci est ramenee aux deux seules formes que 2.1ter ne nomme
     pas, et renvoie pour le reste. -->
Les huit lois du chapitre 2.1ter font foi ; l'etat des libelles vit au
chapitre 0, point 5. Deux formes de mensonge d'instrument ne sont dans
ni l'un ni l'autre, et se cherchent avec la meme severite :

1. LA CECITE DU TEMOIN. La sonde conclut sans avoir vu le temoin qui
   prouve que l'ecran demande est bien arrive : elle mesure la page
   precedente, ou une page a moitie peinte, et son vert ne vaut rien.
   Une lecture commence par un temoin, jamais par un chiffre.
2. LE BILAN MAL LU. Deux fautes symetriques sur le meme rapport : un
   « expected fail » compte pour un ROUGE (chapitre 0, point 2 — c'est
   un vert, la convention it.fails le veut ainsi), ou un timeout tare
   sur une suite imaginaire de deux minutes abat un tick sain (chapitre
   0, point 3 : la suite fait 6 a 10 minutes). Le lecteur de bilan du
   superviseur porte ces deux chiffres, il ne les devine pas.
