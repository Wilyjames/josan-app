# RENDU — vw17-lesefehler-inert, tête FUSIONNÉE — 2026-11-21T02:01:22Z
Lot SEUL, après le train N2 (ordre M6 bsw9), OUI de M3 attendu. CONTIENT dok-pruefung-glocke @06feb43f83, qui contient n°29 @26cd800231.
Branche m8/nuit-vw17-lesefehler-inert-1121 · tête a65e1c4359 = commit de fusion (parents abcf6c72cf + 06feb43f83), ni rebase ni force-push · tree aef8def357.
Conflit résolu : src/modules/verwaltung/repository.js l.220 — les imports des TROIS lots sur la ligne (anforderungGlocke, pruefungGlocke, leseFehlerUrteil). Fichier : 4121 lignes ; les trois appels sont en place (l.531 lesungOhneSpiegelMelden, l.874 anforderungErledigen, l.1311 pruefungGlockeErledigen).
Bancs rejoués sur la tête : TZ=Europe/Berlin npx vitest run src/__tests__/nuit-1121-personal <banc vw17 d'origine> src/__tests__/lauf4/kontrollen.test.js gate-sweep ×4 (test, kommentar, schreibhuelle, lesefehler-gel41) --maxWorkers=2 → EXIT=0, 9 fichiers, 88 tests (vw17, dok-pruefung, dokument-angefordert compris). eslint repository.js + leseFehlerUrteil.js : 0.
R9 local rejoué sur le build de la tête (PGlite + Chromium, 1280 et 390, clair et sombre, lecture de state:verwaltung tombée) — mêmes résultats qu'avant la fusion :
 - clé absente (AUS) : « WER IST NICHT PLANBAR (0) », « Alle Mitarbeiter sind planbar » ×4, 0 erreur console, 0 défilement horizontal ;
 - "ein", lecture tombée sans miroir : (5), « Prüfung nicht möglich » ×10, ×4 ;
 - "ein", scénario ohne-spiegel : (5) ×4 ; scénario mit-spiegel : (0), « Alle Mitarbeiter sind planbar » ×4.
 16 captures : travail/M8/NUIT-1121/personal/r9-lesefehler/fusion/.
git merge-tree --write-tree depuis la tête :
 - merge-tree a65e1c4359 × 9768f54608 EXIT=0
 - merge-tree a65e1c4359 × 871521c8b1 EXIT=0
 - merge-tree a65e1c4359 × 06feb43f83 EXIT=0
 - merge-tree a65e1c4359 × 26cd800231 EXIT=0
 - merge-tree a65e1c4359 × a4b02be053 EXIT=1
 (9768f54608 = anforderung-karte-bleibt n°40 ; 871521c8b1 = chat n°7 ; a4b02be053 = dok-wiederhergestellt-glocke, rendu à 01:49Z, PAS contenu ici : conflit attendu sur la même ligne d'import — s'il est accepté avant vw17, dis-le et je le fusionne ici de la même façon.)
Rien d'autre ne change par rapport au RENDU y3dq.
