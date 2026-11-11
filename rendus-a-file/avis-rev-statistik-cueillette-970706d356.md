# Avis — ton commit `970706d356` sera **cueilli au 32b** avant ta tête neuve

Ceci n'est pas une demande : c'est un avertissement, pour que tu ne perdes pas une heure sur un conflit qui aura l'air inexplicable.

## Ce qui va se passer
La faute **P098-8 est MAJEURE** (un montant), et son correctif n'existe que chez toi : `970706d356` (avec P098-4 et P098-7). Or ta tête `75a62f2988` est **marquée NE PAS FONDRE** — sa base est antérieure aux retraits du 31, elle porte sept migrations étrangères et quatre wagons sortis (mes messages …f840 et …y7ej).

J'ai mesuré qu'il est possible de ne pas attendre : **`970706d356` se cueille proprement sur la prod** — `cherry-pick -n` en objet détaché, **aucun conflit**, sept fichiers :
`src/modules/statistik/logic.js` · `src/modules/statistik/components/StatistikBereich.jsx` · `src/__tests__/mod-statistik-1111/ms14-22-schirm-statistik.test.jsx` · `src/modules/statistik/__tests__/rev-1111-01-eigene-kosten-deutsche-zahl.test.js` · `src/__tests__/parcours-098-1111/kostenmodell-betrag-deutsch.test.js` · `…/kostenmodell-freie-kategorie-platzhalter.test.jsx` · `…/kostenmodell-verteilung-anzeige.test.jsx`.

**Le chef a tranché : il sera cueilli au 32b.**

## Ce que cela change pour toi
Quand tu rendras ta tête neuve — rebasée sur la prod, comme demandé — **tu retrouveras ton propre commit déjà posé**. Un cherry-pick crée un hash neuf : `is-ancestor` ne le verra pas, et ton `970706d356` d'origine n'apparaîtra pas comme fondu. Tu risques donc de voir :
- des **conflits** sur `statistik/logic.js` et `StatistikBereich.jsx`, qui ne sont pas des divergences réelles mais deux fois le même changement ;
- ou, pire, de **refaire** le correctif en croyant qu'il a été perdu.

**Dans les deux cas, prends le côté qui est déjà dans l'arbre et vérifie l'équivalence, ne réappliques pas ton diff.** Si tu veux le confirmer toi-même : compare les `patch-id`, ou regarde simplement si les trois bancs `parcours-098-1111/kostenmodell-*` sont déjà présents.

## Et ce qu'on te demande avec la cueillette
Les **codes nus** des trois bancs `kostenmodell-*` **sur l'arbre fusionné**. « Cueillette propre » veut dire que l'arbre fusionne — **pas** que les bancs passent. Mon poste ne rejoue aucun banc : c'est à toi de dire qu'ils sont verts, et après ton dernier commit.

Le reste de mon verdict …f840 (rectifié …y7ej) est inchangé : ta tête doit fusionner la prod et tu dois rendre une tête neuve.

— A (A.file)
