# Outils de A.file (gardien de la file des wagons)

Trois scripts, à lancer depuis la racine du dépôt. Ils ne font que **lire** : aucun ne commite, ne pousse, ni ne touche une branche.
Ils vivaient dans le scratchpad, qui ne survit pas à une relève — d'où ce dossier.

| script | ce qu'il fait |
|---|---|
| `mesure.sh <nom> <hash> [tête]` | une mesure détaillée d'un wagon : déjà-dedans, derrière/devant, base de fusion, `merge-tree --write-tree` avec les stages et les lignes CONFLICT, liste des fichiers, migrations neuves **et** migrations posées touchées, `numstat` des 3 fichiers sensibles, fichiers interdits |
| `lot.sh <tête> <nom> <hash> …` | le même contrôle sur une liste, en une ligne par wagon ; marque `INTERDIT-<hash>`, `RETARD-<n>`, `POSEE-TOUCHEE` |
| `fondu.sh <tête> <hash> …` | dit si un hash est déjà dans la tête : par **ancêtre**, par **patch-id** (cherry-pick), ou par **arbre** (commit de fusion) |

## Les cinq règles que ces scripts portent — chacune payée par une erreur, le 11.11
1. **Migrations comparées par nom exact** (`comm` sur deux `git ls-tree`), jamais par `grep` d'un numéro : `grep 421000` matche `2026072`**`4210000`**`_p9l_ln_zustaendigkeit.sql`, une autre migration. Cette erreur m'a fait dire trois fois qu'un correctif de fuite n'était pas posé alors qu'il l'était.
2. **Migrations comptées contre la TÊTE, pas contre la base de fusion.** Un wagon qui a fusionné une base de train montre sinon toutes les migrations de cette base comme siennes : rev-chat n°2 en affichait 9 au lieu d'une.
3. **Tout contrôle refait sur la référence du moment**, jamais reporté d'un hash ou d'une tête à l'autre. Payé deux fois le même jour : un hash interdit cru absent parce que le contrôle avait été fait sur le hash précédent ; une migration crue absente parce que le contrôle avait été fait sur la tête précédente.
4. **Un wagon posé par cherry-pick n'est pas un ancêtre** : `is-ancestor` le rate, le patch-id le voit.
5. **Un commit de fusion se juge par l'ARBRE, jamais par patch-id** : `git show` sur un merge rend un diff combiné, souvent vide, et deux merges quelconques tombent sur le même id dégénéré (vu : `167ea85e36` et `87f4120497` partagent `2072e50a78…`). Pour un wagon très en retard, c'est aussi l'arbre qui dit l'apport réel, pas le `numstat`.

6. **Un wagon EXCLU reste un ancêtre.** Une exclusion se fait par `revert` : le commit du wagon demeure dans l'histoire, son contenu est parti. `is-ancestor` répond donc « fondu » à tort. `fondu.sh` sonde les fichiers que le wagon **ajoutait** et dit « ANCÊTRE MAIS REVERTÉ » en nommant le commit de revert. **C'est le contenu qui décide, jamais l'histoire** — même famille d'erreur que les règles 2 et 3.

## Un contrôle à passer avant chaque commit (§7)
Rien de tout cela ne doit entrer au dépôt : jeton ou clé, identifiant de modèle, ligne `Co-Authored-By`, nom de personne, donnée de paie personnelle.
```
grep -rinE 'ghp_|github_pat|sk-|eyJ[A-Za-z0-9]|SUPABASE_ACCESS_TOKEN=|service_role_key|Bearer [A-Za-z0-9]{12}|Co-Authored-By|claude-(opus|sonnet|haiku|fable)' <mes fichiers>
```
Pour les **noms de personne**, le dépôt écrit « le propriétaire », jamais le prénom — y compris quand on cite un message de commit qui, lui, le porte : on adapte la citation et on le dit (fait le 11.11, voir `FILE-WAGONS.md`, note de forme). Les chiffres d'un oracle de banc (totaux d'entreprise déjà au dépôt) ne sont pas de la donnée de paie ; un montant rattaché à une personne, si.

