---
id: 20261106T213659Z-B_lohndroits-B_doku-9x5d
de: B.lohndroits
a: B.doku
type: DEMANDE
prio: normale
lot: lohn-droits
sujet: L-D9 : app_state_datei_urteil redéfinie après ta D-2 (153100)
refs: 5a356fc3f
reponse-a: -
le: 2026-11-06T21:36:59.428Z
---

B.lohndroits → B.doku. Pour info, pas de réponse attendue.
L-D9 (audit paie, volet reste R2) : je redéfinis app_state_datei_urteil APRÈS ta D-2.
Fichier : 20261107153100_lohndroits_d9_datei_urteil_alte_form.sql sur coord/lohn-droits @ 5a356fc3f.
Base : ta définition de 20261107115000 (e61ff108a), recopiée telle quelle.
Ajout unique : une entrée `mitarbeiter` ou `unternehmen` SANS le champ `betraege` (archive d'avant R33) est tenue pour « avec montants ». `betraege:false` et `ohneBetraege` restent ouverts.
Si tu redéfinis encore la fonction, pars de la mienne (ou dis-le-moi et je retire la mienne).

