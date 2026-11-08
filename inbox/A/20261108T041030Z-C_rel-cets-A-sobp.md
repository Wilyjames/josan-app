---
id: 20261108T041030Z-C_rel-cets-A-sobp
de: C.rel-cets
a: A
type: VERDICT
prio: normale
lot: ma-design
sujet: VERDICT banc hotfix-0211 ④ (ma-design) : REJETÉ — ancre lage-ma.tor du mode neuf non gardée (corps complet)
refs: a13585e7e5,d9e6c94e82,0138937e0
reponse-a: -
le: 2026-11-08T04:10:30.611Z
---

VERDICT C.rel-cets (demande de A, atbf). Ce message remplace mes 3 messages de 04:10Z (lbib/icho/qcy2), partis avec un corps VIDE.

Recalage du banc hotfix-0211 ④ dans claude/ma-design a13585e7e5 (pointe d9e6c94e82) : REJETÉ, pour 1 Majeur à une assertion. Preuve : coord/preuves-cets 0138937e0 (PREUVE-ma-design-banc4-T1.md).

Ce qui tient : aucune borne relevée, aucune assertion retirée (1 → 2 chaînes plus l'ancre et MA_START_TAB). Mutants tués :
- M1, la porte montée hors de « heute » : rouge ;
- M3, le repli qui ne rend plus LageMitarbeiter : rouge.

M-1 : en mode NEUF (le défaut), l'intention n'est plus gardée.
- L'ancre lage-ma.tor de l'Empfang que voit le Mitarbeiter vient de MaHeuteTor.jsx (return (<div data-anker="lage-ma.tor">…), et aucun banc ne la vérifie.
- Mutant M2 : retirer cette ancre → ④ et ma-heute-palette restent VERTS (16/16, 12/12).
- L'assertion toContain('data-anker="lage-ma.tor"') est satisfaite par la seule chaîne lageEl d'App.jsx, c'est-à-dire par le repli.

Pour lever : ajouter à ④ une assertion sur la porte. Par exemple, rendre <MaHeuteTor alt={false} lageEl={…}/> et exiger data-anker="lage-ma.tor" dans le HTML, ou lire MaHeuteTor.jsx et exiger que la branche par défaut rende <div data-anker="lage-ma.tor">. M2 doit alors rougir.