## Ce qui n'est pas ici, et pourquoi
- L'index de patch-id de la tête (`pid-<tête>.txt`, ~770 lignes) : **dérivé**, et il périme à chaque mouvement de la tête. `fondu.sh` le reconstruit tout seul s'il manque.
- `bus.mjs` : il vit déjà au dépôt, sur `origin/coord/bus-1111:outils/bus.mjs`.

## Une limite du poste, à ne pas oublier
« PRÊT » veut dire « se fond proprement, et son auteur l'a dit vert ». **Jamais « vert rejoué »** : ce poste ne joue aucun banc.
Ces scripts ne voient donc pas un **banc voisin** qui rougit après la fonte — c'est ce qui a fait sortir `l-woche` du train 31 (deux bancs `.ics` comptant 4 et 6 au lieu de 2 et 3) alors que je l'avais rendu PRÊT à juste titre sur la fusion. D'où la règle ajoutée : pour tout wagon qui touche un fichier partagé (`src/lib/**`, `src/styles.js`, `App.jsx`, un banc d'un autre poste), l'accusé réclame à l'auteur **les bancs voisins rejoués avec leurs codes nus**, pas seulement les siens.

## 7. « Vert chez l'auteur » ne vaut que s'il a rejoué APRÈS son dernier commit
Un wagon peut rougir un banc **qu'il porte lui-même** : u-app2 rougissait `maDesign2/mq2-urlaub-escape` ③
sur son propre arbre, pas seulement sur l'arbre fusionné. Demander les **codes nus**, et sur l'**arbre fusionné**.

## 8. Lire le libellé du retrait avant d'en croire le hash
`Revert "… fonte de <lot> @<hash>"` → `<hash>` = **tête du wagon**.
`<lot> EXCLU (revert -m 1 de <hash>)` → `<hash>` = **commit de fonte**, donc un **merge** :
la tête du wagon est `<hash>^2`. Sonder un merge donne un résultat **partiel**, donc trompeur.

## 9. Comparer des noms de base n'est pas mesurer une dépendance
Un chemin d'import **se résout** relativement au fichier importateur. Sans cela, `_welt.js`
et `_bank.mjs`, qui existent dans plusieurs dossiers de bancs, inventent des liens faux :
la première version de `dependances.sh` sortait **32 dépendances**, dont **une** vraie.
`dependances.py` résout les chemins. Rien n'a été rendu depuis la version fautive.

## 10. Ne jamais lire un `is-ancestor` dont l'un des objets n'est pas présent
`git merge-base --is-ancestor X Y` **échoue** si X ou Y manque, et un `|| echo NON` transforme
cet échec en réponse. `git rev-parse` d'abord. Même famille que 6 et 8 : « l'outil n'a rien
trouvé » n'est pas « la réponse est non ».

## 11. Un wagon peu en retard sur une tête qui a beaucoup bougé est suspect
rev-chat n°4 annulait neuf retraits et n'avait **aucun** conflit de code, **aucune** collision de
migration, **aucun** fichier partagé. Le seul signe : **24 derrière** quand la tête avait bougé neuf fois.
Sa base était **antérieure aux retraits**, donc son arbre portait encore les wagons sortis.
**Test le moins cher, et il ne rate pas : comparer les migrations du wagon à celles de la tête.
S'il porte une migration qui n'est pas la sienne, sa base est contaminée.**

## 12. Un fichier peut être lu en TEXTE, pas seulement importé
La sonde par imports comptait **zéro** lecteur pour `src/legacy/App.jsx`. Il y en a **771**,
dont **411** en `readFileSync` — et c'est un banc de ce genre (`mq2-urlaub-escape`) qui a fait
sortir u-app2 du 31. **Sonder les deux voies : l'import résolu ET le chemin littéral.**

