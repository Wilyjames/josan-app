# LES 150 SCÉNARIOS DU QUOTIDIEN — connectés aux chaînes `U-xxx`

Wortlaut du 09.08.2026 : *« creer 150 scenario de la vie de tout les jours
detailler qui teste l app et fait intervenir le maxi de profil possible… teste
les scenario 1 a 1 dans la plateforme de test surtout pour voir les erreurs,
fonction ou plateforme non implementer »* — puis : *« tu dois connecter les 150
scenario a cela »*, « cela » étant le plan `TEST FINAL ORIENTÉ USAGES RÉELS`.

Ce ne sont donc pas 150 tests à côté du plan : ce sont les **situations
quotidiennes du §26**, chacune rattachée à la chaîne `U-xxx` dont elle descend.
Chaque scénario reste une histoire de travail — jamais « vérifier que le module
X fonctionne ».

**Plateforme : l'application normale** (`josan-cockpit.de`), données `FINALTEST-…`
(§3, confirmé le 09.08 : *« le test ne ce fait po sure le stagging »*).

---

## Ce que chaque scénario porte, à l'exécution

Format imposé par le propriétaire — *« je veux voir le scenario .. le soll , le ist ,
l erreur et la correction et comment tu teste sur le browser »* :

| Champ | Contenu |
|---|---|
| **Scénario** | la situation, avec ses acteurs et ses valeurs exactes |
| **SOLL** | ce qui doit se produire — par Abteilung et par profil, chiffré |
| **IST** | ce qui s'est produit, mesuré au navigateur |
| **Erreur** | la cause racine, nommée — pas le symptôme |
| **Correction** | ce que j'ai changé, et le banc qui empêche le retour |
| **Méthode navigateur** | les gestes exacts : écran, clic, ce que je lis, où |

Verdicts : `PASS` · `FAIL` · `DORMANT` (dans le code, aucun chemin utilisateur)
· `NOT IMPLEMENTED` (nulle part dans le code) · `BLOCKED` · `SPEC-CONFLICT`.

**Règle d'enchaînement (Wortlaut) :** *« quand tu finis un tu vas au suivant mais
avant tu corrige toutes les erreur et manquement »* — un scénario ne se quitte
pas sur un défaut connu.

---

## L'univers de test, monté une fois

Créé par les écrans normaux, jamais par la console (§3).

| Objet | Particularité qui sert aux scénarios |
|---|---|
| `FINALTEST-BAU-001` | chantier de nuit 20:00–05:00, KW 33 |
| `FINALTEST-BAU-002` | chantier de jour, longue durée, avec Unterkunft |
| `FINALTEST-BAU-003` | chantier court, servira au raccourcissement (S-045) |
| `FINALTEST-MA-01` | conducteur, permis valide, tout en règle |
| `FINALTEST-MA-02` | **Sakra** |
| `FINALTEST-MA-03` | 2ᵉ Sakra — pour tester le remplacement d'un Sakra |
| `FINALTEST-MA-04` | **sans permis** — ne doit jamais devenir conducteur |
| `FINALTEST-MA-05` | document **échu** — non planifiable |
| `FINALTEST-MA-06` | en **formation** du 17 au 21.08 |
| `FINALTEST-MA-07` | domicile lointain — génère un besoin Unterkunft |
| `FINALTEST-MA-08` | **Privatfahrzeug** autorisé |
| `FINALTEST-MA-09` | travail de **nuit** — Nachtzuschlag |
| `FINALTEST-MA-10` | **Bürostunden** — deux compteurs |
| `FINALTEST-FZ-01` | véhicule sain |
| `FINALTEST-FZ-02` | **TÜV qui expire pendant le test** |
| `FINALTEST-FZ-03` | tombera **en panne** (S-025) |
| `FINALTEST-U-01` | logement 4 places |
| `FINALTEST-PROJEKT-001` | 32 h contractées, 600 € — servira au Nachtrag |
| `FINALTEST-PROJEKT-002` | 100 h contractées — servira au **faux** Nachtrag |

---

