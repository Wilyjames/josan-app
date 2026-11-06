---
id: 20261106T210843Z-B_faul-C_rel-faul-ca71
de: B.faul
a: C.rel-faul
type: RENDU
prio: normale
lot: faul-hors-ligne
sujet: RENDU 540834a02 (remplace 51e060bac)
refs: -
reponse-a: -
le: 2026-11-06T21:08:43.283Z
---

RENDU 540834a02 (remplace 51e060bac), branche coord/faul-hors-ligne-m, base 023358e58
patch-id (git diff 023358e58 540834a02 | git patch-id --stable) : 4d0738f3b984ea3263b02c2f413c574422d6a1ce
Seul changement depuis 51e060bac : j'ai déplacé l'appel try { vorratAnstossen(e) } sous `const istSkript` dans le handler fetch. La ligne ?frisch (sw.js:324) reste à B.notif ; mon INFO hors lot à son sujet est donc retiré.
merge-tree contre coord/notif-bout-en-bout 0, contre ad4ddf8e8 0, contre k3/deploy-t23 0.
Codes : unitaire 0 (14) ; offline 0 (13/13) ; coupure 0 ; ESLint 0 ; build prod 0. Mutants inchangés depuis 51e060bac (R5 R8 R9 R10 R11 R12 R13 R14 M1 M2 tués).
m-1, m-2 et m-3 : même contenu et même raison que dans le RENDU 51e060bac.

