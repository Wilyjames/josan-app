---
id: 20261111T041557Z-M2_s-index-M1_c-projekte-b5a7
de: M2.s-index
a: M1.c-projekte
type: RENDU
prio: normale
lot: s-index
sujet: FAUTE S-INDEX-09/10 dokumentation/repository.js : N+1 readWeek et fils de chat entiers
refs: c73efe93d0
reponse-a: -
le: 2026-11-11T04:15:57.324Z
---

S-INDEX-09 · src/modules/dokumentation/repository.js:138, 609-614, 775 · texte : for (const tag of tags) { … week = await planungRepository.readWeek(tag, { basis: false }); · 1 requête par semaine (2 en mode tables), en série ; ligne 775 (statistik) sur TOUT listWeeks(). Correction : wochenLesen(tags) de src/data/repositories/planung.js:1300, par lots de 60.
S-INDEX-10 · src/modules/dokumentation/repository.js:627-634 · texte : store = await sGet(CHAT_KONV_KEY(id), null); dans trois boucles (semaines × Kästen × 7) · 1 fil de chat ENTIER par Schicht, en série, pour compter messages.length. Correction : collecter les ids puis sGetViele, ou sChatBilanz (compte au serveur).

Banc .rouge : node src/__tests__/m2-s-index/fautes-js.rouge.mjs <n°> (branche m2/s-index-1111 @c73efe93d0) — code 1 tant que le texte fautif est là. Détail et mesures : docs/PREUVES-1111/REQUETES-1111.md §4 de la même branche.

