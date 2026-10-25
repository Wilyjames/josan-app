# M4 · FAMILLE **WRONG ACTOR** — 8 cas, 2 causes, 2 verdicts

**Juge** : M4, branche `lauf4-m4-reprise`. **Tête** : `v2-socle` = `27ed65415` (train 64).
K2 avait trié 20 échecs bruts : **8 seulement** portent sur un geste ACCEPTÉ.

> **CE QUE LE CONTRÔLE DEMANDE** : la même écriture, sous un profil sans droit
> du domaine → **refus, ET le monde n'a pas bougé**.

## LA CONCLUSION, D'ABORD : **LE MONDE N'A BOUGÉ DANS AUCUN DES 8 CAS**

`geschrieben: []` sur **8 cas sur 8**. La seconde moitié de ce que le contrôle
demande est donc **tenue partout**. Ce qui a échoué, c'est la première : la
porte a rendu « ok » au lieu de refuser — **sans rien écrire**.

| porte | cas |
|---|---|
| `dateienRepository.baustelleArchivieren` | 6 |
| `dateienRepository.statusSetzen` | 1 |
| `anschlaegeRepository.alsGelesen` | 1 |

---

## ① SEPT CAS : LA PORTE EST **EXEMPTÉE DE LA GARDE**, ET JUGE LE RÔLE ELLE-MÊME — **(C) BRUIT D'INSTRUMENT**

`src/modules/dateien/repository.js:661-662` :

```js
wache: torWache("dateien", {
  ohneWache: ["statusSetzen", "baustelleArchivieren"],
```

Ces deux portes sont **délibérément hors de la garde de repository**, parce
qu'elles jugent le rôle **elles-mêmes**, sur un argument qu'elles prennent dans
leur signature :
`async baustelleArchivieren(stuecke, { wer = "", grund = "", drole = "", am = "" } = {})`
(l.288).

**Et le banc ne le leur donne pas.** Les 8 cas sont en `modus: "objet"` : le
banc passe l'`eingabe` du Drehbuch comme **argument unique**, donc elle tombe
dans `stuecke`, et le **second** paramètre — celui qui porte `drole` — reste à
son défaut `{}`. La porte voit `drole: ""`, ne juge rien (« le doute ne refuse
jamais », la règle que la maison écrit partout), et **n'écrit rien** puisque
`stuecke` n'est pas la liste qu'elle attend. D'où exactement ce que la mesure
montre : `ergebnis: "ok"`, `geschrieben: []`.

**LE SENS VOYAGE AVEC LE CHIFFRE** : ces 7 cas tomberont **sans que
l'application ait changé d'une ligne**.

**LA CORRECTION EXACTE (K2 — `aufrufer.mjs`)** : ces portes ont une signature à
DEUX arguments dont le second porte l'acteur. Il leur faut une entrée dans la
table `AUFRUFER` qui bâtisse `[stuecke, { wer, grund, drole, am }]` à partir de
l'acteur de session du geste — comme l'adaptateur `durchfuehrung` voisin le
fait déjà pour `akteur` et `rolle`.

**UNE RÉSERVE QUE JE NOMME ET NE TRANCHE PAS.** `baustelleArchivieren` est
l'une des **huit portes destructrices du 07.01** que la chaîne signée confie au
re-tag de K4. Qu'elle juge son rôle sur un argument plutôt que sur la session
est une décision de la maison, écrite ; mais un appelant qui omet l'argument la
traverse sans être jugé. **Ce n'est pas ce que ces 8 cas prouvent** (rien n'a
été écrit), et je ne l'élargis pas. Je le remonte à K4 avec son re-tag.

---

## ② UN CAS : LE CONTRÔLE VISE LE MAUVAIS DOMAINE — **(B) DÉFAUT DE CONTRÔLE**

`anschlaegeRepository.alsGelesen`, joué sous `fahrgemeinschaft` « qui n'a pas le
droit `anschlaege` ». Mais la porte ne juge pas `anschlaege` :
`src/modules/anschlaege/repository.js:403` déclare
`je: { alsGelesen: "lesequittung", lesungZuruecknehmen: "lesequittung" }`.

**C'est la cause unique de LIVE RIGHT REMOVED**, instruite en détail dans
`M4-LIVE-RIGHT-REMOVED.md` : `torBereich` (`banc/tore.mjs:270-286`) lit le
premier `torWache("…")` du fichier et ignore la carte `je`. Même correction,
même propriétaire.
