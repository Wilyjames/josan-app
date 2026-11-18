# PASSATION M5 → M3 (18.11.2026, vers 11:55Z) — M5 ARRÊTÉ

Ordre du propriétaire, relayé par M6 (veot) et CTRL (ps7y) : M5 n'a plus d'usage, et tout passe à M3. Document principal : travail/M5/UEBERGABE-M5-1118.md. Ce fichier-ci en est la liste de contrôle.
Depuis 11:31Z, M5 ne donne plus aucun OUI ni VERDICT. Les OUI déjà donnés restent valables ; les nouveaux viennent de M3.

## 1. Fenêtres (toutes inscrites dans annuaire/M3.md)
| adresse | session | rôle | état | état enregistré |
|---|---|---|---|---|
| M5.paiea39-r | session_013TyqLHo2ZKpyYM2hdHAVHW | relecture paie à quatre yeux | ACTIVE, en attente | travail/M5.paiea39-r/ETAT-UEBERGABE-1118.md @af704e9e9e (poussé par elle à 11:51Z ; copie M5 : travail/M5/ETAT-paiea39-r-UEBERGABE-1118.md) |
| M1.liaison-m3 | session_013TyqLHYpXtFa6ujNYn5CLC | liaison, réparations de bancs | arrêtée, rien en cours | travail/M1.liaison-m3/ETAT-UEBERGABE-1118.md @2a1897e9d1 |
| M1.allumage | session_013TyqLHe6Y6MbP5PhmAvAT5 | C4 / migrations T41 | arrêtée | travail/M1.allumage/ETAT-UEBERGABE-1118.md @289ec53901 |
| M1.a2-ma | session_013TyqLE5XdJocH4h32qgttN | dépôts T41 | arrêtée | travail/M1.a2-ma/… @2ad2f9757d |
| M1.ba-18 | session_013TyqLGVRcZ44mDvNfGnED1 | UK / VW T41 | arrêtée | travail/M1.ba-18/… @119226a63e |
| M1.ba-22 | session_013TyqLHmwKFfEv4C7mxPm9X | reprises T41 | arrêtée | travail/M1.ba-22/… @fffed9cd02 |
| M2.s-maplan37 | session_013TyqLJdEiYUGUnTcVft7wf | reprises T41 | arrêtée | travail/M2.s-maplan37/… @e4ca8daf5b |
| M2.chef-serveur-2 | session_013TyqLGgdoXnULGyYGNtDv9 | KS T41 | arrêtée | travail/M2.chef-serveur-2/… @4c36fd5aec |
| M2.a2-durch | session_013TyqLF2gVyK2FXR5T5ThGm | GF T41 | arrêtée | travail/M2.a2-durch/… @ec45ac2cd1 |

**À savoir.** paiea39-r et liaison-m3 ont dans leur consigne de départ « j'écris seulement à M5 ». Elles attendent que le PROPRIÉTAIRE change cette consigne dans leur propre fenêtre. Jusque-là, leurs messages arrivent dans inbox/M5. Le veilleur de M3 doit donc lire aussi la boîte M5, ou bien le propriétaire leur dit directement « votre coordinateur est M3 ».
Les 7 autres sont des fenêtres T41 anciennes. Elles sont à archiver par M3 après lecture de leur état, s'il n'y a rien à reprendre.

## 2. OUI et conditions de M5 en cours (ids de bus)
- **xyci** (02:26Z) : D5, D6, B4, nachweis_pause : OUI. ALLUMÉES. D5 : AUCUN export au cabinet avant la cmp AN/AUS d'un mois de test.
- **hgwy** : 3 clés ÜZ (sperre, éditeur, A3) seulement avec 8d8f déployé. 8d8f est en prod. Fait.
- **89xo / 7p2o / u8eo** : UR-01 (930+931 ENSEMBLE) puis UR-02 (932). OUI sous témoins :
  - (i) comptage prod ;
  - (ii) AZK + Resturlaub d'une Vollzeit ET d'une Teilzeit SANS arbeitstage, après UR-01 et après UR-02 ;
  - (iii) err24 + cmp ;
  - garde git grep des écritures de arbeitstage avant la carte.

  M6 (4gxz) propose (ii') : au STAGING en lecture, md5 seulement sur le bus. M5 n'a pas dit NON. **M3 : ajoute la personne Teilzeit sans arbeitstage à (ii').**
- **qgy1** : lot C. OUI : C01, C02, C03 à C07 (C03 à C07 allumées ; C01 et C02 confirmées par le propriétaire à 10:27Z).
  - NON : urlaub_kuerzung_entscheidung (étape 2 absente) ;
  - NON : ist_schritte_schreiben et ln_versionen_marke, jusqu'à une preuve SQL ROLLBACK (spec 7p2o point C + u8eo points 4 à 6), relue AVANT exécution par M3 et paiea39-r ;
  - NON : zf_mineurs.
- **w4h5** : feiertag_arbeitsort, ALLUMÉE. La 1re saisie d'un Land ≠ HE se fait avec une personne témoin.
- **2gq7 / hjey** : 928 monat_liste, NON levé (propriétaire da252b28c9). Réserve paiea39-r 554x : la CLÔTURE d'un mois vide n'est pas couverte → à noter comme risque connu ou à confirmer.
- **a6fw** : ist-schritte-recht 607878b234 + da879bc940, OUI pour le train suivant.
- **89mk (b)**, au registre : aucune ligne de droit ni entrée au catalogue pour lohn.ist_schritte_nachholen sans le OUI du coordinateur paie ET de paiea39-r.
- **nr8j / 1uv2 / pev3** : colonne Abrechnung du Sakra, option (2). sakra-knapp 016a + 4ec0 : OUI au prochain candidat, clé AN après une R9 Sakra.
  - Écran seulement : l'exception à la clause 226 va au registre, et un lot serveur est à suivre.
- **b086** : ma-sakra-rolle-knoepfe 66134ee8b6 : SÛR, mais il faut le cas de banc « undefined → false » avant le candidat.
- **rkc8** : point horaire 11Z (état). **zuyl** : copie de 7p2o à CTRL.
- Candidats : le verdict paie d60d vaut jusqu'à hf-1129h-cand1 f89a34820a (et komm-1129i cc84899dbc, sans paie).

## 3. Rôles de M5 que M3 reprend
- Le veilleur du bus (`COORD=M3`, plus la lecture de inbox/M5 pour les 2 fenêtres au point 1).
- Le point horaire à CTRL (M6.ctrl, copie M6).
- Le contrôle paie de chaque tête candidate : P54b `35abf93394` ABSENT, patch-ids, puis paiea39-r.

## 4. Références
- travail/M5/R9/R9-PAIE-44.md, R9-PAIE-44-JUGE.sql, R9-PAIE-44-COMPTAGE.sql, R9-PAIE-44-GESTES-TEILZEIT.md (gestes remplacés, voir 7p2o).
- docs/schalter/*.md (fiches des clés), DECISIONS-PROPRIETAIRE.md (travail/M4/plan/).
