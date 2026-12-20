# PLANSPIEL EN PROD — ce qui bouge, ce qui reste vide (ordre n°68, rapport sans code)

Écrit le 20.12.2026 vers 01:50Z par une fenêtre du compte 3, en lecture seule.
- Code lu : la prod 437ee538df, dossier src/modules/planspiel1215 (hôte, lecteurs, Steuerpult).
- Rien n'a été lancé : pas de banc, pas de serveur, pas de build. Toute réponse qui demande une mesure dit « nicht gemessen ».
- Aucun fichier de paie ouvert. Ce qui dépend de la paie s'écrit « source = paie, non lue ».
- Les anciens relevés (PLANSPIEL-INNEN-INVENTAR, SICHT-MA-PLANSPIEL, ALLUMAGE-ORDRE, PLANSPIEL-2, PLANSPIEL-3) ont été relus et revérifiés contre le code de 437ee538df. Les chiffres ci-dessous viennent du code, pas de ces relevés.

## 0. État des clés utilisé

Il n'y a pas de liste fraîche : CLES-AN-PROD.txt est daté du 19.12 09:10Z (1231 clés). J'ai reconstruit l'état ainsi :
- « CLES-AN-PROD 09:10Z » : la clé est dans cette liste ;
- « n°65 » : statut ALLUMER dans la table de POSE-N-PLAN (sauf les clés retirées par la décision 7 de COORD, Projekte et pupitre_*) ;
- « n°67 », « n°69 » : les clés nommées par ces ordres ;
- « Empfehlung aus » : la fiche docs/schalter dit aus, et aucun ordre ne l'allume ;
- « clé ? » : l'état ne se déduit pas des documents.

Clés lues par le Planspiel (58 littéraux dans le code de src/modules/planspiel1215, hors bancs) :

| clé | état | d'où |
|---|---|---|
| concept:planspiel_1215 (la porte) | AN | CLES-AN-PROD 09:10Z |
| fix:planspiel_keine_fakezahlen_1219 (ohneFakezahlen) | AN | CLES-AN-PROD 09:10Z |
| concept:ablaeufe_v2_1216 | AN | CLES-AN-PROD 09:10Z |
| concept:v2_echte_daten_1217 | AN | CLES-AN-PROD 09:10Z |
| concept:v2_quellen_1218 (tampons de lecture) | AN | CLES-AN-PROD 09:10Z |
| planspiel:autopilot_netz_1217, planspiel:soll_gesten_1217 | AN | CLES-AN-PROD 09:10Z |
| fix:planspiel_probe_fest_1219 | AN | CLES-AN-PROD 09:10Z |
| planspiel:innen_ansicht_1218 + 16 intérieurs innen_<domaine>_1218 (sans projekte ni signale) | AN | n°63 / n°65 |
| planspiel:innen_quellen_1218 | AN | n°65 |
| fix:planspiel_null_1218, fix:planspiel_innen_form_1219, fix:planspiel_einstellen_erhalten_1219 | AN | n°63 / n°65 |
| planspiel:ablauf_innen_1218, planspiel:audit_1218, planspiel:baustellen_1218, planspiel:design_premium_1218, planspiel:jumeau_live_1218, planspiel:liste_1218, planspiel:ohne_maquette_1218, planspiel:seit_blick_1218, planspiel:spiegel_1217, planspiel:zeit_1218 | AN | n°65 |
| fix:planspiel_gesten_null_1219, fix:planspiel_namen_recht_1219, perf:planspiel_vorladen_1219 | AN | n°65 |
| fix:planspiel_draehte_katalog_1219 | AN | ORDRES-C3 (prod 879cfdec3d, 13:00Z) |
| perf:planspiel_saeubern_spaet_1219 | AN | ORDRES-C3 (15:18Z) |
| fix:planspiel_einstellen_lesbar_1219, fix:planspiel_netzverlauf_ehrlich_1219 | AN, déduit | fiche « Empfehlung: an », hotfix prod ; n°67 dit que toutes les fiches « Empfehlung an » sont allumées |
| perf:planspiel_ouverture_1219, perf:planspiel_blatt_layout_1219 | clé ? (AN probable) | ORDRES-C3 14:17Z : « 3 clés perf an », sans les noms. Forme et vitesse seulement, aucune donnée. |
| planspiel:pupitre_probe_1218, planspiel:pupitre_stopp_1217 | AN | n°69 |
| planspiel:pupitre_regeln_1217, planspiel:pupitre_motor_1217 | AUS | n°63, n°65 (« pupitre_* »), n°68, n°69 |
| planspiel:pupitre_1217 (le Steuerpult lui-même) | clé ? | n°63 et n°65 rangent « pupitre_* » en AUS, et n°69 n'allume que probe et stopp. Mais n°68 décrit un Steuerpult visible « qui ne règle rien ». Voir § 3. |
| planspiel:innen_projekte_1218 | AUS | POSE-N-PLAN « RESTE AUS (Projekte : le Chef) », n°65 |
| planspiel:innen_signale_1218 | clé ? (AUS probable) | absente de CLES 09:10Z et de la table POSE-N-PLAN ; livrée AUS (PLANSPIEL-2, lot 5) ; pas de fiche à son nom |
| planspiel:quartier_autopilot_1218 | AUS | n°67 (Empfehlung aus) |
| planspiel:quartiere_echt_1218 | clé ? (AUS probable) | fiche « Empfehlung: aus » ; aucun ordre ne la nomme |
| planspiel:katalog_1217_1218 | clé ? (AUS probable) | fiche « Empfehlung: aus » ; aucun ordre ne la nomme |
| concept:v2_ecran_stadt_1217 | AUS | règles « restent OFF » (stadt), POSE-N-PLAN |

