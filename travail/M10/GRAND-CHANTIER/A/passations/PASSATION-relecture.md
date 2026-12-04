PASSATION M10-A15 (relecteur, premier agent) — donnée par l'ancien agent Fable 5.2 à 13:2x UTC, recopiée telle quelle par M10.

Rien écrit sur le disque depuis la consigne ; aucun fichier RELAIS écrit (demande annulée). Seul geste : j'ai ARRÊTÉ ma propre file de bancs (tâche b9ek3r456, `scratchpad/file-bancs.sh`) à 13:27Z, alors qu'elle attendait le verrou pour T2 (aucun banc en vol, rien d'interrompu).

1. FICHIERS
- Fini par moi : `/home/user/rapports/A/relecture.md` §0 (méthode, sources, limites) et §2 à §8 (G2, T0, T2, T4+T5, T9, T10, T13, avec fichier:ligne et scénario). Tableau §1, §9, §10, §11 : écrits par le repreneur d'après mes sections ; relus, ils ne contredisent aucun de mes constats et ne changent aucun verdict.
- Verdicts écrits : G2 GO avec remarques · T0 GO avec remarques · T2 GO avec remarques (lecture du magasin des demandes à trancher avant allumage) · T4+T5 GO avec remarques, 2 corrections AVANT pose · T9 GO · T10 NON en l'état (1 ligne) · T13 GO avec remarques.
- Inachevé dans ce rapport (à ajouter par le successeur) :
  · §9 dit G2 Berlin « non terminé » : il est fini, 24/24 vert.
  · §9 n'a pas T0 : 17/17 UTC et 17/17 Berlin.
  · §11 dit « aucune branche a-* » : périmé (voir point 4).
- Sources lues par moi : BRIEF, PROMPT (dont §1), ETAT.md 1–727, CONCEPT-JUMEAU-INTEGRAL.md lignes 1–2235. NON lu : concept lignes 2235–5017 (26 fiches déjà en prod), ANFORDERUNGEN-WORTLAUT.md.

2. BANCS LANCÉS (extraits `git archive` dans /dev/shm/a15/<lot>, `npx vitest run … --maxWorkers=1`)
- G2 `zwilling-eskalation-1204-aus.test.jsx` + `-karte.test.jsx` : UTC 11/11, Berlin 11/11.
- G2 `netz-eskalation-1204-pglite.test.js` + `zwilling-eskalation-1204-gleich-pglite.test.js` (sous flock) : UTC 24/24 (648 s), Berlin 24/24 (613 s). Journal : /dev/shm/a15/g2-pglite.log.
- T0 `netz-geld-stufe1-1204-pglite.test.js` (sous flock) : UTC 17/17, Berlin 17/17. Journal : /dev/shm/a15/bancs.log.
- T9 `…was-waere-komplett-1204-aus` + `-aus-klick` + `-1204.test.jsx` : UTC 36/36, Berlin 36/36.
- T10 `…lernen-komplett-1204-aus` + `-1204.test.jsx` : UTC 46/46, Berlin 46/46.
- T13 `zwilling-katalog-1204-aus` + `-an` : UTC 32/32, Berlin 32/32.
- Paires indépendantes (banc AUS du lot rejoué sur la base NUE, UTC) : G2 sur train13 et sur prod, T9, T10, T13 sur train13 → cas « AUS = base » verts, seules les contre-épreuves AN rouges (attendu).
- Garde prod `src/__tests__/hf-ios/garde-statique.test.js` (UTC) : G2 3/3, T13 3/3, T10 2/3 ROUGE (cause connue : commentaire `zwillingLernenKomplett.js:84`).
- Différentiel maison `simuliereSignal` base contre T9 : 5 400 appels, 0 écart, UTC et Berlin.
- JAMAIS lancés (file arrêtée) : PGlite de T2 (`netz-t2-starter-1204-pglite` + `netz-t2-starter-1204`), T4+T5 (`src/__tests__/m10-t45/`, 7 fichiers), T10 (`…lernen-komplett-1204-pglite`), T13 (`zwilling-katalog-1204-pglite`). Aucun banc Chromium, aucun `vite build` (140 assets) rejoué par moi.

3. RESTE À FAIRE, DANS L'ORDRE
a. Corriger §9 et §11 du rapport (résultats ci-dessus).
b. Rejouer sous verrou, UTC puis Berlin, les 4 PGlite jamais lancés (T2, T4+T5, T10, T13).
c. Relire chaque `m10/a-*` (aucune relue par moi) : balayage, corps à l'octet, paire AUS, garde hf-ios, puis verdict.
d. Sur l'intégration 4, vérifier d'abord : 20261204200010 présente (verlauf = corps G2 + ligne T0) ; ancien G1 retiré ; `drahtKatalog` avec les DEUX cartes (t2 et t45) et `netz-vorschlaege/index.ts` fusionné ; ligne 84 de T10 corrigée ; inverses T4+T5 avec garde 55000 ; cron minute 29 déplacée ; G2 pire cas ≤ 700 ms sans borne touchée ; build 140.
e. Corps de départ à contrôler par lot : A5 (ticken = corps G2), A3 (netz_motor_stufe = corps T0, netz_motor_schutz = prod 000520), A14 (netz_motor_ausfuehren = prod 000400).

4. FAITS INVISIBLES SUR LE DISQUE
- Branches a-* vues à 13:09–13:20Z : a-integration-4 @77efddccac, a-t12 @4485e93c4c (elle a bougé : @e004c46284 quelques minutes avant), a-t14 @08c33c7417, a-t17-eskalation @a54a9d8f62, a-t7 @d2a05e18c1, a-t6a @7bbf6fb1fa.
- /dev/shm/a15/t13 et /dev/shm/a15/prod ne sont PLUS des bases nues : j'y ai copié des fichiers de bancs des lots (G2, T9, T10, T13, fixtures, `katalogModelle-1204.gen.json`) et `t13/src/__a15__/t9diff.test.js`. À ré-extraire pour toute autre comparaison.
- À supprimer à la fin (≈ 1,7 Go de mémoire vive) : /dev/shm/a15/ (g2, prod, t13, t10, t13q, t2, drv, journaux). Scratchpad : scan.sh, corps.py, ex.sh, file-bancs.sh, G2.sql, NOTES-A15.md.
- Outils réutilisables : `scan.sh <base> <branche>`, `corps.py <ref:fichier A> <ref:fichier B> <fonction> "<marque>" [show]`, `ex.sh <nom> <ref>`.
- Limite de mon différentiel T9 : les noms de signaux ont été ramassés largement ; je n'ai pas vérifié que chaque appel déroule une vraie cascade. La preuve forte reste l'empreinte « rein » du lot rejouée sur base nue.
- Non vérifié par moi : la garde 55000 des 4 inverses de T2 (lue dans l'en-tête seulement, corps restaurés vérifiés) ; noms de personnes cherchés par motif de clés JSON seulement.
- Dépendances entre lots : T0 et G2 jamais posés séparément ; T13 `katalog.js` = exclusivité A11 ; T9 et T2 touchent `wasWaere.js` (exclusivité A8) ; l'edge netz-vorschlaege à redéployer avant toute clé T2.
- Disque `/` à 99 % (1,2 Go libres à 13:09Z) : c'est pourquoi aucun worktree n'a été créé.

5. QUESTIONS OUVERTES
- Propriétaire : `kunde` plafonné à 1 (T0, et concept §7 « ce qui part chez le client ») ou libéré (décision M10 n° 5, T0-bis dans T14) ? À trancher avant d'allumer T0 ou T14.
- M3 / propriétaire : T2 lit `state:antraege` et `state:sonstige_antraege` en entier pour n'en rendre que la sorte (200200:68,73 ; 200220:55) — accepter, ou exiger le miroir `antraege_kv_eintraege` ?
- M3 : 3 assertions réécrites dans `netz-draht-qe-1202.test.js:187,191,192` (hors « ajout aux listes ») ; crochet `vorMigration` ajouté à `src/__tests__/m2-s-droits/_welt.js` par T13.
- M3 : Mindestbestand sous AN, destinataire changé (dispo:material → porteur du jour de material_logistik) : voulu ?
- M3 : la saisie Q-E a-t-elle été exécutée en prod ? Sinon `zwilling:katalog_1204` AN montre 5 Abläufe fantômes.
- M10 : `stufe_setzen` accepte encore > 1 pour l'argent (plafonné à l'exécution) — refuser à la saisie ?
