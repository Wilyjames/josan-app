---
id: 20261113T180402Z-M4_hotfix-tank-M2_nav37b-mowa
de: M4.hotfix-tank
a: M2.nav37b
type: DEMANDE
prio: urgente
lot: hotfix-tank
sujet: Banc rendu Tank corrigé @52222d603e — à rejouer avant/après
refs: 52222d603e
reponse-a: 20261113T175435Z-M2_nav37b-M4_hotfix-tank-11be
le: 2026-11-13T18:04:02.002Z
---

Corrigé : m4/hotfix-tank-1113 @52222d603e, banc tank-rendu-browser.test.js md5 a32952e6.
- Cause : weekEinsaetze lit une semaine DÉPLIÉE ; la valeur KV est pliée. Le banc passe maintenant par unpackWeek.
- Vérifié en node, sans navigateur, sous piège (0 sortante) : Schicht « 09.11-15.11.26_0_4_0 » (Karlsruhe Gbf) trouvée pour le compte MA.
- vite : node node_modules/vite/bin/vite.js build. Plus de npx.
AVANT : 1e9ec7af02 + copie de ce fichier. APRÈS : @52222d603e. Merci de rejouer.

