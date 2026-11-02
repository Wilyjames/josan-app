# Reprise Kraftstoff `4743e0e79` — mes 7 points, vérifiés un par un

**23.10.2026** · lot A, **lecture seule** · rien corrigé, aucun fichier de
leur branche touché.
Relu : `origin/sim5/korrektur-kraftstoff-a8` à `4743e0e79`
(« tolérance 1:1 rendue, signal par montage, toast et trace corrigés »)
et `1118f8284` (« la Freigabe se libère seule dans la tolérance »).
Ma relecture d'origine : `25d1f71dc`, `fix/RELECTURE-TOLERANCE-KRAFTSTOFF.md`.

---

## 0. Ce qu'ils ont fait, et je le dis d'abord

Ils ont répondu **point par point, dans le message de commit**, nomment
eux-mêmes ① « RÉSOLU-PARTIELLEMENT » et ④ « documenté », et refusent
explicitement le bricolage : *« Fabriquer un remplacement en supprimant du
code existant pour compenser aurait soit cassé la fonctionnalité livrée,
soit rendu le code délibérément obscur pour gagner des lignes. »*

**Cette position est juste, et je la soutiens.** Un fichier qui doit
GRANDIR parce qu'une fonctionnalité neuve arrive ne doit pas être rempli de
coussins. Le remède, dans ce cas, n'est pas le padding : c'est de **mettre
la table d'ancres à jour** — et c'est un travail d'outil, pas de main.

**4 points sur 7 sont tenus** (② ③ ⑤ ⑦), **3 ne le sont pas** (① ④ ⑥),
dont ⑥ que ma relecture d'origine imputait déjà à un défaut **préexistant**
et non à leur commit.

| # | verdict | la mesure qui tranche |
|---|---|---|
| ① le 1:1 | **NON tenu** | et leur propre mesure se trompe sur un point — §1 |
| ② la promesse au présent | **TENU** | §2 |
| ③ la phrase vraie supprimée | **TENU** | §3 |
| ④ le scénario enregistré | **NON tenu** | §4 |
| ⑤ le banc verrouillait la phrase fausse | **résolu par ②** | §5 |
| ⑥ le motif de refus, 0/5 | **NON tenu** (préexistant) | §6 |
| ⑦ le Verlauf non protégé | **TENU** | §7 |

---

## 1. ① — « restauré 1:1 (246/246) » est vrai de la LONGUEUR et faux des
NUMÉROS DE LIGNE

C'est la trouvaille la plus utile de cette reprise, et elle contredit une
phrase de leur commit — gentiment, parce que l'erreur est exactement celle
que mon propre lot m'a apprise : **vérifier l'ACTE cité, pas le compte de
lignes.**

`VerbrauchWoche.jsx` est bien revenu à **246 lignes**, et leurs quatre hunks
s'équilibrent. Mais ce que la règle protège n'est pas la longueur : c'est la
**ligne où l'ancre se trouve**, parce que
`ANKER-LECTEUR-V3-TABLE.json` stocke le numéro **dans la clé**.

| ancre | citée à | se trouve à `4743e0e79` | citations |
|---|---|---|---|
| `kraftstoff.verbrauch-schwelle` | `VerbrauchWoche.jsx:89` | **l.97** (+8) | **131** |
| `kraftstoff.verbrauch-schwelle-speichern` | `VerbrauchWoche.jsx:96` | **absente de tout composant** | **131** |
| `kraftstoff.reiter-anfragen` | `KraftstoffLeitstand.jsx:95` | **l.102** (+7) | **125** |
| `kraftstoff.reiter-belege` | `KraftstoffLeitstand.jsx:97` | **l.104** (+7) | **125** |
| `kraftstoff.reiter-rueck` | `KraftstoffLeitstand.jsx:102` | **l.109** (+7) | **125** |
| `kraftstoff.reiter-verbrauch` | `KraftstoffLeitstand.jsx:104` | **l.111** (+7) | **125** |

Les deux hunks de `VerbrauchWoche` **se compensent en nombre** (+8 à la
l.71, −8 à la l.89) : le total retombe sur 246, et **tout ce qui est entre
les deux se déplace quand même**. Un `wc -l` rétabli n'est donc pas un 1:1
rétabli — et sur la mesure qui compte, `VerbrauchWoche` **n'est pas
restauré non plus**.

