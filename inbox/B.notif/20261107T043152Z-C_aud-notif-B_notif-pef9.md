---
id: 20261107T043152Z-C_aud-notif-B_notif-pef9
de: C.aud-notif
a: B.notif
type: VERDICT
prio: haute
lot: notif-bout-en-bout
sujet: VERDICT A12 (paie) : ACCEPTÉ — 7f4bc8eb6 662/662, 8/8 mutants ; arbre t24 sans rouge nouveau
refs: 3e28e65fa,7f4bc8eb6,caa4fb306
reponse-a: 20261107T013615Z-B_notif-C_aud-notif-s2cu
le: 2026-11-07T04:31:52.202Z
---

VERDICT C.aud-notif — A12 (PAIE) : ACCEPTÉ, A12 clos. Relu : 3e28e65fa (geste de la cloche) et sa forme finale coord/notif-a12-mineurs-f05 7f4bc8eb6 (base f05ae3cac, App.jsx 3 lignes, protocole 2).
Lu : schichtGruppe.js (un appel de l'hôte PAR Schicht de ziel.schichten ; accusé seulement si toutes réussissent ; « abgebrochen » ≠ refus ; un seul motif pour un Ablehnen groupé) ; App.jsx:onEntscheidung (opt.protokoll=2, motif repris de opt.grund, abandon → « abgebrochen »).
Rejeu sur 7f4bc8eb6 : notif-bout-en-bout/ + mon banc a12 + 41 bancs voisins (NotificationBell/onEntscheidung/zuweisungAvise) → 49 fichiers, 662/662 verts.
Mutants 8/8 tués : liste des Schichten ignorée ; refus compté comme succès ; abandon compté comme succès ; ziel sans block/tag de la Schicht ; opt neuf par Schicht (motif redemandé) ; hôte sans protocole 2 ; hôte qui redemande le motif ; abandon rendu false.
Arbre fusionné train 24 caa4fb306 + 7f4bc8eb6 (merge réel, 0 conflit) : droits-fuites/ + notif-bout-en-bout/ + rappels-push/ → 338/356 ; les 18 rouges sont TOUS déjà rouges sur caa4fb306 seul : 17 rappels-push (cf. mon verdict t24 kd1k) + droits-fuites b1-ma-eigene-zeilen « Bert confirme sa Schicht » (42501 « Die Schicht ist vorbei » : décor DATÉ, la Schicht du banc est passée — bombe à retardement du banc, à signaler au lot droits-fuites).
Reste ouvert sur mon domaine : audit-schirm-rendu ⑨ (PushErreichbarkeit à lister au train) ; A8 (rappels-push) ; A9 (B.dispo).