## 1. L'ouverture

- Le profil de la GF est « chefin ». Il est dans la liste du bureau (host/schalter.js, PLANSPIEL_PROFILE) et dans la Leitung (chefin, master).
- Clé concept:planspiel_1215 AN : dans « Mein Zwilling », deux onglets, « Mein Zwilling » et « Planspiel ».
- Au clic sur « Planspiel » (host/PlanspielTor.jsx) :
  - la ville est chargée (planspiel.gen.js) et peinte AVANT les lectures ;
  - ohneFakezahlen AN : la marque est posée avant le démarrage, donc aucun nombre du monde factice ne s'affiche pendant le chargement ; à sa place, « nicht gelesen » ;
  - puis toutes les lectures partent en parallèle (host/quellen.js, quellenLesen) ; à leur retour, la ville est repeinte ;
  - les lectures sont refaites à CHAQUE ouverture de l'onglet ; les dossiers en cours sont relus toutes les 60 s ; jumeau_live AN : le pouls relit ce qui a bougé.
- Chaque lecture peut tomber seule. Elle vaut alors null, et la zone dit « nicht gelesen » (jamais 0).

## 2. Les zones de la ville, une par une

Légende des causes de vide : (a) clé AUS ; (b) la lecture existe, mais le contenu de sa table en prod n'est pas connu ici ; (c) rien ne l'alimente (pas codé).

Pour toutes les zones (b) : on ne sait PAS d'ici si elles sont pleines. Il faudrait lire la prod, ce qui m'est interdit. Mesure = « nicht gemessen ». Le banc qui le mesurerait est la tournée visuelle du Planspiel en clé AN (scripts/planspiel-1219/visuel-390.mjs), mais elle tourne sur des données de banc, pas sur la prod. Seul un relevé de la prod par COORD2 répond.

### 2.1 Les lectures de base (toutes les zones en dépendent)

