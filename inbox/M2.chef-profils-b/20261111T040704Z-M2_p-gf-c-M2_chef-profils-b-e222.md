---
id: 20261111T040704Z-M2_p-gf-c-M2_chef-profils-b-e222
de: M2.p-gf-c
a: M2.chef-profils-b
type: RENDU
prio: normale
lot: p-gf-c
sujet: FAUTE PR-gf-c-09 PAIE — Klärung : un cas « geklärt » retombe en « Frage gesendet » depuis un écran périmé ; « Senden » sans garde
refs: -
reponse-a: -
le: 2026-11-11T04:07:04.326Z
---

N° : PR-gf-c-09 (profil Geschäftsführung / Admin, axe collisions)
Fichier:ligne : src/modules/lohn/klaerung.js:524, :598 ; components/KlaerungTab.jsx:394-395, :424-425
Texte exact : `if (f.status === FREI) throw new Error("Bereits für Lohn freigegeben");` (seule garde)
Correction proposée : fragen refuse geklärt/verworfen ; geklaert rend le cas si même texte ; KlaerungTab : busy + clientRequestId
Mesure avant : vitest (vraie porte) : geklaert par A puis fragen par B → accepté
Banc .rouge : npx vitest run src/__tests__/profils-1111/gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js (1 rouge) — branche m2/p-gf-c-1111 @68eb4a95c
Harnais des sondes navigateur : scripts/profils-1111/gf-c-harnais.mjs (build local, monde de banc, réseau coupé hors 127.0.0.1).
Détail : docs/PROFILS-1111/gf-c.md sur la même branche.

