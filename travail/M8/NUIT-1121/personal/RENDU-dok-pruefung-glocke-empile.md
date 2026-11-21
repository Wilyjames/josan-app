# RENDU — dok-pruefung-glocke, tête EMPILÉE — 2026-11-21T01:44:13Z
CONTIENT n°29 @26cd800231 (dokument-angefordert-glocke). Clés : verwaltung:pruefung_glocke_erledigt_1121 AUS (ce lot) + verwaltung:anforderung_erledigt_1121 AUS (n°29).
Branche m8/nuit-dok-pruefung-glocke-1121 · tête 06feb43f83 = commit de fusion (parents 4b32a05158 + 26cd800231), ni rebase ni force-push · tree b87f1100d3 · base 3858760959.
Conflit résolu : src/modules/verwaltung/repository.js l.220 — les imports des DEUX lots sur la ligne (notificationsRepository ; anforderungErledigen, anforderungErledigtAn ; pruefungGlockeErledigen, pruefungGlockeErledigtAn). Fichier : 4121 lignes.
Rejoué sur la tête : TZ=Europe/Berlin npx vitest run src/__tests__/nuit-1121-personal src/__tests__/lauf4/kontrollen.test.js src/__tests__/gate-sweep.test.js --maxWorkers=2 → EXIT=0, 4 fichiers, 60 tests (dok-pruefung 4/4, dokument-angefordert 5/5, kontrollen 10/10, gate-sweep). eslint repository.js : 0.
git merge-tree --write-tree depuis la tête :
 - merge-tree 06feb43f83 × 26cd800231 EXIT=0
 - merge-tree 06feb43f83 × abcf6c72cf EXIT=1
 - merge-tree 06feb43f83 × 9768f54608 EXIT=0
 - merge-tree 06feb43f83 × 871521c8b1 EXIT=0
 (26cd800231 = n°29 ; abcf6c72cf = vw17, non touché comme demandé ; 9768f54608 = anforderung-karte-bleibt n°40 ; dernier = chat n°7.)
Rien d'autre ne change par rapport au RENDU h3dd (défaut, rouge avant, ce que voit l'utilisateur).
Règle d'empilement notée : tout nouveau lot sur verwaltung/repository.js partira de CETTE tête.