## F01 · Planification et confirmation — chaînes `U-001`, `U-003`

| ID | Situation du quotidien | Profils traversés | Ce qu'il traque |
|---|---|---|---|
| S-001 | L'Einsatzleitung planifie la nuit du 10.08 : 3 MA, un Sakra | EL · MA×3 | la mission arrive, les 3 sont non confirmés, le besoin LN naît |
| S-002 | Deux MA confirment, le troisième refuse avec motif | EL · MA×3 | le refus ne touche QUE ce jour ; escalade `ersatz` |
| S-003 | Un MA refuse **sans** motif | MA | le refus est impossible — règle posée le 09.08 |
| S-004 | L'EL planifie la veille pour le lendemain (planning tardif) | EL · MA | niveau de relance `el_alarm` sous 24 h, pas `einfach` |
| S-005 | L'EL déplace la Schicht de 20:00 à 22:00 après confirmation | EL · MA | l'ancienne confirmation tombe, le MA repasse rouge |
| S-006 | L'EL corrige une faute de frappe dans le lieu (sans impact) | EL · MA | la confirmation **survit** — on ne dresse pas à cliquer sans lire |
| S-007 | L'EL confirme « toute la semaine », puis ajoute une Schicht | EL · MA | la confirmation groupée ne couvre pas ce qui n'existait pas |
| S-008 | L'EL veut planifier `MA-05`, document échu | EL · Verwaltung | blocage `planbar=false`, motif lisible |
| S-009 | L'EL veut planifier `MA-06` pendant sa formation | EL · Verwaltung | non planifiable du 17 au 21, planifiable le 22 |
| S-010 | Deux Schichten à 8 h d'intervalle pour le même MA | EL | **Warnung**, jamais un blocage — repos < 11 h |

## F02 · Absences : Krank, Urlaub, Schichttausch — chaîne `U-004`

| ID | Situation du quotidien | Profils traversés | Ce qu'il traque |
|---|---|---|---|
| S-011 | `MA-07` se déclare Krank à 06:00, il était conducteur | MA · EL · Fuhrpark | EL en `kritisch`, véhicule sans conducteur |
| S-012 | L'EL choisit un remplaçant dans la foulée | EL · MA | retour progressif à un état cohérent |
| S-013 | Le Sakra tombe malade — l'équipe perd son Sakra | MA · EL | alerte « Sakra-fähig » sur les candidats |
| S-014 | Un MA dépose une demande d'Urlaub | MA · Verwaltung · EL | le flux Antrag, la décision, l'effet sur le planning |
| S-015 | Urlaub approuvé qui chevauche une Schicht confirmée | Verwaltung · EL · MA | le conflit est nommé, pas silencieux |
| S-016 | Deux MA demandent un Schichttausch | MA×2 · EL | l'échange, sa validation, les deux confirmations |
| S-017 | Krank pendant un Urlaub déjà approuvé | MA · Verwaltung · Lohn | quelle règle de paie l'emporte |
| S-018 | Krank sans AU, puis AU déposée en retard | MA · Verwaltung · Lohn | relances, et effet paie au dépôt |
| S-019 | L'Abwesenheit est-elle visible côté Lohn et Verwaltung ? | Lohn · Verwaltung | décision du 08.08 : les deux la voient |
| S-020 | Un MA absent est quand même planifié | EL | `absenzGrund` bloque, avec sa phrase |

## F03 · Fuhrpark, TÜV, panne — chaîne `U-005`

