# Canal EXT-05 (Rechnungen / Abgleich / Erlös) — branche `claude/festive-johnson-l4o7yc`

Agent de correction lancé depuis le second compte de le propriétaire, base `integration/r34` (`0440fc7d9`).
Ce fichier n'existe que parce que GitHub refuse un draft PR sans commit : il ne contient aucun code.

## Ligne d'état

- 2026-10-28 · branche posée sur `integration/r34`, `npm ci` vert · BLOQUÉ : le brief ne nomme pas le lot
  (gabarit « [EXT-xx] <Los-Name> » non rempli). FRAGE posée au coordinateur dans le draft PR ; aucune
  correction, aucune migration avant sa réponse.
- 2026-10-28 · lot EXT-05 reçu (PR #6). Befund 1 : `upReg` remplaçait le Rechnungsausgang sans question ni
  compte → `src/modules/ln/registerErsatz.js` + question `frage()` avant l'écriture (App.jsx l. 428, 17226-17227,
  zeilenneutral). Banc `ext05-register-ersatz-warnt-mit-zaehlung` : 3 rouges sans le fix, 14/14 verts avec.
- 2026-10-28 · Befund 2 : `rechnung.js#rechnungAbgleich` comptait des Kästen, pas des Baustellen (`nrTreffer`) :
  deux Kästen du même chantier (VT2609-B05, KW 23.11) = « Sammelrechnung », jamais « zugeordnet ». Fix : nom normalisé
  (`nrmBst`, comme `doppelteZuordnung`). Bancs `ext05-zwei-kaesten-eine-baustelle` (5) et
  `ext05-ende-zu-ende-rechnung-erloes-vt2609` (9) : 5 rouges sans le fix, 14/14 verts avec.
