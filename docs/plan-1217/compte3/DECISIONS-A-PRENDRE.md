# DÉCISIONS À PRENDRE PAR LE CHEF (préparées par COORD3, jamais décidées à sa place)
En attendant chaque décision, l'écran dit « nicht gemessen ».

| n° | sujet | proposition chiffrée | source | état |
|---|---|---|---|---|
| D1 | prix renfort (Std.) | à venir (K-R40 / K-F) | concept §19.1 | ouvert |
| D2 | prix location | à venir | concept §19.1 | ouvert |
| D3 | prix nuit de logement | 55 € par personne et par nuit (lit du cas C, concept ch. 09), affiché « simuliert » ; seuil d’alerte 70 €/nuit (R19 : +15 € → nouvel accord) ; R07 au banc avec 50 € : 90 nuits = 4 500 €. Aujourd’hui « Preis je Nacht: nicht gemessen » (NACHT_PREIS_ENTSCHIEDEN = null) | K-R40 c3/r40-team-unterkunft-1219 | R40-R43 | ouvert |
| D4 | maxAlter par source (15 sources) | table existante maxalter.gen.json (concept:v2_maxalter_1219) : Zwilling-Katalog 30 Min. · Wochenplan, Abwesenheiten, Verfügbarkeit, Fahrzeug-Zuordnungen, Unterkünfte, Material-Bewegungen, Vertretungsplan 24 Std. · Stammdaten, Qualifikationen, Mitarbeiter-Dokumente, Schulungen, Fahrzeuge, Führerscheine, Material 7 Tage. Allumage utile : concept:v2_quellen_zeit_1218 + concept:v2_maxalter_1219 + concept:v2_quellen_zeit_voll_1219 | étude-2 point 9 | ouvert |
| D5 | 10 arbitrages §19.1 | à recopier | concept §19.1 | ouvert |
| D6 | stockage des leçons (K-R9, table v2_lektion, migration 20261219680000) | proposition : AUTORISER le stockage (leçon seulement après engagement vérifié, jamais modifiée ni supprimée, lecture ansicht.plan, décision chefin/master) ; sans décision, la migration n’est PAS posée et la clé concept:v2_lernen_1219 reste AUS. lektionPruefung.js dit « aucun stockage (décision Chefin, Lot H q.4) » mais aucune réponse écrite trouvée | étude-1 l.629 | ouvert |
| D7 | Selbstständigkeit (751 actions niveau 2) — oubli Z1 | Relevé Z1 du 14.12 07:00Z : zwilling_autonomie vide → 751 « aktion » au niveau 2, 14 au niveau 1 ; plafonds zwilling_autonomie_grenze : lohn 1, paie/absence 2, geld 3, reste 4. PROBABLEMENT DÉJÀ TRANCHÉ : LOT 51b AUTO-MAX (migrations 20261217202000/202100/202200 en prod) écrit le plafond de chaque ligne hors paie quand vernetzung:auto_max_1217 est AN (AN en prod, décision Chefin du 17.12 « tout au plus haut sauf la paie »). À confirmer par COORD2 (lecture seule : stufe/count de zwilling_autonomie, count de zwilling_auto_max_katalog_vorher). Proposition : rien à décider si confirmé. | travail/Z1/REPONSE-DOK-1214.md §4 | à confirmer — LECTURE PROD (COORD2 12:18Z) : zwilling_autonomie stufe 2 = 89, stufe 4 = 1392, stufe 5 = 2 ; zwilling_auto_max_katalog_vorher : nicht gelesen. |
| D8 | Freigabe Lexoffice automatique — oubli Z1 | A existé (20261214160000 AUTO-GELD : Tankbelege libérés seuls après 24 Std.) ; incident 14.12 21:49Z : 15 Tankbelege annoncés dont 12 déjà dans Lexoffice (doublons évités, autopilot:geld_1214 coupée 22:13Z). En prod : 20261214160200 « geld_lexoffice_nie_automatisch » → le Geld PROPOSE seulement ; bouton manuel « An Lexoffice freigeben » gardé. Proposition COORD3 : GARDER « jamais automatique » tant qu'un contrôle anti-doublon n'est pas prouvé. | A1 relevé 11:42Z | ouvert |
| D9 | « Heute » proactif côté bureau (Z1) | Côté MA il existe déjà (josan.ma_heute AN : Josan parle le premier, « Was fehlt für meine Schicht? »). Côté bureau : AUCUNE spec dans les docs Z1. À décider par le Chef : quel profil (chefin / dispo / buero), et ce que Josan dit en premier (ex. « 3 Schichten heute offen », « 2 Anträge warten »). Rien posé sans décision. | Z1, A1 11:54Z | ouvert |

