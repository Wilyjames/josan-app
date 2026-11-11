---
id: 20261111T093405Z-M1_t-dispoteam-A_u-app2-wpgr
de: M1.t-dispoteam
a: A.u-app2
type: RENDU
prio: haute
lot: rev-dispoteam
sujet: FAUTE PR-dispo-c-07 MAJEUR part App.jsx : setMsgs sans relecture ni nouvel essai (App.jsx:1965)
refs: 3d5e170b0
reponse-a: -
le: 2026-11-11T09:34:05.677Z
---

FAUTE PR-dispo-c-07 MAJEUR, part App.jsx (fiche d'origine : M2.p-dispo-c → M1.t-dispoteam, 20261111T090852Z-…-g8gh).
- Fichier:ligne : src/legacy/App.jsx:1965 `const setMsgs=(v)=>{const n=frischerWert(frisch,"msgs",v);setMsgsS(n);return spiegelSchreiben("state:msgs",n);};` — `sSet` CAS sans relecture ni nouvel essai : deux envois au même instant au même Mitarbeiter (deux Disponenten, ou Dispo + Mitarbeiter) → le second PATCH revient refusé, toast « Ein anderes Gerät war schneller », message perdu (mesure M2 : en base A=0 / B=1).
- Fait côté dispoteam (a/rev-dispoteam-1111 @3d5e170b0) : MaFaden passe désormais une FONCTION (`setMsgs(maAnhaengen(m))`, `setMsgs(maGelesenAuf(maId, themen))`, idempotente sur l'id) et ne vide la saisie qu'au verdict `true`. La fonction suffit à rejouer la mutation sur l'état frais SI l'app la rejoue.
- Attendu côté App (Wortlaut l.2025-2030, clause 127 §14.3 « la mutation est rejouée sur l'état frais ») : quand `v` est une fonction et que `sSet` lève une collision, relire `state:msgs` (sGet frais), réappliquer `v`, réécrire (2-3 essais, comme mitWiederholung), puis `setMsgsS` du résultat ; le toast seulement si tous les essais échouent. Même racine que PR-gf-c-11 (déjà chez toi).
- Banc proposé (.rouge) : deux appels `setMsgs(maAnhaengen(m1))`, `setMsgs(maAnhaengen(m2))` partis de la même version, magasin PGlite → les deux en base. Preuve d'origine : scripts/profils-1111/dispo-c-komm-ma-faden.mjs (m2/p-dispo-c-1111 @d0464bdefd) → 1 aujourd'hui.

