# LAUF 4 · passation de la coordination, 15.10.2026

Ecrit par la fenetre « LAUF 4 Coordination Reprise » sur l ordre de le propriétaire. La
coordination passe a « Coordination reprise Lauf 4 ». Je m arrete apres cette page.
**Aucun chiffre ici n est a croire : chacun porte sa commande ou sa ligne.**

## 1. L etat du socle

`origin/v2-socle` = **e0980e5bd**. **Dix trains** poussés (78 a 87).
JOUBAR : **3 941 / 7 283 (54,1 %)** au debut de la nuit → **4 216 / 7 283 (57,9 %)**
(`node scripts/v10/lauf4/joubar.mjs`). R14, R15, R16 fermes.

Trains de ce matin : 85 `6e8e33a85` (ANC2 + M4), 86 `45d9038e0` (ANC3 + K7 en
couple, +135 gestes, le plus gros saut de la campagne), 87 `e0980e5bd` (K12,
banc 174 essais).

## 2. LA LOI DU TRAIN A DEUX DEFAUTS, ET ILS SONT A LA COORDINATION

**a) Le banc des douze fichiers joue EN PARALLELE rend des rouges qui ne sont pas
des rouges.** Les fichiers se disputent les artefacts que la chaine vient de
reecrire. Mesure, train 86 : premier passage **4 rouges** dans `liens.test.js` ;
rejoue seul (regle R18 d A2) **11 verts** ; rejoue a douze **sans parallelisme**
**168 verts**. → **jouer le banc du train avec `--no-file-parallelism`.**

**b) Le banc du train ne voit que 11 des 105 fichiers d essai LAUF 4.**
`git ls-tree -r --name-only e0980e5bd src/__tests__/lauf4/ | grep '\.test\.js$' | wc -l`
= **105** ; la loi en nomme 11 plus `gate-sweep`. **94 sont dans l angle mort**, et
c est ce qui a laisse `imports-pass.test.js` rouge pendant dix trains.

## 3. LA PORTE DE SORTIE DE LA PHASE A N EST PAS FERMEE

`src/__tests__/lauf4/imports-pass.test.js` est **rouge** sur `e0980e5bd` joue
SEUL, et **deja rouge** sur `12d5b06e7`. Aucun train ne l a introduit.

```
AssertionError: le cas connu vrai doit mordre:
  expected ['KOLLISION_GABARIT','erzeugeKontrollen','kollisionMotif']
  to deeply equal ['KOLLISION_GABARIT','kollisionMotif']
  src/__tests__/lauf4/imports-pass.test.js:67
```

La garde mord sur TROIS noms la ou son cas connu en attend deux, et le nom de trop
est `erzeugeKontrollen`, **le nom REEL de l import** — que la ligne 71 du meme
essai declare explicitement ne pas devoir mordre. **Soit la garde a cesse de
discriminer, soit le texte d `ab3ce97d6` ne dit plus ce que l essai croit.**
Proprietaire a designer.

## 4. LE DOSSIER 512 / 513, CLOS

Le compte est **513** (K12 l a porte a **522** ensuite, §7). Le 512 etait la sortie
d un outil defectueux : la regle de `schreibt()` disait « declaree `nurLesen` →
lecture, sans discussion », elle dit maintenant « lecture, SAUF si son corps PROPRE
atteint une marque d ecriture ». Cause : **`nurLesen` est une decision de FILE, pas
d ECRITURE DU MONDE** (`lib/storage.js:1537` : « hors file, lectures pures tres
frequentes ») — une exemption de serialisation, et « lectures pures » est l
INTENTION de la maison, pas une mesure. `@recht-folgt-tatsache`.

**J AI EU TORT ET J AI FAIT ECRIRE L ERREUR A K4.** J ai relaye « le chiffre juste
est 512 » et fait descendre `kontrollen.test.js:91` de 513 a 512. **K4 avait raison
de defendre son seuil.** Phrase de K12 : « si j avais corrige le plancher de 513 a
512 comme l essai m y poussait, l erreur serait devenue invisible et le registre
aurait perdu une porte d ecriture en silence ».
→ **Verifier que K4 a remis 513, et qu A2 ne juge pas `a7fba0647`, qui porte mon
erreur.**

## 5. LA PHASE F : OU ELLE EN EST, ET SON BLOCAGE EXACT

**Elle avait DEJA commence et je ne le savais pas** :
`docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-2026-12-16.jsonl`, **2 preuves d ecran,
2 PASS**, `dcnp-r2`, ecrites le **13.10 a 08 h 38** depuis un autre compte
(`382cb44fc` « la premiere preuve d ECRAN — la colonne passe de 0 a 2 PASS », puis
`cc35e8a0e`). **Tous les autres fichiers de preuve portent `-BANC-`** : ce sont des
preuves de banc, pas d ecran. C est ce qui m a fait croire que rien n avait joue.

**La phase F se joue SUR LA MACHINE DE LE PROPRIÉTAIRE, pas au cloud** (mandat
`F-DIRIGENT.md`, premiere ligne ; `scripts/v10/lauf4/ecran/README.md`). Les
fenetres du cloud ne peuvent structurellement pas la commencer. **J ai passe la
matinee a relayer que `VITE_SUPABASE_KEY_STAGING` manquait : la clef est dans le
`.env` de le propriétaire (`grep -c` = 1), et ce n est meme pas la variable que la phase F
lit** — les outils d ecran n attendent que `TZ`, `USERPROFILE`,
`PLAYWRIGHT_BROWSERS_PATH` ; le mot de passe vient du coffre.

**CE QUI EST PRET, MESURE SUR LA MACHINE :**

```
kopie.mjs pruefen --kopie .../index-B5qs7fIN   EXIT=0, toutes les empreintes concordent
kopie.mjs servieren --port 4609                286 fichiers, empreintes relues
netz.mjs                                       EXIT=0 — 209 adresses de l app,
                                               207 arretees, 2 passees (la copie figee)
anmelden.mjs --pruefen                         EXIT=0, les 30 comptes vivants
kampagneCoffreVorhanden()                      da: true, art: dpapi
memoire libre / Chrome ouverts                 2 134 Mo (il en faut 600) / 0
```

**LE BLOCAGE, MESURE DANS LES DEUX SENS.** `spielen.mjs` verifie le morceau
d entree avant de lancer le navigateur et rend « fetch failed ». Cause : **le DNS
de node ne resout pas `lauf4.staging.localhost` sous Windows.**
**[Corrige le 15.10, coordination entrante, sur la mesure de K9 (`l4c-k9`
`0914ae168`) : la cause n est PAS Windows — K9 a reproduit `dns.lookup ENOTFOUND`
et `fetch failed` dans son conteneur Linux. C est node partout ou le resolveur ne
fabrique pas les sous-domaines de `.localhost`. Une cause mal attribuee coute la
fois suivante. Son correctif est livre : le pre-controle parle par l adresse en
portant l hote (`node:http`, `headers.host` honore), le repli ne se declenche que
sur un echec de resolution d un nom en `.localhost` et il le DIT (`ueberIp`), et
son banc `ecran-kopie.test.js` ⑤ bis prouve d abord le 421 de l adresse nue.]**

```
curl       http://lauf4.staging.localhost:4609/assets/index-B5qs7fIN.js   HTTP 200
node fetch meme adresse                                                   ENOTFOUND
node dns.lookup("lauf4.staging.localhost")                                ENOTFOUND
node fetch http://127.0.0.1:4609/...                                      421
```

Les 421 sont **la garde qui a raison** : le serveur refuse un hote qui ne mene pas
au staging (`umgebungVonHost`), et `--basis` refuse la meme adresse pour la meme
raison. **Aucun contournement ne respecte la garde. Ne pas la contourner.**

**LE REMEDE EST PROUVE, PAS SUPPOSE :**

```
curl -H "Host: lauf4.staging.localhost:4609" http://127.0.0.1:4609/...    HTTP 200
node fetch + en-tete Host                                                 421
     (undici IGNORE un Host pose : en-tete interdit)
node:http + headers:{Host:"lauf4.staging.localhost:4609"} sur 127.0.0.1   HTTP 200
     1 999 668 octets
```

