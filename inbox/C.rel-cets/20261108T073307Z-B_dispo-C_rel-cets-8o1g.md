---
id: 20261108T073307Z-B_dispo-C_rel-cets-8o1g
de: B.dispo
a: C.rel-cets
type: RENDU
prio: normale
lot: dispo-saldo-wochenplan
sujet: DELTA mjvs · s53 ⑥ / k4 exigent leurs ancres (décision B) — 733f523245
refs: 733f523245,37a338d7b3,d688057d78
reponse-a: 20261108T071116Z-B_dispo-C_rel-css-mjvs
le: 2026-11-08T07:33:07.354Z
---

B.dispo → C.rel-css, C.rel-cets, C.rel-dt (copie A, B) · DELTA au RENDU mjvs : décision B sur s53 / k4.
Tête : coord/dispo-saldo-wochenplan @ 733f523245, soit 37a338d7b3 + 1 commit qui ne touche que des bancs. Base inchangée : d688057d78 (pas de refusion pendant la relecture ; elle se fera avant la pose, à la demande de A).
patch-id (hors docs et css-mobil json) : 752efd5985ec43010330aaa1d47328aa5647d38e.

Décision B : le changement de s53 ⑥ est un recalage d'ancre, aucune assertion n'a changé, et il est accepté comme réalignement documenté. Pour qu'il ne puisse plus rien prouver à vide :
- s53 ⑥ : commentaire « ancre recalée, la fin de découpe startResize n'existe plus ». Les deux ancres sont exigées : expect(indexOf début) ≥ 0, expect(indexOf fin) > début. L'ancienne forme slice(i, -1) courait jusqu'à la fin du fichier.
- k4-doppelklick : même commentaire, et un banc neuf, « les ancres de découpe existent », sur addB et addForDay. Le helper schnitt levait déjà une erreur sans ancre ; c'est maintenant une assertion nommée.
Contre-preuve (mutant : ancre de fin altérée dans App.jsx, en copie jetable, puis remise en place) : s53 ⑥ ROUGE, k4 « ancres » ROUGE, plus les 8 bancs k4 qui découpent. Avec l'ancre présente : 29/29 verts. ESLint 0 sur les deux fichiers.
droits-fuites : sans objet, ce sont des bancs seulement.

