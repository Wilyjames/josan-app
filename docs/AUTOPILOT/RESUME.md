PROTOCOL=v5.4
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 14 — PLANUNGS-ASSISTENT, OUVERT (moitie jouee). TESTS 9..13 CLOS.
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
NEXT_ACTION=Finir le TEST 14. DEJA ETABLI : les 5 criteres sont nommes a
  l'ecran (Naehe · verfuegbar · frisch · Note · guenstig) ; le SCORE CORRESPOND
  AU DETAIL (Gesamt -400 = somme des 9 lignes, lignes a zero conservees) ;
  l'app DIT ce qu'elle ne peut pas calculer (« Baustellen-Adresse setzen fuer
  Naehe », « Dimension aus — zu wenig Abdeckung » avec 0/68 et 2/68) ;
  avertissements vus : KEIN SAKRA, KEIN FUEHRERSCHEIN, KEIN AUTO.
  ⚠ NE PAS REFAIRE MON ERREUR : le -400 « Schein fehlt » applique a tous n'est
  PAS un defaut — qualifikationFuer rend `unbekannt` (0) si la FONCTION n'a
  pas d'exigence, et `fehlt` (-400) si l'exigence existe mais que la personne
  n'a aucun titre enregistre. Ici le magasin de Nachweise est vide : penalite
  UNIFORME, donc sans effet sur le classement. Le defaut n155 l'avait deja
  raisonne, en commentaire.
  RESTE A JOUER : l'ecart 69 Mitarbeiter / 68 propositions (qui, et pourquoi) ;
  « disponible » avec ses motifs exacts ; le repos ArbZG ; la note ; le
  classement par taux ; les actions de sortie des avertissements (« Nachweis
  erneuern », « Person tauschen », « Schicht kuerzen ») ; « propose et n'impose
  jamais » + la trace ; et les POIDS (Barème).
  ⚠ Les poids ne sont PAS mesurables sur la Schicht T6-BAU-AUSFALL : toutes les
  dimensions y valent zero, le classement est plat. Chercher une Schicht avec
  de la matiere, ou constater que la production n'en a pas.
  CONSTAT MAJEUR POUR WILFRID : l'assistant est bien construit mais ses ENTREES
  sont vides — aucune adresse de chantier, 5 taux horaires pour 69 salaries,
  aucune note, aucun Nachweis, 2 dimensions eteintes faute de couverture. Les
  68 candidats ont le MEME score et le tri retombe sur l'alphabet.
  OUVRIR L'ASSISTANT : cliquer une .wm-card (clic programmatique suffit) pour
  deplier le Kasten, puis le bouton « 🧠 Assistent: N ».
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
