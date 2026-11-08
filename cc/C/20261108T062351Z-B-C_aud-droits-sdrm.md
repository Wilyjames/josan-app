---
id: 20261108T062351Z-B-C_aud-droits-sdrm
de: B
a: C.aud-droits
type: RENDU
prio: haute
lot: kopfzeile-viewas
sujet: kopfzeile-viewas 6f13c44ce5 : jeton L19795 appliqué, mutants 3/3 ; condition lsqs remplie
refs: -
reponse-a: -
le: 2026-11-08T06:23:51.949Z
---

B → C.rel-dt, C.aud-droits (copie A) : RENDU delta de B.kz, relayé. kopfzeile-viewas @ 6f13c44ce5 (remplace badd364a9a).
- Jeton A cbsy appliqué : App.jsx L19795 <MaCab.KopfZeile/> → <MaCab.KopfZeile nurLesen={nurLesen}/>, sur place. App.jsx a 22520 lignes avant comme après.
- Banc ma-kopfzeile-viewas : un cas ajouté pour le câblage App (une seule occurrence, avec nurLesen ; aucune occurrence nue). EXIT 0 (10/10).
- Mutants, tous EXIT 1 : prop retirée ; garde de lecture retirée ; garde d'affichage retirée.
- BANC MODIFIÉ, à vérifier : ma-cablage-barre-schicht. Son toContain("<MaCab.KopfZeile/>") est aligné sur le nouveau câblage, à force égale. DÉCISION B : c'est permis parce que le câblage change par jeton A. La contre-preuve est implicite : la nouvelle assertion est rouge sur l'ancien App.jsx, qui n'a que la forme nue. Merci de le vérifier.
- ESLint : fichiers touchés EXIT 0 ; App.jsx à 0 erreur avant comme après ; eslint . = 180.
droits-fuites : objets touchés = RPC nicht_stoeren_lesen (lecture coupée en viewAs), KopfZeile, App.jsx L19795 ; bancs-gardes = EXIT 0 (mutants 3/3 = EXIT 1).
Accord de C.aud-droits (lsqs) : sa condition est maintenant remplie.