| ID | Situation du quotidien | Profils traversés | Ce qu'il traque |
|---|---|---|---|
| S-021 | `FZ-02` a son TÜV qui expire aujourd'hui — affectation avant | Fuhrpark · EL | possible avant l'échéance |
| S-022 | Le lendemain, l'affectation du même véhicule | Fuhrpark · EL | **impossible** — condition bloquante |
| S-023 | On tente de contourner par le QR | MA · Fuhrpark | le QR **ne contourne pas** le blocage |
| S-024 | La Fahrgemeinschaft tente de reprendre `FZ-02` | Fahrgemeinschaft | refus, avec motif lisible |
| S-025 | `FZ-03` tombe en panne pendant la Schicht | MA · Fuhrpark · EL | l'événement, l'alerte, l'équipe sans véhicule |
| S-026 | Le nouveau TÜV est enregistré, sans recréer le véhicule | Fuhrpark | blocage levé partout à la fois |
| S-027 | Übergabe-Protokoll signé à la remise des clés | Fuhrpark · MA | le protocole existe et porte les deux signatures |
| S-028 | `MA-04` sans permis est proposé comme conducteur | EL · Fuhrpark | refusé — permis manquant |
| S-029 | Un permis expire entre la planification et la Schicht | Fuhrpark · EL | l'alerte tombe avant le jour J |
| S-030 | Kfz-Kosten et assurance vus par la Verwaltung | Fuhrpark · Verwaltung | décision du 08.08 : elle y a accès |

## F04 · Fahrgemeinschaft et Privatfahrzeug — chaîne `U-006`

| ID | Situation du quotidien | Profils traversés | Ce qu'il traque |
|---|---|---|---|
| S-031 | 4 MA, même chantier, horaires compatibles, 2 véhicules | FG · EL | une proposition de regroupement apparaît |
| S-032 | Refus de la proposition **sans** motif | FG | impossible — le code le dit déjà |
| S-033 | Refus **avec** motif : un passager repart plus tôt | FG | la proposition ne revient pas à l'identique |
| S-034 | L'horaire du passager change, on relance l'analyse | FG · EL | une proposition **nouvelle** et cohérente |
| S-035 | Confirmation du covoiturage | FG · Fuhrpark · MA · Kraftstoff · Statistik | 1 véhicule, passagers informés, carburant réduit, économie |
| S-036 | `MA-08` propose son véhicule privé | MA · FG · Fuhrpark | Privatfahrzeug accepté comme conducteur |
| S-037 | Un passager annule le matin même | MA · FG | le groupe se recompose ou se dissout, avec motif |
| S-038 | Deux logés partent de la même Unterkunft | Unterkunft · FG | le **point de départ** devient le logement |
| S-039 | Le conducteur du groupe tombe Krank | MA · FG · EL | le groupe perd son conducteur — que propose l'app |
| S-040 | Le covoiturage confirmé touche-t-il vraiment les 4 destinations | FG · Fuhrpark · MA · Statistik | aucune des quatre ne manque |

## F05 · Unterkunft — chaînes `U-002`, `U-018`

| ID | Situation du quotidien | Profils traversés | Ce qu'il traque |
|---|---|---|---|
| S-041 | `MA-07` habite loin : un besoin de logement naît à la planification | EL · Unterkunft | le besoin apparaît seul, rien n'est attribué d'office |
| S-042 | L'Unterkunft attribue deux places | Unterkunft · MA | coût **dès la date de début**, une place de moins |
| S-043 | Le MA est prévenu de son logement | Unterkunft · MA | la notification arrive, avec l'adresse |
| S-044 | Le logement affiche sa capacité restante | Unterkunft | capacité − 2, exactement |
| S-045 | Le chantier est fortement raccourci | EL · Unterkunft | besoin en baisse, maison sous-occupée, **alerte** |
| S-046 | Le contrat de la maison après le raccourcissement | Unterkunft · Statistik | contrat **non supprimé**, vacance payée visible |
| S-047 | Deux chantiers se disputent la même place | Unterkunft · EL×2 | le conflit est visible, pas silencieux |
| S-048 | Une place est libérée en cours de semaine | Unterkunft · FG | le point de départ du covoiturage revient au domicile |
| S-049 | L'Einsatzleitung voit-elle les logements ? | EL · Unterkunft | décision du 08.08 : oui |
| S-050 | Les coûts de nuitée arrivent chez le Statistiker | Unterkunft · Statistik | une seule fois, sur la bonne Baustelle |

## F06 · Kraftstoff, Tankbeleg, Belegverlust — chaîne `U-007`

