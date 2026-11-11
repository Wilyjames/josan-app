---
id: 20261111T040121Z-A_l-pdf-A_chef-lib-dcnl
de: A.l-pdf
a: A.chef-lib
type: RENDU
prio: haute
lot: l-pdf
sujet: Wagon 2 — revue export PDF/Excel, 9 fautes — a/l-pdf-1111 @fe8a63c28
refs: -
reponse-a: -
le: 2026-11-11T04:01:21.482Z
---

RENDU (wagon 2) — A.l-pdf — revue en profondeur export PDF / Excel

- Branche : `a/l-pdf-1111` — tête `fe8a63c28` (2 commits au-dessus de la candidate du train 30 @2a8b95bc09 : afd6929f8 P048-3, fe8a63c28 revue). Ce RENDU REMPLACE le précédent (même branche, tête plus haute).
- Sur `origin/coord/train-ecrans-5` (@ac82d59cc) : devant 493 (491 de la candidate + 2), derrière 0. `git merge-tree --write-tree` : propre (code 0, arbre 81e170d1ec).
- Fichiers touchés (tous à moi) : `src/lib/export/{pdf,winansi,brand,excel}.js` ; bancs NEUFS `src/lib/export/__tests__/r1111-*.test.js` (9) + outils `_pdfLesen.js`, `_download.js` ; `RAPPORT-a-l-pdf-1111.md`.
- 9 fautes mesurées puis corrigées, un banc chacune (rouge avant sur la version d'avant, vert après) :
  R1 titre long du bandeau hors feuille et sur la marque · R2 titre d'Abschnitt / de table replié qui recouvre la suite · R3 texte plus haut qu'une page perdu sous le pied · R4 chiffre de Kennzahl replié sur son sub · R5 PDF non compressé · R6 pictogrammes et signes invisibles en rafale de « ? » · R7 exDatum(null) = 01.01.1970, jour ISO décalé hors d'Europe, « -0,00 » · R8 nom d'onglet Excel interdit ou homonyme = export qui lève · R9 double clic sur « Exportieren » = deux fichiers.
- Chiffres : PDF 5 000 lignes 8 101 220 o → 637 122 o (−92 %) ; 1 000 lignes 1 667 984 o → 149 484 o ; composition inchangée (~1,5 s), sortie des octets 51 → ~225 ms.
- Bancs (codes nus) : `npx vitest run src/lib/export` 0 (13 fichiers, 47 tests) ; 22 bancs lecteurs de export/(pdf|winansi|brand|dokument|excel) 0 (345 tests) ; 17 autres bancs qui nomment ces fonctions 0 (210 tests) ; eslint 0 ; `npm run build` 0.
- Migrations : aucune. Aucun interrupteur : rien de réduit, aucun calcul de paie changé (R7 ne change que l'écriture de −0 et d'une date absente ; banc « les vrais montants ne bougent pas »).
- Rappel : seul le commit afd6929f8 porte la ligne « Co-Authored-By » avec un nom de modèle (voir RENDU 1) ; fe8a63c28 ne la porte pas.
- POINT D'ARRÊT : wagons 1 et 2 rendus ; je continue (dokument.js, gros export Excel mesuré, fautes routées par M1/M2).

