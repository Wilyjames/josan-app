PROTOCOL=v6
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=RECALC — dériver du ledger A au prochain BOOT : premier TEST sans
  verdict CLOS dans docs/TEST-ULTIME/SZENARIEN.md. Le ledger fait foi, pas
  cette capsule.
STATUS=PRET 17.08.2026 — MARATHON v6 posé ; la campagne a continué en session
  interactive jusqu'au TEST 41 CLOS inclus (commit 1375ba0, série n221).
  Aucun verdict perdu ni réécrit. Au premier BOOT le curseur recalculé
  tombera sur le premier TEST encore ouvert du ledger (42 au moment d'écrire).
  ⚠ Si une session interactive pilote encore : NE PAS démarrer le marathon
  en parallèle — un seul pilote à la fois.
LAST_CLOSED=voir ledger A (SZENARIEN.md, dernier TEST avec verdict CLOS)
NEXT_DEFECT=RECALC — 1 + max(src/**/n<NNN>-*.test.js)
LAST_COMMIT=voir git log
LAST_BUILD=inconnu — vérifier le chunk chargé en production au premier tick
AUTH_STATE=coffre à re-seeder — l'ancien coffre DPAPI est parti avec la
  désinstallation ; Wilfrid doit relancer scripts/marathon/setup-josan-credentials.ps1
  avant le premier AUTH_BOOTSTRAP. Sans coffre : WAIT_AUTH + drapeau Bureau.
  Les identifiants du coffre sont ceux de l'accès DISPOSITION — au login,
  choisir l'onglet Disposition avant de coller (décision Wilfrid 17.08).
OPEN_RESERVES=voir ledger A
REOPENED_CHAINS=aucune connue
REOPENED_AXES=aucun connu
OPEN_RETESTS=voir docs/TEST-ULTIME/RETEST-QUEUE.md
STALE_PASSES=voir docs/TEST-ULTIME/PASS-REGISTRY.md
FLAKY_BLOCKERS=voir docs/TEST-ULTIME/FLAKY.md
NEXT_ACTION=BOOT complet : vérifier la branche v2-socle, adopter l'arbre si
  campagne-attribuable, recalculer cursor et nextN depuis les ledgers, valider
  les PASS existants (fraîcheur), puis exécuter UN tick atomique.
