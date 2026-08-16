PROTOCOL=v5.4
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 11 — SPEICHER, en cours (defaut n171 trouve, corrige, deploye).
  TEST 10 CLOS avec ses deux reserves definitives.
STATUS=OK — session vivante (master, mode team), Wilfrid s'est reconnecte.
  ⚠ LECON A NE PAS REFAIRE : pour forcer le nouveau chunk j'ai desenregistre
  le service worker + vide les caches ; le panneau s'est ensuite rouvert sur
  un profil NEUF (localStorage a 0 cle) et la SESSION ETAIT PERDUE. Purger le
  SW coute la session, et je ne saisis jamais d'identifiant (I1) : il faut
  alors attendre Wilfrid. Prefer : verifier le nom du chunk, et si l'ancien
  persiste, recharger DEUX fois avant d'envisager la purge.
LAST_CLOSED=TEST 8 + defauts n167 (WhatsApp) et n168 (retrait) — n168 deploye
  et re-mesure ce tick
NEXT_DEFECT=n172
LAST_COMMIT=voir git log (n168)
LAST_BUILD=index-CoYVdlok.js (Version 365dfba1) — verifie CHARGE a l'ecran.
  ⭐ RECETTE QUI MARCHE, sans perdre la session : registration.update(),
  attendre ~1,5 s, puis location.reload(), puis RE-LIRE le nom du chunk et
  recharger une 2e fois s'il n'a pas change. NE JAMAIS desenregistrer le SW
  ni vider les caches : le 16.08 cela a coute la session (localStorage a 0).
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
NEXT_ACTION=Finir le TEST 11 : re-mesurer le n171 a l'ecran apres deploiement
  (Speicher → « Größen messen » : le total ne doit plus etre 0 KB, et la case
  « Dateien aus anderen Bereichen » doit montrer 1 — la piece jointe carburant
  vue au Datencenter). Puis CLORE le TEST 11 avec sa reserve, et passer au
  TEST 12 (System-Health, backup et restauration).
  ⚠ RESERVE TEST 11 : ne PAS cliquer « App-Cache leeren » — son code efface
  les cles josan*, donc josan_drole:<email>, et une perte de session ne se
  repare pas sans identifiant (I1). La clause « ne touche pas la base » est
  LUE dans le code, pas jouee — c'est ecrit comme tel au ledger.
  CONSTAT a instruire : ce meme bouton, en mode LOCAL (window.storage absent),
  effacerait state:/plan:/app: — les donnees elles-memes — alors que la boite
  promet que « les donnees dans la base restent ». Il n'y a pas de base dans
  ce mode. Demande un environnement de test.
  RESERVES TEST 10, definitives sauf decision de Wilfrid : (a) creer un acces
  = envoyer un e-mail a une personne reelle ; (b) verifier qu'un compte
  desactive « ne peut plus se connecter » = compte d'un tiers, donc un
  identifiant (I1) ; (c) voir une des 4 traces du n169 apparaitre exige
  d'accomplir l'acte pour de vrai — le mode DEMO ne peut PAS servir (setDemo
  fait rendre la main a sSet AVANT d'ecrire).
  ⚠⚠ I2 : les comptes et les 69 Mitarbeiter sont de VRAIES personnes.
  ATTENTION I2 : les 69 Mitarbeiter sont de VRAIES personnes.
  TEST 9 CLOS : creation, adresses/telephones/dates (n167), fonctions et
  tarifs, regles de Zuschlage (differentiel dans les deux sens), carburant
  (differentiel + non-reecriture des montants figes), retrait (n168).
  Aucun objet P-* du TEST 9 ne subsiste : les deux MA de test sont retires.
  A TRANCHER PAR WILFRID : DEUX salaires orphelins demeurent dans
  app:stammdaten — `22zxqsj` ({std:18}, herite d'un retrait anterieur, vraie
  personne non identifiee) et `fv4sfx5` ({"100 SI":15.5}, cree par MA mesure
  d'avant-correctif). `verwaisteLohnsaetze()` sait les nommer ; je ne les
  detruis pas : le premier est une donnee reelle (H2), le second demanderait
  une ecriture brute dans un magasin de 70 personnes, hors du chemin de l'app.
  PIEGE OUTIL NOUVEAU : browser_tabs peut annoncer about:blank alors que la
  page est chargee — faire dire l'URL par browser_evaluate, sinon onglet neuf.
  PIEGE OUTIL ⭐ (mesure le 16.08) : sur App.jsx, retirer les commentaires de
  BLOC avale du CODE (un /* s'apparie avec un */ bien plus loin) — l'ancre
  « Mitarbeiter entfernen? » passait de l'index 588467 a INTROUVABLE. Sur ce
  fichier, ne retirer que les commentaires de LIGNE, et verifier que l'ancre
  existe ENCORE apres nettoyage.
  PIEGE OUTIL ⭐ : App.jsx porte PLUSIEURS `const del=async(i)=>`. Designer
  la fonction par son CONTENU, jamais par sa position — mon banc a mesure la
  suppression d'une regle de Zuschlag en croyant tenir celle d'un salarie.
  PIEGE OUTIL ⭐ : toute chaine d'interface doit figurer dans i18n.auto.js
  (banc i18n.coverage), pas seulement dans le bloc CURE de i18n.js. Le
  fichier genere est en CRLF — un script d'insertion qui cherche "{\n" n'y
  trouve rien.

MEMOIRE LONGUE (lecons 1-35, outils, pieges, objets P-*, reserves) :
docs/TEST-ULTIME/LECONS-ET-OUTILS.md — a relire avant chaque chaine (I7).