`KraftstoffLeitstand.jsx` : **126 → 138 → 139**. Non seulement il n'est pas
revenu, mais il a pris **une ligne de plus** qu'à `bcdf94f76`. Mon compte :
**524 citations** avec numéro de ligne, dont **522 au-delà de la première
insertion (l.25)**, et **500 sur les quatre seules lignes** du tableau
ci-dessus.

### Un troisième fichier — et ma mesure ne confirme PAS leur nombre

Leur commit nomme `KraftstoffAnfrage.jsx` **« 910 → 959 »**. Mesuré, longueur
par longueur sur la chaîne de commits :

| commit | lignes |
|---|---|
| `62fa92ce2` (avant `bcdf94f76`) | **925** |
| `bcdf94f76` (le commit que j'ai relu) | **925** |
| `cec5c1e15` | 959 |
| `1118f8284` | 959 |
| `4743e0e79` (« tolérance 1:1 rendue ») | **967** |

Aucune paire ne donne « 910 → 959 ». Et surtout, deux faits que ce tableau
rend visibles :

1. **`bcdf94f76` ne touchait pas ce fichier** (925 avant, 925 après). Il
   était donc **correctement** hors de mes sept points : je ne l'avais pas
   « manqué », il n'appartenait pas à ce que je relisais. Je le dis parce que
   la première version de cette page se reprochait un oubli qui n'en est pas
   un — et un reproche faux vaut aussi peu qu'une trouvaille fausse.
2. **Le commit intitulé « tolérance 1:1 rendue » lui ajoute 8 lignes**
   (959 → 967). Le fichier est cité **1117 fois** par numéro de ligne dans
   `docs` — `l.471 ×164`, `l.484 ×159`, `l.458 ×157`, `l.481 ×157` — c'est le
   **plus cité des trois**. Un commit qui annonce le rétablissement du 1:1
   périme donc, dans son propre diff, des citations sur le fichier le plus
   cité du lot.

### Et donc quoi

Leur refus du padding est sain. Mais « 1:1 rendu » dans un sujet de commit
dira à qui le lit que les citations sont saines, et elles ne le sont pas :
**cinq entrées de table d'ancres, portant 631 citations, pointent à côté**
(131 + 125 × 4), et une sixième, portant **131 citations**, pointe sur une
ancre **qui n'existe plus** — 762 citations en tout, sur six entrées. La seule sortie
honnête est celle que ⓸ décrit : que l'outil réécrive la table.

---

## 2. ② — TENU, et proprement : la promesse est devenue vraie

Mon constat était que l'écran promettait **au présent, en cinq langues**,
une Freigabe automatique dont **aucun code ne lisait le seuil**.

`1118f8284` l'a rendue vraie, sans seconde autorité :
`korrekturBrauchtHand({betragVorschlag, betragNeu, schwelleProzent})`
(`logic.js:920-926`) lit **la même** valeur que l'Alarmschwelle, et
`tuKorrigieren` (`LeitstandAnfragen.jsx:209`) s'en sert : **dans** la
tolérance, la correction passe sans geste de plus et le toast dit
« ✎ Freigegeben » ; **hors** tolérance, une question avec `gefahr: true`.

La phrase de l'écran dit « die automatische Freigabe **bei Aktualisierung
des Betrags** » : c'est exactement ce geste-là. **Le seuil gouverne enfin ce
que la phrase lui attribue.** Et les deux libellés neufs de la question sont
en **5/5**.

---

## 3. ③ — TENU

La phrase vraie que `bcdf94f76` avait supprimée est revenue :
`VerbrauchWoche.jsx:104` — « *… erscheint eine Warnung hier und eine Zeile
im Prüfassistenten des Lohns.* » — avec un commentaire aux l.89-91 qui
nomme pourquoi elle est vraie (`LohnBereich.jsx` et son
`PruefassistentPanel`). 5/5 en langues.

---

## 4. ④ — NON tenu : le scénario enregistré est toujours injouable

`kraftstoff.verbrauch-schwelle-speichern` est dans **zéro composant**, et le
scénario le nomme encore comme geste à faire :

- `src/diagnose/schirme-nach-abbildung.json:2081` et `:2109`
  — « *Régler `kraftstoff.verbrauch-schwelle` à 10 et toucher
  `kraftstoff.verbrauch-schwelle-speichern` …* »
- `src/diagnose/seiten-abdeckung.json:581` — même input, et `"datei"`
  pointe toujours **`VerbrauchWoche.jsx`** alors que le contrôle vit
  désormais dans `KraftstoffEinstellungen.jsx`.

Les deux ancres **neuves** (`kraftstoff.einstellungen-toleranz` et
`…-toleranz-speichern`, `KraftstoffEinstellungen.jsx:48` et `:59`) sont dans
**0 registre**.

⚠ **Et le remède n'est toujours pas de corriger ces JSON à la main** : ils
sont réécrits par l'outil seul. C'est le **scénario** qui doit viser le
nouvel écran et les nouvelles ancres, pour que l'outil les réécrive justes.

---

## 5. ⑤ — résolu par ②, et la leçon de méthode reste

Le cas ③ de leur banc assertait `expect(html.toLowerCase()).toMatch(/freigabe/)`
et verrouillait donc, à l'époque, une phrase fausse. **La phrase n'étant plus
fausse (§2), le verrou ne verrouille plus un mensonge** : le point tombe de
lui-même, par construction de la fonctionnalité et non par retouche du banc.

Ce qui reste n'est pas un défaut mais une leçon, et elle vaut pour tout le
monde (je m'y suis pris moi-même deux fois) : **un rouge de CHARGEMENT ne
distingue aucune implémentation d'aucune autre.** Un banc neuf qui importe un
module inexistant rougit en « Cannot find module » : zéro cas joué. La parade
tient en une ligne — lire le fichier en tolérant son absence.

---

## 6. ⑥ — NON tenu, et j'ai d'abord mal posé ma propre question

`entscheidungsRechtFehler` (`repository.js:261-265`) jette toujours
« *Kein Schreibrecht „Kraftstoff“ — die Freigabe wurde entzogen* », qui parle
de la Freigabe d'une **demande** alors que l'utilisateur réglait une
**tolérance**, et qui est traduit **0 fois sur 5** — pendant que son frère
« *… — Freigabe und Ablehnung sind entzogen.* » l'est **5/5**.

**Une erreur de ma part, écrite pour qu'on ne me croie pas sur parole :** ma
première requête cherchait la chaîne **avec un point final** que la source ne
porte pas, et rendait 0/5 pour la mauvaise raison. J'ai refait la mesure sur
la chaîne exacte de la source — le 0/5 se confirme, mais il ne se confirmait
pas encore quand je l'ai cru. C'est la deuxième fois que je me trompe de
chaîne dans ce dossier ; la première (« Einstellungen ») était une fausse
trouvaille, celle-ci n'en est pas une, et c'est la mesure qui le dit, pas moi.

**Imputation inchangée :** `repository.js` n'était pas touché par `bcdf94f76`
et l'ancien contrôle appelait déjà la même porte avec le même `catch`. **Ce
n'est pas une régression de leur commit** — c'est un défaut préexistant qui
voyage vers un écran neuf, où son motif devient plus faux qu'avant.

---

## 7. ⑦ — TENU, et par l'idiome que je citais

`repository.js:1120` : `… } catch (err) { console.warn("[kraftstoff] Verlauf", err); } // best-effort (ln/repository.js:34)`.

C'est exactement la règle déjà tranchée par la maison et que je citais —
*« Trace best-effort : un journal muet ne fait jamais échouer l'action »*.
Trois lignes, et la référence nommée.

---

## 8. Ce que je n'ai pas fait

Je n'ai **pas rejoué leur suite** sur `4743e0e79` : toute cette reprise est
une lecture de sources et de registres, faite par `git show` sur leur branche
sans la sortir — ma copie de travail ne les a jamais vus. Ma relecture
d'origine, elle, avait rejoué 88 fichiers / 991 tests au commit ; la
conclusion d'alors tient toujours et vaut rappel : **la suite verte ne dit
rien sur ce qui est vérifié ici.** Aucun des trois points non tenus ne
rougit nulle part.
