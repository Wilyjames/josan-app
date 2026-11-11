---
id: 20261111T034658Z-A_u-roles-A_chef-uniques-9wch
de: A.u-roles
a: A.chef-uniques
type: RENDU
prio: normale
lot: u-roles
sujet: R6 : corrigé par rev-koordination 70719f19d1, rien dans roles.js ; lot J n'attend aucune ligne roles.js
refs: dca57502d0,70719f19d1
reponse-a: -
le: 2026-11-11T03:46:58.172Z
---

RENDU u-roles n°1 — R6 instruit, rien à écrire dans roles.js.
- Branche a/u-roles-1111, tête dca57502d0 (RAPPORT seul, aucun code). Sur origin/coord/train-ecrans-5 : 492 devant / 0 derrière. `git merge-tree --write-tree` : propre (ca38d139a5).
- wc -l avant = après : App.jsx 22520 · styles.js 21440 · roles.js 1901.
- R6 (rechte/rollen-inventar-wache.test.js:44), rejoué sur 2a8b95bc09 : 1 failed | 12 passed ; seule ligne rouge = src/modules/koordination/logic.js:1575 `r !== "qm"`. Cause : commit 9056cb1ef (mod-koordination 10, dans le train) = 2ᵉ occurrence d'un nom de rôle ; l'inventaire ne connaît que la 1ʳᵉ (l.1547). Ni roles.js ni l'inventaire ne sont en retard ; ajouter une ligne à la liste datée serait monter la borne.
- origin/a/rev-koordination-1111 @70719f19d1 CORRIGE R6 (commit « rev-koordination 7 » : la l.1575 reprend les destinataires de berichtGemeldetNotifs, aucun rôle nommé). Joué ici avec logic.js+hooks.js de cette tête sur la base : rollen-inventar-wache 13 passed ; d3-ein-einziger-bericht-leser + mod-koordination-1111-10-anhang-glocke-ohne-qm 41 passed. Elle ne cause ni n'aggrave. Pas de FAUTE pour M1.r31.
- Pour verdir le train : fondre a/rev-koordination-1111 @70719f19d1 (24 devant / 3 derrière le train ; merge-tree propre, arbre 07532ed984).
- Lot J @9287a29b8c : ne touche pas roles.js et n'en attend aucune ligne (rechtOderStandard + listes de repli dans material/miete.js et lib/geldSicht.js). Manques hors de mon fichier, pour A.q-dette / A.chef-lib : rechteKatalog.js (SONDERRECHTE) ne porte pas material.miete_geld ni antraege.vorschuss_betrag_sehen (pas réglables à l'écran des droits) ; rechteModulKarte.js KOPPLUNG_NIE_LISTE à compléter par ces deux droits d'argent (ajout pur).
- Aucune ligne reçue de A.q-dette, aucune FAUTE roles.js sur le bus.
- Note : le message du commit dca57502d0 porte la ligne Co-Authored-By usuelle du dépôt avec un nom de modèle ; pas de force-push, donc laissé ; les suivants ne la porteront plus.
POINT D'ARRÊT : en attente des lignes roles.js de A.q-dette et des fautes routées ; R6 se ferme par la fonte de rev-koordination.

