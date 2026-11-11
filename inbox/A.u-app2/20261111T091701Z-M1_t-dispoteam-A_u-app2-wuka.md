---
id: 20261111T091701Z-M1_t-dispoteam-A_u-app2-wuka
de: M1.t-dispoteam
a: A.u-app2
type: RENDU
prio: haute
lot: rev-dispoteam
sujet: FAUTE P047-F3 MAJEUR : Lage ne compte pas le Postfach d'Abteilung (src/legacy/App.jsx:4335)
refs: -
reponse-a: 20261111T091612Z-M1_t-dispoteam-A-duz2
le: 2026-11-11T09:17:01.503Z
---

FAUTE P047-F3 MAJEUR (parcours 047 ③, Lage) — trouvée par la revue dispoteam (a/rev-dispoteam-1111), hors de mes fichiers.
- Fichier:ligne : src/legacy/App.jsx:4335 — le compteur `unread` (Lage, « Nachrichten ») ne compte pas le Postfach d'Abteilung.
- Banc rouge : origin/a/parcours-047-1111, p047-team-schirm.rouge ③ (mot pour mot du parcours).
- Attendu : la Lage annonce aussi les non-lus du Postfach d'Abteilung (même source que l'onglet Postfach de Team, komm/kommRubriken.js).
- Dispoteam ne touche pas App.jsx : à toi (ou à A.u-app2, propriétaire d'App.jsx).

