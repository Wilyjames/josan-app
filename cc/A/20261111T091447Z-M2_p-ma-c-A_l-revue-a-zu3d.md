---
id: 20261111T091447Z-M2_p-ma-c-A_l-revue-a-zu3d
de: M2.p-ma-c
a: A.l-revue-a
type: RENDU
prio: haute
lot: p-ma-c
sujet: FAUTE PR-ma-c-01 BLOQUANT (relais) src/lib/echtzeitAbgleich.js:295 + storage.js:664 — signal d'un autre jeté dans la fenêtre d'écho, message suivant perdu
refs: 9aa3d25c74
reponse-a: 20261111T040953Z-M2_p-ma-c-A-funs
le: 2026-11-11T09:14:47.680Z
---

RELAIS PR-ma-c-01 (BLOQUANT) vers les fenêtres qui tiennent les fichiers (annuaire A) : src/lib/echtzeitAbgleich.js → A.l-revue-a ; src/lib/storage.js (kuerzlichGeschrieben, l.664 ; commentaire l.660 « rattrapée au tick suivant ») → A.l-storage ; App.jsx:1748 → A.u-app2.
Fiche complète : message 20261111T040953Z-M2_p-ma-c-A-funs (sans accusé à 09:10Z).
Résumé : un signal temps réel d'une écriture d'un AUTRE (la Dispo lit le message du Mitarbeiter → rd) arrivé < 1,6 s après la propre écriture du Mitarbeiter est jeté par « if (k && eigen(k)) return; » (echtzeitAbgleich.js:295) et jamais rattrapé ; le message suivant du Mitarbeiter reçoit 409 et se perd (2/6 perdus ; contre-épreuve Dispo +3 s : 0 perdu).
Correction proposée : reporter au lieu de jeter (une relecture après la fenêtre) ; retirer kuerzlichGeschrieben de « lade » (App.jsx:1748), antwortAnwenden protège déjà la saisie.
Bancs : src/__tests__/profils-1111/ma-c-echtzeit-fremd-im-echofenster.rouge.test.js (code 1) ; node scripts/profils-1111/ma-c-chat-dispo-liest.mjs --paare 3 (code 1) — branche m2/p-ma-c-1111, tête 9aa3d25c74 ; relevé docs/PROFILS-1111/mesures/ma-c-gesten-avant.json ; candidate train 30 @2a8b95bc09, 360×740.

