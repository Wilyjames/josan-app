PROTOCOL=v5.4
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 15 — ADRESSES ET ENTFERNUNGS-MATRIX. TESTS 9..14 CLOS.
STATUS=OK — session vivante (master, mode team), Wilfrid s'est reconnecte.
  ⚠ LECON A NE PAS REFAIRE : pour forcer le nouveau chunk j'ai desenregistre
  le service worker + vide les caches ; le panneau s'est ensuite rouvert sur
  un profil NEUF (localStorage a 0 cle) et la SESSION ETAIT PERDUE. Purger le
  SW coute la session, et je ne saisis jamais d'identifiant (I1) : il faut
  alors attendre Wilfrid. Prefer : verifier le nom du chunk, et si l'ancien
  persiste, recharger DEUX fois avant d'envisager la purge.
LAST_CLOSED=TESTS 9..13 — defauts n167..n173 corriges, deployes et re-mesures
  a l'ecran, un par un.
NEXT_DEFECT=n174
LAST_COMMIT=voir git log (n172)
LAST_BUILD=index-BHQgcARK.js (Version fda0401f) — verifie CHARGE a l'ecran.
  ⭐ RECETTE QUI MARCHE, sans perdre la session : registration.update(),
  attendre ~1,5 s, puis location.reload(), puis RE-LIRE le nom du chunk et
  recharger une 2e fois s'il n'a pas change. NE JAMAIS desenregistrer le SW
  ni vider les caches : le 16.08 cela a coute la session (localStorage a 0).
AUTH_STATE=OK dans le panneau Browser (master, mode team). Le bloc DPAPI du
  15.08 concernait le SUPERVISEUR sans tete, pas cette session ; il est retire
  d'ici pour ne pas faire croire a un blocage. Si un jour la session tombe :
  je ne saisis JAMAIS d'identifiant (I1), Wilfrid se reconnecte dans le
  panneau, et le tick reprend au meme curseur.
OPEN_RESERVES=voir docs/TEST-ULTIME/LECONS-ET-OUTILS.md (TESTS 1,2,3,4 + PWA)
REOPENED_CHAINS=NONE (K0..K12 pas encore ouvertes — HANDOFF-1 apres TEST 100)
REOPENED_AXES=NONE (A1..A15 pas encore ouverts — HANDOFF-2)
OPEN_RETESTS=NONE
STALE_PASSES=NONE. Aucun PASS reutilise pour sauter du travail ce tick.
FLAKY_BLOCKERS=NONE
NEXT_ACTION=TEST 15 — ADRESSES ET ENTFERNUNGS-MATRIX (spec l.446+, VERBATIM) :
  saisie des adresses dans le Stammblatt, « Adressen erfassen » pour celles qui
  manquent, et la matrice qui nourrit l'assistant et la Fahrgemeinschaft.
  ⭐ CE TEST EST LE CHAINON MANQUANT DU TEST 14 : l'assistant ne peut pas
  calculer la proximite parce qu'AUCUNE adresse de chantier n'est saisie
  (« KEINE BAUSTELLEN-ADRESSE HINTERLEGT », 25/69 avec adresse de depart).
  ⚠⚠ LECON 52, A NE PAS REFAIRE : deux fois dans le tick precedent j'ai conclu
  d'une ABSENCE dans un extrait. Avant d'ouvrir un defaut « la chose n'est pas
  dite », chercher la chose PAR SON NOM dans le texte ENTIER de l'ecran
  (indexOf sur main.innerText), jamais dans l'extrait qu'on s'est imprime.
  TEST 14 CLOS : criteres nommes, score = son detail, ecartes nommes avec leur
  motif (« Nicht verfuegbar · T4-MA-STORNO · SCHON EINGEPLANT »), propose sans
  imposer (le bouton einplanen reste sur les candidats avertis). RESERVES :
  proximite, ArbZG, note, taux et POIDS non mesurables — toutes les dimensions
  valent zero en production, le classement est plat ; actions de sortie
  (table REPARATUR) jamais declenchees sur les Schichten testees.
  A TRANCHER PAR WILFRID : deux salaires orphelins dans app:stammdaten
  (`22zxqsj` herite d'un retrait anterieur ; `fv4sfx5` cree par ma mesure
  d'avant-correctif). `verwaisteLohnsaetze()` sait les nommer ; je ne detruis
  ni l'un ni l'autre.
  ⚠⚠ I2 : les comptes et les 69 Mitarbeiter sont de VRAIES personnes.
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
