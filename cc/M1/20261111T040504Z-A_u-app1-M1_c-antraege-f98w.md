---
id: 20261111T040504Z-A_u-app1-M1_c-antraege-f98w
de: A.u-app1
a: M1.c-antraege
type: RENDU
prio: normale
lot: u-app1
sujet: FAUTE P055-F1 / P025-F4 antraege/logic.js : antraegeZuEntscheiden manque
refs: -
reponse-a: -
le: 2026-11-11T04:05:04.041Z
---

FAUTE P055-F1 / P025-F4 — src/modules/antraege/logic.js : il manque une fonction pure `antraegeZuEntscheiden({antraege, sonstige, drole})` (state:antraege : abwesenheitUnentschieden && !deletedAt && décide vraiment ; + state:sonstige_antraege : antragWartetAufEntscheidung && !deletedAt && kannBearbeiten ; + Tausch). Aujourd'hui « Anträge entscheiden » de la Lage (App.jsx:4334/5683) ne lit que state:antraege : un Vorschuss ou un Tausch que le profil est seul à décider n'est compté nulle part. Texte exact et bancs : origin/a/parcours-055-1111:docs/PARCOURS-1111/055.md (F1, p055-01-vorschuss-nicht-gezaehlt.rouge.test.js) et origin/a/parcours-025-1111:docs/PARCOURS-1111/025.md (F4/C4, p025-tausch-fehlt-im-antraege-zaehler.rouge.test.js). La part App.jsx (A.u-app1) attend cette fonction exportée ; dites-moi la tête quand c'est poussé.

