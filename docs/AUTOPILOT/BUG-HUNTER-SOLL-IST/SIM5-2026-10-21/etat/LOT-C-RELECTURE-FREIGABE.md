# Lot C — relecture adverse de la Freigabe auto de Kraftstoff (23.10, lecture seule)

Pièce : `sim5/korrektur-kraftstoff-a8`, commit **`1118f8284`**. **Rien corrigé.**
Six trouvailles, et la liste de ce que j'ai couvert sans rien trouver.

La pièce n'est **pas dans le train** : elle ne vit que sur sa branche. Tout est
donc réparable avant la fusion, et c'est pourquoi j'écris les numéros.

Les trois critères donnés par la coordination, dans l'ordre :

| critère | verdict |
|---|---|
| dans la tolérance, la Freigabe part seule | **tenu** — aucun geste de plus, comme avant |
| hors tolérance, elle attend une main | **tenu** — même `frage()` que `tuAnnehmen`/`tuAblehnen`, refus = rien d'écrit |
| une seule valeur de tolérance | **tenu pour la décision** (une constante, un lecteur, zéro copie) — **mais** le module tenait déjà une AUTRE tolérance d'argent : trouvaille ② |

---

## ① L'exemption silencieuse : sans estimation, l'argent part seul quel qu'il soit

`korrekturBrauchtHand` rend **`false`** dès que `betragVorschlag` est absent ou
≤ 0 — donc **aucune main**, quel que soit le montant corrigé.

Mesuré, la portée exacte : `betragVorschlag(km, verbrauchL100, preisEurL)`
(`logic.js:456`) ne rend `null` que si **`km == null`** — le prix a un secours
(`const preis = (sd && +sd.preis) || 2`, `KraftstoffAnfrage.jsx:251`) et la
consommation aussi (8 / 12 l par défaut). Le cas est donc borné aux Anfragen
**sans km calculé** : route non calculable, Besonderheit. Mais pour celles-là la
tolérance ne s'applique **jamais**, et **rien sur la carte ne le dit** : le
manager voit le même écran, sans estimation à côté, et la correction part seule.