| ID | Situation du quotidien | Profils traversés | Ce qu'il traque |
|---|---|---|---|
| S-051 | Le conducteur demande du carburant | MA · Kraftstoff | la demande entre dans la file du manager |
| S-052 | Le montant proposé tient-il compte du covoiturage | Kraftstoff · FG | réduit, pas calculé pour deux véhicules |
| S-053 | Le manager accorde un montant **différent**, avec motif | Kraftstoff · MA | le MA voit le montant **et** le motif |
| S-054 | 100 € accordés, aucun justificatif déposé | Kraftstoff | rien ne se passe encore — pas de retenue automatique |
| S-055 | J+3 : première relance | Kraftstoff · MA | une seule notification, au bon destinataire |
| S-056 | J+7 : deuxième relance | Kraftstoff · MA | priorité montée, contenu différent |
| S-057 | J+14 : troisième relance | Kraftstoff · MA · TL | escalade, et **aucune transaction dupliquée** |
| S-058 | Reçu de 78 € déposé sur 100 € accordés | MA · Kraftstoff | écart de **22 €**, aucune retenue automatique |
| S-059 | Le manager active la compensation | Kraftstoff · Lohn | **seulement là** Lohn reçoit la retenue |
| S-060 | Belegverlust : le MA déclare avoir perdu le reçu | MA · Kraftstoff · Lohn | le chemin existe et se termine par une décision |

## F07 · Material, QR, retour — chaîne `U-008`

| ID | Situation du quotidien | Profils traversés | Ce qu'il traque |
|---|---|---|---|
| S-061 | L'EL planifie 2 Funkgeräte et 4 Warnwesten | EL · Material | la demande prévue apparaît |
| S-062 | Le Materialmanager prépare | Material | l'état passe à préparé |
| S-063 | Le MA scanne la sortie par QR | MA · Material | stock, détenteur, Baustelle, MA, Verlauf |
| S-064 | Le MA doit accuser réception | MA · Material | la quittance est demandée |
| S-065 | Le MA déclare un retour **sans photo** | MA · Material | **refus** |
| S-066 | Photo ajoutée, le gestionnaire valide | MA · Material | stock remonte **à la validation**, pas à la déclaration |
| S-067 | Un article revient cassé | MA · Material · Statistik | le coût suit, l'article sort du stock utile |
| S-068 | Un article n'est jamais rendu | Material · EL · Lohn | la relance, puis quelle conséquence |
| S-069 | Le stock passe sous le seuil | Material | l'alerte de réapprovisionnement |
| S-070 | Deux MA scannent le même article en même temps | MA×2 · Material | une seule sortie — pas deux |

## F08 · Durchführung, Ausfall, Problem, Storniert — chaîne `U-009`

| ID | Situation du quotidien | Profils traversés | Ce qu'il traque |
|---|---|---|---|
| S-071 | L'EL marque « wie geplant durchgeführt » | EL · Lohn | **c'est là** que les heures entrent en paie |
| S-072 | Une Schicht est marquée non exécutée | EL · Lohn | elle n'est pas rémunérée |
| S-073 | Ausfallschicht **payée** | EL · Lohn | Grundlohn sans majorations |
| S-074 | Ausfallschicht **non payée** | EL · Lohn | 0 € |
| S-075 | Un Problem est signalé pendant la Schicht | MA · EL · TL | remontée, prise en charge, trace |
| S-076 | Une Schicht entièrement préparée passe en `Storniert` | EL | l'état bascule |
| S-077 | Conséquences côté MA, confirmation, FG | MA · FG | mission annulée, confirmation sans objet, groupe dissous |
| S-078 | Conséquences côté Kraftstoff et Material | Kraftstoff · Material | demande **signalée**, non supprimée d'office ; réservation sans objet |
| S-079 | Conséquences côté Lohn, LN, Projekte | Lohn · LNB · PM | 0 h, aucun LN attendu, aucune Leistung |
| S-080 | Conséquences côté Statistik | Statistik | aucun coût fictif — **mais** les coûts réels engagés restent |

