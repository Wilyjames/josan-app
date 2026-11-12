# SIM5 · ÉCRANS MANQUANTS (relevé en lecture seule, 22.10.2026)

Ordre de le propriétaire (CONSIGNES-SIM5.md:272, 23.10 00 h) : « tout les ecrans manquant doivent etre construit et tester ».
Un blanc de ce type se ferme par l'écran construit **et relu à l'écran**, ou par un mot de le propriétaire qui le retire du Soll — jamais par « non implémenté ».

`D` = `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21`. Toutes les lectures sont faites par `git show` après `git fetch`. Têtes lues :
kampagne `92f40c023`, integration `1c310595e`, couverture-wortlaut `3d823422d`, kap-ma `479d65b5c`, kap-15-kraftstoff `bc66ec23b`, kap-14-material `c03bc5104`, kap-21-qm `9fb1f9715`, kap-06-planung `6a1295e59`, kap-lohn `15f839412`, kap-ln `c79d1eb6d`, kap-11-fuhrpark `12bbcfbe4`, kap-12-unterkunft `e66d253d1`, kap-13-fahrgemeinschaft `1e0b49fa0`.

## Avertissements sur les sources (à lire avant la table)

1. **Toutes les sources demandées étaient lisibles.** Aucune n'est absente.
2. **Chemin de la couverture du Wortlaut** : le fichier n'est pas sous `D/RUN/`. Il est à `origin/sim5/couverture-wortlaut:D/COUVERTURE-WORTLAUT.md` (et `.json` à côté).
3. **La liste des 24 trous ne correspond plus exactement à ce fichier.** La version présente sur la branche (écrite le 2026-10-22T17:26Z) compte **26** trous, soit 3 AUCUNE_PREUVE_DU_TOUT et 23 MODULE_HORS_TRAIN (COUVERTURE-WORTLAUT.md:56-88).
   - Les clauses **32, 143 et 144** de la liste des 24 n'y sont plus des trous : 32 et 144 sont classées NON_LOCALISABLE_TRONC_COMMUN (l.113 et l.225), 143 est classée CANDIDATES_MESUREES (l.224).
   - À l'inverse, **192, 193, 200, 203 et 217** y figurent comme MODULE_HORS_TRAIN alors qu'elles sont absentes de la liste des 24.
   - Je traite la liste des 24 comme demandé. Les cinq autres sont signalées au coordinateur dans la partie C.
4. **BLANCS.jsonl n'existe pas seulement sur kampagne.** La branche kampagne en porte 27 entrées, mais chaque branche kap-* et integration a le sien.
   - J'ai balayé les 104 identifiants uniques réunis.
   - Une entrée ne vient d'une autre branche que lorsque la branche est citée dans la référence.
