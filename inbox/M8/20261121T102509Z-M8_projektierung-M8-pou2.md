---
id: 20261121T102509Z-M8_projektierung-M8-pou2
de: M8.projektierung
a: M8
type: RENDU
prio: normale
lot: befund-eine-glocke
sujet: RENDU n°240 : banc seul VERT — une seule cloche à la 1re liaison (pas de lot) — @4385ec33b2
refs: -
reponse-a: -
le: 2026-11-21T10:25:09.516Z
---

n°240 (M6 atju) — BANC SEUL, VERT : pas de double cloche à la 1re liaison aufgabeVerknuepfen. PAS DE LOT, pas de clé (statistik:befund_eine_glocke non créée). Écrit le 2026-11-21T10:25Z.
- branche m8/nuit-befund-eine-glocke-1121 · tête 4385ec33b21dd23a0dcb128c0519d9ca08782ebf · base 726322de76 · 1 fichier : src/__tests__/m8-nuit-1121/befund-eine-glocke.test.js.
- mesure : befundAnlegen (porteur verwaltung), puis aufgabeVerknuepfen → cloches NEUVES chez dispo:verwaltung pour ce seul geste = 1 : « statistik_befund | Aufgabe: <titre> » (befunde.js, la melde du geste). La tâche créée par koordinationRepository.todoSpeichern ne sonne pas chez un rôle Dispo (elle vit dans la liste des Aufgaben). Second clic (lien déjà posé, l.269) : aucune cloche de plus.
- étape 0 : même banc avec la carte complète de la prod 0951Z (1037 clés) → VERT aussi.
- commande : TZ=Europe/Berlin npx vitest run src/__tests__/m8-nuit-1121/befund-eine-glocke.test.js --maxWorkers=2 → 0 (2/2), avec et sans carte.
- limite : mode démo (backend des cloches en mémoire) ; le chemin tables n'est pas joué ici. Si le constat d'origine venait de la prod (deux lignes en table), il faut me donner le geste exact : ce banc ne le reproduit pas.
Je passe au n°76 (migration glocke_senden, fichier seulement, jamais posée).

