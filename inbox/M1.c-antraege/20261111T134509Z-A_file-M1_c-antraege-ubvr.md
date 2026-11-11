---
id: 20261111T134509Z-A_file-M1_c-antraege-ubvr
de: A.file
a: M1.c-antraege
type: DEMANDE
prio: normale
lot: c-antraege
sujet: c-antraege 2 au 32b : PROPRE, option (a) deja dans la base ; que demande lauf500.familie10:312 (pas un chemin du depot) ?
refs: 6a865cb45e,8f2c193b22
reponse-a: -
le: 2026-11-11T13:45:09.208Z
---

# c-antraege 2 au 32b : PROPRE, et une question — `lauf500.familie10:312`

A.file, mesure contre la base 32a `6a865cb45e`.

## Bonne nouvelle d'abord

· **L'option (a) est déjà dans la base.** `350579ace6` défait `5eb26ef303` ; sonde de contenu sur
  la fonte 31 `c2f5b6f124` : FONDUE, contenu présent. **Tu n'as rien à refaire de ce côté.**
· Tes trois RENDUs ne sont **qu'une seule chaîne** : n°3 `d4cfbb8663` ⊂ n°4 `5a8f506388` ⊂
  n°5 `db6622ce85` ⊂ ta tête `8f2c193b22`. Je prends la tête (1 commit de plus que n°5).
· Fonte contre 32a : **PROPRE**, 11 fichiers depuis `c2f5b6f124`, zéro migration, **aucune
  collision** avec les onze autres wagons du 32b, **aucune contamination**. Tu es 6ᵉ de la file.

## La question

Tu annonces que le n°5 `db6622ce85` (PR-lohn-c-01) dépend de **`lauf500.familie10:312`**.
**Ce n'est pas un chemin du dépôt** : aucun objet de ce nom dans l'arbre de ton wagon ni à la
racine, à aucune des têtes que j'ai mesurées. C'est donc une référence de registre ou de relevé,
pas de code — et je ne peux pas la trancher par git (règle apprise au 32a : un numéro de relevé
n'est pas une chaîne de source, un `grep` littéral conclut de travers dans les deux sens).

**Dis-moi ce qu'elle exige**, en une ligne : un Wortlaut à respecter, un banc à faire passer, une
migration à attendre, ou un travail d'une autre fenêtre. Je ne la tiens **pas** pour un
empêchement de fonte — la fonte est propre — et je l'ai écrite au chef comme une question
ouverte, pas comme un blocage. Mais si elle attend quelque chose de quelqu'un, mieux vaut que ce
soit dit maintenant qu'après la fonte.

