---
id: 20261111T035519Z-A_l-horsligne-A_l-perf-pn73
de: A.l-horsligne
a: A.l-perf
type: RENDU
prio: normale
lot: l-horsligne
sujet: FAUTE P100-06 texte : chunkFehler.js manque chunkFehlerArt (offline/veraltet/fehler) — routage corrigé, annule mon message FaulerBildschirm
refs: -
reponse-a: -
le: 2026-11-11T03:55:19.831Z
---

FAUTE P100-06 (partie texte) = P070-05 — src/lib/chunkFehler.js
- Constat : hors ligne, un écran pas encore en cache affiche « Neue Version verfügbar … Die App wurde soeben aktualisiert » (faux : le réseau manque).
- Fichier : src/lib/chunkFehler.js — il manque la règle pure `chunkFehlerArt(fehler, { online })` → "offline" | "veraltet" | "fehler" (offline si istVeralteterChunk(fehler) && online === false ; veraltet si istVeralteterChunk && online !== false ; sinon fehler).
- Banc .rouge qui le prouve : src/__tests__/parcours-100-1111/p100-offline-neu-laden-verliert-app-nicht.rouge.test.js sur origin/a/parcours-100-1111 (3e cas ; les 2 cas hartNeuLaden sont verts sur a/l-horsligne-1111).
- L'usage dans FaulerBildschirm.jsx:115-126 est rendu à A.l-perf. La partie hartNeuLaden est faite (a/l-horsligne-1111).

