PROTOCOL=v6
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=RECALC — dériver du ledger A au prochain BOOT : premier TEST sans
  verdict CLOS dans docs/TEST-ULTIME/SZENARIEN.md. Le ledger fait foi, pas
  cette capsule.
STATUS=REINSTALLE 17.08.2026 — le paquet v5.4 a été désinstallé le 16.08 ;
  MARATHON v6 posé le 17.08. Les documents de campagne (ledgers, contrat,
  chaînes) ont été restaurés tels quels depuis git — aucun verdict n'a été
  perdu ni réécrit.
  ⚠ Une session interactive a travaillé TEST 17 / défaut n184 le 16-17.08 :
  au premier BOOT, appliquer la règle d'ADOPTION du contrat si l'arbre
  porte encore ce travail non commité.
LAST_CLOSED=voir ledger A (SZENARIEN.md, dernier TEST avec verdict CLOS)
NEXT_DEFECT=RECALC — 1 + max(src/**/n<NNN>-*.test.js)
LAST_COMMIT=voir git log
LAST_BUILD=inconnu — vérifier le chunk chargé en production au premier tick
AUTH_STATE=coffre à re-seeder — l'ancien coffre DPAPI est parti avec la
  désinstallation ; Wilfrid doit relancer scripts/marathon/setup-josan-credentials.ps1
  avant le premier AUTH_BOOTSTRAP. Sans coffre : WAIT_AUTH + drapeau Bureau.
OPEN_RESERVES=voir ledger A
REOPENED_CHAINS=aucune connue
REOPENED_AXES=aucun connu
OPEN_RETESTS=voir docs/TEST-ULTIME/RETEST-QUEUE.md
STALE_PASSES=voir docs/TEST-ULTIME/PASS-REGISTRY.md
FLAKY_BLOCKERS=voir docs/TEST-ULTIME/FLAKY.md
NEXT_ACTION=BOOT complet : vérifier la branche v2-socle, adopter l'arbre si
  campagne-attribuable, recalculer cursor et nextN depuis les ledgers, valider
  les PASS existants (fraîcheur), puis exécuter UN tick atomique.
