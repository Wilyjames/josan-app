# Relevé du concept sur h90 5f2a75edf24 — C2-PS-KONZEPT-T5, mission 6, 22.12.2026

Relevé seul, aucun code d'app. Carte des clés : `controle/CLES-PROD-1222-0816.tsv` (prod, 08:16Z ; absente = AUS).

## Comment lire
- **allumé et prouvé** = chaque clé de la section est lue dans `src/`, « an » en prod, et un banc qui la couvre est **vert** sur h90 (lancé par moi, UTC). Cela prouve le code, **pas** le rendu avec les vraies données de prod : rien n'a été lu dans la vraie base.
- **programmé mais éteint** / **pas programmé** / **incertain** : le morceau nommé dans la dernière colonne.
- Bancs lancés : 235 fichiers cités par ces clés, 4226 tests verts, 0 rouge (4 fichiers sortent « failed » uniquement pour un bloc de garde paie vide) ; plus 7 fichiers (assistant, listes bureau, véhicule) 96/96 ; suite Planspiel h90 2302/2302.
- « Fichier » : un exemple de fichier où la clé est lue (pas forcément tout le morceau) ; « banc » : un par clé ; chemins sous `src/modules/`.

## a) Concept V2 — les 67 sections qui n'étaient pas « 1 ALLUMÉ » le 20.12
**47** allumé et prouvé · **6** programmé mais éteint · **1** pas programmé · **13** incertain