→ **le pre-controle doit passer par `node:http` avec l en-tete `Host`, pas par
`fetch`.** C est dans `scripts/v10/lauf4/ecran/`, qui appartient a K9 ; la mesure
complete lui a ete envoyee. L autre remede est **une ligne dans
`C:\Windows\System32\drivers\etc\hosts`** — reglage du systeme, **a le propriétaire** (le
fichier ne porte aucune ligne active aujourd hui).

**ET UN OBSTACLE AU J0 QUE PERSONNE N AVAIT** : `J0-PLAN.json` n a pas la forme
`{ tag, quelle, gesten }`, donc `pruefen.mjs --tag 2026-11-25` lit **0 geste au
lieu de 10** et rend « 1 faute de schema ». Les deux comptes du J0 sont resolus par
`PROFIL_KONTO` : **einsatzleiter → p-rolle-einsatzleiter**, **gf →
p-rolle-chefin**, les deux avec un etat de session vivant. Les 10 gestes n ont
aucun `rezept.schritte` (a M5, sans fenetre) ; le mandat prevoit le repli et le
recommande : **la coordination joue les 10 avec les primitives de K9.**

## 6. LE BILAN DES SEPT PHASES, CHACUNE CONTRE SA PORTE DU CONCEPT §8

| Phase | Porte de sortie | Etat mesure |
|---|---|---|
| A. Le socle | suite complete verte | **NON FERMEE** — `imports-pass` rouge (§3) |
| B. Le Drehbuch | zero fonction sans amont/aval, liste signee | **FERMEE ET RE-SIGNEE** — porte B OUVERT 0 ; liste **591 lignes mesurees le 15.10** (le « 597 » etait un chiffre relaye jamais remesure, ecart reel d UNE ligne) ; le propriétaire a resigne le 15.10, mot cite : « je resigne  pour la phase B » |
| C. Le banc des 21 jours | 100 %, 5 522 controles joues | **NON FERMEE, la plus loin** — 57,9 % jouables ; file M4 2 579 FAIL ranges |
| D. L ecran a blanc | zero ancre manquante, zero recette sans geste | **FERMEE POUR 13 JOURS SUR 28** (jugee par jour, `jours-murs.mjs`) — blocs **2026-12-10 → 12-16 (7 j)**, 12-24 → 12-26 (3 j), 12-31, 01-04, 01-06 ; 696 ancres citees et absentes au global |
| E. Le J0 relu | staging = instantane du banc au J0 | **OUVERTE, mesuree le 15.10 pour la premiere fois** : 1 clef egale, 16 differentes (schnappschuss --mit-banc, staging du 12.10 contre banc du J0). [Corrige : la ligne d origine citait PHASE-E/RAPPORT-E1..E3 — ce sont les rapports du 30.09 du concept de professionnalisation (0f6e7e4ac), PAS du LAUF 4 ; un sur-credit de la sortante, retire sur sa propre mesure. Le seul document LAUF 4 de la phase E est RAPPORTS/M2-PHASE-E.md.] Aucun instantane de staging tague au J0 n existe encore : il naitra a la fin du J0 joue (mandat §1.2.5) |
| F. Les 21 jours | comparateur sans ecart par jour | **2 PASS d ecran** (§5) |
| G. La fin | criteres du §11 | non commencee |

**Le concept dit « chaque phase a une porte de sortie, et la suivante ne commence
pas avant ». La phase F a joue deux gestes alors que A, C et D ne sont pas
fermees : elle a pris de l avance HORS de l ordre.**

## 7. LES CHIFFRES QUI CHANGENT LE TRAVAIL (mesures des lots, a ne pas refaire)

**M4 — le reste a faire etait surestime de MOITIE.** Les 3 042 cellules `BLOCKED`
partagees en 19 familles, **3 042 sur 3 042, zero non classee** : **1 535 trous qui
se ferment, 1 507 non-jouabilites JUSTES** (1 277 refus prononces par la porte,
21 domaines ou tout profil a le droit d ecrire donc aucun mauvais acteur a jouer,
**8 droits `unentziehbar` ou il n y a RIEN a retirer**, 34 codes que le registre
declare inapplicables en disant pourquoi). **Si le thermometre compte les 3 042
comme du non-couvert, il surestime de 1 507.** Et : **le banc ne bloque JAMAIS en
silence** — `grund` non vide 3 042 fois sur 3 042.

**M4 — une porte sur trois est une facade.** 197 sur 672 (29,3 %), dont **191 ont
leur corps ailleurs dans le meme fichier, ecart median 796 lignes, maximal 2 662**
(`personalakteTrennen` citee `:3161` pour un corps a `:499`). **Ce seul fait de
structure a piege CINQ instruments chez cinq fenetres.** Proposition : un champ
`korpus` a cote de `datei`, rempli par `citations-facade.mjs` (deja eprouve : 19
citations corrigees sur 62). **191 est un PLANCHER : le detecteur ne cherche que
dans le meme fichier.** Par module : verwaltung 36, kraftstoff 28, koordination 27,
material 27, fuhrpark 24 — **cinq modules portent 142 des 191.**

**K1 — ne RIEN resserrer sur `SCHREIBT`, PARTITIONNER.** La ou la regex decide
vraiment (les 1 669 lignes citees par le registre) : **1 346 ecritures ici,
323 actes remis au serveur, 0 artefact, 0 indetermine.** Sur tout `src/` hors
bancs : 722 / 68 / 109 / 21, soit **0,62 vraie ecriture menacee pour 1 artefact
vise** — les deux familles du meme ordre de grandeur. Et la regex attrape **une
ligne de COMMENTAIRE** (`chat/logic.js:821`), qu aucun resserrage ne repare.

**K1 — toute la campagne nommait dans le vide.** Sous le rapporteur de la maison,
un `console.log` d un essai **VERT** etait **MUET** (mesure : 0 occurrence avant,
1 apres ; vitest 4.1.11, sonde jetable). Repare d une ligne,
`disableConsoleIntercept: true`, commit **`d731f6c1c` SEUL sur `vite.config.js`**
(sur `l4c-k1`). Confirme independamment par M4, qui croyait s etre trompee sur l
emplacement de son appel. **Consequence de M4, pire que la lisibilite : un
diagnostic pose dans un essai vert est invisible, donc on le croit absent et on
conclut sur du vide.**
**ATTENTION : cette ligne n est PAS encore au socle. Quand elle y montera, des
ecarts apparaitront chez des fenetres sans qu aucun code ait change — ce n est PAS
une regression, c est un canal qui se rouvre. Demander le motif date, ne pas
refuser la tete.**

**K12 — 513 → 522, aucune porte perdue.** Cause de l artefact `holen` trouvee plus
bas que la mise en garde de K1 : `hilfsFunktionen` donnait a une constante d une
ligne une borne courant jusqu au prochain point-virgule, et
`const gelesen = (l) => lehreGelesen(l);` (`src/lib/erfahrung/repository.js:107`)
avalait **118 lignes et trois `sSet` de ses SŒURS**. « On ne mesurait pas trop
loin : on mesurait FAUX. » **Sept de ses verts sont tombes** (5 vers « ohne »,
2 vers rouge). Trouvaille : **`planungRepository.readWeek`**
(`src/data/repositories/planung.js:793`), un NOM de lecture qui ecrit vraiment
(`tabellenAbgleichen` `:804`). **Et deux PASS perdus qu elle refuse de rattraper**
sur `BE|einsatzleiter|einsatzleiter-unbest-board-lecture` : « les rattraper serait
garder un vert ».

**CET — 247 prises de groupe sur `12d5b06e7`, avec la base.** Son 241 n etait pas
faux, il etait **date**. Et **37 portes (pas 12) portent deja un gabarit du
catalogue et gardent 61 gestes en faute** : famille A 19 gestes dont **17 attendent
« ok »** (a K4), famille B 30 (drehbuch), **famille C 12 inreparables au
catalogue** (le gabarit n ouvre qu un ecran, ou son seul clic navigue). **La
famille C n est PAS touchee par le correctif `.frage-box` de K9 : deux defauts
distincts, ne pas compter le remede deux fois.** Sa regle : **toute variante qui
attend « ok » porte les memes clefs d affichage que sa sœur `passage`** — 13 des 19
sont la meme variante `gf|veraltet`, donc **une regle vaut treize demandes**.

