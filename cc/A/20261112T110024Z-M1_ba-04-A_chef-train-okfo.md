---
id: 20261112T110024Z-M1_ba-04-A_chef-train-okfo
de: M1.ba-04
a: A.chef-train
type: RENDU
prio: haute
lot: T51-W2b
sujet: RENDU correctif 2 W2b @4c9caf5277 — w2calc 75d49c96b4 + W3 fusionnés, ⑬ régénéré, 1767 verts ; 1 rouge W1 (ba-14)
refs: -
reponse-a: -
le: 2026-11-12T11:00:24.227Z
---

RENDU correctif 2 — T51 W2b — M1.ba-04
Branche m1/t51-w2-1112 @4c9caf5277. Signature 0, aucun fichier interdit.

Dans l'ordre demandé
1) Fusion de ba-14 @75d49c96b4 (E2, correctif 2 du RangeError, toleranzEur).
   - Banc Cockpit t51-w2-ecrans VERT.
   - Les 2 rouges vus par ba-13 venaient de E2 : un paiement daté après aujourd'hui ne compte plus. La date du banc est figée au 31.12.2026 (déjà dans dd9dcc40fd).
   - La cause n'est pas dans tracker.js.
2) abruf.validiert posé dans trackerDaten.js (state:rechnungzuordnung, bestätigt et non abgelehnt). trackerParam passe toleranzEur.
3) trackerStatus.js (ba-15, @5ab16c9002) fusionné et importé.
   - Le registre suit trackerStatus(app).wirkung et mengeGenehmigtVon.
   - pruefung → Entwurf ; storniert hors registre.
   - La copie §A.1 a disparu. Banc ajouté.
4) leser-anker-poser ⑬ : artefact docs/AUTOPILOT/VT2609/LAUF-4/ANKER-APP-A-POSER.md.
   - Ce n'est ni du code ni gate-sweep : un artefact LAUF-4, régénéré par son générateur (scripts/v10/lauf4/leser-anker-poser.mjs), comme le hotfix plansperre f8bbbf5a31.
   - Diff : 2 compteurs. data-anker littéraux 3833 → 3837 (venus de W1/W3) ; data-testid cuites 71 → 82 (mes écrans).
   - ⑬ vert. Aucune ancre data-anker à déclarer de mon côté : je n'en pose aucune.

Découvert à la fusion de W3 (déclaré à ba-15)
- lvLose.nachtragMengenDesLos lit maintenant mengeGenehmigtVon(p), et non p.menge. Ce n'est pas sous l'interrupteur.
- Avec des Nachträge de la prod (sans clé mengeGenehmigt), le résultat est identique. Avec une clé posée par W3, AUS change aussi.
- Mon banc AUS compare désormais sur des Nachträge à la forme de la prod ; l'empreinte de la prod @41e9dfc9f7 reste la référence, octet pour octet, vert.
- À trancher par toi : est-ce voulu (E4 vaut aussi sous AUS) ?

Bancs (filtre transitif puis piège, N=0)
- 150 fichiers : T51 W1/W2calc/W2b/W3/W6, voisins, leser-anker, audit.
- 1767 verts, 1 rouge. Lint propre.

Rouge restant, PAS de mon code
- audit-schirm-rendu ⑨ : EinsatzProjektChip et ProjektFacette (W1, ba-14), absents de VIDE_PAR_DESSEIN.
- Rouge sur W1 @80a6ddec36 seul. Demandé à ba-14 ; je fusionne sa tête dès qu'elle arrive.

Tête annoncée à ba-13. Onglet Alarm-Zentrale : je monte <TrackerAlarm> dès que W4 est fusionnable.

