PROTOCOL=v5.4
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 10 — ZUGAENGE, en cours. Joue : l'etat des 11 acces (1 actif +
  10 desactives), les roles, la boite de suppression definitive (mot LOESCHEN),
  et le Verlauf -> defaut n169. Restent : voir NEXT_ACTION.
STATUS=OK — session vivante (master, mode team), Wilfrid s'est reconnecte.
  ⚠ LECON A NE PAS REFAIRE : pour forcer le nouveau chunk j'ai desenregistre
  le service worker + vide les caches ; le panneau s'est ensuite rouvert sur
  un profil NEUF (localStorage a 0 cle) et la SESSION ETAIT PERDUE. Purger le
  SW coute la session, et je ne saisis jamais d'identifiant (I1) : il faut
  alors attendre Wilfrid. Prefer : verifier le nom du chunk, et si l'ancien
  persiste, recharger DEUX fois avant d'envisager la purge.
LAST_CLOSED=TEST 8 + defauts n167 (WhatsApp) et n168 (retrait) — n168 deploye
  et re-mesure ce tick
NEXT_DEFECT=n171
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
NEXT_ACTION=TEST 10 — ZUGAENGE (comptes de connexion), spec l.352-362, a
  charger VERBATIM. Clauses : creation d'un acces pour un Mitarbeiter ; role
  serveur attribue ; suppression d'un acces — la personne RESTE dans les
  Stammdaten mais ne peut plus se connecter ; suppression definitive d'un
  compte avec le mot de confirmation ; le Verlauf de chaque changement.
  ⚠⚠ CE TEST TOUCHE AUX COMPTES DE VRAIES PERSONNES (I2) et frole I1 :
  creer un acces envoie une INVITATION par e-mail a quelqu'un. NE PAS
  inviter une vraie personne. Chercher d'abord ce qui est jouable sans
  toucher a un humain : l'ecran « DISPOSITION-ZUGAENGE — TEAM-ROLLEN » dans
  Stammdaten, le Verlauf des changements d'acces, et le refus attendu quand
  un acces manque. Tout ce qui exige une vraie invitation ou un mot de passe
  = RESERVE ECRITE, jamais un contournement.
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
