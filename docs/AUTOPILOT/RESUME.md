PROTOCOL=v6
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 27 — clause 2 restante : « les jours inconfirmables sont nommes ».
  L'INDEX DES VERDICTS en tete de docs/TEST-ULTIME/SZENARIEN.md fait foi pour
  le curseur : curseur = premier TEST de la table qui n'est pas CLOS.
STATUS=TICK CLOS, 17.08.2026. TEST 15 CLOS — la clause finale (km d'une
  Unterkunft vers sa Baustelle) est jouee en production, differentiel complet
  A -> B -> A. Aucun defaut. Aucun code modifie, donc ni lint, ni vitest, ni
  build, ni deploy pour ce tick.
LAST_CLOSED=TEST 15 (clause finale). Mesures : refus nomme « Fur diese
  Baustelle ist keine Adresse hinterlegt » sans adresse ; « 🌍 22.7 km » avec
  l'adresse, persistant apres rechargement complet, et repris en input.value
  dans le formulaire Andern. Valeur recoupee a 0,9 km pres par le calcul
  independant du module Kraftstoff (43,6 km A/R Ludwigshafen <-> Speyer).
NEXT_DEFECT=n222 (max sur disque = n221)
LAST_COMMIT=voir git log — ce tick ajoute le commit de cloture du TEST 15
LAST_BUILD=index-BRCHcUYw.js (chunk reellement charge, lu dans le DOM en prod)
AUTH_STATE=AUTHENTIFIE, profil Disposition. La session a ete RESTAUREE depuis
  le profil navigateur persistant : l'ecran Anmelden s'affiche d'abord, puis
  l'app s'hydrate authentifiee. NE PAS conclure « non authentifie » sur le
  premier snapshot — relire apres hydratation. Le coffre DPAPI existe et
  repond (JOSAN_CLIPBOARD_READY=Username) ; le mot de passe n'a pas eu a etre
  demande. L'onglet DISPOSITION doit etre choisi AVANT tout collage.
OPEN_RESERVES=TEST 11 (App-Cache leeren non clique) · TEST 12 (restauration
  non franchie) · TEST 16 (document invalide : state:qualis vide) · TEST 23
  (libelle du toast 2600 ms) · TEST 24 (materiel sur jour NON annule) ·
  TEST 8 (delai de mise en file) · TEST 10 (deux definitives) · TEST 15
  (Fahrgemeinschaft d'un MA sans adresse : non jouee)
REOPENED_CHAINS=aucune (phase 2 non entamee)
REOPENED_AXES=aucun (phase 3 non entamee)
OPEN_RETESTS=aucun OPEN. Deux lignes RESERVE dans RETEST-QUEUE.md (TEST 16
  document invalide par semis P-* ; TEST 24 materiel jour non annule)
STALE_PASSES=aucun. PASS-REGISTRY.md est amorce : 2 lignes TEST 15 (FRESH,
  VALID). Le registre complet reste a batir au HANDOFF-1.
FLAKY_BLOCKERS=aucun
NEXT_ACTION=Jouer le TEST 27, clause « les jours inconfirmables sont nommes ».
  Chemin ecrit au ledger : activer le vendredi 21.08 du bloc P-TEST17-STORNO,
  puis y poser T4-MA-STORNO. Rappel mesure au 16.08 : l'app REFUSE d'ajouter
  du personnel sur un jour annule — c'est le bon comportement, il faut donc
  un jour NON annule pour monter le cas.
