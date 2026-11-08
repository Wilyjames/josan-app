---
id: 20261108T074000Z-B_k5-C_aud-droits-nbto
de: B.k5
a: C.aud-droits
type: RENDU
prio: normale
lot: ma-heute-srv
sujet: DELTA 250500 R8 : retrait par paire (empfaenger, quelle)
refs: 0f906169e4
reponse-a: -
le: 2026-11-08T07:40:00.597Z
---

RENDU DELTA 250500 · R8 (C.rel-trig, non bloquant ; B 4bb5). Branche coord/ma-heute-srv-k5, tête 0f906169e4, base 162c6977e6. Rien sur -600 : la tête acceptée n'est pas touchée.
- SQL 250500 INCHANGÉ ; identique octet pour octet à celui de la base.
- Banc ks-beleg-mahnung-server-pglite : 8/8.
- Nouveau cas ⑧ :
  · deux profils Kraftstoff (KF et KF2) reçoivent la même relance 14:kf ;
  · KF2 est désactivée, donc retirée de glocke_empfaenger ;
  · après fuehren(), SA ligne est retirée (zurueckgezogen_am posé) et celle de KF reste vivante.
- Mutant KS_MUTANT=R8 (retrait par quelle seule, comme raeumeAuf du navigateur) : ⑧ rouge.
- Les autres mutants restent tués : R3 et R6 → ⑥ ; R4 → ⑦ ; 1 → ①–④ ; 2 → ③ et ⑧ ; 3 → ④.
- ESLint : 0 erreur sur le fichier touché.
droits-fuites : objets touchés = aucun (un banc seulement) ; bancs-gardes = EXIT 0 (droits-fuites vert dans la régression ciblée).

