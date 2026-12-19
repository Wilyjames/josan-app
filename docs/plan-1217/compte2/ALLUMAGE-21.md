# ALLUMAGE-21 · verdict §B des 21 clés « sans verdict » du BILAN-2 (lot I167b, compte 2, 19.12.2026)

Source : BILAN-2 (`reprise/c2-bilan-2-1219` @ 34cce52ead), tâche n° 5. Tête de l'essai : `reprise/pose-1218-n-essai` @ **fd4be69fb7**.
Modèles : I148h (`83d694ba82`) et B-21 (`a323c31add`).
Banc : `src/__tests__/c2-seul-allumage-21-1219/allumage-21.test.jsx`, **131/131 en UTC et 131/131 en Europe/Berlin** (`--maxWorkers=1`, grep `failed|skipped|:: *$` vide). Il ajoute **0 ligne d'app**.
C'est la COORD qui reporte dans §B.

## Méthode (« AN = sûr »)
- **Base.** Toutes les clés `concept:v2_*` lues par src sont AN, sauf `fristen_fragil_1219` et `events_factures_1219` (interdites par le Chef). `concept:v2_echte_daten_1217` est AN, et **`fix:v2_sans_kopie_1219` aussi** : sur la tête, la garde Kopie demande les deux clés (constat I148h).
- **Bascule.** Chaque clé passe AUS → AN. On rend 23 écrans V2 (SSR) dans 4 mondes :
  - **echt** : lecteur réel simulé, `appStandMelden(echtStand())` + `setRechteZeilen(standardZeilen())`, Geschäftsführung ;
  - **leer** : rien de lu ;
  - **ma** : Mitarbeiter sans nom ;
  - **maIch** : Mitarbeiter = MA-01 (e01) du lecteur réel.
- **Exigé avec la clé AN, sur chaque écran et dans chaque monde :**
  - aucun écran en erreur ;
  - **0 trace de Kopie** ;
  - **0 paie** : aucun mot de paie, sauf les refus « kein Lohn im Zwilling » et « Lohn wird nicht gelesen », et le libellé du profil Lohnbuchhaltung dans le Pilot GF ;
  - aucun motif d'absence ;
  - **le MA ne voit que lui-même** : jamais MA-02…06 ni e02…06, jamais un montant.
- **Toutes ensemble.** Les 21 clés AN ensemble : mêmes exigences, dans les 4 mondes. L'écran Pilot reste vide pour le MA.
- **Contre-épreuves.**
  - echte_daten AUS → la copie revient.
  - sans_kopie AUS → l'Übung du Vergleich revient (**rouge**).
  - **Kopie forcée** dans la Lage voll → **rouge**.
  - Krise1640 et TrancheVergleich rendus seuls → **rouge**.
  - Les détecteurs de paie, de motif et d'autre nom mordent.
- Le relevé des écrans qui changent se lit avec `I167B_PROTOKOLL=<fichier>`. Il est identique en UTC et en Berlin, à l'horloge près : la date du Stand entre dans l'empreinte, mais les écarts de longueur sont égaux.

## Verdicts — 16 ALLUMER · 5 BLEIBT AUS