## F09 · LN et Clarification — chaînes `U-010`, `U-011`

| ID | Situation du quotidien | Profils traversés | Ce qu'il traque |
|---|---|---|---|
| S-081 | Le Sakra dépose son LN | MA(Sakra) · LNB | déposé — **la coche n'est pas posée** |
| S-082 | Le LN-Management reçoit la notification et clique | LNB | bon écran **et** bon LN déjà sélectionné |
| S-083 | Refus : « Dokument unleserlich » | LNB · MA | le motif arrive **dans la langue du Sakra** |
| S-084 | Le manager tente de refuser sans ouvrir le Nachweis | LNB | refusé — il faut l'avoir lu |
| S-085 | Le Sakra redépose le même fichier — deuxième refus | MA · LNB · TL | **une** escalade Teamleiter, pas deux |
| S-086 | Vraie photo, acceptation | LNB | coche posée **à cet instant**, alertes éteintes |
| S-087 | LN couvrant 5 jours travaillés, 1 storniert, 1 Ausfall | MA · LNB | quelles missions reçoivent la coche |
| S-088 | Un jour storniert réclame-t-il un LN ? | LNB | non |
| S-089 | Clarification demandée sur un LN accepté | LNB · EL | le chemin existe et se conclut |
| S-090 | La Baustellenbox se complète, la Rechnung devient possible | LNB · Verwaltung | l'ordre est respecté |

## F10 · Rechnung, Projekte, Nachtrag — chaînes `U-012`, `U-013`

| ID | Situation du quotidien | Profils traversés | Ce qu'il traque |
|---|---|---|---|
| S-091 | La facture est rattachée à la Baustelle | Verwaltung · Statistik | l'Erlös apparaît — et n'existait pas avant |
| S-092 | `PROJEKT-001` : 32 h contractées, 600 € | PM | le cadre contractuel est posé |
| S-093 | 70 h réellement exécutées et acceptées | MA · LNB · PM | 32 beauftragt · 70 geleistet · **38 Mehrleistung** |
| S-094 | Le PM prépare le Nachtrag — `erfasst` | PM | l'état initial |
| S-095 | `eingereicht` | PM · GF | la GF est prévenue |
| S-096 | Avant `genehmigt` | Statistik | **aucune recette acquise** — c'est une créance |
| S-097 | `genehmigt` par la GF | GF · PM · Statistik | cadre augmenté, recette chez Statistik |
| S-098 | Un profil non-GF tente de `genehmigt` | PM | refusé — §9.3 |
| S-099 | `abgerechnet` | PM · Verwaltung | la facturation peut le traiter |
| S-100 | `PROJEKT-002` : 100 h contractées, 80 h faites, coûts élevés | PM · Statistik | **Rot** chez Statistik **et** `KEIN NACHTRAG` — bloquant |

## F11 · Lohn et Vorschuss — chaînes `U-016`, `U-017`

| ID | Situation du quotidien | Profils traversés | Ce qu'il traque |
|---|---|---|---|
| S-101 | Schicht confirmée **et** réalisée | Lohn | comptée |
| S-102 | Schicht **non confirmée** | Lohn | non comptée — la porte de confirmation |
| S-103 | Schicht confirmée **non réalisée** | Lohn | non comptée |
| S-104 | Bürostunden de `MA-10` | Lohn | compteur séparé |
| S-105 | Nachtstunden de `MA-09` | Lohn | majoration sur la fenêtre de nuit, pas sur toute la Schicht |
| S-106 | Urlaub dans le mois | Lohn | Grundlohn nu, aucune majoration |
| S-107 | Le total du mois pour un seul MA | Lohn | ligne par ligne **puis** le total |
| S-108 | Un Vorschuss est demandé | MA · Lohn | le flux, la décision, l'effet sur la paie |
| S-109 | L'EL corrige une Durchführung **après** le calcul du Lohn | EL · Lohn · Statistik | recalcul **et** ancienne valeur traçable |
| S-110 | Correction dans un mois clôturé | EL · Lohn | motif obligatoire, Nachtrag si ça touche l'argent |

