# C25 — erreurs serveur (session C, 18.12.2026)

Ordre de la Chefin, relayé par la coordination : « tu dois corriger toutes les erreurs du serveur ». Source : journaux
PROD des dernières 24 h relevés par la coordination (Management API, logs). Les seules erreurs de l'app sont des refus
42501/403 : chaque fois, un appel de LECTURE part alors que le serveur le refusera. Les 4 erreurs SQL (42883, 42702,
P0001) venaient de requêtes d'administration de la coordination : hors champ.
Branche `reprise/c25-serveur-1218`, depuis `origin/reprise/pose-1217-k` (104d32ce51).

Principe, le même partout : la règle DU SERVEUR, lue dans le SQL, rejouée sur ce que le client sait déjà (aucune
lecture de plus). « Non » seulement quand on le sait ; sinon l'appel part et le serveur juge. Filet : un refus 42501 de
ces lectures est retenu pour la session. À la place de l'appel, le même refus que le serveur : l'écran ne change pas.
Aucune règle SQL fausse → aucune migration.

## 1. zwilling_schutz_regler_lesen et zwilling_ablauf_stufen_lesen (62 + 62, « Nur für das Büro »)
- Cause : `src/lib/vernetzung/leser.js:113` `vernetzungKarteGekommen` (appelé à chaque carte des clés par
  `src/data/backendFlag.js` konfigSetzen) → `schutzReglerLaden` l.59 et, par `ketteKarteGekommen` l.95,
  `ablaufStufenLaden` l.85. Ces lectures partent pour TOUT compte, MA compris.
- Garde serveur : `20261217120200_vernetzung_schutz_regler.sql` l.456 et `20261217120300_vernetzung_kette.sql` l.753 →
  `zwilling_regler_garde()` (`20261213090000_zwilling_regler.sql` l.116) : `zwilling_konto_profile(auth.uid())` non vide,
  c'est-à-dire role disposition ET un profil de `zwilling_buero_profile()`.
- Correctif : `src/lib/vernetzung/leserRpc.js` (couche d'I/O, `leser.js` reste pur et n'est pas touché ; zone B
  prévenue). Sous la clé existante `zwilling:freigabe_vorab_1216` (AN en prod), si `bueroKonto(acteur)` === false,
  il n'y a aucun appel : erreur « FREIGABE », lue par leser.js comme un échec de lecture → null, donc les constantes
  d'aujourd'hui. Filet 42501. bueroKonto est la règle de `zwillingRegler/freigabe1216.js#zwillingBuero` ; BUERO_LISTE
  = zwilling_buero_profile = BUERO_PROFILE (le banc le prouve). Elle est rejouée sur des modules purs lus de façon
  synchrone (`schalterKarte.js`, `akteurKarte.js`) : pas d'import de freigabe1216 (cycle avec backendFlag) et pas
  d'import dynamique (les assemblages iife des bancs navigateur n'admettent pas de morceau séparé).
  Effet de bord voulu : 2 appels réseau de moins au démarrage pour tout compte hors bureau.
- Banc : `src/lib/vernetzung/__tests__/c25-leser-nur-buero.test.js` :
  - BUERO_PROFILE = BUERO_LISTE = liste SQL ; mêmes verdicts que zwillingBuero ;
  - garde relue dans le SQL ;
  - MA et compte sans profil : 0 appel ;
  - bureau : l'appel part ;
  - acteur inconnu : 1 appel puis plus rien ;
  - clé AUS : comme hier ;
  - vrai chemin : vraie clé, vrai freigabe1216.

## 2. bautagebuch_liste (15×, « … das Bautagebuch schreibt der Sakra … »)
- Le message : la liste appelle `bautagebuch_wer(null, null, null)` (`20261113432760` l.398). Sans `baustellen.write`,
  elle tombe sur le dernier raise (l.164), dont le texte parle d'écriture. La RÈGLE est juste : la liste est la porte
  du bureau (Bautagebuch allumé et `baustellen.write`). Seul le texte est générique ; il n'est pas changé, aucune
  migration.
- Appelants (`src/modules/bautagebuch/repository.js:110` liste) :
  - `eintraegeFuerDoku` (l.134 : Dokumentation › Einsatzleitung, `ProjektDokumentation.jsx:89`). Pour Lohn et tout
    profil sans le droit, l'appel partait puis le 42501 était converti en [] ;
  - `projekte/behinderungKandidaten.js` (déjà gardé par `bautagebuchDarf`, null → appel) ;
  - `assistent/wissen/quellen-betrieb.js:54` (aucune garde).
- Correctif : la garde est dans `liste` même, ce qui couvre les trois appelants. Règle = celle de
  `bautagebuchDarf()` (N2 13.12, la même que le serveur), rejouée sur les mêmes sources (carte des clés, table des
  droits, acteur ; le banc compare les verdicts). Clé NEUVE `fix:refus_vorab_1218` (fiche
  `docs/schalter/fix-refus-vorab-1218.md`). Clé AUS : la promesse d'hier, au même tour (aucune attente ajoutée).

## 3. ma_chat_status_lesen, ma_chat_umfragen_lesen, ma_chat_termine_lesen (2× chacun)
- Garde serveur : `team_ma_konto(ich)` (role mitarbeiter, `20261108203000`), dans `20261108220000` l.132,
  `20261108220100` l.242 et `20261108220300` l.210.
- Cause : le fil du chat MA (`chat/components/MaChatSchichten.jsx:387` useFadenStatus, l.390 useUmfragen, l.399
  useTermine) lit ces trois tables à l'ouverture d'un fil et chaque minute. Dans la vue empruntée du bureau
  (`nurLesen`, App.jsx), le compte n'est pas un compte MA et les lectures sont refusées.
