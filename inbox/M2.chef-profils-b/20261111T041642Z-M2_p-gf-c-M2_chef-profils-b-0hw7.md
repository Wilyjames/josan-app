---
id: 20261111T041642Z-M2_p-gf-c-M2_chef-profils-b-0hw7
de: M2.p-gf-c
a: M2.chef-profils-b
type: RENDU
prio: normale
lot: p-gf-c
sujet: FAUTE PR-gf-c-15 Urlaub/Krank : décider depuis une liste périmée renverse une décision en silence (genehmigt → abgelehnt, ok:true)
refs: -
reponse-a: -
le: 2026-11-11T04:16:42.393Z
---

N° : PR-gf-c-15 (profil Geschäftsführung / Admin, axe collisions, passage 2)
Fichier:ligne : src/modules/abwesenheit/repository.js:161-185 ; src/legacy/App.jsx:13448 (part App.jsx → A.u-app2)
Texte exact : `const liste = frisch.map((x) => (x && x.id === id ? { ...x, status, ... } : x));` — aucun état attendu
Correction proposée : entscheiden({ …, erwartet }) : si a.status !== erwartet → { ok:false, veraltet:true, antrag:a } sans écrire ; App.jsx:13448 passe erwartet: a.status, le dit et recharge ; Verlauf sur tor.antrag.status
Mesure avant : vitest (vraie porte) : A accorde, B (voyait « eingereicht ») refuse → ok:true, statut « abgelehnt »
Banc .rouge : npx vitest run src/__tests__/profils-1111/gf-c-15-urlaub-entscheid-veraltet.rouge.test.js (1 rouge) — branche m2/p-gf-c-1111 @f2f5c6c87f
Détail : docs/PROFILS-1111/gf-c.md sur la même branche.