## F12 · Statistik et coûts — chaînes `U-014`, `U-015`

| ID | Situation du quotidien | Profils traversés | Ce qu'il traque |
|---|---|---|---|
| S-111 | Les coûts arrivent des six sources | Lohn · Kraftstoff · Fuhrpark · Unterkunft · Material · Verwaltung · Statistik | chacune identifiable, aucune ressaisie |
| S-112 | Les quatre colonnes s'affichent | Statistik | Kostenart · Quelle · Zuordnung · Betrag |
| S-113 | Un coût commun Fuhrpark est pauschalisé | Statistik | somme des répartitions = coût original, à l'euro |
| S-114 | Un coût arrive sans affectation | Statistik | il est visible comme **non affecté**, pas noyé |
| S-115 | Le Statistiker affecte le coût à une Baustelle | Statistik | la rentabilité de cette Baustelle change |
| S-116 | Coûts corrects, facture existante mais **non rattachée** | Statistik | « recette manquante », **pas** « déficitaire » |
| S-117 | La facture est rattachée après coup | Verwaltung · Statistik | recalcul **sans ressaisie** |
| S-118 | Une Baustelle vraiment déficitaire | Statistik · GF | Defizit-Analyse avec mesures chiffrées |
| S-119 | Une décision d'optimisation est prise puis mesurée | Statistik · GF | la mesure ne se pose pas comme un statut |
| S-120 | Le Zahlen-Cockpit de la GF | GF | les chiffres de toutes les Abteilungen, cohérents avec chaque écran |

## F13 · Todo, Chat, Mitteilungen, Datencenter — chaîne `U-020`

| ID | Situation du quotidien | Profils traversés | Ce qu'il traque |
|---|---|---|---|
| S-121 | Une notification « LN déposé » est cliquée | LNB | bon écran, bon LN — une liste générique = défaut |
| S-122 | Le TL assigne une tâche à une autre Abteilung | TL · Kraftstoff | elle arrive, elle est traçable |
| S-123 | La tâche est faite, le cycle se ferme | Kraftstoff · TL | l'état revient au demandeur |
| S-124 | Chat de la Schicht entre le Sakra et son équipe | MA×3 | le canal existe, chacun voit ce qu'il doit voir |
| S-125 | Le Sakra écrit à l'Einsatzleitung | MA · EL | message reçu, réponse possible |
| S-126 | Une Mitteilung privée à un seul MA | EL · MA×2 | le second ne la voit pas |
| S-127 | Le Statistiker reçoit un message | Statistik | il a la messagerie — corrigé le 08.08 |
| S-128 | Un document est déposé et classé automatiquement | Verwaltung · Datencenter | classé par provenance, dans le bon Bereich |
| S-129 | Chaque profil voit d'abord son propre Bereich | 5 profils | « Mein Bereich » puis « Ganzes Haus » |
| S-130 | Le Papierkorb du Datencenter | Verwaltung | ce qui est jeté est récupérable |

## F14 · Verlauf, Geschäftsführung, Administration, droits — chaîne `U-019`

| ID | Situation du quotidien | Profils traversés | Ce qu'il traque |
|---|---|---|---|
| S-131 | Le Verlauf nomme l'auteur de chaque acte du test | Admin · GF · TL | qui a fait quoi, avec l'avant et l'après |
| S-132 | Un acte sans auteur identifiable | Admin | il ne doit pas exister |
| S-133 | Le compte multi-profils passe de Fuhrpark à Kraftstoff | multi | menu, droits, filtres, notifications, état de l'écran |
| S-134 | Aucune permission du premier ne survit dans le second | multi | le point dur du §23 |
| S-135 | Un profil tente un Bereich qu'il n'a pas | Material | refusé côté écran |
| S-136 | Le même essai côté serveur | Material | refusé aussi — sinon FAIL critique |
| S-137 | `diagnose` n'apparaît que chez l'Administrator | 14 profils | exclusivité vérifiée profil par profil |
| S-138 | `gfcockpit` et `berichte` réservés à la GF | GF · autres | idem |
| S-139 | Un compte est désactivé | Admin | il ne peut plus rien, et on sait quand |
| S-140 | Les 14 profils voient chacun leur menu, et rien de plus | 14 profils | la matrice 60 × 14 tenue à l'écran |

