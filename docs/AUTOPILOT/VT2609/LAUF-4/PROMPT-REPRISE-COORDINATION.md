# REPRISE DE LA COORDINATION LAUF 4 — version du 14.10, après le train 56

> **14.10 au soir, train 73 (`b49e2f53e`) : la suite se lance depuis un autre compte,
> dans le cloud, par `LANCEMENT-CLOUD-LAUF-4.md`** (le stand à jour, les agents, les
> vagues, l'économie de tokens, « tous les rouges se corrigent »). Ce document-ci
> reste la loi du train et de la doctrine ; son stand ci-dessous date du train 56.
> **15.10 au soir, train 99 : lis la MISE À JOUR DU 15.10 AU SOIR juste en dessous
> AVANT le stand. Son PREMIER § dit où en est la CORRECTION DES DÉFAUTS DE L'APP —
> c'est la seule colonne qui compte, tout le reste la sert — puis les sept portes de
> phase remesurées, puis ce qui dans ce document est devenu faux.**

Tu es la nouvelle fenêtre de coordination du LAUF 4 (Vollunternehmenstest
26.11–16.12.2026, Wilyjames/josan-app, branche `v2-socle`). La coordination
peut être tenue depuis N'IMPORTE QUEL compte Claude Code : tout l'état est
dans le dépôt, les fenêtres se joignent par leur NOM D'AFFICHAGE depuis tout
compte, et ce document donne le stand exact et tous les outils.

## MISE À JOUR DU 15.10 AU SOIR — ce qui a changé, et ce qui dans ce document est devenu FAUX

> Écrit le **15.10.2026 à 20:22 (Berlin)** par la fenêtre d'établi du cloud
> (« LAUF 4 Coordination Reprise », `session_01TtBgYj1n6F7yepGzE4UVeH`, Opus 5),
> après `git fetch origin --prune`. **Chaque chiffre ci-dessous porte sa commande ou
> sa source.** Le stand du § suivant date du train 56 : lis CELUI-CI d'abord.

### ⚠ CE QUE CETTE CAMPAGNE SERT À FAIRE : CORRIGER LES DÉFAUTS DE L'APP — l'état exact, 15.10 à 22:35

> **Lis ce § avant tout autre.** Tout le reste — bancs, gabarits, ancres, trains —
> n'existe que pour amener un défaut d'app à l'état *corrigé et prouvé*. Un lot qui
> travaille sans savoir où en est CETTE colonne travaille à l'aveugle.

**LA PART D'APP SE COMPTE DANS UN SEUL FICHIER**, et c'est `M4` qui le tient :
`docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M4-PART-D-APP.jsonl`
(la file en prose est `FILE-DES-DEFAUTS.md`). **Recompté ligne par ligne à 22:30 :
64 lignes de défaut, 329 gestes-défauts, 567 causes.** La première ligne porte
`_entete` et n'est pas un défaut.

**LE RAPPORT QUI REMET TOUT À SA PLACE** : sur les ~2 579 FAIL rangés du banc,
**la part d'app est de 295 gestes** (329 gestes-défauts). Le reste n'est PAS l'app :
**1 219 gestes de bruit d'instrument**, **1 081 de défauts du Drehbuch**, **255
d'objet manquant au monde**, **288 de conséquences**, et **189 causes de `STALE`
qui ne sont même pas des FAIL** (une absence de mesure, pas un défaut).
**Corriger l'app, c'est travailler sur 295 gestes, pas sur 2 579.**

| défaut d'app | gestes-défauts | causes | état mesuré |
|---|---|---|---|
| `D-AVIS-SANS-IDENTITE` | 163 | 326 | **CORRIGÉ ET CLOS au train 66**, banc `befunde-08` vert 12/12. `clos` est posé sur la ligne du JSONL : **personne ne le réouvre** |
| `D-IDEM-PATRON` | 41 | 81 | la garde d'idempotence est armée par l'`id` et reste inerte à la CRÉATION, sur 12 portes **dont 4 portent de l'argent** (`kfzKostenSpeichern` : 600 € au lieu de 300) |
| `D-IDEM-CREATION` | 31 | 49 | 14 portes de création sans clef — **49 causes sur 49 rejouées et CONFIRMÉES le 15.10, 0 infirmée** |
| `D-PORTE-CASSE-A-VIDE` | 29 | 29 | appelée sans ses arguments, la porte **lève une TypeError** au lieu de refuser (9 portes). **Non prouvé en production** : l'écran passe toujours un objet |
| `D-ANCRE-ABSENTE` | 27 | 27 | l'ancre manque au **composant**, pas au repository — **chez ANC1-3 et K7, pas chez les D\*** |
| `D-IDEM-SANS-GARDE` | 15 | 30 | `bueroRepository.eintragen` (`src/modules/lohn/buero.js:208`, ligne inerte l. 227) : **aucune garde du tout** — 8 h payables au lieu de 4 |
| `D-JOURNAL-MUET` | 11 | 11 | la porte accepte et n'écrit rien au journal, ou son motif n'y est pas |
| `D-AVIS-QUI-NE-PART-PAS` | 6 | 6 | mesuré |
| `D-AVIS-MUET-SANS-RAISON` | 3 | 3 | **CLOS** |
| `D-AVIS-SANS-IDENTITE-AUTRES` | 2 | 4 | 3 portes dont les avis ne passent pas par `ereignisse.js` — **6 sur 6 confirmées le 15.10** |
| `D-RUECKWEG-INCOMPLET` | 1 | 1 | `lnAnfrageRepository.erledigen` ne remet pas l'état d'avant |
| ~~`D-MOIS-CLOS-SANS-GARDE`~~ | **0** | 0 | **famille entièrement sortie, 17 sur 17** — la 17ᵉ parce que l'écriture était AUTORISÉE |
| ~~`D-MOTIF-NON-EXIGE`~~ | **0** | 0 | **rayé : pas un défaut**, la garde existe et elle mord (`bestaetigung/repository.js:441`) |

**CLOS : 166 gestes-défauts. OUVERTS SELON LE FICHIER : 163**, répartis ainsi —
**D-IDEM 87**, **ANC1-3 · K7 27**, **D3 20**, **COORD 11** (les 7 modules qui
résistent à la règle du domaine), **D1 10**, **D2 7**, hors registre 1
(`lohnsaetze.stammdatenSchreiben`, porte absente du registre : à K12 d'abord).

**ET VOICI LA CORRECTION QUI CHANGE LE PLUS GROS CHIFFRE DE CE TABLEAU, MESURÉE
PLUTÔT QUE RAPPORTÉE.** Le fichier dit les **87 gestes de D-IDEM** ouverts et
« BLOQUÉ sur la forme ». **Ils ne le sont plus** : Wilfrid a tranché la forme le
15.10 (`clientRequestId` par envoi, le second ignoré), les correctifs sont posés au
socle, et **les 23 bancs `didem-*` sont VERTS sur la tête du jour** —
`npx vitest run src/__tests__/lauf4/didem- --no-file-parallelism` sur `1f8e98172` :
**23 fichiers, 141 essais, code de sortie NU 0, 29,3 s** (couru à 22:31). Les trois
défauts d'argent et d'heures (600 € au lieu de 300, 8 h au lieu de 4) **sont donc
corrigés et prouvés.** **Ce qui reste à faire est une écriture, pas un correctif :
que M4 pose `clos` sur ces lignes de son JSONL** — la file est à elle, personne
d'autre n'y touche.

**DONC, EN GESTES D'APP RÉELLEMENT OUVERTS CE SOIR : 76**, dont **27 sont des poses
d'ancre** (ANC1-3 · K7, pas un défaut de repository). **Il reste 49 gestes de défaut
dans les repositories**, chez quatre propriétaires : D3 20, COORD 11, D1 10, D2 7,
plus 1 hors registre. **C'est tout ce qui sépare l'app de zéro défaut rangé non
corrigé** — et c'est à comparer aux 2 579 FAIL du banc, qui ne sont pas l'app.

**LES DEUX RÈGLES QUI COMMANDENT CE TRAVAIL** : ① **banc ROUGE d'abord, puis la
correction, puis le banc vert** — un correctif sans son rouge d'avant ne prouve
rien ; ② **le rouge se compte en GESTES, pas en causes** — un même geste porte
souvent deux causes (DOUBLE CLICK *et* IDEMPOTENCE), et annoncer les causes double
le rouge sans qu'une ligne de l'app ait changé.

### LES SEPT PORTES DE PHASE, REMESURÉES CE SOIR (15.10, 22:00–22:35)

| phase | porte de sortie | état, mesuré ce soir |
|---|---|---|
| **A. Le socle** | suite complète verte | **SON SEUL ROUGE NOMMÉ EST TOMBÉ** : `imports-pass` est VERT — `npx vitest run src/__tests__/lauf4/imports-pass.test.js --no-file-parallelism` → 1 fichier, 5 essais, **code de sortie nu 0** (22:28). **Mais la porte n'est pas prouvée fermée** : personne n'a couru la suite complète depuis ; `src/__tests__/lauf4/` porte **133 fichiers** et le banc du train en voit **12** |
| **B. Le Drehbuch** | zéro fonction sans amont/aval, liste signée | **FERMÉE ET RE-SIGNÉE le 15.10** (« je resigne pour la phase B »), porte B OUVERT 0, liste mesurée à **591 entrées** ce jour-là. ⚠ `EXCLUSIONS-PHASE-B.md` fait **667 lignes de fichier** sur la tête du jour : ce n'est pas le même compte que « 591 entrées ». **Qui veut re-signer recompte avec la MÊME règle** — une signature couvre la liste qu'elle a lue |
| **C. Le banc des 21 jours** | 100 %, 5 522 contrôles joués | **NON FERMÉE, et c'est la plus loin — mais elle monte** : **4 351/7 283 = 59,7 %** (joubar, socle `1f8e98172`, 22:28), contre 57,9 % cet après-midi et 52,6 % au train 56. Restent **1 542 fautifs** ; obstacles nommés par l'instrument : aucune recette (14 j, 974), essai interdit sans ancre (13 j, 509), basis fautif (9 j, 62) |
| **D. L'écran à blanc** | zéro ancre manquante, zéro recette sans geste | **13 jours MÛRS sur 28**, inchangé depuis cet après-midi (`node scripts/v10/lauf4/ecran/jours-murs.mjs`, code 0, 22:12) : blocs **10 → 16.12 (7 j)**, 24 → 26.12 (3 j), 31.12, 04.01, 06.01. Le 07.01 est retenu par **10 recettes à écrire (CET)** |
| **E. Le J0 relu** | staging = instantané du banc au J0 | **OUVERTE, et UN SEUL item la tient** : 1 clef égale, 16 différentes, **dont 0 défaut d'app** — 14 sont du sol légitime et **1 est la décision des Grundlöhne, à Wilfrid**. Aucun instantané de staging tagué au J0 n'existe encore. **Les variables de staging ne l'ont jamais bloquée** (voir §1 plus haut) |
| **F. Les 21 jours** | comparateur sans écart par jour | **2 PASS d'écran.** Son blocage réel était la résolution DNS de `.localhost` par node, **contourné par K9** (`node:http` + en-tête `Host`) — jamais les variables |
| **G. La fin** | critères du §11 | **non commencée.** K12 porte 29 commits hors socle (registres), K13 n'a pas livré |

**L'ORDRE DU CONCEPT EST ENFREINT, ET IL FAUT LE SAVOIR** : la phase F a joué deux
gestes alors que A, C et D ne sont pas fermées. Ce n'est pas une faute à corriger
en arrière, c'est un fait à porter dans tout bilan : **F a de l'avance hors de
l'ordre, donc ses deux PASS ne valent pas fermeture de ce qui les précède.**

**LE STAND, À CETTE HEURE.** `origin/v2-socle` = **`1f8e98172`** (15.10 18:40),
dernier train posé **99** (`18:32`). **Les trains 78 à 99 sont tous signés
`Wilfrid`, depuis sa machine** — aucun n'est monté du cloud
(`git log --format='%an | %s' origin/v2-socle | grep -iE '\| *(LAUF 4 )?[Tt]rain'`).
**32 branches `origin/l4c-*`** vivent dans le dépôt. Le schéma de branche du jour
est **`l4c-<lot>`** : les branches `lauf4-*-reprise` nommées plus bas sont les
ANCIENNES, et **`w477-kontoid-wert` ne se fusionne jamais, elle est périmée**.

### LE STAND RÉEL, LOT PAR LOT — 15.10 à 20:30, mesuré branche par branche

**LE THERMOMÈTRE, EN TRIPLET** (nombre + tête + instrument, la loi du joubar) :
**4 351 des 7 283 gestes jouables = 59,7 %**, socle **`1f8e98172`**, instrument
`node scripts/v10/lauf4/joubar.mjs` (code de sortie 0, couru à 20:28). Avec, dans la
même course : **447 à blanc** (recette à écrire), **1 390 écartés**, **1 542 fautifs**,
**0 faute de schéma, 0 faute d'ordre**, sur 28 jours. **Les trois plus gros obstacles,
nommés par l'instrument** : *aucune recette* (14 j, 974 fautifs) ; *essai interdit sans
ancre* (13 j, 509) ; *basis fautif* (9 j, 62). Il était à 52,6 % au train 56 : **+7,1
points**, et la cause est toujours la même — **des gabarits**. Un train sans gabarits
ne bouge pas le thermomètre, et ce n'est pas un échec.

**LES 32 BRANCHES DE LOT**, comptées hors socle
(`git rev-list --count origin/v2-socle..origin/<b>`), avec l'heure de leur dernier
push. **Un compte à 0 veut dire : déjà entièrement au socle.**

| branche | hors socle | dernier push | ce que dit sa dernière ligne |
|---|---|---|---|
| `l4c-a2` | 73 | 19:48 | **vivante** — « BON POUR TRAIN `l4c-k1` `f5c4f4f23` » + son EXCLU |
| `l4c-d1` | 76 | 18:37 | **vivante** — sa réponse à COORD déposée ; attend le `sende` de Wilfrid |
| `l4c-d3` | 62 | 19:29 | **`RENDU`** — l'éveil, et un défaut qui n'en est plus un |
| `l4c-d2` | 50 | 17:00 | vivante — la procédure du train mise par écrit |
| `l4c-cets2` | 42 | 17:07 | vivante — audit après alerte COORD (4e faux vert) |
| `l4c-m4-b` | 41 | 10:20 | **scellée par elle-même** |
| `l4c-k3` | 35 | 15:44 | vivante — 63 rouges tenus par une garde déjà posée |
| `l4c-k9` | 33 | 20:23 | **vivante, la plus fraîche** — l'écran de la décision 1 existe |
| `l4c-k12` | 29 | 18:02 | vivante — 19 transitions classées |
| `l4c-anc1` | 26 | 18:22 | vivante — 12 rouges après fonte |
| `l4c-k4` | 26 | 18:37 | vivante — signale 5 tables non-miennes périmées |
| `l4c-cet` | 24 | 18:08 | vivante — **l'étape de CET-S1 écrite et dite non remise** (remise faite à 18:40) |
| `l4c-k1` | 22 | 18:20 | vivante — tête `8b1367b09`, fusion propre |
| `l4c-cets1` | 22 | 18:45 | **`RENDU`**, au repos, reliquat `entscheidungFesthalten` |
| `l4c-k7` | 20 | 18:34 | vivante — 41 citations reclassées |
| `l4c-m4` | 19 | 10:34 | au repos (le lot est tenu par `l4c-m4`, cf. verdict du 15.10 10:24) |
| `l4c-a1` | 18 | 10:42 | **arrêtée** — rôle repris par la coordination |
| `l4c-d1-b` | 16 | 10:20 | **scellée** |
| `l4c-env` | 15 | 18:40 | vivante — cinquième message mal adressé, mesuré |
| `l4c-e1` | 13 | 14:32 | **attend la décision Grundlöhne de Wilfrid**, et rien d'autre |
| `l4c-cets3` | 12 | 17:07 | vivante — audit de ses 6 gabarits face à la règle de CET |
| `l4c-d2-b` | 6 | 01:28 | **scellée** |
| `l4c-anc2` | 5 | 18:03 | vivante — push 19 |
| `l4c-e1-sauvegarde-avant-push-force` | 5 | 07:02 | **branche de sauvetage, à ne jamais supprimer** : elle porte les cinq commits tombés du force-push de `l4c-e1` |
| `l4c-anc3` | 4 | 17:40 | vivante — le dossier entier couru, un seul rouge |
| `l4c-didem` | 3 | 11:56 | **CLOS** — `RECYCLE 7d0f8f970`, travail rendu ; la pose de `didem-21/22/23` est **au train**, pas au lot |
| `l4c-anc1-b` | 2 | 05:16 | **scellée** |
| `l4c-d3-b` | 2 | 02:08 | **scellée** |
| `l4c-k4-r22` | 2 | 10:10 | branche de livraison taillée exprès |
| `l4c-coord` | 9 | 20:23 | **ce document, et les verdicts du 15.10** — attend un train |
| `l4c-k2` | **0** | 16:49 | **entièrement au socle** (train 99) |
| `l4c-k12-c` | **0** | 10:18 | **entièrement au socle** — ce n'était pas un couple, c'était une livraison taillée |

**CE QUI EST PRÊT À MONTER MAIS N'EST PAS MONTÉ** : les branches scellées
(`m4-b`, `d1-b`, `d2-b`, `d3-b`, `anc1-b`) et `l4c-coord`. **Une branche scellée se
prend UNE fois, puis on cesse de la nommer** ; aucun battement n'a rien à dire d'elle.


**CE QUI EST DEVENU FAUX DANS CE DOCUMENT, MESURÉ :**

1. **§ À LA MAIN DE WILFRID ① — « les DEUX VARIABLES DE STAGING » n'est plus un
   blocage, et la porte E/F du mandat nomme une variable qui n'existe pas.**
   Mesuré dans un conteneur cloud (présence et longueur seulement, jamais une
   valeur) : `JOSAN_V10_KAMPAGNE_PASSWORT` **POSÉE** (98),
   `VITE_SUPABASE_URL_STAGING` **POSÉE** (40), `VITE_SUPABASE_KEY_STAGING`
   **POSÉE** (46), `SUPABASE_ACCESS_TOKEN` **ABSENTE**. Et surtout :
   **aucun outil du LAUF 4 ne lit la moindre variable Supabase.** Le seul
   consommateur de `SUPABASE_ACCESS_TOKEN` du dépôt est
   `scripts/v10/balayage/sql-mondes.mjs` (hors LAUF 4), et il a une cascade à
   trois temps (variable, `~/.supabase/access-token`, PowerShell). Le mandat de
   lancement conditionne les phases E et F à `SUPABASE_URL_STAGING` : **ce nom
   n'existe nulle part** — le vrai porte le préfixe `VITE_`. **Ne bloque plus une
   phase sur ce motif ; une fenêtre a attendu une journée un secret que son
   propre outillage ne lit pas.**
2. **§ LE TRAIN 5 — la liste du banc a dérivé.** Ce § nomme quatre fichiers ; le
   banc du train en nomme **douze** (`.claude/skills/lauf4-train/SKILL.md:44` :
   les onze `src/__tests__/lauf4/*.test.js` + `src/__tests__/gate-sweep.test.js`).
   **La SKILL est la référence, pas ce §.** Et le périmètre reste étroit :
   `src/__tests__/lauf4/` porte **133 fichiers d'essai** — le banc du train en
   voit douze. Un train vert ne dit rien des 121 autres.
3. **Le mot « Playwright bloquée sur ses deux variables » (§ L'ÉCRAN)** tombe avec
   le point 1 : ce qui a bloqué la phase F, c'est la résolution DNS de `.localhost`
   par node, et K9 en a posé le contournement (`node:http` + en-tête `Host`).

**LES LOIS QUE CE QUART A PAYÉES, et qui manquent plus haut :**

- **Un compte de commits ne se publie pas sans nommer contre quoi il compte.**
  Un compte depuis la base de fusion mesure *qui a mergé le socle le plus
  récemment*, pas *qui a travaillé* ; le travail se compte **hors socle** :
  `git rev-list --count origin/v2-socle..origin/<branche>`. Cette seule erreur a
  fabriqué quatre « couples divergents » dont trois n'existaient pas, et le
  déséquilibre « 46 contre 4 » d'ANC1 était **l'inverse de la vérité** (2 contre 4).
- **Un recouvrement de fichiers se mesure à l'instant du train**, jamais la veille :
  M4/M4-b sont passés de 2 à 3 fichiers partagés entre deux mesures du même matin.
- **Jamais `--force`, jamais `rebase` sur une branche de lot : `fetch` puis
  `merge`.** Une fenêtre a force-pushé `l4c-e1` et fait tomber cinq commits de
  mesures. ET LA RÈGLE DE SAUVETAGE : **un `forced update` dans la sortie d'un
  `fetch` se traite AVANT toute autre chose** — on pousse la pointe perdue sur une
  branche `-sauvegarde-` (ici `l4c-e1-sauvegarde-avant-push-force`), puis on parle.
- **Jamais deux fenêtres d'un même lot en même temps.** Deux fenêtres M4 ont écrit
  `porte-inchangee.mjs` deux fois dans la même nuit ; j'ai moi-même ouvert une
  seconde fenêtre D-IDEM sur une consigne vieille de seize trains. **Un brief qui
  nomme un socle nomme CELUI DU JOUR**, lu chez `origin` à l'instant de la création.
- **Une ligne `RECYCLE` meurt de trois façons** : si la tête a bougé après elle ;
  si la passation du lot ne nomme plus de travail de LOT ; **ou si sa cause ne tient
  plus** — une fenêtre compactée n'est plus à court de contexte, et son `RECYCLE`
  d'il y a trois heures n'est plus qu'une phrase.
- **Un chiffre de contexte se remesure au battement même** (`get_session`), jamais
  cité d'un battement précédent : la vague de compaction du **15.10 entre 14:49 et
  14:56 UTC** a périmé d'un coup tous les chiffres de la flotte (D-IDEM 482 k → 94 k,
  CET 442 k → 203 k). **Après une compaction, la file de recyclage est vide.**
- **La clause 548 se vérifie sur `configured_model`, pas sur ce qui tourne.** Une
  fenêtre de `l4c-cet` est configurée **`claude-fable-5-1`** et ne tourne en Opus 5
  que parce que son modèle a été basculé à la main (`user_switched_model`).
- **Un secret se rapporte en présence et en longueur, jamais en valeur** — dans un
  rapport, dans une page, dans un brief.
- **L'ENVIRONNEMENT, trois faits qui expliquent presque toutes les plaintes des
  lots** : ① un conteneur lit les secrets **à son démarrage**, donc un secret posé
  après ne l'atteindra jamais — il faut un conteneur neuf ; ② **`TZ` n'est pas posée
  par l'environnement mais par le hook** (`.claude/hooks/session-start.sh:23`),
  donc elle est vide avant lui et `Europe/Berlin` après ; ③ **deux environnements
  portent le même nom « Default »** (`env_01Tqc6H8tnR95GhQec5gNRbs`, du 24.09, et
  `env_016GN4d5dXKrQiXHn5a19NjY`, du 15.10 à 00:08) et **les secrets sont par
  environnement** : deux fenêtres « identiques » n'ont pas les mêmes variables.
- **LE COURRIER. « Un commit dit ce qu'il y a à faire ; il ne le demande à
  personne. »** Une fenêtre peut avoir écrit l'étape d'une autre et **ne pas pouvoir
  la remettre** (CET, 15.10 : `SendMessage` lui refuse, `ListAgents` ne voit rien).
  La remise appartient alors à une fenêtre qui a le droit de messager, et elle
  transmet **l'adresse de lecture — branche, commit, fichier, section — jamais un
  résumé**, avec la règle qui va avec : **aucun sha reçu dans un message ne sert de
  base, on fetche et on mesure à la tête qu'on a chez soi.** Fait à 18:40 pour
  CET-S1 : elle a repoussé cinq minutes après.

**CE QUI RESTE À LA MAIN DE WILFRID CE SOIR**, et qui remplace l'item ① du § plus
bas (les deux autres tiennent) :

1. **La DIRECTION DES GRUNDLÖHNE** — le **seul item ouvert de la porte E**, et il
   tient le jour 1. `state:lohnsaetze` : **15 personnes sur 15 divergent, toutes à
   la hausse, de 3,6 à 9,6 €/h**, déjà déclaré dans `datensatz.json`
   (`stagingGrundloehne`). On aligne le staging, ou la référence ? E1 est au repos
   et n'attend que ça.
2. **LE `sende` DE D1**, jeter ou classer, **avec son discriminant : *être un avis*,
   pas *avoir un id*** — l'autre lecture perd les 2 causes de classe C
   (`D-TRANSPORT-SANS-ID`) que M4 a confirmées.

**ET LE PÉRIMÈTRE QUI A ÉVITÉ LA COLLISION** (trois coordinations ont tourné en même
temps ce jour-là, sur le même compte) : **les conteneurs, l'annuaire et les mesures
d'environnement au cloud ; les tâches et les verdicts aux coordinations qui les
tiennent ; le socle, le train et la phase F à la machine de Wilfrid.** Deux
coordinations qui recyclent le même lot font deux fenêtres du même lot, et deux
coordinations qui montent un train se disputent `v2-socle`.

## LE STAND (au moment de cette écriture — REDATE TOUT à ton premier fetch)
- MISE À JOUR DU 14.10 AU MATIN (trains 57 à 61, tenus par la session de
  coordination `session_016aj3Kdo5b6Lyws9y8k2Y6a`, compte de Wilfrid) :
  ① LES TRENTE FENÊTRES SONT SUR UN AUTRE COMPTE. Depuis ce compte, leurs
  identifiants répondent « not found » : on ne les voit ni ne leur écrit. Leur
  état se lit par leurs branches (`TABLEAU/<lot>.md`). Aucune n'a écrit de ligne
  d'état après le 13.10 13 h 12 ; presque toutes sont RENDUES et attendent une
  suite. ② K4 ET K2 RECRÉÉES SUR CE COMPTE, sur l'ordre de Wilfrid (Opus 5,
  clause 548), chacune sur une branche NEUVE pour ne jamais écrire sur celle de
  l'ancienne : K4 = `session_01VDSMYwbVC43BisvK4RS9Bk` → `lauf4-k4-reprise`
  (rendu déclaré, les six pièces) ; K2 = `session_018d8Zvsh8rbaLXYNSqSts1A` →
  `lauf4-k2-reprise` (instruments, puis rejeu UNIQUE sur la tête fusionnée).
  L'ancienne course de K2 sur `1b082ede4` est tenue pour MORTE. Les deux restent
  HORS TRAINS jusqu'à leur rendu. Puis, toujours sur l'ordre de Wilfrid :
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
  restent à la main de Wilfrid. ③ LE RÉSEAU EST OUVERT (14.10) :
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
  `npm run deploy:beide` sur l'ordre de Wilfrid). Il porte :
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
  VÉRIFIÉ À L'ÉCRAN par Wilfrid le 13.10 au soir : Artem passe son premier
  login ; Arthur voit sa tuile et elle marche. Le staging porte le MÊME
  paquet (`deploy:beide` — le garde refuse la divergence des deux mondes).
- RELEVÉ OUVERT, pour Wilfrid seul : `liens.mjs` nu sort 1 sur un compteur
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
  environnement cloud, QUE SEUL WILFRID POSE. M3 est le juge daté de ces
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
6 ter. LA CIBLE EST ZERO FAIL (Wilfrid, 15.10 : « on doit avoir 0 fails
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
   l ordre expres et nomme de Wilfrid, et UN REFUS DE CLASSIFIEUR SE REMONTE
   ET NE SE CONTOURNE JAMAIS.
6 bis. LE MESSAGE DU TRAIN PORTE DEUX LIGNES QUE K2 ATTEND, et sans elles le
   ticker coute une heure douze par passe au lieu de quelques minutes :
   · LA TETE DE DEPART de la vague fondue (un avant/apres n a de sens qu entre
     deux tetes nommees) ;
   · LA LISTE DES GESTES OU DES PORTES que la vague emporte — avec elle K2
     DEDUIT les jours a rejouer ; sans elle elle rejoue les 28 ;
   · LE CHIFFRE DE FAIL APRES, avec la tete sur laquelle il est mesure
     (regime de compte rendu pose avec Wilfrid le 15.10). Le ticker reste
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
S'y ajoutent les lois du 15.10, écrites dans la mise à jour en tête : un compte de
commits nomme contre quoi il compte ; un recouvrement se mesure à l'instant du
train ; jamais `--force` ni `rebase` sur une branche de lot, et un `forced update`
se sauve avant d'être raconté ; jamais deux fenêtres d'un lot ; un `RECYCLE` meurt
quand sa cause meurt ; un chiffre de contexte se remesure au battement ; un secret
se dit en présence et en longueur ; un commit dit ce qu'il y a à faire, il ne le
demande à personne — et sa remise transmet une adresse de lecture, pas un résumé.

## LES FENÊTRES (le tableau complet : TABLEAU-DES-FENETRES.md, ~3 000 lignes)
Jointes par NOM D'AFFICHAGE depuis tout compte (les cloud ne répondent que
par le MCP distant ou leur page TABLEAU/<lot>.md sur leur branche). Les deux
adjointes : « Corriger PLAN_TAG, désormais dans la fenêtre » (fusion, tables,
doctrine, avant-fonte) et « LAUF 4 · Adjointe 2 : aucune fenêtre sans
travail » (dispatch, balaye les PUSH avant de répondre — compte précédent :
si muette, recommissionne avec le tableau comme brief, Opus 5). Gardien des
invariants : M7 (tour à chaque train). Juge d'écran : M3. Guichet de
production : « Einsatzleiter manual shift confirmation » (déploie seul, sur
l'ordre de Wilfrid). UNE SESSION CLOUD NE SE TRANSFÈRE PAS entre comptes :
vivante, elle continue et tu la pilotes par son nom ; morte, tu la RECRÉES
depuis le compte qui a du quota avec ce brief d'une ligne : « Reprends le lot
<X> du LAUF 4 : lis docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU-DES-FENETRES.md (ta
section) et ta page TABLEAU/<X>.md sur la branche lauf4-<X>, continue de là,
livre tes SOURCES sur ta branche, ta ligne d'état à chaque push, signaux aux
deux adjointes » + clause 548 (Sonnet 5/Opus 5, jamais 5.5) + le hash lu chez
origin à l'instant de la création. Relance ton tour : /loop [apres chaque 10
minutes resynchronise toi avec tous les agents et donne leur la prochaine etape].

## À LA MAIN DE WILFRID (et de personne d'autre)
① ~~Les DEUX VARIABLES DE STAGING de l'environnement cloud de Playwright~~
  **PÉRIMÉ le 15.10, mesuré : les trois clefs de campagne sont POSÉES et aucun
  outil du LAUF 4 ne lit de variable Supabase — voir la MISE À JOUR DU 15.10 AU
  SOIR en tête de ce document, qui donne les deux décisions qui restent vraiment
  à Wilfrid (direction des Grundlöhne ; le `sende` de D1 et son discriminant).** ② LOT 2 : CLOS le 14.10, par la mesure et non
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
seulement ; production = le guichet sur l'ordre de Wilfrid, un refus de
classifieur se remonte et ne se contourne JAMAIS (ni par une autre fenêtre) ;
ne pas toucher `C:\Users\wilfr\josan-app` (l'arbre de Wilfrid) ; un compte
jamais dans deux navigateurs ; données défaites par le Rückweg de l'app ;
les lots livrent des SOURCES, les artefacts naissent à la pose, la chaîne
tourne UNE fois par train chez le poseur — et il n'y a qu'UN poseur : toi.
