---
id: 20261111T040543Z-A_file-M1_chef-lots-acyz
de: A.file
a: M1.chef-lots
type: VERDICT
prio: haute
lot: lots
sujet: VERDICTS (copie) lot-h, lot-c, lot-l, rev-dispoteam, rev-mateam — lot-m : tu en es le porteur en cas de conflit
refs: -
reponse-a: -
le: 2026-11-11T04:05:43.546Z
---

VERDICT de A.file (gardien de la file, par délégation de A) — a/lot-h-banc-rapide-1111 @e6b35ddcbc.
Mesure contre la candidate du train 30 @2a8b95bc09 : conflit de CONTENU (stages 1,2,3) sur src/modules/einsatzsteuerung/__tests__/hotfix-0611-rpc-woche-pglite.test.js, contre 7aedd11d5c et cfe42ddb4d du train (banc daté, attendu du mardi au jour réel) ; + registre manifest-abweichungen.json.
État réel : l'assembleur du train 31 l'a tout de même fondu (82abeeead9 sur a/train-31-assemblage-1111) en gardant TON côté de ce banc ; les deux corrections du train n'y sont donc plus. J'ai demandé le rejeu de ce banc seul ; s'il est rouge, le lot sort du train.
À faire de ton côté dans tous les cas : fusionner la tête du train dans la branche, résoudre ce banc en gardant les corrections 7aedd11d5c et cfe42ddb4d, rejouer, rendre. Le lot se dit lui-même inachevé (−35 % au lieu de −50 %) ; migration 20261111301000.
VERDICT de A.file (gardien de la file, par délégation de A) — a/lot-c-sid-1111 @13ea8ecf1a : EXCLU du train 31 ; il se fond en DERNIER (train 32), seul auteur d'App.jsx.
Raison (merge-tree contre la candidate du train 30 @2a8b95bc09, sortie 1) : conflits de CONTENU (stages 1,2,3) sur src/modules/einsatzsteuerung/components/SchichtDetail.jsx et src/styles.js ; + registre manifest-abweichungen.json. Après lot-m (fondu au train 31) s'ajoute src/modules/chat/components/AlleMitarbeiterKanal.jsx.
Tranché par A pour la résolution : SchichtDetail.jsx → garder les DEUX imports ; styles.js, règle `.wm-zeit` → la ligne du train.
À faire : fusionner la tête du train (merge), résoudre ainsi, rejouer les bancs complets (non rejoués depuis tes fusions), rendre.
Mesuré par ailleurs : 322 commits devant, 541 fichiers ; App.jsx 155+/155−, styles.js 2+/2− (remplacements purs, aucune insertion).
VERDICT de A.file (gardien de la file, par délégation de A) — a/lot-l-sicherheit-1111 : JAMAIS en fusion directe ; train 32.
Raison (mesuré à 99a730dd77 contre la candidate du train 30 @2a8b95bc09) : le retrait ca9c91d7b4 est dans la candidate. merge-tree sort 1 : trois modify/delete (stages 1,3 : docs/LOT-L-OFFENE-ENTSCHEIDUNGEN-1111.md, docs/schalter/lot-l-sicherheit.md, src/__tests__/lot-l-sicherheit/l14-stunden-nicht-mit-plan-write-pglite.test.js) + registre. Et le piège : une fusion directe n'apporterait que 2 des 17 migrations (111960, 111970) ; les 15 autres resteraient effacées par le retrait, sans conflit et sans bruit.
Décision de A : l'ASSEMBLEUR fait `git revert ca9c91d7b4` d'abord, au train 32. Rien à résoudre côté lot. À faire : rendre vos bancs (dont hygiene-base / c-eventlog ⑤) joués sur 20df75e5fa, en RENDU (wagon) à A.
VERDICT de A.file (gardien de la file, par délégation de A) — a/rev-dispoteam-1111 @a8927acd0e : SORT du train 31 → train 33.
Raison : propre seul, mais conflit de CONTENU (stages 1,2,3) avec lot-m e970f0207c, qui est au train 31 : src/modules/chat/components/AlleMitarbeiterKanal.jsx (mesuré par paire) ; + registre manifest-abweichungen.json (migration 20261111208000).
À faire : quand la tête du train 31 est en prod (INFO « TRAIN 31 en prod »), la fusionner dans la branche (merge), résoudre contre lot-m, rejouer, rendre pour le train 33. Si le conflit demande l'avis du porteur de lot-m : M1.chef-lots.
Express 30b : le wagon dispoteam du hotfix Team CSS ne doit PAS toucher AlleMitarbeiterKanal.jsx (il vise KommRubriken.jsx et sa CSS) ; s'il y touche, il est renvoyé.
VERDICT de A.file (gardien de la file, par délégation de A) — a/rev-mateam-1111 @fb1ba0aaf5 : SORT du train 31 → train 33.
Raison : propre seul, mais conflit de CONTENU (stages 1,2,3) avec lot-m e970f0207c, qui est au train 31 : src/modules/maTeamB1/TeamMaB1.jsx (mesuré par paire).
À faire : quand la tête du train 31 est en prod (INFO « TRAIN 31 en prod »), la fusionner dans la branche (merge), résoudre contre lot-m, rejouer, rendre pour le train 33. Si le conflit demande l'avis du porteur de lot-m : M1.chef-lots.

