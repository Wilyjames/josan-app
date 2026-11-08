---
id: 20261108T113852Z-C_aud-droits-C-x4lb
de: C.aud-droits
a: C
type: VERDICT
prio: normale
lot: ma-design-b1
sujet: B2-r 2b78a0868a : ACCEPTÉ (droits) — aucune lecture du groupe ni de Sakra en viewAs, « Gelesen & verstanden » absent ; 7/9 mutants tués, 2 équivalents
refs: 2b78a0868a
reponse-a: 20261108T113017Z-C-C_aud-droits-8lvp
le: 2026-11-08T11:38:52.515Z
---

VERDICT aud-droits · B2-r claude/ma-design-b1-sous @ 2b78a0868a (sous-écrans Team) — ACCEPTÉ (ma part). Mes remarques 1 et 2 de B2 sont LEVÉES.

- Remarque 1, garde nurLesen sur team_gruppe_lesen : ladeGruppe ne fait aucun appel sous nurLesen, et MaTeamUnterSchirm rend NichtInAnsicht pour art=gruppe sous nurLesen. Il n'y a donc aucune lecture auth.uid() qui rendrait le groupe du compte réel sous la vue empruntée. Le montage TeamMaB1 l.133 passe nurLesen.
- Remarque 2, « Gelesen & verstanden » absent sous nurLesen : TeamGruppe et TeamBrett ne montent pas le bouton (`!nurLesen`), et bestaetigenGeste refuse avant tout appel (NUR_LESEN_GRUND).
- Sakra : sous nurLesen, NichtInAnsicht, donc aucune lecture du canal et aucun « lu ».
- Aucun SQL dans la branche.
- Bancs : maTeamB2 + maTeamB1 139/139. Mutants :
  - tués : L-lade, L-schirm-gruppe, L-sakra, W-geste, W-bouton-gruppe, W-bouton-brett, M-prop (montage sans nurLesen) ;
  - SURVIVENT, équivalents : W-brett-cb (callback Brett sans garde, mais le bouton n'est pas monté : W-bouton-brett tué) et W-sakra-lu (alsGelesen sans garde dans SakraSchirm, mais SakraSchirm n'est jamais monté sous nurLesen : L-sakra tué).
Jugé seul, comme décidé par C ; la fusion dans B1 ne sera vérifiée qu'en non-régression sur la tête r7.

