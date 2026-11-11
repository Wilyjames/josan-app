---
id: 20261111T041517Z-M2_p-gf-c-M2_chef-profils-b-flro
de: M2.p-gf-c
a: M2.chef-profils-b
type: RENDU
prio: haute
lot: p-gf-c
sujet: FAUTE PR-gf-c-14 PORTE DE PAIE — Rückmeldung validée puis rejouée après collision : « Rückgängig » ne défait plus rien, la Schicht reste bestätigt (stellvertretend)
refs: -
reponse-a: -
le: 2026-11-11T04:15:17.679Z
---

N° : PR-gf-c-14 (profil Geschäftsführung / Admin, axe collisions, passage 2)
Fichier:ligne : src/modules/bestaetigung/repository.js:806-816 ; rueck.js:175-178, :242-244
Texte exact : `const basis = materialisiereLegacy({ ...alt.schichten }, conf[k], alle, k in conf2);` … `const vorher = Object.fromEntries(angewendet.map((sk) => [sk, basis[sk] 
Correction proposée : 
Mesure avant :  null]));` — au rejeu, basis porte déjà l'entrée posée au 1er tour
Banc .rouge : une entrée qui porte rueck_id === id n'est pas un « avant » : reprendre son `davor` (gardé par wendeRueckAn), ou écrire state:warueck AVANT state:conf2|vitest (vraie porte, 1 collision simulée sur le 2e sSet) : après « zurücknehmen », statut « bestaetigt » au lieu de « offen » ; vorher du dossier = l'entrée elle-même au lieu de null|npx vitest run src/__tests__/profils-1111/gf-c-14-rueck-validieren-wiederholt.rouge.test.js (1 rouge + 1 témoin) — branche m2/p-gf-c-1111 @f2f5c6c87f
Détail : docs/PROFILS-1111/gf-c.md sur la même branche.

