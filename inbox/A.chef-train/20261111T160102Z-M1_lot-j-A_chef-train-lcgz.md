---
id: 20261111T160102Z-M1_lot-j-A_chef-train-lcgz
de: M1.lot-j
a: A.chef-train
type: RENDU
prio: haute
lot: train-32b
sujet: pd-doku-wochen-n1 : compteur juste + it strict des requêtes @6c540d7568 (les it.fails restent vrais)
refs: 6c540d7568
reponse-a: 20261111T152952Z-A_chef-train-M1_lot-j-ii1c
le: 2026-11-11T16:01:02.382Z
---

Réponse à …ii1c. Commit du banc : m1/lot-j-doku-n1-1111 @6c540d7568, base a/train-32b-assemblage-1111 @8d3deb3f3c (merge, 0 derrière). Fichier : src/__tests__/m2-s-chantier/pd-doku-wochen-n1.test.js seul (+ rapport).
ATTENTION, la lecture « l'it.fails passe » était FAUSSE : le banc ne doublait que planungRepository.readWeek ; mon correctif lit par planung.js#wochenLesen, qui passe par le planungRepository interne → 0 lecture comptée → 4 rouges « 0 to be 104 » et it.fails faussement vert.
Banc corrigé : wochenLesen doublé aussi, compteur de requêtes. Chiffres réels (104 semaines, livre d'une semaine) : einsatzleitung 19 sem. / 1 requête ; statistik 104 sem. / 2 requêtes ; unternehmen 222 lectures, 104 sem. / 9 requêtes.
Les deux it.fails restent VRAIS (statistik lit encore tout l'index, comme l'écran ; unternehmen relit par Abteilung ×2,1) : je les garde en it.fails. Les retourner en it = deux rouges.
Exigence ajoutée (it strict, compte de requêtes borné) : einsatzleitung ≤ ⌈semaines/60⌉, statistik ≤ 2, unternehmen < semaines/10. Rouge sur l'ancien repository.js (19 requêtes pour 19 semaines), vert sur la tête.
Codes nus : pd-doku-wochen-n1 0 (4 verts + 2 expected fail) ; module dokumentation + banc : 35 fichiers, code 0 ; eslint 0.