- Correctif : `chat/status.js:79`, `umfragen.js:89`, `termine.js:100` (mêmes lignes) → règle MA_KONTO (session
  Mitarbeiter, même lecture que `freigabe1216.js#maSitzung`). Même clé `fix:refus_vorab_1218`. Résultat identique :
  pas de puce ; Umfragen/Termine disent « Dafür fehlt die Berechtigung. » comme au refus du serveur.

## 4. netz_eskalation_lesen, netz_zwilling_verlauf, netz_profil_verteilung_lesen (1× chacun)
- Garde serveur : `tagesbericht_ablauf_konto()` = 'leitung' (`netz_eskalation_leitung`, `netz_motor_leitung`,
  `netz_profil_verteilung_leitung`), c'est-à-dire `hat_recht_fuer(ich, 'sonder.vollzugriff')`
  (`20261124210000_tagesbericht_basis.sql`).
- Appelants : `tagesbericht/zwillingEskalation.js:48` (ketteRepository.lesen), `netzVorschlaege.js:438`
  (steuerungRepository.verlauf), `profilVerteilung.js:113` (profilVerteilungRepository.lesen), lus par des écrans du
  Netz qu'un profil hors Leitung peut ouvrir.
- Correctif : règle LEITUNG (un profil du compte, drole ou droles, porte `sonder.vollzugriff` dans la table vivante
  des droits, comme `bautagebuchDarf`). Même clé. Le texte `s.rpc("…")` reste dans l'appel (enveloppé) : la
  dissection et `rassembler.mjs --check` sont inchangés, aucune ligne n'est ajoutée dans les fichiers tagesbericht.
- Banc (points 2 à 4) : `src/lib/__tests__/c25-refus-vorab-1218.test.js` :
  - règles relues dans le SQL ;
  - AN et règle « non » : 0 appel pour les 7 lectures, et l'appelant reçoit la même forme que le refus du serveur ;
    Dokumentation [] ;
  - inconnu : 1 appel puis plus rien ;
  - AUS : comme hier ;
  - AN et règle « oui » : l'appel passe ;
  - les règles une à une.

## 5. Edge Function 401 (chemin vide, 2×) et /auth/v1/token 400 (2×) — BRUIT NORMAL, non touché
- `/auth/v1/token` 400 :
  - soit `signInWithPassword` avec un mauvais mot de passe (grant_type=password) ;
  - soit un refresh token déjà tourné ou expiré (grant_type=refresh_token ; deux onglets ou un appareil revenu
    après longtemps).
  Les deux sont des réponses normales de GoTrue. L'app les traite : écran de connexion (`lib/anmelde-stille.js`),
  sortie de session (onAuthStateChange dans `src/supabase.js` et `data/sitzungsPoll.js`).
- Edge Function 401 à chemin vide : la passerelle refuse avant d'atteindre une fonction (jeton absent ou expiré), d'où
  l'absence de chemin. Chaque appel de l'app nomme sa fonction (`functions.invoke("<nom>")` ; seul `assistent/ki.js:34`
  passe une constante, KI_FUNKTION, jamais vide). Les 401 de `admin-accounts` sont déjà lus par `lib/kontenFehler.js`
  (S32). 2 en 24 h : un jeton expiré au moment d'un appel.
- Rien à corriger. Si la coordination voit plus de quelques cas par jour, relever function_id et user agent de la
  ligne de journal.

## Clés
- `zwilling:freigabe_vorab_1216` : existante, AN en prod. Le point 1 est actif dès la pose.
- `fix:refus_vorab_1218` : NEUVE, AUS. À allumer (staging puis prod) pour les points 2 à 4. Retour : clé AUS.

## Fichiers touchés
- Lignes ajoutées seulement dans des fichiers neufs ou non épinglés : `leserRpc.js`, `refusVorab1218.js`, la fiche,
  les deux bancs.
- Sur la même ligne : `bautagebuch/repository.js`, `chat/status.js`, `chat/umfragen.js`, `chat/termine.js`,
  `tagesbericht/zwillingEskalation.js`, `tagesbericht/profilVerteilung.js`, `tagesbericht/netzVorschlaege.js`.
- Générés par script : `schalterManifest.json`, `fichenIndex.json`.
- App.jsx, AssistentFrage.jsx et les fichiers épinglés ne sont pas touchés. Paie ni lue ni touchée.

## Résultats (18.12, tête 06c43d6381)
- Les 152 bancs qui importent un fichier touché ont tourné un à la fois, --maxWorkers=1, en UTC puis en Berlin :
  - UTC : 1 518 passed, 1 failed, 16 skipped ;
  - Berlin : 1 519 passed, 0 failed, 16 skipped.
- Le failed d'UTC est hotfix-profil-1213-transversal-pglite : l'instantané CLIENT_DROLES (revue avant d'y entrer).
  Les deux fichiers y sont entrés comme exceptions étroites (06c43d6381) ; le banc est vert à 21/21 en UTC et en
  Berlin.
- Les 16 skipped sont tous dans audit-fix-modA-1208/css-browser : son assemblage rolldown (iife) échoue dans mes
  arbres de travail, dont node_modules est un lien symbolique vers le dépôt principal. Il échoue de même sur la base
  pose-1217-k (92e21a201f, sans C25) et il est vert à 16/16 dans le dépôt principal. C'est un artefact de
  l'environnement, sans rapport avec C25.
- Bancs neufs : c25-refus-vorab-1218 19/19 et c25-leser-nur-buero 10/10, en UTC et en Berlin.
- Build factice : rc 0, 142 assets (≤ 400), 0 hôte prod ou staging dans dist.
- rassembler --check est à jour. Générés par script : schalterManifest.json, fichenIndex.json.
