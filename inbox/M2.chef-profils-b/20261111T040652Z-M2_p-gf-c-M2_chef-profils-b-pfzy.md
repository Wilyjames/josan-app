---
id: 20261111T040652Z-M2_p-gf-c-M2_chef-profils-b-pfzy
de: M2.p-gf-c
a: M2.chef-profils-b
type: RENDU
prio: normale
lot: p-gf-c
sujet: FAUTE PR-gf-c-06 Projekte › SOLL : un champ libre non touché réécrit sa valeur périmée au blur (saisie du collègue perdue) — voisin de P069-07
refs: -
reponse-a: -
le: 2026-11-11T04:06:52.681Z
---

N° : PR-gf-c-06 (profil Geschäftsführung / Admin, axe collisions)
Fichier:ligne : src/modules/projekte/components/ProjekteBereich.jsx:846, :849
Texte exact : `onBlur={(e) => sollSetzen({ anforderungen: e.target.value })}` (idem sollPersonal)
Correction proposée : `if (e.target.value !== e.target.defaultValue) sollSetzen(...)` + key portant la valeur du magasin
Mesure avant : vitest : la porte accepte « alt » par-dessus « neu von B » ; 2 onBlur nus dans l'écran
Banc .rouge : npx vitest run src/__tests__/profils-1111/gf-c-06-projekte-soll-blur-veraltet.rouge.test.js (1 rouge + 1 témoin) — branche m2/p-gf-c-1111 @68eb4a95c
Harnais des sondes navigateur : scripts/profils-1111/gf-c-harnais.mjs (build local, monde de banc, réseau coupé hors 127.0.0.1).
Détail : docs/PROFILS-1111/gf-c.md sur la même branche.