C'est le cas où l'œil manque le plus : pas d'estimation = pas de base = la seule
garde possible serait une main. Le banc **nomme** ce choix et le fixe à `false`
(sonde ⑦, « on ne juge pas ce qu'on ne connaît pas ») : c'est assumé, pas
oublié. Mais l'ordre — « un montant DANS la tolérance se libère seul, HORS
tolérance il attend une main » — ne tranche pas le cas « **pas de tolérance
calculable** », et sur de l'argent le défaut retenu est le permissif.

## ② Deux tolérances d'argent dans le même module, et c'est celle de la consommation qui garde la caisse

Le module tenait **déjà** une tolérance d'argent :

```js
// src/modules/kraftstoff/plausibilitaet.js:27
toleranzBeleg: 0.1,      // 10 % d'écart versé/prouvé encore normal
```

utilisée l.69 (`Math.abs(diff) > betrag * R.toleranzBeleg`) pour lever un
**point de soupçon**. La pièce en ajoute une seconde — `VERBRAUCH_SCHWELLE_STANDARD = 20`,
réglable de 1 à 500 % — qui décide, elle, si l'argent **part sans main**.

Sur **la même carte** (`AnfrageKarte` calcule `plausibilitaet(a, …)` quelques
lignes plus bas), le manager voit donc un soupçon calculé à **10 %** et une
libération automatique calculée à **20 %**, sur deux comparaisons voisines
(versé/prouvé d'un côté, estimation/corrigé de l'autre).

Le critère « une seule valeur » est **tenu pour ce que la pièce implémente** :
une constante, trois lecteurs avec le même idiome, aucune copie — vérifié.
Il ne l'est pas au sens « une seule tolérance d'argent dans le module ». Et les
deux ne peuvent que diverger : l'une est câblée à 10 %, l'autre est réglable
jusqu'à 500 %.

## ③ Le réglage qui « ne bloque rien » bloque désormais de l'argent — jusqu'à 500 %

Le dépôt le dit mot pour mot, au-dessus de la porte d'écriture du seuil :

> « Le Kraftstoff-Manager regle le seuil. **Rien n est bloque par lui** : il dit
> seulement a partir de quand une semaine se signale. »
> — `src/modules/kraftstoff/repository.js:1089-1090`

Après cette pièce, ce même seuil décide **qui peut libérer un montant sans
main**. La phrase est devenue fausse, et elle est le commentaire d'en-tête du
réglage.

Et la borne vient de son ancien usage : `verbrauchRegelnSpeichern` refuse hors
de **1 à 500 %** (`repository.js:1095` et `:1108`) — une plage dessinée pour une
**alarme de consommation**. À 500 %, un montant corrigé à **six fois**
l'estimation se libère seul. L'écran des Einstellungen ne dit pas au manager
qu'en déplaçant son seuil d'alarme il déplace aussi la porte de l'argent.

## ④ Le bord exact : la clause promet plus large que son arithmétique ne tient

La sonde « écart exactement à la tolérance (20 % pour 20 %) » conclut que
« **la tolérance couvre son propre bord** » — et le prouve sur **un** montant
(60 → 72).

En rejouant son arithmétique mot pour mot
(`Math.abs(+betragNeu - betragVorschlag) / betragVorschlag * 100 > schwelle`)
sur les **2 000 montants de 0,10 € à 200,00 €**, le bord calculé au centime :

| sens | montants dont le bord exact exige une main |
|---|---|
| hausse de pile 20 % | **799 / 2 000** |
| baisse de pile 20 % | **707 / 2 000** |

Exemple : `0,70 € → 0,84 €` donne `20.000000000000004 > 20` → **main exigée**.
Le 60 → 72 de la sonde tombe, lui, dans les 60 % qui calculent exactement 20.

La direction est **sûre** (un clic de plus, jamais de l'argent libéré sans
main) : ce n'est pas un défaut d'argent, c'est une clause dont la phrase est
fausse pour quatre montants sur dix.

## ⑤ Dix-sept lignes INSÉRÉES dans un fichier qui porte 1 496 renvois par ligne

Hunk `@@ -203,0 +204,17 @@` dans
`src/modules/kraftstoff/components/LeitstandAnfragen.jsx`. Mesuré dans l'arbre
du commit lui-même :

| fichier | renvois | décalés | de |
|---|---|---|---|
| `LeitstandAnfragen.jsx` | 1 496 | **1 448** (au-delà de 203) | +17 |
| `kraftstoff/logic.js` | 62 | **62** (l'`import` inséré en 18) | +1, et +19 pour 11 d'entre eux |
| `i18n.auto.js` | 28 | **19** (au-delà de 6651) | +1 à +5 |
| `KraftstoffLeitstand.jsx` | 523 | **0** | — |

Les 1 448 vivent surtout dans les artefacts d'ancres, sous la forme
`anker@fichier:ligne` : `ANKER-LECTEUR-V3-PREUVES.json` 420,
`V3-TABLE` 331, `KONTROLLE-PREUVES` 270, `KONTROLLE-TABLE` 179,
`K7-PREUVES` 90, `DECKUNG-PLAN` 21, `KONTROLLE.json` 21…

**Sévérité telle qu'elle est : aucun banc ne rougit.** Vérifié sur les quatre
familles qui pouvaient mordre — `scripts/v10/lauf4/kontrollen.mjs` ne cite
aucun des deux fichiers (la fenêtre de sept lignes de son banc ⑦ n'est pas
concernée), aucun `drehbuch/*.kontrolle.json` non plus, aucun banc ne cite
`LeitstandAnfragen.jsx` par ligne, et les deux bancs qui citent `i18n.auto.js`
le font **en commentaire** (`sim5-abw-x04-…:22`, `agenten-r26-…:195`). Les
tables d'ancres n'ont qu'un seul consommateur, le script
`scripts/v10/lauf4/ecran/ankren-lecteur.mjs` : elles sont **périmées jusqu'à
régénération**, pas rouges.

**Mais le dégât a un visage précis.** `ANKER-LECTEUR-KONTROLLE.json` porte deux
décisions `ancre-a-poser` qui visent ce fichier — et l'une est le geste même de
cette pièce :

| décision | ligne visée | désignait | désigne maintenant |
|---|---|---|---|
| `kraftstoff-wieder-oeffnen` | `392` | `: <>{tt("Wieder öffnen")}</>}` | un affichage de `betragFreigegeben` |
| **`kraftstoff-freigabe-korrigieren`** | `395` | `))}` | une ligne **vide** |

L'instruction donnée à qui doit poser l'ancre de la Freigabe-Korrektur pointe
donc, depuis cette pièce, dix-sept lignes à côté — sur le geste qu'elle modifie.

Une sortie existe sans rien perdre : le bloc de 17 lignes est un `if` autonome
au début de `tuKorrigieren`. Il tient dans une fonction du module (`logic.js`,
posée **après sa dernière ligne**) plus l'extension de la ligne existante — le
geste exact que je viens de faire pour mon propre (14) après la même remarque.

## ⑥ Pendant que le réglage se charge, ce n'est pas la tolérance du manager qui s'applique

`KraftstoffLeitstand.jsx:120` passe
`schwelleProzent={qRegeln.data ? qRegeln.data.schwelleProzent : null}`, et
`qRegeln` est une requête (`VERBRAUCH_REGELN_QK`, l.48). Tant qu'elle n'a pas
rendu, la carte reçoit `null` et la fonction retombe sur les **20 %** de la
maison.

- manager réglé **plus strict** (1–19 %) : dans cette fenêtre, un écart
  intermédiaire **part seul** alors qu'il devait attendre une main ;
- manager réglé plus large (21–500 %) : l'écran demande une main de trop —
  inoffensif.

Fenêtre courte, et mise en cache après la première visite. Petit — mais c'est de
l'argent, et la direction permissive existe.

---

## Ce que j'ai couvert et qui n'a rien donné

- **La virgule allemande et le NaN** : `b = parseFloat(String(revBetrag).replace(",", "."))`
  puis `if (!(b >= 0)) { … return; }` — « 12,50 » est lu, NaN est refusé **avant**
  la porte. Le garde `betragNeu == null || !Number.isFinite(+betragNeu)` de la
  fonction est une ceinture, pas le seul rempart. Et une correction à **0 €**
  contre une estimation de 50 € donne 100 % > 20 % : **une main**.
- **Une seule valeur, un seul défaut, zéro copie** : `VERBRAUCH_SCHWELLE_STANDARD`
  (= 20, `verbrauchSchaetzung.js:55`) est lu par `verbrauchSchaetzung.js:244`,
  `repository.js:1085` et la fonction neuve, **avec le même idiome**
  `+x > 0 ? +x : STANDARD`. Aucune seconde constante pour cette décision.
- **Le piège « 0 retombe sur 20 »** : il n'est pas atteignable par le manager —
  la porte d'écriture borne la valeur **arrondie** à [1, 500]
  (`repository.js:1108`), et la maison a déjà payé puis fermé exactement ce
  trou (BUGS-947 S151-7, commentaire l.1100-1107).
- **La porte d'écriture** : `freigabeKorrigieren` garde le droit
  (`entscheidungsRechtFehler`) et reste un écrit atomique ; la pièce **déclare**
  que la décision de tolérance vit à l'écran, avant l'appel. Un seul appelant
  aujourd'hui (`hooks.js:208` → la carte), donc aucun contournement réel. C'est
  une règle d'argent à l'écran et non à la porte, et c'est écrit noir sur blanc.
- **Les deux sens** sont couverts (hausse ET baisse), et **un refus n'écrit
  rien** : le `return` est avant `setBusy(true)` et avant `korrigieren(…)`.
- **Les cinq langues** : le libellé neuf
  « Betrag weit von der Schätzung entfernt — trotzdem freigeben? » est **5/5**,
  et les trois réutilisés aussi (`Schätzung`, `Grund`, `Ja, freigeben`), comme
  `Freigegebenen Betrag angeben`. La question porte `gefahr: true` et c'est la
  **même** `frage()` que `tuAnnehmen`/`tuAblehnen`.
- **`KraftstoffLeitstand.jsx`** : une ligne remplacée par deux, et **0 renvoi**
  au-delà de 119 — rien de cité ne bouge de ce côté.
- **Le chemin de la carte** : `schwelleProzent` descend bien jusqu'à
  `AnfrageKarte` (prop ajoutée l.60, passée l.742), sans second appel de
  `verbrauchRegeln` — une seule lecture, celle d'Einstellungen.

## Ce que je n'ai PAS couvert

- **Je n'ai rejoué aucun banc de la pièce** : elle vit sur une autre branche.
  Ses 74 fichiers / 839 tests et ses 22 i18n sont **lus, pas rejoués**. Les huit
  sondes, en revanche, je les ai relues une à une et refait leur arithmétique.
- **Le poids pratique de ①** : je n'ai pas compté combien d'Anfragen réelles
  arrivent sans `route.kmGesamt`. Je donne le chemin, pas sa fréquence.
- **L'écran des Einstellungen** : je n'ai pas vérifié s'il annonce au manager la
  nouvelle portée de son seuil (③) ; je constate seulement que le commentaire du
  dépôt dit encore le contraire.