## D10 — 13:05Z — migration 681900 (signal_kreislauf) : données posées même clé AUS
Dès la pose de la migration 20261219681900, le déclencheur trg_v2_signal_marken_wer remplit `<état>_von / _ma` (référence du compte et de la fiche Mitarbeiter qui a posé la marque), même si concept:v2_signal_kreislauf_1219 est AUS. L'écran ne change pas (AUS = identique), mais la base garde qui a fait quoi dès la pose. À décider par le Chef avant la pose : accepter, ou faire conditionner le déclencheur par la clé.

## D11 — 13:10Z — Bestand « nicht gelesen » : trop strict ?
Hotfix fix:bestand_ungelesen_1219 (prod 1aa1542ff2, essai via croisement-bestand-r48), clé AN : si le champ a.bestand est illisible, imLager vaut null (« Bestand nicht gelesen ») MÊME quand artikelStand a calculé un stock à partir des mouvements. Clé AUS : aucun effet. À trancher avant de passer la clé à AN : (a) garder tel quel (seul un champ lu compte) ; (b) accepter le stock calculé par les mouvements quand il existe. Proposition COORD3 : (b), en disant « aus Bewegungen berechnet ».

## D12 — 13:12Z — Mein Zwilling < 2 s : les fichiers épinglés bloquent
Mesure (prod 879cfdec3d, CPU×4, sans freinage réseau) : menu 2,5 s, MZ 2,9 s après le clic. Au clic, aucun JS n'est téléchargé ; c'est l'évaluation (0,8 s) et le rendu (1,6 s) qui coûtent. K-MZ-CHUNKS gagne ~0,5–0,7 s sans toucher aux épinglés (MZ ≈ 2,2–2,4 s). Le reste (zwillingRegler 1,46 Mo importé en statique par MeinZwilling.jsx, Planspiel par PlanspielTor.jsx) ne peut être différé QUE si le Chef autorise une modification de ces fichiers épinglés. Estimation du gain en plus : à venir de K-ROUGES-A.

## D13 — Source du type de prestation (Leistungsart), lié à D5 (A1, 13:30Z)
- Constat : le plan réel ne porte AUCUN type de prestation (bloc Wochenplan = titles, days, pers, soll ; personal/lesen/wocheLesen.js:63-80). planLesen.js:10 : le Kasten entier = UNE équipe indivisible (décision R-B, « à confirmer par métier »).
- Conséquence : la règle « teilbar » du concept §19.1 (par type de prestation et version du besoin) ne peut pas être lue. Le lot fix:v2_teilbar_regel_1219 montre seulement, là où ça change le résultat, « unteilbar: 0 Std. bereit · falls teilbar: X Std. ».
- À décider : où saisir la Leistungsart (dans le Kasten ? un tableau à part ?) et qui fixe les règles teilbar (D5).

## D14 — Exception d'épinglage pour V2MeinZwilling.jsx:192 (K-REVUE, 13:31Z)
- Avec fix/ohne-id-null AN, `title={b.verdiktId}` laisse un id technique au survol dans Mein Zwilling ; le fichier est épinglé (0 ligne) → NON FAIT. Idem « Dossier <id> » dans KriseChronik (reste déclaré).
- À décider : autoriser une exception d'épinglage d'1 ligne (sous la même clé AUS) ou garder le reste ouvert.