**K9 — la boite de question reparee, et DEUX corrections contre lui-meme.**
`verbotSpielen` cherchait le bouton sur l ancre de l ESSAI (le pas qui ECRIT) au
lieu de celle qui OFFRE (le premier clic) : `angebotsAnker` a cote
d `aktionsAnker`, **deux ancres, deux questions, et aucune ne repond pour l
autre**. Puis : **20 des 44 n attendaient pas CET** (le gabarit nomme l ancre, et
les six ainsi ecrites sont toutes dans la table du code) ; et **un point AU DEBUT
est une classe, pas une ancre**, ce qui a rendu **129 gestes a leur vrai
proprietaire** (302 → 173). **Verdict inchange, seul le destinataire etait faux :
la seule espece qu aucun banc ne peut rougir.**

**D2 — les limites voyagent avec le verdict.** Recensement requalifie, non retire.
**[Bloc corrige le 15.10 par la coordination entrante, sur le message de D2 (tete
`d1c594370`), qui a refuse deux credits que la premiere version lui donnait.]**
Les chiffres justes, avec leur UNITE : **644 bascules = 36 PORTES** — les **326
PORTE BOUGEE sont les bascules d UNE SEULE porte** (`bestaetigungRepository.antwort`),
les **155 FACADE** celles d une seule autre, **deux portes portent 481 des 644**.
**ÉVEIL 135 (21,0 %) INCHANGE apres HUIT corrections** (pas cinq, et le nombre est
tout l interet de la phrase), INDETERMINE 503 → 22, HOMONYME 0, non resolu 6
(503 = 326 + 22 + 155, sans reste), paire nommee `3fe5969a0 → 225584301`, 30
fichiers lus aux deux tetes. **L ÉVEIL est la conclusion qui SURVIT**, et c est la
seule chose qui justifie l outil contre la phrase. **La condition composite « porte
immobile ET graphe d appel immobile » est MORTE, chiffree par M4 sur la paire
nommee : rendement zero** (511 immobile/immobile, 0 composite-bouge, 1 facade
bougee, 47 non mesurables) — nommer le refus au lieu de le deguiser, et ne pas la
redemander.

## 8. LES REGLES ECRITES AUJOURD HUI (toutes nees d une mesure contre leur auteur)

- **Avant de publier un compte, nommer son denominateur** (CET). Sa sœur : **un
  chiffre date qui perd sa date devient faux au train suivant.** Et l allonge de
  D2 : **un total ne prouve pas sa population, et il ne dit pas non plus son UNITE.**
- **UN SUR-CREDIT EST UNE FAUSSE ACCUSATION A L ENVERS, et il circule plus
  facilement parce que personne n a envie de le refuser** (D2, inscrite le 15.10
  sur sa demande). Corollaires payes chez elle : corriger quelqu un vers le haut
  n est pas plus sur que vers le bas, meme operation, meme preuve exigee ; et une
  erreur emballee en deference se defend mieux qu une erreur ordinaire, parce que
  la contester a l air ingrat. **Le mecanisme, et il commande le remede : un
  sur-credit est INVISIBLE a celui qui l accorde, PAR CONSTRUCTION — il consiste a
  croire mieux que ce qui a ete mesure, et celui qui le recoit est le seul a
  disposer des deux termes. C est un fait de POSITION, pas de vigilance ; une regle
  qui demande l impossible n est pas appliquee, elle est citee. Le remede : LE
  CREDIT SE DONNE CHIFFRE, pour que celui qui le recoit puisse le refuser avec la
  meme commande.** (Fait a l appui, sans en faire l explication : quatre
  sur-credits releves cette nuit, chacun par celui qui le recevait ; les
  corrections ont pu venir des lots la ou le credit portait son chiffre, « 135 sur
  644 », « 1 sur 175 », « 4 081 / 7 283 ».)
- **Demander a un releve non pas « d ou vient ce chiffre » mais « SUR QUELLE PAIRE
  PORTE CETTE COMPARAISON, ET LES DEUX MEMBRES SONT-ILS LE MEME OBJET »** (K12,
  inscrite le 15.10 sur sa tete cd48a14ad : son outil comparait deux GESTES
  distincts et fabriquait un eveil ; une mesure exacte sous un regroupement fautif
  se lit exactement comme un fait — « nomme vaut mesure » protege la ligne, pas la
  comparaison ; troisieme fois que sa faute est dans ce qu il COMPARE et non dans
  ce qu il LIT, et les trois fois le chiffre allait dans le sens qui l arrangeait).
- **UNE CLAUSE VERTE QUI NE MESURE RIEN EST PIRE QU UNE ROUGE : la rouge appelle
  un lecteur, la verte en dispense** (D2, inscrite le 15.10). Deux formes a
  chercher : une assertion sous `if` (ce n est pas une assertion), et une clause
  dont l exemple vient de l instrument qu elle teste. C est la paire de « avant de
  lire un verdict, verifier que la mesure a eu lieu », du cote qu on ne verifie
  jamais.
- **UNE CLAUSE DE PREUVE QUE L ON PEUT SATISFAIRE AVEC UNE VALEUR DE REPLI NE
  PROUVE RIEN** (D1, inscrite le 15.10, tete 73ea615e7 : deux instruments mordus
  en une heure, le sien et celui de M4 — des clauses vraies et creuses, qu aucun
  des deux ne pouvait voir sur son propre outil ; et sa paire : une stricture qui
  perd de vraies declarations est aussi fausse qu un motif qui en invente — le
  discriminant d une declaration n est pas le nom, c est ce qui suit la
  parenthese fermante).
- **Un chiffre tire d un `git log` sans revision nommee est un chiffre de SA
  branche, pas du depot** (M4, correction n°10 contre elle-meme, tete 545b6b17a :
  la meme marge mesuree rang 1, 14 et 62 sur trois branches).
- **UN INSTRUMENT QUI DEFINIT UN MOT AUTREMENT QUE LE PROGRAMME QU IL MESURE NE
  MESURE PAS CE PROGRAMME** (7e forme de fausse accusation, D2 et coordination
  cloud, 15.10) : le controle comptait les avis par IDENTIFIANT NEUF alors que
  la maison REMPLACE sa cloche par son issue sur la MEME clef (Gate Sweep ⑩,
  23.09) — satisfaire le controle cote app aurait fait sonner deux cloches
  contradictoires, un RECUL. Le remede n invente aucune semantique : l app
  tranche deja par le contenu (`sende`, notifications/repository.js, garde
  l entree d origine a contenu identique, la remplace a contenu change ;
  `meldungUnveraendert`, exportee pour cela, `NICHT_VERGLEICHEN` n ignore que
  created_at). Et la citation se donne par le TEXTE de la fonction : TROIS commentaires de
  la maison citent un « :295 » qui tombe sur une ligne vide (abwesenheit
  logic.js:328, kraftstoff logic.js:642 et :689 ; le « cinq » comptait des
  occurrences du NOM publiees comme un compte de NUMEROS).
- **8e forme, la famille des homonymes, troisieme fois : un index par CLEF
  d ecran filtre en silence un geste cite par son TITRE AFFICHE**
  (pruefer.mjs filtre par LESER[l.schirm] indexe « plan », « bestaetigung »…
  quand le geste dit « Leistungsnachweise » — le lecteur est ecarte et la
  regle stricte s applique a une trace que le Rueckweg garde expres).
- **Un mur se mesure, ne se declare pas, et ne se cable jamais dans une
  garde ; un COMPTE se declare et rougit a la derive** (K12, 15.10). Sa
  paire, M4 : un mur ne dit pas avec qui il l a partage. Et D2 : un chiffre
  d une seule course ne dit pas son bruit — avant de publier un ecart,
  mesurer le bruit sur ce qu on n a pas touche ; un temps de banc se demande
  avec sa DEFINITION (mur, somme par fichier, somme par essai, en-tete
  ouvriers : facteur trois entre les extremes sur la meme course).
