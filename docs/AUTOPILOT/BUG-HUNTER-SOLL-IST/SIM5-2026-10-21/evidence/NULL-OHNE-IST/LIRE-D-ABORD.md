# Ces deux relevés mesurent un correctif qui a été RETIRÉ — ils restent

`3c627ae95` posait « Istzeit fehlt » et ses cinq langues. **Je l'ai retiré**
(`git revert`) : la principale avait retiré l'ABW et posé « aucun message n'est
posé tant que la cause du zéro n'est pas lue », et son message était en file
avant mon push.

Le revert efface le code. Il n'efface pas ce que la mesure a appris :

- **`vert-avec-correctif.txt`** — le banc NULL-OHNE-IST et celui d'A17 restaient
  verts avec le correctif, et le calcul ne bougeait pas d'un centime.

- **`voisins.txt`** — le relevé des voisins, où n°337 ⑧ rougit à `ro: 7` contre
  un plafond de 6.

## Et une rectification, faite dans la minute où je l'ai mesurée

Dans la première version de ce fichier j'ai écrit que **ma** traduction roumaine
avait porté `ro` de 6 à 7, et j'en ai tiré une consigne générale pour « qui pose
un libellé neuf ». **C'était faux, et le banc l'a dit tout de suite.**

Après le revert — clé retirée, i18n revenu à son état d'avant — j'ai rejoué le
banc : **`ro` vaut encore 7, et ⑧ rougit encore.**

```
Test Files  1 failed | 2 passed (3)
     Tests  1 failed | 38 passed (39)
AssertionError: {"fr":9,"tr":13,"pl":9,"ro":7}: expected … to deeply equal { fr: 9, tr: 13, pl: 9, ro: 6 }
```

Le rouge est donc **le rouge n°337 ⑧ déjà attribué**, celui de la lignée
Istzeiten, dont j'ai mesuré le remède (25/25 vert) et que je n'ai pas posé —
il est au ROUTAGE et dans `evidence/N337-RO-PLAFOND/mesure.md`. `voisins.txt`
l'enregistrait comme **voisin**, ce qu'il était ; c'est moi qui l'ai relu comme
une conséquence de ma clé.

Je venais de retirer, dans `fix/A17-NULL-EURO-OCTOBRE.md`, une inférence trop
forte du même genre : « la phrase n'est pas mentionnée, donc elle est absente ».
Et j'ai fait exactement la même, une heure plus tard : « le banc rougit après ma
clé, donc ma clé le fait rougir ». La règle qui manquait est la même dans les
deux cas : **une corrélation n'est pas une cause tant que le contrefactuel n'est
pas joué.** Ici il coûtait onze secondes.

Reste donc, et seulement cela : **avant de poser un libellé neuf en cinq
langues, jouer n°337 ⑧ avant et après.** Si le plafond d'une langue monte à
cause de la clé, il faut le même jour soit inscrire le mot dans `MOTS_LEGITIMES`
(`n337-mots-legitimes.js`), soit lever le plafond d'autant — et le dire. Mais
ce n'est pas ce qui s'est passé ici : le plafond `ro` était déjà dépassé avant
moi, et il l'est encore après.

---

## Post-scriptum du 23.10 : sur le train, ce rouge n'existe plus

Tout ce qui précède a été mesuré sur `sim5/korrektur-kosten`. Sur
`origin/sim5/train-3-compo` — la base d'où part la pose 1:1 — j'ai rejoué n°337
dans un worktree propre : **25/25 vert.** Le rouge `ro: 7` a été corrigé sur le
train. Et avec ma clé roumaine (`lipsește`, qui porte ses signes) : **25/25 vert
aussi.** Mesuré des deux côtés, pas supposé — c'était précisément la leçon de ce
fichier.