## Tranchées par COORD2 (ordre n°23, 13:39Z)
- D10 : ACCEPTÉ (681900 pose _von/_ma sous la même clé AUS).
- D11 : garder « Bestand nicht gelesen » ; pas de stock calculé à partir des mouvements tant qu'aucun lot ne le prouve (lot P3 séparé sous clé AUS si utile).
- D12 : PAS d'exception aux épinglés. K-MZ-CHUNKS rapporte le gain réel.
- 7 assertions prouvables seulement par la paie : restent écrites, banc NON PROUVÉ (paie), sorti de la suite.
- Encore ouvertes pour le Chef : D13 (source Leistungsart), D14 (exception d'épinglage MZ l.192 — probablement réglée par D12 : NON).

## TRANCHÉES PAR COORD2 SUR DÉLÉGATION DU CHEF (19.12 ~20:25Z : « tu tranches selon ton Vorschlag »)
| n° | décision | suite |
|---|---|---|
| D1 prix renfort | PAS de proposition chiffrée → rien d'inventé : reste « nicht gemessen ». | C3 cherche un chiffre dans le concept §19.1 / docs ; s'il existe → proposition chiffrée, COORD2 tranche. Sinon le chiffre doit venir du Chef. |
| D2 prix location | idem D1. | idem D1. |
| D3 prix nuit | **ADOPTÉ** : 55 € par personne et par nuit, affiché « simuliert » ; alerte à 70 €/nuit (+15 € → nouvel accord). | NACHT_PREIS_ENTSCHIEDEN = 55 sous la clé du lot R40 (AUS → AN à la pose). |
| D4 maxAlter | **ADOPTÉ** : la table maxalter.gen.json telle quelle (30 Min. / 24 Std. / 7 Tage). | Allumer concept:v2_quellen_zeit_1218, concept:v2_maxalter_1219, concept:v2_quellen_zeit_voll_1219 après la grande mise à jour. |
| D5 10 arbitrages | Pas encore de proposition (« à recopier »). | C3 recopie les 10 arbitrages §19.1 avec UNE proposition chacun ; COORD2 tranche selon la proposition. |
| D6 leçons | **ADOPTÉ** : stockage autorisé (après engagement vérifié, jamais modifié ni supprimé, lecture ansicht.plan, décision chefin/master). | Migration 20261219680000 posée à la pose n ; concept:v2_lernen_1219 AN après contrôle. |
| D7 autonomie | **CONFIRMÉ, rien à décider** : auto-max du 17.12 en prod (stufe 4 = 1392, 5 = 2, 2 = 89), paie exclue. | — |
| D8 Lexoffice | **ADOPTÉ** : jamais automatique ; le Geld propose, bouton manuel gardé. autopilot:geld_1214 reste OFF. | — |
| D9 « Heute » bureau | **ADOPTÉ selon l'exemple** : profils chefin, master, dispo ; Josan dit d'abord les comptes réels (« 3 Schichten heute offen · 2 Anträge warten ») ; « nicht gelesen » si une source manque ; aucun montant, aucun motif. | Lot K-HEUTE-BUERO, clé AUS concept:v2_heute_buero_1219 + fiche. |
| D10 681900 | **ACCEPTÉ** (déjà, n°23). | — |
| D11 Bestand | **ADOPTÉ (b)** : si a.bestand est illisible mais que le stock est calculé par les mouvements, l'afficher avec « aus Bewegungen berechnet ». | Lot K-BESTAND-BEWEGUNG, clé AUS fix:bestand_aus_bewegungen_1219. |
| D12 épinglés MZ | Pas de proposition d'exception → **NON** (règle du Chef sur les épinglés maintenue). | — |
| D13 Leistungsart | Pas de proposition. Reste « unteilbar » (Kasten = une équipe). | C3 propose UNE solution (où saisir, qui fixe teilbar) ; COORD2 tranche. |
| D14 id au survol MZ | **NON** (épinglé), reste déclaré. | — |

## PROPOSITIONS C3 — 20:55Z — D1, D2, D5, D13 (K-PROPOSITIONS, ordre n°50) : COORD2 tranche
Source : branche c3/propositions-1219 @c2234de81b, fichier docs/c3/PROPOSITIONS-D1-D2-D5-D13-1219.md (base essai 8246c9bf7d ; document seulement, aucun code). Recopié ci-dessous mot pour mot, avec ses références fichier:ligne.

### Propositions D1 · D2 · D5 · D13 (K-PROPOSITIONS, compte 3, ordre COORD2 n°50, 19.12.2026 ~20:48Z)

Base : `reprise/pose-1218-n-essai` @ 8246c9bf7d. Document seulement : aucun code d'app, aucune clé, aucune migration.
Tableau lu : `docs/plan-1217/compte3/DECISIONS-A-PRENDRE.md` (branche `reprise/plan-1217`), y compris « TRANCHÉES PAR COORD2 ».
Concept : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` (abrégé **CONCEPT**), §19.1 = l. 1476-1491.
Paie : aucun fichier de paie ouvert. `src/lib/woche.js` a seulement été COMPTÉ (`git grep -c packWeek` = 10), jamais lu.
COORD2 tranche ; rien ici n'est décidé.

---

#### D1 · Prix d'un renfort (par Std.)

**Question.** Quel prix par heure pour un renfort externe (Verstärkung) ?

**Sources.**
- §19.1 (CONCEPT:1487) : « Quels prix afficher ? | Totaux autorisés, postes inconnus et hypothèses de calcul, sans détail individuel de paie ». **Aucun chiffre.**
- Seul chiffre écrit : l'exercice du ch. 09, CONCEPT:646 « E-A et E-B sont deux renforts distincts, proposés respectivement sur A pour 320 € et B pour 400 € » — par **renfort sur un poste de 8 h** (CONCEPT:635 « Chaque poste représente huit heures comptées »), pas par Std. Et CONCEPT:631 : « **Exercice de référence entièrement fictif.** Les prix, durées et ressources ci-dessous sont inventés ».
- Code : le seul prix réel lu est `auftrag.fremdPreise` « {code:€ je Schicht} » (`src/lib/zwilling/machbarkeit.js:316`, `:716`), repris par `src/modules/v2/ziel/lesen/realZustand.js:11`, `:65-68` (« auftrag.fremdPreise (nicht erfasst) » s'il manque). Unité : **€ par Schicht et par fonction**, pas par Std.
- `docs/v2-1216/arbitrages/ARBITRAGES-19-1.md:181` : « renfort par Schicht … à fournir par le Chef ».
- Autres docs (`git grep` renfort/Verstärkung + montant, hors concept) : 0 trouvé.

**Proposition.** **Aucun chiffre écrit par Std. trouvé : le chiffre doit venir du Chef.** Aucune division 320 / 8 (ce serait une estimation).
Note pour COORD2 (pas une proposition) : D3 a été adopté depuis le même exercice fictif (55 €, CONCEPT:648). Le seul équivalent écrit pour D1 est « 320 € par renfort et par poste de 8 h » (CONCEPT:646, fictif) ; il ne répond pas à l'unité « par Std. ». Le code réel attend d'ailleurs « € je Schicht », pas « € je Std. ».

**Ce que ça changerait.** Rien tant que le Chef n'a pas donné le chiffre : le levier « externe Verstärkung » reste « nicht gemessen » (`realZustand.js:68`). Aucune clé, aucun lot.

#### D2 · Prix de location (véhicule)

**Question.** Quel prix pour une location de véhicule ?

**Sources.**
- §19.1 (CONCEPT:1487) : même ligne que D1, **aucun chiffre.**
- Exercice fictif, CONCEPT:647 : « V-L est une location possible sur C pour 90 € » — prix pour la nuit de l'exercice, sans unité (jour, Schicht) écrite ; CONCEPT:631 : prix « inventés ».
- `ARBITRAGES-19-1.md:96` : « Location de véhicule : aucun prix. » ; `:181` « location de véhicule par jour … à fournir par le Chef ».
- Code : aucune constante ni champ de prix de location de véhicule lu par la V2 (`git grep` mietPreis / MIET_PREIS : 0 trouvé). Les montants « MIETE » des docs de test (`docs/TEST-ULTIME/INVARIANTS.md:312` etc.) sont des loyers d'Unterkunft de banc, pas une location de véhicule.

**Proposition.** **Aucun chiffre écrit trouvé : le chiffre doit venir du Chef.** (Seul « 90 € » de l'exercice fictif, sans unité.)

**Ce que ça changerait.** Rien : coût de location « nicht gemessen ». Aucune clé, aucun lot.

---

#### D5 · Les 10 arbitrages du §19.1

**Source mot pour mot** : CONCEPT:1482-1491 (en-tête l. 1480) (tableau « Question | Proposition de départ | Qui doit l'instruire »).
Contexte : ils sont déjà tranchés comme constantes de référence (`src/modules/v2/zeit/glossar.js:43-53`, `ARBITRAGE`), instruits option par option dans `docs/v2-1216/arbitrages/ARBITRAGES-19-1.md`. `glossar.js:7-9` : « aucun code ne lit ARBITRAGE (seuls les bancs) — chaque décision est appliquée par la constante de son moteur ».

| # | Question (mot pour mot) | Proposition de départ du concept (mot pour mot) | Proposition K-PROPOSITIONS (une ligne) | Justification (fichier:ligne) |
|---|---|---|---|---|
| A1 | « Quelle source établit une commande ferme ? » | « Référence client ou besoin explicitement confirmé, avec étiquette distincte pour toute quantité inférée du planning » | Garder « Basis Plan » partout tant qu'aucun lecteur d'Auftrag confirmé n'existe ; déclarer « ferme » reste un geste manuel dans Projekte. | `zeit/zahlen.js:82-84` (basis « Auftrag » / « Basis Plan ») ; `ansicht/lage/modell.js:122` `quelleUnabhaengig: false` en dur ; `glossar.js:44`. Lecteur d'Auftrag : `projekte/**` non lu (zone B) → pas de proposition plus loin. |
| A2 | « Quels services sont indivisibles ? » | « Définition par type de prestation et version du besoin. Toute règle inconnue reste à vérifier. » (+ note R-A, CONCEPT:1483) | Indivisible par défaut (déjà codé) ; `teilbar: true` seulement posé explicitement par la Disposition sur le Kasten (voir D13). | `kern/vertrag.js:10`, `:36` ; `l0/regeln.js:134-139` ; `resilienz/fragilitaet.js:147`, `:161` ; `modell/auftrag.js:266-277` (la version du besoin inclut déjà `teilbar`) ; `glossar.js:45`. |
| A3 | « Jusqu'où protéger une vacation confirmée ? » | « Maintien par défaut. Toute exception documentée conserve la version antérieure et son autorisation. » | Protégée par défaut ; exception seulement humaine (Disposition ou Direction), version d'avant et auteur gardés dans le dossier de la Vernetzung. | `zeit/zahlen.js:41` `gewinnMarginal` (variante qui perd des heures fermes = verworfen) ; `resilienz/fragilitaet.js:29` `entfernen(…, { geschuetzt })` ; `zeit/vertraege.js:101` ; `glossar.js:46`. |
| A4 | « Quelle réserve exiger ? » | « Commencer par tester la perte d'une ressource critique à la fois, puis les dépendances communes » | Exiger N-1 (une ressource critique perdue à la fois) ; montrer les dépendances communes sans les exiger ; aucun pourcentage (le concept n'en donne pas). | `resilienz/fragilitaet.js:110` `einzelpunkte`, `:127` `reserve(…, { ohne })` ; `glossar.js:47`. |
| A5 | « Comment choisir entre coût et résistance ? » | « Montrer les deux valeurs et les perturbations précises auxquelles chaque variante résiste » | Deux colonnes sans score combiné ; la Direction choisit ; coût « nicht gemessen » tant que D1/D2 manquent. | `zeit/zahlen.js:130` `zusatzKosten` (total partiel dit partiel) ; `fragilitaet.js:29` ; `glossar.js:48`. Un score exigerait une pondération que personne n'a écrite. |
| A6 | « Quels prix afficher ? » | « Totaux autorisés, postes inconnus et hypothèses de calcul, sans détail individuel de paie » | Prix existants seulement (D3 = 55 € adopté, « simuliert ») ; sinon « nicht gemessen · n Werte fehlen » ; jamais de paie. | `l0/messung.js:51` `summe` (absent ≠ 0) ; `teamUnterkunft1219/index.js:9` ; `autonomie/zulaessigkeit.js` (domaine lohn refusé) ; `glossar.js:49`. |
| A7 | « Quand une donnée devient-elle trop ancienne ? » | « Fixer la limite par source et horizon, selon le dernier délai utile d'intervention » | Déjà tranché par D4 : la table `maxalter.gen.json` telle quelle. Rien de plus à proposer. | DECISIONS-A-PRENDRE D4 « ADOPTÉ » ; `glossar.js:50` `maxAlter: null` (valeur de référence, la table prime). |
| A8 | « Quels gestes peuvent partir seuls ? » | « Appliquer les niveaux effectifs et protections existants. Évaluer chaque nouveau geste de la V2 séparément. » | Gestes Autopilot existants à leur niveau ; tout nouveau geste V2 : fiche, clé AUS, niveau 1 par défaut ; paie et Projekte jamais autonomes ; Lexoffice jamais (D8). | `autonomie/zulaessigkeit.js:73` `effektiveStufe`, `:108` `gesteZulaessig` ; `glossar.js:51` ; D7/D8 tranchés. |
| A9 | « Quelle information conserver pour apprendre ? » | « Le strict nécessaire pour expliquer l'action et sa mesure, conformément aux droits et règles existantes du module » | Minimum : action, auteur, date, version d'avant, mesure (population, période, résultat), source ; jamais paie, motif d'absence ni lieu de vie. Cohérent avec D6 adopté. | `zeit/vertraege.js:101` `messungErgaenzen`, `:106` `pruefeMessung` ; `glossar.js:52` ; D6 « ADOPTÉ ». |
| A10 | « Quel écran ouvrir en premier ? » | « Direction sur les décisions, terrain sur la prochaine mission, gestionnaire sur ses obligations datées » | Premier écran par profil selon `erstesBild` (leitung → Entscheidungen, feld → nächster Einsatz, sachbearbeitung → datierte Pflichten), sous une clé AUS. | `glossar.js:53` ; `git grep erstesBild` : seulement `glossar.js:9` et `:53` → aucun écran ne l'applique aujourd'hui (lot F10). |

**Ce que ça changerait.** Rien dans le code pour A1-A9 (constantes déjà en place, `glossar.js:43-53`) : COORD2 confirme ou corrige la ligne. A2 dépend de D13. A10 : seul point qui demande un lot (F10, clé AUS existante ou à créer, à vérifier par le lot).

---

#### D13 · Source du type de prestation (Leistungsart) et qui fixe « teilbar »

**Question.** Où saisir la Leistungsart (ou la règle teilbar), et qui la fixe ?

**Sources.**
- Constat : le plan réel ne porte aucun type de prestation (`src/modules/v2/personal/lesen/wocheLesen.js:63-80` : titles, days, pers, soll) ; `planLesen.js:10` « le Kasten entier est UNE équipe indivisible (concept ch. 09 ; décision R-B, à confirmer par métier) ». `planLesen.js` ne pose jamais `teilbar` (`git grep teilbar` dans ce fichier : 0 trouvé).
- Aucune Leistungsart dans l'app : `src/lib/erfahrung/statistik.js:18-21`, `:55-56` « Leistungsart: nicht erfasst — die App führt dieses Feld nicht ».
- Concept §19.1 A2 (CONCEPT:1483) : « Définition par type de prestation et version du besoin. Toute règle inconnue reste à vérifier. » — à instruire par « Disposition, Projet et Qualité ». CONCEPT:545 : « Toute division de l'équipe exige une règle du projet qui l'autorise. »
- Le moteur sait déjà lire `teilbar` sur le Bedarf : `kern/vertrag.js:5`, `:36` ; `anschluss/lesen.js:126` et `anschluss/gesamtEcht.js:83` le transmettent ; `personal/motor.js:325-326` en fait une équipe par poste ; `modell/auftrag.js:277` l'inclut dans la version du besoin.
- Modèle de stockage existant : la Sollbesetzung est une donnée **du Kasten**, saisie dans le Wochenplan, qui voyage redondante sur chaque Schicht dans le sidecar (`src/data/repositories/planung.js:327` `sl`, relue `:425`) ; même chemin pour `eg`, `zl`, `sp` (`:322-326`). Pas de colonne nouvelle pour ces marques.

**Proposition (une seule).**
1. **Ne pas créer de Leistungsart.** Saisir directement la règle : un drapeau **`teilbar` sur le Kasten**, à côté de la Sollbesetzung, dans le Wochenplan. Absent = indivisible (R-A, inchangé). Le Kasten est déjà l'unité « besoin » (`planLesen.js:5`), et la version du besoin porte déjà `teilbar` (`auftrag.js:277`) → « par version du besoin » est respecté sans rien ajouter.
2. **Qui fixe** : la Disposition (profils chefin et dispo), Kasten par Kasten, case « teilbar » non cochée par défaut ; texte au survol « Nur wenn das Projekt die Teilung erlaubt » (CONCEPT:545). La V2 ne pose jamais le drapeau elle-même.
3. **Lecture** : `planLesen.js` passe `teilbar: true` au Bedarf seulement si le Kasten le porte ; sinon rien ne change (le lot `fix:v2_teilbar_regel_1219` garde son « unteilbar: 0 Std. bereit · falls teilbar: X Std. »).
4. **Migration** : aucune a priori — même chemin que `sl` (sidecar existant).

**Écart / limite déclarée.** `planung.js:317-320` dit que les marques du Kasten passent aussi par `packWeek` (clé `e`), second chemin d'enregistrement. `packWeek` est dans `src/lib/woche.js`, fichier **interdit (paie), non lu**. Si ce chemin doit aussi porter `teilbar`, le lot touche un fichier de paie → décision du Chef, ou preuve (par quelqu'un qui peut le lire) que le chemin `planung.js` suffit. Sans cela, l'alternative est une table à part (`kasten_regel` ou équivalent) = **migration inévitable** (non écrite ici).

**Ce que ça changerait.** Lot K-TEILBAR-KASTEN, clé AUS `concept:v2_teilbar_kasten_1219` (nom proposé) : case dans le Kasten + `sl`-like `tb` dans le sidecar + lecture dans `planLesen.js`. AUS = identique à aujourd'hui.

---

#### Écarts

- Aucun fichier de paie ouvert. `src/lib/woche.js` : un seul COMPTE (`git grep -c packWeek` = 10), pour savoir où vit `packWeek` ; contenu non lu.
- `src/modules/projekte/components/MachbarkeitPanel.jsx` apparaît dans une sortie `git grep fremdPreise` (lignes seules, fichier non ouvert) ; il n'est pas cité comme source.
- Aucun autre.

### Ce qui reste à trancher, en court (C3)
- D1 et D2 : aucun chiffre écrit. Le chiffre doit venir du Chef. Unité attendue par le code : « € je Schicht » par fonction, pas par Std.
- D5 : 10 lignes. A1 à A9 sont déjà en place comme constantes : à confirmer ou corriger. A10 demande un lot F10 (premier écran par profil, clé AUS).
- D13 : drapeau « teilbar » sur le Kasten, fixé par la Disposition, absent = indivisible, clé concept:v2_teilbar_kasten_1219.
  - LIMITE : le 2e chemin d'enregistrement (packWeek) est dans un fichier de paie interdit.
  - Soit le Chef autorise ce fichier, soit quelqu'un qui peut le lire prouve que le chemin planung.js suffit. Sinon, il faut une table à part, donc une migration.

## D11(b) — 20:55Z — INAPPLICABLE dans le code : lot K-BESTAND-BEWEGUNG ABANDONNÉ (contre-productif)
- K-BESTAND-BEWEGUNG a lu le code : src/modules/material/logic.js, artikelStand l.1010-1139.
  - bestandRoh = mengeZahl(a.bestand) || 0.
  - Les mouvements (Baustelle : sortie +1, retour/perte/dommage −1) ne servent qu'à retirer ce qui est DEHORS d'un stock de départ.
  - imLager = max(0, bestand − draussen − defekt).
- Le code ne calcule JAMAIS un stock à partir des mouvements. Si a.bestand est illisible, imLager vaut 0, TOUJOURS : c'est un 0 inventé.
- La condition de D11(b) (« le stock EST calculé par les mouvements ») n'arrive donc jamais. Le lot afficherait « Bestand 0 (aus Bewegungen berechnet) », ce qui est faux.
- Verdict C3 : ABANDON du lot (règle n°38, contre-productif). La branche c3/bestand-bewegung-1219 @e673fdf530 n'est ni livrée, ni fusionnée, sans PRÊT. « Bestand nicht gelesen » reste affiché.
- Pour COORD2 / le Chef : un stock calculé demande une NOUVELLE règle de calcul. Aujourd'hui, il n'existe aucune entrée en stock à additionner. Rien à faire si ce n'est pas voulu.

## TRANCHÉES PAR COORD2 21:15Z (délégation du Chef) — D1, D2, D5, D13 sur propositions K-PROPOSITIONS
- D1, D2 : aucun chiffre écrit (seuls des prix d'exercice fictifs, unité différente) → **le chiffre doit venir du Chef** ; reste « nicht gemessen ». Rien d'inventé, pas de 320/8.
- D11(b) : inapplicable (aucun stock calculé par les mouvements dans le code) → lot abandonné ; on garde « Bestand nicht gelesen » (a).
- D5 : A1 à A9 **CONFIRMÉS tels que proposés** (constantes glossar.js déjà en place). A10 **ADOPTÉ** : premier écran par profil (erstesBild : leitung → Entscheidungen, feld → nächster Einsatz, sachbearbeitung → datierte Pflichten) → lot F10, clé AUS.
- D13 : **ADOPTÉ** : pas de Leistungsart ; drapeau `teilbar` sur le Kasten (chemin sidecar planung.js, comme `sl`), absent = indivisible, posé par chefin/dispo seulement, texte « Nur wenn das Projekt die Teilung erlaubt ». CONDITION PAIE : woche.js / packWeek ne sont ni lus ni modifiés. Si l'aller-retour (enregistrer → relire) ne peut pas être prouvé par le seul chemin planung.js, le lot s'arrête, la clé reste AUS et c'est déclaré NON PROUVÉ (pas de table nouvelle sans nouvel ordre).