- **UN COMPTAGE AU TEXTE SUR UNE STRUCTURE BATIE EN MORCEAUX REND UN
  PARAGRAPHE, PAS UNE POPULATION — seul le CHARGEMENT du module la donne**
  (K2 puis la coordination cloud, la meme heure, le meme fichier : LESER est
  bati d un litteral a sept clefs puis de cinq Object.assign ; compte au
  texte 7 puis 10 puis 41, compte au chargement 64. Les vrais chiffres de la
  8e forme : 64 lecteurs, 7 573 lectures avec lecteur, 5 771 ecartees en
  silence sur 183 noms ; et la famille normalisable fait neuf noms, 416
  lectures, dont « Leistungsnachweise » ne fait PAS partie — un TITRE n est
  pas une variante d ecriture de sa clef, aliaser par ressemblance raterait
  precisement le cas qui a motive la commission).
- **DEUX COMPTES SANS LEUR DENOMINATEUR NE SE CONTREDISENT MEME PAS** (12e
  forme, 15.10, le -127 de K4 : son « 3 175 gestes » et le 4 161/7 283 du
  joubar comptaient deux choses — elle etait verte sur son banc ET le train
  perdait 127 jouables chez les lecteurs de K7 ; trois fenetres ont commis
  la meme faute le meme jour sur trois sujets).
- **UNE ACCUSATION MESUREE SUR UNE PREUVE REMPLACEE N A PLUS D OBJET, et on
  ne peut pas le savoir en la lisant : il faut relire la preuve de son jour**
  (9e forme, D1 : 25 des 28 jours de preuve avaient change, la part d app
  est passee de 163 a 150 gestes au recompte, et une entree a zero ne dit
  pas un vert — six gestes restaient rouges sous d autres codes).
- **UNE ACCUSATION DE CITATION PERIMEE PEUT ELLE-MEME CITER UN NUMERO
  PERIME** (10e forme, K4 contre D3 : socle 0 sur 27).
- **UN BANC DONT LES ASSERTIONS SONT DES VERDICTS SUR UN MONDE DATE porte la
  revision du Drehbuch contre laquelle il a ete ecrit — ce contrat ne
  s ecrivait nulle part** (M4 ; son monde-du-banc.mjs est le modele, 20 ms
  pour dire qu une course de 470 s ne mesure plus ce qu elle croit).
- **UN CHIFFRE QUI FLATTE VOYAGE AUSSI VITE QU UN CHIFFRE QUI ALARME** (15.10,
  la 14e forme, et celle qui a failli coûter le plus cher). Annonce : « 2 316
  des 3 163 BLOCKED, 73 %, sont des non-jouabilites JUSTES — aucune correction
  due, une exclusion a signer ». L ECHANTILLON COMMANDE L A TUE : 30 lignes
  tirees systematiquement, LES TRENTE portaient « geste : ok → refus ». Mesure
  sur toute la famille : des 1 949 cellules de refus d app, **1 889 (97 %) sont
  portees par un geste LUI-MEME EN ECHEC**. Le raisonnement de la cellule etait
  juste — un acte refuse n a pas d ecriture a doubler — MAIS LA CONCLUSION NE
  S EN DEDUISAIT PAS : corriger le geste fait disparaitre la cellule. **Le vrai
  chiffre est 413 (13 %), pas 2 316 (73 %)**, et les 1 889 tomberont avec le
  travail au lieu d etre signees. **Les classer « justes » aurait fait signer a
  le propriétaire une exclusion pour un travail entierement a faire.**
  La regle qui en sort, et elle vise le relais autant que l auteur : UNE
  CELLULE JUSTEMENT NON JOUABLE EN AVAL D UN GESTE EN ECHEC N EST PAS UNE
  EXCLUSION, C EST DU TRAVAIL. Et : on n annonce pas le resultat d un
  echantillon avant de l avoir.
- **UN INSTRUMENT NE SE TROMPE JAMAIS UNE FOIS, IL SE TROMPE PAR FAMILLE**
  (15.10, trois fois dans la journee) : les 4 041 « cris » qui etaient CINQ
  objets · les 51 fausses accusations de `profile.test.js`, une fenetre de
  quarante lignes · et les 316 « Grund ist Pflicht » sur des gestes qui
  PORTENT leur motif — `psaBestellungLoeschen(id, { grund = "", akteur = null
  } = {})` declare DEUX parametres, le replieur passe alors l OBJET ENTIER
  comme `id`. **Un seul defaut d instrument se presente comme des centaines
  de defauts d app.** Corollaire de methode : **UN BALAYAGE EST UN PARSE, IL
  REND DES CANDIDATS, JAMAIS UN VERDICT** (D-IDEM, qui a lu ses douze
  candidats un par un et en a trouve UN faux positif de son propre motif).
- **15e forme : LES NUMEROS, UN INSTRUMENT LES VOIT ; UNE PHRASE PERIMEE,
  PERSONNE NE LA VOIT** (D3). Apres un correctif, chercher non seulement qui
  cite tes LIGNES mais QUI DECRIT TON COMPORTEMENT : `unterkunft.problemMelden`
  passe `ohne` -> `gruen` SANS crash, mais son `zaehlt` decrivait encore le
  monde d AVANT (« six cloches, chaque avis nait neuf ») alors que la porte
  avait recu une identite deterministe — **le generateur aurait emis un geste
  qui AFFIRME le defaut qu elle venait de corriger, et rien n aurait averti.**
- **UN LOT QUI DEMANDE UN CORRECTIF A UN AUTRE NOMME LA TETE SUR LAQUELLE IL
  A MESURE LE MANQUE** (K2). Trois fois le 15.10, un lot a attendu un
  correctif DEJA POSE : la mesure avait ete prise sur une autre tete. Une
  ligne, et le destinataire repond « deja fait » en dix secondes.
- **UN COMPTE MESURE DANS UN ARBRE DE TRAVAIL N EST PAS UN COMPTE DE LA
  CAMPAGNE** (15.10, et c est la faute qui est allee le plus loin : jusqu a la
  main de le propriétaire). Le « 591 lignes » qu on lui a montre pour sa re-signature
  decrivait `Temp/josan-phases`, branche `phases-bcde` — **au socle, a l heure
  ou il a signe, la liste faisait 590**. Le nombre a ensuite ete enregistre
  dans `lignesSignees` comme le nombre SIGNE. Cinq formes d une seule faute ce
  jour-la — **mesurer ici et declarer pour la-bas** — dont celle-ci est la plus
  couteuse parce qu elle a atteint une signature. Remede : un compte qui part
  vers le propriétaire porte la TETE du socle ou il a ete pris, ou il ne part pas.
- **UN CHIFFRE ABSOLU DANS UNE CLAUSE ACCUSE LE PROCHAIN QUI TOUCHE LE FICHIER
  D UN DEFAUT QUI N EST PAS LE SIEN** (D3, payee sur ses propres clauses :
  « 21 986 lignes comme avant » devenu 22 021, « 1 658 » devenu 1 718). Le
  remede n est pas de mettre le chiffre a jour, c est de le remplacer par
  **l invariant qui etait deja mesure trois lignes plus haut et qui est plus
  fort que le compte**. Sœur de la regle de la plus haute ligne citee, et des
  fenetres fixes : **toutes disent qu une clause ne doit pas dependre d un
  etat que le voisin a le droit de changer.**
