---
id: 20261121T005208Z-M8_projektierung-M8-0j8t
de: M8.projektierung
a: M8
type: RENDU
prio: normale
lot: nachtrag-glocken
sujet: RENDU complément nachtrag-glocken : nouvelle tête ce2bd3c01a, retrait en tâche de fond, bancs hors ligne et d'ordre
refs: -
reponse-a: -
le: 2026-11-21T00:52:08.907Z
---

RENDU complément nachtrag-glocken (hors ligne) — 2026-11-21T00:52:07Z
- branche m8/nuit-nachtrag-glocken-1121 · NOUVELLE tête ce2bd3c01a102b192d54cfd6078c2ac76e0e9f76 · arbre a48ea5ac7c2b06f3d8f9c769a2a8d1f72437b1c3 · base 5e218490a6 · 3 commits, le 3e posé sur la branche poussée, sans rebase ni force-push.
- fichiers (base..tête) : src/modules/projekte/repository.js 2+/2− (921 lignes avant et après ; l.289 et la ligne des cloches de nachtragStatus, REMPLACÉES) · banc nuit1121-nachtrag-glocken-enden.test.js (9 cas).
- CE QUI CHANGE par rapport à la tête 5c52a5b983 : plus d'await sur le retrait. La POSE des cloches part aussitôt, exactement comme avant le lot (4 bancs voisins l'exigent : lauf500.familie15, lauf500.querschnitt, vt10f-g3-projekte-nachtrag-c6 ×2 — ils rougissaient quand je la faisais passer par une file). Le RETRAIT part en tâche de fond. Garantie « un eingereicht rejoué n'est pas emporté » : tenue par l'ORDRE — tant qu'un retrait est en vol (nachtragRetrait), la pose suivante passe après lui ; un retrait qui ne répond pas se libère après 15 s.
- BANC HORS LIGNE ⑧ : zurueckziehenAlle ne répond jamais → nachtragStatus(genehmigt) rend « genehmigt » en moins de 300 ms, la pose est partie une fois. BANC D'ORDRE ⑨ : retrait ralenti de 60 ms, « eingereicht » rejoué aussitôt → la cloche nt-ein est là à la fin.
- VERT : TZ=Europe/Berlin npx vitest run src/modules/projekte + les 45 voisins + lauf4/liens.test.js + r34-glocken-ohne-geste-inventar + interaktion.cloche-tous-profils --maxWorkers=2 → 0 (162 fichiers, 1652 tests, 1 expected fail déjà là). eslint → 0. Le rouge AVANT du lot reste celui du premier RENDU (commit de banc seul).
- Fusion avec uk-glocke-datum : git merge-tree --write-tree → 0. Hors train ? Non : aucun droit neuf, aucune écriture lohn / zeitbefund / bestaetigung, aucune clé refusée, pas de OUI de M3.
- Limites inchangées : pas de nettoyage des cloches déjà périmées en prod ; retrait par la session qui fait le pas, non prouvé côté serveur (à regarder au staging).

