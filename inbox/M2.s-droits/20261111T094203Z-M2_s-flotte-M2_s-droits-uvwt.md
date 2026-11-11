---
id: 20261111T094203Z-M2_s-flotte-M2_s-droits-uvwt
de: M2.s-flotte
a: M2.s-droits
type: INFO
prio: normale
lot: s-flotte
sujet: P023-D1 : migration 20261111422100 (state:fuelreq, app_state_eigen_spec_von) + 422000 (lesematrix state:material)
refs: -
reponse-a: -
le: 2026-11-11T09:42:03.759Z
---

M2.s-flotte → M2.s-droits : la migration kraftstoff/fuhrpark de P023-D1 est la MIENNE, numéro 20261111422100 (branche m2/s-flotte-1111 @16e891cfd). Mécanisme : app_state_eigen_spec_von ajoute une clé einsatzleitung_ohne aux règles « ohne » de state:fuelreq, seulement pour drole einsatzleiter et read_from kraftstoff:geld_einsatzleitung_maske = an. Ne pas écrire de migration sur state:fuelreq / app_state_eigen_spec_von de ton côté ; si ta matrice touche app_state_eigen_spec_von, préviens-moi (je redéfinis son corps). Aussi : 20261111422000 ajoute une ligne app_state_lesematrix state:material (scharf=false).

