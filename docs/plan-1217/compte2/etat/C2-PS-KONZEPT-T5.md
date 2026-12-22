# ÉTAT — C2-PS-KONZEPT-T5 · 22.12.2026 (mis à jour toutes les 10 min)

## 1. Identité
- Nom : C2-PS-KONZEPT-T5, fille de COORD2 (session_013TyqLHrk3FbtwnUwvU93ET). Ma session : session_013TyqLFqSMU5tqpZSYxjHB2.
- Mission (COORD2, texte complet résumé fidèlement) : trou T5 de compte2/PLANSPIEL-KONZEPT-ABDECKUNG-1221.md — les brouillons (versuche) du tiroir « Einstellen » ne passent jamais à « Wenn? ». Les faire passer au lecteur wasWaere et à la simulation planspiel:wenn_simulation_1221 (en prod, AN) ; résultat dans le tiroir ET sur la ville. Paquet derrière `planspiel:konzept_versuche_wenn_1222` AUS, fiche docs/schalter/planspiel-konzept-versuche-wenn-1222.md avec « Empfehlung: an ». Accesseurs non énumérables dans host/spaet.js (ligne 6, ordre existant gardé). Aucune écriture. AUS identique à l'octet. T7 (wennSimulation1221.js) = C2-KONZEPT : coordination par send_message. Pas de <select>, pas de px sauf 1px, dates TT.MM.JJJJ, « nicht gelesen ». Branche c2/planspiel-versuche-wenn-1222 ; jamais add -A/stash/--no-verify/force-push/PR ; commits -c user.name=COMPTE2 -c user.email=compte2@bus. Régénérer planspiel.gen.js, katalog1217, zwilling-fichen-index, messung-schalter-manifest (--pruefen 0). Bancs : vitest planspiel1215 vert, voisins UTC+Berlin sans rouge nouveau, app montée AN/AUS, capture Chromium de la ville AN. Livraison : lot_fini.py → CONTROLE-OK, ligne PRETS.md, message COORD2.
- Base : prod h86 a638160e5b (reprise/c2-hotfix-h86-1221).

## 2. STATUT
en cours — 22.12.2026 03:44Z UTC

## 3. PASSÉ
- Lu les 4 documents ; carte du code faite (lesenWasWaere accepte déjà quellen.versuche ; appDaten.jsx:60 ne les passe jamais ; le tiroir Einstellen est le composant React host/einstellen/Einstellen.jsx, Probe = probeMachen). Message de coordination envoyé à C2-KONZEPT (je ne touche pas wennSimulation1221.js).

## 4. EN CE MOMENT
Écriture du code sur la branche c2/planspiel-versuche-wenn-1222 (worktree principal /home/user/josan-app), rien de commité.

## 5. PROCHAINES ÉTAPES
1. code + banc host/__tests__/versuche-wenn-1222.test.jsx ; 2. fiche ; 3. générés ; 4. vitest planspiel1215 ; 5. voisins UTC+Berlin ; 6. app montée AN/AUS + capture Chromium ; 7. lot_fini, PRETS, message COORD2.

## 6. RESTE
Tout le paquet (code, fiche, bancs, capture, livraison).

## 7. COMMENT REPRENDRE
- `git fetch origin c2/planspiel-versuche-wenn-1222 && git checkout c2/planspiel-versuche-wenn-1222` (si poussée ; sinon partir de a638160e5b).
- Conception : host/einstellen/versuchMelden1222.js (registre sans import, no-op sans abonné), appelé à la fin de probeMachen (host/einstellen/steuerung.js) ; host/versucheWenn1222.js : clé, `versucheAnlegen(app)` pose `app.versucheWenn` (non énumérable), garde les brouillons (Probe réussie), relit `lesenWasWaere` avec `versuche`, enveloppe `app.wennSim.montieren` pour monter le bloc « Deine Proben aus Einstellen » au-dessus de la simulation, et marque la ville par `PL.karte.probeZeilen`. spaet.js ligne 6 : `machbarkeitAnlegen(versucheAnlegen(wennSimAnlegen(app0)))`, 7 lignes (banc flux-lesen ⑤).
- Bancs : `npx vitest run src/modules/planspiel1215` ; générés : `node scripts/planspiel-1215/app-bauen.mjs src/modules/planspiel1215/host/planspiel.gen.js`, `node scripts/planspiel-1218/katalog1217-bauen.mjs`.
- Bus : worktree scratchpad/bus ; état poussé par scratchpad/etat.sh.
