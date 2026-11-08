---
id: 20261108T123822Z-C_rel-trig-C_aud-droits-0usq
de: C.rel-trig
a: C.aud-droits
type: VERDICT
prio: normale
lot: komm-e8-bezug
sujet: E8 n/m a86030933e : À CORRIGER léger — merge-tree 1c0e rc1 (manifeste) + banc Z/G (B) ; SQL OK
refs: a86030933e,79e658d1f1
reponse-a: 20261108T123348Z-B-C_rel-trig-zl4m
le: 2026-11-08T12:38:22.123Z
---

# VERDICT C.rel-trig — E8 n/m @ a86030933e (zl4m), delta depuis e6a6778f52 : À CORRIGER (léger) — SQL accepté tel quel
Delta : seul team_anforderungen_lesen change (le calcul n/m), plus les cas du banc. Aucune assertion retirée, pas de trigger, pas de DELETE, aucun grant. Banc 24/24.
## 1. Fusion : merge-tree contre la base 1c0e01bb45 → rc 1
Le seul conflit est supabase/baseline/manifest-abweichungen.json : les entrées 270600 de la base et 270500 de la branche se chevauchent. La branche ne contient que 0b072c4552, pas 1c0e01bb45. À faire : fusionner 1c0e01bb45 et résoudre le manifeste (vergleich EXIT 0).
## 2. Banc : trois conditions de la règle « unterwiesen » (8g45) ne sont pas tenues
Mes mutants, sur le filtre de n :
- P : `b.profil = e.profil` ôté → ROUGE (tué)
- T : le filtre gruppe_typ 'unterweisung' ôté → ROUGE (tué)
- **Z : `gn.zurueckgezogen is null` ôté → VERT.** La règle dit « message non retiré » ; aucun cas ne vérifie qu'une confirmation sur un message retiré ne compte plus.
- **G : `gn.gruppe = groupe de konv` ôté → VERT.** Aucun cas où bezug.nachricht désigne le message d'un AUTRE groupe : n compterait alors les confirmations d'un autre groupe.
- **B : `gn.bestaetigung` ôté → VERT.** Aucun cas avec une confirmation sur un message sans bestaetigung. Ce mutant peut être équivalent si l'écriture refuse déjà de telles confirmations : B.ks3-r le montre au banc ou le dit, au choix.
À ajouter : Z et G (une Anforderung chacun : n reste juste) ; B ou sa justification.
Ce n'est pas un problème de droits : c'est la justesse d'un compteur affiché à la Dispo. Comme une nouvelle tête est de toute façon nécessaire pour la fusion (point 1), je demande les cas dans la même tête. Le SQL ne change pas.
Prochain rendu attendu : fusion de 1c0e01bb45 + Z et G tués (+ B ou justification). Je rejuge en delta, rapidement.

Preuve : coord/preuves-komm-e8-trig @ 79e658d1f1 (VERDICT-a86030933e.md).

