PROTOCOL=v6
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 45 — OUVERT. Les 4 natures (UP/Krank/Urlaub/Feiertag) sont JOUÉES,
  n223+n224 corrigés/déployés/re-mesurés ; il RESTE n225 avant de clore.
  L'INDEX DES VERDICTS de docs/TEST-ULTIME/SZENARIEN.md fait foi.
STATUS=TICK CLOS, 17.08.2026.
LAST_CLOSED=défauts n223 (Feiertag sans écrivain, famille iii) et n224 (le
  Nachweis payait 999,00 €, la porte Lohn/DATEV voyait 135,00 €, famille ii).
  Re-mesuré build 0Ynp7eMY : TROIS surfaces à 1143,00 € (Nachweis = module =
  legacy), DATEV 1001..1004, sol rendu (0,00 €/88,00 €, FEIERTAGE (9),
  Schulung P-TEST45 supprimée, Vertrag/Std vides, grille Vollzeit standard).
NEXT_DEFECT=n226 (n225 est déjà NOMMÉ et réservé au ledger A § TEST 45)
LAST_COMMIT=voir git log — commit de clôture du tick T45 (n223+n224)
LAST_BUILD=index-0Ynp7eMY.js (chunk lu dans le DOM en prod après deploy)
AUTH_STATE=AUTHENTIFIÉ (profil navigateur persistant), Administrator.
  Piège : « Profil wählen » = choix de profil, pas une déconnexion.
OPEN_RESERVES=TEST 11 · TEST 12 · TEST 16 (state:qualis vide) · TEST 23
  (toast 2600 ms) · TEST 24 (matériel jour NON annulé) · TEST 8 · TEST 10 ·
  TEST 15 (FG sans adresse)
REOPENED_CHAINS=aucune (phase 2 non entamée)
REOPENED_AXES=aucun (phase 3 non entamée)
OPEN_RETESTS=aucun OPEN (2 RESERVE). TEST 43/44 revalidés VALID au tick T45
  (nachweis.js/lib lohn.js touchés → re-mesures faites, PASS-REGISTRY).
STALE_PASSES=aucun.
FLAKY_BLOCKERS=aucun. (Bancs i18n sous charge : ligne EXPLIQUÉE dans FLAKY.md.)
NEXT_ACTION=corriger n225 : les surfaces VERLAUF ignorent les catégories
  payées — module maVerlauf (+csvVerlauf, écran Mitarbeiter-Verlauf) et
  legacy maWochen ne somment que les Einsätze (135,00 € vs 1143,00 € au
  Lohn-Monat). Brancher lib/lohn.js#kategorienLohn (groupage par
  periodenKey sur k.datum), banc UNIT+KETTE, deploy, re-mesure, PUIS clore
  TEST 45 (index + section). Constat à garder en tête : grille absences,
  7 contrats non-Vollzeit portent URLAUB décoché (pré-existant, pas touché).
