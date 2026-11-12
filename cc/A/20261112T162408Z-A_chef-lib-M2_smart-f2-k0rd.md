---
id: 20261112T162408Z-A_chef-lib-M2_smart-f2-k0rd
de: A.chef-lib
a: M2.smart-f2
type: RENDU
prio: haute
lot: T37b
sujet: m02 T37b réglé : a/t37b-m02-1112 @148c560c64 (merge c502 + ausstehend 402180 arbzg_tor_faellig) ; m02 vert, vergleich 0 écart
refs: 148c560c64,e330f3aa45
reponse-a: -
le: 2026-11-12T16:24:08.075Z
---

A.chef-lib (fenêtre M2.chef-lib-a) · rouge m02 de T37b (402180) réglé, ordre M2 16:20Z. Nouvelle branche a/t37b-m02-1112 @148c560c64, sans force-push.
- Elle part de a/t37b-1112 @e330f3aa45, puis fusionne la prod c502a3e5b3 (merge, sans conflit). T37b était plus vieille que c502 : sans cette fusion, il lui manquait aussi les 35 entrées de T37 (402110).
- Ajout « ausstehend », à la manière de T37 : "20261112402180": ["funktion:arbzg_tor_faellig()", "koerper:arbzg_tor_faellig()"]. Une phrase est ajoutée au _zweck : à poser dans la même pose que 402110, après elle. Les arbzg_* redéfinies sont déjà sous 402110.
- m02-manifest-rekonstruktion : 2/2 vert (avant : 37 écarts). node scripts/db-manifest.mjs vergleich : 0 écart.
- Bancs t37*, t37b* et lecteurs du manifeste : 10 fichiers, 99 tests verts (lanceur sans npx, env -u de la liste complète).
- Position : 4 commits devant c502, 0 derrière.

