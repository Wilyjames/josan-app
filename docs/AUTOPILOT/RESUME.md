PROTOCOL=v5.4
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 9 — STAMMDATEN (INTERROMPU, non clos)
STATUS=WAIT_AUTH
LAST_CLOSED=TEST 8 + defaut n167 (deploye, re-mesure a l'ecran)
NEXT_DEFECT=n168
LAST_COMMIT=81d46f5
LAST_BUILD=index-D79ongTX.js (Version a7a4670b) — confirme charge en prod ce tick
AUTH_STATE=BLOQUE — session prod perdue (contexte navigateur reparti a blanc,
  onglet unique about:blank). AUTH_BOOTSTRAP A/B OK : domaine josan-cockpit.de,
  UN seul formulaire, UN champ e-mail, UN champ mot de passe (onglet
  Disposition, deja actif). AUTH_BOOTSTRAP C BLOQUE : le worker n'a pas le
  droit d'executer scripts\josan-secret-clipboard.ps1 (« This command requires
  approval »). Le script EXISTE. Rien n'a ete tente pour contourner.
  ACTION WILFRID : autoriser powershell.exe sur scripts\josan-secret-*.ps1 /
  clear-josan-clipboard.ps1 dans les permissions du superviseur.
OPEN_RESERVES=voir docs/TEST-ULTIME/LECONS-ET-OUTILS.md (TESTS 1,2,3,4 + PWA)
REOPENED_CHAINS=NONE (K0..K12 pas encore ouvertes — HANDOFF-1 apres TEST 100)
REOPENED_AXES=NONE (A1..A15 pas encore ouverts — HANDOFF-2)
OPEN_RETESTS=NONE
STALE_PASSES=NONE etabli. Les verdicts TESTS 1..8 vivent dans ledgerA ;
  PASS-REGISTRY est encore vide et sera initialise au HANDOFF-1, avec
  IMPACT-GRAPH. Aucun PASS n'a ete reutilise pour sauter du travail ce tick.
FLAKY_BLOCKERS=NONE
NEXT_ACTION=Rejouer AUTH_BOOTSTRAP des que le helper est autorise, puis
  REPRENDRE TEST 9 au meme curseur. Restent a jouer, a l'ecran :
  ① fonctions et leurs tarifs (NON JOUE) ;
  ② regles de Zuschlage (LUES dans app:stammdaten, jamais mesurees a l'ecran) ;
  ③ consommation + prix carburant (idem, LUS seulement) ;
  ④ « ce qu'un retrait emporte, et ce qu'il laisse » — le retrait de
     P-TEST9-MA (Mitarbeiter n°70) EST cette clause : a jouer, pas a expedier.
  ⚠ I2 : les 69 autres Mitarbeiter sont de VRAIES personnes.

MEMOIRE LONGUE (lecons 1-39, outils, pieges, objets P-*, reserves) :
docs/TEST-ULTIME/LECONS-ET-OUTILS.md — extrait de ce fichier le 15.08 pour
respecter la limite de 40 lignes du contrat v5.4. Rien n'a ete supprime.
A RELIRE AVANT CHAQUE CHAINE ET CHAQUE AXE (I7).
