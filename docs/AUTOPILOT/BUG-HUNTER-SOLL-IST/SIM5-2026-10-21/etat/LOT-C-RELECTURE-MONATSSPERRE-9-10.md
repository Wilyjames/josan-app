# Lot C — relecture adverse des portes MONATSSPERRE ⑨ et ⑩ d'O6 (23.10)

Pièces : `sim5/korrektur-o6`, ⑨ **`ca7b5bb16`** (`zuordnung.aendern`),
⑩ **`35010f149`** (`vertrag.aendern`). **Rien corrigé.** **Deux trouvailles**,
toutes deux **exécutées**.

**RELECTURE INTERROMPUE.** Le contre-ordre (MONATSSPERRE part au train 5, sur un
autre compte) est arrivé pendant la mesure. Ce rapport couvre **⑨ et ⑩
seulement**. Le point 4 d'O6 — **(a)** `kostenMonat`, **(b)** `loeschen`,
**(c)** `mitarbeiterEntfernt`, mes trois chemins de `c77233f1d` — **n'était pas
encore poussé**, donc rien à en relire. Et une piste sur ⑨ reste **non mesurée** :
je l'écris en fin de rapport plutôt que de la taire.

---

## Ce qui est tenu

**Le 1:1, encore.** `repository.js` **2 271 → 2 271** lignes sur les deux portes,
trois hunks, **tous équilibrés** (l'import l.40, `zuordnung.aendern` l.1228,
`vertrag.aendern` l.1375). Les 2 088 renvois du fichier restent valides. Le
calcul neuf vit dans `monatsTore.js` (277 → 322), cité **par personne**.

**Le raisonnement de ⑩ est juste, et plus fin que celui des neuf portes
d'avant.** Il distingue deux faits : les dates (calcul **emprunté** à
`belegungPatchMonate`) et le **montant**, qui ne déplace aucune date mais change
le coût de chaque mois recouvert. Et le troisième mot de la décision du 23.10
(« toute nuit, tout loyer **ou tout montant** ») est enfin employé là où il a
une conséquence.

**`kaution` est exclue à bon droit**, et je l'ai vérifié plutôt que de le croire :
`monatsKostenAm` ne la lit pas, et le crayon qui ne touche qu'elle demande
**zéro mois**. Une caution n'est pas un loyer ; la demander serait le sur-appel
qu'O6 nomme lui-même comme une faute à part entière.

**Témoin exécuté :** `betrag` 900 → 1 500 € demande bien
`[2026-07 … 2026-12]`, les six mois du bail.

---

## ① Le crayon éteint le loyer d'un mois clos par le `status`, et aucun mois n'est demandé

`vertragAktivAm` (`logic.js`) choisit le bail actif ainsi :

```js
&& zeitraumUeberlappt(v.von, v.bis, heute, heute) && clean(v.status) !== "Beendet"
```

Le `status` décide donc **quel bail existe** pour le calcul — en amont des deux
champs d'argent. Et `vertrag.aendern` écrit `patch` en bloc (`nv = {...v,
...patch}`) : `status` est patchable. **Exécuté :**

```
cout du 15.08, bail Aktiv   : 900 EUR
cout du 15.08, bail Beendet : 0 EUR
mois demandes par le crayon qui ecrit status:"Beendet" : []
```

Le loyer d'août tombe à zéro, et le verrou n'est **pas consulté une seule fois**.
C'est **exactement** l'effet que la porte ⑧ a bouché sur `vertrag.beenden`
(« cette porte ÉTEIGNAIT du loyer dans un mois clos sans rien demander ») —
obtenu ici par le crayon, qui vient d'être verrouillé pour les dates et le
montant mais pas pour le champ qui commande les deux.

La cause est précise et petite : la liste `GELD = ["betrag", "nebenkosten"]` est
relevée dans `monatsKostenAm`, ce qui est la bonne méthode — mais le coût d'un
mois dépend d'un **étage de plus en amont**, `vertragAktivAm`, qui lit `status`
et les bornes. Les bornes sont couvertes ; `status` ne l'est par aucune des deux
listes. Un `status` qui passe à « Beendet » agit comme un `bis` ramené avant le
mois, et devrait demander la même étendue.

## ② Un montant écrit avec une virgule demande tous les mois, même inchangé

La comparaison est :

```js
Number(neu[f] || 0) !== Number(alt[f] || 0)
```

`Number("900,00")` vaut **NaN**, et `NaN !== NaN` est **vrai**. **Exécuté**, un
patch qui repasse le **même** montant « 900,00 » :

```
patch qui REPASSE le MEME montant « 900,00 » : [2026-07 … 2026-12]  (6 mois)
le meme en nombre (900 -> 900, inchange)     : []                   (correct)
```

Donc si la saisie arrive avec la virgule — la graphie de la maison, celle
qu'`euro()` produit — **tout** crayon sur un bail devient impossible dès qu'un
seul des mois recouverts est clos : changer le partenaire, corriger une note,
rien de monétaire. C'est le sur-appel que ⑩ écrit vouloir éviter, deux
paragraphes au-dessus de la ligne qui le produit.

**Ma réserve, et je la donne entière :** je n'ai **pas** vérifié ce que le
formulaire envoie réellement. Si le champ est un `input type="number"`, la valeur
arrive en point et le cas ne se produit pas depuis l'écran ; il resterait pour
un import ou un appel direct. Le remède ne dépend pas de la réponse : comparer
par la même autorité de mot que le reste de la maison (la lecture de nombre qui
tolère la virgule, comme `repository.js` le fait déjà pour
`verbrauchRegelnSpeichern` : `Number(String(x).replace(",", "."))`) rend la
comparaison juste dans les deux graphies.

---

## La piste que je n'ai PAS mesurée, sur ⑨

⑨ appelle `belegungPatchMonate`, qui ne regarde que `von` et `bis`. Or une
Zuordnung porte aussi `geplant` / `tatsaechlich` (son propre Verlauf les
imprime : `${z.geplant}/${z.tatsaechlich}`) et une part manuelle gardée par
`anteilSummeFehler` (« la somme des parts manuelles de la maison doit faire
100 % »). Si la **répartition** du loyer d'un mois dépend de ces champs — ce que
`kostenJeKopf` = `monatsKostenAm / koepfeAm` laisse penser — alors ⑨ a, pour les
têtes et les parts, exactement le trou que ⑩ a bouché pour le montant : un
chiffre d'un mois clos qui change sans qu'aucune date bouge.

**Je ne l'affirme pas** : je n'ai pas tracé qui lit `anteil` pour l'argent d'un
mois, et je n'ai rien exécuté là-dessus. C'est une piste, pas une trouvaille, et
c'est la première chose que je reprendrais si la relecture continuait.

## Ce que je n'ai PAS couvert

- **Le point 4 d'O6** — (a) `kostenMonat`, (b) `loeschen`, (c)
  `mitarbeiterEntfernt` : rien n'était poussé à l'heure du contre-ordre.
- **Les bancs des deux portes** : je ne les ai pas joués (⑨ 158 lignes, ⑩ 177).
  Mes deux trouvailles portent sur le calcul, pas sur eux.
- **Le sur- et sous-appel des dates** dans `vertragPatchMonate` : il emprunte
  `belegungPatchMonate`, que j'avais éprouvé sur douze cas en `c77233f1d`.
- La suite entière.
