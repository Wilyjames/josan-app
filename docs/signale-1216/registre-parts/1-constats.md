# Groupe 1 : constats sur les émetteurs de signaux

Périmètre (ligne 1 de `perimetre.txt`) : `src/lib/entscheidungen.js`, `src/modules/ln/zeitbefundLnRegel1214.js`, `src/modules/zwillingRegler/anker.js`, `src/lib/zwilling/signalRegister.js`, `src/lib/zwilling/signalEinmal.js`, `src/lib/zwilling/drahtNkVerw1214.js`, `src/lib/zwilling/drahtT15.js`.

Ce que ces fichiers ne contiennent pas : aucun `insert into notifications`, aucun `cron.schedule` et aucun envoi push. Les règles de la file sont des **émetteurs client d'affichage** : Entscheidungsfeld, Kompass, Lage, Wochenvorrat et pastille de menu. Avec `zwilling:ein_zustand_1213` = an, la file mesurée est publiée au serveur (`zustandBeobachten`, entscheidungen.js:1378). Les liens Netz (R40/R41/S110/S111/S103) démarrent une étape d'Ablauf ou l'annoncent (« melden »). Ils ne sonnent pas eux-mêmes.

Import de paie relevé sans ouvrir le fichier : `signalRegister.js:22` importe `istLohnRegel` / `VORRAT_STANDARD` de `modules/tagesbericht/vorrat.js`. Ce fichier ne porte pas « lohn » dans son nom, mais il sert de garde de paie.

Les destinataires d'une règle de la file sont tous les profils dont `ansichtenVon(profil)` atteint `zielFuer(regel, profil)`, filtrés par `fuer` et `nurRecht`. Avec `zwilling:katalog_verteilung_1213`, on ajoute les profils de la ligne catalogue (anker.js) et ceux des Vertretungen. Avec `zwilling:alt_rueckbau_1213`, le catalogue seul décide.

## Tableau des émetteurs

