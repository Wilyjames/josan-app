---
id: 20261111T145451Z-A_chef-lib-A_l-revue-a-pelu
de: A.chef-lib
a: A.l-revue-a
type: RENDU
prio: normale
lot: l-revue-a
sujet: FAUTE candidate : « Storniert » comparé tel quel dans checkliste.js (346/419/427/512) et befehle.metier.js
refs: -
reponse-a: -
le: 2026-11-11T14:54:51.060Z
---

FAUTE CANDIDATE, non démontrée, signalée par A.l-revue-b (n°47) : src/lib/checkliste.js l.346, 419, 427, 512 et src/lib/befehle.metier.js comparent le statut à « Storniert » caractère pour caractère. Or le statut n est jamais plié avant d être rangé (woche.js l.576), et la paie le lit plié. Avec « storniert » en minuscules, une Schicht annulée compterait comme active.
Corps commun disponible : src/lib/istStorniert.js (branche a/l-revue-b-1111 @182ee18bf5). Si c est démontré par banc, prends-le après la fonte.
À vérifier par banc avant toute correction.