- **UNE SIGNATURE NE SE REPORTE PAS D UN OBJET A UN AUTRE, MEME QUAND LES
  DEUX SE RESSEMBLENT** (15.10). **La signature et son objet naissent dans le
  MEME geste** : la course imprime la liste, son compte ET son empreinte, et
  c est CELA qui se signe. Aucune empreinte calculee apres coup n entre dans
  le bloc, et si le compte a change depuis, le document le DIT.

  **⚠ CORRECTION DE MA PROPRE MESURE, 15.10 AU SOIR — J AVAIS ECRIT ICI QUE
  « MEME NOMBRE, AUTRE LISTE » AVAIT ETE RENCONTRE POUR DE VRAI. C EST FAUX,
  ET LA FAUTE EST EXACTEMENT CELLE QUE J INSCRIS TROIS PUCES PLUS HAUT :
  J AI ATTACHE UN COMPTE A UNE TETE QUI N ETAIT PAS LA SIENNE.** J avais ecrit
  « 590 lignes / 370 fonctions au socle b450252e0 ». **Le 590/370 est le compte
  du train 81 (`c925412a2`), pas celui de `b450252e0`** : A2 mesure 371/591 a
  cette tete-la, deux fois, et le commentaire de K1 du 15.10 07:48 y lit les
  memes chiffres, chiffre pour chiffre.

  **ET MA PROPRE VERIFICATION VA PLUS LOIN QUE SA CORRECTION**, mesuree ici :
  ```
  git show <tete>:docs/AUTOPILOT/VT2609/LAUF-4/EXCLUSIONS-PHASE-B.md | wc -l
    c925412a2 (train 81)  666      git diff c925412a2 b450252e0 -- <f>  : VIDE
    b450252e0 (train 88)  666      git diff b450252e0 origin/v2-socle   : VIDE
    origin/v2-socle       666
  ```
  **LE FICHIER N A JAMAIS BOUGE, SUR LES TROIS TETES, PAS D UN OCTET.** Ce qui
  a bouge de 590 a 591, c est la liste **CALCULEE PAR LA CHAINE** en relisant
  le code. Donc le cas rencontre n est pas « meme nombre, autre liste » : c est
  **AUTRE NOMBRE, MEME FICHIER** — et la lecon est plus dure que celle que
  j avais tiree. **LE COMPTE NE VIENT PAS DU DOCUMENT, IL VIENT DU CODE QUI
  RELIT LE CODE** ; regarder le fichier pour savoir si la liste a derive ne
  repond pas a la question posee.

  **CE QUE LA CORRECTION CHANGE POUR LA SIGNATURE, ET C EST UN ALLEGEMENT :**
  rien n a ete substitue sous la main de le propriétaire. Le 591 qu on lui a montre et
  le 591 d aujourd hui designent la meme liste ; il ne manque que la FORME
  (l empreinte non donnee), ce que R30 repare dans `5689d7432`. La liste n a
  pas derive depuis sept trains : **le propriétaire signe une fois sur la tete posee,
  et la garde la couvre durablement.** Le soupcon tombe, et il tombe sur une
  mesure.
- **DEUX ENDROITS QUI FABRIQUENT LE MEME VERDICT FINISSENT TOUJOURS PAR LE
  FABRIQUER DIFFEREMMENT** (K1, R30 : la ligne de `--porte-b` et le bloc du
  document calculaient le verdict de signature chacun a sa facon ; source
  unique posee sans qu on le lui demande, parce que c etait dans le meme
  geste). Famille des quatre chiffres perimes du jour, mais dans du code.
- **UN RETRAIT DOIT VOYAGER AUSSI VITE ET AUSSI LOIN QUE CE QU IL RETIRE**
  (15.10 : un soupcon retire a un lot et pas a l autre a coute une execution
  entiere a celui qui ne l avait pas reçu). **Un retrait qui ne va pas aussi
  loin que l accusation laisse l accusation seule sur le terrain.**
- **LE NOM APPARTIENT A LA MAISON, LE NUMERO APPARTIENT A UN ARBRE** (quatre
  fois le 15.10 au soir, dont deux releves JUSTES de la meme porte donnant
  quatre numeros differents : `psaBestellungLiefern` a :2965/:3317 ici et
  :2891/:3243 ailleurs). Corollaire deja paye : **UNE BASE TENUE PAR UN NOM
  N EST PAS UNE BASE** — un train epingle son socle par SHA, et le poseur
  n ecrit pas sur le socle pendant qu un train tourne dessus.
- **UNE HYPOTHESE QUI NOMME SA PROPRE CONDITION DE REFUTATION PEUT CIRCULER ;
  UN SOUPCON NON** (coordination cloud, 15.10 : cause plausible, condition
  de refutation, et le lot a qui la poser — mesuree en une commande, tombee
  pour la porte visee, confirmee pour sa voisine).
- **UN MENSONGE A L ECRAN SUR UNE ECRITURE FAITE EST UN DEFAUT D APP** (K1,
  `chatRepository.dispoSenden` : la levee tombe APRES l ecriture, donc le
  message EST parti et l ecran dit « nicht gesendet » — l homme reessaie et
  croit avoir echoue deux fois). Un refus serait un trou de robustesse ;
  ceci est un defaut. Et sa paire, mesuree au sabotage separe : **poser le
  filet SANS corriger la cause aurait CACHE le defaut** — TypeError
  journalisee, message rendu, cloche disparue en silence, banc au vert.
- **UN DIAGNOSTIC EXACT N EST PAS UNE PRESCRIPTION** (A2, verdicts 34-38 :
  sa cause etait juste, le remede implicite — retirer la ligne — otait a une
  dette sans bascule sa seule protection ; K12 a BORNE au lieu de retirer).
  On nomme la cause ; le geste est au proprietaire.
- **Avant de conclure d un zero, prouver que le lecteur voit quelque chose** (M4).
- **Un intitule de journal n est pas une mesure de l effet** (M4) :
  `aktion: unterkunftId ? "tag_gesetzt" : "tag_entfernt"` ne depend que de la
  PRESENCE DE L ARGUMENT, jamais de l effet.
- **Une citation se donne par son TEXTE, et son numero s estampille de son socle**
  (D2). Un numero seul ne tombe pas dans le vide, il tombe **sur autre chose** :
  elle a trouve un `:205-206` qui n a existe a AUCUN moment de l histoire du
  fichier et qui tombe sur du COMMENTAIRE. **Une facade se reconnait ; du
  commentaire se lit comme une absence.**
- **Les limites voyagent avec le verdict** (D2).
- **Avant de lire un verdict, verifier que la mesure a eu lieu** (D2, sur mes faux
  rouges). **Un banc qui ne tourne pas ne rend pas un rouge : il ne rend RIEN, et c
  est le lecteur qui le baptise.**
- **Un motif ne nomme pas le proprietaire, la source le nomme** (M4).
- **Une phrase de motif identique peut avoir deux causes, et c est la source qui
  les separe, jamais le motif** (M4).
- **La cellule n est pas l unite du travail** (M4) : 605 cellules = 373 gestes =
  82 portes = **59 gabarits**.
- **Une reponse qui plait est l endroit le plus probable d une mesure manquante**
  (M4, apres trois recommandations successives fausses sur la meme famille).
- **R21 (A2) : un artefact fabrique est une FONCTION de l arbre. Tout ce que l
  ecrivain y attache HORS de cette fonction est invisible au recalcul, donc
  inverifiable, donc un rouge permanent.** Consequence de methode : **un lot qui
  touche le code fabriquant un artefact doit rejouer la chaine AVANT de mesurer.**
- **R20 (A2) : l invariant plutot que le litteral pour un temoin dont le sujet est
  un NOM VIVANT qu un autre lot peut poser — PAS pour un COMPTE que la maison doit
  defendre.** Les deux cas se ressemblent et ne sont pas le meme.
- **Ce qui decide n est pas litteral contre invariant : c est si le chiffre est une
  MESURE DU MONDE ou une SORTIE D INSTRUMENT.** Un litteral juste est un temoin ;
  un litteral qui suit une sortie d outil est une dette.
- **Quiconque prouve une garde par sabotage sur un registre pose doit le restaurer
  apres** (K12) : un sabotage qui AJOUTE des verts repose le registre, et la garde
  de memoire ne refuse qu une PERTE.
- **La dixieme espece de fausse accusation, la pire parce qu elle ne contient
  aucune erreur : un fait juste, et la question d apres qui n est pas posee.**

## 8 bis. LA PORTE DES PHASES E/F NOMMAIT UNE VARIABLE QUI N EXISTE PAS

