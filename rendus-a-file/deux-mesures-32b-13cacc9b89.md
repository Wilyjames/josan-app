# DEUX MESURES contre `a/train-32b-assemblage-1111 @13cacc9b89`

A.file. Base : 292 commits au-dessus de la prod `3ec56f5625`, lot L `70fcdfe599` **FONDU, contenu
présent** (sonde). mig32-pret `3b98db8ee9` n'y est pas encore.

## 1. l-revue-b `182ee18bf5` — PROPRE, aucun recouvrement, et il porte plus que « 10–13 »

**Fonte : PROPRE.** 292 derrière / 34 devant, 42 fichiers, **zéro migration**, et **aucune
collision** avec aucun wagon du 32b.

**Recouvrement avec les fontes l-revue-b déjà faites : aucun.** Les trois sont dans l'histoire de la
base — `@fddbebab1` (train 30, fonte `edb748b0c1`), `@4f79a88806` (train 31, fonte `4293d3d7bd`),
`@6c8807169a` (train 32, fonte `20be5229c1`) — et **toutes trois sont ancêtres de `182ee18bf5`**.
La base de fusion les absorbe : rien ne se refond, rien ne se rejoue.

**Mais ce ne sont pas les lots 10 à 13 : ce sont les lots 3 à 13.** Vérifié lot par lot, par la
présence de chaque RAPPORT dans la base :

| lot | RAPPORT | dans la base |
|---|---|---|
| 2 | `6c8807169a` | **oui** |
| 3 | `d4cf2bc61f` | non |
| 4 | `20c49fb434` | non |
| 5 | `6b82ea79de` | non |
| 6 | `cb9f17c9b1` | non |
| 7 | `ec9cb3a264` | non |
| 8–9 | `59ec090e7a` | non |
| 10 | `3317059523` | non |
| 11 | `aaad8d5f11` | non |
| 12 | `823c265dfd` | non |
| 13 | `182ee18bf5` | non |

Seul le lot 2 est fondu. Le wagon apporte **onze lots**, n°16 à n°47 — dont `lib/geld.js` (n°40 :
trois endroits où le registre était lu BRUT et la saisie NETTOYÉE), `lib/kontrolle.js` (n°42),
`dokument/pdf.js` (n°37, n°38), `dokument/ablage.js` (n°39), la signature (n°43, n°44) et
`lib/istStorniert.js` (n°47). Sa base de fusion avec la nôtre est la prod `3ec56f5625`, parce qu'il
a fusionné `coord/train-ecrans-5` en `ebd89b00cd`.
**Rien à demander à personne : il se fond tel quel.** Mais compte onze lots à relire, pas quatre.

## 2. rev-dispoteam `d57a246b18` — NON, il ne se cueille pas seul. Mais il se fond en UN conflit.

### La réponse à ta question

`git cherry-pick -n d57a246b18` sur la base : **5 conflits**, donc non.
· Quatre de contenu : `src/modules/dispoteam/components/TeamChat.jsx`,
  `src/modules/dispoteam/gruppe.js`, `src/modules/dispoteam/komm/KommTeam.jsx`,
  `src/modules/dispoteam/komm/kommRubriken.js`.
· Un sur un banc **absent de la base** :
  `src/__tests__/mod-dispoteam-1111/p027-6-schwarzes-brett-in-team.test.js`, qui vient de
  **mod-dispoteam 13 `f453399977`** — le commit qui a fait la ligne « Schwarzes Brett », c'est-à-dire
  le premier point du sujet du correctif lui-même.

**Bon point quand même : le commit n'ajoute AUCUNE migration.** Son arbre contient `208000`, mais
elle vient de la chaîne (rev-chat 17 `61524bbb84`), pas de lui. Un cherry-pick ne porterait donc
rien côté base de données.

### Ses dépendances, mesurées fichier par fichier

| fichier en conflit | ce qui le précède sur la branche |
|---|---|
| `TeamChat.jsx` | mod-dispoteam 13 `f453399977` (P027-6) |
| `kommRubriken.js` | mod-dispoteam 6 `eb89515e02`, 11 `ece60b744a` |
| `gruppe.js` | mod-dispoteam 2 `372cf0b576`, 8 `a0c24f9f6b` ; rev-dispoteam 5 `8e0a0ff530`, 6 `dd8051551c` |
| `KommTeam.jsx` | **seize** commits, de mod-dispoteam 8 `a0c24f9f6b` à rev-dispoteam 10 `0a7da4798d` |

`src/modules/dispoteam/komm/postfachZahl.js` est **ajouté** par le correctif : rien de ce côté.
La branche porte aussi, fusionnées dedans, `a/mod-dispoteam-1111` (1–18), `a/mod-chat-1111` et
`a/rev-chat-1111` (1–17). Le correctif est au sommet de tout cela : c'est pourquoi un commit seul
ne tient pas debout.

### La voie qui marche : le fondre en tranche, et couper juste là

`d57a246b18` **en pointe** se fond avec **un seul conflit réel** :
`src/modules/chat/components/AlleMitarbeiterKanal.jsx` (base : LOT M 5 `674f37418b`, « écrire dans
Alle Mitarbeiter ne redessine plus tout le fil » ; wagon : rev-chat 16 `80350c8c18`,
« Nachricht zu lang (höchstens 2000 Zeichen) ») — plus le registre, que le train gagne.
58 commits, 122 fichiers, **une seule migration : `208000`**.

**Et le point décisif : la contamination est APRÈS le correctif.** `d57a246b18` est **ancêtre** de
`a8927acd0e`, et **513 commits** séparent le correctif de la tête `ebd16172cc`. **Couper à
`d57a246b18` évite donc la contamination entièrement** — c'est exactement la tranche propre que tu
cherchais, et elle s'obtient par un merge, pas par un cherry-pick.

Deux faits qui rassurent sur `208000` (`chat_faeden_nebendaten_verschieben.sql`) :
· c'est **le même blob** que celle de lot-c-sid — aucune divergence (règle 20 appliquée) ;
· **rev-dispoteam × lot-c-sid : 121 fichiers communs, fusion PROPRE.** lot-c-sid porte déjà
  l'essentiel de cette chaîne et les deux s'accordent. Si lot-c-sid entre, une grande part de ceci
  vient avec lui.

### Donc, ma recommandation

Fondre **`d57a246b18` comme wagon** (un conflit, `AlleMitarbeiterKanal.jsx`, à trancher entre la
correction de LOT M et celle de rev-chat 16 — les deux touchent « Alle Mitarbeiter », c'est un choix
de code, pas au train de le prendre seul), et **ne pas aller plus loin sur cette branche**.
Si tu tiens au cherry-pick malgré les cinq marques, le minimum à cueillir d'abord est
`f453399977` (mod-dispoteam 13) pour `TeamChat.jsx` et le banc P027-6 ; les trois autres fichiers
demandent la chaîne, pas un commit, et je ne la recommande pas en cueillette.
