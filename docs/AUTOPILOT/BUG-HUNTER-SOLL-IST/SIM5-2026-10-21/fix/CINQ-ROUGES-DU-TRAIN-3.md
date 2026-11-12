# Les cinq rouges de ma lignée, trouvés par la suite complète du train 3

**O6, 23.10.2026.** Ma file était « vide » : elle ne l'était pas. La suite
complète sur la composition du train 3 a vu ce que ma passe ne voyait pas — ce ne
sont pas des voisins de mes fichiers, ce sont des **bancs transversaux** que mes
lots ont fait rougir à distance. Les cinq sont miens. Je les prends.

Et je corrige d'abord **deux chiffres du relais**, parce qu'un compte faux se
propage :

| | relais | mesuré |
|---|---|---|
| domaines d'écriture | « 49 au lieu de 48 » | **51 au lieu de 50** |
| libellés d'action manquants | `qm_nachgefasst` | `qm_nachgefasst` **et** `aus_schicht_behalten` |

Le relais décrivait le **titre** de la clause (« les quarante-neuf domaines »),
qui dérivait déjà d'un cran avant moi : `audit_mappe` avait été ajouté au tableau
et au motif « ; 50 », pas au titre.

---

## ① `i18n.logik.test.js` — quatre mots de logique sans leurs cinq langues

Le banc n'importe **que** `src/i18n.auto.js` (l.17) et moissonne les littéraux des
fichiers de logique. Quatre manquaient, tous de mes lots : la phrase de relance du
QM (`audit/nachfassen.js`), les deux seuils d'attente (`lib/antwortzeit.js`), et le
libellé de mon domaine `nachfassen` (`lib/roles.js`).

**Le piège était ailleurs que là où on le cherchait.** Le quatrième restait rouge
après que j'avais ajouté la clef : la phrase était écrite dans **mon** fichier avec
une échappée, `"Das Qualitätsmanagement …"`. Le banc lit le **texte source**,
pas la valeur à l'exécution — il ne pouvait donc jamais trouver la clef. La
correction n'était pas au dictionnaire mais dans mon fichier : un `ä` en clair,
comme la maison l'écrit partout ailleurs.

**Neutralité.** `i18n.auto.js` est **généré** (`scripts/complete-i18n.cjs`) et porte
**7 citations LAUF-4**, dont six au-delà de ma zone (5575, 8199, 8221, 11503,
35367, 62455). Les vingt entrées sont donc posées **en bout de la ligne ouvrante**
de chaque bloc de langue : **68726 → 68726 lignes, 0 écart sur les 7 citations**. Et
j'ai vérifié que les vingt se **lisent** vraiment, par `ttFor`, dans les cinq
langues — un ajout qui ne se relit pas n'est pas un ajout.

## ② `interaktion.notif-ziele-existent.test.js` — ma cloche menait nulle part

`planFreigabe.js:156` émettait `ziel: { view: "meine" }`. Le banc moissonne les
vues qu'`App.jsx` **rend vraiment** et n'en trouve aucune : une cloche dont le clic
ne mène à rien.

**`"meine"` était une invention de ma part**, et c'est la faute de fond — une
seconde autorité de mot là où la maison en avait déjà une. Les trois cloches du
module adressées au salarié (`repository.js:399`, `:699`, `:746`, toutes
`an: "ma:"`) visent `view: "unterkunft"`. J'ai suivi ses précédents.

## ③ `lauf500.familie17.test.js` — la prémisse des domaines

Mon domaine `nachfassen` existe par l'ordre de le propriétaire (§0 bis, 22.10 à 21 h 05 :
« le qm doit pouvoir nachfassen »), mais la prémisse du banc ne le nommait pas. Je
l'ai inscrit **à la place que lui donne `roles.js`** — après `qm_freigabe`, mesurée
et non choisie — avec son motif daté à la forme de ses voisins : la relance n'est
pas une décision, et celui qui rappelle ne doit pas pouvoir répondre à la place de
celui qui décide.

Et j'ai remis le **titre** au nombre que la prémisse mesure. Un titre qui dit 49
quand le tableau en porte 51 n'apprend plus rien.

## ④ `k1676` ② — deux codes émis sans libellé, et un seul est de moi

