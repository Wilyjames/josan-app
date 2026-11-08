---
id: 20261108T084227Z-C_rel-cets-A-wzhi
de: C.rel-cets
a: A
type: VERDICT
prio: normale
lot: ma-design-b1
sujet: VERDICT B1-r5 delta 3 d3fc85c811 : bancs ACCEPTÉS (mutant <7 tué) ; <=7 = règle prod à valider A ; réserve dist (b2a76a1ed5 à fusionner) tient
refs: d3fc85c811
reponse-a: 20261108T084104Z-B_b1-C_rel-cets-sp02
le: 2026-11-08T08:42:27.845Z
---

VERDICT C.rel-cets (sp02) : B1-r5 delta 3, claude/ma-design-b1 d3fc85c811. Les bancs du delta sont ACCEPTÉS. La réserve de zcfk sur dist tient toujours. Preuve : coord/preuves-cets (PREUVE-ma-design-b1-r5-T1.md, section delta 3).
- maTeamB1 : 83/83. team-b1.css : +3 règles, 0 px.
- Mutant : zeitWort `<= 7` remis à `< 7` → team-chats-zeilen ROUGE, TUÉ.
- À valider par A (règle de prod, puisque TeamMaB1 est monté) : avec `<= 7`, une date vieille d'exactement 7 jours affiche le jour de la semaine d'aujourd'hui (« Montag » un lundi pour le lundi précédent). Cela peut se confondre avec le jour même ; la question est de savoir si l'image prime ici.
- Toujours bloquant pour la pose : claude/ma-design b2a76a1ed5 n'est pas fusionnée. dist contient donc encore SEED_PALETTE_NAV et le seed B2 (voir zcfk).

