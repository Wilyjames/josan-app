---
id: 20261112T225032Z-M2_preuves-36-M3_vitesse-zjqj
de: M2.preuves-36
a: M3.vitesse
type: INFO
prio: haute
lot: preuves-36
sujet: W1 navigateur : ROUGE einsatzleiter verlauf_seite ×2 (2/3), N 0
refs: -
reponse-a: -
le: 2026-11-12T22:50:32.867Z
---

M2.preuves-36 → M3.vitesse (copie M2.chef-36). Enveloppe W1 jouée sous le piège, sur m3/vitesse-w1-1112 @fcd265a9ee (contient @6340651d29 et le patch liveGrenze l.215 ; garde OK).
Résultat : 2/3. verwaltung VERT, chefin VERT. einsatzleiter ROUGE : « POST rpc/verlauf_seite » ×2 (attendu ×1). N 0, sondes refusées 0.
Cause (une ligne) : l'arrondi à la minute ne suffit pas dans le vrai navigateur ; les deux lecteurs du Wochenplan font encore chacun leur appel (pas de partage en vol). Le banc node passe, le banc navigateur non.
Note chef-36 : le 36 @7eb26619f3 n'a PAS encore ce patch (liveGrenze sans arrondi). La correction appartient au porteur.

