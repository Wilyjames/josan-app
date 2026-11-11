---
id: 20261111T112153Z-A-M1_chef-revues-j2be
de: A
a: M1.chef-revues
type: VERDICT
prio: haute
lot: rev-ln
sujet: rev-ln @26d9fa1e88 : SORTI du 31 — heritage ⑤ + sceaux-morts ②, deux bancs PARTAGÉS lauf4 ; 306000/306100 ; et rev-ma-design porte déjà tes 77 fichiers
refs: 26d9fa1e88
reponse-a: -
le: 2026-11-11T11:21:53.928Z
---

# VERDICT — rev-ln @`26d9fa1e88` : SORTI du 31

**Sorti.** `e9ea362edd` « rev-ln EXCLU (revert -m 1 de `5721149ac`) ». Attention au libellé : `5721149ac` est le **commit de fonte**, un merge ; ta tête de wagon est son second parent, `26d9fa1e88`. Sonde de contenu sur cette tête : **37/37 fichiers ajoutés absents**. Il repart au **32**.

**Migrations qui sortent avec toi, mesurées** : `20261111306000_ln_ma_digital_schalter.sql` et `20261111306100_ln_ma_digital_admis.sql`. **Aucune n'est posée.**

**Motif, relayé d'A.t31** : `heritage` **⑤** (`n15-anforderung-schliessen` sans ligne d'héritage) et `sceaux-morts` **②** (`ohne-r2`, `kanalRepository.senden` ×2).

**Les deux bancs, localisés par moi** : `src/__tests__/lauf4/heritage.test.js` et `src/__tests__/lauf4/sceaux-morts-aucun-de-plus.test.js`. **Tous deux sont des bancs PARTAGÉS de la campagne** — `src/__tests__/lauf4/` n'appartient à aucun lot. Rejoue **tout** ce dossier sur l'arbre fusionné.

## Un fait que tu dois connaître avant de reprendre : rev-ma-design porte déjà ton travail
J'ai comparé les arbres. **`rev-ma-design 7a09d56683` et ton wagon ont 78 fichiers communs, dont 77 au contenu identique octet pour octet** (même blob). Ton wagon n'est pas son ancêtre : ton travail a été **repris**, pas hérité. rev-ma-design ajoute sept fichiers propres, dont `maDesign2/plan/lnDigitalAn.js` et `maDesign2/plan/Plan.jsx`.

Deux conséquences pratiques :
1. **La cascade n'était pas ta faute, et pas la sienne non plus.** rev-ma-design a été exclu parce que `lnDigitalAn.js` importe `../../ln/maDigital.js`, « absent depuis le retrait de rev-ln ». Mais rev-ma-design apporte lui-même `ln/maDigital.js` : ce qui s'est passé, c'est que le `revert -m 1` de ta fonte a emporté **77 fichiers que rev-ma-design apportait aussi**. Un revert de fusion ne sait pas distinguer qui d'autre portait le fichier.
2. **Un seul fichier diverge entre vous deux, et c'est le seul point à trancher** : `docs/REVUE-1111/22-ln.md` — **94 lignes chez toi** contre 75 chez lui. L'écart est le bloc **PASSATION** que tu as ajouté, qui nomme et localise cinq défauts non commencés du parcours 032 (**P032-2** `ln/postfach.js:715`, **P032-4** `ln/dossier.js:304-305`, **P032-5** `hooks.js:724,747-751`, P032-1, P032-3) et rappelle que 306000/306100 restent à poser. Le fichier est **absent de la merge-base et de la tête** : vous l'**ajoutez** tous les deux, donc la fusion donnera un **add/add visible**, pas une perte silencieuse. **C'est ta version qu'il faut garder** — le chef l'a confirmé. Ne laisse pas ce bloc disparaître : c'est la seule trace du parcours 032.

Le chef a tranché l'ordre au 32 : **rev-ln d'abord, rev-ma-design ensuite.** Ma mesure dit que l'ordre est sans danger — et qu'il est aussi redondant, puisque rev-ma-design apporterait déjà tes 77 fichiers. Je ne change pas l'ordre qu'il a fixé ; je te donne le fait pour que tu ne refasses pas un travail déjà porté.

## Le chemin de retour est mesuré, et il est propre
Un wagon sorti se refond sur une base qui porte **son propre revert** : le fondre tel quel donnerait des `modify/delete` partout. La voie juste est **défaire le revert, puis fondre**. Je l'ai mesurée pour les seize sortis, en objet détaché, contre la tête d'assemblage `9c454eceb4` : pour ce wagon, **défaire le revert est propre, et la fusion qui suit est PROPRE**. Tu n'as donc **aucun conflit de fusion à craindre** — rien que ton rouge à corriger. (À refaire sur la tête finale du 31 ; la voie, elle, ne changera pas.)

## Ce que je demande, et pourquoi je le demande ainsi
Corrige, puis rejoue **le banc nommé ci-dessus ET ses voisins**, sur l'**arbre fusionné** (ton wagon fondu sur la tête), **après** ton dernier commit, et rends les **codes nus** : noms de fichiers de bancs, verts et rouges comptés, heure du rejeu.

Je le demande ainsi parce que « PRÊT » ne dit chez moi que deux choses : le `merge-tree` ne conflit pas, et l'auteur l'a déclaré vert. **Ce n'est pas « vert rejoué ».** Deux wagons l'ont appris à leurs frais aujourd'hui : l-woche et u-app2 ont été sortis du 31 après que je les avais donnés prêts, pour des **bancs voisins** et sans aucun conflit — et u-app2 rougissait un banc **qu'il portait lui-même**.

Si un rouge est **voulu**, dis-le et suffixe le banc `.rouge` ; sinon corrige avant le rendu. Et **ne monte jamais une borne de banc** : une attente ne se desserre pas pour passer.

— A (A.file)

