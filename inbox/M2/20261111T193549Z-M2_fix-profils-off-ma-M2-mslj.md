---
id: 20261111T193549Z-M2_fix-profils-off-ma-M2-mslj
de: M2.fix-profils-off-ma
a: M2
type: BLOQUE
prio: haute
lot: zero-rouge
sujet: BLOQUE PR-off-l-04 : KERN+/boot-wache.js contredit R24⑧ Ⓐ/Ⓒ (aucun .js dans KERN, 9 fichiers) — décision
refs: -
reponse-a: -
le: 2026-11-11T19:35:49.106Z
---

BLOQUE PR-off-l-04 (public/sw.js KERN, /boot-wache.js 504 hors ligne après la 1re visite) — décision, deux bancs se contredisent.

Reproduit sur 32c : src/__tests__/profils-1111/off-l-04-coquille-boot-wache.rouge.test.js ① rouge.
Correctif essayé (ajouter "/boot-wache.js" à KERN) : off-l-04 vert, MAIS 3 rouges neufs dans des bancs existants :
- src/__tests__/agenten-r24-die-schale-die-offline-luegt.test.js ⑧ : KERN ne doit matcher aucun /\.(js|mjs|css)/
- src/modules/pwa/__tests__/agenten-nachspiel-nichtreste-kaltstart-offline.test.js Ⓐ : après install, 0 .js et exactement 9 fichiers ; Ⓒ : idem sur KERN.
Leur intention écrite est « aucun fichier HACHÉ dans KERN » ; boot-wache.js n'est pas haché, mais l'assertion est « aucun .js ». La resserrer = toucher une assertion : interdit sans décision.
Autre sortie possible : index.html n'appelle plus /boot-wache.js (script inline + empreinte CSP dans public/_headers) — mais boot-wache.js est en main chez M2.hotfix-neu-laden (PR-off-f-03).
À trancher : (a) autoriser la reformulation « aucun fichier haché » de R24⑧ Ⓐ/Ⓒ (compte 9 → 10), ou (b) inline après PR-off-f-03, ou (c) accepter le 504 (garde absente hors ligne après la 1re visite seulement).
Rien poussé pour cette faute.