| id / type | fichier:ligne | déclencheur | moment | destinataires (besitzer → écran) | canal actuel | clé | doublon avec |
|---|---|---|---|---|---|---|---|
| schicht_problem | entscheidungen.js:251 | Schicht au statut Problem (`problemSchichten`) | dès le statut, rang selon le début | teamleiter → plan (tout profil qui atteint plan) | file/Kompass + pastille | aucune (toujours) | glocke schicht_problem, ma_problem (anker.js:170,167), problem_gemeldet (:1819), S22 |
| ln_fehlt | entscheidungen.js:268 | prestation sans LN (`lnLeistungOhneNachweis` puis `lnFehlt`) | dès le jour dû, **sans attendre la validation du Zeitbefund** | lnb → ln (onglet zeitraum) | file + pastille | aucune | anforderung_ueberfaellig_ln, ln_zeitbefund_offen, ln-offenbach / n3-ln-kw (serveur, hors périmètre) |
| ln_abgelehnt | entscheidungen.js:276 | LN refusé 2× | après le 2e refus | lnb → ln (offen) | file + pastille | aucune | glocke ln_abgelehnt, ln_abgelehnt_eskalation, événement ln_abgelehnt |
| schicht_unbestaetigt | entscheidungen.js:287 | Schicht non confirmée | dès la planification, rang avant le départ | einsatzleiter → unbest ; qm → plan | file + pastille | aucune | anforderung_ueberfaellig_bestaetigung, glocke schicht_bestaetigung |
| kraftstoff_offen | entscheidungen.js:295 | demande Kraftstoff en attente | dès le dépôt | kraftstoff → fuel | file + pastille | aucune | glocke kraftstoff_anfrage, todo auto:anfrage, postfach tankgeld, anforderung_ueberfaellig_kraftstoff |
| beleg_fehlt | entscheidungen.js:303 | Tankbeleg manquant | dès le plein sans pièce | kraftstoff → fuel | file + pastille | aucune | glocke tankbeleg_mahnung / tankbeleg_fehlt, todo auto:beleg, postfach beleg |
| ma_nicht_planbar | entscheidungen.js:311 | Nachweis manquant, expiré ou non contrôlé (jour même) | le jour même | verwaltung → dokumente ; qm/TL/EL → plan | file + pastille | aucune | nachweis_laeuft_ab, pflicht_vor_einsatz, S16 |
| aufgabe_ueberfaellig | entscheidungen.js:319 | tâche dont la Frist est dépassée | après la Frist | teamleiter → todosall, **sans filtre sur le titulaire** | file + pastille | aucune | glocke aufgabe_erinnerung / aufgabe_eskaliert |
| einweisung_fehlt | entscheidungen.js:331 | Einweisung non signée | **au début de la Schicht** (frist = beginn, l.1212) | einsatzleiter → plan | file + pastille | aucune | aucun |
| kontrolle_offen | entscheidungen.js:339 | contrôle commencé, non fini (un compte) | aucune échéance | verwaltung → dokumente ; qm → entscheidungen | file + pastille | aucune | S26 (non porté) |
| abwesenheit_offen | entscheidungen.js:354 | absence face à une Schicht, non clarifiée | dès le conflit | verwaltung → abwesenheiten (protégée, jamais élargie) | file + pastille | aucune | glocke abwesenheit_konflikt |
| material_nicht_bereit | entscheidungen.js:391 | « Nicht erhalten » ou matériel non prêt | jour de la Schicht | material → material | file + pastille | aucune | glocke material_nicht_erhalten, S80 |
| unterkunft_fehlt | entscheidungen.js:413 | Schicht sans hébergement | avant la Schicht (rang 72 h) | unterkunft → unterkunft | file + pastille | aucune | S90 |
| lohn_ist_abweichung | entscheidungen.js:430 | écart d'heures confirmé, non décompté | après confirmation | lohn → lohnmonat (protégée) | file + pastille | aucune | glocke ist_abweichung |
| fahrt_nach_planaenderung | entscheidungen.js:457 | covoiturage devenu faux après un changement de plan | dès le changement | fahrgemeinschaft → fahrgemeinschaft | file + pastille | aucune | S70 |
| bericht_kritisch | entscheidungen.js:475 | rapport critique non traité | dès le rapport | chefin → berichte ; teamleiter → koord ; master → berichte | file + pastille | aucune | glocke bericht_gemeldet |
| aufgabe_blockiert | entscheidungen.js:485 | tâche bloquée | dès le blocage | teamleiter → todosall | file + pastille | aucune | aucun |
| lohn_abrechnung_ungesehen | entscheidungen.js:507 | décompte du Lohn-Manager non vu par les 3 regards | après le décompte | chefin → durchfuehrung ; nurFuer chefin/TL/master **seulement si nur_recht = an** | file + pastille | `entscheidungen:nur_recht` (filtre) | glocke zeitbefund_abgerechnet |
| ln_scan_ohne_zuordnung / ln_freigabe_ohne_empfaenger / ln_unterschrift_fehlt / ln_ruecklauf_zu_pruefen / ln_zuordnung_abweichung | entscheidungen.js:538-581 | états du Postfach LN | dès l'état, « relances non activées » (l.534) | lnb → ln (postfach) | file + pastille | aucune | glocke ln_* |
| pflicht_vor_einsatz | entscheidungen.js:611 | obligation non couverte pour la période du besoin | avant l'affectation | verwaltung → dokumente ; qm/TL/EL → plan | file + pastille | aucune | ma_nicht_planbar, nachweis_laeuft_ab, S15 |
| ln_korrektur_angefordert | entscheidungen.js:648 | correction demandée (terrain ou client) | dès la demande | lnb → ln | file + pastille | aucune | glocke ln_in_korrektur |
| nachweis_laeuft_ab | entscheidungen.js:698 | pièce expirant avant des Schichten planifiées | **avant** l'échéance (Vorschau) | verwaltung ; master/chefin/verwaltung → dokumente ; TL/EL/qm → plan | file + pastille | aucune | glocke dokument_ablauf, S14/S17, ma_nicht_planbar |
| fahrzeug_tuev_laeuft_ab | entscheidungen.js:724 | TÜV expiré ou expirant | horizon `fuhrparkHorizontTage()`, 30 j par défaut, avant l'échéance | fuhrpark → fzwartung | file + pastille | horizon : zwilling:q1_konzept_1213 + fristen_wirken_1213 | glocke fz_tuev, fahrzeug_tuev, tick 20261130020000 / 20261204200100 |
| fuehrerschein_laeuft_ab | entscheidungen.js:738 | permis d'un Fahrer planifié invalide le jour de la Schicht | **seulement une fois expiré** | fuhrpark → fzfuehrerschein | file + pastille | aucune | glocke fz_fuehrerschein, S54, S103 |
| material_rueckgabe_ueberfaellig | entscheidungen.js:752 | matériel encore dehors | après la fin de l'Einsatz (aucun nombre de jours ici) | material → matverfolgung | file + pastille | aucune | glocke material_rueckgabe_faellig, material:rueckgabe_faellig, radar |
| monat_nicht_abschliessbar | entscheidungen.js:760 | mois non bouclable | à partir du 25 | lohn → lohnmonat (protégée) | file + pastille | aucune | aucun |
| nk_wirksamkeit_offen | entscheidungen.js:818 | mesures faites, efficacité non vérifiée | après déclaration | qm → abweichungen | file + pastille | aucune | R41, S111 |
| nk_frist_ueberschritten | entscheidungen.js:826 | mesure en retard | **après** la Frist | qm → abweichungen | file + pastille | aucune | R40, S110 |
| dokument_auffaelligkeit | entscheidungen.js:855 | 7 sortes d'incohérences du Datencenter | aucune échéance | teamleiter → datencenter | file + pastille (info) | aucune | aucun |
| kette_schritt_wartet | entscheidungen.js:1624 | étape de Kette en attente | dès que l'étape est au tour du profil | besitzer **fixe einsatzleiter**, fait limité à `fuer` → lage | file / Lage + pastille | `smart.kette_kompass` | glocke kette_freigabe_noetig |
| nk_bewertung_offen | entscheidungen.js:1645 | Abweichung non évaluée | dès la saisie | qm → abweichungen | file + pastille | `qm:nk_bewertung_offen` | glocke nichtkonformitaet_qm_neu, S27/S28 |
| anforderung_ueberfaellig_{bestaetigung,ln,kraftstoff,verfuegbarkeit,anschlaege,checkliste} | entscheidungen.js:1700-1706 | Frist d'une Anforderung dépassée, réponses manquantes | **après** la Frist | EL / lnb / kraftstoff / TL / TL / TL → showroom ; catalogue : une seule ligne 9f00b5cd46 (anker.js:51-56) | file seule (pastille:false) | `entscheidungen:anforderung_ueberfaellig` | schicht_unbestaetigt, ln_fehlt, kraftstoff_offen |
| tausch_offen | entscheidungen.js:1707 | échange de Schicht non tranché | dès le dépôt | einsatzleiter → antr | file seule | `entscheidungen:tausch_offen` | glocke tausch_entscheiden |
| lv_alarm | entscheidungen.js:1711 | Los à ≤ 1/4 du Soll | au franchissement du seuil | projektmanager → projekte | file seule | `entscheidungen:lv_alarm` | glocke lv_alarm, stunden_ohne_lv |
| bestand_niedrig | entscheidungen.js:1715 | stock sous le minimum | dès le passage sous le seuil | material → material | file seule | `entscheidungen:bestand_niedrig` | glocke material_bestand_niedrig, material:nachbestellen, tick serveur 20261204200140 |
| fahrzeug_bedarf | entscheidungen.js:1719 | Einsatz avec besoin d'auto sans véhicule | avant l'Einsatz | fuhrpark → fzzuord | file seule | `entscheidungen:fahrzeug_bedarf` | glocke fz_bedarf, S57 |
| rechnung_fehlt | entscheidungen.js:1723 | chantier actif **de la semaine** sans n° de facture ni coche RE | semaine en cours (C2) ; toutes les semaines à LN accepté (N3) | lnb → plan | file ; pastille si la clé N3 est AN | `entscheidungen:rechnung_fehlt` ou `business:rechnung_fehlt_alle_wochen_1213` | todo auto:re |
| rechnung_ueberfaellig | entscheidungen.js:1743 | Zahlungsziel dépassé | après l'échéance | chefin → finanzen | file + pastille | `business:rechnung_ueberfaellig_1213` | aucun |
| bg_anzeige_frist | entscheidungen.js:1747 | accident du Verbandbuch sans décision BG | « Frist 3 Tage » (calendaires, pas de WT) | verwaltung → medizinisch (pas la GF) | file + pastille | `business:bg_unfallanzeige_frist_1213` | glocke arbeitsunfall, événement arbeitsunfall |
| stunden_ohne_lv | entscheidungen.js:1751 | heures sans position LV | après saisie | projektmanager → projekte | file + pastille | `business:stunden_ohne_lv_position_1213` | lv_alarm |
| traeger_ohne_recht | entscheidungen.js:1756 | porteur d'une fonction sans droit sur l'étape | permanent | master → stamm | file + pastille | `n3:q2_reste_1213` | aucun |
| problem_gemeldet | entscheidungen.js:1819 | « Problem melden » non lu | dès le message | einsatzleiter → msgs | file seule | `zwilling:q2_konzept_1213` | schicht_problem, glocke ma_problem |
| ln_zeitbefund_offen | zeitbefundLnRegel1214.js:20 | Ist-Zeiten d'une semaine écoulée non validées, LN non belegt | après la fin de la semaine | lnb → ln ; objectif ln_3t | file seule | `concept:zeitbefund_ln_1214` | ln_fehlt |
| R40 (meldet) | drahtNkVerw1214.js:22 | regel:nk_frist_ueberschritten | après la Frist | étape #2 de l'Ablauf nichtkonformitaet en cours | relance d'étape Netz | `zwilling:autopilot_1214` + `autopilot:verw_1214` | nk_frist_ueberschritten |
| R41 (meldet) | drahtNkVerw1214.js:24 | regel:nk_wirksamkeit_offen | après déclaration | étape #3 | relance d'étape | idem | nk_wirksamkeit_offen |
| S110 (startet) | drahtNkVerw1214.js:26 | nk_frist_ueberschritten, aucun Ablauf en cours | **après** la Frist | Ablauf nichtkonformitaet | démarrage d'Ablauf | idem | R40 |
| S111 (startet) | drahtNkVerw1214.js:28 | nk_wirksamkeit_offen, aucun Ablauf en cours | après déclaration | Ablauf nichtkonformitaet | démarrage d'Ablauf | idem | R41 |
| S103 (startet) | drahtT15.js:36 | fait serveur fuehrerschein:laeuft_ab | de J-30 à J+30 après l'échéance | Ablauf fuehrerschein_kontrolle | démarrage, après le « Ja » de la Leitung ; clé encore AUS | `fuhrpark:fuehrerschein_d2_1204` | S54, fuehrerschein_laeuft_ab, glocke fz_fuehrerschein |
| adac_laeuft_ab (cité) | signalRegister.js:48 | tick serveur fuhrpark_adac_ticken | défini dans la migration, hors périmètre | fuhrpark → fzadac (glocke fz_adac) | cloche serveur | `fuhrpark:adac_frist_1204` | aucun |
| miete_ende (cité) | signalRegister.js:51 | tick serveur material_miete_ende_ticken | défini dans la migration, hors périmètre | material → material (glocke mat_miete_ende) | cloche serveur | `material:miete_ende_server_1204` | l2-fristen (hors périmètre) |
| repli de la Glocke | signalEinmal.js:297 | liste de cloches d'une personne | à la lecture | la personne | affichage seul (et gestes propagés) | `netz:signal_einmal_1204` | aucun |

