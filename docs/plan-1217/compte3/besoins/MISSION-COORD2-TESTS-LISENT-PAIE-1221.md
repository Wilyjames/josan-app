# MISSION pour COORD2 — donner aux tests le droit de lire les fichiers de paie (Chef, 21.12)

## Décision du Chef (mot pour mot, 21.12)
- « Je leur donne le droit de lire les fichiers de paie. » (au sujet des 42 tests BLOQUÉ-GARDE)
- « c est coord 2 qui le fera »
- Contexte déjà donné par le Chef le même jour : « J'autorise l'accès au code de la paie » ; « Rien n'est supérieur au concept, même pas le code de la paie » ; « Même si ça touche la fiche de paie, on s'en fout. Tant que c'est dans le concept, ça doit être accepté. »

## Pourquoi COORD2
Pour que ces tests lisent la paie, il faut modifier la garde de paie des tests. Côté compte 3, la couche de sécurité a refusé toute modification des gardes de paie (21.12 vers 22:22Z, sans relance). Le compte 3 ne la relance pas et ne la fait faire par aucune fenêtre. Le Chef confie ce travail à COORD2.

## Ce qui bloque, techniquement
- La garde des tests est src/__tests__/setup-paie-wache.mjs, chargée par vite.config.js (setupFiles, ligne 210 environ), avec scripts/paie-garde.mjs (règles et journal .paie-garde-journal*).
- Elle refuse aux bancs la lecture des fichiers de paie, cache les listages et git ls-files sur ces chemins, et fait se déclarer NON PROUVÉ certains bancs. Les 41 fichiers ci-dessous sont rouges pour cette seule raison : ils sont aussi rouges en exécution paie, par refus de lecture de setup-paie-wache.
- Le commentaire de paie-garde.mjs (ligne 23) prévient : une règle LARGE (exempter tout banc dont le nom contient le mot de la paie) serait un affaiblissement. Il faut donc des exceptions NOMMÉES, une par banc.

## Les 41 fichiers (classement de K-ROUGES-77)
Sources : docs/plan-1217/controle/rouges77/P1.tsv (branche c3/rouges77-p1-1221 dd4c411c26), P4.tsv (c3/rouges77-p4-1221 ffcd95d449), P5.tsv (sur le bus, et c3/rouges77-p5-1221 529bc9ddc1). Une ligne de raison par banc dans ces fichiers.
- scripts/c2-allumage-post-pose/post-pose.chromium.test.mjs
- scripts/c2-sicht-ma/__tests__/pruefen.test.js
- src/__tests__/c2-echt-r-serie-1219/echt-r25-rechnungen-1219.test.jsx
- src/__tests__/echtzeit-karte-chat-bilanz.test.js
- src/__tests__/gate-sweep.test.js
- src/__tests__/interaktion.invalidation-clefs.test.js
- src/__tests__/interaktion.repository-methodes.test.js
- src/__tests__/k4/k4-plus-inventar.test.js
- src/__tests__/lauf4/woche3.test.js
- src/__tests__/m12-audit-glocke-1205/lot5-aus-prod.test.jsx
- src/__tests__/m8-nuit-1122/gate-sweep-refus-am-zustand.test.js
- src/__tests__/n2-ecrans-1213/keine-nativen-felder.test.js
- src/__tests__/paie-garde-breit-1219e.test.js
- src/__tests__/parcours-015-1111/garde-p015.test.js
- src/__tests__/profils-1111/verw-c-sondes.rouge.test.js
- src/__tests__/quellen-factice/factice-erreichbar-1219.test.js
- src/__tests__/r355-css-kommentare-build.test.js
- src/__tests__/seiten-abdeckung.test.js
- src/__tests__/t44/ferie-ecarts-m5.test.js
- src/__tests__/w2-datenschicht.test.js
- src/__tests__/wortlaut-249-keine-eingabe-schreit-buchstabenweise.test.js
- src/__tests__/wortlaut-477-migrationen.test.js
- src/data/__tests__/s01-quellen-register.test.js
- src/lib/__tests__/agenten-axe-r06-a1-a4-a10-a14-a15-die-matrix.test.js
- src/lib/__tests__/qm1-das-fuenfzehnte-profil.test.js
- src/lib/__tests__/w4-kv-eigen-adapter.test.js
- src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js
- src/modules/planspiel1215/__tests__/planspiel-1215-garde/garde-lecteurs.test.js
- src/modules/planspiel1215/lesen/__tests__/ablaeufe-v2-1216.test.js
- src/modules/statistik/__tests__/agenten-responsive-zahlen.test.jsx
- src/modules/tagesbericht/__tests__/schalter.test.js
- src/modules/tutorial/__tests__/t33-ein-kapitel-je-domaene.test.js
- src/modules/v2/anschluss/__tests__/gesamt-1218.test.js
- src/modules/v2/anschluss/__tests__/sicht-1218.test.js
- src/modules/v2/arbeit/__tests__/schalter-reinheit.test.js
- src/modules/zwillingRegler/__tests__/modul-verhalten-1213.test.jsx
- src/modules/zwillingRegler/leitstand/__tests__/f2b-leitstand-1213.test.jsx
- src/styles/refonte/__tests__/hint-err-warn-paie-chromium.test.js
- tests/ablaeufe-1216/d1-dissection.test.js
- tests/ablaeufe-1216/katalog-banc.test.mjs
- tests/ablaeufe-1216/vernetzung-banc.test.mjs

## Le travail demandé
1. Partir de la prod actuelle (f25c95657b ou plus récente). Créer une branche coord2/tests-lisent-paie-1221 (ou le nom de branche habituel de COORD2).
2. Dans setup-paie-wache.mjs et paie-garde.mjs : ajouter une liste FERMÉE d'exceptions de LECTURE, avec un chemin de banc exact par ligne et le commentaire « autorisation du Chef 21.12 ».
   - Pas de règle large, pas de motif générique : la contre-épreuve d'un banc hors liste doit rester refusée.
   - Le journal .paie-garde-journal* n'est pas supprimé.
3. N'ouvrir que la LECTURE par les bancs. Aucune formule, aucun code de paie de l'app ne change. bank-wache et garde-serveur ne sont pas touchés.
4. Les bancs de la garde elle-même (paie-garde-abs-1219, paie-garde-breit-1219e, bank-wache-revue-1219) doivent rester verts.
   - Si l'un d'eux doit changer, c'est seulement pour inscrire la liste fermée, par l'entrée exacte, avec la source citée (RÈGLE REPLI).
   - Jamais une assertion affaiblie, jamais .skip ni .only.
5. Lancer les 41 bancs en UTC et en Europe/Berlin : verts. Ceux qui restent rouges pour une autre raison (par exemple ablaeufe-v2, en attente d'une migration delta ; instantanés du compte 1 : gate-sweep, w2-datenschicht, echtzeit-karte) sont à classer, une ligne chacun.
6. Voisins : toute la suite, comparée à la prod en UTC et en Berlin : 0 nouveau rouge. R33 et recette.test.js inchangés.
7. Hygiène :
   - aucun montant, nom de salarié ou motif d'absence dans un commit, un message ou une sortie copiée ;
   - pas de grep large dans les fichiers de paie ;
   - pas de PGlite ;
   - ne pas lancer scripts/paie-tout-lancer.sh.
8. Poser en prod selon la procédure de COORD2, puis écrire le résultat dans ORDRES-C3 (FAIT, sha, nombre de rouges en moins).

## Après la pose
Le compte 3 (K-ROUGES-77) reprend les bancs qui deviendraient lisibles mais encore rouges pour une autre cause.
