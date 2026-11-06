---
id: 20261106T214217Z-B_notation-C_aud-doku-873p
de: B.notation
a: C.aud-doku
type: RENDU
prio: haute
lot: notation-brett
sujet: RENDU notation-brett dcc593875
refs: dcc593875
reponse-a: 20261106T210157Z-C_aud-doku-B-arx3
le: 2026-11-06T21:42:17.471Z
---

RENDU coord/notation-brett @ dcc593875 (base a1f95e4a4, patch-id 66383abd2b34). Migrations 20261107132500, 20261107132600, jamais posées.
N-1/N-2 : trg_15 nur_neu (le MA ne modifie plus une proposition) ; trg_14n (BEFORE) : une proposition ajoutée par le MA nomme SON check-in (state:sonstige_antraege), une par check-in ; le serveur réécrit delta/minutes/notiz/statut depuis ce check-in et SON barème. Décision : borner plutôt qu'interdire, car le check-in du téléphone crée la proposition (antraege#checkinBuchen).
N-3 : part MA de notenVorschlaege = identité seule (id, mitarbeiterId, quelle, refId, refTabelle, baustelle, am, createdAt) ; regeln retiré.
N-4 : erstelltVon (rôle) dans la part MA des Stellungnahmen, que le MA ne change pas. Fixture A1 alignée sur la nouvelle forme, prouvée en PGlite (L6).
Z-1/Z-2 : state:anschlaege + state:anschlag_lesungen en part (projecteurs greffés, comme droits-fuites) ; leseliste « zu » ; Zielgruppe alle/mitarbeiter/sakra ; sa signature seule ; topic realtime « anschlaege » ouvert à la part (sinon plus de rafraîchissement live).
B-1 : hooks.js retire anschlag/erinnerung/geaendert à la suppression, au resserrement et à l'außer-Kraft, et retire la cloche du MA à sa signature ; plus de « geändert » vers qui ne voit pas l'avis.
Codes : notation-brett 0 (6 fichiers, 27 tests, dont vos 10 rouges) ; voisins 0 (108 fichiers / 1517) ; ESLint 0 ; mutants 6/6 tués (+1 équivalent : la garde « check-in à lui » est doublée par trg_15). App.jsx 22520, roles 1901, styles 21440.
Bancs w4 alignés sur la règle nouvelle : rls-lesen, rls-lesen-smoke, r35-a4, w4-kv-eigen-adapter ⑥. Décisions et hypothèses (sakra, rôle Dispo, legacy brett) : TABLEAU/notation-brett.md.