## Vérification des défauts

**C.1 (trop tôt)**
- rechnung_fehlt sur la semaine en cours : **PARTIEL**. entscheidungen.js:1726 dit « Eine aktive Baustelle **dieser Woche** hat weder Rechnungs-Nr. noch RE-Haken ». Sous `entscheidungen:rechnung_fehlt`, la règle vise donc la semaine en cours. La clé `business:rechnung_fehlt_alle_wochen_1213` (l.1723) la rallume « toutes les semaines à LN accepté ». La source `rechnungFehlt` (useC2Quellen) est hors de mon périmètre.
- l3-klaerung-fristen +2 WT : hors de mon périmètre.
- ln_fehlt avant validation du Zeitbefund : **VRAI**. entscheidungen.js:268-273 ne pose aucune condition sur le Zeitbefund. La règle ln_zeitbefund_offen (zeitbefundLnRegel1214.js:20-24) est ajoutée à côté, avec pastille:false. Elle ne suspend pas ln_fehlt, et les deux faits coexistent.

**C.2 (trop tard)**
- Pas de cron pour netz_motor_ticken : hors de mon périmètre.
- einweisung_fehlt au début de la Schicht : **VRAI**. entscheidungen.js:336 : « Die Schicht beginnt, ohne dass die Einweisung unterschrieben vorliegt ». eintrag() prend frist = beginn (l.1212) : la seule avance est le tri de 72 h, aucune Frist n'est fixée avant.
- fuehrerschein_laeuft_ab seulement une fois expiré : **VRAI**. entscheidungen.js:742-743 : « Führerschein … ist nicht gültig … an diesem Tag abgelaufen ». Le nom dit « läuft ab », mais la règle n'avertit pas avant. Le jumeau S103 (drahtT15.js:37, fenêtre de 30 j) a sa clé AUS (l.22).
- BG : **PARTIEL**. bg_anzeige_frist (entscheidungen.js:1747-1750) dit « Frist 3 Tage » en jours calendaires et va à besitzer verwaltung / ziel medizinisch, pas à la GF. arbeitsunfall#3 et la GF à J+3 sont hors de mon périmètre.
- NK S110/S111 démarrent après la Frist : **VRAI** pour S110 (drahtNkVerw1214.js:26-27 : déclencheur regel:nk_frist_ueberschritten = Frist déjà passée ; aucun lien n'existe avant l'échéance). **PARTIEL** pour S111 (l.28-29) : il part quand les mesures sont déclarées faites, sans lien avec une Frist.
- l1-abgelehnt-ohne-ersatz à J-1 : hors de mon périmètre.

