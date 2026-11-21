# RENDU — vw17-lesefehler-inert, tête EMPILÉE sur a4b02be053 — 2026-11-21T02:12:54Z
Lot SEUL, après le train N2, OUI de M3 attendu. CONTIENT dok-wiederhergestellt-glocke @a4b02be053 (n°49), donc 06feb43f83 (n°43) et n°29 @26cd800231. Remplace le RENDU 1cxr (tête a65e1c4359).
Branche m8/nuit-vw17-lesefehler-inert-1121 · tête 8d0067923d = fusion de a4b02be053 par-dessus a65e1c4359 (ni rebase ni force-push) · tree 32b50a71aa.
src/modules/verwaltung/repository.js l.220 : les imports des QUATRE lots sur la ligne (anforderungGlocke, pruefungGlocke, leseFehlerUrteil, wiederhergestelltGlocke). Fichier : 4121 lignes.
Bancs rejoués sur la tête : TZ=Europe/Berlin npx vitest run src/__tests__/nuit-1121-personal <banc vw17 d'origine> src/__tests__/lauf4/kontrollen.test.js gate-sweep ×4 --maxWorkers=2 → EXIT=0, 10 fichiers, 91 tests (vw17, dok-pruefung, dokument-angefordert, dok-wiederhergestellt). eslint repository.js : 0.
R9 local rejoué sur le build de CETTE tête (1280 et 390, clair et sombre, lecture de state:verwaltung tombée), 4 cas chacun, 0 erreur console, 0 défilement horizontal :
 - clé absente (AUS) : « WER IST NICHT PLANBAR (0) », « Alle Mitarbeiter sind planbar » ;
 - "ein", lecture tombée : (5), « Prüfung nicht möglich » ×10 ;
 - "ein" ohne-spiegel : (5) ; "ein" mit-spiegel : (0), « Alle Mitarbeiter sind planbar ».
 16 captures : travail/M8/NUIT-1121/personal/r9-lesefehler/fusion2/.
git merge-tree --write-tree depuis la tête :
 - merge-tree 8d0067923d × 9768f54608 EXIT=0
 - merge-tree 8d0067923d × 871521c8b1 EXIT=0
 - merge-tree 8d0067923d × 853c71d0e5 EXIT=0
 - merge-tree 8d0067923d × a4b02be053 EXIT=0
 (9768f54608 = n°40 ; 871521c8b1 = n°7 ; 853c71d0e5 = unterlage-angefordert de M8.lnw ; a4b02be053 = n°49.)
Rien d'autre ne change par rapport au RENDU y3dq (défaut, règle du miroir de M6, ce que voit l'utilisateur).
