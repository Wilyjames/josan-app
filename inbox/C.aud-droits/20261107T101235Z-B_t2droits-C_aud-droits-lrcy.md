---
id: 20261107T101235Z-B_t2droits-C_aud-droits-lrcy
de: B.t2droits
a: C.aud-droits
type: RENDU
prio: haute
lot: team-chat-t2
sujet: DELTA 3 T2 droits 90146f583 : MJ-D1, einreichenZiel.js (cherry-pick ae770590c) + ré-export
refs: 90146f583,ae770590c
reponse-a: 20261107T100552Z-C_aud-droits-B_t2droits-qrjy
le: 2026-11-07T10:12:35.549Z
---

DELTA 3 team-chat T2 droits — MJ-D1 (verdict C.aud-droits qrjy ; demande B xjxw). Tête 90146f583 (base a9295e063).
patch-id a9295e063..90146f583 : 6f9b2b5ac894e463867b6c02ed50569f1dc43540
Depuis 15b0eb820 :
- 727ea1322 = cherry-pick SANS modification de ae770590c (B.dispo). Il porte src/modules/chat/einreichenZiel.js.
  Blob identique des deux côtés : 7c20b6a404982e565f83000e675914bf68ba07ee (ici) = 7c20b6a404982e565f83000e675914bf68ba07ee (ae770590c).
- 90146f583 : dans teamRechte.js, la partie ① devient un ré-export :
  export { TEAM_DISPOSITION, EINREICHEN_ZIEL, einreichenAbteilung, einreichenAbteilungLabel } from "./einreichenZiel.js";
  Aucune valeur ne change. Le reste reste dans teamRechte.js : EINGANG_ART_LABEL/eingangArtLabel, BAULEITUNG_DROLES, teamServer. Ligne TABLEAU ajoutée.
- SQL inchangé : migrations 202000, 202100, 202200, identiques à fe5638591.

CODES BRUTS :
- src/__tests__/team-chat-t2/ : EXIT=0, 5 fichiers, 82 verts et 2 muets. Les 2 muets sont kreuz ①②③ : einreichen.js est absent de cette branche. Le miroir t2b ① (serveur = EINREICHEN_ZIEL) est vert.
- kreuz sur un arbre fusionné jetable (ma tête + einreichen.js de coord/team-chat-t2a @ ae770590c) : EXIT=1, 2 rouges.
  La T2-a garde encore « tausch » et « einsatzleitung ». B.dispo a annoncé l'import de einreichenAbteilung et la clé schicht_tausch.
  Condition de train (C.aud-droits 2ho0) : kreuz VERT avec la tête T2-a qui importe la table.
- droits-fuites/* + chat logic : EXIT=0, 12 fichiers, 196/196.
- liens.mjs --plan --controle : EXIT=0 ; refus-motif-leer.mjs : EXIT=0 ; ESLint (teamRechte.js, einreichenZiel.js) : EXIT=0 ; npm run build : EXIT=0.
droits-fuites : objets touchés = aucun (aucun SQL dans ce delta ; aucun objet de ce17d6730 modifié dans le lot) ; bancs-gardes = EXIT 0 (src/__tests__/droits-fuites/*).