| lecture | fonction de lecture | tables principales (selon la dernière migration qui définit la fonction) | clé | ce qu'elle alimente |
|---|---|---|---|---|
| soll | zwilling_soll_lesen (zwillingRegler/stundenKetteLaden.js) | non relevée ici | planspiel_1215 | Ziele, Bahnhöfe, Was wäre wenn |
| regler | zwilling_regler_lesen (zwillingRegler/etape7/stand.js) | zwilling_regler_soll, zwilling_frist, zwilling_vertretung, zwilling_autonomie_stufen, zwilling_katalog, zwilling_regler_verlauf | planspiel_1215 | valeurs réglées, Fristen, Vertretung |
| selbst | zwilling_selbststaendigkeit_lesen | zwilling_selbststaendigkeit, zwilling_katalog | planspiel_1215 | « Selbstständigkeit » |
| autonomie (GF et Admin seulement) | zwilling_autonomie_lesen | zwilling_autonomie, zwilling_katalog | planspiel_1215 | Stufe de chaque ligne du catalogue (onglet Einstellen) |
| meinZwilling | meinZwillingProfilLesen ou meinZwillingLesen (tagesberichtRepository) | non relevée ici | planspiel_1215 | « Du bist dran » (si les dossiers ne sont pas lus) |
| dossiers | ablaufGesten.liste (tagesbericht/ablaufRepository.js) | stockage clé-valeur state:ketten et koordination | planspiel_1215 | « Du bist dran », « bald », Läuft, intérieurs |
| modelle (GF et Admin) | tagesbericht_ablaeufe_lesen | tagesbericht_ablaeufe, tagesbericht_funktionen | planspiel_1215 | Fristen et Funktionen des pas |
| leitstand | leitstandLesen (zwillingRegler/leitstand/laden.js) | non relevée ici (semaines du Wochenplan, Fristen, historique, projets, Messung) | planspiel_1215 | la chaîne de la semaine, Regelkreis, Projekte der Woche, Baustellen, Wochenplan des intérieurs |
| eskalation | netz_eskalation_lesen | netz_eskalation_ketten, netz_eskalation_versionen (et le moteur du Netz) | planspiel_1215 | Eskalation |
| draehte | tagesbericht_draehte_lesen | tagesbericht_draht_entscheidungen | planspiel_1215 | Drähte |
| netzVerlauf | steuerungRepository.verlauf(28) | non relevée ici | planspiel_1215 | Netz, Spiegel, Steuerpult moteur |
| verteilung | zwilling_katalog_stand | zwilling_katalog, zwilling_anker | planspiel_1215 | Signale |
| katalog | zwilling_katalog_lesen | zwilling_katalog | planspiel_1215 | fiches, Läuft |
| verteilungLesung | netz_profil_verteilung_lesen | netz_profil_verteilung_versionen, tagesbericht_ablaeufe | planspiel_1215 | Abläufe (répartition par profil) |
| ereignisStarts | ereignisStartsLesen (zwillingRegler/q2rest/ereignisStart.js) | non relevée ici | planspiel_1215 | Signale (départs par événement) |
| autopilotStufen (GF et Admin) | autopilot_stufen_lesen | non relevée ici | autopilot_netz_1217 AN (CLES-AN-PROD 09:10Z) | Autopilot par domaine |
| einstellenStamm (GF et Admin) | lesbarStammLesen (host/einstellen/lesbar1219.js) | non relevée ici | einstellen_lesbar_1219 AN (déduit) | noms lisibles dans Einstellen |
| fil (Verlauf) | seitLesen (host/seitHost.jsx, tabelleLesen) | non relevée ici | seit_blick_1218 AN (n°65) | « Seit deinem letzten Blick » |
| baustellenNamen | baustellenNamenLesen, carnet des Stammdaten | stockage clé-valeur app:stammdaten | baustellen_1218 AN (n°65) | quartier des Baustellen |

### 2.2 Ce qui bouge (si la lecture rend des données)

| zone | source lue | clé AN | remarque |
|---|---|---|---|
| Onglets et cadre de la ville | aucune | planspiel_1215, design_premium_1218, ohne_maquette_1218 | toujours visible |
| « Du bist dran » / « Was bald zu dir kommt » | dossiers, sinon meinZwilling | planspiel_1215 | (b) |
| Regelkreis : chaîne de la semaine, Engpass, « Lücke der Kette » | leitstand (chaîne calculée comme le Leitstand) | planspiel_1215 | (b) ; le maillon 6 n'a jamais de chiffre : source = paie, non lue |
| Selbstständigkeit, Fristen réglées, Vertretung, Eskalation, Drähte, « Regeln an » | selbst, regler, leitstand, eskalation, draehte, carte des clés | planspiel_1215 | (b) |
| Signale de la ville | verteilung, ereignisStarts, carte des clés | planspiel_1215 | (b) |
| Was wäre wenn | soll, leitstand (historie, gemessen, messung), regler | planspiel_1215 | (b) |
| Läuft (Autopilot, Stufen) | dossiers, modelle, katalog, réglage local de l'Autopilot | planspiel_1215, autopilot_netz_1217 | (b) |
| Geschichten (Zusehen) | carte, verteilung, draehte, selbst, regler | planspiel_1215 | (b) |
| Fiche d'un élément (O7) | katalog, soll, chaîne, droits des écrans | planspiel_1215 | (b) |
| Projekte der Woche (au plus 3) | leitstand | planspiel_1215 | (b) ; lecture seule, rien n'est réglé sur Projekte |
| Quartier des Baustellen, KW par KW | leitstand + carnet des Stammdaten | baustellen_1218 | (b) |
| Zeitregler (une autre semaine, lecture seule) | les mêmes lecteurs | zeit_1218 | (b) |
| « Seit deinem letzten Blick » | Verlauf | seit_blick_1218 | (b) |
| Spiegel : ponts et file du Kompass (GF et Admin) | netzVerlauf + état local du Kompass | spiegel_1217 | (b) |
| Liste (bascule Karte / Liste) | les mêmes lectures | liste_1218 | (b) |
| Onglet « Einstellen » d'une fiche (GF) | soll, regler, selbst, autonomie, netzVerlauf, autopilotStufen, einstellenStamm | planspiel_1215, soll_gesten_1217, autopilot_netz_1217, einstellen_lesbar_1219, einstellen_erhalten_1219 | réglage par les portes serveur existantes ; (b) pour les valeurs affichées |
| Intérieurs (clic sur un élément) | voir § 2.3 | innen_ansicht_1218 + 16 domaines | |
| Intérieur d'un Ablauf (700 Abläufe) | les lectures brutes du Steuerpult : zwilling_ablauf_stufen_lesen (si vernetzung:kette_1217 AN), autopilot_stufen_lesen (Leitung), zwilling_auftraege_lesen (si vernetzung:ausfuehrer_1217 AN), Netz-Verlauf | ablauf_innen_1218 AN ; vernetzung:kette_1217 et ausfuehrer_1217 AN (CLES-AN-PROD 09:10Z) | (b) : tables zwilling_ablauf_stufe, zwilling_ablauf_kette, zwilling_auftraege |
| Tampons « Stand hh:mm » sous chaque intérieur | heure de la lecture de l'hôte | concept:v2_quellen_1218 | toujours vrai, jamais inventé |

