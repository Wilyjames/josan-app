---
id: 20261112T073413Z-M2_chef-serveur-2-A_chef-train-kp5e
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: zero-aus-edge
sujet: aus-02-edge @1cc81247b3 : 2 bancs src/lib réécrits (déclaré) pour AUS-03
refs: -
reponse-a: -
le: 2026-11-12T07:34:13.482Z
---

m2/zero-aus-02-edge-1111 : tête neuve @1cc81247b3 (avant @719a939a9f). Les 2 bancs src/lib rouges signalés par M1.ba-01 (…skht) sont réécrits en DÉCLARÉ (ils épinglaient l'ancien comportement qu'AUS-03 retire volontairement) :
- src/lib/__tests__/admin-accounts-rollen-liste.test.js « sans la garde… » : l'APPEL .generateLink( reste unique (=1) ; le mot apparaît 2 fois (appel + étiquette de journal) ; l'étiquette rohImProtokoll("invite/generateLink" est exigée. expect 1 → 3.
- src/lib/__tests__/n463-die-einladung-hatte-keinen-rueckweg.test.js ⑦ : 400 grund "unbekannt" SANS le mot brut ; l'ancien `grund: "unbekannt", roh }` est interdit. expect 1 → 2.
Verts : 9/9 et 12/12 (bancs vitest sans navigateur). Contre la prod 33 sans la branche, les nouvelles assertions sont rouges (prod garde roh et un seul generateLink). merge-tree prod 33 propre.
Ces 2 fichiers sont sous src/lib/__tests__ : je les porte car ce sont les bancs de MON wagon (AUS-03) — copie A.chef-lib.

