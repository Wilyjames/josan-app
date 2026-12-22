# ÉTAT — C2-PS-KONZEPT-T5 · 22.12.2026 (mis à jour toutes les 10 min)

## 1. Identité
- Nom : C2-PS-KONZEPT-T5, fille de COORD2 (session_013TyqLHrk3FbtwnUwvU93ET). Ma session : session_013TyqLFqSMU5tqpZSYxjHB2.
- Mission (COORD2, texte complet résumé fidèlement) : trou T5 de compte2/PLANSPIEL-KONZEPT-ABDECKUNG-1221.md — les brouillons (versuche) du tiroir « Einstellen » ne passent jamais à « Wenn? ». Les faire passer au lecteur wasWaere et à la simulation planspiel:wenn_simulation_1221 (en prod, AN) ; résultat dans le tiroir ET sur la ville. Paquet derrière `planspiel:konzept_versuche_wenn_1222` AUS, fiche docs/schalter/planspiel-konzept-versuche-wenn-1222.md avec « Empfehlung: an ». Accesseurs non énumérables dans host/spaet.js (ligne 6, ordre existant gardé). Aucune écriture. AUS identique à l'octet. T7 (wennSimulation1221.js) = C2-KONZEPT : coordination par send_message. Pas de <select>, pas de px sauf 1px, dates TT.MM.JJJJ, « nicht gelesen ». Branche c2/planspiel-versuche-wenn-1222 ; jamais add -A/stash/--no-verify/force-push/PR ; commits -c user.name=COMPTE2 -c user.email=compte2@bus. Régénérer planspiel.gen.js, katalog1217, zwilling-fichen-index, messung-schalter-manifest (--pruefen 0). Bancs : vitest planspiel1215 vert, voisins UTC+Berlin sans rouge nouveau, app montée AN/AUS, capture Chromium de la ville AN. Livraison : lot_fini.py → CONTROLE-OK, ligne PRETS.md, message COORD2.
- Base : prod h86 a638160e5b (reprise/c2-hotfix-h86-1221).

## 2. STATUT
en cours — 22.12.2026 03:52Z UTC (commit 4167d925fd4 poussé sur c2/planspiel-versuche-wenn-1222 ; suite planspiel1215 UTC en cours)

## 3. PASSÉ
- Lu les 4 documents ; carte du code faite : lesenWasWaere accepte déjà quellen.versuche ; appDaten.jsx:60 ne les passe jamais ; le tiroir Einstellen = composant React host/einstellen/Einstellen.jsx, Probe = probeMachen (steuerung.js).
- Coordination : message à C2-KONZEPT (je ne touche pas wennSimulation1221.js / WennSimulation1221.jsx).
- Code (commité 4167d925fd4, poussé) : host/einstellen/versuchMelden1222.js (registre, no-op sans abonné) ; steuerung.js probeMachen → `return versuchMelden(zeile, {...})` ; host/versucheWenn1222.js (clé, brouillons ≤ 8, lecteur O4 avec versuche, bloc HTML au-dessus de P1 via wennSim.montieren enveloppé, ville par PL.karte.probeZeilen, mots sans chiffre) ; spaet.js l.6 `machbarkeitAnlegen(versucheAnlegen(wennSimAnlegen(app0)))` (7 lignes gardées) ; fiche docs/schalter/planspiel-konzept-versuche-wenn-1222.md (Empfehlung: an) ; banc host/__tests__/versuche-wenn-1222.test.js 12/12 (faux DOM : pas de jsdom dans le dépôt).
- Décisions : aucune page de la ville modifiée (planspiel.gen.js régénéré = inchangé) → AUS à l'octet côté ville ; pas d'écoute sans clé ; la simulation P1 n'a pas de réglage d'entrée : les brouillons sont montrés avec elle (même onglet, même ville), dit dans la fiche (« Limite »).
- Générés : fichenIndex.json, schalterManifest.json (--pruefen 0) ; katalog1217 inchangé.

## 4. EN CE MOMENT
`TZ=UTC npx vitest run src/modules/planspiel1215` → scratchpad/ps-utc.log (worktree /home/user/josan-app, branche c2/planspiel-versuche-wenn-1222, fichiers non commités : les 4 nouveaux + steuerung.js, spaet.js, fichenIndex.json, schalterManifest.json).

## 5. PROCHAINES ÉTAPES
1. suite planspiel1215 UTC puis Berlin ; 2. commit + push branche ; 3. voisins (einstellen, gesten, zwillingRegler, flux) UTC+Berlin, comparés à h86 ; 4. app montée AN/AUS + capture Chromium ; 5. lot_fini, PRETS, message COORD2.

## 6. RESTE
Bancs complets, voisins, app montée, capture, livraison.

## 7. COMMENT REPRENDRE
- `git fetch origin c2/planspiel-versuche-wenn-1222 && git checkout c2/planspiel-versuche-wenn-1222` (si poussée ; sinon partir de a638160e5b).
- Conception : host/einstellen/versuchMelden1222.js (registre sans import, no-op sans abonné), appelé à la fin de probeMachen (host/einstellen/steuerung.js) ; host/versucheWenn1222.js : clé, `versucheAnlegen(app)` pose `app.versucheWenn` (non énumérable), garde les brouillons (Probe réussie), relit `lesenWasWaere` avec `versuche`, enveloppe `app.wennSim.montieren` pour monter le bloc « Deine Proben aus Einstellen » au-dessus de la simulation, et marque la ville par `PL.karte.probeZeilen`. spaet.js ligne 6 : `machbarkeitAnlegen(versucheAnlegen(wennSimAnlegen(app0)))`, 7 lignes (banc flux-lesen ⑤).
- Bancs : `npx vitest run src/modules/planspiel1215` ; générés : `node scripts/planspiel-1215/app-bauen.mjs src/modules/planspiel1215/host/planspiel.gen.js`, `node scripts/planspiel-1218/katalog1217-bauen.mjs`.
- Bus : worktree scratchpad/bus ; état poussé par scratchpad/etat.sh.