### 2.3 Les intérieurs (clic sur un élément de la ville)

La table unique lesen/innen/zuordnung.gen.json compte 1 412 éléments :
- 1 327 ont un intérieur : zwilling 474, signale 202, profil 185, wochenplan 93, berichte 47, qm 46, finanzen 45, projekte 44, fuhrpark 37, verwaltung 34, material 27, kraftstoff 23, unterkunft 17, antraege 15, baustelle 14, kommunikation 11, fahrgemeinschaft 9, mitarbeiter 4 ;
- 85 disent « kein Inneres » : 48 sans maison (fiche seule), 29 paie (décision : source = paie, non lue), 3 sans famille du Zwilling, 2 « keine Bewertung von Personen », 1 Gesundheitsdaten, 1 document personnel, 1 « keine Quelle in der App ».

Ce que l'hôte passe à TOUS les intérieurs (host/innen.js, innenQuellen) : carte des clés, schalter, dossiers, noms des profils, semaines du Wochenplan (du Leitstand), Mitarbeiter [{ id, name }] et Baustellen (carnet des Stammdaten), Schichten à plat.
Clé innen_quellen_1218 AN : en plus, à l'ouverture d'un intérieur, la lecture de l'écran de l'app (host/innenQuellenJe.js, JE_DOMAENE), si la GF a la vue.
Une source que personne ne passe : le lecteur écrit « <source>: nicht gelesen ».

