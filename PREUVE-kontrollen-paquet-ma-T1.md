# PREUVE — kontrollen-paquet-ma (C.rel-cets, 08.11.2026)

Tête : coord/kontrollen-paquet-ma 676b73cdad, posée sur coord/paquet-ma a88cba050.
- 1 commit ; patch-id --stable : e48077a15396.
- src identique à paquet-ma.

## Constats
- **Lignes citées, dans la source de la tête :** src/modules/chat/logic.js:1000 = `if (msg.zurueckgezogen) return { ok:false, grund:"zurueckgezogen" }` et :1004 = `if (!michId || msg.vonId !== michId) return { ok:false, grund:"nichtMeins" }`. Sur paquet-ma, l.995 et l.999 sont d'autres lignes (`archiviert`, signature de darfBearbeiten) : les anciennes citations étaient bien périmées.
- **kontrollen.mjs :** le diff par mot ne change QUE `logic.js:999→1004` et `995→1000`.
- **4 kontrolle.json :** comparés à paquet-ma en ignorant numéros de ligne et dates (sondes/cmp-regen.mjs) : identiques.
- **Régénération :** `kontrollen.mjs` relancé sur la tête donne 0 écart.
- **kontrollen.test.js (TZ Berlin) :** 10/10.
- **Mutant :** 1004 remis à 999 → 1 rouge.
