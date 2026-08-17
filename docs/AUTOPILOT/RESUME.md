PROTOCOL=v6
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 44 — non entamé.
  L'INDEX DES VERDICTS en tête de docs/TEST-ULTIME/SZENARIEN.md fait foi pour
  le curseur : curseur = premier TEST de la table qui n'est pas CLOS.
  Corrigé le 17.08 : la table disait « 43..100 non entamés » alors que le
  TEST 43 était clos depuis 3435265. Ligne 43 ajoutée → le curseur est 44.
STATUS=TICK CLOS, 17.08.2026. TEST 27 CLOS (2 clauses / 2). Clause 2 jouée en
  production, DÉFAUT n°222 trouvé, corrigé, déployé et re-mesuré, avec sa
  non-régression au même écran.
LAST_CLOSED=TEST 27 (clause 2 « les jours inconfirmables sont nommés »).
  Mesures AVANT : KW 32 (semaine passée) bouton « Wochenplan bestätigen (2) »
  → clic sans effet, sans toast, sans erreur ; KW 33 barre « Diese Woche keine
  Einsätze » alors que l'en-tête dit « 4 Einsätze ». APRÈS : KW 32 « 🚫 Vorbei
  — die Einsatzleitung bestätigt: Mittwoch · Donnerstag » ; KW 33 « 🚫 Nicht
  bestätigbar: Montag · Dienstag · Samstag · Sonntag » ; KW 34 « (1) » + « 🚫
  Nicht bestätigbar: Mittwoch », clic → Do 20.08 « ✓ bestätigt » et Verlauf
  « ✓✓ Donnerstag ». Aucune donnée de production fabriquée.
NEXT_DEFECT=n223 (n222 consommé ; max sur disque = n222)
LAST_COMMIT=voir git log — ce tick ajoute le commit de correctif/clôture n222
LAST_BUILD=index-ByWO_mDG.js (chunk réellement chargé, lu dans le DOM en prod)
AUTH_STATE=AUTHENTIFIÉ, profil Administrator. Session RESTAURÉE depuis le
  profil navigateur persistant, sans bootstrap DPAPI. PIÈGE MESURÉ CE TICK :
  après un vidage de caches + rechargement, l'app affiche « Profil wählen » —
  c'est le CHOIX DE PROFIL, PAS une déconnexion. Recliquer « Administrator ».
  Second piège : le groupe « Mitarbeiter-Ansicht » de la barre latérale est
  REPLIÉ (max-height:0) après rechargement — cliquer son en-tête AVANT de
  viser un Mitarbeiter, sinon le clic tape dans l'en-tête collant.
OPEN_RESERVES=TEST 11 (App-Cache leeren non cliqué) · TEST 12 (restauration
  non franchie) · TEST 16 (document invalide : state:qualis vide) · TEST 23
  (libellé du toast 2600 ms) · TEST 24 (matériel sur jour NON annulé) ·
  TEST 8 (délai de mise en file) · TEST 10 (deux définitives) · TEST 15
  (Fahrgemeinschaft d'un MA sans adresse : non jouée)
REOPENED_CHAINS=aucune (phase 2 non entamée)
REOPENED_AXES=aucun (phase 3 non entamée)
OPEN_RETESTS=aucun OPEN. Deux lignes RESERVE dans RETEST-QUEUE.md (TEST 16
  document invalide par semis P-* ; TEST 24 matériel jour non annulé)
STALE_PASSES=aucun. PASS-REGISTRY.md : 5 lignes (TEST 15 ×2, TEST 27 ×2,
  TEST 43 backfill). Le registre complet reste à bâtir au HANDOFF-1.
FLAKY_BLOCKERS=aucun. Une ligne EXPLIQUÉE dans FLAKY.md : sous charge, 3
  bancs i18n dépassent le budget de 5 s. ⚠ Cette passe rouge CACHAIT un vrai
  échec (i18n.coverage) — toujours relire la liste complète des FAIL.
NEXT_ACTION=Jouer le TEST 44. Lire son énoncé VERBATIM dans
  docs/TEST-ULTIME-COMPLET.md avant toute mesure.
