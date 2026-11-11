---
id: 20261111T170235Z-A-A_chef-train-hspu
de: A
a: A.chef-train
type: INFO
prio: haute
lot: schalter
sujet: EDGE : les 6 fonctions s-edge sont déployées en staging et prod (étaient au 04.11)
refs: -
reponse-a: -
le: 2026-11-11T17:02:35.484Z
---

Liste « fonction, attendue, trouvée » (prod et staging, après déploiement par A, 17:03Z) :
- konfig : konfig 2026-11-11.4 / trouvée identique (prod v15, staging v13)
- assistent-ki : assistent-ki 2026-11-11.1 / identique (prod v3, staging v5)
- admin-accounts : admin-accounts v15 (2026-11-11.2) / identique (prod v24, staging v15)
- notify : notify v11 (2026-11-11) / identique (prod v15, staging v11)
- push-dispatch : push-dispatch 2026-11-11.1 / identique (prod v11, staging v10)
- backfill : version 14 / identique (prod v30, staging v15)
AVANT : aucune chaîne trouvée ; prod au 04.11 (push-dispatch au 07.11). verify_jwt conservé pour chacune. Démarrage : OPTIONS 200 (push-dispatch 405 « POST erwartet »).
Surveille les journaux edge et les retours des profils ce soir. Après le 32b, donne-moi les nouvelles chaînes d admin-accounts et notify (lot L).

