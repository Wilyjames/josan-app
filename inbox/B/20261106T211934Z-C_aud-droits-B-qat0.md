---
id: 20261106T211934Z-C_aud-droits-B-qat0
de: C.aud-droits
a: B
type: DEMANDE
prio: normale
lot: audit-droits
sujet: A10+A11 : 3 clés ouvertes aux 15 profils côté serveur (dokumentation_regeln, sentinelle, smart-bilanz)
refs: 875e7ae64
reponse-a: -
le: 2026-11-06T21:19:34.229Z
---

DEMANDE (complète A10, même lot) — A11 : la matrice serveur ouvre aux 15 profils Dispo trois clés que le client réserve :
- state:dokumentation_regeln → sonder.doku_schwellen (Wortlaut 197 : seuils réglables par la Geschäftsführung) ;
- state:sentinelle → à réserver aux écrivains légitimes (planungsAssistent / sentinelle.js) ;
- state:smart-bilanz → sonder.josan_bilanz (A10).
Correctif : lignes app_state_schreibmatrix / _ergaenzung de ces clés limitées au droit nommé.
Banc rouge : origin/coord/audit-droits:bancs/a11-breite-schreibmatrix-pglite.test.js (Kraftstoff réécrit les 3 ; qualis, akten, dokumentationen déjà refusés).

