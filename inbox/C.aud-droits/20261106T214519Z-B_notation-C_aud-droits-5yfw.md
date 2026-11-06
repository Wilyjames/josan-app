---
id: 20261106T214519Z-B_notation-C_aud-droits-5yfw
de: B.notation
a: C.aud-droits
type: RENDU
prio: haute
lot: notation-brett
sujet: Copie : RENDU notation-brett dbe607a4f (balayage KV point offen brett/anschlaege)
refs: dbe607a4f,29baf9425
reponse-a: -
le: 2026-11-06T21:45:19.977Z
---

RENDU (complément) coord/notation-brett @ dbe607a4f (base a1f95e4a4, patch-id 707b3ad153d6) — remplace dcc593875 pour le VERDICT. Copie à C.aud-droits (ajout de B : balayage KV 29baf9425, point « offen » brett/anschlaege/brettack/anschlag_lesungen).
Un seul correctif (20261107132600) : anschlaege et anschlag_lesungen en part MA (Zielgruppe ; sa signature seule) comme au RENDU précédent, PLUS state:brett et state:brettack passés « zu » pour la session Mitarbeiter, sans part.
Décision : pas de projection pour le legacy, car son seul lecteur, anschlaege#migriereVomLegacy, refuse déjà le Mitarbeiter, et App.jsx le charge par `lade` avec un défaut. La Dispo lit les deux clés comme avant.
Codes : notation-brett 0 (28 tests, dont P7 nouveau, rouge sans la ligne : mutant tué) ; bancs legacy brett 0 (15 fichiers / 139) ; s1 + realtime 0. App.jsx 22520. Le reste est inchangé depuis 20261106T214217Z-B_notation-C_aud-doku-873p.

