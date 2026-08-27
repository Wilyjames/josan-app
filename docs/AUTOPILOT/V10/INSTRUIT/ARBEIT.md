# DOSSIER INSTRUIT · KONSTAT K-0041 — compile le 2026-08-27 22:56

L'entree du registre, verbatim :

    {"id":"K-0041","am":"2026-08-27T22:53:31.492Z","art":"konstat","defekt":"n379","revier":"R01","schluessel":"n379|le-jeton-en-storage-est-un-corps-et-le-coffre-le-prend-pour-une-session","was":"LE GARDE-SESSION DU MOTEUR DECLARE << VIVANTE >> DEVANT UN ECRAN QUI MONTRE LE FORMULAIRE DE CONNEXION, ET LE COFFRE REFUSE ALORS DE SE CONNECTER. `sitzungBefund` (scripts/v10/gemeinsam.mjs) lit le jeton DANS LE STORAGE : present et non perime -> lebt true. Or le jeton survit a la session — il reste sur le disque du profil quand l'application, elle, ne peut plus s'en servir. Le coffre (scripts/v10/oeil/sitzung-coffre.mjs) s'arrete sur ce seul mot : << VERT · session deja vivante, rien a faire >>, ferme son navigateur, et ne colle jamais les identifiants. La seule porte automatique de reconnexion du moteur (Wortlaut 181, Q19 : << le moteur doit se connecter seul >>) est donc bloquee par le garde qui devait la commander. DEUXIEME MOITIE DU MEME FAIT : la lecture de l'ecran est elle-meme piegee — l'app rend d'abord sa coquille et ne bascule sur le formulaire qu'une fois le rafraichissement du jeton echoue ; une lecture a 5 s conclut << connecte >> a tort, une lecture a 25 s dit la verite. TROISIEME MOITIE : le meme profil, relance deux fois de suite, arrive une fois connecte et une fois deconnecte (rotation du refresh_token entre instances), si bien qu'une mesure faite en relancant un navigateur par geste n'est pas reproductible.","beweis":"MESURE EN PRODUCTION PENDANT LE TICK n378, entre 22:00Z et 22:55Z, profil V10. (a) LE CONTRADICTOIRE, LE MEME PROFIL A LA MEME MINUTE : `node scripts/v10/oeil/sitzung-coffre.mjs --profil <profil V10>` -> << VERT · session deja vivante, rien a faire >> ; et une fenetre reelle sur josan-cockpit.de, lue a 3 s, 8 s, 15 s et 25 s, rend QUATRE FOIS pw=1, sideNav=false, avec le texte << Willkommen zurueck … Anmelden · Passwort vergessen? >>. Le storage disait vivant, l'ecran montrait la porte fermee. (b) SCHIRM porte le meme mot dans son rapport : << profil : session VIVANTE (jeton jusqu'au 2026-08-27T22:46:38.000Z) >> pendant que le lauf rougissait sur << le role Administrator est actif >> et << la section STUNDENLOEHNE JE MITARBEITER se rend >> — deux assertions qui ne peuvent etre vraies hors session. (c) L'ECRAN QUI BASCULE : une meme instance lue a 5 s rend pw=0 et mails=0, et 20 s plus tard pw=1. (d) LA NON-REPRODUCTIBILITE : quatre lancements successifs du meme profil ont donne connecte / deconnecte / connecte / deconnecte, sans qu'aucun geste ne s'intercale. (e) LE CONTOURNEMENT QUI A DEBLOQUE LE TICK, ET QUI EST LA PREUVE DU DIAGNOSTIC : une copie du coffre dont le garde ne lit PLUS le storage mais colle toujours les identifiants a ouvert la session du premier coup, et toute la mesure de n378 s'est jouee dans CETTE fenetre-la, sans relance.","portee":"INSTRUMENT DU MOTEUR SEUL — aucune ligne de l'application, aucun euro, aucun droit. Mais le cout est direct et repete : ce tick a passe l'essentiel de son temps de mesure a se battre contre son propre garde, et un tick de MESURE qui rencontre ce cas rendra ROUGE des assertions parfaitement saines (c'est deja arrive au premier lauf de ce tick : 4/6, dont deux NON qui n'etaient que l'absence de session). C'est la meme famille que n364 (un profil n'est pas une session) et n368 (<< vivante >> etait un mot sans sujet) : les deux ont RESSERRE la lecture du jeton, aucun des deux n'est alle demander a l'ecran. QUATRIEME FORME, A NOMMER : un jeton lisible n'est pas une session ouverte — seule l'app peut le dire, et seulement une fois son ecran pose.","behoben":"AUCUN — non joue par ce tick, qui portait le mandat n378. La correction se dit en une phrase : le garde de session doit interroger l'ECRAN POSE (absence de formulaire de connexion apres que l'app a fini de decider, de l'ordre de 15 s, ou un signal explicite de l'app) et non le storage, et le coffre doit se connecter des que le formulaire est la, quoi qu'en dise le jeton. Le contournement rejouable existe deja : scripts/v10/tmp/n378-ecran.mjs porte la mecanique complete — fenetre reelle, coffre appele DANS la meme fenetre (memes gardes du secret : presse-papiers vers le champ, efface aussitot, jamais imprime), traversee de l'ecran << Profil waehlen >> qu'un lauf precedent peut avoir laisse en travers, puis mesure."}

Les clauses citees, verbatim :

[→ (181) Q19 TRANCHÉE, BRANCHE (b) : LE MOTEUR SE CONNECTE SEUL. Le
   coffre DPAPI de la v6 (scripts/marathon/josan-secret-clipboard.ps1,
   setup-josan-credentials.ps1) est reporté dans la V10 avec ses mêmes
   gardes : la valeur ne quitte jamais le presse-papiers vers un
   contexte, une sortie, un fichier, un registre ou git ; le
   presse-papiers est vidé immédiatement après chaque collage ; le
   script ne dit jamais autre chose que VERT ou ROUGE, avec le motif
   d'un ROUGE mais jamais le secret. La doctrine du n°364 ne change pas
   pour Wilfrid — la fenêtre reste disponible et reste son geste s'il
   préfère l'ouvrir lui-même — mais le moteur, quand il trouve le profil
   V10 sans session, n'attend plus un homme : il tente le coffre avant
   de poser le drapeau.]

CE QUE LES CAMPAGNES ANTERIEURES DISENT DEJA DE CE FAIT (n372) :

    (rien retrouve par la clef metier — ce qui n'est pas une preuve
     d'absence : la clef peut nommer le fait autrement qu'eux.)

Le contrat du worker : docs/AUTOPILOT/V10/PROMPT-MOTEUR.md.
A la cloture : une entree de cloture (art clot) au registre qui a
porte ce fait, citant le schluessel "n379|le-jeton-en-storage-est-un-corps-et-le-coffre-le-prend-pour-une-session".
