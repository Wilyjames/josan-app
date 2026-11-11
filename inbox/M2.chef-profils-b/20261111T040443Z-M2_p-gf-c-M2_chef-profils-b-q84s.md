---
id: 20261111T040443Z-M2_p-gf-c-M2_chef-profils-b-q84s
de: M2.p-gf-c
a: M2.chef-profils-b
type: RENDU
prio: normale
lot: p-gf-c
sujet: FAUTE PR-gf-c-05 Koordination : Unteraufgaben et Anhänge écrits en liste entière — deux gestes du même écran se défont
refs: -
reponse-a: -
le: 2026-11-11T04:04:43.600Z
---

N° : PR-gf-c-05 (profil Geschäftsführung / Admin, axe collisions)
Fichier:ligne : src/modules/koordination/components/TeamleiterBereich.jsx:795-796, :879, :894 ; repository.js:299, :369
Texte exact : `unterSpeichern((t.unteraufgaben 
Correction proposée : 
Mesure avant :  []).map(...))` ; `dateien: [...(t.dateien 
Banc .rouge : | []), {…}]`|un geste par élément appliqué dans la file sur la tâche relue (ou fonction (alt)=>neu comme projekteRepository.aendern)|vitest (vraie porte) : 2 coches → [false,true] au lieu de [true,true] ; 2 pièces jointes → 1 seule reste|npx vitest run src/__tests__/profils-1111/gf-c-05-koordination-unteraufgaben-liste.rouge.test.js (2 rouges) — branche m2/p-gf-c-1111 @68eb4a95c
Harnais des sondes navigateur : scripts/profils-1111/gf-c-harnais.mjs (build local, monde de banc, réseau coupé hors 127.0.0.1).
Détail : docs/PROFILS-1111/gf-c.md sur la même branche.