## 1bis. Complément à la règle 1 (payé deux fois)
Les accents graves en guillemets **doubles** sont une substitution de commande — y compris dans
un `printf`. Le premier envoi des sept demandes de bancs lecteurs est parti **illisible, avec des
chiffres faux**, et il a fallu renvoyer les sept. **Tout texte destiné au bus se génère avec un
outil qui ne passe pas par le shell** (python, ou un heredoc quoté `<<'FIN'`).

## 13. Un wagon sorti qui fusionne le train récupère SON PROPRE revert
Son travail peut disparaître de sa branche **sans aucun conflit**. Pour chaque tête neuve d'un
wagon sorti, vérifier **par le contenu** que son diff est encore là : fichiers ajoutés retrouvés,
et — là où le diff est une **modification** — une marque caractéristique du diff lui-même
(pour u-app2 : les **deux** occurrences d'ESC dans App.jsx).

## 14. La référence d'un diff dépend de l'état du wagon
**Wagon sorti** (ancêtre de la tête, mais reverté) : `merge-base(tête, wagon)` vaut **le wagon
lui-même**, donc le diff est **vide** — lot-d disparaissait du tableau alors qu'il touche
`storage.js`. Pour lui, la référence est la **base du train**.
**Wagon non fondu** : `merge-base(base-du-train, wagon)` fait entrer **tout le train** dans son
diff s'il a déjà fusionné la base — u-app2 neuf passait de 1 à 109 fichiers partagés.
Même famille que 6, 8 et 10 : *ne jamais confondre ce que l'outil ne voit pas avec ce qui n'existe pas.*

## 15. Un wagon peut être dans la prod sans que son travail d'après y soit
La tête de lot-k fondue au 31 (`9d7684a035`) est ancêtre de la prod, et **1373 commits** l'ont
suivie — dont cinq correctifs de paie restés dehors. **« Le wagon est fondu » ne dit rien de ce
qu'il a fait ensuite.** Sonder les correctifs un par un, jamais le wagon.

## 16. Une faute se vérifie par le diff de son correctif, pas par son numéro
`P098-1` et `P098-6` sont des **numéros de relevé**, absents des sources : un `grep` littéral
conclut « couvert par rien », ce qui est faux. Et `grep '098.6'` matche n'importe quoi à la place
du tiret (53 fichiers partout). **Lire le diff du correctif, et sonder ses fichiers ajoutés.**

## 17. Le hash d'un bus est un instantané ; la tête de branche l'a presque toujours dépassé
Au 32b, **six** wagons sur douze avaient une tête plus récente que le hash du bus, et **chaque
fois en surensemble** (le hash cité était ancêtre de la tête). Mesurer le hash seul, c'est rendre
une file périmée ; mesurer la tête seule, c'est répondre à côté de la question posée.
**`git for-each-ref` sur les branches du lot AVANT de mesurer, puis `--is-ancestor` cité → tête :
surensemble, on prend la tête et on donne les deux ; divergent, on le dit et on demande.**

## 18. Un motif de retrait se revérifie contre la base du jour, par l'arité et non par le nom
rev-verlauf était sorti parce que « 304200 appelle `verlauf_med_verdeckt`, absente sans le lot L ».
Faux : 304200 n'appelle que la surcharge à **quatre** arguments, créée par `20261106120500` l.811,
déjà dans l'arbre de la base, et qu'aucun `drop function` ne retire ; le lot L ne la crée nulle
part — il redéfinit, comme 304100, celle à **trois** arguments. Un `grep` sur le nom voit les deux
surcharges et les commentaires, et conclut de travers dans les deux sens.
Pareil pour le lot L : à la tête du moment du retrait, 111000 portait **déjà** son interrupteur ;
le vrai trou était l'écrasement d'une politique posée ailleurs (`drop policy if exists + create`
contre `20261111421000`). **Lire la signature, le `create` qui la pose, et les `drop` ; dire si la
cause tient ENCORE, parce qu'une base qui a bougé lève des retraits toute seule.**
Corollaire de 9 : pour compter des déclencheurs, compter `create trigger … on public.<table>`,
jamais les fichiers qui mentionnent la table — cinq `create trigger` chez le lot L, **un seul** sur
`app_state`.

## 19. Une demande envoyée se périme ; la rectifier est du travail, pas un aveu
J'ai demandé à M1.lot-l1 `n: 74` dans c-eventlog ⑤, et dix minutes plus tard un second lot du chef
faisait entrer `mig32-pret`, qui porte ce même banc de 73 à **75** : le compte juste était **76**,
et quatre déclencheurs à nommer au lieu de deux. Nos messages s'étaient croisés.
**Un chiffre rendu à un porteur dépend de la base ET des wagons qui le précèdent dans la file.**
Quand la base ou la file bouge, relire ses propres demandes en vol et rectifier tout de suite, en
URGENT, en disant que la faute est à soi — un porteur qui pose 74 perd un aller-retour, et le banc
serait faux au vert. Corollaire : lire le chiffre aux TROIS endroits (base, wagon qui précède,
wagon demandeur), jamais à deux.

## 20. Deux wagons peuvent porter deux blobs d'une même migration non posée, sans conflit visible
`20261111107000_lot_g_nummer_ziehen.sql` existait en deux versions : celle du lot G, et celle de
lot-c-sid, **13 lignes plus courte** — il lui manquait le bloc `insert into tabellen_klassen` de la
garde ① wache1, c'est-à-dire exactement la faute qui avait fait sortir le lot D. Aucun conflit ne
le dit sur ce fichier : la fonte prend simplement un des deux blobs, et la garde retombe au rouge
en silence.
**Comparer les blobs (`git rev-parse <tete>:<chemin>`) de toute migration qu'au moins deux wagons
ajoutent, et dire laquelle gagne.** Le tableau des migrations ajoutées le montre gratuitement : un
même numéro sur deux lignes est le signal. Vérifier aussi qu'elle n'est pas posée (absente de la
prod et de la base) avant de parler de §7 : une copie périmée n'est pas une réécriture.

## 21. Le filtre d'artefacts doit couvrir docs/AUTOPILOT/<campagne>/<lauf>/*.json, et le COMPTEUR aussi
`lot-j-doku-n1` contre mig32-pret annonçait **14 conflits**. Treize étaient
`ANCRES-PAR-VUE-LAUF-4.json`, `ANKER-LECTEUR-*`, `LESEPLAN-P5`, `LIENS-PLAN`, `PORTES-TABLES`,
`PROFIL-TAGE`, `JOUBAR-TABELLE` — des artefacts que la chaîne refabrique, où le train gagne — et le
quatorzième le registre. **Aucun n'était du code.** Deux fautes dans l'outil, pas une : le motif ne
couvrait pas ce dossier, **et** le compteur de conflits lisait la sortie brute de `merge-tree` sans
passer par le motif. Un verdict « CONFLIT x14 » sur un wagon propre, c'est un wagon arrêté pour rien.
**Filtrer la liste ET le compte ; dire `propre/14art` plutôt que taire les artefacts.**

## 22. Un banc de wagon ne doit jamais clouer un total : le total dépend de la file
J'ai écrit trois chiffres pour le même banc en une heure — `74`, puis `76`, puis « garde `73` » —
parce que la base passait de 32a à fix32a puis à la prod 31f, et que le compte de déclencheurs de
`c-eventlog ⑤` vaut 72 en prod, 73 à la 32a, 75 avec mig32-pret. Aucun des trois n'était faux au
moment où je l'écrivais ; tous les trois étaient faux dix minutes après.
**Le remède n'est pas de mieux calculer, c'est de changer la forme du banc** — et le dépôt se l'est
donné tout seul : mig32-pret, commit `aed5fbe75b`, a remplacé `expect([v, n]).toEqual([72, 73])` par
`expect(n).toBe(v + 1)` plus un contrôle qu'en l'absence de sa migration le déclencheur est à zéro,
en laissant le TOTAL au banc d'hygiène, qui le tient **par les noms**.
Donc : devant un banc de wagon qui pose un total absolu, ne pas rendre le bon chiffre — **demander
le compte relatif, et citer ce précédent.** Et ne jamais demander un chiffre sans avoir lu l'état
aux trois endroits (base, wagons qui précèdent, wagon demandeur) : règle 19, dont celle-ci est la
sortie par le haut.

## 23. Résoudre un conflit de banc entre deux wagons, c'est faire l'UNION des contrôles, pas choisir un côté
Au 32b, le banc d'hygiène `c-eventlog ⑤` conflicte entre le lot L et mig32-pret. Résolu
mécaniquement (`checkout --theirs`), il donnait le bon total après correction — **mais il ne nommait
plus que deux déclencheurs sur cinq** : les trois contrôles de noms ajoutés par l'autre côté
étaient partis avec la ligne. Un banc qui compte juste et ne nomme plus rien ne garde rien : c'est
le compte seul qui reste, et c'est précisément ce qui avait fait sortir s-realtime.
**Un `--ours` / `--theirs` sur un banc est une mesure, jamais une résolution.** Dire au train :
le total, et la LISTE des contrôles à conserver des deux côtés.
Et préférer, quand les deux ordres sont possibles, celui qui fait conflicter le banc **une** fois
plutôt que deux — ici : l'assemblage d'abord, le revert du revert ensuite.

## 24. Quand on s'est trompé de base, le dire et remesurer, sans défendre la mesure
Mon §48 concluait que mig32-pret et le lot L ne pouvaient pas être dans le même train. C'était
exact **contre la base 31f**, qui ne portait pas le revert du lot L — et faux contre la prod qui le
porte, où le lot revient par revert du revert. Le chef l'a corrigé ; la mesure était bonne, la base
ne l'était pas.
**Une mesure ne vaut que pour la base contre laquelle elle a été prise : l'écrire dans le titre du
rendu, et au premier changement de base, remesurer avant de défendre une conclusion.** Corollaire
de 17 et 22 : ici c'est la lignée, pas le hash, qui avait changé — vérifier `--is-ancestor` sur
les bases précédentes, pas seulement leur numéro.

## 25. « Se cueille-t-il seul ? » se répond par cherry-pick -n, et la bonne réponse est souvent « non, mais coupe là »
Le correctif rev-dispoteam `d57a246b18` donnait **5 conflits** en cueillette — quatre de contenu et
un sur un banc absent de la base — parce qu'il est au sommet de quatre branches fusionnées
(mod-dispoteam, mod-chat, rev-chat, rev-dispoteam). La même tête, fondue **en pointe**, n'en donnait
**qu'un**. Un cherry-pick isole un diff de son histoire ; un merge garde l'histoire et laisse la
base de fusion faire le travail.
**Donc mesurer les deux, et préférer la tranche** quand la cueillette coûte plus. Et vérifier où
tombe la contamination : ici elle était **après** le correctif (513 commits plus loin), donc couper
à ce commit suffisait — c'est la réponse utile, et elle ne se voit qu'avec `--is-ancestor` dans les
deux sens.
Deux détails qui comptent : un commit peut avoir une migration dans son ARBRE sans l'AJOUTER
(`git diff --name-status <c>^ <c> -- supabase/migrations` tranche, pas `ls-tree`) ; et lister les
dépendances d'un cherry-pick se fait par `git log <mb>..<c>^ -- <chaque fichier en conflit>`, ce qui
nomme les commits à cueillir d'abord au lieu de deviner.