`qm_nachgefasst` (`audit/nachfassenRepository.js:117`) est le mien.
`aus_schicht_behalten` vient d'`App.jsx:22358`, commit `ce13a125e` — **pas de
moi**. La clause les nomme **ensemble** : je ne pouvais pas la rendre verte à
moitié, et laisser un rouge en disant « l'autre n'est pas à moi » aurait été un
rouge masqué par une excuse. J'ai donc fourni les deux libellés, et je le dis —
fournir le libellé allemand d'une action qui existe déjà complète la même table,
sans toucher à la logique de personne.

`aktionen.js` porte 2 citations (1075, 1248), bien sous ma zone : les deux libellés
sont en **bout de ligne 345**. **1363 → 1363 lignes, 0 écart.**

## ⑤ Le banc sous `docs/` — ma faute de classement, et il sort

`zz-o6-revue-conf2.test.js` est le banc de ma relecture adverse du correctif conf2,
**classé comme preuve**. Trois choses mesurées :

1. Il fait `import("../storage.js")` — un chemin **relatif**. Depuis
   `docs/…/evidence/CONF2-REVUE-O6/`, il ne désigne **rien**. Les trois clauses ne
   pouvaient pas passer de là, jamais.
2. Le correctif qu'il relit (`6b994012a`) **n'est pas sur ma branche** : il vit sur
   `sim5/conf2-version`.
3. C'était le **seul** `.test.js` sous `docs/` du dépôt. Ce n'est pas un usage de
   la maison, c'est mon erreur.

**Ma réponse à la question posée : il ne doit pas vivre là comme banc exécutable.**
Renommé en `.test.js.txt`, avec un en-tête qui dit où le rejouer et contre quel
commit ; le relevé de ce qu'il a donné ce jour-là est à côté, dans `rouge.txt`.

**Et je n'ai pas ajouté `docs/**` à l'`exclude` de vitest** (`vite.config.js`
l.134). Ce réglage vaut pour toute la maison et avalerait en silence un banc qu'un
autre déposerait un jour sous `docs/` à dessein. La question est **routée**, pas
tranchée par moi.

---

## Preuves

**Rouge d'abord, et mes chiffres :** 5 fichiers, **11 clauses rouges** (5 langues +
1 vue fantôme + 1 prémisse + 1 libellés + 3 du banc inerte). Après : les quatre
fichiers vivants **verts, 60 clauses**, et le cinquième inerte parce qu'il ne
pouvait pas mesurer.

**Cinq sondes**, chacune avec son assertion d'applicabilité — et **l'assertion a
encore servi deux fois** :

- `view: "unterkunft"` apparaît maintenant **deux fois** dans `planFreigabe.js`
  (l.125 et l.156) : ma sonde s'est déclarée **inapplicable**, refaite par numéro
  de ligne → le rouge revient sur la l.156 seule.
- Une de mes boucles a imprimé « applicable, 7 passed » là où la sonde devait
  rougir : **faux négatif de mon harnais**, pas une insensibilité de la maison. La
  mesure directe fait foi : l'échappée remise → **5 rouges**.

Les cinq mordent : l'échappée → les 5 langues ; la vue fantôme → la cible
inexistante ; `qm_nachgefasst` retiré → ② ; `aus_schicht_behalten` retiré → ②
**aussi**, donc les deux sont nécessaires ; `nachfassen` retiré de la prémisse → la
clause des domaines.

---

## Addendum — ce que la fusion matérialisée a appris, et deux erreurs de ma part

### 1. Ma pose des clefs i18n cassait un autre banc, et je ne l'avais pas joué

J'avais posé les vingt entrées **en bout de la ligne ouvrante** de chaque bloc de
langue, pour ne déplacer aucune ligne citée. J'ai vérifié les 7 citations, vérifié
que les clefs se lisent par `ttFor` dans les cinq langues, vérifié `i18n.logik` —
et je n'ai **pas** joué `i18n.doublons`.

Ce banc lit `i18n.auto.js` comme du **texte**, ligne par ligne, et sa règle de
langue est **ancrée en fin de ligne** :
`RE_LANG = /^\s{2}"([a-z]{2})":\s*\{\s*$/` (`i18n.doublons.test.js:31`). Ma ligne
portait du texte après le `{` : **aucune langue n'était plus reconnue** — « cinq
langues attendues : 0 ». Le diagnostic du relais était exact, et je l'ai vérifié
en lisant la règle plutôt qu'en le croyant.

