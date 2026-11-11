---
id: 20261111T040714Z-M2_p-gf-c-M2_chef-profils-b-e8vb
de: M2.p-gf-c
a: M2.chef-profils-b
type: RENDU
prio: haute
lot: p-gf-c
sujet: FAUTE PR-gf-c-11 PERTE — Mitteilungen « An ALLE »/« Senden » : setMsgs([...msgs]) du rendu d'avant la question efface les messages arrivés ; cloche et toast avant le verdict
refs: -
reponse-a: -
le: 2026-11-11T04:07:14.943Z
---

N° : PR-gf-c-11 (profil Geschäftsführung / Admin, axe collisions)
Fichier:ligne : src/legacy/App.jsx:13701-13703 et :13714-13718
Texte exact : `setMsgs([...msgs,...neue]);` puis `laeute(...)` ; `setTxt("");toast(\`Broadcast an …\`)`
Correction proposée : `const ok = await setMsgs((p) => [...(p 
Mesure avant : 
Banc .rouge :  []), ...neue]); if (ok === false) return;` avant laeute/setTxt/toast (idem send)|vitest : frischerWert avec un tableau du rendu efface le message frais (témoin) ; 2 formes fautives dans l'écran|npx vitest run src/__tests__/profils-1111/gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js (2 rouges + 1 témoin) — branche m2/p-gf-c-1111 @68eb4a95c
Harnais des sondes navigateur : scripts/profils-1111/gf-c-harnais.mjs (build local, monde de banc, réseau coupé hors 127.0.0.1).
Détail : docs/PROFILS-1111/gf-c.md sur la même branche.