| § | Titre | Statut | Clés | Fichier | Banc | Reste |
|---|---|---|---|---|---|---|
| 1.2 | Les 4 décisions | **allumé et prouvé** | v2_szenarien_echt_1219, v2_inverse_1219, v2_inverse_reel_1219, v2_fristen_echt_1219, v2_fristen_fragil_1219 | v2/ansicht/fristen/fristenEcht.js<br>v2/ansicht/fristen/fristenHost.jsx | v2/ohne-kopie-hotfix7-1219.test.jsx<br>v2/ansicht/fristen/fristen-8-3-8-4-1219.test.jsx<br>v2/ansicht/fristen/fristen-echt-1219.test.jsx (+2) | — |
| 1.3 | Usage quotidien | **incertain** | v2_ergebnis_1218, v2_ergebnis_echt_1219 | v2/ansicht/ergebnis/echt.js<br>v2/ansicht/ergebnis/schalter.js | v2/ansicht/ergebnis/ergebnis-1218.test.jsx<br>v2/ansicht/ergebnis/ergebnis-echt-1219.test.jsx | « amélioré ou seulement déplacé » le mois suivant : je n'ai pas vérifié au-delà de gewinnTafel.js |
| 1.4 | Critère directeur | **allumé et prouvé** | v2_entlastung_belegt_1219, v2_ecran_krise_1217, v2_krise_voll_1218 | v2/ansicht/V2Krise.jsx<br>v2/ansicht/inverse/EntlastungBelegt.jsx | src/c2-echt-rouges-1219/krise-echt-9-5.test.jsx<br>v2/ansicht/inverse/entlastung-belegt-1219.test.jsx<br>v2/recette/r34-ecrans-chromium.test.js | — |
| 2.1 | Même jour, plusieurs questions | **allumé et prouvé** | v2_ablaeufe_dossier_1220, v2_ziele_lage_abgleich_1220 | v2/ansicht/zwilling/zieleLageAbgleich1220.js<br>zwillingRegler/ablaeufeNeu/dossier.js | v2/ansicht/zwilling/ziele-lage-abgleich-1220.test.js<br>zwillingRegler/ablaeufeNeu/ablaeufe-dossier-1220.test.jsx | — |
| 2.4 | Trois usages de la simulation | **allumé et prouvé** | v2_prognose_ist_1220, v2_ecran_vergleich_1217, v2_szenarien_echt_1219, v2_buero_listen_1219 | v2/anschluss/bueroListen.js<br>v2/ansicht/szenarienEcht/modell.js | v2/ohne-kopie-hotfix7-1219.test.jsx<br>v2/recette/r34-ecrans-chromium.test.js<br>v2/resilienz/buero-listen-echt-1219-pglite.test.js (+1) | — |
| 2.5 | Limites de la photographie | **allumé et prouvé** | v2_kataloge_vergleich_1220 | v2/ansicht/selbst/katalogVergleich.js | v2/ansicht/selbst/kataloge-vergleich-1220.test.jsx | — |
| 3.2 | Cinq raisons | **allumé et prouvé** | v2_gewinn_marginal_1220, v2_ergebnis_1218, v2_team_unterkunft_1219 | v2/ansicht/ergebnis/schalter.js<br>v2/ansicht/tafelZusatz/gewinnTafel.js | planspiel1215/host/quartiere-team-1221.test.jsx<br>v2/ansicht/ergebnis/ergebnis-1218.test.jsx<br>v2/ansicht/tafelZusatz/tafel-gewinn-marginal-1220.test.jsx | — |
| 3.3 | Six essais de recette | **incertain** | — | — | — | essai 6 (radios) : ni clé ni banc identifiés |
| 3.4 | Deux essais historiques | **incertain** | — | — | — | R04/R07 rejoués : bancs « r07 » trouvés mais d'un autre chantier (agenten-*), pas la preuve du concept |
| 4.1 | Intégré / à vérifier | **programmé mais éteint** | v2_tausch_verlauf_1220, v2_erinnerung_empfaenger_1222, v2_erinnerung_antwort_1222 | v2/ansicht/tausch/TauschVerlauf.jsx | src/c2-i161d-1219/echt-r57-tausch-1219.test.jsx<br>v2/propagation/erinnerung-empfaenger-1222-pglite.test.js | destinataire et retrait du rappel : programmés et prouvés, AUS (C2-LUECKEN-A P1, C2-KONZEPT-RESTE p6d) ; à allumer ; dans la ville : bâtiment Kommunikation (planspiel:innen_modell_1222, AUS) |
| 4.2 | Parcours à prolonger | **programmé mais éteint** | v2_beleg_stand_1220, v2_lv_ursache_1220, v2_team_unterkunft_1219, v2_parcours_1222 | src/lib/lvUrsache1220.js<br>v2/ansicht/ressourcen/belegSicht.js | src/lib/lv-ursache-1220.test.js<br>planspiel1215/host/quartiere-team-1221.test.jsx<br>v2/ansicht/ressourcen/beleg-stand-1220.test.jsx<br>v2/modell/parcours-verlaengert-1222.test.jsx | T09, T10, T11, T14 : programmés et prouvés, AUS (C2-LUECKEN-A P2) ; à allumer. T08 : 17/17 dans Chromium |
| 5.3 | Relations et validité | **allumé et prouvé** | fix:v2_beziehung_wort_1220 | v2/dossier/beziehungWortTor.js | v2/dossier/beziehung-wort-1220.test.js | — |
| 5.4 | Identité et continuité | **programmé mais éteint** | v2_identitaet_1222 | voir la fiche | projekte/identitaet-1222.test.jsx | copie avec origine et cas ambigu : programmés et prouvés, AUS (C2-LUECKEN-A P3) ; à allumer. Le budget des projets garde la règle d'hier (manuel) ; dans la ville : fiche de la Schicht, Einsatzleitung (planspiel:innen_modell_1222, AUS) |
| 6.2 | Deux axes de qualification | **allumé et prouvé** | v2_messwert_art_1220 | v2/ansicht/tafelZusatz/artTafel.js | v2/ansicht/tafelZusatz/tafel-messwert-art-1220.test.jsx | — |
| 6.4 | Tableau de bord et dénominateurs | **allumé et prouvé** | v2_verlust_korrektur_1220 | v2/ansicht/tafel/verlust1220/verlustKorrektur1220.js | v2/ansicht/tafel/verlust-korrektur-1220.test.js | — |
| 6.5 | Échéance et couleur | **allumé et prouvé** | fix:v2_rot_datum_1220, v2_ordnung_regel_1220 | zwillingRegler/leitstand/ordnungRegel1220.js | v2/ansicht/lage/lage-rot-datum-1220.test.jsx<br>zwillingRegler/leitstand/ordnung-regel-1220.test.jsx | — |
| 7.3 | Contraintes et préférences | **allumé et prouvé** | v2_praeferenzen_1220 | v2/szenario/praeferenzen1220.js | v2/ziel/praeferenzen-1220.test.js | — |
| 7.6 | Preuve qu'une équipe existe | **allumé et prouvé** | v2_vertrag_prioritaet_1220 | v2/modell/auftrag.js | v2/kern/vertrag-prioritaet-1220.test.js | — |
| 7.7 | Nouveau chantier, A/B | **allumé et prouvé** | v2_team_unterkunft_1219 | v2/teamUnterkunft1219/index.js | planspiel1215/host/quartiere-team-1221.test.jsx | — |
| 7.8 | Logement, matériel, mobilité | **programmé mais éteint** | v2_ressourcen_1216, fix:v2_bett_doppelabzug_1222, fix:v2_material_doppelabzug_1222 | v2/ressourcen/buero.js | v2/ressourcen/r-c-ressourcen.test.js<br>v2/ressourcen/bett-abzug-1222.test.js | lits et matériel numéroté (C2-LUECKEN-A P4), stock de matériel (C2-KONZEPT-RESTE p6a) : programmés et prouvés, AUS ; à allumer ; dans la ville : bâtiments Unterkunft et Material (planspiel:innen_modell_1222, AUS) |
| 7.9 | Justificatif de faisabilité | **allumé et prouvé** | v2_ecran_krise_1217 | v2/ansicht/V2Krise.jsx | v2/recette/r34-ecrans-chromium.test.js | — |
| 8.1 | Jumeau inversé | **allumé et prouvé** | v2_inverse_1219, v2_inverse_reel_1219 | v2/ansicht/inverse/reelSchalter.js<br>v2/ansicht/inverse/schalter.js | v2/ansicht/inverse/relecture-inverse-1219.test.jsx<br>v2/ansicht/inverse/strategie-profile-1219.test.jsx | — |
| 8.2 | Ordre d'arbitrage | **allumé et prouvé** | v2_reserve_soll_1220, v2_ecran_choix_1219, v2_abwaegung_rang_1219 | v2/ansicht/choix/Choix.jsx<br>v2/ansicht/tafelZusatz/rahmenTafel.js | v2/c2-cles-2bis-1219.test.js<br>v2/ansicht/tafelZusatz/tafel-reserve-soll-1220.test.jsx<br>v2/ziel/abwaegung-rang-1219.test.jsx | — |
| 8.3 | Mesurer la fragilité | **allumé et prouvé** | v2_resilienz_1216, v2_szenarien_echt_1219 | v2/ansicht/szenarienEcht/modell.js<br>v2/resilienz/index.js | v2/ohne-kopie-hotfix7-1219.test.jsx<br>v2/resilienz/reinheit.test.js | — |
| 8.4 | Options qui expirent | **allumé et prouvé** | v2_fristen_echt_1219, v2_fristen_fragil_1219 | v2/ansicht/fristen/fristenEcht.js<br>v2/ansicht/fristen/fristenHost.jsx | v2/ansicht/fristen/fristen-8-3-8-4-1219.test.jsx<br>v2/ansicht/fristen/fristen-echt-1219.test.jsx | — |
| 8.5 | Niveau stratégique | **allumé et prouvé** | v2_ecran_krise_1217, v2_krise_echt_1219, v2_inverse_1219, fix:v2_wochen_montag_1218 | v2/ansicht/V2Krise.jsx<br>v2/ansicht/inverse/schalter.js | v2/ansicht/inverse/strategie-profile-1219.test.jsx<br>v2/ansicht/kriseEcht/krise-echt-1219-chromium.test.js<br>v2/ansicht/zwilling/wochen-montag-1218.test.js (+1) | — |
| 9.2 | Ce que comprend le moteur | **allumé et prouvé** | v2_ecran_krise_1217 | v2/ansicht/V2Krise.jsx | v2/recette/r34-ecrans-chromium.test.js | — |
| 9.3 | Trois plans | **allumé et prouvé** | v2_krise_finition_1218, v2_zwilling_suite_1218 | v2/ansicht/zwilling/kriseFinition.js<br>v2/ansicht/zwilling/modell.js | scripts/allumage-1218/allumer.test.mjs<br>v2/ansicht/zwilling/zwilling-suite-1218.test.jsx | — |
| 9.4 | Épreuve de résistance | **allumé et prouvé** | v2_krise_finition_1218 | v2/ansicht/zwilling/kriseFinition.js | scripts/allumage-1218/allumer.test.mjs | — |
| 9.5 | Chronologie d'une décision | **allumé et prouvé** | v2_bestaetigung_verantwortlich_1219, v2_inverse_1219 | v2/ansicht/inverse/schalter.js<br>v2/ansicht/verantwortlich/verantwortlich.js | v2/ansicht/inverse/strategie-profile-1219.test.jsx<br>v2/ansicht/verantwortlich/bestaetigung-verantwortlich-1219-chromium.test.js | — |
| 9.6 | Écran de 16 h 40 | **allumé et prouvé** | v2_krise_voll_1218 | v2/ansicht/V2Krise.jsx | src/c2-echt-rouges-1219/krise-echt-9-5.test.jsx | — |
| 10.2 | Poste de direction | **incertain** | v2_sicht_kanal_1220 | v2/propagation/kanal1220.js | v2/propagation/sicht-kanal-1220.test.js | clé sicht_kanal prouvée ; « grand écran » non identifié (aucun texte dans src) |
| 10.3 | Digitaler Zwilling, 4 modes | **allumé et prouvé** | v2_zwilling_reel_1219, v2_szenarien_echt_1219, v2_ecran_szenarien_1218, v2_ecran_modi_1218 | v2/ansicht/szenarienEcht/modell.js<br>v2/ansicht/zwilling/reel.js | scripts/allumage-1218/allumer.test.mjs<br>v2/ohne-kopie-hotfix7-1219.test.jsx<br>v2/ansicht/zwilling/modi-echt-1219.test.jsx | — |
| 10.4 | Mein Zwilling (bureau) | **allumé et prouvé** | fix:v2_mz_pflicht_alarm_1220 | v2/audit104/pflichtAlarm.js | v2/audit104/pflicht-alarm-1220.test.jsx | — |
| 10.6 | Zwilling-Steuerung | **allumé et prouvé** | v2_ecran_steuerung_1218, v2_steuerung_echt_1219, v2_pilot_1218, v2_pilot_1219 | v2/ansicht/zwilling/steuerungEcht.jsx<br>v2/pilot/branche.js | scripts/allumage-1218/allumer.test.mjs<br>v2/anschluss/steuerung-echt-1219.test.jsx<br>v2/pilot/pilot-1218.test.js (+1) | — |
| 10.7 | États à tester | **allumé et prouvé** | v2_profile15_ecran_1220, v2_bestaetigung_verantwortlich_1219 | v2/ansicht/verantwortlich/verantwortlich.js<br>v2/arbeit/organisation.js | v2/ansicht/verantwortlich/bestaetigung-verantwortlich-1219-chromium.test.js<br>v2/ansicht/zwilling/profile15-ecran-1220.test.jsx | — |
| 11.1 | Une responsabilité par résultat | **incertain** | v2_bestaetigung_verantwortlich_1219 | v2/ansicht/verantwortlich/verantwortlich.js | v2/ansicht/verantwortlich/bestaetigung-verantwortlich-1219-chromium.test.js | tâche attestée par le métier : non identifiée |
| 11.2 | Jumeau des fonctions de bureau | **allumé et prouvé** | v2_profile15_ecran_1220, v2_buero_listen_1219, v2_zwilling_echt_1218 | v2/anschluss/bueroListen.js<br>v2/ansicht/zwilling/echt.js | src/c2-seul-zwilling-echt-zugang-1219/echt-zugang.test.jsx<br>v2/ansicht/zwilling/profile15-ecran-1220.test.jsx<br>v2/resilienz/buero-listen-echt-1219-pglite.test.js | — |
| 12.1 | Événements entre modules | **programmé mais éteint** | v2_abschluss_ln_1220, v2_abschluss_nachweis_1220, v2_erste_schicht_bedingungen_1220, v2_baustelle_abschluss_1220, v2_events_factures_1219 **(éteinte)**, v2_unterkunft_storno_1220 | v2/anschluss/signale.js<br>v2/gedaechtnis/baustelleAbschluss.js | scripts/allumage-1218/allumer.test.mjs<br>v2/anschluss/baustelle-abschluss-1220.test.js<br>v2/personal/erste-schicht-bedingungen-1220.test.js (+3) | concept:v2_events_factures_1219 éteinte ; « offre ferme ou conditionnelle » pas programmé (Projekte manuel, décision) |
| 12.2 | Un dossier par incident | **allumé et prouvé** | v2_dossier_vier_sichten_1220, v2_dossier_akte_1220, v2_zuordnung_bestaetigen_1220 | planspiel1215/host/dossierInnen1221.js<br>v2/anschluss/ZuordnungBestaetigen1220.jsx | v2/anschluss/zuordnung-server-1220.test.jsx<br>v2/propagation/dossier-akte-1220.test.jsx<br>v2/propagation/dossier-vier-sichten-1220.test.js | — |
| 12.3 | Règles de notification | **allumé et prouvé** | v2_signale_buendeln_1220, v2_erinnerung_sofort_1218 | planspiel1215/host/kanalOrt1221.js<br>v2/anschluss/signaleZusatz1220.js | src/hf-ma-sicht-1129/b6bis-wa-leser-garde.test.js<br>v2/anschluss/signale-buendeln-1220.test.js | — |
| 13.1 | Plusieurs horizons | **allumé et prouvé** | v2_gesamt_frisch_1220, v2_wissen_am_1220, v2_naechste_24_std_1220, v2_plan_staende_1220, v2_horizont_90_1220, v2_ausfuehrung_basis_1220 | v2/ansicht/ausfuehrung/basis1220.js<br>v2/ansicht/zeitluecken1220/gesamtFrisch.js | v2/ansicht/ausfuehrung/ausfuehrung-basis-1220.test.jsx<br>v2/ansicht/zeitluecken1220/gesamt-frisch-1220.test.jsx<br>v2/ansicht/zeitluecken1220/horizont-90-1220.test.jsx (+3) | — |
| 13.2 | Quatre dates d'un fait | **allumé et prouvé** | v2_wissen_am_1220, v2_vier_daten_basis_1220 | v2/ansicht/zeitluecken1220/vierDaten.js<br>v2/ansicht/zeitluecken1220/wissenAm.js | v2/ansicht/zeitluecken1220/wissen-am-1220.test.jsx<br>v2/zeit/vier-daten-basis-1220.test.js | — |
| 13.3 | Fiabilité d'une source | **allumé et prouvé** | fix:v2_signal_doppel_1220 | v2/anschluss/signalDoppel1220.js | v2/anschluss/signal-doppel-1220.test.js | — |
| 13.6 | Semaine suivante illisible | **allumé et prouvé** | v2_vergleich_folgewoche_1220, v2_variante_neu_1220, fix:v2_antwort_woche_1220 | v2/ansicht/zeitluecken1220/folgewoche.js<br>v2/ansicht/zeitluecken1220/variante.js | v2/ansicht/zeitluecken1220/wissen-am-1220.test.jsx<br>v2/zeit/antwort-woche-1220.test.js<br>v2/zeit/variante-neu-1220.test.js | — |
| 14.1 | Dossier de décision | **allumé et prouvé** | v2_dossier_folge_1220, v2_dossier_wirkung_felder_1220, v2_gesten_natur_1220, v2_dossier_mehrere_auftraege_1220 | v2/ansicht/ausfuehrung/folge1220.js<br>v2/ansicht/entscheidung/wirkungFelder1220.js | v2/ansicht/ausfuehrung/dossier-folge-1220.test.jsx<br>v2/ansicht/entscheidung/gesten-natur-1220.test.jsx<br>v2/ansicht/entscheidung/wirkung-felder-1220.test.jsx (+1) | — |
| 14.2 | Cycle de vie | **allumé et prouvé** | v2_dossier_phasen_1220 | v2/ansicht/ausfuehrung/phasen1220.js | v2/dossier/speicher-r6.test.js | — |
| 14.4 | Reprise d'une opération partielle | **incertain** | v2_ausfuehrung_bleibt_1220, v2_wiederaufnahme_1220, v2_storno_bedingungen_1220 | v2/ansicht/ausfuehrung/stand.js<br>v2/ausfuehrung/storno1220.js | v2/ansicht/ausfuehrung/ausfuehrung-bleibt-1220.test.jsx<br>v2/ansicht/ausfuehrung/ausfuehrung-storno-1220.test.jsx<br>v2/ansicht/ausfuehrung/ausfuehrung-wiederaufnahme-1220.test.jsx | clés prouvées ; reprise vraiment partielle d'une opération à plusieurs ordres non vérifiée |
| 14.5 | Niveau 4 observé | **programmé mais éteint** | v2_geste_nachweis_1220, v2_empfaenger_pruefung_1220, autopilot:geld_1214 **(éteinte)** | v2/ansicht/ausfuehrung/nachweisAnzeige.js<br>v2/ausfuehrung/tore.js | src/audit-schirm-rendu.test.js<br>v2/ansicht/ausfuehrung/geste-nachweis-1220.test.jsx<br>v2/autonomie/empfaenger-pruefung-1220.test.js | autopilot:geld_1214 éteinte ; banc « AUTO-MAX » : des bancs le citent, couverture non vérifiée |
| 14.6 | Autorisation par geste | **incertain** | v2_stufe5_messung_1220, fix:v2_ja_veraltet_1220 | src/lib/vernetzung/jaVeraltet1220.js<br>src/lib/vernetzung/stufe5.js | src/lib/vernetzung/ja-veraltet-1220.test.js<br>src/lib/vernetzung/stufe5-messung-1220.test.js | « Ja » périmé prouvé ; dépendance entre ordres non vérifiée |
| 14.7 | Action ≠ résultat | **incertain** | v2_geste_nachweis_1220, v2_selbst_faelle_liste_1220 | v2/ansicht/ausfuehrung/nachweisAnzeige.js<br>v2/ansicht/selbst/faelleListe1220.js | v2/ansicht/ausfuehrung/geste-nachweis-1220.test.jsx<br>v2/ansicht/selbst/selbst-faelle-liste-1220.test.jsx | clés prouvées ; variante mixte en un seul ordre non vérifiée |
| 15.1 | Mémoire de résultat | **allumé et prouvé** | v2_lernen_ln_1220, v2_ergebnis_1218 | v2/ansicht/ergebnis/schalter.js<br>v2/gedaechtnis/lernenLn1220.js | v2/ansicht/ergebnis/ergebnis-1218.test.jsx<br>v2/gedaechtnis/lernen-ln-1220.test.js | — |
| 15.2 | Fiche d'une leçon | **incertain** | v2_lektion_schwelle_1220 | v2/gedaechtnis/lektion.js | v2/gedaechtnis/lektion-schwelle-1220.test.js | départs de nuit par plage : non identifié |
| 15.3 | Josan-Assistent | **allumé et prouvé** | v2_assistent_deckung_1220, v2_assistent_dossier_1220, v2_assistent_kontext_1220, v2_assistent_option_gueltig_1220, v2_assistent_typen_1220, v2_assistent_anwendung_1220 | v2/anschluss/assistent.js | v2/anschluss/assistent-dossier-1220.test.js<br>v2/anschluss/c3-assistent-anwendung-1220.test.js<br>v2/anschluss/c3-assistent-deckung-1220.test.js (+3) | — |
| 16.2 | Où construire | **allumé et prouvé** | v2_vertrag_felder_1220, v2_rueckkehr_ecran_1220, v2_dossier_statistik_1220 | v2/anschluss/rueckkehrEcht1220.js<br>v2/ansicht/entscheidung/StatistikKette1220.jsx | v2/anschluss/vertrag-felder-1220.test.jsx<br>v2/dossier/a63-buero-regel-1219.test.js<br>v2/ressourcen/rueckkehr-1219.test.js | — |
| 16.3 | Contrats de données | **allumé et prouvé** | v2_vertrag_alle_1220 | v2/anschluss/vertragEcht.js | v2/anschluss/vertrag-alle-1220.test.js | — |
| 16.4 | Calcul et performance | **incertain** | v2_teil_neuberechnung_1220 | v2/anschluss/teilRechnen1220.js | v2/anschluss/teil-neuberechnung-1220.test.js | clé prouvée ; aucune mesure de temps sur téléphone |
| 16.5 | Droits, confidentialité, audit | **allumé et prouvé** | v2_sicht_audit_1220, v2_sicht_baustelle_1220, v2_sicht_kanal_1220, v2_zuordnung_bestaetigen_1220 | v2/anschluss/ZuordnungBestaetigen1220.jsx<br>v2/anschluss/baustelleSicht1220.js | v2/anschluss/sicht-baustelle-1220.test.js<br>v2/anschluss/zuordnung-server-1220.test.jsx<br>v2/propagation/sicht-audit-1220.test.js (+1) | — |
| 16.7 | Raccordements précis | **allumé et prouvé** | v2_lage_verbraucher_1220 | v2/anschluss/lageVerbraucher.js | v2/anschluss/lage-verbraucher-1220.test.js | — |
| 16.8 | Recalculer / nouvel accord | **allumé et prouvé** | fix:v2_neubewerten_einheit_1220 | v2/zeit/neuBewertung168.js | v2/zeit/neubewerten-einheit-1220.test.js | — |
| 17.1 | Ordre de réalisation | **incertain** | v2_verdikt_rolle_1220, v2_dossier_mehrere_auftraege_1220 | v2/anschluss/verdiktRolle1220.js<br>v2/dossier/speicher.js | v2/anschluss/verdikt-rolle-1220.test.js<br>v2/dossier/mehrere-auftraege-1220.test.js | clés prouvées ; recette L0 jamais rejouée sur la prod (je ne l'ai pas fait) |
| 17.3 | Déploiement aux équipes | **allumé et prouvé** | v2_pilot_profil_1219, v2_pilot_1219, v2_vergleich_1219, v2_pilot_befunde_1220 | v2/ansicht/pilot/pilotDaten.js<br>v2/pilot/profilTor.js | v2/ansicht/pilot/pilot-befunde-1220.test.js<br>v2/pilot/pilot-173-174.test.js<br>v2/pilot/pilot-profil-1219.test.js (+1) | — |
| 17.4 | Déroulé du pilote | **allumé et prouvé** | fix:v2_pilot_abweichung_1220, v2_pilot_passage_1220, v2_pilot_1219 | v2/pilot/passage1220.js<br>v2/pilot/pilot1218.js | v2/pilot/pilot-1218.test.js<br>v2/pilot/pilot-173-174.test.js<br>v2/pilot/pilot-abweichung-1220.test.js | l'organisation humaine du pilote reste hors code |
| 18.5 | Preuves par livraison | **incertain** | — | — | — | pièces par pose (date simulée, valeur obtenue, bancs de droits) : docs/v2-1216/RECETTE.md non contrôlé ligne à ligne |
| 19.1 | Arbitrages à trancher | **allumé et prouvé** | v2_basis_auftrag_1220 | v2/ansicht/lage/basisAuftrag1220.js | v2/ansicht/lage/basis-auftrag-1220.test.js | — |
| 19.2 | Glossaire | **pas programmé** | fix:v2_messwert_luecken_1220, fix:v2_personentag_uhrzeit_1220 | v2/anschluss/messwertLuecken1220.js<br>v2/anschluss/personentagUhrzeitTor.js | v2/anschluss/messwert-luecken-1220.test.jsx<br>v2/l0/personentag-uhrzeit-1220.test.js | Projektierung n'est pas lue par la V2 (Projekte manuel, décision) ; le reste (2 clés) est allumé et prouvé |
| 20.7 | Portée et limites | **incertain** | — | — | — | E1–E6 / H1–H2 sur la prod et essai « navigateurs fermés » non faits ; registre généré sur la base du 18.12, donc pas à jour |

## b) Planspiel — konzept §3, §6, §7, §13
Base : la ville h90, les 137 clés `planspiel*` de la carte sont « an » (les clés des missions 3 et 4 ne sont pas encore posées). Statut donné d'après le code et les bancs ; « incertain » = je n'ai pas vérifié à l'écran.

### §3 — le présent
| Point | Statut | Ce que j'ai vu |
|---|---|---|
| Soll avec origine (6 rangs) | incertain | gesten/soll.js (réglage) ; les 6 rangs avec date et valeur atteignable non vérifiés sur chaque maillon |
| Ist avec source et fraîcheur, « geschätzt » | incertain | « geschätzt » seulement dans host/quellenLeser.js et tafelBahnhof1221.js, pas dans les fiches de la ville (plan/p4-blatt.js) |
| Écart en heures et couleur | incertain | non vérifié sans données réelles |
| Goulot du moment | incertain | mot « Engpass » dans p2/p4/p5 ; effet sur la priorité non vérifié |
| Perturbations arrivées, anticipation, temps mort | incertain | non vérifiés |
| Moteur : dernier / prochain passage | pas programmé | aucun texte « letzter/nächster Lauf/Tick » dans plan/ ni host/ |
| Niveau d'autonomie par action, avec historique | incertain | gesten/autonomie.js + selbst.js (réglage) ; l'historique exécutions/corrections/erreurs n'est pas vu dans la ville |
| Les 5 questions sur chaque point | pas programmé (sous cette forme) | la fiche a les onglets « Was ist das? », « Was passiert hier? », « Einstellen », « Was wäre, wenn? » ; aucun emplacement « Beweis / Was fehlt / Geste » |

### §6 — « Und wenn jetzt … ? »
| Point | Statut | Ce que j'ai vu |
|---|---|---|
| Krankmeldung / véhicule (copie de l'état présent) | allumé, banc vert | planspiel:wenn_simulation_1221 ; wenn-simulation-1221.test.jsx |
| Brouillons des réglages rejoués | allumé, banc vert | konzept_versuche_wenn_1222, konzept_versuche_ausfall_1222 ; bancs versuche-* |
| Machbarkeit (Baustelle / demande) | allumé, banc vert | planspiel:machbarkeit_1221 ; machbarkeit-1221.test.js |
| Neuer Auftrag A/B, crise 16:40 | allumé, banc vert | konzept_neu_ab_1221, konzept_krise_1221 / _1640 ; bancs konzept-* |
| Les 8 événements de propagation, joués sur l'état présent | incertain / partiel | planning modifié, fin de chantier, Aufnahme, expiration, LN refusé, accident : présents comme faits racontés du lecteur d'histoires, pas comme recalcul de la semaine |
| Les 46 signaux et les combinaisons | pas programmé (combinaisons) | signaux listés (46) et jouables en récit ; aucune combinaison « 3 malades + 5e chantier » recalculée (inventaire COORD2 point 10, non contredit) |
| Gestes du catalogue sur la copie | pas programmé | la ville écrit seulement des réglages (host/gesten : soll, selbst, fristen, vertretung, netz, autonomie, droits) |
| « Übernehmen » | pas programmé | le mot n'apparaît que pour renvoyer au Leitstand (host/gestenBruecke.js) |
| Cas du lundi 05:40 → 05:52 | incertain | existe comme scénario raconté (sz:kette.montag1600 et récits), pas comme rejeu sur l'état présent |

### §7 — les 12 capacités
| # | Capacité | Statut |
|---|---|---|
| 1 Voir | incertain (état, source et fraîcheur sur chaque point non vérifiés avec données réelles) |
| 2 Comprendre (« Warum? ») | partiel : « Warum? » présent dans p4/p5/p9 (engagement, lernen), chaîne des causes non tracée sur chaque point |
| 3 Contrôler le déroulé | incertain |
| 4 Prévoir | incertain (zeit / Folgewoche allumés côté V2, pas vérifiés dans la ville) |
| 5 Détecter l'anormal | incertain |
| 6 Recommander (heures débloquées) | pas programmé sur chaque point |
| 7 Simuler | allumé et banc vert, mais en plusieurs simulateurs séparés |
| 8 Optimiser | pas programmé |
| 9 Agir (« Übernehmen ») | pas programmé |
| 10 Rejouer et prouver | incertain (lesen/fil.js existe, banc fil.test.js vert ; pas vérifié sur chaque point) |
| 11 Apprendre | allumé, banc vert (konzept_lernen_1221 ; lernen1221-host.test.js) — effet réel de chaque geste non vérifié |
| 12 Répondre et former | partiel : planspiel:v2_assistent_stimme_1221 allumée, banc vert ; pas de « Frage an Josan » dans les fiches de la ville |

(Format : « # Capacité : statut ».)

### §7 — les 6 gestes, sur chaque point
| Geste | Statut |
|---|---|
| Bande Zwilling | incertain |
| Aperçu d'impact | pas programmé sur chaque point (seulement dans les simulateurs) |
| Tri par heures en jeu | pas programmé (aucun tri par heures dans plan/) |
| « Warum? » | partiel |
| « Und wenn? » | présent comme onglet « Was wäre, wenn? », pas sur chaque point |
| Fil de l'objet | incertain |

### §13 — les 8 critères d'acceptation
| # | Critère | Statut |
|---|---|---|
| 1 | Chaque chiffre : source et heure ; « nicht gelesen » ; « geschätzt » | incertain : « nicht gelesen » généralisé ; « geschätzt » rare |
| 2 | Les niveaux s'additionnent sur les deux axes | incertain (non vérifié) |
| 3 | Chaque rouge/orange : cause, responsable, options, bouton | pas programmé sur chaque point |
| 4 | Modules, Abläufe, profils, fonctions, lignes présents | partiel : daten.json porte 72 modules (73 demandés), 53 Modelle v1 (retirés sous pupitre_1217), 15 profils, 17 fonctions ; lecteur d'Abläufe vide jusqu'à la pose de la mission 3 (clé t5_ablaeufe) |
| 5 | Leitstand, Mein Zwilling, Regler, Lage, Cockpit, Josan lisent le même état | incertain |
| 6 | Le schéma se met à jour à l'arrivée d'un fait | incertain (puls : bancs verts ; pas vérifié en prod) |
| 7 | Le lundi du ch. 16 rejoué de bout en bout | incertain (voir §6) |
| 8 | Tout en allemand, simple, cliquable, rapide | incertain (la rapidité n'a pas été mesurée) |

## c) La ville à 390 et 1440 (porte réelle + ville, feuille de style de l'app, carte de prod ; données inventées, sans base)
La scène monte l'onglet « Mein Zwilling / Planspiel » et la ville, **pas** l'en-tête ni la navigation de l'app complète. Captures : `compte2/captures-releve-1222/`.
- **La barre « Mein Zwilling / Planspiel » ne couvre aucun texte** (chefin et einsatzleiter, 390 et 1440, haut de page et milieu ; mesuré par le DOM). Je ne reproduis donc pas le point 17 de l'inventaire dans cette scène.
- **À 390, des noms sortent de l'écran** : la carte est plus large que le téléphone ; « Vorausschau » (on lit « rausschau »), « Materialwirtschaft » (« Mate »), « Teamleiter », « Bestätigt » sont coupés au bord, et d'autres sont hors champ (Geschäftsführung, Projektmanager, Statistiker, QM…). La page elle-même ne défile pas en largeur.
- **À 1440**, aucun nom ne sort de l'écran.
- Non vérifié : un clic sur un onglet du bas a échoué (« element is not visible ») dans l'audit `visuel-390.mjs` à 390 en thème sombre ; cause non cherchée.
- Le bandeau « Live unterbrochen » des captures vient de la scène sans serveur.
