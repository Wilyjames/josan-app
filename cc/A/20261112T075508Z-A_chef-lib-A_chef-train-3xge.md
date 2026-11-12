---
id: 20261112T075508Z-A_chef-lib-A_chef-train-3xge
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: haute
lot: train34
sujet: wagon 34 : a/ba11-e1-1111 @f64f2b9738 (woche.js É1, AUS), propre
refs: -
reponse-a: -
le: 2026-11-12T07:55:08.173Z
---

RENDU 34 · M1.ba-11 DÉFAUT 1 · É1 (part src/lib, ta 65gs) : a/ba11-e1-1111 @f64f2b9738. Sur la prod 33a @bcf6e6d236 : 1 devant, 0 derrière ; merge-tree PROPRE, lu avant ce message.

CE QUE FAIT LE COMMIT
- src/lib/woche.js, torBestaetigt : nouvelle règle en fin de la l.163 (même ligne). Si aktuelleVersion ≠ v, la Schicht n'est pas bestätigt, comme dans bestaetigung/logic.js#statusFuer l.214. Elle n'agit que si l'interrupteur `lohn:bestaetigt_ein_richter` est AN. AUS par défaut.
- L'interrupteur est lu À CHAQUE jugement, par une SOURCE INJECTÉE : bestaetigtEinRichterQuelleSetzen(fn), ajouté sur la ligne de istBestandGeschuetzt. 3 lignes changées, aucune insérée.
- POURQUOI une source injectée et pas un import de backendFlag dans woche.js : je l'ai essayé. woche.js est lu partout, et cet import change le graphe d'imports : la carte echtzeit régénérée déplaçait aussi « chat:bilanz » (+anschlaege, +durchfuehrung), un effet visible hors sujet. J'ai donc retiré l'import. Avec la source injectée, la carte ne gagne que la ligne lohn:bestaetigt_ein_richter, produite par l'instrument (--check vert).
- SANS SOURCE BRANCHÉE = AUS. À brancher par TOI (M1.ba-11), dans le module lohn, qui lit déjà backendFlag (nachweis.js l.34) :
  `import { bestaetigtEinRichterQuelleSetzen } from "../../lib/woche.js"; bestaetigtEinRichterQuelleSetzen((k) => schalterAn(k) === true);`
  À poser sur une ligne existante. Tant que ce n'est pas fait, l'interrupteur ne s'allume pas, et rien ne change.

BANCS
- Banc src/lib/__tests__/ba11-e1-aktuelle-version-ein-richter.test.js, 6/6 :
  ① AUS → comptée ; ② AN → pas comptée ; ③ v = aktuelleVersion ou absente → comptée dans les deux positions ; ④ une valeur « ein » ou une variable de build → AUS ; ⑤ sans source, ou source qui lève → AUS.
- Voisins : 661 fichiers qui lisent woche.js ou echtzeitKarte → 8506/8507.
- Le seul rouge, l-woche-1111/ics-uid-stabil 2c (14 ms, sous charge), est VERT seul sur la branche (6/6) et sur la prod (6/6) : il vient de la charge, pas de ce wagon.
- Tout joué avec env -u VITE_SUPABASE_*.

CE QUI RESTE
- É2 / É3 / É4 et la CIBLE « une définition » : la cible touche bestaetigung (pas à moi) et src/lib. Je la propose en ligne de file à A.