| intérieur (éléments) | clé | sources qui bougent | sources toujours vides et cause |
|---|---|---|---|
| Zwilling (474) | innen_zwilling AN | noms des profils (lecture locale) | aucune |
| Signale (202) | innen_signale_1218 : clé ? (AUS probable) | si AUS : rien, le clic montre la fiche d'hier | (a) si AUS ; si AN : meldungen (c), lecture qui demande l'identité de l'appareil |
| Profil (185) | innen_profile AN | dossiers, schalter | aucune ; la ligne de la paie n'est jamais affichée (décision) |
| Wochenplan (93) | innen_wochenplan AN | weeks, baustellen, mitarbeiter | sperren (c) : aucune lecture existante ; signale (c) |
| Berichte (47) | innen_berichte AN | weeks, baustellen | tbStand (c) : forme dérivée, aucune lecture ; signale (c) |
| QM (46) | innen_qm AN | nichtkonformitaeten (b, nichtkonformitaetenRepository.liste), baustellen, mitarbeiter | auditmappen, schulungen, einweisungen, unfaelle (c) ; signale (c) |
| Finanzen (45) | innen_finanzen AN | baustellen | rechnreg (c) : le Rechnungsausgang n'a pas de dépôt de lecture ; signale (c). Intérieur presque vide. |
| Projekte (44) | innen_projekte_1218 AUS (Chef) | rien : le clic montre la fiche d'hier | (a) |
| Fuhrpark (37) | innen_fuhrpark AN | uebersicht (b, fuhrparkRepository.uebersicht), mitarbeiter | fahrten (c) : calculé, pas une lecture ; signale (c) |
| Verwaltung (34) | innen_verwaltung AN | mitarbeiter | verwaltung (c) : verwaltungRepository.uebersicht fusionne la Personalakte, non passée exprès ; signale (c). Intérieur presque vide. |
| Material (27) | innen_material AN | uebersicht (b, materialRepository.uebersicht), baustellen, mitarbeiter | verwaltung (c, même raison) ; signale (c) |
| Kraftstoff (23) | innen_kraftstoff AN | leitstand et fahrzeuge (b, kraftstoffRepository), baustellen, mitarbeiter | signale (c) |
| Unterkunft (17) | innen_unterkunft AN | unterkuenfte (b, unterkunftRepository.liste), baustellen, mitarbeiter | signale (c) |
| Anträge (15) | innen_antraege AN | mitarbeiter | antraege (c) : sonstigeAntraegeRepository.uebersicht peut ÉCRIRE (Schicht-Abgleich), donc non appelée ; signale (c). Intérieur presque vide. |
| Baustelle (14 + chaque maison « bau.* ») | innen_baustelle AN | baustellen, mitarbeiter, schichten, dossiers | material, lager, fahrzeuge, unterkunft, tagesberichte, ln (c) : listes à plat que rien ne rend ; signale (c) |
| Kommunikation (11) | innen_kommunikation AN | rien | nachrichten, faeden, signale (c). Intérieur VIDE. |
| Fahrgemeinschaft (9) | innen_fahrgemeinschaft AN | fahrgemeinschaften, vorschlaege, probleme (b, repository fahrgemeinschaft), baustellen, mitarbeiter | signale (c) |
| Mitarbeiter (4 + chaque personne) | innen_mitarbeiter AN | mitarbeiter, schichten, dossiers | antraege, tankanfragen, tagesberichte, ln, unterkunft, fahrgemeinschaft, nachrichten (c) |

La source « signale » manque à 14 intérieurs (les 13 ci-dessus et Ablauf) : la file des signaux de la Lage n'a aucune lecture de l'app sous cette forme (NICHT_HIER, host/innenQuellenJe.js).

### 2.4 Les vues montées dans les intérieurs

