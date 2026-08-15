PROTOCOL=v5.4
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 9 — STAMMDATEN (INTERROMPU, non clos, curseur INCHANGE)
STATUS=WAIT_AUTH
LAST_CLOSED=TEST 8 + defaut n167 (deploye, re-mesure a l'ecran)
NEXT_DEFECT=n168
LAST_COMMIT=2435469
LAST_BUILD=index-D79ongTX.js (Version a7a4670b) — non recharge ce tick (pas de session)
AUTH_STATE=BLOQUE — COFFRE DPAPI VIDE. Le diagnostic du 15.08 etait FAUX :
  la permission n'a jamais manque. Mesure ce tick : les regles vivent dans
  --allowedTools du superviseur (run-josan-autopilot.ps1 l.304-309) et
  fonctionnent. Le refus venait de la FORME de la commande (bash mange
  l'antislash ; guillemeter le chemin casse le prefixe). Forme qui passe :
  -File scripts/josan-secret-clipboard.ps1  (slash avant, SANS guillemets).
  Le helper s'execute alors et dit le vrai blocage :
  « Credential file missing » — %LOCALAPPDATA%\JosanAutopilot\
  josan-login.credential.xml n'a JAMAIS ete cree.
  ACTION WILFRID (une seule, ~30 s), dans PowerShell, depuis le depot :
      powershell -NoProfile -ExecutionPolicy Bypass -File scripts\setup-josan-credentials.ps1
  Une fenetre Windows demande e-mail + mot de passe Josan ; DPAPI les chiffre
  pour ton compte Windows, hors du depot. Je n'y ai pas acces et n'en veux pas.
  Des que le fichier existe, le tick suivant reprend TOUT SEUL a TEST 9.
  AUTH_BOOTSTRAP A/B revalides a l'ecran ce tick (voir NOTE onglet ci-dessous).
OPEN_RESERVES=voir docs/TEST-ULTIME/LECONS-ET-OUTILS.md (TESTS 1,2,3,4 + PWA)
REOPENED_CHAINS=NONE (K0..K12 pas encore ouvertes — HANDOFF-1 apres TEST 100)
REOPENED_AXES=NONE (A1..A15 pas encore ouverts — HANDOFF-2)
OPEN_RETESTS=NONE
STALE_PASSES=NONE. Aucun PASS reutilise pour sauter du travail ce tick.
FLAKY_BLOCKERS=NONE
NEXT_ACTION=Des que le coffre existe : AUTH_BOOTSTRAP (cliquer « Disposition »
  AVANT l'etape B — sur profil navigateur neuf la page ouvre sur
  « Mitarbeiter »), puis REPRENDRE TEST 9 au meme curseur. Restent a jouer,
  a l'ecran :
  (1) fonctions et leurs tarifs (NON JOUE) ;
  (2) regles de Zuschlage (LUES dans app:stammdaten, jamais mesurees) ;
  (3) consommation + prix carburant (idem, LUS seulement) ;
  (4) « ce qu'un retrait emporte, et ce qu'il laisse » — le retrait de
      P-TEST9-MA (Mitarbeiter n°70) EST cette clause : a jouer, pas a expedier.
  ATTENTION I2 : les 69 autres Mitarbeiter sont de VRAIES personnes.
  PIEGE OUTIL NOUVEAU : browser_tabs peut annoncer about:blank alors que la
  page est chargee — faire dire l'URL par browser_evaluate, sinon onglet neuf.

MEMOIRE LONGUE (lecons 1-35, outils, pieges, objets P-*, reserves) :
docs/TEST-ULTIME/LECONS-ET-OUTILS.md — a relire avant chaque chaine (I7).
