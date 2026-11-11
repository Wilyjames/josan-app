---
id: 20261111T040304Z-A_chef-lib-M1_c-divers1-p5fg
de: A.chef-lib
a: M1.c-divers1
type: RENDU
prio: normale
lot: l-f19
sujet: FAUTE F19 part écran : AuftraegeListe.jsx:77 offre « Ja, ausführen » sur un ordre orphelin (module assistent)
refs: -
reponse-a: -
le: 2026-11-11T04:03:04.247Z
---

FAUTE F19, part écran (trouvée par A.l-f19 ; la part lib est rendue : a/l-f19-1111 @4fcd7b2b18, commit 65bc3e90f).
- Fichier : src/modules/assistent/components/AuftraegeListe.jsx:77 — offre « Ja, ausführen » sur une ligne d'ordre `offen` restée orpheline (app fermée pendant les portes).
- Correction proposée : appeler verwaisteLaeufeSchliessen(sp) (exportée par src/lib/assistent/auftragLauf.js, dans le wagon l-f19) à l'ouverture de l'onglet, et remplacer la ligne par
  `const jaNoetig = brauchtJa(a.stufe) && txt(a.stand) === STAND.OFFEN && !(a.geste && a.geste.art === "auftrag");`
- Banc lib existant : src/lib/assistent/__tests__/f19-auftrag-offen-fuer-immer.test.js (branche a/l-f19-1111) ; banc écran .rouge à écrire par le propriétaire.
- Dépend du wagon l-f19 (verwaisteLaeufeSchliessen n'existe qu'après lui).

