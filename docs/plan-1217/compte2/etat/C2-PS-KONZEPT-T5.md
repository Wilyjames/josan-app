# ÉTAT — C2-PS-KONZEPT-T5 · 22.12.2026 (mis à jour toutes les 10 min)

## 1. Identité
- Nom : C2-PS-KONZEPT-T5, fille de COORD2 (session_013TyqLHrk3FbtwnUwvU93ET). Ma session : session_013TyqLFqSMU5tqpZSYxjHB2.
- Mission (COORD2, texte complet résumé fidèlement) : trou T5 de compte2/PLANSPIEL-KONZEPT-ABDECKUNG-1221.md — les brouillons (versuche) du tiroir « Einstellen » ne passent jamais à « Wenn? ». Les faire passer au lecteur wasWaere et à la simulation planspiel:wenn_simulation_1221 (en prod, AN) ; résultat dans le tiroir ET sur la ville. Paquet derrière `planspiel:konzept_versuche_wenn_1222` AUS, fiche docs/schalter/planspiel-konzept-versuche-wenn-1222.md avec « Empfehlung: an ». Accesseurs non énumérables dans host/spaet.js (ligne 6, ordre existant gardé). Aucune écriture. AUS identique à l'octet. T7 (wennSimulation1221.js) = C2-KONZEPT : coordination par send_message. Pas de <select>, pas de px sauf 1px, dates TT.MM.JJJJ, « nicht gelesen ». Branche c2/planspiel-versuche-wenn-1222 ; jamais add -A/stash/--no-verify/force-push/PR ; commits -c user.name=COMPTE2 -c user.email=compte2@bus. Régénérer planspiel.gen.js, katalog1217, zwilling-fichen-index, messung-schalter-manifest (--pruefen 0). Bancs : vitest planspiel1215 vert, voisins UTC+Berlin sans rouge nouveau, app montée AN/AUS, capture Chromium de la ville AN. Livraison : lot_fini.py → CONTROLE-OK, ligne PRETS.md, message COORD2.
- Base : prod h86 a638160e5b (reprise/c2-hotfix-h86-1221).

## 2. STATUT
PRÊT — 22.12.2026 04:47Z UTC — c2/planspiel-versuche-wenn-1222 @ 8e71608d5a (CONTROLE-OK, ligne PRETS.md, COORD2 prévenu)

