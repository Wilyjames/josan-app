# Lot C — relecture adverse du banc 1928 durci d'O1 (23.10, lecture seule)

Pièce : `sim5/korrektur-o1`, commit **`79fde490f`** (test seul). **Rien corrigé.**
**Deux trouvailles.** Méthode : j'ai **muté `App.jsx:1928` pour de vrai** dans un
arbre extrait du commit (jamais le dépôt) et **lancé le banc à chaque fois** —
six mutations, dont cinq qu'O1 n'a pas jouées.

La question posée : **rougit-il vraiment si le refus devient inconditionnel ?**
**Oui pour la mutation qu'O1 décrit, et pour trois autres régressions que j'ai
construites. Non pour une cinquième, et le rouge qu'on obtient alors ne vient
pas de la structure mais d'une ancre littérale — qui donne par ailleurs un faux
rouge sur une réécriture équivalente.**

| ma mutation de `App.jsx:1928` | régression réelle ? | ⑪ (structure) | ⑫ | ce que ça dit |
|---|---|---|---|---|
| **A** l'oubli sorti de son `if`, tous les mots présents *(le cas d'O1)* | oui | **ROUGE** | rouge | attrapée par la structure ✔ |
| **G** garde réduite à `istVerweigert(e)` | oui — une projection perd sa marque | **ROUGE** « et SOUS `!istProjektion(key)` » | rouge | ✔ |
| **E** deux `schreibMarkeVergessen(key)` dans la branche | oui | **ROUGE** « il n'y a qu'UN oubli » | rouge | ✔ |
| **H** l'oubli AVANT la phrase, les deux gardes intactes | oui | **ROUGE** « journal, puis la phrase, puis l'oubli, puis la sortie » | rouge | ✔ |
| **C** `(!istProjektion(key)&&istVerweigert(e))‖true` | **oui — l'oubli est inconditionnel** | **VERT** | rouge, **par l'ancre** | **trouvaille ①** |
| **D** `istVerweigert(e)&&!istProjektion(key)` | **non — strictement équivalent** | vert | rouge, **même ancre, même motif** | **trouvaille ②** |

---

## Ce qui est juste, et c'est l'essentiel

**La preuve d'O1 se reproduit exactement.** J'ai posé sa mutation A dans l'arbre
du commit : **⑪ et ⑫ rouges, les DOUZE autres vertes**. C'est mot pour mot ce
qu'il annonce, et c'est bien le point de S1-bureau — avant le durcissement, ces
douze-là étaient tout ce qu'il y avait.

**Et ⑪ attrape plus que ce qu'O1 a éprouvé.** Ses sept faits ne sont pas
décoratifs : j'ai construit trois régressions qu'il n'a pas jouées, et chacune
tombe sur le fait qui la concerne, nommément —

- la garde réduite à `istVerweigert(e)` tombe sur « **et SOUS
  `!istProjektion(key)`** » : une projection perdrait sa marque ;
- l'oubli en double tombe sur « **il n'y a qu'UN oubli dans cette branche** » ;
- l'ordre inversé tombe sur « **journal, puis la phrase, puis l'oubli, puis la
  sortie** ».

Lire l'appariement des parenthèses puis des accolades, au lieu de chercher trois
sous-chaînes, était le bon remède.

**⑫ ne peut pas passer en refusant tout** : chaque faux geste vérifie d'abord
qu'il **s'est appliqué** (`expect(mutant).not.toBe(vraie)`), et la clause finit
en exigeant que le détecteur dise **oui** à la vraie ligne
(`Object.entries(bonne).filter(([, v]) => !v)` vide). C'est la précaution que la
plupart des bancs de mutation oublient.

**Les gardes de la pièce tiennent.** `App.jsx` est **réellement intouché** :
`git diff` vide entre le parent et le commit, **22 593 → 22 593** lignes. Le banc
croît de **+130 / −0** et n'est cité **par personne**, ni par ligne ni par nom :
ses insertions aux lignes 71, 157, 169 et 179 ne périment rien. Et **⑨ et ⑩
portent désormais leur réserve en clair** — elles disent ce qu'elles ne prouvent
pas, ce qui est exactement la leçon de S1-bureau appliquée à soi-même. Banc tel
que livré : **14/14**.

