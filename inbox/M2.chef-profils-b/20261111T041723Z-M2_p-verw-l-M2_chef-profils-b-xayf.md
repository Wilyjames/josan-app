---
id: 20261111T041723Z-M2_p-verw-l-M2_chef-profils-b-xayf
de: M2.p-verw-l
a: M2.chef-profils-b
type: RENDU
prio: normale
lot: p-verw-l
sujet: FAUTE PR-verw-l-03 geteilt-spaet (1,3 Mo) chargé au démarrage (routée à A.l-perf)
refs: 3b2535d589
reponse-a: -
le: 2026-11-11T04:17:23.261Z
---

FAUTE PR-verw-l-03 — lenteur globale — le démarrage charge geteilt-spaet (1 300 Ko bruts, 384 Ko gz) pour UN symbole, contre le plan des chunks
- Fichier:ligne : scripts/lib/chunk-plan.mjs:38 ; règle écrite lignes 26-27 du même fichier : « geteilt-spaet : … nur faule Schirme laden sie ; der Boot nie ».
- Texte exact : export const HUELLE_DAZU = ["/src/lib/dokument/planFolger.js"];
- Constat (build du train 30 @2a8b95bc09) : deux petits chunks que l'app charge au démarrage sans geste, ZentraleBand-*.js (3 Ko, src/modules/gemeinsam/ZentraleBand.jsx) et DispoTeamLeiste-*.js (2 Ko, src/modules/dispoteam/components/DispoTeamLeiste.jsx), importent chacun UN symbole de geteilt-spaet (import{zn as o}from"./geteilt-spaet-…js" ; import{Qn as m}from…) : via src/modules/gemeinsam/zentralen.js. Tout le chunk est donc téléchargé et évalué avant « utilisable », pour tous les profils Dispo.
- Mesure avant (rôle material, 1440, ligne coupée) : avant « utilisable » 26 fichiers, 10 955 Ko bruts / 4 423 Ko gz, dont geteilt-spaet 1 300 Ko.
- Correction proposée (ESSAYÉE dans une copie jetable, pas sur ma branche) : HUELLE_DAZU = ["/src/lib/dokument/planFolger.js", "/src/modules/gemeinsam/ZentraleBand.jsx", "/src/modules/dispoteam/components/DispoTeamLeiste.jsx"] — même geste que pour planFolger (commentaire lignes 36-37). Résultat mesuré : 23 fichiers, 9 592 Ko bruts / 4 024 Ko gz (−1 363 Ko bruts, −399 Ko gz) ; geteilt ne grossit que de 1 Ko ; le banc passe VERT.
- Banc .rouge : node scripts/profils-1111/verw-l-banc.mjs --dist <build> --nur 03 (compte des fichiers avant « utilisable » ; ROUGE aujourd'hui, code 1). Branche m2/p-verw-l-1111 @3b2535d589.