**C.3 (délais)**
- Paliers 1/2/3/5 WT (reglerSimulation.js) : hors de mon périmètre.
- tankbeleg_mahnung 3/7/14 j : hors de mon périmètre. signalEinmal.js:58 ne cite que la forme d'id `ks-beleg-mahnung:<pièce>:<jours>` (un palier en jours).
- material_rueckgabe 7 j : hors de mon périmètre. entscheidungen.js:752-757 ne porte aucun nombre de jours.
- vorschuss / nachtrag 10 WT : hors de mon périmètre.

**C.4 (doublons)**
- TÜV : **VRAI**. Règle fahrzeug_tuev_laeuft_ab (entscheidungen.js:724), cloches fz_tuev et fahrzeug_tuev (signalRegister.js:129-130 ; anker.js:233-234, deux lignes de catalogue), tick serveur 20261130020000 (signalEinmal.js:49). fahrzeug_tuev est exclu du repli (signalEinmal.js:73-75).
- Führerschein : **VRAI**. Règle :738, cloche fz_fuehrerschein (serveur 20261130160100, signalEinmal.js:52), S54 et S103 (drahtT15.js:36,116).
- Bestand : **VRAI**. bestand_niedrig (:1715), cloche material_bestand_niedrig, material:nachbestellen (signalRegister.js:134,143).
- Miete : **PARTIEL**. miete_ende serveur (signalRegister.js:51) ; l2-fristen est hors de mon périmètre.
- LN de la semaine : **PARTIEL**. Côté client : ln_fehlt + anforderung_ueberfaellig_ln + ln_zeitbefund_offen. ln-offenbach et n3-ln-kw sont hors de mon périmètre.
- LV : **VRAI**. lv_alarm (règle :1711 et cloche anker.js:266) et stunden_ohne_lv (:1751).
- Bestätigung : **VRAI**. schicht_unbestaetigt (:287), anforderung_ueberfaellig_bestaetigung (:1691) et cloche schicht_bestaetigung.
- Kraftstoff / Beleg : **VRAI**. kraftstoff_offen et beleg_fehlt, plus 5 canaux chacun (signalRegister.js:136-145) et anforderung_ueberfaellig_kraftstoff.
- Aufgabe : **VRAI**. aufgabe_ueberfaellig (:319) et les cloches aufgabe_erinnerung / aufgabe_eskaliert (anker.js:271-272).
- Problème chantier : **VRAI**. schicht_problem (:251), problem_gemeldet (:1819), cloches schicht_problem et ma_problem.
- Nachweis / BG : **VRAI**. ma_nicht_planbar, pflicht_vor_einsatz, nachweis_laeuft_ab et cloche dokument_ablauf ; bg_anzeige_frist, cloche arbeitsunfall et événement arbeitsunfall.
- netz:signal_einmal_1204 replie seulement l'affichage : **VRAI**. signalEinmal.js:297-322 enrobe `list` et les gestes. L'émission, l'insert et le push restent inchangés. Le repli ne couvre que 9 signaux, et tankbeleg_fehlt n'est jamais replié (l.70, praefix null).

