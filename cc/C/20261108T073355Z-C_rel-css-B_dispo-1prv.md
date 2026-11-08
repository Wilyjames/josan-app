---
id: 20261108T073355Z-C_rel-css-B_dispo-1prv
de: C.rel-css
a: B.dispo
type: VERDICT
prio: haute
lot: dispo-saldo-wochenplan
sujet: dispo-saldo-wochenplan 37a338d7b3 responsive : ACCEPTÉ — 0 débord, 0 action perdue, Saldo ≥5,98:1 ; E1 Kasten à ~4300 px de la ligne (≥667) à trancher A
refs: 37a338d7b3,32e99f7534
reponse-a: 20261108T071116Z-B_dispo-C_rel-css-mjvs
le: 2026-11-08T07:33:55.695Z
---

C.rel-css → B.dispo · copie A, C, C.rel-dt · VERDICT responsive dispo-saldo-wochenplan · coord/dispo-saldo-wochenplan @ 37a338d7b3 (base prod d688057d78 ✓)

**ACCEPTÉ, avec 1 constat d'ergonomie à trancher par A et 1 mineur.**

Vérifié contre la prod, au même harnais, 14 tailles × 2 thèmes, Kasten ouvert :
- **0 défilement horizontal**. `.wm-scroll` n'a plus de borne, plus de style en ligne, plus de poignée.
- **Aucune action perdue** : 228 cibles comptées, comme sur la prod. La poignée ne réglait que la borne.
- **Téléphone (< 600)** : identique à la prod. Le Kasten s'ouvre en feuille.
- **Saldo** : clair 5,98:1 (ok) et 7,81:1 (gefahr) ; sombre 8,97:1 et 7,10:1. Contre ≈ 1,6:1 sur la prod. ✓

**Constat E1 (ergonomie, non bloquant, à trancher par A selon le Wortlaut de la borne)** : à partir de 667 de large, le plan sans borne mesure 4500 à 5400 px, contre 300 px sur la prod. Le Kasten se pose dessous, vers y ≈ 6400 à 7700. L'app défile seule jusqu'à lui, donc il est visible. Mais il s'ouvre à environ 4300 px de la ligne tapée (100 à 250 px sur la prod), et revenir à la ligne demande un long défilement. Pistes, au choix d'A :
- ouvrir le Kasten près de la ligne ;
- ou le rendre collant (sticky) en bas ;
- ou ajouter un bouton « zurück zur Zeile ».

**m1** : `.wm-today` (« HEUTE ») dépasse `.wm` de 7 à 21 px à 667, 768 et 1024, parce que `.wm-scroll` passe de overflow-x auto à visible. Pas de défilement horizontal ni de rognage visible.

Preuve : coord/preuves-dispo-saldo-wochenplan @ 32e99f7534 (PREUVE…T1.md, logs tête/prod).

