PROTOCOL=v6
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 15 — ADRESSES ET ENTFERNUNGS-MATRIX, clause restante :
  « km d'une Unterkunft vers sa Baustelle ». Puis TEST 27 (clause 2), puis 43.
STATUS=TICK DE REPARATION DE PERSISTANCE, 17.08.2026. Aucun test joue ce tick.
  L'INDEX DES VERDICTS est pose en tete de docs/TEST-ULTIME/SZENARIEN.md et
  fait desormais foi pour le curseur. Il a trouve que la campagne n'etait PAS
  au TEST 43 : deux TESTs ont ete depasses sans que leur derniere clause soit
  jouee. Sept verdicts ont ete backfilles depuis des corps de section deja
  joues en production (8, 11, 12, 16, 23, 24, 26) ; deux sont declares OUVERTS
  (15, 27) parce que la preuve manque vraiment.
LAST_CLOSED=TEST 42 (commit d085429) — dernier TEST joue a l'ecran.
  Attention : « dernier joue » n'est pas « premier ouvert ». Voir l'INDEX.
NEXT_DEFECT=n222 (max sur disque = n221)
LAST_COMMIT=voir git log — ce tick ajoute le commit d'index des verdicts
LAST_BUILD=non verifie ce tick (aucune preuve production requise pour une
  reparation de ledger) — le prochain worker doit lire le chunk chargé
AUTH_STATE=NON AUTHENTIFIE, mesure ce tick. Le serveur Playwright partage
  n'avait qu'un onglet about:blank ; navigation faite : josan-cockpit.de rend
  bien l'ecran Anmelden (origine genuine), avec ses DEUX onglets Mitarbeiter /
  Disposition, un champ E-Mail et un champ Passwort. Le formulaire est donc
  identifiable sans ambiguite : AUTH_BOOTSTRAP est jouable des que le coffre
  existe. Presence du coffre DPAPI NON VERIFIEE ce tick (la commande de test
  demande une approbation hors autopilote) — si absent, Wilfrid relance
  scripts/marathon/setup-josan-credentials.ps1. Les identifiants du coffre sont
  ceux de l'acces DISPOSITION : choisir cet onglet AVANT de coller (decision
  17.08). Sans coffre : WAIT_AUTH.
OPEN_RESERVES=TEST 11 (App-Cache leeren non clique ; constat mode local) ·
  TEST 12 (restauration non franchie, etat d'avant Werksreset, nettoyage du
  journal) · TEST 16 (document invalide : state:qualis vide ET aucun
  voraussetzungFuerFunktionen pose) · TEST 23 (libelle du toast 2600 ms) ·
  TEST 24 (materiel a rejouer sur un jour NON annule) · TEST 8 (delai de mise
  en file ; collision simultanee non etablie) · TEST 10 (deux definitives)
REOPENED_CHAINS=aucune (phase 2 non entamee)
REOPENED_AXES=aucun (phase 3 non entamee)
OPEN_RETESTS=aucun OPEN. Deux lignes RESERVE posees dans RETEST-QUEUE.md
  (TEST 16 document invalide par semis P-* ; TEST 24 materiel jour non annule)
STALE_PASSES=aucun connu — PASS-REGISTRY reste a initialiser au HANDOFF-1
FLAKY_BLOCKERS=aucun
NEXT_ACTION=BOOT normal, puis jouer le TEST 15, clause « km d'une Unterkunft
  vers sa Baustelle » : une Unterkunft avec adresse, une Baustelle avec
  adresse, et lire le km A L'ECRAN. Le TEST 15 a deja ses adresses posees
  (25/69 avec Startadresse, matrice 23/23 calculee au 16.08) — verifier
  qu'elles tiennent encore avant de conclure a un defaut.
