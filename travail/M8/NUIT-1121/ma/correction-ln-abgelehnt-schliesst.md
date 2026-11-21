CORRECTION du RENDU n°180 (c4aq) — la ligne « echtzeit-karte --check → 0 » était FAUSSE pour la tête annoncée.
- Tête annoncée dans c4aq : rouge à src/__tests__/w2-datenschicht.test.js (P04 « la carte est à jour ») : la clé neuve ln:abgelehnt_schliesst_1121 n'avait pas sa ligne dans src/lib/echtzeitKarte.js. Ce banc n'était pas dans ma tranche de voisins.
- Complément (un commit de plus, aucun rebase) : `node scripts/echtzeit-karte.mjs` → 1 ligne : "ln:abgelehnt_schliesst_1121": [["eventlog"],["ln"]] (même forme que ln:glocken_nach_entscheidung_1121).
- NOUVELLE TÊTE m8/nuit-ln-abgelehnt-schliesst-1121 : a0326a2b3f2f36e43d2448cbc292bba8afbb6131 · arbre 52a5574de9d03e18dd43051766bf00978b66bb02.
- Rejoué sur cette tête : echtzeit-karte --check → « aktuell » ; w2-datenschicht + 5 bancs qui lisent la carte → EXIT=0, 6 fichiers / 54 essais ; ln-abgelehnt-schliesst.test.js 15/15 (inchangé).
- Lots n°105 (d872e1de3c) et n°183 (9c5f3a871e) : --check vérifié « aktuell » sur leurs têtes avant leurs RENDUS, aucun complément.
