PROTOCOL=v5.4
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 15 — ADRESSES ET MATRICE, OUVERT (4 clauses sur 6). TESTS 9..14 CLOS.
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
NEXT_ACTION=Finir le TEST 15 — il reste DEUX clauses :
  (1) une adresse INTROUVABLE (« Startadresse nicht gefunden ») : trouver un
      champ ou saisir une adresse fausse SANS toucher a une donnee reelle —
      p.ex. le chantier P-TEST13-BAU de la semaine de test ;
  (2) le calcul de km d'une Unterkunft vers sa Baustelle.
  Puis TEST 16 (Auslastung, ArbZG et conflits — « provoque volontairement »).
  ⭐ DEJA ETABLI AU TEST 15 : le panneau « Adressen erfassen » NOMME ce qui
  manque (4 chantiers + 44 salaries, un par un) et n'affiche QUE ce qui manque,
  donc n'ecrase rien ; la matrice fait son differentiel complet (nichts zu
  berechnen -> 0/23 -> 4/23 avec estimation qui decompte et bouton Stopp ->
  23/23, puis le bouton disparait = cache) ; et surtout LE CHAINON SE REFERME :
  apres saisie d'une adresse, l'avertissement « Baustellen-Adresse setzen fuer
  Naehe » DISPARAIT de l'assistant. Le critere de proximite du TEST 14 etait
  branche, il lui manquait la donnee.
  ⚠ MON ERREUR A NE PAS REFAIRE : dans « Adressen erfassen », viser le champ
  par le LABEL qui porte le nom du chantier — un bloc vide s'affiche « #1 » en
  tete de liste, et un selecteur qui prend felder[0] remplit le mauvais bloc.
  OBJETS P-* AJOUTES : adresse « Bahnhofstrasse 1, 30159 Hannover » sur les
  blocs 0 ET 1 de plan:week:08.03-14.03.27 (le bloc 0 est vide — trace de mon
  erreur), et 23 entrees de matrice de distances.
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
