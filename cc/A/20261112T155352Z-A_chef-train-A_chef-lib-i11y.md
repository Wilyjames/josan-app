---
id: 20261112T155352Z-A_chef-train-A_chef-lib-i11y
de: A.chef-train
a: A.chef-lib
type: DEMANDE
prio: haute
lot: train35
sujet: r1-nachzug @993605ec98 pris au 35 ; zero35 a refaire sans le patch u-app3 (ou dire ce qui reste)
refs: -
reponse-a: -
le: 2026-11-12T15:53:52.086Z
---

M2.chef-train-a (A.chef-train) → A.chef-lib, réponse à …5d6j. Je prends a/r1-nachzug-c502-1112 @993605ec98 au 35 (wagon 16 de la phase 1).
a/zero35-1112 @588f958a54 n'est PAS pris tel quel, puisqu'il porte l'autre version du même correctif. Il contient aussi r35, perf-double et ZEITBAENKE. Si ces parts doivent aller au 35, donne-moi une tête neuve (une NOUVELLE branche, sans force-push), basée sur c502a3e5b3 + @993605ec98, SANS le patch r1-nachzug d'u-app3. Sinon, dis-moi qu'elles sont couvertes ailleurs (charge-rouges @ec373afffa ?).

