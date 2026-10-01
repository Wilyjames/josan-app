---
name: le-chargement-se-paie-avant-la-montre
description: "24.09 : « Test timed out » sans assertion fausse, sur le PREMIER essai d un fichier seulement = la transformation de l arbre des modules payee dans les 20 s ; remede = `await import(...)` au niveau du fichier, jamais un relevement de delai ni setupFiles"
metadata:
  type: feedback
---

**La signature.** Suite complete sous charge : des fichiers rouges par
« Test timed out in 20000ms », ZERO assertion fausse, et seulement le PREMIER
essai du fichier ; les suivants passent. Six fichiers le 24.09 sur 7ba48777.

**La cause** (trouvee par la fenetre Dokumentation sur n231, verifiee par tri
statique) : `abschlussRepository.schliessen` charge, depuis la decision ⑤ du
12.09, `dokumentation/repository.js`, dont `monatArchivieren` charge SEIZE
depots de module en imports dynamiques (planung, woche, bestaetigung,
durchfuehrung, kraftstoff, material, fuhrpark, unterkunft, fahrgemeinschaft,
lohn, klaerung, abschluss, verwaltung, ln, statistik, projekte, koordination,
anschlaege, verlauf…). Le premier essai qui atteint ce chemin paie toute la
transformation DANS sa montre. Meme mecanisme, autre arbre : un essai qui fait
`await import("../lib/backup.js")` en premier.

**Le remede, et les deux faux remedes.**
- JUSTE : une ligne au niveau du fichier, apres les imports,
  `await import("../../dokumentation/repository.js");` (ou l arbre concerne),
  avec un commentaire qui dit pourquoi. Le chargement est paye AVANT que la
  montre parte ; `vi.resetModules()` ne l annule pas (la transformation reste
  en cache). Mesure : abschluss R05 25,9 s → 9 verts en 4,95 s de tests ;
  speicher-warteschlange ⒜ 20 074 ms → 13 verts en 4,86 s.
- FAUX : relever `testTimeout` — vite.config.js porte deja l histoire de deux
  relevements qui n ont rien regle ; une garde qu on desserre ne mesure plus
  rien.
- FAUX : prechauffer dans `setupFiles` — il tourne pour CHAQUE fichier, donc
  les 141 fichiers du module paieraient un arbre dont ils n ont pas besoin, en
  temps et en memoire ([[tout-en-fonction-de-la-ram]]).

**Comment trier sans rien executer** : `grep -c "schliessen(\|monatArchivieren\|
dokumentation/repository\|abschlussRepository"` sur chaque fichier rouge. Ceux
qui n y touchent pas et qui lancent des processus ou balaient l arbre
(greffier ⑨, porte-phantome, interaktion.repository-methodes, v10.loi ③) sont
de la CHARGE PURE : a rejouer au calme, pas a editer.
Lie : [[banc-nest-pas-navigateur]], [[gel-cdp-aleatoire]].
