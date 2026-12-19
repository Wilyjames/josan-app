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
