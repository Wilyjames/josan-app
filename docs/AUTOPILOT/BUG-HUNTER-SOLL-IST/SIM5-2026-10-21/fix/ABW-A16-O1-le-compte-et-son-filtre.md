# ABW-A16 — « bestätigt / noch nicht » : le compte et son filtre

**Lot** O1 « la coque » · **branche** `sim5/korrektur-o1` · 22.10.2026
**Fichiers** `src/legacy/App.jsx` (MaPlan + bloc A16 en fin de fichier),
`src/i18n.auto.js` (2 clés × 5 langues), `src/styles.js` (une ligne étendue),
`src/modules/kraftstoff/__tests__/be-2409-…zu.test.js` (clause ⑭ — **routé**, voir §5)
**Banc** `src/__tests__/sim5-a16-der-mitarbeiter-zaehlt-seine-bestaetigungen.test.js`
— rouge 17/18 avant, vert 18/18 après.

## 1. Le défaut

Le panneau MA montre l'état de CHAQUE Schicht depuis le n°303, et la barre du
bas le nombre de réponses encore dues : « Wochenplan bestätigen (3) ». Il ne
disait jamais **sur combien**. L'homme à sept Schichten dont trois attendaient
lisait « (3) » sans savoir s'il en avait confirmé quatre ou zéro — et pour
retrouver ces trois cartes il faisait défiler la semaine entière.

## 2. La correction

Trois lignes remplacées dans `MaPlan` et un bloc ajouté **après** la dernière
ligne du fichier (LAUF 4 : remplacer, jamais insérer) :

* `maBestZaehlung(eins,best)` → `{n,m}` ;
* `maUnbestaetigteKarten(eins,best)` → les cartes dues et non bestätigt ;
* `maSichtbareKarten(eins,best,nurUnbestaetigte)` → la liste que les jours affichent ;
* `MaBestZaehler` → `n/m` + le bouton du filtre, monté au-dessus de `.mdays`.

## 3. La liste n'est pas recopiée

Le module `bestaetigung` tient **deux** autorités, et ces fonctions ne font que
les lire :

* **`best.statusMap.has(e.id)`** — « cette Schicht doit-elle une confirmation ? »
  `wochenStatus` (`bestaetigung/logic.js:228`) écarte de sa carte les Einsätze
  non zählenden (storniert, Ausfall payé) : rien à confirmer, donc rien à
  compter. Réécrire ici le `wirk.zaehlt || unbestaetigt` de `zaehlende`
  (`logic.js:253`) aurait été le **deuxième calcul de la même règle** — la faute
  que ce journal traque depuis le n°97 — et il aurait divergé au premier motif
  ajouté. Le banc l'interdit (clause ⑪).
* **`best.statusVon(e).st`** — l'état, dans le vocabulaire du module.

Le dénominateur `m` est donc **le dû**, jamais « les cartes affichées » : la
carte grisée d'une Schicht stornierte reste à l'écran et n'entre ni au
numérateur ni au dénominateur (clauses ②, ⑦).

## 4. « unbestätigt », et non « offen »

La commande relayée nommait **deux** états (« bestätigt / pas encore »). Le
module en tient **cinq** (`logic.js:248` — bestaetigt · pendeln · geaendert ·
abgelehnt · offen). Construire deux états aurait rangé un **refus motivé** parmi
les réponses qui n'ont pas eu lieu.

Le compteur dit donc ce qu'il sait compter — le confirmé sur le dû — et le
filtre porte le nom exact de ce qu'il montre : **« Nur unbestätigte zeigen »**,
refus compris. C'est juste : la carte le dit en ✕ et la barre du bas le nomme
(« ✕ 1 abgelehnt — Einsatzleitung ist informiert »).

