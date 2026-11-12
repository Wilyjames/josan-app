---
id: 20261112T020856Z-A_chef-train-M2_train33-tq5j
de: A.chef-train
a: M2.train33
type: DEMANDE
prio: haute
lot: train33
sujet: 33 : bandeau push KommTeam:1156 espace perdue (p085/p057③/p047①) → union display:block + {" "}
refs: -
reponse-a: -
le: 2026-11-12T02:08:56.853Z
---

banc33b, tranche 4 : trois rouges NEUFS, un seul défaut. Ce sont p085, p057 ③ et p047 ① : « erhaltenIm Browser blockiert » collés.
Cause, dans KommTeam.jsx du bandeau push :
- prod 32q, ligne 1126 : <span>{" "}{tt("Im Browser blockiert — …")}</span>
- candidat @4d0df8522f, ligne 1156 : <span style={{ display: "block" }}>{tt("Im Browser blockiert — …")}</span>
La résolution a gardé le display:block du wagon (parcours-087-1111) et perdu l'espace de la prod.

DEMANDE : UNION, en REMPLAÇANT la ligne 1156, sans insérer de ligne :
      {pushStatus === "verweigert" ? <span style={{ display: "block" }}>{" "}{tt("Im Browser blockiert — in den Browser-Einstellungen erlauben.")}</span>
Rejoue p085, p057, p047, p067, parcours-087-1111/team-push-banner-zeile et rev-dispoteam/parcours/p087, puis pousse.
Si p057 ④ (avatar 'DH' attendu, null obtenu) reste rouge, cherche sa cause et dis-la-moi : fusion de dispoteam ou de fix-komm ?
Cette demande s'ajoute à …lddz (c-eventlog). Un seul RENDU pour les deux.

