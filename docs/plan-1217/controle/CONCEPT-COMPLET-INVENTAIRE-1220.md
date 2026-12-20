# Concept V2 complet : ce qui manque après le train 7 (inventaire du 20.12.2026)

## Résumé
- **106 sections** (§1.1 à §20.7). **39 sont complètes en prod et allumées.** 26 sont en prod mais éteintes (au moins en partie), 8 attendent le train 7, 27 ne sont pas entièrement programmées, 6 sont incertaines.
- **PAS PROGRAMMÉ (27)**, par thème :
  - Lage, chiffres et données : 2.1 (geste « Mit Lage abgleichen »), 4.2 (alertes LV d'une même cause), 6.4 (perte établie et corrections), 6.5 (écran qui explique l'ordre des urgences), 7.3 (préférences véhicule, matériel, bureau), 7.6 (priorité contractuelle par poste).
  - Propagation, signaux et temps : 12.1, 12.2, 13.2, 13.3, 13.6.
  - Décision et exécution : 14.1, 14.2, 14.6, 14.7 (le point commun : un dossier ne porte qu'un seul ordre, et le cycle de vie n'est pas stocké).
  - Architecture et droits : 10.2, 16.2, 16.3, 16.5, 16.7, 16.8.
  - Pilote, recette et preuves : 17.1, 17.3, 17.4, 18.5, 20.7 ; Projektierung : 19.2.
- **EN PROD MAIS ÉTEINT (26)** : écrans R3 Krise, Vergleich, Szenarien, Steuerung, Inverse, Choix, Pilot et Ergebnis (1.2, 1.3, 1.4, 2.4, 2.5, 3.2, 7.7, 7.9, 8.1 à 8.5, 9.2 à 9.6, 10.3, 10.6, 10.7, 11.1, 11.2, 15.1) ; signaux et rappels (12.3) ; argent hors paie (14.5).

Sources (lecture seule) : concept `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` ; `docs/v2-1216/COUVERTURE.md` ; `docs/v2-1216/REGISTRE-LIVRAISON.md` (§ → module) ; relevé ligne par ligne `docs/plan-1217/audit/RESTE-CONCEPT-1220-A.tsv` et `-B.tsv` (branches `c3/reste-concept-a-1220` et `-b-1220`, 20.12 vers 03:00) ; fiches de `docs/schalter` dans le train 7 (33701ecede) ; clés de la prod réelle (`prod.tsv`) ; liste des fiches en prod (`prodfiches.txt`).
Méthode : pour chaque point « pas codé » du relevé, j'ai cherché si le lot proposé existe maintenant (une fiche dans le train 7 et la clé lue dans du code de `src/`), puis j'ai pris l'état de sa clé en prod. Pour chaque point « éteint par décision », j'ai repris l'état actuel de la clé en prod.
Statut d'une section = le pire état de ses morceaux (PAS PROGRAMMÉ, puis ÉTEINT, puis TRAIN 7). Clés : sans préfixe = `concept:` ; `fix:` est écrit quand c'est le cas.
Limite : je n'ai pas relu chaque fonction. « Programmé » veut dire : une fiche existe et sa clé est lue dans du code de `src/` (en dehors des tests). Les sections sans point ouvert dans le relevé suivent le registre (modules dont la clé principale est « an »).

## Tableau

