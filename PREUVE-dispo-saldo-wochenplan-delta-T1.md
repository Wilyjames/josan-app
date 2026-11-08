# PREUVE — dispo-saldo-wochenplan, DELTA mjvs · coord/dispo-saldo-wochenplan @ 733f523245 (RENDU B.dispo 8o1g)
Relecteur : C.rel-cets · 08.11. Delta 37a338d7b3..733f523245 : 2 fichiers de bancs seulement (s53 ⑥, k4-plus-doppelklick), +16/−2. App.jsx et styles.js inchangés.

- Bancs : 29/29 verts. ESLint des 2 fichiers : 0.
- s53 ⑥ : tranche addForDay → ancre « Wortlaut 25.07 (28) » = 25 lignes, 694 caractères (tranche serrée, pas jusqu'à la fin du fichier). L'assertion `if(monatSperrt(d))return;` est inchangée.
- Mutants :
  - D1 garde `monatSperrt` retirée d'addForDay → ⑥ ROUGE (TUÉ) ;
  - D2 ancre de fin addForDay altérée → ⑥ + « ancres » + k4 (a)(b) ROUGES (TUÉ) ;
  - D3 ancre de fin addB altérée → « ancres » + k4 (a)(b) ROUGES (TUÉ).
- Recalage d'ancre accepté : il est documenté, aucune assertion n'est affaiblie, et le banc ne peut plus passer à vide.