| Clé | Verdict | Écrans qui changent (AUS → AN) | Raison |
|---|---|---|---|
| `concept:v2_ecran_dossier_1217` | **ALLUMER** | dossier (4 mondes) | Le dossier rend la « echte Woche » : Wochenplan teilweise, Stand daté, aucune Kopie. Pour le MA : « Keine Berechtigung ». Cela lève la réserve B-21 sur l'hôte de `warum/dossier.js` : il n'y a aucune trace dans les 4 mondes. |
| `concept:v2_ecran_krise_1217` | **ALLUMER** | krise (4 mondes) | `V2Krise` passe par `datenWahl`, donc `EchtKrise` (« Szenarien · echte Woche … nur lesen »). Pour le MA : refus. |
| `concept:v2_ecran_lage_1217` | **ALLUMER** | lage, lageLeer (4 mondes) | La Lage réelle est datée, avec « 5 gelesen · 10 nicht gelesen ». Pour le MA, sans source : « nicht gelesen ». Aucune paie (seulement le refus « kein Lohn im Zwilling »). |
| `concept:v2_ecran_modi_1218` | **ALLUMER** | modi (4 mondes) | Digitaler Zwilling « Echter Plan … nur lesen ». Pour le MA : refus du Wochenplan. |
| `concept:v2_ecran_steuerung_1218` | **ALLUMER** | steuerung (4 mondes) | Les quatre chemins, sans données de copie. Pour le MA : refus du Wochenplan. |
| `concept:v2_ecran_wochenplan_1217` | **ALLUMER** | wochenplan (4 mondes) | Aktueller Stand daté (Berliner Zeit), « Fakten: nicht gelesen » plutôt que des chiffres inventés. Pour le MA : refus. |
| `concept:v2_parallel_1218` | **ALLUMER** | Pilot GF (tableau des phases) seulement | Elle ajoute `parallel` à la Lage réelle (`anschluss/lage.js`) et laisse les postes V1 non saisis à « nicht gelesen ». Aucun écran rendu ne change. |
| `concept:v2_perf_1219` | **ALLUMER** | Pilot GF seulement | Moteur : `schnell` dans `szenario/gesamt.js`. Aucun écran. |
| `concept:v2_pilot_1218` | **ALLUMER** | pilot (GF : echt, leer) | Carte PilotBranche, pour GF et Admin. Pour le MA, l'écran reste vide (AUS et AN). |
| `concept:v2_pilot_p3_1219` | **ALLUMER** | pilot (GF) | Elle n'ajoute que « Gemessen an … Recette (Testumgebung), im Betrieb nicht gemessen ». La source est déclarée, il n'y a pas de Kopie. |
| `concept:v2_population_1219` | **ALLUMER** | pilot (GF) | Population du pilote : GF seulement. Elle n'élargit aucun droit (le banc population-porte est déjà vert d'après B-21). |
| `concept:v2_quellen_zeit_1218` | **ALLUMER** | wochenplan, dossier, vergleich, krise, ergebnis, mz, mzMa, quellen (monde echt) | Les heures des sources sur le chemin réel (+2605 caractères, identique en UTC et en Berlin). Le monde MA ne change pas. |
| `concept:v2_zwilling_graphe_1219` | **ALLUMER** | karteEcht (echt) | « Orte und Abhängigkeiten » sur le plan réel, en liste, sans GPS. |
| `concept:v2_zwilling_reel_1219` | **ALLUMER** | modi (4 mondes) | Les modes du Zwilling sur le plan réel. Pour le MA : refus. |
| `concept:v2_zwilling_suite_1218` | **ALLUMER** | steuerung (−22 caractères, 4 mondes) | Liste des questions. Son effet dans Szenarien est verrouillé sur données réelles (voir ⑥). |
| `fix:v2_wochen_montag_1218` | **ALLUMER** | aucun | Correctif sûr. Avec un lundi à minuit de Berlin, AUS donne « fehlt » (le bug) et AN donne « lue ». Sur le lecteur du banc, AN = AUS à l'octet. Son seul lecteur est `strategieEcht` (voir `zwilling_echt`) : il est sans effet visible aujourd'hui. |
| `concept:v2_ecran_szenarien_1218` | **BLEIBT AUS** | szenarien | AN, l'écran ne dit que « Szenarien · nicht gelesen · mit echten Daten noch nicht verfügbar » (`kopieGesperrt()`), dans les 4 mondes. C'est sûr, mais vide. Même règle que `fristen_fragil` dans B-21. |
| `concept:v2_krise_voll_1218` | **BLEIBT AUS** | aucun (sur données réelles) | Krise1640 (16:40) n'est rendu que dans la branche **fiktiv** de `V2Krise` (`datenWahl`) ou dans `SzenarienInhalt` (verrouillé). Sur données réelles, l'allumer ne fait rien. Si echte_daten retombe AUS, l'allumer ajoute un écran de copie (Kopie, 480 €). |
| `concept:v2_krise_finition_1218` | **BLEIBT AUS** | aucun (sur données réelles) | Elle ne sert que dans `Inhalt` de `V2Krise` (fiktiv, l. 84) et dans Krise1640. Même raison que krise_voll. |
| `concept:v2_vergleich_tranche_1218` | **BLEIBT AUS** | aucun (sur données réelles) | `TrancheVergleich` (« Baustelle A · SI … · Kopie ») n'est rendu que par `Inhalt` de `V2Vergleich`, la branche fiktiv. Même raison. |
| `concept:v2_zwilling_echt_1218` | **BLEIBT AUS** — à CORRIGER d'abord | aucun | **Constat** : `BueroEcht` et `StrategieEcht` ne sont rendus que par `Antwort`, et `Antwort` seulement par `SzenarienInhalt`, derrière `kopieGesperrt()` (= echte_daten AN). **Avec les vraies données, le Büro et la Strategie réels sont donc inatteignables.** Banc ④ : aucune question dans les 4 mondes. Correctif à faire (c2, `ansicht/zwilling/V2Zwilling.jsx`, zone non interdite) : un accès Büro/Strategie hors du verrou Kopie, sous clé AUS et avec sa fiche. Non fait ici : c'est une nouvelle fonction, hors du lot. |

## Effet sur le BILAN-2 (colonne « sans verdict »)
- **Levées** (toutes leurs clés sans verdict passent ALLUMER) : §2.2 (ecran_lage), §9.3 (ecran_krise), §8.5 en partie (wochen_montag ; zwilling_echt reste), §10.5 (ecran_steuerung ; zwilling_suite), §13.3 (quellen_zeit), §16.4 (perf), §16.7 (parallel), §17.2, §17.3 et §17.4 (dossier, lage, wochenplan, pilot_1218, pilot_p3, population), sous réserve des autres clés de chaque ligne et de la pose d'I146d.
- **Bloquées par un BLEIBT AUS** :
  - §8.2, §9.4 et §9.6 : krise_voll et krise_finition. L'écran de 16:40 n'existe que sur la copie : **BESOIN** d'un écran 16:40 sur données réelles.
  - §10.3 : szenarien, krise_voll, zwilling_echt.
  - §8.5 et §11.2 : zwilling_echt (constat ④).
  - §16.5 : krise_finition.
  - La COORD tranche si « BLEIBT AUS, sans objet sur vraies données » suffit à passer l'exigence en GETESTET-PRÊT sous réserve, ou s'il faut un écran réel.

Aucun fichier de paie n'a été ouvert ni importé. Aucune ligne d'app n'a été ajoutée. Les fichiers épinglés n'ont pas été touchés.
