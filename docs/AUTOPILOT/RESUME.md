PROTOCOL=v5.4
PHASE=P1 (TESTS 1..100, ordre strict)
CURSOR=TEST 15 — ADRESSES ET MATRICE, OUVERT (5 clauses sur 6). TESTS 9..14 CLOS.
STATUS=OK — session vivante (master, mode team), Wilfrid s'est reconnecte.
  ⚠ LECON A NE PAS REFAIRE : pour forcer le nouveau chunk j'ai desenregistre
  le service worker + vide les caches ; le panneau s'est ensuite rouvert sur
  un profil NEUF (localStorage a 0 cle) et la SESSION ETAIT PERDUE. Purger le
  SW coute la session, et je ne saisis jamais d'identifiant (I1) : il faut
  alors attendre Wilfrid. Prefer : verifier le nom du chunk, et si l'ancien
  persiste, recharger DEUX fois avant d'envisager la purge.
LAST_CLOSED=TESTS 9..13 — defauts n167..n173 corriges, deployes et re-mesures
  a l'ecran, un par un.
NEXT_DEFECT=n175
LAST_COMMIT=voir git log (n172)
LAST_BUILD=index-YV0I_lJv.js (Version a04570a5) — verifie CHARGE a l'ecran.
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
NEXT_ACTION=Finir le TEST 15 — il reste UNE clause : le calcul de km d'une
  Unterkunft vers sa Baustelle. Puis TEST 16 (Auslastung, ArbZG et conflits —
  « provoque volontairement », et « chaque cas signale AU MOMENT DE LA SAISIE,
  pas seulement dans un ecran de controle »).
  ⭐ n174 CLOS ET DEPLOYE : une adresse introuvable faisait tourner la matrice
  SANS FIN (avancement fige a 1/47, compteur d inconnus a 110 pour 47 trajets).
  Cause en DEUX endroits : distanzEintrag jetait `grund` a l ecriture, et
  fehlendeStrecken ne tranchait que sur `km != null`. Corrige par un
  `endgueltig` explicite ; le banc F7 de U4.1 garde tout son sens (un echec
  RESEAU revient dans la file, un renoncement ECRIT n'y revient pas).
  Re-mesure : 0/47 -> 47/47 · 24× unbekannt, termine seul.
  ⚠ SI UNE MESURE LANCE LA MATRICE : elle interroge un service public. Ne pas
  la relancer sans raison, et toujours verifier qu'elle TERMINE.
  ETAT DE LA SEMAINE DE TEST : KW 10 · 08.03-14.03.2027, chantier P-TEST13-BAU,
  adresse « Bahnhofstrasse 1, 30159 Hannover » sur les blocs 0 et 1, matrice
  remplie (23 trajets valides + 24 marques unbekannt d'un essai avec adresse
  fausse, laissees telles quelles).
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

================================================================
POINT DE REPRISE — 16.08, fin de segment
================================================================
TEST 15 : CLOS. Sa derniere clause (km Unterkunft -> Baustelle) a livre DEUX
  defauts : n175 (« le nom du chantier etait envoye au geocodeur, et il
  repondait ») et n176 (« un logement ne se corrigeait jamais »).
TEST 16 : PREMIERE PASSE FAITE — 4 cas sur 5 joues a l ecran. Trois defauts
  trouves : n177, n178, n179. Le 5e cas (document invalide) n est pas jouable
  en l etat (voir RESERVE ci-dessous).

DEFAUTS CLOS CE SEGMENT (tous deployes et re-mesures a l ecran) :
  n175 db8ce417 · n176 17369657 · n177 03d87497 · n178 42b27e28 · n179 32f09947
  Suite : 440 fichiers / 7068 tests. Dernier chunk deploye : index-DG_woTeQ.js.

TEST 16 : CLOS — les CINQ cas joues a l ecran.
  1 deux Schichten au meme moment  -> DOPPEL: 2x, somme recalculee a la frappe
  2 repos insuffisant              -> 1.0 H sur les DEUX jours + remede nomme
  3 planifie pendant sa maladie    -> ECRITURE REFUSEE + motif date
  4 document invalide              -> a livre n181 (voir ci-dessous)
  5 surcharge d heures             -> somme hebdo + >10H des le depassement

DEFAUTS CLOS CE SEGMENT (7) — tous deployes et re-mesures a l ecran :
  n175 db8ce417 · n176 17369657 · n177 03d87497 · n178 42b27e28
  n179 32f09947 · n180 fbfcc60f · n181 c2bb3062
  Suite : 442 fichiers / 7088 tests. Dernier chunk : index-DN3uN2mZ.js.

TESTS CLOS : 17 (9/9, n182-n185) · 18 (geloescht) · 19 (Ausfall bezahlt,
  n186) · 20 (Ausfall unbezahlt) · 21 (cascade de statuts, n187).

⭐ PROCHAIN PAS : TEST 22. Lire le spec VERBATIM dans
  docs/TEST-ULTIME-COMPLET.md avant de jouer.

RESOLU : la piste du TEST 20 (Nachweis d un Ausfall non paye) n etait PAS un
  defaut. Le Wortlaut du 04.08 tranche : « l exclusion est juste pour les
  schicht storniert..dans les ausfallschicht l entreprise recoit les sous ».
  Le LN est une facture au CLIENT, pas une preuve de salaire. Mon intuition
  etait fausse ; j ai bien fait de ne pas trancher seul.

LE MOTIF DOMINANT, etabli sur SIX cas (n177, n180, n182, n183, n185, n186) :
  deux lecteurs de la meme donnee, un seul servi. La regle « personne n est
  alle sur place » vit en UN endroit : niemandVorOrt(dayStatus) dans woche.js.

⚠ PIEGES DE SONDE PAYES LE 16.08 — relire avant chaque mesure :
  · le dialogue de motif met ~900 ms a s ouvrir. Mesurer a 300 ms fait croire
    a une transition sans motif. Attendre, puis verifier que le textarea est la.
  · un selecteur base sur « le label du parent » ecrit dans le champ RECHERCHE.
    Lister tous les inputs (index/type/placeholder/valeur) AVANT d ecrire.
  · le conteneur DOM le plus profond portant le nom d un chantier ne contient
    PAS ses boutons — elargir le filtre. Une sonde qui rend « rien » se met en
    doute AVANT la mesure.
  · ⭐ UN BANC QUI FABRIQUE SON ENTREE NE TESTE QUE LUI-MEME. Au n187, mon
    KETTE construisait le payload avec MON ciblage : vert au banc, faux en
    prod. L entree d un etage KETTE vient du VRAI producteur, ou est COPIEE
    d une mesure reelle.
  · ⭐ le meme mot peut avoir deux sens : « tag » = le JOUR dans le ciblage du
    plan, la SEMAINE dans celui du materiel.

P-* EN PRODUCTION (a defaire au nettoyage final) :
  · chantier P-TEST17-STORNO (KW 34, Mi 19.08, Storniert, 2 personnes,
    materiel P-TEST17-MATERIAL, titre residuel Mo)
  · Fuehrerschein P-TEST17-FS-0001 sur T4-MA-STORNO (numero INVENTE)
  · affectation vehicule DA-AB 1100 -> T4-MA-STORNO, ouverte depuis le 16.08

DEFAUTS CLOS CE SEGMENT : n182 d2203e92 · n183 0b4deb57 · n184 dd0a5ebf ·
  n185 79b03ccf · n186 d5b65347 · n187 9bd942b0. nextN = 188.
  Suite : 448 fichiers / 7147 tests. Chunk deploye : index-1cy2GIt0.js.

RESERVES ECRITES CE SEGMENT :
  · state:qualis est un tableau VIDE en production : le filtre par
    qualification ne s exerce nulle part aujourd hui.
  · AUCUN type de document n a de voraussetzungFuerFunktionen ni pflicht : la
    garde « nicht planbar » ne peut jamais se declencher. Le mecanisme est bon,
    c est le parametrage qui manque. — A POSER DEVANT WILFRID.
  · T18-BAU-KRANK (KW 34) porte un titre « Mo » sans horaire ; je ne peux pas
    etablir s il preexistait a mon passage, donc je ne l ai pas retire.

TERRAIN RENDU : P-TEST16-RUHE supprime · seconde ligne du dimanche retiree ·
  T18-BAU-KRANK restaure (Di 08:00-16:00, Sa vide, Ansprechpartner vide) ·
  Pflicht du type Bahnarzt remis a false (verifie : aucun type obligatoire) ·
  le 482,8 km invente efface via le nouveau geste « Aendern ».

PIEGE OUTIL ⭐ (16.08) : `computer.type` n atterrit PAS dans les champs de la
  grille de planification (React les re-rend). Utiliser le setter natif
  (`Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set`)
  + un Event('input',{bubbles:true}), puis MESURER DANS UN APPEL SEPARE.
PIEGE OUTIL ⭐ : un clic sur un « daychip » DEJA actif SUPPRIME le jour du
  chantier. Verifier la classe (`.on`) avant de cliquer.
PIEGE OUTIL ⭐ : un toast dure quelques secondes. Pour prouver qu un refus est
  MOTIVE, ecrire puis attendre (~500 ms) DANS LE MEME appel, sinon on lit une
  page ou le message a deja disparu — et on ecrit « rien ne se passe » a tort.
