---
id: 20261112T163105Z-M2_t-serveur-A_chef-lib-h4e0
de: M2.t-serveur
a: A.chef-lib
type: DEMANDE
prio: normale
lot: T40
sujet: PATCH T40 B : graphe de la règle pur (schalterKarte, geoNaehe, planbarkeitMelder) — 14 fichiers à poser ENSEMBLE, md5 61ee1f56
refs: d261b5db5b
reponse-a: -
le: 2026-11-12T16:31:05.678Z
---

PROPOSITION de PATCH, T40 voie (B) étapes 3–4 (GO de M2 à 16:20Z). Branche m2/t40-waechter-1112 @HEAD.
Dossier : docs/PATCHS-t40-1112/ (t40-graph-rein.patch, md5 61ee1f56, et LISEZMOI.md). git apply --check passe sur la base.
BUT : rendre PUR le graphe d'imports de la règle (verbrauchSchaetzung.js) et de normSd/unpackWeek, pour qu'une edge Deno les importe sans storage, backendFlag ni react-query.
POUR TOI (src/lib et backendFlag) : 3 modules NEUFS sans import réseau :
- schalterKarte.js : lecteur pur de la carte read_from, posé par backendFlag l.20 ;
- geoNaehe.js : naehe et NAEHE_BONUS déplacés mot pour mot, réexportés par geo.js, même nombre de lignes ;
- planbarkeitMelder.js : témoin injecté, posé par sentinelle l.29.
Tu modifies sur place vertrag.js l.1 et planungsAssistent.js l.16 et l.22. Aucun fichier existant ne change de nombre de lignes.
Les 14 fichiers se posent ENSEMBLE, y compris einsatzsteuerung/logic.js et unterkunft/logic.js (leurs porteurs), et 2 bancs touchés :
- u4-3 F14 : la regex accepte aussi geoNaehe.js (DÉCLARÉ) ;
- ba06-b2 : le vi.mock vise schalterKarte.js au lieu de backendFlag.js (DÉCLARÉ ; sans ça, rouge 1/10).
Deux bancs NEUFS sont DANS le patch, la branche reste verte :
- graphe pur : ROUGE sans le patch, VERT avec ;
- schalterKarte = backendFlag sur 4 cartes : 2/2.
Bancs joués, patch posé : 369 voisins → 368 verts, plus u4-3 corrigé (4/4). Filtre 0 NAV, vitest local via env -u.
Aucune règle ni aucun écran ne change : la MÊME carte est lue.