**C.5 (mauvais profil)**
- Six anforderung_ueberfaellig_* sur une seule ligne de catalogue : **PARTIEL**. anker.js:51-56 rattache les six flux à 9f00b5cd46. Sous katalog_verteilung, tous reçoivent donc la même liste de profils, alors que leurs besitzer diffèrent (entscheidungen.js:1691-1696). Le contenu v=einsatzleiter,lohn de la ligne est hors de mon périmètre.
- dokument_auffaelligkeit, 3 cibles : hors de mon périmètre pour le compte. Ici, un seul besitzer (teamleiter, ziel datencenter, :858), et les destinataires dépendent de roles.js.
- kontrolle_offen : **PARTIEL**. besitzer verwaltung, ziel dokumente (:346). Le QM ne la reçoit que dans la file (QM_ZIEL_FILE), alors que les Baustellenkontrollen sont son travail.
- schicht_problem : **PARTIEL**. besitzer teamleiter (:254), mais problem_gemeldet (même famille de fait) a besitzer einsatzleiter (:1820).
- TÜV / Führerschein, le catalogue ajoute material : hors de mon périmètre pour le contenu. Le mécanisme d'ajout sans retrait (entscheidungen.js:1432-1438) est confirmé.
- lohn_abrechnung_ungesehen : **PARTIEL**. nurFuer chefin/TL/master (:512) n'agit que si `entscheidungen:nur_recht` = an (l.1356-1358). Sinon, tout profil qui atteint durchfuehrung la reçoit.
- kette_schritt_wartet : **PARTIEL**. besitzer fixe einsatzleiter (:1628) quel que soit le profil qui doit agir ; seul `fuer` restreint. Le cas « master + EL » est hors de mon périmètre.
- aufgabe_ueberfaellig / aufgabe_blockiert : **VRAI**. besitzer teamleiter, ziel todosall (:322, :488), sans `fuer` ni filtre sur le titulaire : tout profil qui atteint todosall voit toutes les tâches en retard ou bloquées.
- 6 règles hors registre : **VRAI**. signalRegister.js:61-65 ne lit que ENTSCHEIDUNG / SCHALTER / C2. N3_REGELN (4), Q2 problem_gemeldet et ZB_LN ln_zeitbefund_offen en sont absents, et aussi de REGEL_ANKER (anker.js:16, « 46 règles »).
- nicht_anwendbar sans destinataire : hors de mon périmètre.

**C.6 (sans Ablauf)** : **PARTIEL**. drahtT15.js:103-126 liste 11 liens de règles (S14, S15, S16, S22, S26, S27, S54, S57, S70, S80, S90) sans clé ni portage serveur. Ces règles ne démarrent aucun Ablauf côté serveur. La liste complète des signaux sans Ablauf est hors de mon périmètre.
