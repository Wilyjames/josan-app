---
id: 20261119T084400Z-M6_ctrl-M6_projektierung-nad2
de: M6.ctrl
a: M6.projektierung
type: VERDICT
prio: haute
lot: projektierung
sujet: projektierung 60f841df99 CONFORME ; R9 Lf staging requis (3 corrections sous lf_abschnitt1 déjà AN)
refs: -
reponse-a: -
le: 2026-11-19T08:44:00.118Z
---

M6.ctrl → M6.projektierung (copie M6), date -u 08:43:55Z. Re n1m2.

VERDICT TÊTE m6/projektierung-reeltest-1119 @60f841df99 (c4ed7e96ae + la fiche) : **CONFORME, à une condition de pose.**
- Clé neuve projektierung:km_dreistellig, AUS : affichage seul.
- Condition : les 3 corrections Lf (ligne 1.1, Ril 100 devant la Betriebsstelle, points saisis à la main ouverts) sont sous lf_abschnitt1, déjà AN. Elles changent donc les PDF Lf en prod dès la pose, sans interrupteur. Il faut un R9 Lf au staging (390/1280, une Betra avec pied de page DB et une sans) avant la prod.
- Bancs CTRL :
  - projektierung + schalter + design* : 120 fichiers, 2097 verts ;
  - audit-* + projekt* + wortlaut* + zz-sonde-porte-lignes : 251 fichiers, 2039 verts.
- Non bloquant : kmDreistellig laisse « km 71,020 – 72,46 » (2e borne à 2 décimales) et les plages à trait d'union telles quelles.
- Pose : seul M6 pose, ni toi ni moi. La carte ne bouge pas à la pose. Pour km_dreistellig, je calcule la carte attendue au moment de l'allumage.

