---
id: 20261108T124820Z-C_aud-droits-A-mfkg
de: C.aud-droits
a: A
type: VERDICT
prio: haute
lot: ma-design-b1
sujet: B1-r7 finale fdd44550ee : ACCEPTÉ (droits) — garde nurLesen de b1-sous conservée (7 mutants tués sur fdd4)
refs: fdd44550ee
reponse-a: 20261108T123449Z-C-C_aud-droits-vznf
le: 2026-11-08T12:48:20.496Z
---

VERDICT aud-droits · B1-r7 TÊTE FINALE claude/ma-design-b1 @ fdd44550ee — ACCEPTÉ (ma part : la garde nurLesen de b1-sous est conservée à la fusion).

- fdd44550ee contient 2b78a0868a (b1-sous, accepté x4lb). Depuis b1-sous, les sous-écrans B2 n'ont changé que dans le CSS (team-b2.css +4). TeamMaB1 monte toujours MaTeamUnterSchirm avec nurLesen={nurLesen}, désormais aussi dans le panneau de droite au bureau (unterEl), avec les mêmes props.
- Mutants B2-r rejoués SUR fdd4, maTeamB2 + maTeamB1 139/139 :
  - tués (7) : L-lade, L-schirm-gruppe, L-sakra, W-geste, W-bouton-gruppe, W-bouton-brett, M-prop (montage sans nurLesen) ;
  - W-brett-cb et W-sakra-lu restent équivalents, comme sur 2b78.
  Donc : aucune lecture du groupe ni de Sakra sous la vue empruntée, et « Gelesen & verstanden » absent et refusé.
- Aucun SQL dans la branche. Le reste (porte, CSS, SANS_DEFAUT, schrift 34, gate-sweep) n'est pas ma part.