5. **ROUTAGE.jsonl** (integration, 71 entrées) : une seule entrée désigne un écran ou une fonction qui manque, la l.61. Les autres signalent des défauts d'écrans existants : i18n, 375 px, gardes, verrous ou questions de doctrine. Elles sont écartées et listées dans la partie C.
6. **ist/ et etat/** : j'ai lu 72 blobs uniques sur kampagne et sur les 11 branches kap-*.

## Comptes

**Table A (manques à construire) : 14 lignes.**

| Ligne preneuse | Lignes A |
|---|---|
| O6 | 8 (A2, A3, A5, A6, A7, A8, A9, A11) |
| O1 | 3 (A4, A12, A13) |
| Istzeiten | 1 (A1) |
| O4 | 1 (A10) |
| coordinateur (§9) | 1 (A14) |

| Train visé | Lignes A |
|---|---|
| train 3 | 14 |
| train 2 | 0 |

Aucun manque n'est livré comme un « module isolé déjà prêt ». Les trois droits (A5 à A7) peuvent passer en train 2 si roles.js suffit à lui seul (CONSIGNES-SIM5.md:284 et :288).

**Table B (les 24 trous du Wortlaut, verdict) :**

| Verdict | Clauses |
|---|---|
| Écran ou fonction absent selon la source | **3** (523 ③, 525, 554 ①), déjà comptés dans la table A (A8, A9/A10, A11) |
| Non mesuré, code présent selon la couverture | **17** |
| Pas un manque d'écran selon la source | **4** (32, 144, 522, et 244 pour le profil qm) |

## A. Table des ÉCRANS MANQUANTS

| # | Chapitre / instance | Ce qui manque (écran, bouton, fonction) | Texte source (citation courte + référence) | Source du constat | Ligne preneuse | Train visé | Ligne de mesure qui le teste |
|---|---|---|---|---|---|---|---|
| A1 | Paie, ordre PAIE 1 (hors étape du Soll) | Réglage **manuel de l'AZK par le Lohnmanager** : ligne de correction motivée, visible, journalisée au Verlauf, sans jamais effacer l'historique. **NB (ma lecture de code) :** `origin/sim5/integration:src/modules/lohn/components/NachweisTab.jsx:137-177` porte déjà une correction à la main de l'« AZK Vormonat » (Verlauf `azk_korrektur`, auteur et date). La preuve à l'écran doit dire si c'est ce que le propriétaire demande, ou si l'accès ou le motif manquent. | « le lohnmanager peut pouvoir einstellen le Azk manuellement » (kampagne `D/CONSIGNES-SIM5.md:291`) ; répartition à l.295 | Ordre de le propriétaire §0 bis 23 h ; `D/COORDINATION.md:1830` (kampagne) : « — (fonction à construire) », ABW-LOHN-AZK-MANUELL-01 | Istzeiten (`sim5/feature-istzeiten-zentral`) | train 3 | train Lohn (p-rolle-lohn) |
| A2 | Ch. 15 Kraftstoff, règle KRAFTSTOFF 4 | **Détection et signal d'un Doppelbeleg** (Tankbeleg en double) : badge et motif nommé (« Doppel : même Beleg que celui du … »), rien n'est supprimé en silence, un faux doublon se garde avec son motif. Le critère est à écrire dans le concept. | « l application doit avoir un systeme pour reconnaitre les doppelbeleg.. si un tankbeleg est doppel ca doit signaler » (`D/CONSIGNES-SIM5.md:278`) | Ordre de le propriétaire 23 h 50 ; `D/COORDINATION.md:1844` (ABW-KRAFTSTOFF-DOPPELBELEG-01) | O6 | train 3 (module kraftstoff, pas prêt) | train Kraftstoff (p-rolle-kraftstoff), créneau 9 : deux Belege identiques |
| A3 | Ch. 15 Kraftstoff, Tankanfrage, règle KRAFTSTOFF 3 | **Proposition du Treffpunkt du chantier** dans la Tankanfrage, à reprendre d'un geste (« Treffpunkt übernehmen ») et modifiable. **NB (mon `git grep`) :** zéro occurrence de « treffpunkt » dans `src/modules/kraftstoff` sur integration comme sur korrektur-o6. | « ca doit proposer le treffpunkt qui est lier au chantier » (`D/CONSIGNES-SIM5.md:280`) | Ordre de le propriétaire 23 h 45 ; `D/COORDINATION.md:1836` (ABW-KRAFTSTOFF-TREFFPUNKT-01) ; kap-15-kraftstoff `D/etat/TRAIN-Kraftstoff.json:134-135` (« fonction ABSENTE = BLANC à construire ») | O6 | train 3 (pas prêt) | train Kraftstoff, créneau 9 |
| A4 | Fiche ou Schicht du Mitarbeiter (KW45) | **SAP-Nummer et Share-ID** sur la fiche d'information du MA (SchichtDetail / fiche de la Schicht) : deux lignes nommées, en lecture seule, vides si le plan ne les porte pas, avec les libellés dans cinq langues. | « le sap nummer et le share id doivent se retrouver sur la fiche d info de chaque mitarbeiter » (`D/CONSIGNES-SIM5.md:276`) | Ordre de le propriétaire 23 h 55 (ABW-MA-SAP-SHARE-01 ou blanc à construire, à prouver d'abord) | O1 | train 3 (App.jsx / SchichtDetail) | S1-ma (p-sim5-m0x), sur une Schicht KW45 dont S1-planung a posé SAP-Nr. et Share-ID |
| A5 | Droits, profil QM | **Accès du profil QM** (lecture) aux Tankanfragen/Tankbelege et aux demandes d'Urlaub : entrées de menu, matrice roles.js, portes torWache des deux domaines. Un geste non prévu doit être refusé avec motif. | « le profil QM doit avoir acces au anfrage de tank et aux urlaub » (`D/CONSIGNES-SIM5.md:288`) ; attribution l.284 | Ordre de le propriétaire 23 h 20 ; `D/COORDINATION.md:1833` | O6 (périmètre étendu à roles.js, CONSIGNES:284) | train 3 (train 2 si roles.js seul suffit, CONSIGNES:284/288) | train QM (p-rolle-qm) |
| A6 | Droits, profil Einsatzleiter | **Lecture des Stammdaten** par l'Einsatzleiter (fiches MA, Kunden, Baustellen, catalogue des fonctions), toute écriture refusée avec motif | « le einsatzleiter doit pouvoir voir les stammdaten » (`D/CONSIGNES-SIM5.md:286`) | Ordre de le propriétaire 23 h 25 ; `D/COORDINATION.md:1833` | O6 (même lot roles.js) | train 3 (2 si roles.js seul) | S1-planung (p-rolle-einsatzleiter) |
| A7 | Droits, profil Einsatzleiter | **Lecture du domaine Unterkunft** par l'Einsatzleiter (logements, affectations, mouvements), sans écriture | « il doit aussi voir les unterkunft » (`D/CONSIGNES-SIM5.md:282`) | Ordre de le propriétaire 23 h 30 ; `D/COORDINATION.md:1833` | O6 (même lot roles.js) | train 3 (2 si roles.js seul) | train Unterkunft + S1-planung (CONSIGNES:282) |
| A8 | Wortlaut 523, volet ③ (et archive figée du ①) | Un **Kraftstoffpostfach** distinct (demandes Tankgeld, Belege à valider, alertes, semaines archivées), côté Leitstand et côté MA, plus **l'archive figée d'une semaine passée**. Le volet ① (table par semaine) existe déjà, c'est VerbrauchWoche.jsx. Le volet ② (Verbrauch par véhicule aux 100 km) n'est examiné par aucune source. | « ET IL Y A UN KRAFTSTOFFPOSTFACH » (`docs/ANFORDERUNGEN-WORTLAUT.md:9429-9432`, clause 523) | Couverture AUCUNE_PREUVE_DU_TOUT (`D/COUVERTURE-WORTLAUT.md:58` et `:592`, couverture-wortlaut) ; kap-15-kraftstoff `D/etat/TRAIN-Kraftstoff.json:56` (« Rien trouve en code sur un Kraftstoffpostfach distinct (volet ③) ni sur l'archivage FIGE ») | O6 | train 3 (pas prêt) | train Kraftstoff (Leitstand) ; côté MA : S1-ma |
| A9 | Wortlaut 525, volet location | **La location de matériel dans l'app** : aucun geste, ancre ni bouton de location | « LE MATÉRIEL LOUÉ SE FAIT DANS L'APP » (`docs/ANFORDERUNGEN-WORTLAUT.md:9454`, clause 525) | Couverture AUCUNE_PREUVE_DU_TOUT (`D/COUVERTURE-WORTLAUT.md:59` et `:593`) ; kap-14-material `D/etat/TRAIN-material.json:14` et `:118` (grep négatif sur miete/vermiet/leihen/ausleih) ; kap-ma `D/ist/demandes-ma.json:532` (« Vraie dette probable ») | O6 (material, X04) | train 3 (pas prêt) | train Material (p-rolle-material, créneau 6, `chap14-creneau6-23h30.mjs`) |
| A10 | Wortlaut 525, volet Postfach par profil | **Un Postfach par profil** (Material, Lohn, Unterkunft, Kraftstoff…), en extension du Datencenter. Aujourd'hui « Postfach » n'existe que côté Dispo, Verwaltung et LN. | « CHAQUE PROFIL A SON POSTFACH (…) CES POSTFÄCHER SONT LES EXTENSIONS DU DATENCENTER » (`docs/ANFORDERUNGEN-WORTLAUT.md:9454-9457`) | Mêmes sources que A9 ; kap-ma `D/ist/demandes-ma.json:532` (« Postfach n apparait QUE dans des composants Dispo/Verwaltung/LN ») | O4 (datencenter et dateien ; O6 pour les Postfächer de ses modules) | train 3 | S1-ma (côté MA, `wortlaut-32-525-554-balayage.mjs`) et chaque train de profil (Material, Lohn, Unterkunft, Kraftstoff) |
| A11 | Wortlaut 554, volet ① | **Statut du matériel du jour et unité** sur chaque ligne de matériel de la Schicht du MA (onglet Heute). Les fonctions materialAusPlan, nachweisMaterial et materialStatusAmTag ne sont appelées que côté Dispo/LN. Le volet ② (renommage) est mesuré au moteur par S4 (`D/ist/bascule-554-sigles.json`). | « LA SCHICHT DU MITARBEITER DIT LE STATUT DU MATÉRIEL DU JOUR ET SON UNITÉ » (`docs/ANFORDERUNGEN-WORTLAUT.md:9627`) | Couverture AUCUNE_PREUVE_DU_TOUT (`D/COUVERTURE-WORTLAUT.md:60` et `:617`) ; kap-ma `D/ist/demandes-ma.json:539` (« Vraie dette probable : l onglet Heute du salarie (…) ne montre aujourd hui ni statut ni unite ») | O1 (écran Schicht du MA) | train 3 (App.jsx) | S1-ma (M01..M05, `wortlaut-32-525-554-balayage.mjs`) |
| A12 | Ch. 11 Fuhrpark, S054/S056-M03 (SIM5-VB, protocole papier) | Un **champ « Fahrer » au dépôt d'un Übergabeprotokoll papier** : aucun écran ne permet de nommer un conducteur qui n'est pas le conducteur courant. Conséquence mesurée : M03 n'a aucun véhicule « bei mir », donc pas de bouton « Panne melden ». | « un protocole PAPIER depose pour un conducteur qui n'est PAS le conducteur courant n'a aucun moyen de le nommer : aucun ecran ne le demande » (integration `D/ROUTAGE.jsonl:61`) | ROUTAGE l.61 (ABW-FUHRPARK-03, 2e instance, « QUESTION OUVERTE ») ; kap-ma `D/ist/demandes-ma.json:425` (S056-M03 : « pas de bouton Panne melden sur son ecran ») | O6 (FuhrparkBereich.jsx / FahrzeugPostfach) | train 3 (pas prêt, la question est ouverte) | train Fuhrpark (p-rolle-fuhrpark) + S1-ma (p-sim5-m03) |
| A13 | Ch. 29, S141-M01..M05 | La **recherche ou le lien côté salarié** pour reprendre un chantier et une personne. Aucune fonction de recherche n'existe dans les composants ma-* ; la seule est `stammdaten.mitarbeiter-suche`, côté Verwaltung. **Ambigu :** la piste `src/lib/globalSuche.js` n'a pas été lue par la source. | « Tous les profils → menu, recherche, favoris et liens » (kampagne `D/paket/02-SOLL-144-ETAPES.json#S141.source.entry_exact`) | kap-ma `D/etat/S1-MA.json:118-120` (lot_13_s141) | O1 (coque MA) | train 3 | S1-ma (`x141-menu-recherche-lien.mjs`, à écrire, `D/etat/S1-MA.json:93`) |
| A14 | Ch. 21, Baustellen-Checkliste (ajout de le propriétaire du 14 h 45) | **Cocher chaque point de la Checkliste** : la case `.ckl-box` n'a aucun gestionnaire. La ligne QM l'a classée NOT_APPLICABLE « par conception ». Selon la règle du 00 h, ce cas ne se ferme pas ainsi : il faut un mot de le propriétaire qui le retire du Soll, sinon il faut le construire. | « s'ajoutent (…) la Baustellen-Checkliste » (`D/CONSIGNES-SIM5.md:335`) ; « N'EXISTE PAS par conception (…) a confirmer a le propriétaire plutot qu'a corriger » | kap-21-qm `D/etat/TRAIN-QM.json:20` | coordinateur (§9) (phasec = O3, inactive) | train 3 | train QM (p-rolle-qm) |

## B. Les 24 trous du Wortlaut : absent ou seulement non mesuré

Source du verdict : `origin/sim5/couverture-wortlaut:D/COUVERTURE-WORTLAUT.md`. Ses deux verdicts se lisent ainsi :
- **AUCUNE_PREUVE_DU_TOUT** : aucune citation au code, une « vraie dette ».
- **MODULE_HORS_TRAIN** : la clause est citée dans un module réel, aucun train ne la mesure. Selon la source, c'est **non mesuré, pas absent**.

Texte des clauses : `docs/ANFORDERUNGEN-WORTLAUT.md` (kampagne), au numéro de ligne cité.

| Clause (Wortlaut l.) | Texte (début) | Verdict de la couverture (l.) | Absent ou non mesuré (selon la source) | Ligne preneuse | Train | Ligne de mesure prévue |
|---|---|---|---|---|---|---|
| 523 (9429) | KRAFTSTOFF A UN DOSSIER PAR MITARBEITER… ET UN KRAFTSTOFFPOSTFACH | AUCUNE_PREUVE (58) | **③ absent** (voir A8) ; ① existe (VerbrauchWoche) ; ② non examiné | O6 | 3 | train Kraftstoff |
| 525 (9454) | LE MATÉRIEL LOUÉ SE FAIT DANS L'APP ; CHAQUE PROFIL A SON POSTFACH | AUCUNE_PREUVE (59) | **absent probable** au code, confirmation à l'écran à faire (A9, A10) | O6 / O4 | 3 | train Material, S1-ma |
| 554 (9627) | LA SCHICHT DU MITARBEITER DIT LE STATUT DU MATÉRIEL… | AUCUNE_PREUVE (60) | **① absent probable** au code (A11) ; ② mesuré au moteur | O1 | 3 | S1-ma |
| 20 (276) | DATENCENTER DYNAMIQUE et SYNCHRONE | MODULE_HORS_TRAIN (66), datencenter | non mesuré | O4 | 3 | S1-bureau, verwaltung (`D/etat/S1.json:181`, kampagne) |
| 22 (291) | DATENCENTER : document VISIONNABLE, SUPPRIMABLE, MODIFIABLE | MODULE_HORS_TRAIN (67) | non mesuré | O4 | 3 | S1-bureau (`etat/S1.json:182`) |
| 26 (337) | RÉPARTITION DES COÛTS — UN PANNEAU QUI LA RÈGLE | MODULE_HORS_TRAIN (68), statistik | non mesuré | coordinateur (§9) (O5) | 3 | train LN+Statistik, S123 (`kap-ln D/etat/TRAIN-LN.json:26`) |
| 27 (350) | PSA & KLEIDUNG : INVENTAIRE DES COÛTS | MODULE_HORS_TRAIN (69), statistik, verwaltung | non mesuré | coordinateur (§9) (O5) ; O4 pour le volet verwaltung | 3 | train LN+Statistik, S124 (`TRAIN-LN.json:26`) |
| 31 (382) | UN JUSTIFICATIF DÉPOSÉ PORTE SA BAUSTELLE | MODULE_HORS_TRAIN (70), dateien | non mesuré ; **aucune ligne de mesure attribuée** (S1 : « hors perimetre note seule », `etat/S1.json:203`) | O4 | 3 | à attribuer : train Kraftstoff + train LN |
| 32 (394) | LA LEISTUNGSNOTE RESTE INTERNE | NON_LOCALISABLE (113), plus un trou dans la version actuelle | **pas un manque** : la clause dit elle-même « Ce n'est donc PAS un trou à combler » ; garde voulue (`kap-ma D/ist/demandes-ma.json:525`) | — | — | S1-ma (vérifier l'absence à l'écran) |
| 36 (453) | BAUSTELLEN-POSTFACH RESTRUCTURÉ ET EN OSMOSE | MODULE_HORS_TRAIN (71), dateien | non mesuré | O4 | 3 | S1-bureau, verwaltung et chefin (`etat/S1.json:183`, `:191`) |
| 72 (1101) | SCHULUNG = PÉRIODE VON–BIS, VERROU, KOSTEN | MODULE_HORS_TRAIN (72), verwaltung | non mesuré | O4 | 3 | S1-bureau (`etat/S1.json:184`) |
| 74 (1378) | MEDIZINISCHE UNTERLAGEN : TOUT EST LÖSCHBAR | MODULE_HORS_TRAIN (73), verwaltung | non mesuré | O4 | 3 | S1-bureau (`etat/S1.json:185`) |
| 117 (1720) | LA SCHULDFRAGE SE TRANCHE À LA MAIN | MODULE_HORS_TRAIN (74), notation | non mesuré | coordinateur (§9) (O5) | 3 | S1-bureau, chefin (`etat/S1.json:193`) |
| 119 (1766) | LE BARÈME DE NOTATION SE RÈGLE DANS L'APP | MODULE_HORS_TRAIN (75), notation | non mesuré | coordinateur (§9) (O5) | 3 | S1-bureau, chefin (`etat/S1.json:194`) |
| 143 (3479) | LE BÜRO EST UNE PAIE COMPLÈTE | CANDIDATES_MESUREES (224) dans la version actuelle | non mesuré, rejeu prévu (« seule clause encore active », `kap-lohn D/ist/ordre-reprise-staging-pret.json:40`) | O4 (écran lohn) | 3 | train Lohn |
| 144 (3497) | LE REPORT (UEBERTRAG) VERFAELLT AM 30.03 | NON_LOCALISABLE (225) | **pas un manque** : la clause dit « L app etait juste » | — | — | S1-bureau (`etat/S1.json:187`) |
| 165 (3639) | DOCUMENTS PFLICHT ET BLOCAGE DU PLANNING : CHAÎNE À ÉPROUVER | MODULE_HORS_TRAIN (76), koordination | non mesuré : PARTIEL, côté « bloqué » prouvé (`kap-06-planung D/ist/COUVERTURE-WORTLAUT-S1-planung.json:9-12`) | coordinateur (§9) (O7) | 3 | S1-planung |
| 190 (4268) | LE PRÜFUNGSSCHEIN FERME PAR FONCTION | MODULE_HORS_TRAIN (77), dokumentation, verwaltung | non mesuré ; **aucune ligne de mesure trouvée dans les sources lues** | O4 | 3 | à attribuer (S1-bureau / S1-planung) |
| 244 (5608) | DÉPÔT DU BROUILLON DE LA CHECKLISTE AU BAUSTELLEN-POSTFACH | MODULE_HORS_TRAIN (83), phasec | non mesuré : NOT_APPLICABLE pour qm, car le bouton appartient au droit « dateien » (`kap-21-qm D/ist/couverture-wortlaut-qm.json:9-15`). La mesure revient à S103/S104 (einsatzleiter). | coordinateur (§9) (O3) | 3 | S1-planung (einsatzleiter) |
| 420 (7962) | BANDES « JOSAN DENKT MIT » REDESSINÉES | MODULE_HORS_TRAIN (84), koordination | non mesuré, BLOCKED_ENV (`COUVERTURE-WORTLAUT-S1-planung.json:26-29`) | coordinateur (§9) (O7) | 3 | S1-planung (master + einsatzleiter) |
| 458 (8424) | LA FONCTION VOCALE DU JOSAN-ASSISTENT NE FONCTIONNE PAS | MODULE_HORS_TRAIN (85), assistent | non mesuré ; la clause dit que le module est « sain et BRANCHÉ » et que la cause est à départager « sur un vrai téléphone » ; **aucune ligne de mesure** | coordinateur (§9) (O7) | 3 | à attribuer (appareil réel) |
| 519 (9279) | UN MITARBEITER PORTE PLUSIEURS FONCTIONS | MODULE_HORS_TRAIN (86), diagnose, verwaltung | non mesuré | O4 | 3 | S1-bureau (`etat/S1.json:188`) |
| 522 (9405) | CORRIGER ET DÉPLOYER | MODULE_HORS_TRAIN (87), notifications | **pas un écran** : « pas une clause d'ecran, instruction de processus » (`etat/S1.json:204`) | — | — | — |
| 549 (9605) | MODIFICATION D'UN JOUR DU KASTEN SE REPORTE (⇄ Übertragen) | MODULE_HORS_TRAIN (88), koordination, verlauf | non mesuré, BLOCKED_ENV (`COUVERTURE-WORTLAUT-S1-planung.json:32-35`) | coordinateur (§9) (O7) | 3 | S1-planung (Baustelle D/E) |

## C. Écartés ou à trancher, avec leur raison (pour qu'aucun ne se perde)

- **Partie de l'ordre de le propriétaire restée hors de la table A**
  - **Kraftstoff règles 1 (Zweitbeleg visible) et 2 (Freigabe automatique)** : CONSIGNES:280 et COORDINATION:1834-1835. Ce sont des règles à prouver d'abord. Chacune devient une ligne A seulement si le créneau 9 du train Kraftstoff montre l'absence (`etat/TRAIN-Kraftstoff.json:132-135`).
  - **ÜZ non reconnu** (CONSIGNES:292) : un écart à prouver.
  - **Pourcentages tronqués** (CONSIGNES:293) : une règle de calcul, pas un écran.
- **BLANCS.jsonl de kampagne (27 entrées)** : aucune n'est retenue comme écran manquant.
  - BLANC-S1-chap3-001 (« /profil » introuvable) est **FERMÉ** par S1-MA, « PASS x5 » (kap-ma `D/ist/kapitel-03.json`, résumé).
  - BLANC-S1-chap3-006 (BLANCS:26) : le bouton « LO setzen » n'a pas d'inverse dans LohnMonatView. Ce n'est pas exigé par un texte source ; le blanc demande une décision de réouverture à le propriétaire et le verrou d'O1.
  - Les autres sont des prérequis, des incidents, l'environnement ou des écritures muettes (O2).
- **BLANCS d'autres branches** : candidats à trancher, non retenus.
  - BLANC-LN-S025-01 (kap-ln:25) : il manque une ancre `data-anker` sur le champ Fonction de MachbarkeitPanel. C'est un manque de testabilité, pas d'écran.
  - BLANC-Fuhrpark-03 (kap-11-fuhrpark:26) : est-ce qu'un écran est dû aux passagers M02/M04 ? La question reste ouverte.
  - SOLL-TO-DECIDE-X05-KONDITIONEN-01 (integration:52) : quel verrou gouverne le réglage d'un taux pour qm ? C'est un droit, donc au mot de le propriétaire.
  - BLANC-S4-02 (X17 export) : une sonde est faite mais NON CONCLUANTE (`etat/S4.json`, fait[8]), donc il reste un blanc de prérequis.
  - BLANC-LOHN-CH16-S080-01 : S080 est « introuvable » parce qu'il n'a pas encore été joué, pas parce que l'écran manque.
- **ROUTAGE écarté**
  - l.46, l.67, l.68 : le demi-enregistrement du plan. L'écran est posé par O1 ; c'est le producteur d'O3 qui n'est pas fondu. Reste aussi une question : bandeau persistant ou toast.
  - l.57 et l.58 : le refus à demeure (X05) sur des écrans existants.
  - Le reste : i18n, 375 px, volets, verrous.
- **Ordre de 15 h 05 (Istzeiten central, plancher 8 h, réglage Sonderfall)** : c'est une construction déjà lancée, hors de la fenêtre 23 h–00 h demandée. Elle n'est pas recomptée ici.
- **À arbitrer par le coordinateur** : les cinq clauses que la couverture actuelle classe MODULE_HORS_TRAIN hors de la liste des 24.

  | Clause | Module | Ligne de la couverture |
  |---|---|---|
  | 192 | chat | 78 |
  | 193 | dokumentation | 79 |
  | 200 | dokumentation | 80 |
  | 203 | chat | 81 |
  | 217 | demo | 82 |

## D. Ajouts du 22.10 au soir (A15–A17), même colonnes que la table A

Ajoutés en fin de fichier (on n'insère rien dans la table A, ses lignes sont citées par numéro).

| # | Chapitre / instance | Ce qui manque (écran, bouton, fonction) | Texte source (citation courte + référence) | Source du constat | Ligne preneuse | Train visé | Ligne de mesure qui le teste |
|---|---|---|---|---|---|---|---|
| A15 | Wochenplan KW45 → Unterkunft (ABW-PLAN-UNTERKUNFT-01) | **Décider le logement depuis le Wochenplan** (sur le Kasten / la Schicht / la personne : quel logement, quelles nuits, pour qui) — UNE source avec le domaine Unterkunft, deux portes d'entrée, Verlauf. **Chaîne** : le Unterkunft-Manager reçoit une tâche nommée + badge/cloche qui ne s'éteint qu'à la réservation ; le MA voit « Unterkunft freigegeben » avec les nuits (5 langues), puis le logement réservé. L'Einsatzleiter **garde** son droit d'écriture Unterkunft (répond à la question 2 d'O6). | « le unterkunft doit etre decider egalement ds le wochenplannung » ; « le unterkunft manager voit qu il doit chercher le logement,, et la personne concerner voit (…) freigegeben » (`D/CONSIGNES-SIM5.md:276-278`, 20 h 58 / 21 h 00 reel) ; Soll `docs/AUTOPILOT/V10/U-unterkunft-entscheidung.json` | ordre de le propriétaire, preuve écran à faire | décision dans le plan : coordinateur (§9, O3 inactive) → **lot B** après la FK ; domaine : **O6** ; tâche + avis : coordinateur (§9, O7 inactive) → **lot B** ; écran MA + Kasten : **O1** | train 3 | S1-planung (geste sur un Kasten KW45), train Unterkunft (sa tâche), S1-ma (« freigegeben ») |
| A16 | Panel des Mitarbeiter (ABW-PANEL-BESTAETIGT-01) | **Voir par Schicht bestätigt / pas encore** dans le panel des Mitarbeiter (Leitstand/Einsatzleitung) : badge par Schicht, compteur n confirmées / m en attente par personne, filtre « non confirmées ». Source : conf2 / Rückmeldungen du domaine bestaetigung, pas de seconde liste. | « ds le panel des mitarbeiter on doit pouvoir voir les schichts qui st bestätigt et ceux qui ne sont pas encore » (`D/CONSIGNES-SIM5.md:274`, 22 h) | ordre de le propriétaire, preuve écran à faire | **O1** (panel dans App.jsx) ; lecture bestaetigung : coordinateur (§9, O3 inactive) | train 3 | S1-planung (le panel montre l'état ?) + S1-ma (confirme une Schicht → le panel change ?) |
| A17 | Paie au centime + remontée des coûts au Statistiker (ABW-LOHN-CENTIME-01, ABW-KOSTEN-STATISTIKER-01) | (1) **Paie exacte au centime** : chaque montant recalculé à la main (Istzeiten, taux, suppléments fonction/Sakra/ÜZ, absences, plancher 8 h, Sonderfälle, Tankgeld/Unterkunft) = rendu de l'app, M01–M05 (oracles `SOLL-RECALCUL.json`) et M06–M12. (2) **Tous les coûts remontent au Statistiker** : heures, suppléments, Tankgeld, Unterkunft, matériel loué, trajets dans Statistik, coût par Baustelle, Rentabilität, exports, Datencenter — même somme que la paie. **Banc de rapprochement rouge d'abord** : Σ coûts par Baustelle = Σ paies + frais de la période. Chaque écart avec son chiffre AVANT/APRÈS. | « le calcul du lohn doit etre precis et tt les kosten doivent bien remonter » ; « au statistiker » (`D/CONSIGNES-SIM5.md:272`, 21 h 12 / 21 h 14 reel) | règle de le propriétaire | calcul central : **Istzeiten** ; paie : **O4** ; Statistik : coordinateur (§9, O5 inactive) → **lot A** après la serrure réseau | train 3 (un écart chiffré déjà corrigeable part au train suivant posé) | Lohn (paie au centime), **LN+Statistik sous statistiker** (remontée), S1-bureau chefin ch. 25 |
| A18 | Finanzen → Daten, import du Rechnungsausgang (ABW-RECHNUNGSAUSGANG-V3-IMPORT-01) | **L'import lit le vrai classeur « Rechnungsausgangsuebersicht_storno_Tracker_v3 »** (en-tete en ligne 7 sous un bloc de KPI, feuilles mensuelles, ligne `SUMME`, numeros reserves vides, `RK-2026-n`, statut en cellule date, cinq formes de Leistungszeitraum) **sans fantome ni perte**, et l'Erlös d'une Baustelle se lit par son Rechnungsnummer jusqu'au Statistiker. Mesure sur le vrai fichier : `parseRegister` lit 705 lignes dont 10 lignes `SUMME` prises pour des factures (l'Erlös du mois compte deux fois dans `App.jsx:17236`) et perd le Leistungszeitraum de 408 lignes (`excel.js:314`). | « voici a quoi ressemble le tableau du rechnung ausgang l'erlös se lit sur le tableau ci avec l'import du rechnungsnummer » (`D/CONSIGNES-SIM5.md`, §0 bis 21 h 20 reel) | Ordre de le propriétaire 21 h 20 (reel), sonde de la coordination principale sur le classeur | O5 (ln, statistik ; `src/lib/excel.js`, `src/modules/ln/rechnung.js`, `src/legacy/App.jsx` Finanzen) | train 3 | train LN+Statistik (import, Kasten 2541 → 2 499,36 €) + S1-bureau chefin (Statistiker, Rentabilitaet) ; banc rouge d'abord sur une fixture synthetique de la meme forme |

Décision signée coordinateur cloud, 22.10 soir : O3, O5, O7 sont inactives ; au titre du §9 la part O3/O7 d'A15 va au lot B (après ABW-PROD-BAUSTELLE-LOESCHEN-FK-01), la part O5 d'A17 au lot A (après la preuve de la serrure réseau). Le volet Tank du droit QM (O6 `a1b2988b9`, App.jsx:15020 `kann` sans qm) part à **O1**, train 3 — proposition d'O6 : un `siehtLeitstand` (master, chefin, kraftstoff, qm) pour le chargement et l'affichage, `kann` inchangé pour les gestes.

| # | Chapitre / instance | Ce qui manque (écran, bouton, fonction) | Texte source (citation courte + référence) | Source du constat | Ligne preneuse | Train visé | Ligne de mesure qui le teste |
|---|---|---|---|---|---|---|---|
| A19 | Notifications et push (ABW-PUSH-ZUSTELLUNG-01, ABW-PUSH-GERAET-ANMELDUNG-01, avec ABW-STAGING-NOTIFICATIONS-LANGSAM-01 et ABW-PUSH-UHR-CRON-DAUER-01, une seule famille) | (1) **Une notification émise arrive à chaque fois** : chaîne mesurée maillon par maillon (événement → ligne `notifications` → tic `push_uhr_ticken` → Worker → endpoint d'abonnement → appareil), chaque maillon avec une preuve datée ; un échec se voit chez l'émetteur et se rejoue ; banc en série (N émises = N arrivées) et sous charge. (2) **Accepter l'invite sur le téléphone suffit** : l'abonnement s'enregistre au serveur sous le compte, un essai part aussitôt et arrive, l'écran le dit en 5 langues ; un refus ou un blocage de site (réglage Chrome de l'APK) se nomme avec le geste pour le lever ; un appareil muet se marque sans bloquer les autres. | « les notificATIONs n arrivent parfois pas..ca doit etre corriger..etz qand on accepte les notification surle tel ca doit arriver.. » (`D/CONSIGNES-SIM5.md`, §0 bis 21 h 52 réel, `d30732a94`) | ordre de le propriétaire ; table des appareils vide avant le 02.10 | **O4** (au titre d'O7, inactive, §9), d'un bloc avec notifications 85 ms et push_uhr ; rouge d'abord, migrations écrites jamais appliquées | train 3 | S1-ma en émulation mobile du staging (accepter → appareil enregistré → essai reçu) ; Lohn et LN+Statistik pour les notifications de métier |
