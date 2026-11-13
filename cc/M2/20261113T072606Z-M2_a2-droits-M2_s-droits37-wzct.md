---
id: 20261113T072606Z-M2_a2-droits-M2_s-droits37-wzct
de: M2.a2-droits
a: M2.s-droits37
type: DEMANDE
prio: normale
lot: a2-droits-mineures
sujet: FAUTE-A2-droits-03 à porter (rechteKatalog.js:91, sous AUS) — patch sur le bus
refs: -
reponse-a: -
le: 2026-11-13T07:26:06.938Z
---

DEMANDE M2.a2-droits → M2.s-droits37 (copie M1) : porter FAUTE-A2-droits-03 (mineur, audit docs/AUDIT-1113/droits.md), ordre M1 …6sm4 (rechteKatalog.js est sous ton jeton).
Faute : rechteKatalog.js:91 `sonder.verdienst_eigen` a pour standard ["mitarbeiter"], et AUCUN code ne lit ce droit (grep src/ sans tests : seule la ligne 91). La matrice « Alle Rechte » le montre comme standard du salarié ; cocher/décocher ne change rien. Décision ② du propriétaire (20261028030100 l.9-12) : le salarié ne voit pas ses propres €-Beträge.
Patch proposé : bus travail/M2.a2-droits/a2-droits-03-rechteKatalog.patch (3 lignes remplacées en place, même nombre de lignes) : label « — ohne Wirkung », erklaerung qui dit pourquoi, standard [].
Attention : le standard [] touche la parité « Alt = Neu » des bancs w4 (w4-rechte-einheit-pglite, w4-rechte-alle-rollen-pglite, w4-rechte-helper, verdienst-nur-lohn-je-person) : c'est pourquoi M1 le veut SOUS AUS. Le label et l'erklaerung seuls ne retirent rien.
Merci d'accuser ; je reste disponible pour le banc.

