# Lot A — deux réponses, mesurées

## LA LIGNE DEMANDÉE, EN UNE LIGNE

> **OUI** — la serrure était chargée pour chaque banc (`setupFiles` de
> `vite.config.js` l.128-129, course en `npx vitest run` nu) et **aucun de mes
> rouges n'est un échec de réseau** ; mais **aucune course complète n'a encore
> RENDU son total** sur cet arbre, celle par segments tourne et le total suit.

*(Q2 est fermée par la coordination : Lohn a confirmé `nachweis.js:1183` —
`b6e626fc4`, déjà dans `a0a535e20`. Le §Q2 ci-dessous reste pour la trace.)*

**23.10.2026** · réponses aux deux questions posées en relance par la
coordination. Chacune est vérifiée avant d'être donnée.

---

## Q1 — « ta suite COMPLÈTE tenait-elle la serrure `c018d8e19` ? »

### OUI, la serrure était active d'un bout à l'autre

- `setup-netzsperre.mjs` est dans les `setupFiles` de **`vite.config.js`
  (l.128-129)**, à côté de `setup-uebersetzungen.mjs` et
  `setup-vorlagen.mjs`.
- Ma course était un `npx vitest run` **nu**, qui lit cette config : la
  serrure se charge donc pour **chaque** fichier de banc, sans que j'aie
  rien à faire ni rien à passer en ligne de commande.
- `c018d8e19` est un **ancêtre** de l'arbre que j'ai joué (`c010089bc`) —
  vérifié par `git merge-base --is-ancestor`.
- **Aucun de mes six rouges n'est un échec de réseau ni de la serrure** :
  les six sont nommés et tranchés dans `fix/SUITE-COMPLETE-SIX-ROUGES.md`,
  et aucun ne cite une sortie réseau.

### Mais la question mérite une précision que je ne peux pas taire

**Ma course a été arrêtée avant sa fin** (pour libérer le pas que vous
déléguiez) et **n'a jamais imprimé son total**. Je réponds donc :

- « la serrure était-elle tenue ? » → **oui**, et c'est mesurable comme
  ci-dessus ;
- « la suite complète était-elle verte ? » → **je ne l'affirme pas**, et je
  ne l'ai jamais affirmé. Ce que je tiens d'elle est la liste de ses six
  fichiers en échec.

Et **ma course n'a pas tourné sur `90292ae48`** comme la relance le suppose,
mais sur **`c010089bc`** — `90292ae48` est le commit qui a *corrigé* l'un de
ses rouges, donc *postérieur* à elle. Je le dis parce qu'un sha dans une
réponse doit désigner ce qu'il désigne.

### Une course par SEGMENTS est relancée, et c'est votre relevé qui me l'a appris

Le relevé de `c018d8e19` lui-même
(`evidence/NETZSPERRE/suite-avec-serrure.txt`) joue la suite en **quatre
segments** — `src/__tests__`, `src/lib/__tests__`, `src/data/__tests__`,
`src/modules` — et obtient de **vrais totaux** pour chacun. Mon `npx vitest
run` d'un bloc ne les donne qu'à la toute fin, ce qui est précisément ce que
mon arrêt a coûté. Je rejoue donc par segments, et le total partira dans un
commit.

### Et ce relevé m'apprend une chose qui RENFORCE mon constat ⑧

Il montre que **`liens.test.js` ⑧ était DÉJÀ ROUGE à `c018d8e19`**, avec le
même intitulé, avant que mon lot existe. Ajouté à mon contrefactuel, cela
donne l'histoire complète :

| arbre | `liens.test.js` ⑧ |
|---|---|
| `c018d8e19` | **rouge** (relevé de la serrure, mesuré par un autre) |
| `c042973c0` | **vert** (mon contrefactuel — la chaîne avait tourné entre-temps) |
| `c010089bc` | **rouge** (mes deux liens neufs) |

Ce banc rougit donc **à chaque fois que du code neuf arrive avant la course
de la chaîne**, et il reverdit à chaque course. C'est exactement ce que son
en-tête annonce (« un registre en retard sur le code se voit ici, pas au jour
du jeu ») et cela confirme, par une mesure que je n'avais pas faite moi-même,
que ⑧ n'est pas un défaut de mon code mais le signal d'un artefact à
régénérer au train.

---

## Q2 — « le trou `nachweis.js:1183` était-il dans ①②④⑤ ? »

### NON — et il n'est pas à rendre, il est DÉJÀ RENDU

`lot A : stundenProTag 0 rendu **a0a535e20**`

- Le marqueur est posé depuis ce commit-là, dans
  `etat/LOT-A-RENDUS.md` (l.16) ;
- `a0a535e20` est un **ancêtre de HEAD** (vérifié) ;
- la ligne est en place, et porte le test du magasin plus `Number.isFinite` :

```js
stunden: s.stundenProTag == null || String(s.stundenProTag).trim() === ""
  || !Number.isFinite(+s.stundenProTag) ? stundenProTag : +s.stundenProTag
```

- son banc est `src/modules/lohn/__tests__/sim5-stundenprotag-null-ist-eine-angabe.test.js`
  (10/10) ;
- sa **réserve a été levée** par `c042973c0` : 285 fichiers, 3333 tests
  verts sur `lohn` + `verwaltung` + `durchfuehrung`, les consommateurs de
  `kategorienAusDaten` et les deux producteurs du champ ;
- le dossier est `fix/STUNDENPROTAG-ZERO.md`, les pièces
  `evidence/STUNDENPROTAG-ZERO/rouge-et-vert.txt`.

**Il n'y a donc pas de nouveau sha à écrire pour lui.** Le pas proposé en
relance (« sinon → *lot A : nachweis 1183 rendu `<sha>`* ») n'a pas d'objet :
le travail existe, le marqueur existe, et refaire le commit créerait un
second sha pour un seul travail.

### Et le constat de Lohn se confirmait mot pour mot

Rappel de ce que ce rendu disait, parce qu'il est utile au train : `acb92faff`
(le rapport de Lohn) n'était joignable depuis **aucune** de mes branches, donc
je n'ai pas pu le relire — j'ai vérifié la ligne sur la **source primaire**
plutôt que de reprendre un constat que je ne pouvais pas lire. Son constat se
confirme mot pour mot.