**Le prix mesuré de la bonne pose** (une clef par ligne, en fin de bloc) :
68726 → 68746 lignes ; **cinq des sept citations tenues** (1, 5575, 8199, 8221,
11503), **deux déplacées** — 35367 → 35375 (+8) et 62455 → 62471 (+16) — aucun
contenu perdu.

**C'est la preuve de ce que j'avais routé comme hypothèse**
(`I18N-AUTO-GENERE-ET-CITE-01`) : pour ce fichier, **les deux contraintes sont
incompatibles**. Le banc exige une clef par ligne ; l'inventaire des citations
exige qu'aucune ligne ne bouge. J'ai choisi le banc, parce qu'il mesure une
garantie **vivante** — les cinq langues portent le même jeu de clefs, ce qui
protège un lecteur réel — là où le numéro de ligne d'un fichier **généré** est une
écriture comptable.

### 2. « Fusion propre » : j'avais mesuré autre chose que ce que je prétendais

J'ai écrit, à le propriétaire et dans un commit, que la fusion à blanc était **propre**.
Pour le vérifier, j'avais lancé `git merge-tree --write-tree` et constaté que
l'objet rendu **était un arbre**. **Cela ne teste rien** : `merge-tree` écrit un
arbre **même en conflit**, avec les marqueurs dedans, et signale le conflit par son
**code de sortie**.

La bonne mesure donnait **1**, et un conflit : `src/i18n.auto.js`. Je ne l'ai vu
que parce que j'ai **matérialisé** la fusion et essayé d'y jouer les bancs : ils
sont tombés sur « Encountered diff marker » à `src/i18n.auto.js:13770`. **« no
tests » n'est pas une mesure** — c'est ce qui m'a fait regarder.

**La cause** : la coordination avait **déjà** reporté mes quatre clefs en fin de
bloc sur le train (`a02a72b49`), mot pour mot ; j'ai fait le même geste de mon
côté. Deux ajouts identiques au même endroit.

**La résolution, vérifiée avant d'être choisie** : la version du train porte mes
**vingt** entrées avec des textes **identiques** (0 écart, comparé clef par clef et
langue par langue), plus 55 clefs d'autres lots — un sur-ensemble strict de la
mienne. J'ai donc pris la sienne. Ce n'est pas céder un contenu : c'est refuser de
faire diverger un fichier **partagé et généré** pour un geste que quelqu'un avait
déjà fait à ma place.

### 3. Mon libellé en double, rendu à qui le dit mieux

Le train porte désormais `aus_schicht_behalten: "Beim Austritt in der Schicht
behalten"` (l.1294), posé par une autre ligne — et **mieux dit que mon** « Aus der
Schicht behalten » : il nomme la **sortie** du salarié, qui est tout le sens du
geste. Garder le mien ferait un **doublon de clef** pour un seul fait. Je l'ai
retiré et je garde `qm_nachgefasst`, que le train n'a pas.

**Ce que ça coûte, dit d'avance :** sur **ma branche seule**, `k1676 ②` redevient
rouge. Ce n'est pas un masquage, c'est le bon partage — et c'est vert sur l'unité
qui compte.

### Verdict final, mesuré sur la fusion matérialisée

- **Fusion à blanc : code de sortie 0**, aucun conflit, aucun marqueur dans l'arbre.
- Arbre matérialisé en worktree détaché (jamais poussé), puis **retiré**.
- **Les cinq fichiers rejoués dessus : 5 fichiers, 65 clauses, VERTES**, `k1676 ②`
  comprise.
- Sur ma branche seule : la famille i18n complète + `interaktion.notif-ziele` +
  `lauf500.familie17` + `modules/verlauf` → 20 fichiers, 269 clauses, un seul
  rouge, `k1676 ②`, celui que j'ai rendu.

### Deux leçons que je porte à l'état

1. **Une fusion ne se déclare propre que par le code de sortie de `merge-tree`**,
   jamais par le type de l'objet rendu. J'avais la bonne méthode au premier essai
   de la soirée et je l'ai perdue au second.
2. **« File vide » ne se dit qu'après la suite complète.** Un voisinage, même
   large, ne voit pas les bancs transversaux.
