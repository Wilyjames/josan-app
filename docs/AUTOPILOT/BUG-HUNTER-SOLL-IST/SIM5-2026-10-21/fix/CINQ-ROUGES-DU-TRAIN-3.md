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

Mon domaine `nachfassen` existe par l'ordre de Wilfrid (§0 bis, 22.10 à 21 h 05 :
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