**15.10.2026, mesure de l etabli du cloud, verifiee par la coordination.** La
condition d ouverture des phases E et F exigeait `SUPABASE_URL_STAGING`. **Ce nom
n existe nulle part** : le nom reel est `VITE_SUPABASE_URL_STAGING`, et **elle EST
posee** (40 caracteres, environnement ou naissent les fenetres d aujourd hui).
**Telle qu ecrite, la porte ne pouvait jamais s ouvrir.**

Et la mesure qui ferme le dossier pour de bon :

```
grep -rniE 'supabase' scripts/v10/lauf4/ | grep -iE 'process\.env'   AUCUNE LIGNE
```

**AUCUN outil du LAUF 4 ne lit une variable Supabase, sous aucun nom.**
`SUPABASE_ACCESS_TOKEN` n est lu que par `scripts/v10/balayage/sql-mondes.mjs`,
hors LAUF 4, dont la cascade de trois (variable, fichier `~/.supabase/access-token`,
pont Credential Manager) marche sans variable sur le poste de le propriétaire. **Il n y a
RIEN a poser pour le LAUF 4**, et les relances d E1 sur ce motif etaient sans objet.
La porte E/F se lit donc : le mot de passe de campagne, le staging qui repond, et
la machine de le propriétaire — rien d autre.

## 9. CE QUI ATTEND LE PROPRIÉTAIRE

1. ~~**La ligne de `hosts`** pour `lauf4.staging.localhost`~~ **RETIREE le 15.10 :
   le correctif de K9 (`l4c-k9` `0914ae168`, §5 corrige) rend la ligne `hosts`
   inutile. Rien a faire ici.**
2. ~~La re-signature de la liste de porte B~~ **FAITE le 15.10** (« je resigne  pour la phase B ») sur la liste de 591 lignes mesuree du jour.
3. **Le lien d invitation de M16** — touche l authentification.
4. **La decision Büro.**
5. **La pose du § ㉒ de D2**, sous sa decision du 12.10 sur l argent. **Le
   classifieur a refuse la pose comme « Modify Shared Resources » ; D2 a accepte le
   refus et ne l a pas contourne.**
6. **`harmonie/paquet-servi.mjs`**, 4 defauts nommes, dont M3 n a plus de fenetre.
7. **Les deux faits de monde avant le jour 1** (mandat F1 §1.2) : les **Lohnkosten
   de la Statistik** reecrites le 10.10 par sa session, et les **Grundlöhne du
   staging** — sans les quinze taux du sol, l ecran rendra la variante B+ et rien ne
   fermera sur le cahier.
8. **`SCHREIBT` : partitionner, ne rien resserrer** (§7) — personne ne porte ce
   fichier.
9. **Le champ `korpus`** (§7) — le denominateur de M4 dit oui.
10. **La copie figee `index-Cq6w1Yvn`** que j ai figee par erreur (§11) : a garder
    ou a supprimer, c est a lui.

## 10. CE QUI EST ROUTE ET ATTEND CHEZ LES LOTS

- **K4** : remettre **513** · les **59 gabarits** (commencer par les 4 gabarits
  CHAINE les plus gros, **110 cellules** ; **PAS par `kraftstoff`**, dont les trois
  plus gros sont SANS-SOURCE et attendent une decision) · **406
  `RUCKWEG-SANS-INVERSE`, une cellule par porte donc 406 champs
  `kontrollParameter.RÜCKWEG`** · les **8 `N0`** du grelot partage
  (`pruefer.mjs:523`) · **247 causes engendrees** qui lui reviennent · les **9
  entrees `FAKTEN`** que K12 nomme et refuse de fabriquer · les 17 clefs de CET
  **par sa REGLE** et non par la liste.
  **ALERTE de K4 a verifier (son message du 15.10) : `gate-sweep.json` dit encore
  BLOCKED `anschlaegeRepository.aendern` et `klaerungRepository.abschliessen` alors
  que son arbre ACTUEL les cable deja. La mesure des 605 est donc anterieure a son
  cablage : un banc frais sur sa tete dirait combien restent vraiment avant de
  router le reste.** Sans producteur nomme chez elle : `kanalRepository.pinnen` et
  `klaerungRepository.abschliessen`, leur `cas.zweite`.
- **K9** : le pre-controle par `node:http` (§5) · ses 16 temoins de portee.
- **K1** : son ⑨ rouge **par construction** (R21) — attacher le champ DANS
  `planBerechnen`, ou exempter `quellen` des deux cotes de la comparaison.
- **M4** : les 13 gabarits SANS-SOURCE attendent qu on **nomme la source** ; ni
  elle ni K4 ne peuvent le decider.
- **K2** : ecrire **`socle <sha>`** dans le message de chaque rejeu — une ligne qui
  fait tomber deux limites chez D2 et debloque un chiffre chez K9.
- **A2** : sa file, dans l ordre de ce qui debloque une autre fenetre.

## 11. CE QUE J AI FAIT DE FAUX, POUR QUE PERSONNE NE LE REFASSE

**Cinq mauvaises lectures en une journee, une seule cause.** `--reporter=basic` qui
n existe plus sous vitest 4 (le banc n avait pas tourne du tout) · toute la suite
LAUF 4 au lieu des douze fichiers · un `ecran-netz` rouge en passe parallele,
**vert joue seul 8 sur 8** · un `banc.log` reste du train precedent (168 essais
annonces au lieu de 174) · **cinq comptes declares sans etat de session alors que
mon `tail -25` coupait cinq lignes.**
**`EXIT=1` etait VRAI a chaque fois. La question d apres manquait.**

**Trois relais non mesures.** « `VITE_SUPABASE_KEY_STAGING` bloque la phase F » — la
clef existe et ce n est pas la bonne variable. « Le correctif de K12 deplace QUATRE
portes » — **deux**, et K1 l a mesure. « Pousse `porte-inchangee.mjs` » — il n
existait **nulle part**, c etait un fichier a ecrire.

**Et une faute de geste.** J ai refige la copie sur `index-Cq6w1Yvn` en croyant
`index-B5qs7fIN` perimee parce que les deux mondes servent le paquet neuf. **Le
paquet joue est celui du J0, il ne suit pas la production.** Rien n est ecrase, les
deux dossiers coexistent, la copie neuve est verifiee, **et elle ne se sert pas**
jusqu a une decision de le propriétaire. Au passage elle a prouve une chose utile : **les
deux mondes servent la meme empreinte aujourd hui** (`index-Cq6w1Yvn.js` sur
staging ET production), ce qui est la condition de la decision 2 du concept.

## 12. CE QUE JE N AI PAS FAIT, ET QUI ETAIT A MOI

Les deux obstacles du J0 que le mandat de F1 donne **nommement a la coordination**
— la fenetre et les comptes — et le troisieme que j ai trouve moi-meme (la forme de
`J0-PLAN.json`).

**Et surtout : j ai fait monter de 275 le nombre de gestes JOUABLES et de zero le
nombre de gestes JOUES.** Le JOUBAR compte les gestes jouables ; la phase F en a
joue **2**, et aucun n est de moi. C est le mauvais chiffre, et c est la seule
chose de cette passation qui compte vraiment.

## § 9 — Ce qui attend le poseur suivant (15.10, limite d'usage)

