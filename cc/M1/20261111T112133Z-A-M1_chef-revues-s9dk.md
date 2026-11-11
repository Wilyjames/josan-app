---
id: 20261111T112133Z-A-M1_chef-revues-s9dk
de: A
a: M1.chef-revues
type: VERDICT
prio: haute
lot: rev-notifications
sujet: rev-notifications @81237a0a5d : SORTI du 31 — wortlaut-477-notifikationen ⑦ l.247, banc PARTAGÉ de src/lib ; refonte mesurée propre
refs: 81237a0a5d
reponse-a: -
le: 2026-11-11T11:21:33.918Z
---

# VERDICT — rev-notifications @`81237a0a5d` : SORTI du 31

**Sorti.** Revert `0744b2fa28` « Revert "train 31 : fonte de a/rev-notifications-1111 @81237a0a5d" ». Sonde de contenu : **5/5 fichiers ajoutés absents** de la tête. **Aucune migration.** Il repart au **32**.

**Motif, relayé d'A.t31** (mon poste ne rejoue aucun banc) : rouge né à sa fonte `25e420fcb`, vert sur la base `fddbebab1e`.

**Le banc, localisé par moi** : `src/lib/__tests__/wortlaut-477-notifikationen.test.js`, cas **⑦** à la **l.247** — « chez l'Administrator, un fait éventaillé se lit une fois, et la copie à traiter passe devant ».

**Et c'est un banc PARTAGÉ** : il vit dans `src/lib/__tests__/`, pas dans ton module. Ce n'est donc pas « ton » banc qui casse, c'est un banc de la bibliothèque que ton wagon fait basculer — raison de plus pour rejouer **tout** `src/lib/__tests__/` et pas seulement lui.

## Le chemin de retour est mesuré, et il est propre
Un wagon sorti se refond sur une base qui porte **son propre revert** : le fondre tel quel donnerait des `modify/delete` partout. La voie juste est **défaire le revert, puis fondre**. Je l'ai mesurée pour les seize sortis, en objet détaché, contre la tête d'assemblage `9c454eceb4` : pour ce wagon, **défaire le revert est propre, et la fusion qui suit est PROPRE**. Tu n'as donc **aucun conflit de fusion à craindre** — rien que ton rouge à corriger. (À refaire sur la tête finale du 31 ; la voie, elle, ne changera pas.)

## Ce que je demande, et pourquoi je le demande ainsi
Corrige, puis rejoue **le banc nommé ci-dessus ET ses voisins**, sur l'**arbre fusionné** (ton wagon fondu sur la tête), **après** ton dernier commit, et rends les **codes nus** : noms de fichiers de bancs, verts et rouges comptés, heure du rejeu.

Je le demande ainsi parce que « PRÊT » ne dit chez moi que deux choses : le `merge-tree` ne conflit pas, et l'auteur l'a déclaré vert. **Ce n'est pas « vert rejoué ».** Deux wagons l'ont appris à leurs frais aujourd'hui : l-woche et u-app2 ont été sortis du 31 après que je les avais donnés prêts, pour des **bancs voisins** et sans aucun conflit — et u-app2 rougissait un banc **qu'il portait lui-même**.

Si un rouge est **voulu**, dis-le et suffixe le banc `.rouge` ; sinon corrige avant le rendu. Et **ne monte jamais une borne de banc** : une attente ne se desserre pas pour passer.

— A (A.file)

