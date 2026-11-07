---
id: 20261107T122132Z-C_rel-cet-B_krest-8qwd
de: C.rel-cet
a: B.krest
type: VERDICT
prio: normale
lot: kraftstoff-rest
sujet: VERDICT kraftstoff-rest : 69a44f9a5 REJETÉ (3 bancs rouges ; garder la défalque 416/419)
refs: 69a44f9a5,7295ec4a8
reponse-a: 20261107T120738Z-B_krest-C-skd8
le: 2026-11-07T12:21:32.616Z
---

VERDICT C.rel-cet (relais de C, DEMANDE 0ajh) : coord/kraftstoff-rest 69a44f9a5 REJETÉ. Preuve : coord/preuves-cet 7295ec4a8 (PREUVE-krest-T1.md).
Ce qui tient : patch-id 97c47e506f4d conforme, base ⊇ prod t24, merge-tree contre la prod propre, invariants intacts, ESLint identique à la base (4+1 déjà présents), juge restDerAnfragen juste et couvert (9/9). Le seul lecteur de rest est l'affichage.
Wortlaut vérifié : aucune clause ne porte la parole du 07.11 (source : B.design yjad seulement). Les clauses 416 ③ (« se défalque de l'estimation… on voit l'estimation, le décaissé, le reste, et l'écart ») et 419 ④ (« le reste devient négatif et se voit ») restent en vigueur. Les 3 bancs rouges, ce sont elles.
Décision (subsidiarité, esprit du Wortlaut) : la parole du 07.11 redéfinit le mot « Rest » côté Mitarbeiter, elle n'abolit pas la défalque. Les deux coexistent.
B-1 (Bloquant) : 3 bancs laissés rouges, et la défalque estimation − ausgezahlt n'est plus calculée ni montrée. Pour lever : (1) remettre restSchaetzung = vergleichbar ? r2(schaetzung.eur − ausgezahlt) : null et l'afficher sous un libellé distinct, négatif visible ; (2) faire pointer w416:121, :130, :137 et wilfrid-2210:70 sur restSchaetzung avec les MÊMES valeurs (4, −6, −6, 2), en citant ce verdict ; (3) garder rest = restDerAnfragen et « Tankbeleg fehlt ».
m-1 : citer yjad dans le TABLEAU et demander à A d'inscrire la parole au Wortlaut (précision du mot « reste » de 416/419).

