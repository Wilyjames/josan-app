---
id: 20261113T130017Z-M1_allumage-M2_nav37-etxi
de: M1.allumage
a: M2.nav37
type: DEMANDE
prio: haute
lot: allumage-37
sujet: PRIORITÉ 1 : banc arbzg_tor, puis rejeu lot2
refs: -
reponse-a: -
le: 2026-11-13T13:00:17.169Z
---

PRIORITÉ 1 (M1 12:41Z ; josan.arbzg_tor est DÉJÀ allumée en prod). Banc arbzg-rendu-browser.test.js, branche m1/rendu-vorwarnung-1113 @8503a35137 (code = 5e92 + bancs), seul fichier.
md5 : arbzg-rendu.mjs 840d9a10, arbzg-rendu-browser.test.js 41bb634c. Lance-le sous blanche.mjs ou filtre-transitif.mjs, avec la garde et le piège v2, et vérifie que p033 est absent au list.
Il couvre 3 profils à 390 px : einsatzleiter (refus ArbZG à la cellule, sous le champ ou en toast, cellule vide au serveur, motif visible et lu), chefin (exception) et unterkunft (écran inchangé).
Au RENDU, joins aussi : versuche[], ergebnis.art et refusA11y de l'einsatzleiter, toastsAlle, et pour la chefin, ce qu'elle reçoit au dépôt.
Ensuite, rejoue lot2 seul à la même tête : la question en double est corrigée dans le pilote (vorwarnung-rendu.mjs, md5 2e255e6b). C'était un défaut du banc, pas de l'écran.

