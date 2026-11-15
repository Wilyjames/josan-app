# Hotfix lecture-série — contrôle visuel et compteur de lectures sur un monde SEMÉ

M6.nav37, 15.11.2026, captures de 00:57Z à 01:17Z. Ordre M6 du 00:48Z (semis) et du 01:13Z (tête finale).

## Ce qui est mesuré, et sur quoi

Trois arbres, chacun vérifié par le CONTENU de `src/modules/chat/repository.js`, pas par sa liste
de commits — c'est le piège n°1 de ce couloir et je l'ai déjà fait à l'envers une fois :

| worktree | tête | marques `PASSE_*` | `fadenLesen` |
|---|---|---|---|
| `g40b` | `5fc8653fd6` (gel 40) | 0 | 0 |
| `hlec` | `95cd3f36f8` (hotfix 14.11) | 0 | 3 |
| `hlec2` | `6b485f05ac` (élargissement 15.11) | 5 | oui |
| `hlec3` | `505f518d5d` (tête finale) | 5 | oui |

Monde du banc PGlite, build LOCAL sans clés `VITE_SUPABASE_*`. Le staging et la prod n'ont pas été
ouverts (règle du propriétaire, non levée). Je prouve donc le code de ces têtes, pas l'artefact
servi par le staging.

**Semis** (c'est lui qui fait partir la lecture groupée) : la MÊME Baustelle occupe 3 Kästen de
chaque semaine du banc, donc 25 semaines portant chacune un fil à **2 fragments**. Avant le semis :
2 Baustellen sur 1 Kasten chacune, donc 0 fragment, `ids.length < 2`, et la branche groupée ne
partait jamais. Vérifié par commande sur `baustelleFragmentIds` AVANT toute capture.

**Compteur** : le harnais garde maintenant la query de chaque appel REST et compte, par capture,
les **allers**, les **clefs demandées** et les **octets rendus** sur `app_state`, séparément pour
`chat:konv:*`, `plan:week:*` et `plan:index`. Un `key=in.(a,b,c)` = 1 aller / 3 clefs ; en série,
3 allers / 3 clefs.

Deux écrans (Wochenplan chez einsatzleiter, Kommunikation › Team chez master), 390 et 1440 px,
clair et sombre, **deux passes par arbre**, arbres alternés pour que les deux soient pris dans la
même fenêtre de temps (le semis du banc fabrique des décalages par rapport à l'instant courant).

## ① L'écran : aucun écart stable, 0 défaut

32 captures, **0 défaut** : 0 message console, 0 requête sortante, 0 erreur REST, 0 bouton nu,
0 élément collé, aucun écran manqué.

Méthode à trois termes : bruit de l'arbre contre lui-même (passe 1 / passe 2), puis arbre contre
arbre. Un écart n'existe que s'il dépasse le bruit.

| | bruit hotfix | bruit gel 40 | croisé | verdict |
|---|---|---|---|---|
| Wochenplan 390 clair | identique | 99 px | **identique** | aucun écart |
| Wochenplan 390 sombre | 26 px | identique | 26 px | sous le bruit |
| Wochenplan 1440 clair | identique | identique | **identique** | aucun écart |
| Wochenplan 1440 sombre | 323 px | 2 009 px | 2 009 px | sous le bruit |
| Komm › Team 390 clair | 350 px | 97 px | 307 px | sous le bruit |
| Komm › Team 390 sombre | 89 px | 97 px | 46 px | sous le bruit |
| Komm › Team 1440 clair | 89 px | 97 px | 46 px | sous le bruit |
| Komm › Team 1440 sombre | 89 px | 99 px | 48 px | sous le bruit |

**Mesures DOM identiques sur les 32 captures** (hauteurs, paddings, gaps, pastilles, fils).

Le seul « texte différent » est une horloge — « 02:04 » contre « 02:02 » sur le Schwarzes Brett —
et les deux passes du MÊME arbre diffèrent de la même façon : c'est le confondant de temps, pas
une différence d'arbre.

## ② Les lectures : écart nul, et la raison est mesurée

Tour 2, passe 2, les deux arbres dans la même fenêtre de temps (allers / clefs) :

| capture | arbre | `app_state` | `chat:konv` | `plan:week` | `plan:index` | plus gros aller |
|---|---|---|---|---|---|---|
| Wochenplan 390 clair | 6b485f05ac | 31/54 | 1/5 | **0/0** | 1/1 | 11 clefs / 8 325 758 o |
| Wochenplan 390 clair | gel 40 | 31/54 | 1/5 | **0/0** | 1/1 | 11 clefs / 8 325 758 o |
| Wochenplan 390 sombre | 6b485f05ac | 23/52 | 1/5 | 0/0 | 1/1 | 11 clefs / 201 242 o |
| Wochenplan 390 sombre | gel 40 | 23/52 | 1/5 | 0/0 | 1/1 | 11 clefs / 201 242 o |
| Wochenplan 1440 clair | 6b485f05ac | 21/52 | 1/5 | 0/0 | 1/1 | 11 clefs / 201 242 o |
| Wochenplan 1440 clair | gel 40 | 22/52 | 1/5 | 0/0 | 1/1 | 11 clefs / 201 242 o |
| Komm › Team 390 clair | 6b485f05ac | 22/49 | 1/1 | 0/0 | 2/1 | 8 clefs / 201 242 o |
| Komm › Team 390 clair | gel 40 | 22/49 | 1/1 | 0/0 | 2/1 | 8 clefs / 201 242 o |

Écart total : **0**, sauf **−1** aller `app_state` sur les deux captures 1440 (21 contre 22) — en
faveur du hotfix, et à la hauteur du bruit. Le tour 1 (`95cd3f36f8` contre le gel 40) donne le
même résultat : 0 écart sur les 8 captures.

Deux raisons, mesurées et non supposées :

1. **La lecture des fils est DÉJÀ groupée au gel 40** : `chat:konv` = 1 aller pour 5 clefs sur les
   deux arbres. `src/main.jsx:12` allume `lesenBuendeln(true)`, et `lib/rohLesung.js` regroupe les
   `sGet` d'un même instant — or le gel fait `Promise.all(ids.map(sGet))`. Le `sGetViele` de
   `fadenLesen` ne change donc rien dans un vrai navigateur.
2. **`plan:week` n'est JAMAIS lu au clic Wochenplan** : 0 aller, 0 octet, sur les deux arbres,
   toutes les captures. `planBasis(tag)` est déjà chargé par l'écran du plan, donc la branche que
   `wocheDerPasse` regroupe n'est pas prise. Et `plan:index` est lu 1 à 2 fois, pas 11 ni 44.

Le banc d'unité du hotfix n'est pas faux pour autant : il mocke `window.storage` sans allumer le
groupage, et mesure donc un chemin que l'app n'emprunte pas telle qu'elle est livrée.

## ③ Le poids de l'aller groupé (question de M4)

Dans mon monde, le poids **attribuable** à la passe de lecture est **0 octet** : `plan:week`
0 aller / 0 octet sur les deux arbres.

L'aller de **8 325 758 o pour 11 clefs** existe, mais il pèse **exactement pareil au gel 40** : c'est
le miroir au premier login, et il n'apparaît qu'à la PREMIÈRE capture d'un tour (~201 242 o ensuite).
`PASSE_VORAUS` ne le fabrique pas.

**Limite franche : mon monde n'exerce pas le chemin que l'élargissement vise.** Pour voir les 12
semaines voisines partir ensemble, il faudrait un monde où l'écran du plan n'a pas chargé la semaine
(`planBasis` vide) — c'est le monde du banc d'unité de ma-a, pas le mien. Je ne certifie donc PAS
le poids du pire cas de `PASSE_VORAUS` ; je certifie qu'au clic Wochenplan réel, il n'y a rien de
plus à payer, ni en allers, ni en clefs, ni en octets.

M6 a lu ce chiffre en prod et me l'a transmis à 01:13Z : 19 `plan:week:*` pour 985 725 o au total,
le plus gros à 238 348 o, donc un pire aller `PASSE_VORAUS 12` ≈ 0,98 Mo. Ce chiffre n'est pas le
mien et je ne l'ai pas vérifié — je le cite comme venant de M6.

**Je n'ai pas mesuré le temps.** Mon banc compte des allers, des clefs et des octets. Je ne
mesurerais pas honnêtement des millisecondes sur une machine qui fait quatre passes en parallèle.
Le temps vient des bancs d'unité (socle-reseau 9,2 s → < 0,9 s à +300 ms ; ma-a 44 → 0 unitaire).

## ④ La tête finale `505f518d5d`

Seul écart avec `6b485f05ac` : la ligne 17, l'import `imFlugLesen` retiré. Vérifié que le symbole
n'est plus référencé — il n'apparaît plus qu'une fois dans le fichier, dans le commentaire de cette
même ligne. `lib/imFlug.js` reste importé par `lib/dokument/serverZaehler.js` et
`modules/datencenter/quellenTeil.js`, le module ne disparaît donc pas du bundle.

**Les deux builds sont identiques octet pour octet** : 159 fichiers, mêmes noms, 0 différent.
Contrôle : `dist-hlec2` contre `dist-g40b` n'a que 64 noms communs sur 159, dont 2 fichiers
différents — mes builds distinguent bien les arbres. La capture de confirmation sur `hlec3` rend
les mêmes compteurs au chiffre près.

Donc : **la mesure faite sur `6b485f05ac` est une mesure de `505f518d5d`.**

## ⑤ Ce que je n'ai PAS prouvé

- **Les magasins des fils sont vides dans le banc.** Vérifié par requête : 0 clef `chat:konv:*`
  dans `app_state` (sur 136 clefs). La branche groupée part bien — 1 appel, 5 clefs — mais sur des
  magasins vides. Je prouve le NOMBRE de lectures et l'écran ; je ne prouve pas la fusion des
  messages entre fragments. C'est le banc d'unité qui l'assure (`gesamt` / `ungelesen` égaux).
  J'avais lancé un tour semant 6 messages par Kasten pour combler cela ; M6 l'a arrêté à 01:16Z
  (« pas de tour en plus »), et je rends donc sans.
- **Le pire cas de `PASSE_VORAUS`**, voir ③.
- **Le chemin du staging** : captures locales, staging et prod jamais ouverts.

## ⑥ Une question, pas un verdict

`PASSE_MS = 3000` : les données du plan (`plan:index`, `plan:week:*`) sont servies depuis la passe
pendant 3 s, la passe étant vidée par `aufSchreiben` à toute écriture locale. C'est un comportement
nouveau, et il n'est derrière aucune clé AUS. Je le signale ; c'est M4 qui tranche.

## Fichiers

- `lectures-tour1-95cd3f36f8.txt` — écran + lectures, hotfix 14.11 contre gel 40
- `lectures-tour2-6b485f05ac.txt` — écran + lectures, élargissement contre gel 40
- `compteurs.json` — les compteurs des 34 captures, sans aucun texte d'écran (E78)
- `builds.txt` — le diff des deux dists, et son contrôle

Aucun nom de personne, aucun texte d'écran, aucun secret dans ce dépôt (E78 vérifié par grep).