## 3. PASSÉ
- Lu les 4 documents ; carte du code faite : lesenWasWaere accepte déjà quellen.versuche ; appDaten.jsx:60 ne les passe jamais ; le tiroir Einstellen = composant React host/einstellen/Einstellen.jsx, Probe = probeMachen (steuerung.js).
- Coordination : message à C2-KONZEPT (je ne touche pas wennSimulation1221.js / WennSimulation1221.jsx).
- Code (commité 4167d925fd4, poussé) : host/einstellen/versuchMelden1222.js (registre, no-op sans abonné) ; steuerung.js probeMachen → `return versuchMelden(zeile, {...})` ; host/versucheWenn1222.js (clé, brouillons ≤ 8, lecteur O4 avec versuche, bloc HTML au-dessus de P1 via wennSim.montieren enveloppé, ville par PL.karte.probeZeilen, mots sans chiffre) ; spaet.js l.6 `machbarkeitAnlegen(versucheAnlegen(wennSimAnlegen(app0)))` (7 lignes gardées) ; fiche docs/schalter/planspiel-konzept-versuche-wenn-1222.md (Empfehlung: an) ; banc host/__tests__/versuche-wenn-1222.test.js 12/12 (faux DOM : pas de jsdom dans le dépôt).
- Décisions : aucune page de la ville modifiée (planspiel.gen.js régénéré = inchangé) → AUS à l'octet côté ville ; pas d'écoute sans clé ; la simulation P1 n'a pas de réglage d'entrée : les brouillons sont montrés avec elle (même onglet, même ville), dit dans la fiche (« Limite »).
- 1re suite UTC : 3 rouges, tous des bancs de source qui épinglent steuerung.js à l'octet (einstellen-lesbar-1219 ⑥, probe-fest-1219 ④, netzverlauf-ehrlich-1219 ⑤). Corrigé (5b6c88d6905) : l'écoute est désormais deux FRAGMENTS ajoutés en fin de ligne (` import { versuchMelden } …`, ` versuchMelden(zeile, r, e);` après le catch), et ces 3 bancs les retirent comme ceux des lots lesbar/ehrlich (aucun banc affaibli : mêmes comptes de lignes, même comparaison à l'octet). Einstellen + T5 : 69/69.
- Commits : 4167d925fd4 (paquet), 5b6c88d6905 (fragments).
- Scène/capture prêtes : scripts/planspiel-versuche-wenn-1222/szene/versuche.{html,jsx} (copie scène Pilot L11, monde inventé, matrix lnb→projektmanager) + versuche-cap.mjs (AUS puis AN : Einstellen › Vertretung › Probe › Wenn?, captures dans docs/plan-1217/compte2/captures-versuche-wenn-1222/). PAS ENCORE LANCÉE.
- Suite planspiel1215 (sur 5b6c88d6905) : 2276/2276 UTC ET Berlin.
- App montée (vite local, toute requête hors 127.0.0.1 coupée, adresses factices, monde inventé) : scripts/planspiel-versuche-wenn-1222/versuche-cap.mjs, UTC/Berlin × 390/1280 : VERT ×4. AUS : aucun bloc, aucune étiquette, Probe sans « Gemerkt ». AN : 1 brouillon dans « Wenn? » (Projektmanager → Qualitätsmanagement, calcul O4), étiquette ville « Probe: durchgespielt · Vertretung » sur LN-Management ; 0 erreur page, 0 défilement horizontal. Captures : docs/plan-1217/compte2/captures-versuche-wenn-1222/ (6 jpg + 4 json). Correctifs trouvés au montage : caméra approchée (PL.karte.zeigen, comme P1 — de loin la ville efface les lignes), titres sans doublon. Commit 8e71608d5a6.
- Voisins (424 fichiers, 5 989 tests) branche UTC+Berlin : 0 rouge ; h86 UTC : 1 rouge de base (diagnose/praefixliste-faellt-nicht-hinter-dem-code-zurueck), absent de la branche → 0 nouveau.
- lot_fini.py → CONTROLE-OK 8e71608d5a (3 commits). Ligne PRETS.md écrite.
- Générés : fichenIndex.json, schalterManifest.json (--pruefen 0) ; katalog1217 inchangé.

## 4. EN CE MOMENT
Rien ne tourne (hors la boucle qui pousse cet état). Worktree principal propre. Attente de COORD2 (pose / suite).

## 5. PROCHAINES ÉTAPES
Attendre COORD2 : si une nouvelle base sort avant la pose, fusionner la prod sur la branche, régénérer (app-bauen, katalog1217, fichen-index, schalter-manifest --pruefen 0), relancer planspiel1215 + voisins, relancer lot_fini avec le nouveau sha.

## 6. RESTE
Rien pour T5. Option non demandée : faire entrer un brouillon de Vertretung dans la simulation P1 (« Jemand fällt aus »), si COORD2 le veut — demanderait de toucher wennSimulation1221.js (C2-KONZEPT, T7).

## 7. COMMENT REPRENDRE
- `git fetch origin c2/planspiel-versuche-wenn-1222 && git checkout c2/planspiel-versuche-wenn-1222` (poussée, tête 8e71608d5a6).
- Pièges : steuerung.js et appDaten.jsx sont épinglés à l'octet (ne faire que des fragments ajoutés, et les ajouter aux listes des bancs) ; spaet.js = 7 lignes (flux-lesen ⑤) ; pas de jsdom dans le dépôt (banc T5 = faux DOM) ; un seul vitest lourd à la fois.
- Conception : host/einstellen/versuchMelden1222.js (registre sans import, no-op sans abonné), appelé à la fin de probeMachen (host/einstellen/steuerung.js) ; host/versucheWenn1222.js : clé, `versucheAnlegen(app)` pose `app.versucheWenn` (non énumérable), garde les brouillons (Probe réussie), relit `lesenWasWaere` avec `versuche`, enveloppe `app.wennSim.montieren` pour monter le bloc « Deine Proben aus Einstellen » au-dessus de la simulation, et marque la ville par `PL.karte.probeZeilen`. spaet.js ligne 6 : `machbarkeitAnlegen(versucheAnlegen(wennSimAnlegen(app0)))`, 7 lignes (banc flux-lesen ⑤).
- Bancs : `npx vitest run src/modules/planspiel1215` ; générés : `node scripts/planspiel-1215/app-bauen.mjs src/modules/planspiel1215/host/planspiel.gen.js`, `node scripts/planspiel-1218/katalog1217-bauen.mjs`.
- Bus : worktree scratchpad/bus ; état poussé par scratchpad/etat.sh.
