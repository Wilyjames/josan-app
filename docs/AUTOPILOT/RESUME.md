PROTOCOL=v5.4
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 9 — STAMMDATEN (4 clauses sur 6 jouees ; restent Zuschlaege et
  carburant, LUS seulement, jamais mesures a l'ecran)
STATUS=WAIT_AUTH — le panneau Browser s'est rouvert sur un profil NEUF :
  localStorage vide (0 cle), plus de jeton Supabase, ecran de connexion.
  Rien n'est perdu cote donnees (la file d'attente etait vide, tout le
  travail est commite/pousse/deploye/verifie). Il manque UNIQUEMENT la
  session pour continuer a jouer a l'ecran.
  ACTION WILFRID : se connecter dans le panneau Browser (e-mail + mot de
  passe Josan), puis choisir le profil « Administrator ». Je ne saisis
  JAMAIS d'identifiant — I1, sans exception.
  ⚠ CAUSE PROBABLE, a ne pas refaire : pour forcer le nouveau chunk j'ai
  desenregistre le service worker + vide les caches, puis le panneau a ete
  rouvert (preview_start a rendu reused:false). Purger le SW coute la
  session. Prefer : verifier le nom du chunk, et si l'ancien persiste,
  recharger DEUX fois avant d'envisager la purge.
LAST_CLOSED=TEST 8 + defauts n167 (WhatsApp) et n168 (retrait) — n168 deploye
  et re-mesure ce tick
NEXT_DEFECT=n169
LAST_COMMIT=voir git log (n168)
LAST_BUILD=index-CCaTekr4.js (Version 5ce4ae9c) — verifie CHARGE a l'ecran.
  ⚠ un simple location.reload() NE SUFFIT PAS : le SW a resservi l'ancien
  chunk. Desenregistrer le SW + vider caches, puis RE-verifier le nom.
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
NEXT_ACTION=Terminer le TEST 9 : il reste DEUX clauses, jamais mesurees a
  l'ecran, seulement lues dans app:stammdaten —
  (1) REGLES DE ZUSCHLAGE : 4 regles en base (Nacht 25 % 23:00-06:00 actif,
      Sonntag 50 % actif, Feiertag 125 % actif, Samstag 20 % INACTIF) + 9
      jours feries 2026. A JOUER : une regle desactivee ne doit rien majorer,
      une activee doit majorer — se lit dans le calcul de paie, pas dans la
      table. Prouver aux DEUX bouts (P8).
  (2) CONSOMMATION + PRIX CARBURANT : verbrauch 8, verbrauchBus 12, preis 2.
      A JOUER : changer la valeur doit bouger un montant a l'ecran, puis
      REMETTRE la valeur d'origine (parametre partage — I3).
  PUIS TEST 10 (Zugaenge / comptes de connexion).
  ATTENTION I2 : les 69 Mitarbeiter sont de VRAIES personnes.
  FAIT ce tick : creation, adresses/telephones/dates (n167), fonctions et
  tarifs (PASS), retrait (n168). P-TEST9-MA a ete RETIRE — il ne reste donc
  aucun objet P-* du TEST 9.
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
