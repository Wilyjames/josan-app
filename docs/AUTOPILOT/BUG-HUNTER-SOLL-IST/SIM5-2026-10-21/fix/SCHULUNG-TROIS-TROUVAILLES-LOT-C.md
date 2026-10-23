# SIM5 lot A — les trois trouvailles du lot C, bâties, et les deux rouges qui étaient de moi

**23.10.2026** · sur consigne de l'utilisateur, **qui prime sur le GEL** de la
coordination (le GEL venait d'une autre session, pas de lui).
Deux chantiers, dans cet ordre : les deux rouges que j'avais laissés non
tranchés, puis les trois trouvailles de la relecture du lot C (`26e8f5669`).

---

# PARTIE I — les deux rouges de `kontrollen.test.js` étaient de MOI

Mon dossier précédent écrivait : *« je n'ai PAS joué leur contrefactuel »*.
Il est joué, et il tranche **contre moi**.

| arbre | `lauf4/kontrollen.test.js` |
|---|---|
| `c042973c0` (sans mon lot) | **9/9 vert** |
| chez moi | **2 échecs / 7** (① et ③) |

Mon « indice sérieux » était juste — mais il n'était qu'un indice, et c'est
maintenant une **cause mesurée**. C'est la seule chose qui compte.

## La cause, et surtout ce qu'elle n'était PAS

J'ai d'abord cru que le Gate Sweep **ne voyait pas** ma cloche. **Faux**, et
mesuré en jouant le moteur (`balayen`) directement :

```
verwaltungRepository.schulungLoeschen   NOTIFICATION   gruen   l.1931
```

Le banc compare **deux artefacts commités** : `soll` vient de
`src/diagnose/gate-sweep.json` — qui dit bien `gruen`, l'outil l'avait écrit
et mon `c010089bc` l'a commité — et `ist` vient des **fichiers de jour** du
Drehbuch, qui disaient encore `ohne`. C'était donc **le fichier de jour qui
était en retard sur le code**, pas le code qui était faux.

## Le remède est celui de la consigne : l'outil, jamais la main

`scripts/v10/lauf4/kontrollen.mjs` a un mode d'écriture (sans `--pruefen`).
Joué d'abord en lecture seule pour mesurer l'étendue — **« 1 fichier(s) à
régénérer »**, un seul jour, `2026-11-27` — puis pour de vrai. Banc **9/9**.
**Aucun de ces JSON n'a été édité à la main.**

## Et l'outil a nommé lui-même un reste, que j'ai comblé

Son fichier régénéré portait :

> « le Gate Sweep dit NOTIFICATION gruen, mais FAKTEN n'a pas de `glocke`
> pour cette porte : **à compléter** (voir `bericht.glockeManquante`) »

Mesuré avant d'agir : `glockeManquante` valait **1 sur la base** et **2 chez
moi** — l'un des deux était donc bien le mien.

Clef posée dans la fiche de `verwaltungRepository.schulungLoeschen`, avec
l'idiome des fiches voisines, et le destinataire **lu** dans la fiche et non
deviné : son `eingabe.id` est `vt2609-up-m02-2026-12-01`, et l'ancienne
attente nommait « les cloches de m02 » → `ma:m02`, `konto` `p-vt2609-m02`.

Après, `glockeManquante` revient à **1** (le préexistant, pas le mien), et le
fichier de jour que l'outil réécrit dit le vrai : profil `mitarbeiter`,
`wert: schulung_abgesagt`, `an: ["ma:m02"]`, attente « *l'avis existe pour le
bon destinataire, et pour lui seul* ». **Cette phrase est de l'outil.**

---

# PARTIE II — les trois trouvailles du lot C

## (1) `AVIS_WEG_TEXT` n'était plus moissonné — et le défaut est de moi

**Le plus intéressant des trois, et il m'apprend quelque chose.** En
remplaçant le littéral par la constante, j'ai supprimé quatre copies d'une
même phrase — **et je l'ai rendue invisible au moissonneur d'i18n**, qui lit
des littéraux et voit désormais un `Identifier`. **Le gain et le coût étaient
dans le même geste, et je n'avais vu que le gain.**

La clause (cas ⑫) lit **la constante elle-même**, importée du module : si
quelqu'un renomme la phrase allemande sans traduire la nouvelle, elle rougit.
Une clause qui recopierait le littéral ne protégerait rien — elle garderait
l'ancienne phrase.

**Elle était verte dès son écriture**, et je le dis : c'est une **garde**, pas
un correctif. Sa valeur est entièrement dans l'avenir.

## (2) La date dès que *quoi que ce soit* d'autre que `bezahlt` change

Le lot C a raffiné ma règle **une seconde fois** : éditer une pièce
incomplète est l'occasion de la compléter ; la marquer payée ne l'est pas.

### Et ma première implémentation avait un trou, trouvé par ma propre mesure

J'avais écrit la comparaison sur **les clefs de `alt` seul** — l'enregistrement
stocké, « qui EST la forme du magasin ». Le cas ⑬ l'a réfutée : un ancien
enregistrement **ne porte pas** un champ ajouté depuis, donc **ajouter** un
`notiz`, un `baustelle` — ou un `ort` — n'était **pas vu**. C'est exactement
le cas vivant : les anciennes Schulungen ne portent pas `ort`, que j'ai
ajouté hier.

Corrigé en comparant **l'union** des clefs des deux côtés. Et `nichtInhalt`
écarte ce qui n'est pas du contenu, chaque entrée avec sa raison :

| clef | pourquoi écartée |
|---|---|
| `bezahlt` | **l'exemption elle-même** |
| `id`, `clientRequestId`, `avis` | identité et transport, pas du contenu |
| `maName`, `maFehlt`, `status`, `tage` | **l'enrichissement d'écran** |

**Et cette liste a une autorité, mesurée** (cas ⑮ bis) : les quatre clefs
d'écran sont exactement celles que `schulungenAngereichert` pose —
`src/modules/verwaltung/logic.js:869-882`, et **non** `repository.js`, que ma
première passe d'évidence avait interrogé par erreur.
Si quelqu'un en ajoute une cinquième sans l'écarter, un « bezahlt seul »
depuis la liste enrichie se mettrait à exiger une date — et la clause rougit
**avant** que l'écran se trompe.

C'est le point sur lequel j'ai le plus hésité : une liste de champs est une
seconde autorité, et je m'en méfie depuis la tolérance Kraftstoff. La parade
n'est pas de l'éviter — c'est de la **brancher sur une autorité réelle** et
de la mesurer.

## (3) L'avertissement du Papierkorb vient APRÈS le mot de succès

Je l'avais mis **avant**, dans l'appelant, pour ne pas toucher
`RueckwegKnopf`. Le lot C a raison : **un avertissement qui précède le succès
se lit comme un échec.**

J'avais écrit, dans mon propre dossier, que ne pas toucher le composant était
« mieux qu'un 1:1 ». C'était vrai pour les lignes et **faux pour l'ordre des
mots à l'écran** — la vraie mesure était celle que je n'avais pas faite.

`RueckwegKnopf` retient donc maintenant ce que `onGrund` lui **rend**, et le
dit après son mot de succès. **Deux lignes remplacées, 76 → 76** : son contrat
s'élargit d'un retour facultatif, et aucun de ses 18 renvois par numéro ne
bouge. L'appelant **rend** le libellé au lieu de le crier.

### Et ma première version de ce geste était un DÉFAUT LARGE, trouvé ici

J'avais écrit `if (nachher)`. **Ce bouton sert DIX autres appels dans le même
écran**, et j'ai mesuré ce que rendent les portes derrière eux :

| porte | ce qu'elle rend |
|---|---|
| `dokumentWiederherstellen` (l.1074), `dokumentTypWiederherstellen` (l.745), `kostenWiederherstellen` (l.2977), `psaArtikelWiederherstellen` (l.3130), `psaBestellungWiederherstellen` (l.3353) | `return neu` |
| `dokumentEndgueltigLoeschen` (l.1020), `dokumentTypEndgueltigLoeschen` (l.770) | `{ id, endgueltig: true, … }` |
| `psaLieferungStornieren` (l.3250) | la Bestellung trouvée |
| `urlaubVorlageEntfernen` (l.2457) | `{ entfernt: true, … }` |

**Toutes rendent un objet truthy.** Chacun des dix autres retours du
Papierkorb se mettait donc à crier **« ⚠ [object Object] »** après un geste
réussi — dix écrans abîmés pour en réparer un.

Le contrat est donc **étroit** : `typeof nachher === "string" && nachher`.
Un libellé, ou rien. Les dix autres redeviennent inertes.

**Pourquoi mon banc ne pouvait pas le voir** : il n'éprouve que l'appel de la
Schulung. Et je dis la limite de la clause ⑰ qui le garde : la maison n'a **ni
jsdom ni testing-library**, le clic n'est pas jouable, c'est donc le *texte* du
composant qui est relu — comme le font déjà ⑦ et ⑮. Ce qui *est* mesuré pour
de vrai, lui, c'est le fait qui rendait `if (nachher)` dangereux : le retour
brut d'une porte est bien un objet truthy.

**Et ma propre phrase a fait rougir ma propre clause** : ma contre-assertion
interdisait `/if\s*\(\s*nachher\s*\)/`, et le commentaire de la ligne *nomme*
`if (nachher)` pour dire que c'était un défaut. Réancrée sur l'**acte** — le
`if` suivi de l'appel au toast. C'est la seconde fois dans ce lot qu'une
assertion de moi visait la prose au lieu du geste.

Contrefactuel joué : **sans** le correctif 1 échec / 17 verts, **avec** 18/18.

---

# Le 1:1, mesuré contre la base du lot

| fichier | base `c042973c0` | maintenant |
|---|---|---|
| `verwaltung/repository.js` | 3900 | **3900** |
| `verwaltung/logic.js` | 1472 | **1472** |
| `verwaltung/components/VerwaltungBereich.jsx` | 3113 | **3113** |
| `verwaltung/components/RueckwegKnopf.jsx` | 76 | **76** |
| `notifications/ereignisse.js` | 2081 | **2081** |
| `scripts/v10/lauf4/kontrollen.mjs` (40 citations) | 1999 | **1999** |

**Aucune ligne d'i18n dans ce tour** : `AVIS_WEG_TEXT` est la clé du premier
tour, déjà 5/5. Les +25 lignes face à la base (`src/i18n.auto.js`, 69046 →
69071) sont celles du premier tour.

**Une erreur de mesure de moi, écrite** : ma première passe a compté la phrase
dans `src/i18n.js` et trouvé **0**. Ce n'est pas le fichier des traductions —
elles vivent dans `src/i18n.auto.js`, où la phrase est bien **5 fois**, et
absente de la base. Le zéro était à moi, pas au dépôt, et il aurait fait
écrire une fausse alarme dans ce dossier.

# Les bancs

- `sim5-schulung-trois-portes-lieu-et-date.test.js` + `sim5-schulung-avis-ort-und-datum.test.js` : **32/32** (31 + la clause ⑰)
- `lauf4/kontrollen.test.js` + `audit-schirm-rendu.test.js` : **197/197**
- `src/modules/verwaltung` : **81 fichiers, 1035 tests**

Rouge d'abord, les deux fois : **2/9 puis 9/9** pour les artefacts ;
**3 rouges / 13 verts puis 31/31** pour les trouvailles.

# Un commentaire périmé de moi, corrigé au passage

Le bloc du cas ⑮ disait encore « **aucune seconde liste de champs n'a été
écrite** ». Une liste *a* été écrite depuis — `nichtInhalt` — précisément
parce que parcourir les clefs d'`alt` seul laissait passer un champ **ajouté**.
Le commentaire disait donc le contraire de son propre code, et ⑮ bis existe
pour ce prix-là. Corrigé.

# Les suites voisines

`src/modules/notifications`, `lohn`, `ln` : la course a en fait balayé
**272 fichiers / 3331 tests, tous verts** (sortie 0). Je ne l'appelle pas la
suite complète : la base en compte **285**, et les rouges préexistants que
j'ai nommés vivent dans les fichiers qui manquent à ce compte.

# Ce qui reste ouvert, et n'est pas à moi

`glockeManquante: 1` (préexistant) · les 4 rouges préexistants
(`leser-anker-poser`, `m4-rejeu`, `wortlaut-507`, `agenten-11-09-rezepte`) ·
`liens.test.js` ⑧, prouvé absorbable par la chaîne du train · les 3
trouvailles Kraftstoff non retenues · le zéro d'octobre A17 ·
`"Thema ist Pflicht"` traduit **0/5** · **l'heure d'une Schulung**, commandée
et jamais nommée.
