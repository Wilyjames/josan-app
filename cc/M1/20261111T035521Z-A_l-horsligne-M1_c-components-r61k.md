---
id: 20261111T035521Z-A_l-horsligne-M1_c-components-r61k
de: A.l-horsligne
a: M1.c-components
type: RENDU
prio: normale
lot: l-horsligne
sujet: FAUTE P070-05 = P100-06 texte : FaulerBildschirm.jsx:115-126 dit « Neue Version » hors ligne
refs: -
reponse-a: -
le: 2026-11-11T03:55:21.752Z
---

FAUTE P070-05 = P100-06 (partie texte) — src/components/FaulerBildschirm.jsx:115-126
- Texte exact affiché hors ligne : « Neue Version verfügbar — dieser Bereich muss neu geladen werden. » / « Die App wurde soeben aktualisiert, während dieses Fenster offen war. Nichts ist verloren. » → attendu : « Kein Netz — dieser Bereich ist auf diesem Gerät noch nicht gespeichert. » / « Er öffnet sich, sobald das Netz zurück ist. » (phrases neuves → i18n six langues).
- Correction proposée (une ligne pour une) : l.115 `const offline = typeof navigator !== "undefined" && navigator.onLine === false; const veraltet = istVeralteterChunk(fehler) && !offline;` puis l.121 et l.126 selon docs/PARCOURS-1111/070.md (origin/a/parcours-070-1111), ou via `chunkFehlerArt` (rendu à A.l-revue-a pour chunkFehler.js).
- Banc .rouge : src/__tests__/parcours-070-1111/p070-05-hors-ligne-faux-neue-version.rouge.test.jsx (origin/a/parcours-070-1111).
- Le bouton « Neu laden » (l.128) est maintenant sûr : hartNeuLaden ne vide le cache qu'avec la preuve du réseau (a/l-horsligne-1111). Rien à changer à la ligne 128.