| vue | clé | état |
|---|---|---|
| Zentrale (E6, « Eingestellt » / « Getan », 20 entrées : ap.*, auto.*, hand…) | quartier_autopilot_1218 AUS (n°67) | (a) : ces 20 éléments ouvrent leur intérieur générique |
| Quartiere (E5, bouton « Quartiere » de l'en-tête) | quartiere_echt_1218 : clé ? (AUS probable) ET v2_echte_daten AN | (a) si AUS : pas de bouton. Si AN : le calcul de la semaine du relais V2 (v2/anschluss/echt.js, lauf), (b) |
| Stadt V2 (V2StadtTor, sous la ville) | concept:v2_ecran_stadt_1217 AUS (restent OFF) | (a) : rien n'est chargé |

## 3. Le Steuerpult (sous la ville)

- Il ne s'affiche que si planspiel:pupitre_1217 est AN (host/PlanspielTor.jsx, PultPlatz). Son état en prod est « clé ? » : n°63 et n°65 rangent « pupitre_* » en AUS, n°69 n'allume que probe et stopp, mais n°68 parle d'un Steuerpult visible.
  - Si pupitre_1217 est AUS : AUCUN Steuerpult. probe_1218 et stopp_1217, allumées par n°69, n'ont aucun effet. (a)
  - Si pupitre_1217 est AN : voir ci-dessous.
- Ses lectures (host/pupitre/pupitreDaten.js, pultRohLesen) :
  - zwilling_ablauf_stufen_lesen (tables zwilling_ablauf_stufe, zwilling_ablauf_kette), seulement si vernetzung:kette_1217 AN (AN, CLES-AN-PROD 09:10Z) ; (b)
  - autopilot_stufen_lesen, Leitung seulement ; (b)
  - zwilling_auftraege_lesen (table zwilling_auftraege), seulement si vernetzung:ausfuehrer_1217 AN (AN, CLES-AN-PROD 09:10Z) ; (b)
  - steuerungRepository.verlauf(28), le Netz-Motor ; (b)
- Ce qui bouge (pupitre AN) : la liste des Abläufe par Bereich avec leur Stufe, leurs Aufträge, les filtres ; la Probe (probe_1218 AN, n°69) ; « Stopp je Bereich » et « Wieder starten » (stopp_1217 AN, n°69).
- Ce qui ne règle rien : PultRegler (régler par Ablauf, par Bereich, « Alles auf Maximum ») et MotorPult (Netz-Motor, Ketten) sont rendus en P1, sans geste, car pupitre_regeln_1217 et pupitre_motor_1217 sont AUS (n°68, n°69). (a)
  - La cause : ALLUMAGE-ORDRE E6. « Alles auf Maximum (außer paie) » et « Alle Ketten auf Maximum » montent aussi Projekte à 4. Correctif en cours : lot P-PROJEKTE-MAX (clé fix:planspiel_max_ohne_projekte_1220).

## 4. Liste courte des zones vides, avec la source qui manque

Vides à coup sûr :
1. Steuerpult, réglage (PultRegler, MotorPult) — (a) pupitre_regeln_1217 et pupitre_motor_1217 AUS ; attend P-PROJEKTE-MAX.
2. Steuerpult entier — (a) si planspiel:pupitre_1217 est AUS (clé ? : à confirmer par COORD2 ; si AUS, probe et stopp sont sans effet).
3. Intérieur Projekte (44 éléments) — (a) innen_projekte_1218 AUS (Chef).
4. Intérieur Signale (202 éléments) — (a) innen_signale_1218, clé ? (AUS probable) ; le clic montre la fiche d'hier.
5. Zentrale (20 entrées de l'Autopilot) — (a) quartier_autopilot_1218 AUS (n°67).
6. Bouton Quartiere — (a) quartiere_echt_1218, clé ? (AUS probable).
7. Stadt V2 sous la ville — (a) concept:v2_ecran_stadt_1217 AUS (restent OFF).
8. Intérieur Kommunikation — (c) nachrichten et faeden : aucune lecture de l'app.
9. Intérieur Finanzen — (c) rechnreg : le Rechnungsausgang n'a pas de dépôt de lecture.
10. Intérieur Anträge — (c) antraege : la seule lecture peut écrire, donc non appelée.
11. Intérieur Verwaltung et la partie Verwaltung/PSA de Material — (c) verwaltung et schulungen : la lecture fusionne la Personalakte.
12. Intérieur QM, en partie — (c) auditmappen, schulungen, einweisungen, unfaelle : aucune lecture.
13. Intérieurs Baustelle et Mitarbeiter, en partie — (c) material, lager, fahrzeuge, unterkunft, tagesberichte, ln, antraege, tankanfragen, fahrgemeinschaft, nachrichten : listes à plat que rien ne rend.
14. Intérieurs Berichte, Wochenplan, Fuhrpark, en partie — (c) tbStand, sperren, fahrten.
15. Ligne « signale » de 14 intérieurs — (c) la file des signaux de la Lage n'a pas de lecture sous cette forme.
16. Maillon 6 de la chaîne et 29 éléments « kein Inneres (paie) » — décision : source = paie, non lue (ce n'est pas un défaut).

Vides peut-être, selon le contenu de la prod — (b), « nicht gemessen » d'ici :
- toutes les zones du § 2.2 et les sources (b) du § 2.3 ;
- les tables à regarder en premier : zwilling_regler_soll, zwilling_selbststaendigkeit, zwilling_autonomie, zwilling_katalog, tagesbericht_ablaeufe, netz_eskalation_ketten, tagesbericht_draht_entscheidungen, netz_profil_verteilung_versionen, zwilling_ablauf_stufe, zwilling_auftraege, et les entrées clé-valeur state:ketten, koordination et app:stammdaten ;
- seul un relevé de la prod (COORD2) dira si elles sont vides.

## 5. À décider ou à vérifier (pour COORD2)

- planspiel:pupitre_1217 : AN ou AUS en prod ? Les ordres se contredisent (n°65 « pupitre_* » AUS, n°68 « Steuerpult visible »).
- planspiel:innen_signale_1218, planspiel:quartiere_echt_1218, planspiel:katalog_1217_1218 : aucun ordre ne fixe leur état. innen_signale ouvrirait 202 éléments.
- Les manques (c) demandent un lot de code chacun : une lecture pure pour Anträge (sans écriture), pour le Rechnungsausgang, pour les messages et fils, et une file des signaux pour les intérieurs.
