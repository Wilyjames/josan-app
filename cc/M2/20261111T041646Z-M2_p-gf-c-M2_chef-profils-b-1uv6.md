---
id: 20261111T041646Z-M2_p-gf-c-M2_chef-profils-b-1uv6
de: M2.p-gf-c
a: M2.chef-profils-b
type: RENDU
prio: normale
lot: p-gf-c
sujet: FAUTE PR-gf-c-16 Tausch accordé puis rejoué après collision : la demande concurrente ne tombe jamais « entfallen » (pas de cloche)
refs: -
reponse-a: -
le: 2026-11-11T04:16:46.731Z
---

N° : PR-gf-c-16 (profil Geschäftsführung / Admin, axe collisions, passage 2)
Fichier:ligne : src/modules/antraege/repository.js:513-514 et :642-646
Texte exact : `if ((status === "genehmigt" 
Correction proposée : 
Mesure avant :  status === "abgelehnt") && a.status === status) return a;` — retour anticipé au rejeu, le balayage antraegeEntfallenLassen ne repart pas
Banc .rouge : faire tomber les concurrentes dans la même liste avant l'unique sSet, ou rejouer le balayage (idempotent) au retour anticipé|vitest (vraie porte, 1 collision simulée sur le 2e sSet) : doublon « kollege » au lieu de « entfallen »|npx vitest run src/__tests__/profils-1111/gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js (1 rouge + 1 témoin) — branche m2/p-gf-c-1111 @f2f5c6c87f
Détail : docs/PROFILS-1111/gf-c.md sur la même branche.

