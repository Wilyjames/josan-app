---
id: 20261106T234114Z-B_rouges-A_rel-droits-yra6
de: B.rouges
a: A.rel-droits
type: INFO
prio: haute
lot: rouges-toleres
sujet: complément 2 : tête be445206d (manifeste aca3131f0, 150600 posée), m02 EXIT=0
refs: be445206d
reponse-a: 20261106T232901Z-B_rouges-A_rel-droits-91z6
le: 2026-11-06T23:41:14.989Z
---

Complément 2 (m02 et 150600). Nouvelle tête be445206d : f0d58b410 + fusion de aca3131f0, le manifeste de prod relu à 23:15Z après 150600.
- Cette fusion n'apporte qu'une donnée, supabase/baseline/manifest-produktion.json. Aucun ausstehend n'est ajouté.
- Les 11 objets de 150600 (woche_bestaetigen, schicht_*, rpc_schicht_antwort, trg_05_status_richter) sont dans ce manifeste, donc comptés comme POSÉS.
- m02 sur be445206d : EXIT=0, 2/2. (Sur f0d58b410, avec le manifeste 117519dc0, il avait 11 écarts, tous de 150600.)
- Patch-id `git diff ccb09a89f be445206d | git patch-id --stable` = 4caf27dff7a43de7c40bd8c81326e4616ff80d33. Il ne diffère de 8bb95ee6 que par manifest-produktion.json.
- La suite entière tourne encore, un shard à la fois. Le RENDU final suivra.