| § | Titre court | Statut | Clé(s) | Preuve | Ce qui manque |
|---|---|---|---|---|---|
| 1.1 | Ce que Josan doit décider | 1 ALLUMÉ | v2_fuenf_fragen_1220, v2_versprechen_1219 | src/modules/v2/ansicht/lage/FuenfFragen.jsx | — |
| 1.2 | Les 4 décisions | 2 ÉTEINT | v2_szenarien_echt_1219, v2_inverse_1219, v2_inverse_reel_1219, v2_fristen_echt_1219, v2_fristen_fragil_1219 | src/modules/v2/ansicht/lage/zuPruefen1220.js (fix:v2_lage_zu_pruefen_1220, allumée) | Allumer Szenarien, Inverse et Fristen |
| 1.3 | Usage quotidien | 2 ÉTEINT | v2_ergebnis_1218 (aus), v2_ergebnis_echt_1219 | src/modules/v2/ansicht/ergebnis/ | Le bilan du soir est éteint. « Le mois suivant : amélioré ou seulement déplacé » est seulement en partie dans tafelZusatz/gewinnTafel.js (incertain) |
| 1.4 | Critère directeur | 2 ÉTEINT | v2_entlastung_belegt_1219, v2_ecran_krise_1217 (aus), v2_krise_voll_1218 (aus) | src/modules/v2/ansicht/krise/ | Heures libérées et parcours inaugural : éteints |
| 2.1 | Même jour, plusieurs questions | 5 PAS PROGRAMMÉ | v2_ablaeufe_dossier_1220 (an) ; v2_ziele_lage_abgleich_1220 (inexistante) | src/modules/zwillingRegler/ablaeufeNeu/AblaeufeDossier.jsx | Geste « Mit Lage abgleichen » dans Ziele : aucun code (et l'hôte Steuerung est éteint) |
| 2.2 | Les 69 h du lundi | 1 ALLUMÉ | fix:v2_lage_drei_gesten_1220 | src/modules/v2/ansicht/lage/DreiGesten.jsx | — |
| 2.3 | −53 et « machbar » ensemble | 1 ALLUMÉ | v2_zeit_1216 | src/modules/v2/zeit/ | — |
| 2.4 | Trois usages de la simulation | 2 ÉTEINT | v2_prognose_ist_1220 (an) ; v2_ecran_vergleich_1217 (aus), v2_szenarien_echt_1219, v2_buero_listen_1219 | src/modules/zwillingRegler/q2rest/PrognoseBasen.jsx | Vergleich et Szenarien du bureau : éteints |
| 2.5 | Limites de la photographie | 2 ÉTEINT | v2_kataloge_vergleich_1220 | src/modules/v2/ansicht/selbst/KatalogVergleich.jsx | Clé à allumer (dépend de l'écran Vergleich) |
| 3.1 | Douze capacités | 1 ALLUMÉ | v2_modell_1218 | src/modules/v2/modell/ | — |
| 3.2 | Cinq raisons | 2 ÉTEINT | v2_gewinn_marginal_1220 (an) ; v2_ergebnis_1218, v2_team_unterkunft_1219 | src/modules/v2/teamUnterkunft1219/ | Essais 2 et 3 (équipe simultanée, nuitées) et preuve E : éteints |
| 3.3 | Six essais de recette | 6 INCERTAIN | — | src/modules/v2/recette/ | Essai 6 (radios) : clé non identifiée dans le relevé |
| 3.4 | Deux essais historiques | 6 INCERTAIN | — | src/modules/v2/audit1820/ | R04 et R07 rejoués : clé et preuve non identifiées |
| 4.1 | Intégré / à vérifier | 6 INCERTAIN | v2_tausch_verlauf_1220 (an) | src/modules/v2/ansicht/tausch/TauschVerlauf.jsx | 2 points (rappels annulés par la réponse, destinataire des rappels) : clé non identifiée |
| 4.2 | Parcours à prolonger | 5 PAS PROGRAMMÉ | v2_beleg_stand_1220 (an) ; v2_lv_ursache_1220 (inexistante) ; v2_team_unterkunft_1219 (éteinte) | src/modules/v2/ansicht/ressourcen/nachweisHost.jsx | T12 : rapprocher les alertes LV d'une même cause (aucun code) ; banc T08 manquant |
| 4.3 | Correctif de couverture | 1 ALLUMÉ | v2_personal_1216 | src/modules/v2/personal/ | — |
| 4.4 | Registre de livraison | 1 ALLUMÉ | — | scripts/v2-registre + src/modules/v2/ansicht/warum/kachelWeg.js | Banc « tuile → dossier → retour » manquant ; registre daté du 19.12 |
| 5.1 | Niveaux du modèle | 1 ALLUMÉ | v2_modell_1218, v2_dossier_1216 | src/modules/v2/kern/ | — |
| 5.2 | Schéma « Pourquoi ? » | 1 ALLUMÉ | v2_warum_1218 | src/modules/v2/ansicht/warum/ | — |
| 5.3 | Relations et validité | 3 TRAIN 7 | fix:v2_beziehung_wort_1220 | src/modules/v2/dossier/beziehungWortTor.js | Un seul mot pour la relation : arrive avec le train 7 |
| 5.4 | Identité et continuité | 6 INCERTAIN | — | src/modules/v2/dossier/ | Copie distincte avec origine, cas ambigu : clé non identifiée |
| 5.5 | Trois états de travail | 1 ALLUMÉ | v2_ecran_lage_1217… | src/modules/v2/ansicht/lage/ | — |
| 6.1 | Sept maillons | 1 ALLUMÉ | v2_l0_1216 | src/modules/v2/l0/ | — |
| 6.2 | Deux axes de qualification | 3 TRAIN 7 | v2_messwert_art_1220 | src/modules/v2/ansicht/tafelZusatz/artTafel.js | Mesuré, estimé ≈, prévu, simulé, inconnu : arrive avec le train 7 |
| 6.3 | Trois calculs | 1 ALLUMÉ | v2_gewinn_marginal_1220 | src/modules/v2/ansicht/tafelZusatz/gewinnTafel.js | — |
| 6.4 | Tableau de bord et dénominateurs | 5 PAS PROGRAMMÉ | v2_verlust_korrektur_1220 (inexistante) | src/modules/v2/ansicht/tafel/ | « Absence de saisie ≠ perte » et conserver les corrections : aucun code |
| 6.5 | Échéance et couleur | 5 PAS PROGRAMMÉ | fix:v2_rot_datum_1220 (train 7) ; v2_ordnung_regel_1220 (inexistante) | src/modules/v2/ansicht/lage/UeberfaelligMarke.jsx | L'écran n'explique pas la règle qui fixe l'ordre (une urgence irréversible passe avant un écart de la semaine) |
| 6.6 | Rapprocher deux indicateurs | 1 ALLUMÉ | hotfix:wirkung_datum_1215 | src/modules/v2/ansicht/tafel/ | — |
| 6.7 | Heures distinctes | 1 ALLUMÉ | v2_distinkt_klick_1220 | src/modules/v2/ansicht/tafelZusatz/distinktKlick.js | — |
| 7.1 | Calcul attendu | 1 ALLUMÉ | v2_szenario_1216 | src/modules/v2/szenario/ | — |
| 7.2 | Construction d'une solution | 1 ALLUMÉ | v2_szenario_1216, v2_personal_1216 | src/modules/v2/szenario/ | — |
| 7.3 | Contraintes et préférences | 5 PAS PROGRAMMÉ | v2_praeferenzen_1220 (inexistante) | src/modules/v2/ziel/praeferenzRang.js (en partie) | Préférences véhicule, matériel, projet, bureau : la donnée n'existe pas, il faut votre décision |
| 7.4 | Éviter les faux favorables | 1 ALLUMÉ | v2_antwort_ecran_1220 | src/modules/v2/ansicht/antwort1220/antwortHost.jsx | — |
| 7.5 | Degré de certitude | 1 ALLUMÉ | v2_szenario_1216 | src/modules/v2/szenario/ | (L'écran Choix est éteint, voir 8.2) |
| 7.6 | Preuve qu'une équipe existe | 5 PAS PROGRAMMÉ | v2_vertrag_prioritaet_1220 (inexistante) | src/modules/v2/kern/ | Besoin par poste avec sa priorité contractuelle : aucun code |
| 7.7 | Nouveau chantier, A/B | 2 ÉTEINT | v2_team_unterkunft_1219 | src/modules/v2/teamUnterkunft1219/ | Allumer la clé |
| 7.8 | Logement, matériel, mobilité | 6 INCERTAIN | v2_ressourcen_1216 (an) | src/modules/v2/ressourcen/ | Éviter le double retrait : clé non identifiée |
| 7.9 | Justificatif de faisabilité | 2 ÉTEINT | v2_ecran_krise_1217 (aus) | src/modules/v2/ansicht/krise/ | Écran Krise éteint |
| 8.1 | Jumeau inversé | 2 ÉTEINT | v2_inverse_1219, v2_inverse_reel_1219 | src/modules/v2/ansicht/inverse/ | Allumer Inverse |
| 8.2 | Ordre d'arbitrage | 2 ÉTEINT | v2_reserve_soll_1220 (an) ; v2_ecran_choix_1219, v2_abwaegung_rang_1219 | src/modules/v2/ansicht/rang/ | Choix et Rang : éteints |
| 8.3 | Mesurer la fragilité | 2 ÉTEINT | v2_resilienz_1216 (an) ; v2_szenarien_echt_1219 | src/modules/v2/resilienz/ | Szenarien réels : éteint |
| 8.4 | Options qui expirent | 2 ÉTEINT | v2_fristen_echt_1219, v2_fristen_fragil_1219 | src/modules/v2/ansicht/fristen/ | Allumer Fristen |
| 8.5 | Niveau stratégique | 2 ÉTEINT | v2_ecran_krise_1217, v2_krise_echt_1219, v2_inverse_1219, fix:v2_wochen_montag_1218 | src/modules/v2/ansicht/kriseEcht/ | Écrans R3 éteints |
| 9.1 | État de départ | 1 ALLUMÉ | v2_szenario_1216, v2_ressourcen_1216 | src/modules/v2/szenario/ | — |
| 9.2 | Ce que comprend le moteur | 2 ÉTEINT | v2_ecran_krise_1217 | src/modules/v2/ansicht/krise/ | Écran Krise éteint |
| 9.3 | Trois plans | 2 ÉTEINT | v2_krise_finition_1218, v2_zwilling_suite_1218 (aus) | src/modules/v2/ansicht/krise/ | Allumer |
| 9.4 | Épreuve de résistance | 2 ÉTEINT | v2_krise_finition_1218 | src/modules/v2/ansicht/krise/ | Allumer |
| 9.5 | Chronologie d'une décision | 2 ÉTEINT | v2_bestaetigung_verantwortlich_1219, v2_inverse_1219 | src/modules/v2/ansicht/verantwortlich/ | Allumer |
| 9.6 | Écran de 16 h 40 | 2 ÉTEINT | v2_krise_voll_1218 (aus) | src/modules/v2/ansicht/krise/ | Allumer |
| 10.1 | Navigation | 1 ALLUMÉ | v2_ecran_lage_1217… | src/modules/v2/ansicht/ | — |
| 10.2 | Poste de direction | 5 PAS PROGRAMMÉ | v2_sicht_kanal_1220 (inexistante) | src/modules/v2/ansicht/lage/ | Site masqué : seulement la disponibilité autorisée (attend votre décision sur le périmètre par chantier) ; « grand écran » : clé non identifiée |
| 10.3 | Digitaler Zwilling, 4 modes | 2 ÉTEINT | v2_zwilling_reel_1219 (an) ; v2_szenarien_echt_1219, v2_ecran_szenarien_1218, v2_ecran_modi_1218 | src/modules/v2/ansicht/zwilling/ | Mode Scénarios éteint |
| 10.4 | Mein Zwilling (bureau) | 3 TRAIN 7 | fix:v2_mz_pflicht_alarm_1220 | src/modules/v2/audit104/pflichtAlarm.js | Une alerte obligatoire reste en tête : arrive avec le train 7 |
| 10.5 | Terrain et téléphone | 1 ALLUMÉ | v2_ecran_terrain_1217 | src/modules/v2/ansicht/terrain/ | Banc « connexion lente » manquant |
| 10.6 | Zwilling-Steuerung | 2 ÉTEINT | v2_ecran_steuerung_1218 (aus), v2_steuerung_echt_1219, v2_pilot_1218, v2_pilot_1219 | src/modules/v2/ansicht/zwilling/ | Steuerung et Pilot éteints |
| 10.7 | États à tester | 2 ÉTEINT | v2_profile15_ecran_1220 (an) ; v2_bestaetigung_verantwortlich_1219 | src/modules/v2/ansicht/zwilling/OrganisationEcht.jsx | Échec partiel : éteint (la paie reste humaine, par décision) |
| 11.1 | Une responsabilité par résultat | 2 ÉTEINT | v2_bestaetigung_verantwortlich_1219 | src/modules/v2/ansicht/verantwortlich/ | Allumer ; 1 point (tâche attestée par le métier) : clé non identifiée |
| 11.2 | Jumeau des fonctions de bureau | 2 ÉTEINT | v2_profile15_ecran_1220 (an) ; v2_buero_listen_1219, v2_zwilling_echt_1218 | src/modules/v2/arbeit/ | Quatre listes du bureau : éteintes |
| 11.3 | Passation et retour | 1 ALLUMÉ | v2_ecran_mz_1217 | src/modules/v2/ansicht/mz/ | — |
| 12.1 | Événements entre modules | 5 PAS PROGRAMMÉ | v2_abschluss_ln_1220 (an) ; v2_abschluss_nachweis_1220, v2_erste_schicht_bedingungen_1220, v2_baustelle_abschluss_1220 (train 7) ; v2_events_factures_1219 (éteinte) ; v2_unterkunft_storno_1220 (inexistante) | src/modules/v2/propagation/abschlussNachweis.js | Coûts restants d'un logement annulé : aucun code ; offre ferme ou conditionnelle (Projekte manuel par votre décision) : aucun code |
| 12.2 | Un dossier par incident | 5 PAS PROGRAMMÉ | v2_dossier_vier_sichten_1220 (train 7) ; v2_dossier_akte_1220 (éteinte) ; v2_zuordnung_bestaetigen_1220 (inexistante) | src/modules/v2/propagation/dossierSichten1220.js | Geste « Zuordnung bestätigen » : aucun code ; Akte à allumer |
| 12.3 | Règles de notification | 2 ÉTEINT | v2_signale_buendeln_1220 (an) ; v2_erinnerung_sofort_1218 | src/modules/v2/anschluss/signaleZusatz1220.js | Annuler les rappels inutiles : éteint |
| 13.1 | Plusieurs horizons | 3 TRAIN 7 | v2_gesamt_frisch_1220, v2_wissen_am_1220 (an) ; v2_naechste_24_std_1220, v2_plan_staende_1220, v2_horizont_90_1220, v2_ausfuehrung_basis_1220 (train 7) | src/modules/v2/ansicht/zeitluecken1220/ | 24 h, 30 j, 90 j, relecture avant exécution : arrivent avec le train 7 |
| 13.2 | Quatre dates d'un fait | 5 PAS PROGRAMMÉ | v2_wissen_am_1220 (an) ; v2_vier_daten_basis_1220 (inexistante) | src/modules/v2/ansicht/zeit/ | La base ne garde que 2 dates sur 4 (il manque une migration) |
| 13.3 | Fiabilité d'une source | 5 PAS PROGRAMMÉ | fix:v2_signal_doppel_1220 (inexistante) | src/modules/v2/anschluss/signale.js | Une même alerte arrive deux fois (V1 Ausfall et ligne V2) : pas de dédoublonnage |
| 13.4 | Prévisions vérifiables | 1 ALLUMÉ | v2_zeit_1216 | src/modules/v2/zeit/ | — |
| 13.5 | Prévision juste | 1 ALLUMÉ | v2_zeit_1216, v2_gedaechtnis_1216 | src/modules/v2/zeit/ | — |
| 13.6 | Semaine suivante illisible | 5 PAS PROGRAMMÉ | v2_vergleich_folgewoche_1220 (éteinte) ; v2_variante_neu_1220, fix:v2_antwort_woche_1220 (inexistantes) | src/modules/v2/ansicht/zeitluecken1220/folgewoche.js | Variante d'origine + variante recalculée ; garde « une réponse tardive ne remplace pas la semaine » : aucun code |
| 14.1 | Dossier de décision | 5 PAS PROGRAMMÉ | v2_dossier_folge_1220, v2_dossier_wirkung_felder_1220 (an) ; v2_gesten_natur_1220 (train 7) ; v2_dossier_mehrere_auftraege_1220 (inexistante) | src/modules/v2/ansicht/entscheidung/ | Plusieurs opérations liées dans un dossier : aucun code (un dossier = un ordre) |
| 14.2 | Cycle de vie | 5 PAS PROGRAMMÉ | v2_dossier_phasen_1220 (inexistante) | src/modules/v2/dossier/speicher.js | 13 états prévus, 3 stockés (migration à écrire) |
| 14.3 | Validation avant application | 1 ALLUMÉ | v2_vorpruefung_abweichung_1220 | src/modules/v2/ansicht/entscheidung/abweichung1220.jsx | — |
| 14.4 | Reprise d'une opération partielle | 3 TRAIN 7 | v2_ausfuehrung_bleibt_1220 (an) ; v2_wiederaufnahme_1220, v2_storno_bedingungen_1220 (train 7) | src/modules/v2/ausfuehrung/wiederaufnahme1220.js | Arrive avec le train 7 ; la reprise vraiment partielle dépend aussi de 14.1 |
| 14.5 | Niveau 4 observé | 2 ÉTEINT | v2_geste_nachweis_1220 (an) ; v2_empfaenger_pruefung_1220 (train 7) ; autopilot:geld_1214 (aus) | src/modules/v2/ausfuehrung/nachweis.js | Argent hors paie éteint ; banc AUTO-MAX manquant |
| 14.6 | Autorisation par geste | 5 PAS PROGRAMMÉ | v2_stufe5_messung_1220 (train 7) ; fix:v2_ja_veraltet_1220 (inexistante) | src/lib/vernetzung/stufe5.js | Le « Ja » ne tombe pas quand le projet change ; pas de dépendance entre ordres |
| 14.7 | Action ≠ résultat | 5 PAS PROGRAMMÉ | v2_geste_nachweis_1220 (an) ; v2_selbst_faelle_liste_1220 (inexistante) | src/modules/v2/ansicht/ausfuehrung/nachweisAnzeige.js | Liste des identifiants par domaine, erreurs, reprises et corrections : aucun code ; une variante mixte (un seul ordre) |
| 15.1 | Mémoire de résultat | 2 ÉTEINT | v2_lernen_ln_1220 (train 7) ; v2_ergebnis_1218 (aus) | src/modules/v2/gedaechtnis/lernenLn1220.js | Niveaux de preuve (Ergebnis) éteints |
| 15.2 | Fiche d'une leçon | 6 INCERTAIN | v2_lektion_schwelle_1220 (an) | src/modules/v2/gedaechtnis/lektion.js | 1 point (départs de nuit par plage) : clé non identifiée |
| 15.3 | Josan-Assistent | 3 TRAIN 7 | v2_assistent_deckung/dossier/kontext/option_gueltig_1220 (an) ; v2_assistent_typen_1220, v2_assistent_anwendung_1220 (train 7) | src/modules/v2/anschluss/assistent.js | 5 types de question et le contrôle avant un geste réel : arrivent avec le train 7 |
| 16.1 | Architecture fonctionnelle | 1 ALLUMÉ | (sans clé) | src/modules/v2/kern/, src/modules/v2/anschluss/ | — |
| 16.2 | Où construire | 5 PAS PROGRAMMÉ | v2_vertrag_felder_1220, v2_rueckkehr_ecran_1220 (train 7) ; v2_dossier_statistik_1220 (inexistante) | src/modules/v2/ansicht/lage/VertragFelder.jsx | Lien décision → opération → quantité → preuve économique (Statistik et LN) : aucun code |
| 16.3 | Contrats de données | 5 PAS PROGRAMMÉ | v2_vertrag_alle_1220 (inexistante) | src/modules/v2/anschluss/vertragEcht.js | Relation, créneau, scénario, décision et mesure ne passent pas par le contrôle de contrat |
| 16.4 | Calcul et performance | 3 TRAIN 7 | v2_teil_neuberechnung_1220 | src/modules/v2/szenario/gesamt.js | Arrive avec le train 7 ; aucune mesure de temps sur téléphone |
| 16.5 | Droits, confidentialité, audit | 5 PAS PROGRAMMÉ | v2_sicht_audit_1220, v2_sicht_baustelle_1220, v2_sicht_kanal_1220, v2_zuordnung_bestaetigen_1220 (inexistantes) | src/modules/v2/propagation/sichtbarkeit.js (non appelé) | Journal des lectures, droits par chantier, même périmètre pour exports et historique : aucun code |
| 16.6 | Compatibilité, réversibilité | 1 ALLUMÉ | (chaque clé AUS = identique) | src/modules/v2/dossier/, propagation/ | Banc « éteindre puis rallumer avec un ordre en cours » manquant |
| 16.7 | Raccordements précis | 5 PAS PROGRAMMÉ | v2_lage_verbraucher_1220 (an) | src/modules/v2/anschluss/lageVerbraucher.js | Chantier hypothétique → étude de projet : non branché (Projekte manuel, votre décision) |
| 16.8 | Recalculer / nouvel accord | 5 PAS PROGRAMMÉ | fix:v2_neubewerten_einheit_1220 (inexistante) | src/modules/v2/zeit/vertraege.js + neuBewertung168.js | Deux moteurs différents pour la même règle : il faut les fusionner |
| 17.1 | Ordre de réalisation | 5 PAS PROGRAMMÉ | v2_verdikt_rolle_1220 (train 7) ; v2_dossier_mehrere_auftraege_1220 (inexistante) | src/modules/v2/anschluss/verdiktRolle1220.js | L7 décision multi-métiers : aucun code ; recette L0 pas rejouée sur la prod |
| 17.2 | Première tranche | 1 ALLUMÉ | v2_ecran_lage_1217, v2_ecran_tafel_1219… | src/modules/v2/ansicht/tranchevgl/ (Vergleich éteint) | — |
| 17.3 | Déploiement aux équipes | 5 PAS PROGRAMMÉ | v2_pilot_profil_1219, v2_pilot_1219, v2_vergleich_1219 (éteintes) ; v2_pilot_befunde_1220 (inexistante) | src/modules/v2/pilot/ | Compteurs réels du pilote : aucun code ; Pilot éteint |
| 17.4 | Déroulé du pilote | 5 PAS PROGRAMMÉ | fix:v2_pilot_abweichung_1220, v2_pilot_passage_1220 (inexistantes) ; v2_pilot_1219 (éteinte) | src/modules/v2/pilot/plan.js | Validation du passage par rôle, règle de correction : aucun code ; organisation humaine du pilote |
| 18.1 | Recette calculs et ressources | 1 ALLUMÉ | (bancs) | src/modules/v2/recette/ | — |
| 18.2 | Décisions et concurrence | 1 ALLUMÉ | (bancs) | src/modules/v2/recette/ | — |
| 18.3 | Expérience, performance, droits | 1 ALLUMÉ | (bancs) | src/modules/v2/recette/ | — |
| 18.4 | Cas du 15 décembre | 1 ALLUMÉ | (bancs) | src/modules/v2/messen/ | — |
| 18.5 | Preuves par livraison | 5 PAS PROGRAMMÉ | — (document) | docs/v2-1216/RECETTE.md | Pièces par pose, date simulée et valeur obtenue, bancs de droits rattachés : pas faits |
| 18.6 | Mesurer l'intérêt | 1 ALLUMÉ | v2_messen_1219, v2_ecran_nutzen_1219 | src/modules/v2/ansicht/nutzen/ | Votre décision : la période de référence |
| 19.1 | Arbitrages à trancher | 3 TRAIN 7 | v2_basis_auftrag_1220 | src/modules/v2/ansicht/lage/basisAuftrag1220.js | Arrive avec le train 7 ; prix ADAPTÉ (« Preis nicht festgelegt ») ; arbitrages non datés : votre décision |
| 19.2 | Glossaire | 5 PAS PROGRAMMÉ | fix:v2_messwert_luecken_1220 (an) ; fix:v2_personentag_uhrzeit_1220 (train 7) | src/modules/v2/ansicht/glossar/ | Projektierung n'est pas lue par la V2 (Projekte manuel, votre décision) |
| 19.3 | Décision de lancement | 1 ALLUMÉ | v2_l0_1216 | src/modules/v2/ansicht/ausfuehrung/ | — |
| 20.1 | Photographie de travail | 1 ALLUMÉ | — | src/modules/v2/referenzen/ | — |
| 20.2 | État, chaîne, pilotage | 1 ALLUMÉ | — | src/modules/v2/referenzen/ | — |
| 20.3 | Simulation, ressources, autonomie | 1 ALLUMÉ | — | src/modules/v2/referenzen/ | — |
| 20.4 | Raccordements entre métiers | 1 ALLUMÉ | — | src/modules/v2/referenzen/ | — |
| 20.5 | Travaux du 14.12 | 1 ALLUMÉ | — | src/modules/v2/referenzen/ | — |
| 20.6 | Références des six essais | 1 ALLUMÉ | — | src/modules/v2/referenzen/ | — |
| 20.7 | Portée et limites | 5 PAS PROGRAMMÉ | — (recette) | docs/v2-1216/REGISTRE-LIVRAISON.md | Rejouer E1–E6 et H1–H2 sur la prod, essai « navigateurs fermés », banc « tout allumé », registre à jour, validation par vous |

## Totaux par statut
| Statut | Nombre |
|---|---|
| 1 EN PROD ET ALLUMÉ | 39 |
| 2 EN PROD MAIS ÉTEINT | 26 |
| 3 ARRIVE AVEC LE TRAIN 7 | 8 |
| 4 ADAPTÉ (statut principal) | 0 (le prix est adapté dans 19.1, « Kosten nicht gemessen » ailleurs) |
| 5 PAS PROGRAMMÉ (au moins un morceau) | 27 |
| 6 INCERTAIN | 6 |
| **Total** | **106** |

Les sections d'introduction (Synthèse, Lecture rapide, Sommaire, Convention) ne contiennent pas de fonction propre et ne sont pas comptées.
Lots à créer (aucune fiche, aucun code) : v2_ziele_lage_abgleich, v2_lv_ursache, v2_verlust_korrektur, v2_ordnung_regel, v2_praeferenzen, v2_vertrag_prioritaet, v2_unterkunft_storno, v2_zuordnung_bestaetigen, fix:v2_signal_doppel, v2_vier_daten_basis, v2_variante_neu, fix:v2_antwort_woche, v2_dossier_mehrere_auftraege, v2_dossier_phasen, fix:v2_ja_veraltet, v2_selbst_faelle_liste, v2_dossier_statistik, v2_vertrag_alle, v2_sicht_audit, v2_sicht_baustelle, v2_sicht_kanal, fix:v2_neubewerten_einheit, v2_pilot_befunde, fix:v2_pilot_abweichung, v2_pilot_passage, v2_verlagert (à vérifier).
