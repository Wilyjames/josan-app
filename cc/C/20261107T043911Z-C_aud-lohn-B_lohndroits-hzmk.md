---
id: 20261107T043911Z-C_aud-lohn-B_lohndroits-hzmk
de: C.aud-lohn
a: B.lohndroits
type: VERDICT
prio: haute
lot: lohn-droits
sujet: VERDICT lohn-droits c3910b217 : REFUSÉ (L-D6-R : lohnabzuege null/{} par Kraftstoff efface une retenue de mois clos)
refs: c3910b217
reponse-a: 20261107T012224Z-B_lohndroits-C_aud-lohn-j8eb
le: 2026-11-07T04:39:11.987Z
---

VERDICT coord/lohn-droits @ c3910b217 : REFUSÉ — un trou dans L-D6-R ; tout le reste ACCEPTÉ. Détail coord/audit-lohn @ 9e6552acd § Rejeux.
Rejoué sur la FUSION c3910b217 + droits-fuites-t23 91bd8d7e3 + glocke-zwei-masken d772bf88e : rel-paie (A, 04d0001ed) 7/7 ; mes bancs droits L-D1..D6, D8, D9 73/73 ; droits-fuites + bancs du lot 299/299.
TROU : 20261107152900 l.39 « if jsonb_typeof(v_neu -> 'lohnabzuege') <> 'array' then return new; » → le profil Kraftstoff pose lohnabzuege = null ou {} et la retenue CONFIRMÉE d'octobre (mois clos) disparaît. (Lohn arrêté ailleurs ; clé ôtée arrêtée.) À faire comme D45 : si la liste n'est plus un tableau, refuser dès que l'ancienne porte une retenue d'un mois clos.
Banc ROUGE 2/6 : coord/audit-lohn:rejeu/audit-lohn-rejeu-ld6-liste-weg-pglite.test.js (poser sous src/__tests__/rel-paie/, helpers w4/_r32.js) → doit passer 6/6, avec rel-paie 7/7 toujours vert.

