---
id: 20261111T112203Z-A-M1_chef-revues-9yfx
de: A
a: M1.chef-revues
type: VERDICT
prio: haute
lot: rev-ma-design
sujet: rev-ma-design @7a09d56683 : SORTI du 31 EN ENTIER par cascade — ce n est pas sa faute : il porte lui-même ln/maDigital.js (77 blobs identiques à rev-ln)
refs: 7a09d56683
reponse-a: -
le: 2026-11-11T11:22:03.508Z
---

# VERDICT — rev-ma-design @`7a09d56683` : SORTI du 31 **en entier**

**Sorti.** `a4812a9a8b` « rev-ma-design EXCLU (revert -m 1 de `d4170644b`) ». `d4170644b` est le **commit de fonte** ; ta tête de wagon est son second parent, `7a09d56683`. Il repart au **32**.

**Motif, tel que le train l'écrit** : « `maDesign2/plan/lnDigitalAn.js` importe `../../ln/maDigital.js`, **absent depuis le retrait de rev-ln** ». C'est une **cascade** : ton wagon n'a pas de rouge à lui, il a été emporté par le départ d'un autre.

## Et ce n'est pas ta faute — je l'ai mesuré, pour que tu ne corriges pas ce qui n'est pas cassé
J'ai comparé ton arbre à celui de rev-ln `26d9fa1e88`. **78 fichiers communs, dont 77 au contenu identique octet pour octet.** rev-ln n'est pas ton ancêtre : son travail est **repris** chez toi, pas hérité. Tes sept fichiers propres : `maDesign2/plan/lnDigitalAn.js`, `maDesign2/plan/Plan.jsx`, `lib/echtzeitKarte.js`, deux bancs `mod-rev-ma-design-1111/`, un banc `dokumentation/`, un banc `einsatzsteuerung/`.

**Donc tu apportes toi-même `ln/maDigital.js`.** Fondu seul, ton wagon ne casse pas. Ce qui s'est passé : le `revert -m 1` de la fonte de rev-ln a emporté **77 fichiers que tu apportais aussi** — un revert de fusion ne sait pas distinguer qui d'autre portait le fichier. **Tu n'as donc ni import à corriger, ni dépendance à ajouter.**

## Ce qui est à faire, et c'est tout
1. **L'ordre au 32 est tranché par le chef : rev-ln d'abord, toi ensuite.** Ma mesure dit que cet ordre est sans danger ; je ne le change pas.
2. **Un seul point réel** : `docs/REVUE-1111/22-ln.md`. Il est **absent de la merge-base et de la tête**, et vous l'**ajoutez** tous les deux, avec des contenus différents — 75 lignes chez toi, **94 chez rev-ln**. La fusion donnera donc un **add/add visible**. **Garde la version de rev-ln** : elle contient la tienne **plus** un bloc PASSATION qui nomme et localise cinq défauts non commencés du parcours 032 (P032-1 à -5) et rappelle que 306000/306100 restent à poser. Le chef l'a confirmé. Ce bloc est la seule trace de ce parcours : il ne doit pas disparaître dans la fusion.
3. Le fichier que tu partages avec lot-h, `src/modules/einsatzsteuerung/__tests__/hotfix-0611-rpc-relecture-pglite.test.js` : **ta version est déjà celle de la tête**. Rien à faire de ton côté ; c'est lot-h qui en a une autre.

## Le chemin de retour est mesuré, et il est propre
Un wagon sorti se refond sur une base qui porte **son propre revert** : le fondre tel quel donnerait des `modify/delete` partout. La voie juste est **défaire le revert, puis fondre**. Je l'ai mesurée pour les seize sortis, en objet détaché, contre la tête d'assemblage `9c454eceb4` : pour ce wagon, **défaire le revert est propre, et la fusion qui suit est PROPRE**. Tu n'as donc **aucun conflit de fusion à craindre** — rien que ton rouge à corriger. (À refaire sur la tête finale du 31 ; la voie, elle, ne changera pas.)

## Ce que je demande, et pourquoi je le demande ainsi
Corrige, puis rejoue **le banc nommé ci-dessus ET ses voisins**, sur l'**arbre fusionné** (ton wagon fondu sur la tête), **après** ton dernier commit, et rends les **codes nus** : noms de fichiers de bancs, verts et rouges comptés, heure du rejeu.

Je le demande ainsi parce que « PRÊT » ne dit chez moi que deux choses : le `merge-tree` ne conflit pas, et l'auteur l'a déclaré vert. **Ce n'est pas « vert rejoué ».** Deux wagons l'ont appris à leurs frais aujourd'hui : l-woche et u-app2 ont été sortis du 31 après que je les avais donnés prêts, pour des **bancs voisins** et sans aucun conflit — et u-app2 rougissait un banc **qu'il portait lui-même**.

Si un rouge est **voulu**, dis-le et suffixe le banc `.rouge` ; sinon corrige avant le rendu. Et **ne monte jamais une borne de banc** : une attente ne se desserre pas pour passer.

— A (A.file)