---

## ① La structure laisse passer une garde vidée de sa force

Mutation **C** : la garde reste, et ne garde plus rien.

```js
if((!istProjektion(key)&&istVerweigert(e))||true){schreibMarkeVergessen(key); …}
```

Le comportement est **exactement le dommage que S1-bureau décrit** — l'oubli de
la marque devient inconditionnel, donc un TUNNEL perd sa marque et une saisie
qui n'est pas perdue disparaît de l'écran. C'est ce que la clause ⑩ prétend
garder, et ce que ⑪ a été écrite pour garder à sa place.

**⑪ reste VERTE.** Elle lit la condition et y trouve `istVerweigert(e)` : le
fait « l'oubli est SOUS `istVerweigert(e)` » est vrai **textuellement** et faux
**en force**. Les sept faits passent.

Le seul rouge vient de **⑫**, et son motif le dit :

```
AssertionError: le bloc garde est bien celui du fichier:
expected 'if(!istKollision(e)){console.warn("[s…' to contain 'if(!ist…
```

C'est l'ancre `expect(vraie).toContain(BLOC)` — une **égalité littérale** sur la
ligne. Elle ne remarque pas que le comportement a changé : elle remarque que la
ligne n'est plus celle qu'on avait recopiée. Le banc tient donc C **par
accident**, et par le seul mécanisme que ce durcissement était censé remplacer.

Le remède est à portée, et ne demande pas un outil neuf : `gardesAutour` rend
déjà le **texte de la condition**. Il suffit d'exiger que ce texte soit la
conjonction des deux tests et **rien d'autre** — pas un disjoint de plus — au
lieu de vérifier que chacun y figure. Alors C rougit sur ⑪, par son propre
motif.

## ② La même ancre donne un faux rouge sur une réécriture équivalente

Mutation **D** : je permute les deux conjonctions, rien d'autre.

```js
if(istVerweigert(e)&&!istProjektion(key)){ … }
```

C'est **strictement le même code** : mêmes gardes, même corps, même ordre, même
comportement — `&&` est commutatif et aucun des deux tests n'a d'effet de bord
(`istProjektion` lit une clef, `istVerweigert` lit une erreur). Rien n'a
régressé.

**Le banc rougit quand même** : ⑫, et **le même motif que pour C** — « le bloc
garde est bien celui du fichier ».

Le banc dit donc **la même chose** d'une régression réelle (C) et d'une
réécriture inoffensive (D), et il ne peut pas les distinguer. Les deux faces du
même fait : ce qui porte la charge en C n'est pas la lecture de structure mais
une chaîne recopiée, et une chaîne recopiée crie au loup dès qu'on reformate.

C'est la raison de ne pas laisser l'ancre porter la preuve. Si ⑪ exige la
condition **exacte** (normalisée sur l'ordre des conjonctions), C rougit et D
reste vert — et l'ancre de ⑫ peut redevenir ce qu'elle voulait être : la
vérification que les mutations partent bien de la vraie ligne.

---

## Ce que je n'ai PAS couvert

- **Le comportement à l'exécution** : je mute le texte et je lis ce que le banc
  en dit. Je n'ai pas monté le miroir pour voir un tunnel perdre sa marque —
  c'est l'enchaînement que le banc mesure par la structure, et c'est ce que la
  coordination m'a demandé de juger.
- **Les douze autres clauses** : je les ai vues vertes sous six mutations, je ne
  les ai pas éprouvées pour elles-mêmes (⓿ à ⑧ gardent d'autres faits).
- **`gardesAutour` sur des cas tordus** : une parenthèse dans un commentaire à
  l'intérieur d'une condition, un `if` sans accolade imbriqué. L'aide dit gérer
  le `;` sans accolade ; je ne l'ai pas poussée là.
- Les huit autres bancs d'O1, son eslint, son `i18n.coverage` et son gate sweep :
  je prends ses chiffres tels qu'il les donne, je ne les ai pas rejoués.
- La suite entière.
