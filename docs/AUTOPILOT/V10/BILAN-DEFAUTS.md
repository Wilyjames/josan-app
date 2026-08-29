# Les defauts de la campagne V10

Etat mesure le 29.08.2026 au registre `docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl`.

Un defaut est une clef du registre qui a porte un constat. Un rapport, lui, est un test
qui passe et ne demande aucune correction : il n'entre pas dans ces comptes.

| | |
|---|---|
| Defauts distincts | **156** |
| Clos | **82** |
| Encore en file | 74 |
| Rapports (tests verts) | 81 |

## Les defauts clos (82)

### OEIL (3)

1. `oeil|anmeldung.tablette.dunkel|pixels`  l'Oeil voit pixels rouge sur anmeldung
2. `oeil|anmeldung.arbeitsplatz.hell|pixels`  l'Oeil voit pixels rouge sur anmeldung
3. `oeil|anmeldung.arbeitsplatz.dunkel|pixels`  l'Oeil voit pixels rouge sur anmeldung

### PORTE (1)

1. `porte|schirm-rapport-partage-ecrase-la-trace`  SCHIRM-LETZTER-LAUF.json est UN SEUL fichier pour tous les appelants (ronde couloir A, Porte P5, Porte P7). Mesure du 28.08 : le P7 ROUGE de 10:17 (warnings pdf.js standardFontDataUrl sur un

### R01 (36)

1. `L209|P0|anmeldung-formular-part-pas`  HERITE du lot L209 (22.08), classe P0 et BLOCAGE DE CAMPAGNE : trois soumissions du formulaire de connexion, aucune requete d authentification ne part, aucun message d erreur. Tant qu il tie
2. `n364|profil-nest-pas-session`  Un profil de navigateur PRESENT tenait lieu de session VIVANTE
3. `n365|sonde-qui-prouve-un-refus-ne-peut-etre-verte`  Le SCHIRM rougissait toute sonde qui portait une erreur de console, sans exception
4. `R01|A1|anonyme`  R01 rubrique A1 (les droits du lieu), branche ANONYME 
5. `n366|anon-garde-les-grants-herites-sur-61-tables`  R01 rubrique A1 (les droits du lieu), branche ANONYME ELARGIE
6. `n367|anon-execute-encore-les-fonctions-du-schema-par-heritage-de-public`  R01 rubrique A1 (les droits du lieu), branche ANONYME, POURSUITE APRES LA CLOTURE DU n366 (Wortlaut 176 
7. `n368|vivante-etait-un-mot-sans-sujet-et-sans-date`  L'instrument du moteur peut ecrire << session VIVANTE >> sur un jeton MORT, et son rapport ne dit ni quel profil il a lu ni jusqu'a quand ce jeton valait quelque chose
8. `n369|la-porte-d-inscription-de-la-production-est-ouverte`  L'INSCRIPTION EST LIBRE SUR LE PROJET DE PRODUCTION
9. `n370|la-serrure-de-la-paie-nomme-huit-cles-le-taux-vit-dans-une-neuvieme`  LA SERRURE DE LA PAIE NOMME HUIT CLES, ET LE TAUX HORAIRE VIT DANS UNE NEUVIEME
10. `n371|la-grille-urlaub-est-decochee-sur-tous-les-contrats-non-vollzeit`  LA CASE URLAUB EST DECOCHEE SUR LES SIX CONTRATS NON-VOLLZEIT, PARTOUT, DANS LA GRILLE DE PRODUCTION
11. `n372|l-instruction-ne-servait-pas-la-memoire-des-campagnes-d-avant`  LE DOSSIER INSTRUIT NE PORTAIT AUCUN DEJA-VU
12. `n373|la-porte-appelait-verdict-production-une-marche-qui-saute-toute-la-paie`  LA MARCHE QUI GARDE LA PRODUCTION NE JOUE AUCUN ECRAN AUTHENTIFIE, ET S'APPELAIT « VERDICT PRODUCTION »
13. `n374|le-deja-vu-se-souvient-de-son-propre-exemple-et-la-porte-rougit`  LA PORTE EST ROUGE (P2 vitest) SUR UN TEST HERITE, SANS RAPPORT AVEC LE TRAVAIL DE CE TICK
14. `n375|le-deja-vu-comptait-des-mots-epars-et-servait-de-faux-souvenirs`  LE DEJA-VU BAVARDAIT, ET IL A BAVARDE DANS LE DOSSIER DE CE TICK MEME
15. `n376|une-sonde-anonyme-heritait-la-session-du-profil-fourni-a-p7`  BRANCHER --profil SUR P7 (Wortlaut 180, Q20b) A FAIT MENTIR UNE SONDE ANONYME EN PRODUCTION
16. `n377|lohn-grundlage-legacy-affiche-la-clef-minuscule-au-lieu-du-nom`  L'ÉCRAN LEGACY « LOHN-GRUNDLAGE » (Lohn-Monat, vue historique) AFFICHE LE NOM DE CHAQUE MITARBEITER EN MINUSCULES, PAS SON NOM RÉEL
17. `n378|un-export-du-lohn-ne-laisse-aucune-trace-au-verlauf`  UN EXPORT DU LOHN-MONAT NE LAISSE AUCUNE TRACE AU VERLAUF (WER HAT WAS GETAN), CONTRAIREMENT A LA PROMESSE DE A13 ("chaque export laisse qui et quand")
18. `n379|le-jeton-en-storage-est-un-corps-et-le-coffre-le-prend-pour-une-session`  LE GARDE-SESSION DU MOTEUR DECLARE << VIVANTE >> DEVANT UN ECRAN QUI MONTRE LE FORMULAIRE DE CONNEXION, ET LE COFFRE REFUSE ALORS DE SE CONNECTER
19. `n380|un-refus-de-trop-tombait-dans-le-sac-du-bruit-jamais-declare`  konsoleSortieren (scripts/v10/gemeinsam
20. `n381|le-couloir-A-deposait-un-constat-muet-sur-sa-propre-cause`  Le couloir A de la ronde (scripts/v10/moteur/ronde
21. `n382|les-entetes-de-groupe-du-menu-lateral-sous-44px-au-pouce`  SUR HANDY (375px), LES BOUTONS D'EN-TÊTE DE GROUPE DU MENU LATÉRAL (
22. `n383|un-plafond-d-affichage-muet-se-lit-comme-une-liste-complete`  La phrase de l'assertion L2 (lohn-ecran-oeil
23. `n384|la-marche-P7-rougit-pour-le-cache-pas-pour-le-code`  La marche P7 de la Porte (SCHIRM --produktion, le verdict de production) rougit sur la sonde lohn-panne pour une cause etrangere au code qu'elle juge
24. `n385|trente-cibles-sous-44px-hors-du-lohn-jamais-balayees`  Hors du Lohn, la loi du pouce (L2) n'a jamais ete balayee, et le premier balayage en trouve TRENTE cibles interactives sous 44 px sur quatre ecrans seulement 
25. `schirm|lohn-ecran-oeil`  la sonde lohn-ecran-oeil est ROUGE en production
26. `n386|mille-sept-cent-cinquante-et-une-cibles-sous-44px-dans-les-stammdaten`  Les Stammdaten, rendues telles quelles a 375 px, portent 1751 cibles interactives sous 44 px (1755 avant le correctif du n385, qui en a fait tomber quatre au passage)
27. `n370|les-taux-horaires-vivent-hors-de-la-serrure-de-la-paie`  A JOUER PAR LE MOTEUR — Wilfrid a rendu la main le 28
28. `n387|les-instruments-attendaient-une-duree-au-lieu-du-fait-qu-ils-allaient-lire`  TROIS INSTRUMENTS DE LA MAISON DORMENT UN TEMPS FIXE PUIS LISENT L ECRAN, ET RENDENT DONC LEUR VERDICT AU HASARD
29. `schirm|lohn-wortlaut35-psa-code`  la sonde lohn-wortlaut35-psa-code est ROUGE en production
30. `R01|a7-vrai-401-technique-neuve-tentee-bloquee-par-saturation-memoire-machine`  A7 (LA PANNE), LE SOUS-BORD 401 -- TROISIEME TENTATIVE, TECHNIQUE NEUVE ECRITE ET COMMITTEE, MESURE BLOQUEE PAR L'ETAT DE LA MACHINE (28
31. `R01|a7-sous-bord-401-cinquieme-verification-session-maitre-totalement-absente`  A7 (LA PANNE), LE SOUS-BORD 401 -- CINQUIEME TENTATIVE, ET LA CAUSE CHANGE DE NATURE 
32. `R01|a7-sous-bord-401-coffre-auto-reconnexion-tentee-session-non-persistante`  A7 SOUS-BORD 401 -- LA PORTE SANCTIONNEE DE RECONNEXION AUTOMATIQUE (Wortlaut 181, scripts/v10/oeil/sitzung-coffre
33. `R01|a7-sous-bord-401-joue-par-connexion-directe-vrai-401-vraie-deconnexion-sol-propre`  A7 (LA PANNE), TROISIEME BORD (ECRITURE PENDANT UN VRAI 401), JOUE ET FERME, SANS DEFAUT
34. `R01|a7-sous-bord-401-un-vrai-401-reproduit-et-mesure-aucun-defaut`  A7 (LA PANNE), LE TROISIEME BORD -- UN VRAI 401 SERVEUR REPRODUIT ET MESURE EN PRODUCTION (28
35. `R01|a12-schicht-a-cheval-minuit-mois-tentative-bloquee-saturation-machine`  TENTATIVE DE FABRIQUER LE DERNIER BORD OUVERT D'A12 (LE TEMPS) 
36. `R01|n428-refus-collision-jamais-relu-ecrase-stundenloehne-de-lautre-onglet`  TICK DE JUGEMENT (opus, 29

### R07 (12)

1. `R07|la-schulung-verrouille-reellement-le-planning-refus-de-zuweisung-confirme-a-lecran`  FRONTIERE NOMMEE PAR LE TICK PRECEDENT (KAMPAGNE-STAND R07, commit c988f2c0) FRANCHIE CE TICK (MESURE, sonnet), Wortlaut 72 point 2 + entree 165, TEST 39 A12
2. `R07|le-medical-loeschbar-entree-74-clique-et-confirme-vert-a-lecran`  Continuation du dossier R07 (K-0079) 
3. `R07|wer-ist-nicht-planbar-suivi-de-bout-en-bout-blocage-refus-deblocage-acceptation`  Continuation du dossier R07 (K-0079, K-0090) 
4. `R07|cycle-de-vie-dun-document-etalon-n180-lhistorique-perime-ne-punit-pas-le-double-perime-alarme-avec-le-plus-recent`  Continuation du dossier R07 (K-0079, K-0090, K-0097) 
5. `R07|categorie-hors-catalogue-etalon-n324-rejoue-en-campagne-zero-chaine-pflicht-bloque-debloque-supprime`  Continuation du dossier R07 (K-0079, K-0090, K-0097, K-0101) 
6. `R07-A1|verwaltung-bouton-bascule-pflicht-introuvable-sonde-non-tranchee`  ADOPTION d'une sonde de MESURE laissee par un tick mort (r07-a1-droits-dokumente-probe
7. `R07-A4|declencheurs-60-30-7-jours-veille-abgelaufen-et-contre-epreuve-vertes-a-lecran`  ADOPTION d'une sonde de MESURE laissee par un tick mort (r07-a4-echeance-declencheur, script deja committe, rapport et captures jamais committes) 
8. `R07|couloir-r07-session-perdue-refus-de-la-derivation-du-maitre-bloque-tout-lecran`  R07, TENTATIVE A6 (LA REPETITION) — LE COULOIR N'A PLUS DE SESSION, ET LA DERIVATION DEPUIS LE MAITRE NE L'A PAS RENDUE
9. `R07-A9|grille-des-69-defile-dans-son-cadre-au-telephone-instrument-corrige`  TEST 38 A9 (L'ECRAN — matrice de l'Oeil, ecrans authentifies, telephone) JOUE ENTIEREMENT en production sur le compte de role 'master' (connexion directe ephemere par coffre DPAPI, contourne
10. `R07|a11-psa-bestellung-lieferung-buchen-ne-met-rien-a-jour`  RUBRIQUE A11 (L ARGENT), VOLET PSA & KLEIDUNG, JOUEE EN PRODUCTION PAR UN WORKER MORT (arbre non commite trouve en tete de ce tick, adopte apres lecture complete du rapport et du script) -- 
11. `R07|a11-semis-psa-artikel-bestellung-reste-en-production-nettoyage-bloque`  Semis jetable P-R07-A11-KETTE-ARTIKEL (bestand 5, mindest 2) et sa Bestellung liee (menge 10, 88,20 EUR, statut offen) restes en PRODUCTION apres l echec de la sonde r07-a11-argent-probe
12. `R07-A10|la-sonde-du-medical-supprimait-un-document-reel-du-fixture-au-lieu-de-son-marqueur`  TICK DE JUGEMENT (opus, 29

### R08 (8)

1. `R08|porte-171-confirmee-et-anomalie-des-deux-kaesten-precisee-a-lecran`  Continuation du tick R08 precedent (commit 2835cf5b, prealable Wortlaut 174/175 
2. `R08|test14-planungs-assistent-porte-noms-et-motifs-confirmee`  Continuation du dossier R08 (commit 4873266d, K-0073) 
3. `R08|test16-auslastung-et-fuhrpark-signales-au-moment-de-la-saisie`  Continuation du dossier R08 (commit bb7be153, K-0076) 
4. `R08|n393-badge-arbzg-de-la-ligne-planifiee-et-pastille-mosaique-cle-non-normalisee`  Continuation du dossier R08 (commit e17e6257, K-0080) 
5. `R08|test16-ruhezeit-11h-confirmee-vraie-arbzgmap-et-mosaique-restent-muets`  Continuation du dossier R08 (commit edda3e12, K-0083) 
6. `R08|n400-baustelle-sans-jour-actif-repli-titles0-montag-carte-fantome`  RESERVE l.266 de RETEST-QUEUE.md (2 Baustellenkasten sous P-R08-BAUSTELLE, soupconnee ecriture concurrente depuis le 28.08 matin, K-0073) -- CONDITION DE SORTIE REMPLIE, DEFAUT REEL NOMME n4
7. `R08|test14-classement-probe-echoue-inconclusif-diagnostic-bloque-par-saturation-memoire-severe`  DIXIEME MAIN R08 (MESURE, sonnet, 28/29
8. `R08|n409-classement-par-qualification-exclut-au-lieu-de-reculer-sans-disparaitre`  RESERVE FERMEE (Wortlaut 30, ouverte K-0076, precisee K-0083) 

### R11 (13)

1. `R11|le-prealable-materiel-etait-faux-negatif-la-sonde-lisait-baustellenadr`  LE PREALABLE MATERIEL (R11-PREALABLE
2. `R11|la-bascule-positive-de-lancienete-branche-alter-du-radar-confirmee-a-lecran`  LES RESERVES l.180 ET l.221 (docs/TEST-ULTIME/RETEST-QUEUE.md) ET LA BRANCHE « alter » DE l.21 SONT TRANCHEES, PAR LE TEMPS SEUL — AUCUN GESTE METIER, AUCUNE FABRICATION. Le temoin natif P-T
3. `R11|la-boite-de-suppression-dun-article-dinventaire-ne-nomme-pas-sa-cible`  RETEST-QUEUE.md l.222 (mesuree le 22.08 en fermant le TEST 66, jamais nommee n<NNN> a ce moment-la — motif ecrit : « la racine de ce tick etait ailleurs ») REJOUEE CE TICK (MESURE, sonnet), 
4. `R11|test-61-umbuchung-a-vers-b-wortlaut-124-jouee-a-lecran-verte`  TEST 61 (UMBUCHUNG A -> B) joue a l ecran en PRODUCTION, profil Administrator, sur temoin natif 
5. `R11|test-60-qr-et-etiquettes-jouee-a-lecran-verte-clause-einzel-qr-en-reserve`  TEST 60 (QR ET ETIQUETTES) joue a l ecran en PRODUCTION, profil Administrator, sur temoin natif P-TEST40-Kegel (article Sonstiges, non serialise, 10 pieces / M-DAFD86)
6. `R11|test24-kein-material-erfasst-ne-separe-pas-ses-deux-causes-close-par-semis-et-lecture`  RETEST-QUEUE.md l.35 (TEST 24, P3, n°190) FERMEE : "Kein Material erfasst" ne separe pas ses deux causes, PROUVE a l'ecran et non plus suppose. LECTURE PURE D'ABORD : les 11 semaines reelles
7. `R11|test-24-a5-bord-quantite-zero-ausgabe-rueckgabe-jouee-a-lecran-verte`  RUBRIQUE A5 (LES BORDS), point quantite zero, joue a l ecran en PRODUCTION, profil Administrator, sur temoin natif P-TEST40-Kegel / P-R11-BAU (1 draussen, persistant depuis TEST 61 / K-0100)
8. `R11|rubrique-a1-droits-du-lieu-sur-material-qr-cinq-roles-jouee-a-lecran-verte`  RUBRIQUE A1 (LES DROITS DU LIEU) jouee a l ecran en PRODUCTION sur Material/Material-QR, avec les CINQ comptes de role reels crees le 28
9. `R11|rubrique-a2-chiffre-suivi-de-bout-en-bout-rendue-jouee-a-lecran-verte`  RUBRIQUE A2 (UN CHIFFRE SUIVI DE BOUT EN BOUT) jouee a l'ecran en PRODUCTION, profil master/Administrator, sur le temoin natif P-TEST40-Kegel / T12-C (le meme article deja etiquete au TEST 6
10. `R11|test-66-materiel-dune-schicht-annulee-et-cascade-wortlaut-124-jouee-a-lecran-verte`  TEST 66 (MATERIEL D'UNE SCHICHT ANNULEE ET RADARS) + Wortlaut 124 clauses B/C (la cascade qui agit) rejoues a l'ecran en PRODUCTION, profil Administrator, sur temoin natif P-R11-BAU (KW35, d
11. `R11|rubrique-a6-repetition-double-storno-et-f5-en-pleine-remise-jouees-a-lecran-vertes`  RUBRIQUE A6 (LA REPETITION) jouee a l ecran en PRODUCTION, profil master (compte de role DPAPI, jamais l identite de Wilfrid), sur le temoin P-A3-ZYKLUS-KABEL (cree K-0119) / P-R11-BAU (K-00
12. `R11|rubrique-a13-la-trace-journal-complet-qui-porte-motif-acteur-jouee-a-lecran-verte`  RUBRIQUE A13 (LA TRACE) jouee en LECTURE SEULE sur les deux temoins natifs les plus charges du dossier -- P-TEST40-Kegel (76 mouvements reels, TEST60/61/A2/A6 et leurs re-mesures) et P-A3-ZY
13. `R11|rubrique-a11-largent-lagerwert-fidele-a-bestand-x-preis-jouee-a-lecran-verte`  RUBRIQUE A11 (L'ARGENT), quatorzieme main R11 (MESURE, sonnet, 29

### R12 (8)

1. `R12|la-cascade-de-suppression-dun-vehicule-laisse-dokumente-orphelins`  docs/TEST-ULTIME/RETEST-QUEUE
2. `R12|test-73-fahrzeugpostfach-adac-versicherung-joue-et-vert-a-lecran`  TEST 73 (Fahrzeugpostfach, ADAC, Versicherung), REJOUÉ À L'ÉCRAN, VERT
3. `R12|test-70-tuev-wartung-echelons-confirme-vert-a-lecran`  TEST 70 (Flotte, TUEV, Wartung), REJOUE A L'ECRAN, VERT
4. `R12|toute-la-batterie-authentifiee-bloquee-session-maitre-absente-meme-cause-que-r01`  DOSSIER R12 (FUHRPARK) OUVERT, MAIS AUCUNE RUBRIQUE JOUABLE CE TICK 
5. `R12|a1-kraftstoff-fahrzeugpostfach-bouton-oeffnen-inerte-sous-fieldset-disabled-lecture-bloquee`  ADOPTION d'un arbre laisse par un worker mort (aucune trace au registre, fichiers non commités trouvés en tete de tick 
6. `R12|a1-kraftstoff-fieldset-disabled-bloque-la-lecture-du-fahrzeugpostfach`  RUBRIQUE A1 (LES DROITS DU LIEU), VOLET LECTURE KRAFTSTOFF-MANAGER SUR LES TROIS SURFACES DU TEST 73, JOUEE EN PRODUCTION
7. `R12|le-correctif-n406-n-etait-pas-en-production-le-build-servi-etait-celui-d-avant`  LE CORRECTIF DU DEFAUT n406 ETAIT COMMITTE MAIS PAS EN PRODUCTION — MESURE SUR L'OCTET SERVI, PAS SUR LE DEPOT
8. `R12|n409-neue-periode-juge-le-permis-a-aujourdhui-jamais-a-la-date-von-de-la-periode`  DEFAUT n409, OUVERT. ADOPTION d'une sonde de MESURE (scripts/v10/oeil/r12-a5-permis-expire-pendant-periode-probe.mjs) laissee par un tick mort (script deja committe une fois avec un echec de

### SCHIRM (1)

1. `schirm|cadre-proben-process-exit-tue-le-lauf`  SCHIRM MOURAIT AVANT D AVOIR MESURE, DEPUIS UNE JOURNEE

## Les defauts encore en file (74)

### HORS REVIER (1)

1. `outil|garde-migrations`  l'outil garde-migrations sort rouge (exit 1)

### OEIL (1)

1. `oeil|axe-des-themes-inerte-trois-cellules-doubles`  n°424 — L AXE DES THEMES DE L OEIL ETAIT INERTE 

### Outillage du moteur (14)

1. `schirm|anmeldung-formular`  la sonde anmeldung-formular est ROUGE en production
2. `schirm|lohn-ohne-sitzung`  la sonde lohn-ohne-sitzung est ROUGE en production
3. `porte|2026-08-28`  la Porte est ROUGE au rejeu de cadence
4. `schirm|lohn-a1-freigabe-gesperrt`  la sonde lohn-a1-freigabe-gesperrt est ROUGE en production
5. `moteur|schleuse-mess-verrou-juge-par-son-age-jamais-par-son-pid`  DEFAUT NEUF n397 — LA FENETRE DE MESURE A LAISSE DEUX PORTES TOURNER EN MEME TEMPS, CHACUNE CROYANT LA TENIR SEULE
6. `oeil|ecart-de-pixels-flottant-jamais-la-meme-cellule`  L ECART DE PIXELS DE L OEIL SE DEPLACE D UN LAUF A L AUTRE — donc il ne mesure pas une regression, il mesure du bruit
7. `oeil|rectification-le-flottement-n-est-pas-du-bruit-d-instrument`  RECTIFICATION DE MON PROPRE CONSTAT (Claude, 28
8. `porte|rouge-fantome-quand-un-autre-worker-ecrit-pendant-le-lauf`  LA PORTE REND DES ROUGES FANTOMES QUAND ELLE TOURNE PENDANT QU UN AUTRE WORKER ECRIT DANS LE MEME ARBRE
9. `porte|les-scripts-jetables-des-workers-cassent-le-lint`  DEUXIEME ROUGE FANTOME, MEME FAMILLE QUE LE PREMIER
10. `moteur|le-decoupage-188-ne-produit-pas-son-effet-sur-K-0074`  LE WORTLAUT 188 EST ECRIT, RECU, ET SANS EFFET (mesure du 29
11. `porte|deux-portes-concurrentes-sur-le-meme-arbre`  DEUX PROCESSUS porte.mjs VIVANTS EN MEME TEMPS, mesure le 29.08 a 02h08 : pid 24532 (ne 01:56) et pid 7964 (ne 02:01). L ecluse MESS empeche le POOL d ecrire pendant qu une Porte mesure, mai
12. `moteur|la-boucle-de-surveillance-se-fige-le-timeout-mord-3h-trop-tard`  LE TIMEOUT DE 75 MIN A MIS 3 H 26 A MORDRE (mesure du 29
13. `moteur|retrait-du-constat-boucle-figee-la-machine-etait-eteinte`  RETRAIT PAR SON AUTEUR DU CONSTAT « la boucle de surveillance se fige » (depose quelques minutes plus tot le 29
14. `porte|2026-08-29`  la Porte est ROUGE au rejeu de cadence

### R01 (9)

1. `schirm|netzwerk-ohne-sitzung`  la sonde netzwerk-ohne-sitzung est ROUGE en production
2. `R01|transversal-du-lieu-concurrence-konditionen-jouee-verte-optimistic-concurrency-tient`  ADOPTION D UN TICK R01 MORT, PUIS IV
3. `R01|a1-matrice-roles-ecrit-cloture-lohn-lecture-seule-einsatzleiter-vertes-a-lecran`  A1 (LES DROITS DU LIEU) — la moitie ECRITURE/CLOTURE de la matrice des roles, jouee a l ecran en PRODUCTION, en complement de rollen-probe
4. `R01|a1-matrice-complete-master-chefin-verwaltung-vertes-a-lecran`  A1 (LES DROITS DU LIEU) — LA MATRICE ACHEVEE 
5. `R01|a1-lohn-freigabe-verrouillee-documents-bandeau-et-refus-decriture-verte-a-lecran`  A1 (LES DROITS DU LIEU) — LA LOHN-FREIGABE VERROUILLEE PAR LES DOCUMENTS, MESUREE ET VERTE (26/26)
6. `R01|a1-volet-reseau-ecriture-refusee-par-ecran-et-par-base-verte`  A1 (LES DROITS DU LIEU) — LE VOLET RÉSEAU, JOUÉ ET VERT (8/8, deux fois de suite en PRODUCTION)
7. `R01|n404-ausstand-ne-distingue-pas-session-morte-de-hors-ligne-renvoi-silencieux`  DEFAUT n404, OUVERT -- LA FILE HORS LIGNE RENVOIE AUSSI CE QU'ELLE AURAIT DU LAISSER MORT
8. `R01|transversal-du-lieu-integrite-suppression-regle-pendant-export-jouee-verte-a-lecran`  IV. LE TRANSVERSAL DU LIEU (INTEGRITE), premier item -- "supprimer une regle pendant qu'un export tourne" -- JOUE ET VERT en production, sonde neuve et committee scripts/v10/schirm/proben/lo
9. `R01|n404-test339-kette14-le-renvoi-sans-reconfirmation-est-code-en-dur-comme-attendu`  n404 (K-0169), COMPLEMENT DE MESURE -- LE BANC n339 N'EST PAS SILENCIEUX SUR CE CHEMIN, IL AFFIRME LE CONTRAIRE DE CE QUE n404 DEMANDE

### R07 (8)

1. `R07-A6|double-depot-n401-et-double-bascule-pflicht-n402-deux-races-decriture-nommees`  TEST 38 A6 (LA REPETITION) JOUE EN PRODUCTION, contournement DPAPI ephemere (compte de role master, meme mecanisme que K-0142/K-0143 -- la session profil-R07/MAITRE reste morte, reconfirme p
2. `R07-A1|qui-voit-le-medical-ecran-correct-reseau-ouvert-n403`  TEST 38/39 A1 (LES DROITS DU LIEU) JOUE EN PRODUCTION, deux comptes de role distincts (kraftstoff, verwaltung), deux navigateurs separes, deux volets (ECRAN et RESEAU)
3. `R07|a7-panne-401-lecriture-en-echec-401-se-valide-seule-au-retour-sans-confirmation`  RUBRIQUE A7 (LA PANNE) DE R07, JOUEE EN PRODUCTION (28
4. `R07-A13|creation-et-bascule-pflicht-dun-dokumenttyp-necrivent-aucune-ligne-au-journal`  RUBRIQUE A13 (LA TRACE) DE R07, JOUEE EN PRODUCTION (role master, type jetable P-R07-A13-TRACE-PFLICHTTYP, cree puis supprime)
5. `R07-A13|psa-artikel-et-bestellung-necrivent-aucune-ligne-au-journal`  RUBRIQUE A13 (LA TRACE) DE R07, VOLET TEST 39 (Schulungen, PSA), JOUEE EN PRODUCTION (role master, pilote officiel fahrer
6. `R07|n419-collision-de-numero-avec-r12-k-0256-et-r11-k-0257-renomme-n421`  COLLISION DE NUMERO DE DEFAUT, meme cause que K-0262 (concurrence de ticks MESURE sur le meme arbre partage, 29
7. `R07-A5|gruppenschulung-alle-ne-verrouille-personne-a-la-planification`  TREIZIEME MAIN R07, TEST 39 A5 (LES BORDS, jamais joue jusqu'ici, K-0263/K-0265) JOUEE EN PRODUCTION (role master, pilote officiel fahrer
8. `R07-A10|fahrer-ecran-rechargement-force-sur-splash-mort-et-rejeu-k-0090-reconfirme-vert`  ADOPTION d'un tick de jugement mort (arbre non committe, trouve a l'ouverture du tick R11 suivant) 

### R08 (10)

1. `R08|test13x24-semaine-a-cheval-nouvel-an-creee-depuis-ubersicht-et-copiee-vide-confirmee`  Continuation du dossier R08 (dernier K-0089) 
2. `R08|test-23-team-vom-vortag-etalon-n189-confirme-sur-sol-p-frais`  TEST 23 (TEAM VOM VORTAG) joue a l'ecran en PRODUCTION, profil master, sur sol 100% P-* (PREREQUIS du dossier R08 respecte 
3. `R08|test15-adresse-baustelle-comblee-mais-desaccord-unterkunft-kraftstoff-non-explique`  Continuation du dossier R08 (commit 021dd190, sonde orpheline r08-test15-adressen-matrix-probe
4. `R08|blockade-session-maitre-heritee-de-r01-aucun-ecran-authentifie-jouable`  TENTATIVE DE CONTINUATION DU DOSSIER R08 (WOCHENPLAN/PORTE D'ECRITURE) -- BLOQUEE AVANT TOUT GESTE PAR LA BLOCKADE DE SESSION HERITEE DE R01 (K-0133 A K-0136, CE MEME 28
5. `R08|n399-adresse-baustelle-invisible-au-calcul-km-unterkunft-malgre-carnet-partage`  TEST 15 (Adressen und Entfernungs-Matrix), CONTINUATION DE K-0121 -- CONDITION DE SORTIE REMPLIE, DEFAUT REEL NOMME n399
6. `R08|test38-a6-repetition-probe-heritee-defectueuse-nettoyage-production-termine`  Adoption d'un tick MESURE mort 
7. `R08|n400-corrige-et-committe-mais-jamais-deploye-la-porte-perd-p1-contre-les-fichiers-temporaires-des-workers-paralleles`  PART RESTANTE DEPOSEE (Wortlaut 188 
8. `R08|n412-ancre-du-futur-wochen-uebersicht-plan-index-derape-jusqu-en-2078`  TEST 22 (planification longue duree), volet reste "semaines a cheval sur deux mois" 
9. `R08|n422-la-pose-dun-nom-nest-jamais-journalisee-au-verlauf-confirme-a-lecran`  CONFIRMATION A L'ECRAN de K-0259 (mesure de code seule, tick precedent) -- rubrique A13 (LA TRACE)
10. `R08|n423-la-frappe-caractere-par-caractere-dun-nom-valide-est-refusee-et-le-champ-se-reinitialise`  DEFAUT NOUVEAU, decouvert en marge de la mesure A13 ci-dessus (n422), sur le MEME champ GEMELDET ALS (entree 171, la porte du planning)

### R11 (4)

1. `R11|le-plafond-draussen-nest-averti-quapres-le-clic-sur-la-rueckgabe-directe`  Rubrique A5 (LES BORDS) du dossier R11, cas « rendre plus que sorti » (deja cite au dossier via n311/n312, mais ceux-la portent sur la porte UEBERGABE — confirmation Mitarbeiter, compte bloq
2. `R11|rubrique-a3-cycle-de-vie-cree-et-inventorie-jouee-a-lecran-verte`  RUBRIQUE A3 (LE CYCLE DE VIE) jouee a l'ecran en PRODUCTION, profil master/Administrator, sur un temoin P-* NEUF cree pour l'occasion 
3. `R11|la-croix-de-fermeture-m-x-des-modales-fait-27x26-sous-le-seuil-de-44px-partout-dans-lapp`  RUBRIQUE A9 (L'ECRAN) et A7 (LA PANNE), sonde scripts/v10/tmp/r11-a9-scan-daumen-kamera-probe
4. `R11|le-rueckgabe-radar-de-bestand-und-radar-et-rueckgaben-offen-de-material-qr-divergent-au-meme-instant-heute-fige-a-minuit-vs-new-date-live`  DEUXIEME PASSAGE SEC (re-verification immobile de la batterie R11) 

### R12 (22)

1. `R12|test-72-uebergabe-protokolle-cycle-complet-refus-et-upload-papier-verts-a-lecran`  TEST 72 (Übergabe-Protokolle) JOUÉ ET VERT sur P-R12-PROTOKOLL, en PRODUCTION (profil master, puppeteer-core headless)
2. `R12|test-74-ereignisse-kfz-kosten-fahrten-je-fahrzeug-joue-et-vert-a-lecran`  TEST 74 (Ereignisse, Kfz-Kosten, Fahrten je Fahrzeug) joue A L ECRAN EN PRODUCTION (profil master, fahrer/probe puppeteer-core headless)
3. `R12|l219-l232-l233-reroutees-vers-r11-et-r13-loi-anti-simplification`  Trois lignes RESERVE de ZUTEILUNG
4. `R12|l238-volet-kraftstoff-anfrage-injouable-aucun-compte-mitarbeiter-test`  RETEST-QUEUE.md l.238 ("la Fahrgemeinschaft et la Kraftstoff-Anfrage n ont pas pu etre mesurees pour le TUEV expire") demande, pour son volet Kraftstoff, l ouverture du profil Kraftstoff ave
5. `R12|a1-matrice-des-roles-fuhrpark-fuhrpark-ecrit-kraftstoff-et-einsatzleiter-lecture-seule`  Rubrique A1 ("la matrice des roles") jouee a l'ecran en production pour la premiere fois sur R12
6. `R12|test-71-porte-sofort-permis-abgelaufen-etalon-n332-non-regression-vert-a-lecran`  TEST 71 (Auto <-> Mitarbeiter, Fuehrerscheine), la porte SOFORT avec un permis ABGELAUFEN (l'autre moitie du Wortlaut 170, l'absent refuse comme le perime -- le cote absent deja prouve K-009
7. `R12|test-71-porte-neue-periode-permis-absent-daniel-hebinger-verte-jamais-enregistree`  ADOPTION d'un fait deja joue et committe (commit b0db838f, 28
8. `R12|test-71-porte-neue-periode-permis-abgelaufen-etalon-n332-verte-a-lecran`  TEST 71 (Auto <-> Mitarbeiter, Fuehrerscheine), la porte NEUE PERIODE (von-bis, periodeSpeichern, FuhrparkBereich
9. `R12|test-71-porte-protokoll-uebernahme-permis-abgelaufen-verte-a-lecran`  TEST 71 (Auto <-> Mitarbeiter, Fuehrerscheine), la TROISIEME porte du Wortlaut 170 (Protokoll/Uebernahme, protokollAnlegen, repository
10. `R12|a2-un-chiffre-suivi-de-bout-en-bout-p-r12-protokoll-verte-a-lecran`  RUBRIQUE A2 (UN CHIFFRE SUIVI DE BOUT EN BOUT, dossier R12 III) jouee A L ECRAN en production, VERTE
11. `R12|a6-double-zuordnung-concurrente-le-perdant-recoit-le-meme-toast-de-succes-que-le-gagnant`  RUBRIQUE A6 (LA REPETITION), VOLET "DOUBLE ZUORDNUNG", JOUEE EN PRODUCTION — DEUX SESSIONS SEPAREES (deux contextes navigateur distincts, donc deux files sSeriell distinctes en memoire, prof
12. `R12|a5-permis-expire-pendant-periode-tentative-bloquee-saturation-machine`  TENTATIVE DE JOUER LA RUBRIQUE A5 (LES BORDS), VOLET "UN PERMIS QUI EXPIRE LE JOUR DE LA SCHICHT" (frontiere de la date jugee, entree 170 et A12 du dossier R12)
13. `R12|a5-neue-periode-acceptee-avec-permis-deja-expire-au-debut-de-la-periode-demandee`  RUBRIQUE A5 (LES BORDS), VOLET "UN PERMIS QUI EXPIRE LE JOUR DE LA SCHICHT" (dossier R12 section III
14. `R12|n406-repare-en-production-et-test-73-non-regresse-differentiel-des-deux-roles-a-lecran`  OUVERTURE DU DOSSIER K-0074 POUR LE CLORE, ET CLOTURE OBTENUE
15. `R12|l236-protokolle-orphelin-cascade-suppression-confirme-clos-a-lecran`  RUBRIQUE A10 (ORPHELINS ET CASCADES) / A3 (LE CYCLE DE VIE), dossier R12, RETEST-QUEUE
16. `R12|a11-kostenmodell-remontees-aus-den-abteilungen-omet-les-couts-fuhrpark`  RUBRIQUE A11 (L'ARGENT), dossier R12 III 
17. `R12|a11-kosten-zuordnung-quellelabel-attribue-toujours-verwaltung-aux-couts-fuhrpark`  MEME RUBRIQUE A11, MEME SONDE, DEUXIEME SURFACE 
18. `R12|a7-upload-papier-protokoll-hors-ligne-carte-fantome-binaire-perdu-sans-le-dire`  RUBRIQUE A7 (LA PANNE) du dossier R12, laissee 'ENTIEREMENT NUE' par K-0216 -- premiere mesure avec simulation reseau reelle (page
19. `R12|a13-la-trace-repris-edite-supprime-une-zuordnung-ne-laisse-aucune-marque-au-dela-de-lassignation`  RUBRIQUE A13 (LA TRACE) du dossier R12 
20. `R12|a3-vehicule-werkstatt-assigne-a-un-conducteur-sans-aucun-avertissement`  RUBRIQUE A3 (LE CYCLE DE VIE) du dossier R12, volet 'en panne'
21. `R12|a6-double-protokoll-deux-clics-synchrones-deux-protokolle-crees-meme-uebernahme`  RUBRIQUE A6 (LA REPETITION) du dossier R12, volet "le double protocole" (§III A6 
22. `R12|n419-collision-de-numero-avec-r11-k-0257-renomme-n420`  COLLISION DE NUMERO DE DEFAUT, entre deux ticks MESURE concurrents ecrivant dans le MEME arbre partage au meme moment (29

### SCHIRM (5)

1. `schirm|chrome-handy-daumen`  la sonde chrome-handy-daumen est ROUGE en production, au P7 de la Porte du 29
2. `schirm|lohn-a10-zuschlagregel-loeschen`  la sonde lohn-a10-zuschlagregel-loeschen est ROUGE en production, au P7 de la Porte du 29
3. `schirm|lohn-funktionszusatz-je-mann`  la sonde lohn-funktionszusatz-je-mann est ROUGE en production, au P7 de la Porte du 29
4. `schirm|lohn-panne`  la sonde lohn-panne est ROUGE en production, au P7 de la Porte du 29
5. `schirm|lohn-poids-population`  la sonde lohn-poids-population est ROUGE en production, au P7 de la Porte du 29