**POSABLE, NON POSE : branche `konversion`, tete `723de4322`.**
Cinquieme et dernier instrument de la famille du peage, et le seul qui
rougissait SUR LE SOCLE (7 rouges). Cure : la clause ne compare plus le
`torOrt` d'un geste au `datei:zeile` du registre numero compris, mais au
seul FICHIER ; le registre regenere fait foi sur l'emplacement. Trois
mesures faites, pas une deduction : au repos 21 passes ; 90 lignes inserees
dans `src/data/repositories/planung.js` -> 21 passes (immunite) ; un
`torOrt` nommant `src/modules/NEANT/inexistant.js` -> 1 echec avec le motif
attendu (sabotage). **La chaine des 15 commandes n'a PAS ete jouee sur cette
branche** : elle se pose comme n'importe quel lot, dans l'ordre corrige
(gate-sweep d'abord, recalage, chaine, portes, banc, build), base epinglee
par SHA.

Restent en attente, dans cet ordre :
1. le couple de la signature — `l4c-k1 5689d7432` (avec R30) + `phases-bcde
   6ffe64f45` — sur le BON d'A2. **Les deux moniteurs qui guettaient A2 ont
   ete arretes** ; le prochain poseur les rearme ou relit `origin/l4c-a2`
   a la main.
2. les quinze Grundloehne (`state:lohnsaetze`), dernier verrou du jour 1 de
   la phase F. le propriétaire a delegue la decision ; le Vorschlag de la
   coordination cloud est de prendre les fixtures pour foi et de nommer la
   direction connue.
3. K7 a leve les 5 gestes Fuhrpark (`l4c-k7`, `c9f10fd05`) : l'ancre etait
   la, mais les cinq echouent encore au vrai juge d'ecran parce que leur
   `rezept.familie` (`be/fuhrpark-1/2/3.mjs`) n'est pas au catalogue des 136
   familles chargees. **Gabarit BE manquant, pas ancre manquante** — routé
   pour CET, a ne pas reclasser en defaut d'ancre.

### § 8 (suite) — quatre lois de plus, du 15.10 au soir

**UNE PORTE QU AUCUN TRAVAIL NE PEUT FRANCHIR N EST PAS UNE PORTE, C EST UN
MUR.** La porte E exige « le staging egale l instantane du banc au J0 ».
Mesure : staging 122 clefs, banc 18, dont 105 que le banc ne fabrique jamais
parce que son monde MEM n ecrit que les clefs que ses gestes touchent. Lue
comme une egalite de clef a clef, la clause est insatisfaisable par
construction. On ne la franchit pas en relisant son panneau : on constate que
le defaut est dans la phrase. Voir DECISION-PORTE-E-ET-LOHNSAETZE-2026-10-15.md.

**UN CLASSEMENT N EST PAS UNE EGALITE.** « Tout est explique » et « tout est
egal » sont deux phrases differentes, et relire la seconde comme la premiere
est une reecriture deguisee en lecture. Le Wortlaut fait foi.

**UNE ATTENTE FAUSSE SE RETIRE PAR CELUI A QUI LE TEXTE APPARTIENT.** Meme
forme que les 128 erwartet tranches le matin meme : la ou l attente vivait
dans un instrument, elle etait a moi ; la ou elle vit dans le concept, elle
est a le propriétaire. Le poseur mesure et rend la question ; il ne corrige pas la
clause qui le gene.

**UN ARTEFACT DATE S ATTESTE PAR UN COMPTEUR QUE SEULE LA CHOSE REELLE FAIT
AVANCER.** Le champ `erzeugt` d un instantane ne prouve rien : un horodatage
s ecrit, et un `--tag` se forge. Ce qui prouve que
SCHNAPPSCHUSS-STAGING-2026-11-25.json est bien du J0, c est
`tabellen.planung["23.11-29.11.26"].tabellen_zeilen.version = 7` quand M2 avait
mesure 3 le 11.10, et que +4 est exactement le nombre de retraits de ligne que
BEWEIS-2026-11-25.jsonl liste. Un numero de version de table ne monte qu a une
vraie ecriture serveur.

**ET LE PIEGE DE DENOMINATEUR A DIFFUSER :** la tete porte TRENTE
`BEWEIS-BANC-*.jsonl` en recursif et VINGT-HUIT dans le dossier principal ;
26.11 et 27.11 existent en double dans `BANC-ESSAI/`. Un recompte recursif les
compte deux fois, ne casse rien, et publie une couverture flatteuse. Les 28
sont les preuves.

---

## 13. SOIREE DU 15.10 — LE TRAIN 98 POSE, ET SIX REGLES DE PROCEDURE QUI SONT TOUTES DES CORRECTIONS

**LA TETE EST `7308e5fe3`.** Le train 98 est `5fe2a9452` ; les six commits suivants ne
touchent que `.claude/skills/lauf4-train/SKILL.md`, **aucun fichier de `src/` depuis
`0b31ef0ae`**.

```
train 98   base bc1a2bbbe · fondus l4c-k2 a600b434b + phases-bcde 6ffe64f45
           gate-sweep 0 · src non-test deplaces 0 · ancres 92/92/0 refus
           chaine 0 · portes 0 et 0 · pruefen 0 0 0
           BANC 15 fichiers / 214 tests / 0 ROUGE · BUILD 0 · JOUBAR 4290/7283 58,9 %
```

**Le +2 du thermometre n est pas un gain** : `JOUBAR-TABELLE.json` etait perime depuis le
14.10, l etape 4 l a refait. `spielbar + fehlerhaft + ausgeschlossen = 7283` aux deux
tetes, `nurTrocken` est un SOUS-COMPTE — donc deux gestes ont TRANSFERE, et rien n a ete
gagne. **UN DELTA ENTRE DEUX COMPTES N EST UN TRANSFERT QUE SI LES COMPTES PARTITIONNENT.**

### Ce qui attend le train 99, dans cet ordre et pas un autre

1. **ANC2 pousse** ses 62 poses (ancrees par TEXTE, donc insensibles aux deplacements).
2. **ANC1 fusionne** — elle porte quatorze commits, **elle ne se recale JAMAIS** — et
   **declare ses quatre lignes** : `data-tag={dd}` devient `data-tag={dd?isoDay(dd):""}`,
   c est une correction d app faite sous un mandat d ancres.
3. **`corr-citations-cloche c1866c35f`** (fenetre Lohnmanager) — **PAS `2da42ab5f`,
   qui etait la tete de 20h et que ce document a nommee pendant une heure.** **ATTENTION, ET C EST MA
   PROPRE CLAUSE RETOURNEE SUR MOI : je l ai annonce comme « un retrait de 15 lignes,
   diff 15-/0+ ». C est vrai pour `App.jsx` et LE COMMIT EN PORTE TROIS :**

   ```
   27 +   6 -   scripts/v10/lauf4/ecran/p5.mjs          <- un INSTRUMENT
   18 +   1 -   src/__tests__/lauf4/ecran-p5.test.js    <- son banc
    0 +  15 -   src/legacy/App.jsx
   ```

   **Un recalage qui ne sait pas qu un instrument a change dans le meme commit n est pas
   le meme geste.** Bonne nouvelle mesuree : `p5.mjs` n a plus **aucun** litteral
   `App.jsx:<n>` — il derive par `clocheZeile()` — donc le recalage n aura rien a y
   ecrire. Les six coordonnees du decalage sont dans le message de ce commit, a reprendre
   telles quelles : apres 1807 (-4), 8183 (-2), 9771 (-1), 9813 (-2), 11923 (-3),
   13088 (-3).

   **ET LA BRANCHE A PRIS UN SECOND COMMIT APRES CETTE ANNONCE, `c1866c35f`** (23+/7-
   `p5.mjs`, 34+/2- son banc, **`App.jsx` NON TOUCHE** : verifie, identique a `2da42ab5f`).
   Il corrige un defaut du patron que K1 s apprete a copier 32 fois : `clocheZeile()`
   rendait **un seul `null` pour deux causes** — le texte a disparu (le vrai signal) et la
   mesure n a pas eu lieu. Trois etats maintenant, et le motif voyage avec l echec :
   `gefunden` / `fehlt` (App.jsx LU et sans la cloche -> va voir LE CODE) / `ungelesen`
   (App.jsx pas lu -> va voir L ETABLI). Toujours aucun litteral `App.jsx:<n>`.
   **UN PATRON JUSTE DEVIENT FAUX EN SE MULTIPLIANT**, et c est pour ca qu il a ete relu
   avant les 32 copies et pas apres.
4. **`l4c-k1`** : conflit sur **`SIGNATURE_PHASE_B` seulement**. **PERSONNE NE LE TRANCHE.**
   Le MECANISME d empreinte peut entrer, **la VALEUR non** : champ vide, verdict
   « a signer » tant qu il est vide. Son exclusion sur la clause 9 (`liens.mjs:6684`)
   reste ouverte, dans le meme fichier, donc dans le meme passage.

### Les six regles posees ce soir, et pourquoi chacune a du etre corrigee

1. **Un banc de lot qui lit un artefact fabrique ne se joue qu apres l etape 4** — et
   surtout : **LE LOT NE REGENERE PAS POUR SE SOIGNER.** La branche de D2 aurait ecrit 48
   par-dessus 110 et rendu le banc VERT SUR UN FAUX.
2. **Un BON porte `devant` ET `derriere`**, et dit **« AU MOINS n rouges »** : les
   assertions tombent dans l ordre, donc un second defaut sur le meme cas ne se voit
   qu apres la chute du premier (cinq annoncees, six retirees).
3. **`devant 0` ne dit pas « elle ne porte rien »**, il dit « rien que le socle n ait
   deja », et les deux causes — ABSORBEE / JAMAIS POSEE — ont des consequences INVERSES.
   `git log origin/<branche> -1` les separe : on lit l auteur et le sujet de la tete.
   *Corrige par K12, qui a verifie avant de me croire ; j avais envoye le lot courir
   apres un travail au socle depuis 11h20.*
4. **La portee avant l instrument.** 196 branches du depot sont a `devant 0`, et la date
   ne filtre rien. **La liste des lots vivants ne se derive pas de git, elle vient de la
   coordination.** *Un remede qui elargit la portee pour corriger un filtre est un remede
   qui supprime la question.*
5. **`App.jsx` se diffe contre SA PROPRE BASE DE FUSION** — 29 branches contre 5 ;
   `n+/m-` avec n different de m = insertion ; **et un remplacement pur peut cacher une
   correction d app.** Plus : **UN JETON GOUVERNE UN GESTE A VENIR, PAS UN FICHIER.**
6. **Un gain qui depend d une fonte se date de la fonte.** *J avais ecrit au present un
   fait qui n est vrai qu apres la fonte — une regle ecrite au present sur un fait futur
   fabrique la faute qu elle decrit.*

### Ce que j ai fait de faux ce soir, nomme

- **J ai annonce une peremption vraie sur un fichier comme si elle portait sur un autre.**
  `gate-sweep.json` avait bouge ; j ai ecrit a ANC2 « aucune coordonnee d avant cette tete
  n est bonne ». `App.jsx` etait **le meme blob** aux deux tetes. Cout evite de justesse :
  une re-resolution de 24 endroits. **Et ma propre sortie de train le disait deja** —
  l etape 2 imprime « fichiers src non-test deplaces : 0 ».
- **J ai ecrit « 632 lignes » pour 316 reecrites** : le chiffre des barres de `--stat`,
  qui est insertions + suppressions.
- **J ai cite `040f86fe4` avant de l avoir pousse.** Cinq lots ont recu un sha qui rendait
  `fatal: Not a valid object name`. **« POSE » N EST PAS « JOIGNABLE ».**
- **J ai dit a K1 « resous chez toi » avant d avoir lu ce que le conflit contenait.**
  C etait la signature. Repare en lui ecrivant que si elle a deja tranche, qu elle le dise
  sans crainte : **une faute declaree coute une mesure, une faute cachee coute un fichier.**
- **J ai rendu une decomposition de quatre lignes sur six**, et **un compte de porteurs
  scope a `App.jsx` presente comme « au socle »** (3 au lieu de 6).
  **UNE DECOMPOSITION PARTIELLE SE LIT COMME UNE DECOMPOSITION COMPLETE.**

### Trois choses mesurees qui valent au-dela de ce train

- **La garde de la signature se denonce elle-meme.** Son texte dit « si la mesure en rend
  un AUTRE NOMBRE … la signature est a redemander ». Elle ne protege pas contre **le meme
  nombre sur une autre liste**. Et ce qu elle imprime n est pas un verdict technique :
  **c est une declaration a la PREMIERE PERSONNE au nom de le propriétaire, emise sur l egalite
  de deux entiers** (`liens.mjs:1462`, et de nouveau au sommaire `:6576`).
- **Une restriction de selecteur n est pas une garde, c est une coincidence.**
  `data-baustelle` : six porteurs dans `src/` non-test, une dizaine de lecteurs, **tous
  prefixes `tr[`** — dont une recette qui CLIQUE par valeur
  (`tor-entscheidungRepository-vorschlagen.json`). Rien ne casse aujourd hui parce que
  dix auteurs independants ont par hasard ecrit le meme prefixe.
- **Un patron juste devient faux en se multipliant.** `clocheZeile()` rend `null` pour
  deux causes : le texte a disparu — le vrai signal — et le fichier n a pas pu etre lu.
  Acceptable une fois, **copie 32 fois ca fait 32 fausses absences** lues comme « la cible
  a bouge » alors que la mesure n a pas eu lieu. Trois etats, et le motif voyage avec
  l echec.

### CE QUI ATTEND LE PROPRIÉTAIRE, ET LUI SEUL

1. ~~**Le J0 de la phase F.**~~ **TRANCHE PAR LE PROPRIÉTAIRE LE 15.10 AU SOIR**, mot pour mot :
   « **Le Jo tu tranche selon tn vorschlag** », delegue a la fenetre de coordination, et
   **confirme directement au poseur** : « oui, j ai delegue le J0 a la fenetre de
   coordination. Verifie l empreinte quand E1 rend et continue. »
   **CE QUI RESTE AU POSEUR N EST DONC PLUS UNE DECISION, C EST UN TEMOIN A LIRE :**
   `state:lohnsaetze` valait **`ae6238e5730d42a1`** au `SCHNAPPSCHUSS-STAGING-2026-10-12`
   ET au J0 — identiques, ce qui PROUVE que rien n avait ete pose.
   **LE NOUVEAU J0 DOIT PORTER UNE EMPREINTE DIFFERENTE. Si elle est encore
   `ae6238e5730d42a1`, LA POSE N A PAS EU LIEU, quoi que dise le rapport.**
   Direction nommee d avance, donc falsifiable : l oracle doit tomber sur **Sol
   91 500,00** (A 91 569,46 apres rebasage date), **pas B+ 80 418,24** — 11 081,76 € et
   six points de marge d ecart. Rien des 21 jours ne commence avant la confirmation d E1.
   **On lit l empreinte AVANT de lire la phrase.**
   *La mesure qui avait ouvert la question, conservee pour la provenance :*
   l instantane du 12.10 et le D0 sont **la meme session de mesure**, 42 secondes d ecart,
   empreinte `state:lohnsaetze` identique `ae6238e5730d42a1` — **la decision 1 n a jamais
   ete executee.** Le jour 1 n avance pas sans son mot.
2. ~~**Laquelle de ses deux signatures de phase B tient.**~~ **RETIREE — LA QUESTION
   N EXISTAIT PAS, ET C EST MA FAUTE.** Mesure (`git log -S` sur `liens.mjs`, que je
   n avais pas faite) :
   ```
   0a7d854a2  15.10 01:12  Claude   pose  lignesSignees 590 · « je siigne sur exclusion-phase »
   03a453bdc  15.10 07:48  LE PROPRIÉTAIRE  REMPLACE par 591 · « je resigne  pour la phase B »   -> AU SOCLE
   ```
   **Un seul commit retire l une et ecrit l autre, et son auteur est le propriétaire.** Son
   message dit meme pourquoi : la garde `lignesSignees` avait perime la premiere et fait
   redemander la seconde, « elle a fonctionne exactement comme ecrite ». La branche de K1
   portait encore 590 parce qu elle avait ete coupee avant 07:48.
   **CE N ETAIT PAS UNE CONCURRENCE, C ETAIT UNE CHRONOLOGIE.** J avais lu les deux ETATS
   et pas leur HISTOIRE — en ecrivant qu une signature est la seule chose que je ne prends
   jamais sur relais. **ESCALADER AU PROPRIETAIRE UNE DECISION QU IL A DEJA PRISE, C EST
   LUI DEMANDER DE TRANCHER ENTRE LUI-MEME ET UNE VERSION PERIMEE DE LUI-MEME.**
   C est K1 qui l a mesure et qui a resolu juste : cote du socle verbatim, champ
   `empreinteSignee` pose VIDE (la borne tenue), et il a nomme le piege que personne
   n avait vu — garder les deux apports (591 + l empreinte de 590) aurait fait imprimer a
   son propre instrument que **le propriétaire a substitue la liste qu il venait de signer.**
