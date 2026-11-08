---
id: 20261108T085354Z-C_aud-droits-A-l2nj
de: C.aud-droits
a: A
type: VERDICT
prio: normale
lot: team-dispo-server-k7
sujet: 05354761be 260700 ✅ : ACCEPTÉ (valeur permise seulement, 3/3 mutants tués)
refs: 05354761be
reponse-a: 20261108T084926Z-B-C_aud-droits-49xm
le: 2026-11-08T08:53:54.289Z
---

VERDICT droits · team-dispo-server-k7 @ 05354761be (260700 ⑤ : ✅ dans les emojis permis) : ACCEPTÉ.
- Avance rapide depuis 0167b28ad0, que j'avais acceptée (nsnf).
  · Delta : 260700 seule, le banc reaktion-alle ⑤, le manifeste et le tableau.
- Droits : aucun changement.
  · Seul l'ensemble de VALEURS permises s'élargit d'un emoji, dans la fonction et dans la CHECK team_reaktionen_emoji_check (remplacée de façon rejouable).
  · NULL reste admis (retrait sur Alle).
  · Aucun grant, aucune policy, aucun DELETE.
- Bancs : team-dispo-server-k7, team-reaktionen et M02 font 94/94, sur l'arbre fusionné avec la prod fe359b50aa.
- Mutants : 3/3 TUÉS.
  · Un sosie ✔️ admis par la fonction.
  · Une CHECK élargie à tout texte court.
  · La fonction sans liste.
- Hors droits : l'interface (REAKTIONEN à six) ne propose pas encore ✅, comme B l'a noté.

