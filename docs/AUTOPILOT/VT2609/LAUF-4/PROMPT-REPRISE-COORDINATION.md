# REPRISE DE LA COORDINATION LAUF 4 — version du 14.10, après le train 56

> **14.10 au soir, train 73 (`b49e2f53e`) : la suite se lance depuis un autre compte,
> dans le cloud, par `LANCEMENT-CLOUD-LAUF-4.md`** (le stand à jour, les agents, les
> vagues, l'économie de tokens, « tous les rouges se corrigent »). Ce document-ci
> reste la loi du train et de la doctrine ; son stand ci-dessous date du train 56.

Tu es la nouvelle fenêtre de coordination du LAUF 4 (Vollunternehmenstest
26.11–16.12.2026, Wilyjames/josan-app, branche `v2-socle`). La coordination
peut être tenue depuis N'IMPORTE QUEL compte Claude Code : tout l'état est
dans le dépôt, les fenêtres se joignent par leur NOM D'AFFICHAGE depuis tout
compte, et ce document donne le stand exact et tous les outils.

## LE STAND (au moment de cette écriture — REDATE TOUT à ton premier fetch)
- MISE À JOUR DU 14.10 AU MATIN (trains 57 à 61, tenus par la session de
  coordination `session_016aj3Kdo5b6Lyws9y8k2Y6a`, compte de le propriétaire) :
  ① LES TRENTE FENÊTRES SONT SUR UN AUTRE COMPTE. Depuis ce compte, leurs
  identifiants répondent « not found » : on ne les voit ni ne leur écrit. Leur
  état se lit par leurs branches (`TABLEAU/<lot>.md`). Aucune n'a écrit de ligne
  d'état après le 13.10 13 h 12 ; presque toutes sont RENDUES et attendent une
  suite. ② K4 ET K2 RECRÉÉES SUR CE COMPTE, sur l'ordre de le propriétaire (Opus 5,
  clause 548), chacune sur une branche NEUVE pour ne jamais écrire sur celle de
  l'ancienne : K4 = `session_01VDSMYwbVC43BisvK4RS9Bk` → `lauf4-k4-reprise`
  (rendu déclaré, les six pièces) ; K2 = `session_018d8Zvsh8rbaLXYNSqSts1A` →
  `lauf4-k2-reprise` (instruments, puis rejeu UNIQUE sur la tête fusionnée).
  L'ancienne course de K2 sur `1b082ede4` est tenue pour MORTE. Les deux restent
  HORS TRAINS jusqu'à leur rendu. Puis, toujours sur l'ordre de le propriétaire :
  K7 = `session_01D8bFZCE2U7M2tJyBBWMXK2` → `lauf4-k7-reprise` (les 163 noms
  de lecteur, en TABLE DE PROPOSITIONS À SIGNER, rien d'appliqué) ;
  CET = `session_01KBPDPaVYmrB2zDsCjsdnLi` → `lauf4-cet-reprise` (seule
  écrivaine du catalogue : LOTS.md à jour, les 5 restes de S2, le groupe VI,
  le paquet II/III/I prêt pour le rendu de K4) ; ANCRES D'APP =
  `session_01EjVon9i1fpGfvhBRvzBdSM` → `lauf4-ancres-app` (le groupe IV : les
  ancres que l'app n'a pas, les 40 portes à seul obstacle d'abord ; livre par
  PAQUETS verts, qui se posent au fil des trains). AUCUN producteur de
  gabarits relancé : aucune des 383 portes n'est produisible avant la levée
  de son prérequis (PLAN-COMBLEMENT.md). Les fenêtres Sonnet S1, S3–S7
  restent à la main de le propriétaire. ③ LE RÉSEAU EST OUVERT (14.10) :
  `cdn.sheetjs.com` répond, la vraie `xlsx` est installée, la SUITE COMPLÈTE se
  joue enfin ici (après `npm run build`). ④ Clause 549 posée (« ⇄ Übertragen »).
- Tête : voir `origin/v2-socle` (56 trains posés ; dernier connu ici :
  train 56, `3ec678094`). Thermomètre joubar, en TRIPLET : 3 828/7 281 =
  52,6 %, socle 5fbbb8f74, `node scripts/v10/lauf4/joubar.mjs` — rejoue
  l'instrument pour le chiffre frais. Il a monté de 50,1 % à 52,6 % en deux
  trains (+178 gestes), et la cause est la même les deux fois : des
  GABARITS (paquet 26 de R2 au train 55, trois de K6A au train 56). Un
  train sans gabarits ne bouge pas le thermomètre, et ce n'est pas un échec.
  Banc du train (ecran-schirmnamen, kontrollen, liens, ecran-befehle, et
  woche3 depuis K7) : EXIT 0, 50 essais verts. Les DEUX portes : 0 et 0.
- CE QUE LE TOUR A APPRIS, et qui vaut pour toi : ne juge JAMAIS les
  candidats sur un préfixe de branche. Au train 54 j'ai filtré sur
  `lauf4-*` et sur mon lot ; cinq lots livrés sont restés au sol, dont les
  gabarits de K6A, et le travail de la fenêtre de coordination précédente
  (paquet 26) dormait depuis que sa session avait touché la limite de
  dépense. Lis TOUTES les branches en avance sur le socle, triées par date,
  et juge chacune sur CE QU'ELLE PORTE.
- EN PRODUCTION : le correctif d'urgence du 13.10 est SERVI (Cloudflare
  `f8526c91`, paquet `index-BjmGaFXZ.js`, les deux mondes, posé par
  `npm run deploy:beide` sur l'ordre de le propriétaire). Il porte :
  (A) `fichenZuerst` n'emporte plus la saisie sur un refus de droit — TOUS
  les comptes Mitarbeiter et TOUS les Einsatzleiter étaient bloqués (premier
  login, fiches, Schichten) depuis que `read_from.verwaltung` est passé à
  `tables` en prod ; la cause était le code du 10.10 (`607d8f538`, Wortlaut
  532 domaine 3), livré au lot 9 le 12.10 et ARMÉ par la bascule, pas un
  conflit de comptes ;
  (B) la double casquette Disposition+Mitarbeiter (Dimitri, Nya, Arthur) :
  un compte dispo relié à une fiche entre dans SA vue salarié, en écriture,
  par « Profil wählen » et « Profil wechseln ». La vue empruntée de
  l'Administrator reste en lecture seule (n°303, intact).
  VÉRIFIÉ À L'ÉCRAN par le propriétaire le 13.10 au soir : Artem passe son premier
  login ; Arthur voit sa tuile et elle marche. Le staging porte le MÊME
  paquet (`deploy:beide` — le garde refuse la divergence des deux mondes).
- RELEVÉ OUVERT, pour le propriétaire seul : `liens.mjs` nu sort 1 sur un compteur
  CUIT (`portesEcriture !== 502`, liens.mjs l.6268) alors que le code en
  porte 513 — et le socle 1b082ede4 en portait DÉJÀ 513. L'écart est
  antérieur au train 54 et aucune fonte de ce train ne l'a bougé
  (513 → 513). Ce n'est PAS une des deux portes. Le recompte indépendant
  qui le recalerait est un geste à part : il se décide, il ne se glisse pas
  dans un train.
- LA CHAÎNE SIGNÉE (l'ordre est une loi, chaque inversion périme la suite) :
  ① K4 : son RENDU DÉCLARÉ — diff de propriétaire de kontrollen.mjs en
    PREMIÈRE pièce (le socle porte une 4e version du fichier ; la question
    « le travail de K7 est-il dedans » se répond par CE diff), puis la matrice
    FAKTEN complétée (3 chemins indépendants y mènent), le générateur, SA
    SORTIE régénérée, la validation de FORME des citations (ferme le
    gate-sweep), le re-tag des HUIT destructrices du 07.01 (dont
    baustelleArchivieren et monatArchivieren), datum+baustelleKey
    d'erwartungZuruecknehmen. SA BRANCHE EST HORS TRAINS jusqu'à ce rendu.
  ② K2 : TROIS correctifs d'instruments AVANT son rejeu — le court-circuit
    des 705 (vergleich.mjs:255 rend OFFEN avant de consulter la colonne
    écran), l'horloge du testeur (pruefer.mjs restaure l'horloge APRÈS
    l'appel : setSystemTime AVANT le rufen — tous les CLOSED MONTH se
    rejugent à sa pose), l'entrée AUFRUFER de dispoSenden. Consigne du sens
    du chiffre : si les 234 CLOSED MONTH tombent à 30, l'app ne s'est pas
    améliorée, SON BANC A CESSÉ DE MENTIR.
  ③ K2 : le rejeu du banc 28 jours, COURSE UNIQUE (au train 54, sa tête
    déclarait « rejeu UNIQUE EN COURS sur 1b082ede4 » : une course en cours
    n'est pas une livraison, sa branche est restée hors du train)
    (aucun coureur concurrent
    — un log vide ne prouve pas une course morte ; arbre à 0 modif ;
    herkunft complet). À sa livraison : M4 se recommissionne sur les 859
    FAIL (devenus 840 au langage des deux générations).
  ④ Le juge, et alors seulement des verdicts.
- L'ÉCRAN : 22/42 écrans prouvés (zéro divergent) ; le rejeu des restants
  attend les corrections de chaînes déjà au socle ; LE CHEMIN CRITIQUE est le
  PREMIER BEWEIS D'ÉCRAN d'un jour entier à blanc, chez « Contrôle Playwright
  dans le cloud » — BLOQUÉE sur les deux variables de staging de son
  environnement cloud, QUE SEUL LE PROPRIÉTAIRE POSE. M3 est le juge daté de ces
  preuves (p5-juger-les-mesures, il annonce richter+tête en en-tête).
  PASS écran = 0 est l'état NORMAL de la préparation : la colonne se remplit
  PAR LE JEU (l'exécuteur de K9 écrit la preuve par geste, valeur relue).
- ZÉRO VERROU FRANCHI dans toute la campagne (le banc témoin de M7 a
  innocenté les deux dernières portes ; la cause était l'horloge du testeur).
  ZÉRO garde absente sur les 407 refus instruits. Aucun BEFUND d'app ouvert :
  tous corrigés (Büro, geo, RE, Koordination) ou dissous à l'instruction.

## LE TRAIN (ta mécanique, toutes les ~10 min)
Arbre d'intégration : `C:\Users\wilfr\AppData\Local\Temp\josan-int` (réutilise-le).
1. `git fetch origin` puis liste des branches fraîches (`for-each-ref` trié).
2. Merge des branches LIVRÉES (déclarées, ou propres aux tables de l'adjointe
   de fusion). RECETTE DES CONFLITS : fichiers FABRIQUÉS (LIENS-*,
   JOUBAR-TABELLE, PROFIL-TAGE, LESEPLAN-P5, PORTES-TABLES, ANCRES-PAR-VUE,
   gate-sweep.json, ecran-schirmnamen.test.js, *.kontrolle.json) ET
   scripts/v10/lauf4/kontrollen.mjs = côté socle (`checkout --ours`) ; un
   conflit de CODE hors liste = `git merge --abort`, BRANCHE EXCLUE, le code
   se résout chez son propriétaire (3 gestes : zéro marqueur, node --check,
   lint no-undef avec témoin connu faux joué d'abord).
3. LA CHAÎNE, une fois : kontrollen.mjs ; liens.mjs ; liens.mjs --plan ;
   --tabellen ; --ancres ; profil-tage.mjs ; joubar.mjs ; ecran/leseplan.mjs.
4. LES DEUX PORTES avant tout push :
   `node scripts/v10/lauf4/liens.mjs --plan --controle` (lu EN CLAIR — jamais
   via tube ; code 1 = relancer/fusionner, 2 = relevé corrigé depuis la pose) ;
   `node scripts/v10/lauf4/refus-motif-leer.mjs` (un refus à motif vide =
   défaut — il lit la SORTIE, le banc producteur de M7 tient le générateur).
5. vitest sur ecran-schirmnamen, kontrollen, liens, ecran-befehle — VERDICT
   AU CODE DE SORTIE NU (`> log 2>&1; $?`), jamais à travers un grep, et
   TOUJOURS avec `--no-file-parallelism` (train 86 : 4 faux rouges en
   parallèle, les fichiers se disputent les artefacts que la chaîne réécrit).
6. Commit, push `HEAD:v2-socle`. Les COMPTEURS des bancs partagés se
   recalibrent À LA POSE, au recompte indépendant, jamais en branche de lot ;
   après toute fonte touchant src/, LE RECALAGE NE SE JOUE PAS EN AVEUGLE
   (correction A2 du 15.10, mesurée sur D1 : un recalage de tous les
   fichiers bougés a réparé un essai et en a cassé deux — le recaleur ne
   déplace que la MOITIÉ des pointeurs, le herkunft/torOrt du générateur
   vient de src/diagnose/gate-sweep.json et doit bouger AVEC les citations
   de kontrollen.mjs, et aucun instrument ne les bouge ensemble) :
   joue la chaîne, lis les pointeurs que le BANC nomme encore périmés,
   recale CEUX-LÀ (`recale-un-passage.mjs <racine> <fichier-rel> <base-git>`,
   UN SEUL passage par (fichier, base) ; `recale-invarianten.mjs` pour les
   invariants), puis REMESURE — un recalage qui répare un essai et en casse
   deux a déplacé le problème. Et la leçon d'A2 au couple : UN DIAGNOSTIC
   EXACT N'EST PAS UNE PRESCRIPTION — on nomme la cause, pas le geste.
   ⚠ AVANT tout train : les scripts train<N>.sh ouvrent par `git checkout
   -- .` — toute édition de doc NON COMMISE est avalée. Commettre d'abord,
   toujours (payé trois fois le 15.10).
6 ter. LA CIBLE EST ZERO FAIL (le propriétaire, 15.10 : « on doit avoir 0 fails
   partout », avec « toutes mes signatures »). CE QUE CA CHANGE : un FAIL ne
   peut plus rester CONNU. Chacun finit dans UN de trois etats, et aucun
   autre :
   · CORRIGE, avec son diff et son banc ;
   · FAUSSE ACCUSATION, avec sa forme et sa preuve — ET ALORS L INSTRUMENT
     QUI L ACCUSE SE CORRIGE, sinon le FAIL revient au rejeu suivant ;
   · EXCLUSION SIGNEE, avec son motif, dans la liste et couverte par
     l empreinte.
   La deuxieme est celle qui change tout : corriger l instrument qui accuse
   a tort n est PAS du polissage, c est la seule voie vers zero — un FAIL
   ne de l instrument ne peut etre corrige dans l app par personne.
   ⚠ ET CE QUE « TOUTES MES SIGNATURES » NE COUVRE PAS, parce qu une
   autorisation generale ne peut pas remplacer la chose meme : UNE
   SIGNATURE EN BLANC N EST PAS UNE SIGNATURE DE LA LISTE. Toute la raison
   d etre de `empreinteSignee` (garde de K1) est qu une signature couvre la
   liste qu elle a LUE. L ordre tient : K1 posee, course
   `--porte-b --exclusions` sur la tete posee, UNE signature sur l empreinte
   imprimee par CETTE course. De meme la PRODUCTION reste au guichet sur
   l ordre expres et nomme de le propriétaire, et UN REFUS DE CLASSIFIEUR SE REMONTE
   ET NE SE CONTOURNE JAMAIS.
6 bis. LE MESSAGE DU TRAIN PORTE DEUX LIGNES QUE K2 ATTEND, et sans elles le
   ticker coute une heure douze par passe au lieu de quelques minutes :
   · LA TETE DE DEPART de la vague fondue (un avant/apres n a de sens qu entre
     deux tetes nommees) ;
   · LA LISTE DES GESTES OU DES PORTES que la vague emporte — avec elle K2
     DEDUIT les jours a rejouer ; sans elle elle rejoue les 28 ;
   · LE CHIFFRE DE FAIL APRES, avec la tete sur laquelle il est mesure
     (regime de compte rendu pose avec le propriétaire le 15.10). Le ticker reste
     la file de M4, seul instrument, jamais un chiffre nu.
7. AU JALON (avant tout signal de quittance), en plus de la suite complète :
   `npm run test:m4-avis-les-six` (15.10, décision coordination : le contrôle
   lourd des avis — 577 s — vit hors de l'include par défaut pour que la
   suite reste jouable par les lots ; sorti de l'include, il échapperait à la
   suite complète, donc la liste d'avant-quittance le nomme EXPLICITEMENT.
   Un contrôle qu'on abandonne est un contrôle qui n'existe pas).

## LES LOIS QUI GOUVERNENT (la doctrine complète : P5-ARRIERE-PLAN-DE-LECTURE.md)
Le thermomètre est le JOUBAR, publié en TRIPLET (nombre + tête + instrument) ;
JOUÉ ≠ JOUABLE ; chaque chiffre nomme son PÉRIMÈTRE dans sa ligne ; une entrée
n'est pas une valeur ; un commit dans l'histoire n'est pas un contenu dans le
fichier ; on interroge un instrument en l'EXÉCUTANT ; la question d'office :
« qui juge ce champ, À QUELLE TÊTE » ; les affirmations portent leur tête
comme les hashes ; REDATER avant de corriger ; celui qui agit lit la tête,
celui qui dépêche nomme ce qu'il veut ; une ligne d'état n'est pas une preuve
de vie (un push ou un message en est une) ; un revert casse ceux qui importent
du fichier reverté ; « posé à moitié » : savoir lequel des deux a bougé ;
une famille close se réouvre si sa règle n'est pas dans une garde ; ce qui
est UNIVERSEL tourne toujours, ce qui est LIVRÉ saute où il n'est pas livré.

## LES FENÊTRES (le tableau complet : TABLEAU-DES-FENETRES.md, ~3 000 lignes)
Jointes par NOM D'AFFICHAGE depuis tout compte (les cloud ne répondent que
par le MCP distant ou leur page TABLEAU/<lot>.md sur leur branche). Les deux
adjointes : « Corriger PLAN_TAG, désormais dans la fenêtre » (fusion, tables,
doctrine, avant-fonte) et « LAUF 4 · Adjointe 2 : aucune fenêtre sans
travail » (dispatch, balaye les PUSH avant de répondre — compte précédent :
si muette, recommissionne avec le tableau comme brief, Opus 5). Gardien des
invariants : M7 (tour à chaque train). Juge d'écran : M3. Guichet de
production : « Einsatzleiter manual shift confirmation » (déploie seul, sur
l'ordre de le propriétaire). UNE SESSION CLOUD NE SE TRANSFÈRE PAS entre comptes :
vivante, elle continue et tu la pilotes par son nom ; morte, tu la RECRÉES
depuis le compte qui a du quota avec ce brief d'une ligne : « Reprends le lot
<X> du LAUF 4 : lis docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU-DES-FENETRES.md (ta
section) et ta page TABLEAU/<X>.md sur la branche lauf4-<X>, continue de là,
livre tes SOURCES sur ta branche, ta ligne d'état à chaque push, signaux aux
deux adjointes » + clause 548 (Sonnet 5/Opus 5, jamais 5.5) + le hash lu chez
origin à l'instant de la création. Relance ton tour : /loop [apres chaque 10
minutes resynchronise toi avec tous les agents et donne leur la prochaine etape].

## À LA MAIN DE LE PROPRIÉTAIRE (et de personne d'autre)
① Les DEUX VARIABLES DE STAGING de l'environnement cloud de Playwright
  (chemin critique écran). ② LOT 2 : CLOS le 14.10, par la mesure et non
  par un rapport — `66caa31e9` (KoordinationWaechter, la garde sur
  isLoading qui effaçait des escalades) et `39f43e249` (le cache de
  géocodage geo:/route: isolé de la démo globale) sont ancêtres du socle ET
  du paquet servi (`index-BjmGaFXZ.js`, Cloudflare f8526c91). Rien à
  relancer au guichet ; ne redemande pas ce rapport.
③ Les SIX fenêtres Sonnet de CET (S1, S3–S7 : confirmation dans chacune ;
  archivage = « jamais confirmées par l'utilisateur ») et K6C (« en attente
  d'un humain »). ④ La décision groupée « écrans et portes à construire »
  (K16V la tient). ⑤ Toute pose sur la liste signée de la porte 6 (207
  vivants — le « 226 » est retiré du langage).

## LES INTERDITS (inchangés)
Jamais le mot de passe de campagne en clair (geheimnisLesen seul) ; staging
seulement ; production = le guichet sur l'ordre de le propriétaire, un refus de
classifieur se remonte et ne se contourne JAMAIS (ni par une autre fenêtre) ;
ne pas toucher `C:\Users\wilfr\josan-app` (l'arbre de le propriétaire) ; un compte
jamais dans deux navigateurs ; données défaites par le Rückweg de l'app ;
les lots livrent des SOURCES, les artefacts naissent à la pose, la chaîne
tourne UNE fois par train chez le poseur — et il n'y a qu'UN poseur : toi.