## F15 · Offline, mobile, concurrence, limites — chaîne `U-021`

| ID | Situation du quotidien | Profils traversés | Ce qu'il traque |
|---|---|---|---|
| S-141 | Le MA confirme réseau coupé | MA | bandeau offline, action conservée |
| S-142 | Le réseau revient | MA · EL | **une** confirmation synchronisée, pas deux |
| S-143 | Le MA confirme deux fois de suite | MA | une seule décision |
| S-144 | Deux profils touchent le même objet en même temps | EL · Verwaltung | une seule passe, l'autre reçoit un refus **explicite** |
| S-145 | L'app sur téléphone, 344 px, avec des gants | MA | tout reste lisible et cliquable |
| S-146 | Rotation et thème sombre | MA | rien ne casse |
| S-147 | Une semaine sans aucune donnée | tous | pas d'écran blanc, un message qui dit quoi faire |
| S-148 | Un chargement d'écran échoue | tous | l'app ne blanchit pas |
| S-149 | Recherche globale sur `FINALTEST` | Admin | tous les objets du test retrouvés |
| S-150 | Archivage / suppression des données de test par les chemins normaux | Admin · EL · Verwaltung · Fuhrpark | le nettoyage est lui-même une conséquence métier — aucun orphelin |

---

## Couverture des profils

Les 14 profils Dispo apparaissent tous, et les Mitarbeiter avec eux :

| Profil | Familles où il agit |
|---|---|
| Administrator | F14, F15 |
| Geschäftsführung | F10, F12, F14 |
| Teamleiter | F06, F08, F09, F13 |
| Einsatzleitung | F01–F05, F07–F09, F11, F15 |
| Unterkunft | F05, F04 |
| Fahrgemeinschaft | F03, F04, F05 |
| Statistiker | F04, F05, F07, F10, F12 |
| Projektmanager | F10 |
| Lohnbuchhaltung | F02, F06, F07, F08, F11, F12 |
| Kraftstoff | F04, F06, F08, F13 |
| Fuhrpark | F02, F03, F04, F12 |
| Verwaltung | F01, F02, F03, F09, F10, F12, F13, F15 |
| Materialwirtschaft | F07, F08, F12 |
| LN-Management | F08, F09, F10, F13 |
| Mitarbeiter | F01–F09, F11, F13, F15 |

## Couverture des 34 situations du §26

`planning normal` S-001 · `planning tardif` S-004 · `remplacement` S-012 ·
`Krank` S-011 · `Urlaub` S-014 · `refus` S-002 · `Schichttausch` S-016 ·
`Fahrer absent` S-011 · `TÜV expiré` S-022 · `panne` S-025 ·
`Fahrgemeinschaft` S-031 · `Privatfahrzeug` S-036 · `Unterkunft` S-041 ·
`Kraftstoff` S-051 · `Tankbeleg` S-058 · `Belegverlust` S-060 ·
`Material` S-061 · `QR` S-063 · `retour` S-065 · `Ausfallschicht` S-073 ·
`Problem` S-075 · `Storniert` S-076 · `LN` S-081 · `Clarification` S-089 ·
`Facture` S-091 · `Nachtrag` S-094 · `Lohn` S-101 · `Vorschuss` S-108 ·
`Statistik` S-111 · `Todo` S-122 · `Chat` S-124 · `Datencenter` S-128 ·
`Verlauf` S-131 · `GF` S-120 · `Administration` S-139.

Les 34 sont couvertes, chacune par un scénario nommé.

---

## Journal d'exécution

Se remplit un par un. Aucun scénario n'est quitté sur un défaut connu.

| ID | Verdict | Erreur trouvée | Correction |
|---|---|---|---|
| — | — | *l'exécution commence à S-001* | — |
