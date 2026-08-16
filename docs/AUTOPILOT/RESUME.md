PROTOCOL=v5.4
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 13 — WOCHENPLAN (creer, copier, exporter). TESTS 11 et 12 CLOS
  avec leurs reserves ecrites (n171, n172 corriges et deployes).
STATUS=OK — session vivante (master, mode team), Wilfrid s'est reconnecte.
  ⚠ LECON A NE PAS REFAIRE : pour forcer le nouveau chunk j'ai desenregistre
  le service worker + vide les caches ; le panneau s'est ensuite rouvert sur
  un profil NEUF (localStorage a 0 cle) et la SESSION ETAIT PERDUE. Purger le
  SW coute la session, et je ne saisis jamais d'identifiant (I1) : il faut
  alors attendre Wilfrid. Prefer : verifier le nom du chunk, et si l'ancien
  persiste, recharger DEUX fois avant d'envisager la purge.
LAST_CLOSED=TESTS 9, 10, 11, 12 — defauts n167..n172 corriges, deployes et
  re-mesures a l'ecran, un par un.
NEXT_DEFECT=n173
LAST_COMMIT=voir git log (n172)
LAST_BUILD=index-DplvWaNu.js (Version 23cc1e17) — verifie CHARGE a l'ecran.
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
NEXT_ACTION=TEST 13 — WOCHENPLAN : creer, copier, exporter (spec l.398+, a
  charger VERBATIM). Jouer a l'ecran, et n'ecraser AUCUNE semaine reelle :
  creer une semaine P-TEST13 plutot que toucher aux KW existantes.
  RESERVES OUVERTES, ecrites et non contournees :
  · TEST 10 (a) creer un acces = e-mail a une personne reelle ; (b) « ne peut
    plus se connecter » = compte d'un tiers, donc un identifiant (I1) ;
    (c) voir une des 4 traces du n169 exige d'accomplir l'acte pour de vrai —
    le mode DEMO ne peut PAS servir (setDemo fait rendre la main a sSet AVANT
    d'ecrire : un mode qui n'ecrit rien ne prouve aucune ecriture).
  · TEST 11 : ne PAS cliquer « App-Cache leeren » — il efface les cles josan*,
    donc le profil choisi. CONSTAT a instruire : en mode LOCAL ce bouton
    effacerait state:/plan:/app:, les donnees elles-memes, alors que la boite
    promet que « les donnees dans la base restent ». Demande un environnement
    de test.
  · TEST 12 : la RESTAURATION et le WERKSRESET ne se jouent pas sur des
    donnees reelles (H2). Joues jusqu'a leur porte : la boite annonce
    l'ecrasement et exige le mot WIEDERHERSTELLEN, bouton verrouille sans lui.
    Le nettoyage du journal d'erreurs n'est pas jouable : il est vide.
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
