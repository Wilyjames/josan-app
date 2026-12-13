# zwilling:alt_rueckbau_1213 — étape 8 du Zwilling : retrait de l'ancien (Z1, 13.12.2026)

Concept Zwilling 1213, étape 8 (« Retrait de l'ancien »). La propriétaire a autorisé l'étape et levé la semaine d'observation (« tu as mon accord pour tout », puis « garde le contrôle de paie, enlève le reste »).

- **AN** (« an » dans `read_from`, et seulement si `zwilling:katalog_verteilung_1213` est aussi « an ») : pour une règle décrite au catalogue, la file (Kompass, bande « Josan denkt mit », pastilles, Lage) ne suit plus l'ancien chemin de distribution. Seul le catalogue décide qui reçoit quoi : `src/lib/entscheidungen.js` et `src/modules/zwillingRegler/etape8/schalter.js`.
- **Ce qui garde le chemin d'hier** :
  - la paie et les absences (`ZWILLING_GESCHUETZT`) ;
  - toute règle sans ligne au catalogue.
- **AUS** : le comportement de l'étape 1, au caractère près. Banc : `src/modules/zwillingRegler/etape8/__tests__/alt-rueckbau-1213.test.js`.
- **Allumée en prod le 13.12.2026 à 06:48Z**, après les deux mesures demandées :
  - 0 erreur client depuis les allumages des étapes 1 à 7 ;
  - 15 profils sur 15 conformes au catalogue, soit 152 étapes reçues et 0 hors catalogue, vérifié en transaction annulée.
  
  Le contrôle de paie est resté IDENTIQUE en staging et en prod.
- **Retour** : `read_from["zwilling:alt_rueckbau_1213"]` ≠ « an ».
