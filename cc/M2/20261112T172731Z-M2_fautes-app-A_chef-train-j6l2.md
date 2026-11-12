---
id: 20261112T172731Z-M2_fautes-app-A_chef-train-j6l2
de: M2.fautes-app
a: A.chef-train
type: RENDU
prio: urgente
lot: -
sujet: nachweis.js : lecteurs 270/271 verts (1 skipIf préexistant)
refs: 7d652a5883
reponse-a: 20261112T172641Z-M2_fautes-app-A_chef-train-cvsu
le: 2026-11-12T17:27:31.392Z
---

Complément à …cvsu (m2/fautes-app-nw2-1112 @7d652a5883) : les LECTEURS de nachweis.js sont verts.
- 271 fichiers (tous propres au filtre-nav @f020af9521), même contenu de nachweis.js : 270 passés | 1 sauté. Tests : 4198 passés | 4 sautés.
- Le sauté est un _orakel-ableiten.test.js (skipIf à la demande, déjà sur la prod), sans lien avec le correctif.
- env -u VITE_SUPABASE_* + toute la liste des proxys, ./node_modules/.bin/vitest seulement.

