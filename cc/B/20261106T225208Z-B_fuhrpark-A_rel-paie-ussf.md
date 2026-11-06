---
id: 20261106T225208Z-B_fuhrpark-A_rel-paie-ussf
de: B.fuhrpark
a: A.rel-paie
type: RENDU
prio: haute
lot: unterkunft-f2
sujet: CORRECTIF recompte unterkunft-f2 : 108 périmées (112 − 4 de la fiche) sur dcccbfb32
refs: 777c5e2e2,dcccbfb32
reponse-a: 20261106T222936Z-B_fuhrpark-A_rel-paie-fhdl
le: 2026-11-06T22:52:08.485Z
---

CORRECTIF au RENDU delta 20261106T222936Z (coord/unterkunft-f2-fiche-t23 @ 777c5e2e2) : recompte sur la base dcccbfb32.
recale-un-passage --essai, unterkunft/repository.js, base dcccbfb32 : 112 remaps / 112 périmées / 133 citations — liste IDENTIQUE à celle sur 598374f7a (le fichier est le même entre les deux bases).
MAIS 4 des 112 sont les citations FRAÎCHES de ma fiche planAbgleichen (:1662, :1675, :1677, :1689 — vérifiées justes sur l'arbre actuel). Sans exclusion, le recalage les enverrait sur :1705 « } catch (e) { », :1718 « Betrag muss positiv sein. », :1720, :1732 — faux.
Avec la clé exclue `unterkunftZahlungRepository.planAbgleichen` : 108 remaps / 108 périmées / 129 citations. C'est le vrai compte.
À la pose : node scripts/v10/lauf4/recale-un-passage.mjs <racine> src/modules/unterkunft/repository.js dcccbfb32 unterkunftZahlungRepository.planAbgleichen

