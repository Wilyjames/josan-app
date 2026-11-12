---
name: lauf4-train
description: Le train du LAUF 4 (josan-app) — fusionner les lots livrés sur v2-socle, chaîne, deux portes, banc, push. À charger par la coordinatrice (et par l'assistante de contrôle pour ses essais à blanc) avant chaque train. Ne sert à aucun autre lot.
---

# Le train du LAUF 4

La loi complète : `docs/AUTOPILOT/VT2609/LAUF-4/PROMPT-REPRISE-COORDINATION.md` (« LE TRAIN »)
et `LANCEMENT-CLOUD-LAUF-4.md` §5. Ce skill en est la forme courte : ne relis pas les
longs documents à chaque train.

## Avant
- Il n'y a qu'UNE poseuse : toi. Jamais la production (guichet, ordre de le propriétaire seul).
- Ne fusionne que ce que l'assistante de contrôle a dit « BON POUR TRAIN ».
- UN BON SANS `devant` ET `derrière` N'EST PAS UN BON. Deux nombres, une commande :
  `git rev-list --left-right --count origin/v2-socle...<branche>` (gauche = `derrière`,
  droite = `devant`). `derrière` dit ce que la branche IGNORE ; **`devant` dit ce qu'elle
  PORTE, et c'est la case que personne ne lit.** Sans elle on ne peut pas répondre à la
  seule question qui compte avant de toucher une branche en retard : recaler, ou fusionner ?
  · `devant = 0` — BRANCHE ANCÊTRE STRICTE. Sa base de fusion est sa propre tête, donc la
    fusionner est littéralement *Already up to date* : elle ne peut IMPOSER aucun fichier,
    et son `derrière` est ce qu'elle MANQUE, pas ce qu'elle ferait voyager. Elle se recale
    en avance rapide sans rien perdre, et son danger est l'autre : ses morceaux sont
    calculés sur un fichier plus court et s'appliquent PAR CONTEXTE.
    **MAIS `devant = 0` NE DIT PAS « elle ne porte rien ». IL DIT « rien que le socle n'ait
    déjà », ET CETTE PHRASE A DEUX CAUSES INCOMPATIBLES QUE LE COMPTE NE SÉPARE PAS :**
    ABSORBÉE (un succès : son travail est fondu, il n'y a rien à faire) ou JAMAIS POSÉE
    (une perte possible : courir chercher le WIP). **La conséquence pratique s'INVERSE
    avec la cause, et la mesure qui les sépare n'est pas un compte, c'est une ligne :**
    `git log origin/<branche> -1` — on lit l'AUTEUR et le SUJET de la tête.
      tête = un commit DU LOT  → ABSORBÉE. Nomme la fusion qui l'a fondue et n'alerte pas.
      tête = un commit d'un AUTRE (un train, le socle) → JAMAIS POSÉE. Alerte.
    (Mesuré le 15.10, et les deux cas sont tombés le même jour : `l4c-k12-c` tête
    `9b33cf28c` de son propre lot, absorbée au train 93 par `2bad07bf0` à 11h20 — j'ai
    envoyé K12 courir après un travail déjà au socle ; `l4c-anc2` tête `bc1a2bbbe`, un
    commit de train, celle-là n'avait vraiment rien poussé.)
    **UN COMPTE JUSTE PEUT PORTER UNE EXPLICATION COHÉRENTE ET FAUSSE : la cause n'est
    jamais DANS le compte, elle se mesure à côté.**
    **ET LA PORTÉE AVANT TOUT : `devant 0` N'EST UNE ALERTE QUE POUR UNE BRANCHE QU'UN
    LOT VIVANT DIT TRAVAILLER.** Mesuré le 15.10 : 196 branches du dépôt sont à
    `devant 0`, et filtrer par date n'aide pas (53 ont moins de deux jours, dont
    `phases-bcde` et `konversion`, que le train 98 venait d'absorber). Un filtre de NOM
    (`l4c-*`) est une référence indirecte, mais balayer TOUT est pire : la liste des lots
    vivants ne se dérive pas de git, **elle vient de la coordination**, et c'est elle, pas
    un motif, qui dit sur quelles branches la question se pose.
    Et la limite de l'instrument, à dire avec lui : `git log -1` répond **« la branche
    est-elle vide de son propre travail commité ? »**, jamais **« quelque chose est-il
    perdu ? »** — l'historique ne voit pas un arbre de travail, et cette seconde question
    n'a qu'un témoin : la fenêtre qui tient l'arbre.
  · ET POUR « CETTE BRANCHE IMPOSE-T-ELLE QUELQUE CHOSE ? », qui n'est ni `devant` ni
    `derrière` : `git merge-tree --write-tree origin/v2-socle <branche>`, puis
    `git diff --name-only origin/v2-socle <arbre>`. Sortie 0 = pas de conflit, et la liste
    est EXACTEMENT ce que la fusion changerait. Sortie 1 = conflit, et il le nomme avant
    le train. (Mesuré : `l4c-a2`, 61 commits d'avance et 478 fichiers d'écart, ne
    changerait que TROIS fichiers, les siens ; `l4c-k1` sort 1 — conflit de contenu sur
    `scripts/v10/lauf4/liens.mjs`, su avant de fondre et non pendant.)
  · `devant > 0` — ELLE FUSIONNE, ELLE NE SE RECALE PAS. Une avance rapide y efface son
    travail SANS CONFLIT ET SANS BRUIT (mesuré : onze commits d'ANC1 à un cheveu de
    partir ainsi).
  **UN REMÈDE JUSTE CHEZ UN LOT EST DESTRUCTEUR CHEZ UN AUTRE**, et les deux lots se
  ressemblent dans tous les relevés qui ne portent que `derrière`.
- Et un BON dit « AU MOINS n rouges », jamais « n rouges » : les assertions tombent dans
  l'ordre, donc un deuxième défaut sur le même cas ne se voit qu'après la chute du
  premier. TOUT COMPTE DE ROUGES EST UN MINORANT, et il est d'autant plus bas que la
  clause est bien écrite (mesuré : cinq annoncées, six retirées, la sixième masquée par
  la première sur le même geste).
- Une branche qui fait tourner un rejeu (K2) ne monte pas.
- **DEUX VALEURS D'UN MÊME CHAMP NE SONT PAS DEUX OPINIONS TANT QU'ON N'A PAS LU LEUR
  CHRONOLOGIE.** Avant de traiter un conflit comme un désaccord — et surtout avant de
  l'escalader à le propriétaire — `git log -S'<la valeur>' --all -- <fichier>` : qui l'a écrite,
  quand, et est-ce que l'une REMPLACE l'autre. **ESCALADER AU PROPRIÉTAIRE UNE DÉCISION
  QU'IL A DÉJÀ PRISE, C'EST LUI DEMANDER DE TRANCHER ENTRE LUI-MÊME ET UNE VERSION PÉRIMÉE
  DE LUI-MÊME.**
  (15.10 : deux fenêtres, moi compris, ont présenté `SIGNATURE_PHASE_B` comme deux
  attestations concurrentes de le propriétaire — 590 / « je siigne sur exclusion-phase » contre
  591 / « je resigne  pour la phase B » — et l'ont portée chez lui. Mesure : `0a7d854a2`
  à 01:12 pose 590 ; `03a453bdc` à **07:48, AUTEUR le propriétaire, au socle**, la REMPLACE, et
  son propre message dit pourquoi — la garde `lignesSignees` avait périmé la première et
  fait redemander la seconde, « elle a fonctionné exactement comme écrite ». Une branche
  qui portait encore 590 avait seulement été coupée avant 07:48. **J'avais lu les deux
  ÉTATS et pas leur HISTOIRE**, en écrivant qu'une signature est la seule chose que je ne
  prends jamais sur relais.)
- **LE DELTA D'UN CORRECTIF N'EST PAS UNE PROPRIÉTÉ DU CORRECTIF, C'EST UNE PROPRIÉTÉ DE
  L'ARBRE OÙ IL TOMBE.** Un avant/après se mesure donc DEUX FOIS — sur la branche pour
  savoir ce que le correctif fait, **sur l'arbre fusionné pour savoir ce qu'il fera** — et
  **c'est le second chiffre qu'on publie.** Mesuré le 15.10 par K12, qui a failli publier
  un faux : sur sa branche, 5 verdicts changés dont **4 verts qui devenaient ROUGES**
  (`fahrzeugAnfrageStellen`, `zielSpeichern`, `inventarSpeichern`, `psaArtikelSpeichern`),
  vérifiés un par un dans la source et **justes sur sa branche** ; sur l'arbre fusionné,
  **1 seul verdict change** — un autre lot leur avait posé le même jour la vraie garde
  (`if (gleicherRuf) return gleicherRuf;`). **Un rouge d'hier publié comme un rouge
  d'aujourd'hui.** C'est la raison de fond de « fusionner avant de poser » : pas la
  propreté de l'arbre, **la validité du chiffre.**
- Et pour éprouver une garde par sabotage : **un garde qui se compare à un fichier que son
  banc RÉÉCRIT ne se mesure que sur un fichier REMIS.** (K12 : son banc réécrit
  `src/diagnose/gate-sweep.json` à chaque course, donc le sabotage se mesurait contre une
  mémoire que l'essai venait d'aligner sur la faute — un seul rouge au lieu de cinq, et il
  a failli conclure que la garde ne mordait pas.)
- SUR `src/legacy/App.jsx`, AVANT DE FONDRE : **diffe la branche contre SA PROPRE BASE DE
  FUSION, jamais contre le socle.** `git diff --numstat $(git merge-base origin/v2-socle
  <branche>) <branche> -- src/legacy/App.jsx`. Un diff contre le socle mesure LE RETARD de
  la branche (toutes rendent `33+/97−` : les 64 lignes de l'urgence qu'elles n'ont pas) ;
  un diff contre sa base de fusion mesure SA MAIN. Mesuré le 15.10 : **29 branches contre
  5.** Puis lis les deux nombres, et les lignes :
  · `n+/m−` avec **n ≠ m — ELLE A INSÉRÉ**, donc elle a déplacé les 27 222 citations du
    fichier, et tout ce qui cite `App.jsx` par numéro est périmé chez tout le monde.
    `n+/n−` est un remplacement pur : rien n'a bougé. (Les cinq du 15.10 étaient toutes
    des remplacements purs — la règle « remplacer, jamais insérer » tient, et se vérifie
    en une commande.)
  · et parmi les remplacements purs, **sépare « un attribut ajouté sur un élément qui
    existe » de « une expression changée » : la seconde est une CORRECTION D'APP et se
    déclare comme telle, même dans un lot dont le mandat est de poser des ancres.**
    (Mesuré sur `l4c-anc1`, six remplacements, et il a fallu DEUX lectures pour les
    décomposer juste : 2 poses pures (`konto-passwort-speichern`, `ma-profil-foto-datei`),
    1 ligne qui n'avait que `ankerName="kasten-uhrzeit"` et reçoit TROIS attributs
    d'identité d'un coup (`data-tag`, `data-kasten`, `data-baustelle`), et 3 expressions
    changées (`k2-funktion`, `k2-gemeldet`, `k2-abgerechnet` : `data-tag={dd}` devient
    `data-tag={dd?isoDay(dd):""}`). **UNE DÉCOMPOSITION PARTIELLE SE LIT COMME UNE
    DÉCOMPOSITION COMPLÈTE** — ma première en couvrait quatre sur six et personne ne
    pouvait le voir.)
    Et la correction se juge sur SES LECTEURS, jamais sur sa vraisemblance. Ici deux
    populations, et la forme tranche : les lecteurs PAR VALEUR sont tous `.wm-fach`
    (`[data-tag='0']` quinze fois, `[data-tag="${d}"]`, `[data-tag=${jourDepuis(…)}]`),
    **et ANC1 n'a touché aucun d'eux** ; les lignes qu'elle change ne sont lues que PAR
    LE NOM (`closest("[data-tag]")`, `querySelectorAll("[data-tag]")`). Mieux : la
    campagne avait DÉJÀ consigné le défaut qu'elle ferme —
    `rezepte/tor-kettenRepository-vorbereiten.json` écrit « DOUTE : data-tag de cette même
    cellule est un objet Date non sérialisé en ISO … donc `${eingabe.kontext.datum}` ne
    s'y retrouve PAS tel quel ; non utilisé », et cette recette s'était rabattue sur un
    filtre `:has()` triple qu'elle déclare ambigu. La correction ne ferme donc pas
    seulement un doute : elle RENDRA la recette ciblable par valeur.
    **ET CE FUTUR EST LA CLAUSE, PAS UNE NUANCE DE STYLE.** Au socle l'app produit encore
    la date brute (`App.jsx:10740` et `:10750`, `kennung={{"data-tag":dd, …}}`), donc
    simplifier la recette AVANT la fonte la ferait cibler une valeur que l'app ne produit
    pas — l'écrivain avant le lecteur, la faute que l'ordre « lecteur tolérant → écrivain
    → lecteur strict » existe pour empêcher, et qui se refait par bonne intention un étage
    plus loin. **UN GAIN QUI DÉPEND D'UNE FONTE SE DATE DE LA FONTE**, et la dette
    s'écrit dans le fichier concerné, pas dans un rapport. (Ici : `rezepte/` et sa copie
    candidate `GABARITS-EN-REVUE/S2/W28/`, qui porte le même filtre.)
- UN JETON GOUVERNE UN GESTE À VENIR, PAS UN FICHIER : « un seul porteur » ne garantit
  jamais un seul auteur, seulement un seul auteur À PARTIR DE MAINTENANT. Avant de lever
  un jeton, mesure qui a DÉJÀ commité dans le fichier (la commande ci-dessus), sinon le
  jeton arrive après la collision qu'il devait empêcher.
- `w477-kontoid-wert` ne se fusionne jamais : elle est périmée.

## Les gestes, dans l'ordre
1. `git fetch origin --prune`, puis
   `git for-each-ref --sort=-committerdate refs/remotes/origin` : juge chaque branche en
   avance sur ce qu'elle porte, jamais sur son nom.
2. Arbre d'intégration : `git checkout -B train-<n> origin/v2-socle`, puis `git merge` de
   chaque lot.
   - Conflit sur un artefact FABRIQUÉ (tables `LAUF-4/*.json`, `gate-sweep.json`,
     `*.kontrolle.json`, `ecran-schirmnamen.test.js`) ou sur
     `scripts/v10/lauf4/kontrollen.mjs` : `git checkout --ours`, la chaîne le refabrique.
   - Conflit de CODE : `git merge --abort`, branche EXCLUE, avec son motif.
   - **ET SUR UN FICHIER QUI TIENT UNE ATTESTATION, UN SEUIL, UN COMPTE SIGNÉ OU UN
     ARTEFACT ENGENDRÉ : NE COMBINE PAS. PRENDS UN CÔTÉ ET DÉCLARE-LE.** Le réflexe de
     garder les deux apports fabrique une affirmation que **ni l'un ni l'autre côté ne
     porte**. Mesuré le 15.10 par K1 sur `SIGNATURE_PHASE_B`, trois issues :
     ```
     son côté seul         590 + empreinte de 590   -> liste-changee
     LA RÉSOLUTION         591 + champ vide         -> sans-empreinte, aucune accusation
     LE RÉFLEXE DE FUSION  591 + empreinte de 590   -> LISTE SUBSTITUÉE
     ```
     Le troisième aurait fait imprimer à l'instrument que **le propriétaire a substitué la liste
     qu'il venait de signer** — une fausse accusation née de la résolution, portée par
     aucune des deux versions.
   - **CLASSE LES CONFLITS PAR LEURS STAGES, PAS A L'OEIL** — `git merge-tree --write-tree`
     rend des lignes `<mode> <sha> <stage> <chemin>` : **stages 1,2,3 = conflit de
     CONTENU ; stages 2,3 seuls = ADD/ADD**, c'est-a-dire un fichier que la branche croit
     neuf et qui existe deja. **Un `add/add` est la signature du travail fait deux fois.**
   - **ET VERIFIE TOUT COMPTE PAR L'AUTRE BOUT.** 2 conflits de contenu + 6 add/add = 8 ;
     12 fichiers poses − 4 identiques octet pour octet = 8. **Deux routes, un nombre.**
     (15.10 : j'avais relaye « quatre add/add ». C'etait SIX — mon `grep … | head -12`
     avait coupe la liste et j'ai compte ce qui restait a l'ecran.
     **UN `head` SUR UNE SORTIE QUE L'ON COMPTE TRANSFORME UN COMPTE EN ECHANTILLON**,
     et c'est la cause de quatre de mes six fautes du jour — 632 lignes pour 316, quatre
     expressions pour trois, quatre exports perdus pour trois, quatre add/add pour six.
     Compte avec `wc -l` ou `awk`, jamais a l'oeil, et croise.)
3. Si `src/` a bougé :
   `node scripts/v10/lauf4/recale-un-passage.mjs <racine> <fichier-rel> <base>`, UN
   passage par (fichier, base). Puis compare à la main `INVARIANTEN-LAUF-4.json`.
4. LA CHAÎNE, une fois, chaque commande `> log 2>&1; echo $?` :
   - `node scripts/v10/lauf4/kontrollen.mjs` — **JUSQU'AU POINT FIXE, PAS UNE FOIS.**
     **IL N'EST PAS IDEMPOTENT EN UN PASSAGE** (R38, mesuré par A2 le 15.10 : après un
     passage `2026-11-26.kontrolle.json` n'est PAS réécrit, au second il l'est, au
     troisième plus rien ne bouge). Les recettes neuves déplacent le choix des jours que
     le premier passage écrit. **Un seul passage pose un arbre où un fichier de jour reste
     périmé, et `kontrollen.test.js:61` rougit pour le NOMBRE DE PASSAGES, pas pour le
     lot** — un rouge dont le propriétaire est cette procédure, et qu'on aurait attribué
     au lot suivant. Boucle jusqu'à ce que les `*.kontrolle.json` cessent de changer, et
     **IMPRIME le nombre de passages** : le jour où il en faut trois, ça se verra au lieu
     de se deviner.
     **UN OUTIL QU'ON LANCE UNE FOIS PARCE QU'IL A TOUJOURS SUFFI EST UNE HYPOTHÈSE, PAS
     UNE ÉTAPE.**
   - `liens.mjs`, `liens.mjs --plan`, `--tabellen`, `--ancres`
   - `profil-tage.mjs`, `joubar.mjs`, `ecran/leseplan.mjs`
   - `leser-anker.mjs --tabelle`, `--lots v3 --tabelle`, `--lots kontrolle --tabelle`
   - `leser-anker-poser.mjs`

   CE QUE CETTE CHAÎNE REFABRIQUE, DONC CE QU'AUCUN LOT NE DOIT POSER (15.10, la
   moitié des rouges d'un lot venait de l'ignorer) : `LIENS-LAUF-4.json`,
   `LIENS-PLAN.json`, `LESEPLAN-P5.json`, `JOUBAR-TABELLE.json`, les trois
   `ANKER-LECTEUR-*-TABLE.json`, `ANKER-APP-A-POSER.md`, `INVARIANTEN-LAUF-4.json`
   (par `recale-invarianten.mjs`), `gate-sweep.json` et les `*.kontrolle.json`. Un lot
   qui en pose un fabrique un conflit ET un rouge d'« artefact en retard » ; il mesure,
   puis il REVERTE. Un artefact qui change au FOND et non en horodatage doit quand même
   repasser ici, sinon son banc reste rouge (mesuré : `liens.test.js` ⑨).

   Un 1 de `liens.mjs` (sentinelle 502/513) ou de `leseplan` est un rouge qui a un
   propriétaire (LANCEMENT §2). Nomme-le dans le message.
5. LES DEUX PORTES, lues EN CLAIR, jamais à travers un tube :
   - `node scripts/v10/lauf4/liens.mjs --plan --controle; echo $?`
   - `node scripts/v10/lauf4/refus-motif-leer.mjs; echo $?`
6. LE BANC, au code de sortie nu :
   - `npx vitest run src/__tests__/lauf4/{ecran-schirmnamen,kontrollen,kontrollen-motif,liens,ecran-befehle,invarianten-register,code-anker-register,leser-anker,leser-anker-tragen,leser-anker-uebertragen,leser-anker-poser,ecran-p5}.test.js src/__tests__/gate-sweep.test.js <bancs des lots> > log 2>&1; echo $?`
   - puis seulement `grep -E "Test Files|Tests " log`.

   **UN VERDICT DE BANC SE NOMME AVEC LE LOT JOUÉ, PAS SEULEMENT AVEC SA TÊTE.** La suite
   RÉÉCRIT les artefacts qui servent de référence à d'autres bancs : vert et rouge
   dépendent donc de la COMPOSITION et de l'ORDRE du passage, pas de la seule tête.
   Mesuré le 15.10, et dans les DEUX sens, même machine, même `--no-file-parallelism` :
   · `imports-pass` et `leser-anker` ①③⑤ sont ROUGES dans des tranches mêlées et VERTS
     quand le dossier `lauf4` est joué seul — donc « symlinkSync EPERM / chemins Windows »
     est une cause INCOMPLÈTE pour ceux-là (`leser-anker` est vert dans la liste du train,
     mesuré au train 98 : 15 fichiers, 214 tests, 0 rouge) ;
   · `kontrollen`, `liens` et `leser-anker-poser` font l'inverse — verts en tranches,
     rouges sur le dossier seul, parce que la suite leur avait réécrit leur référence.
   Donc : un lot qui rend un chiffre nomme **sa liste**, et deux chiffres obtenus sur des
   listes différentes ne se comparent pas. Un BON porte la composition comme il porte
   `devant` et `derrière`.
   **ET LE COROLLAIRE EST LE PLUS DANGEREUX : UN BANC VERT SEULEMENT PARCE QU'UN AUTRE
   BANC A RÉÉCRIT SA RÉFÉRENCE NE MESURE RIEN.** C'est l'angle mort du parallélisme (train
   86) d'un étage plus haut : là c'était la concurrence, ici c'est l'ordre.

   LES BANCS DES LOTS, ET LA SEULE RÈGLE QUI LEUR MANQUAIT (15.10, deux alertes en
   une journée, aucune des deux n'a atteint le train) : UN BANC DE LOT QUI LIT UN
   ARTEFACT FABRIQUÉ NE SE JOUE QU'APRÈS L'ÉTAPE 4. Si l'étape 4 a été sautée, son
   rouge ne compte pas : il mesure la péremption de l'artefact, pas le code. Mesuré
   sur `joubar.test.js` ④ (péremption du 14.10, +2 jouables, régénération
   DÉTERMINISTE — deux passages rendent les quatre clefs comparées identiques) et
   sur `leser-anker-poser.test.js` ⑬ (une ancre posée par un lot, k16 110 → 111).
   ET LE LOT NE RÉGÉNÈRE PAS POUR SE SOIGNER : UN ARTEFACT N'EST COHÉRENT QU'À LA
   TÊTE DEPUIS LAQUELLE IL A ÉTÉ ENGENDRÉ. Régénéré depuis une branche de lot il
   n'efface pas la dérive, il en fabrique une plus grande ET il éteint le banc qui
   l'aurait dite : la branche de D2 aurait écrit 48 par-dessus 110, soit les poses
   de tous les lots du jour effacées dans le fichier d'un autre lot, banc VERT sur
   un faux. Le lot LAISSE le rouge et DÉCLARE son chiffre. Le train est la seule
   tête où la pose et l'artefact coïncident. Et si un lot rend cette clause VERTE
   depuis sa branche au moment du BON, demande-lui son chiffre avant de le croire.
7. `npm run build` si `src/` a bougé — et de toute façon avant la suite ENTIÈRE :
   sans `dist/`, trois essais du sol (`v10.oeil-sol-propre-port-libre.test.js`, n436)
   sont de FAUX rouges. Le crochet de démarrage le bâtit désormais (15.10).
8. SEULEMENT si les deux portes ET le banc sont à 0 : `git add -A docs`, commit, puis
   `git push origin HEAD:v2-socle`. Refais un `fetch` juste avant ; si le socle a bougé,
   reconstruis le train sur la nouvelle tête et rejoue.

## Le message du train
Il porte, en peu de lignes :
- les branches fusionnées et leur tête, les branches exclues et leur motif ;
- le code de chaque étape de la chaîne, les deux portes et le banc (code nu, nombre
  d'essais) ;
- les rouges qui restent et leur propriétaire ;
- le thermomètre en TRIPLET : `JOUBAR <n>/<total> (<%>) ; tête : ce commit (socle mesuré
  <hash>) ; instrument scripts/v10/lauf4/joubar.mjs` ;
- « PRODUCTION : au guichet, sur l'ordre de le propriétaire seul. »

## Économie
- Ne jamais afficher un JSON fabriqué entier : une ligne par `tail -1` ou `node -e`.
- La suite complète n'est pas ton travail. C'est celui de l'assistante de contrôle, aux
  jalons.
