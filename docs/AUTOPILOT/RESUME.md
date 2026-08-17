PROTOCOL=v6
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 45 — non entamé (UP, KRANK, URLAUB, FEIERTAG : calcul individuel
  et cumul du mois). L'INDEX DES VERDICTS en tête de
  docs/TEST-ULTIME/SZENARIEN.md fait foi : curseur = premier TEST non CLOS.
STATUS=TICK CLOS, 17.08.2026. TEST 44 CLOS (4 clauses / 4, zéro défaut).
LAST_CLOSED=TEST 44 (CODES DES FONCTIONS). SOLL lu dans le PDF gabarit
  (13 codes 100 SI … 425 WS HFE) — les deux sections de Stundenlöhne les
  portent à l'identique. Différentiel sur T14-MA-B (P-TEST17-STORNO, 100 SI,
  7:30) : Zusatz seul → 0,00 + OHNE SATZ ; 18+2 → 150,00 ; indépendance des
  codes (425=5, Einsatz 100 SI → 135,00) ; Zusatz propre 4 écrase global 2
  → 165,00, identique sur les DEUX écrans Lohn-Monat (SINGLE_SOURCE).
  Somme du mois suivie à l'euro : 88→238→223→253→88. Sol rendu à l'identique
  (13 globaux vides, eigen 2×/1×/1×, Std vide). Zéro erreur console.
NEXT_DEFECT=n223 (n222 = max sur disque, inchangé — aucun défaut ce tick)
LAST_COMMIT=voir git log — ce tick ajoute le commit de clôture TEST 44
LAST_BUILD=index-ByWO_mDG.js (chunk lu dans le DOM en prod — pas de deploy
  depuis le TEST 27, aucun code produit modifié ce tick)
AUTH_STATE=AUTHENTIFIÉ, profil Administrator, session restaurée du profil
  navigateur persistant (l'onglet était about:blank : renaviguer suffit).
  Pièges connus : « Profil wählen » = choix de profil, PAS une déconnexion ;
  groupe « Mitarbeiter-Ansicht » replié après rechargement.
OPEN_RESERVES=TEST 11 (App-Cache leeren non cliqué) · TEST 12 (restauration
  non franchie) · TEST 16 (document invalide : state:qualis vide) · TEST 23
  (libellé du toast 2600 ms) · TEST 24 (matériel sur jour NON annulé) ·
  TEST 8 (délai de mise en file) · TEST 10 (deux définitives) · TEST 15
  (Fahrgemeinschaft d'un MA sans adresse : non jouée)
REOPENED_CHAINS=aucune (phase 2 non entamée)
REOPENED_AXES=aucun (phase 3 non entamée)
OPEN_RETESTS=aucun OPEN. Deux lignes RESERVE dans RETEST-QUEUE.md
STALE_PASSES=aucun. PASS-REGISTRY.md : 6 lignes (TEST 15 ×2, TEST 27 ×2,
  TEST 43, TEST 44). Registre complet à bâtir au HANDOFF-1.
FLAKY_BLOCKERS=aucun. Une ligne EXPLIQUÉE dans FLAKY.md (bancs i18n sous
  charge) — toujours relire la liste complète des FAIL.
NEXT_ACTION=Jouer le TEST 45. Lire son énoncé VERBATIM dans
  docs/TEST-ULTIME-COMPLET.md (l.763). T14-MA-B porte déjà 3 Krank + 2
  Urlaub en 2026-08 : sonde toute prête, mais SANS Grundlohn ces jours
  paient 0 — poser/rendre le réglage dans le tick qui les mesure.
