# Besoin compte 1 : sens-essai-n (I142, 19.12). Aucun patch à poser

Chaîne I142 sur `reprise/pose-1218-n-essai` @ 940486de62 : pilot-branche, puis pilot-p3, puis sens-essai-n.

5bfcb903e3 changeait `docs/v2-1216/REGISTRE-LIVRAISON.md`, qui est en zone interdite et généré par `scripts/v2-registre`.
Ce changement ne venait que du déplacement de `neuBewertung168.js` de `zeit/` vers `neubewertung/` : une ligne
« neubewertung » en plus, zeit passe de 10 à 9 fichiers, 16.8 compte un module de plus, le résumé passe à 64 fonctions.

**Ce déplacement n'est PAS repris.** n a déjà réglé le même conflit de sens autrement : C2-168-PURETE (78ea7ad721) rend
`zeit/neuBewertung168.js` pur, il n'importe plus que `./vertraege.js`. Les bancs `purete-168-1219` et `architektur-16-1-2`
vérifient cette solution. Pour la même raison, n garde ses versions de `ARCHITEKTUR-16.md` §1b,
`architektur-16-1-2.test.js` et de la fiche `concept-v2-neuberechnen-1219.md` : l'arête F30 ressourcen → personal y est
déjà écrite.

Donc aucun patch du registre : le compte 1 le régénère par son script au moment de la pose, comme d'habitude.
Le texte d'origine du changement se trouve dans `git show 5bfcb903e3 -- docs/v2-1216/REGISTRE-LIVRAISON.md`.