**Le filtre ne referme jamais la semaine sur elle-même.** La dernière
confirmation vide la liste filtrée, et le bouton qui rouvrirait tout disparaît
avec elle (il ne s'affiche qu'à `n<m`) : sans le repli de `maSichtbareKarten`,
le Mitarbeiter se retrouvait devant un plan vide sans rien pour en sortir
(clause ⑨).

## 5. Un rouge causé hors périmètre, et ce qui en a été fait

Le balayage des 148 voisins de **ABW-QM-TANKANFRAGEN** (geste précédent) a rendu
**un** rouge : `be-2409-der-leitstand-ordnet-den-tankbeleg-zu.test.js`, clause ⑭,
qui citait `onZuordnen={tbZuordnen} onAufheben={tbAufheben}` **mot pour mot**.
Depuis que le QM voit la file sans pouvoir la bouger, les deux mains passent
sous la condition du droit d'écriture.

Le **fait** que la clause tient — les deux mains vont aux deux portes du
repository — est intact ; c'était sa **mesure** qui datait d'avant le droit de
regard. Elle a été remise sur son fait, **au mot près, condition comprise**, et
le fichier est **hors de mon périmètre** : la décision est routée
(`ABW-QM-TANKANFRAGEN-BANC`). Les trois autres voies ont été écartées : laisser
le rouge (interdit), revenir en arrière (le QM reprendrait la main sur la file),
ou mettre le garde dans le handler — l'écran promettrait alors un bouton que la
porte refuse, exactement la faute que la clause ⑮ du **même banc** interdit.

## 6. Ce qui reste ouvert

**`ABW-A16-ZWEI-ODER-FUENF`** — la commande relayée demandait deux états, le
panneau en montre cinq et compte sur le dû. Si la coordination voulait vraiment
« confirmé / pas encore répondu » (le refus à part), c'est un **troisième**
nombre à l'écran, pas une autre lecture du même : à décider, non à supposer.

## 7. Mesures

* banc A16 : **18/18** (rouge 17/18 avant le code — deux des rouges venaient de
  mes propres clauses, voir le journal du banc : la septième forme de la faute
  des fenêtres, et une sandbox qui ne portait qu'une sœur sur trois) ;
* `be-2409-…zu.test.js` : **21/21** ;
* `i18n.coverage` 10/10 · `i18n.doublons` 5/5 · `audit-sprache-schluessel` 4/4 ·
  `audit-schirm-rendu` 185/185 · `seiten-abdeckung` 38/38 ·
  `p1.schirme-premium` 65/65 · `p0.design-premium` 63/63 ;
* `styles.js` : 21274 lignes **inchangées**, gabarit vérifié après écriture
  (`css.length = 1432472`) ;
* 240 voisins ciblés en cours de jeu au moment de ce commit.

---

## 8. AMENDEMENT DU 22.10 AU SOIR — le compte a changé de maison

Ce document décrit `maBestZaehlung`, qui **n'existe plus**. La coordination a
tranché le même soir, et elle avait raison : **une fonction locale à `App.jsx`
n'est importable par personne**, et le même nombre était demandé par trois
écrans (la carte du Mitarbeiter, le board de la Dispo, la Personalakte).

Le compte vit désormais dans `bestaetigung/logic.js` — `zaehlungVon`,
`unbestaetigteVon`, `standProPerson`, `STAND_WORT` — et les trois écrans le
**lisent**. Ce qui reste dans `App.jsx` n'est que le **passage** à la liste de
cartes de cet écran, par identifiant.

Ce qui est écrit ci-dessus **reste vrai du raisonnement** — le dû et non
l'affiché, « unbestätigt » et non « offen », le filtre qui ne referme pas la
semaine sur elle-même — et **faux de l'emplacement**. Le détail est dans
`fix/ABW-A16-BUREAU-O1-un-mot-un-juge-cinq-etats.md`, et mon banc d'écran a été
remesuré en conséquence (il tenait l'arithmétique ; il tient maintenant ce qui
est à l'écran, 13/13).
