# PILOT-PHASES — phase des 26 fiches concept-v2-* sans clé au plan pilote (I149, 19.12.2026)

Tête : `reprise/pose-1218-n-essai` 286ad596a3. Branche : `reprise/c2-int-pilot-liste-1219-tete`. Base : le contenu de
`reprise/c2-int-pilot-liste-1219-f5` @ 988456ad9d (I107 ④ + I142 : `plan.js` complet, liste `MANUELL`, SANS KONTO1_1219), rebasé
par 3-way. Les deux clés que f5 retirait (`audit_reste_1219`, `banc_croise_1219`) sont GARDÉES : leur fiche existe sur la tête.

**Mesure sur la tête** (banc `pilot-173-174` ① « liste exacte », ROUGE 16/17) : 121 fiches, 95 clés au plan ; **0 clé sans fiche**,
**26 fiches sans clé**. Ce ne sont donc pas « 25 clés en trop » : le compte des 95/120 compte les clés, pas leurs fiches. `audit_reste`
a sa fiche (`concept-v2-audit-reste-1219.md`) sur cette tête. Aucune clé morte à retirer, aucune fiche c2 à créer, aucun patch C1.

**Règle** (COORDINATION 2) : « referenz » = clé ou écran déjà AN en prod 3da90656fb ; « pilot » = verdict ALLUMER au §B ;
« vorbereitung » = CORRIGER ou EN ATTENTE ; liste MANUELL = clés Projekte. Source du §B : `docs/plan-1217/LIVRAISON-COMPLETE.md` §B
(reprise/plan-1217, b452f669e4, verdicts I133). Le §B recense les clés LUES par la prod et encore AUS : aucune des 26 n'est AN en
prod (les sept clés -1218 y ont une ligne sans « AN » ; ETAT-CIBLE de la prod : `prod: null` ; les clés -1219 ne sont lues par
aucun fichier src de la prod). Aucune n'est donc « referenz ». Une clé sans verdict au §B est traitée comme EN ATTENTE.

**Garde-fou du concept 17.3** (banc ①, non touché) : la phase pilot n'ouvre qu'à la direction (chefin, master) ; l'Einsatzleitung
et la paie n'arrivent qu'en Vorbereitung. Les trois clés ALLUMER ont une population plus large → leur première phase possible est
vorbereitung. Aucune assertion retirée ; le décompte de la phase pilot (`von`) est celui de 57ba54048d : 11 (glossar en pilot).

| clé `concept:v2_…` | §B (verdict) | population (`sieht`) | phase | pourquoi |
|---|---|---|---|---|
| `abwaegung_rang_1219` | ALLUMER (n° 34) | chefin, master, einsatzleiter | **vorbereitung** | ALLUMER → pilot, mais sa population contient l'Einsatzleitung : la phase pilot n'ouvre qu'à la direction (17.3, banc ① « l'Einsatzleitung seulement à partir de Vorbereitung ») → première phase possible : vorbereitung |
| `audit_10_4_1219` | ALLUMER (n° 40) | PLAN (15 profils) | **vorbereitung** | ALLUMER → pilot, mais population = Ansicht « plan » (15 profils, dont Einsatzleitung et Lohn) : hors direction → vorbereitung (même règle 17.3) |
| `audit_12_1219` | ALLUMER (n° 4) | PLAN | **vorbereitung** | ALLUMER → pilot, population PLAN → vorbereitung (même règle 17.3) |
| `population_1219` | CORRIGER (n° 47) | MOTOR | **referenz** | placement QUELLEN #220-final 57ba54048d, retenu par la COORDINATION 2 (C1 propriétaire du plan) ; ligne reprise à l'octet (I149b) |
| `fristen_fragil_1219` | EN ATTENTE (n° 36, train I129) | LEITUNG | **vergleich** | placement QUELLEN #220-final 57ba54048d (écran sous Krise, comme bestaetigung_verantwortlich), CONFIRMÉ par la COORDINATION 2 à C1 ; ligne reprise à l'octet |
| `perf_1219` | EN ATTENTE (n° 50, train I129) | MOTOR | **referenz** | placement QUELLEN #220-final 57ba54048d, retenu par la COORDINATION 2 (C1 propriétaire du plan) ; ligne reprise à l'octet |
| `zugang_c1_1219` | EN ATTENTE (n° 23, train I129) | PLAN | **vorbereitung** | EN ATTENTE |
| `zwei_tabs_c2_1219` | EN ATTENTE (n° 44, train I129) | MOTOR | **referenz** | placement QUELLEN #220-final 57ba54048d (aucune vue, une garde), CONFIRMÉ par la COORDINATION 2 à C1 ; ligne reprise à l'octet |
| `audit_zwilling_1218` | ligne §B sans verdict (lue par la prod, AUS) | PLAN | **vorbereitung** | AUS en prod, aucun ALLUMER → EN ATTENTE |
| `pilot_1218` | ligne §B sans verdict (lue par la prod, AUS) | LEITUNG | **referenz** | placement QUELLEN #220-final 57ba54048d, retenu par la COORDINATION 2 (C1 propriétaire du plan) ; ligne reprise à l'octet (I149b) |
| `ecran_modi_1218` | ligne §B vide (lue par la prod, AUS) | PLAN | **vorbereitung** | AUS en prod, aucun verdict → EN ATTENTE |
| `ecran_steuerung_1218` | ligne §B vide (lue par la prod, AUS) | LEITUNG | **vergleich** | placement QUELLEN #220-final 57ba54048d, retenu par la COORDINATION 2 (C1 propriétaire du plan) ; ligne reprise à l'octet (I149b) |
| `ecran_szenarien_1218` | ligne §B vide (lue par la prod, AUS) | PLAN | **vorbereitung** | AUS en prod, aucun verdict → EN ATTENTE |
| `zwilling_echt_1218` | ligne §B vide (lue par la prod, AUS ; ETAT-CIBLE prod = null) | PLAN | **vorbereitung** | AUS en prod, aucun verdict → EN ATTENTE |
| `zwilling_suite_1218` | ligne §B vide (lue par la prod, AUS) | PLAN | **vorbereitung** | AUS en prod, aucun verdict → EN ATTENTE |
| `audit_10_4_suite_1219` | absente du §B (non lue par la prod) | PLAN | **vorbereitung** | pas en prod, aucun verdict → EN ATTENTE |
| `audit54_1219` | absente du §B (non lue par la prod) | MOTOR | **referenz** | placement QUELLEN #220-final 57ba54048d, retenu par la COORDINATION 2 (C1 propriétaire du plan) ; ligne reprise à l'octet (I149b) |
| `bestaetigung_verantwortlich_1219` | absente du §B (non lue par la prod) | LEITUNG | **vergleich** | placement QUELLEN #220-final 57ba54048d, retenu par la COORDINATION 2 (C1 propriétaire du plan) ; ligne reprise à l'octet |
| `buero_listen_1219` | absente du §B (non lue par la prod) | MOTOR | **referenz** | placement QUELLEN #220-final 57ba54048d, retenu par la COORDINATION 2 (C1 propriétaire du plan) ; ligne reprise à l'octet (I149b) |
| `ecran_zeit_schnitt_1219` | absente du §B (non lue par la prod) | PLAN | **vorbereitung** | pas en prod, aucun verdict → EN ATTENTE |
| `entscheidung_anlegen_1219` | absente du §B (non lue par la prod) | LEITUNG | **vorbereitung** | pas en prod, aucun verdict → EN ATTENTE |
| `glossar_1219` | absente du §B (non lue par la prod) | LEITUNG | **pilot** | placement QUELLEN #220-final 57ba54048d, retenu par la COORDINATION 2 (C1 propriétaire du plan) ; ligne reprise à l'octet (I149b) |
| `zwilling_graphe_1219` | absente du §B (non lue par la prod) | PLAN | **vorbereitung** | pas en prod, aucun verdict → EN ATTENTE |
| `zwilling_reel_1219` | absente du §B (non lue par la prod) | PLAN | **vorbereitung** | pas en prod, aucun verdict → EN ATTENTE |
| `auftrag_ein_fakt_1219` | — | — | **MANUELL** | Projekte/Auftrag : manuell, voulu par le Chef — fiche gardée, hors plan (liste MANUELL, banc ①) |
| `projekte_deckel_1219` | — | — | **MANUELL** | Projekte : manuell, voulu par le Chef — fiche gardée, hors plan (liste MANUELL, banc ①) |

Résultat (après I149b, = 57ba54048d) : 119 clés au plan + 2 MANUELL = 121 fiches (referenz 45, vergleich 14, pilot 11, vorbereitung 46, erweiterung 3).
Bancs (UTC et Europe/Berlin, chacun seul, `--maxWorkers=1`) : pilot-173-174 17/17 ; pilot-1218 16/16, pilot-profil 27/27, population 46/46,
a26 4/4, a27 6/6, pilot-ecran 21/21, a31 20/20, c2-maquette-pilot 6/6, strategie-profile 4/4, pilot-p3 17/17. population-porte-1219 :
11/12 rouge À L'IDENTIQUE sur la tête seule (« la population restreint… », non lié au plan) → déjà rouge avant ce lot.
Le BESOIN d'I107 (`besoins/I107-fiches-compte1.md`, 988456ad9d) est remplacé par ce tableau.

**Alignement QUELLEN #220-final** (`reprise/quellen-pilot-final-1219` @ 57ba54048d) : fristen_fragil et zwei_tabs suivent son placement
(confirmé par la COORDINATION 2). Pour les autres clés, 57ba54048d diffère de la règle de ce tableau (par ex. perf en referenz,
bestaetigung_verantwortlich en vergleich). DÉCISION COORDINATION 2 : le placement de 57ba54048d gagne (C1 propriétaire du plan) ; perf et bestaetigung_verantwortlich
sont recalés à l'octet sur 57ba54048d.

**I149b (recalage complet, COORDINATION 2)** : la contre-vérification `git diff 57ba54048d 7036d07581 -- plan.js` montrait encore
six clés placées autrement que 57ba54048d (`pilot_1218`, `population_1219`, `audit54_1219`, `buero_listen_1219` : vorbereitung au lieu
de referenz ; `ecran_steuerung_1218` : vorbereitung au lieu de vergleich ; `glossar_1219` : vorbereitung au lieu de pilot) et un
commentaire sur `liste_karte_1219`. `plan.js` et le banc `pilot-173-174` sont maintenant identiques à l'octet à 57ba54048d
(`git diff 57ba54048d -- src/modules/v2/pilot/plan.js src/modules/v2/pilot/__tests__/pilot-173-174.test.js` vide). Le placement de
57ba54048d gagne sur la règle de phase de ce tableau ; les lignes ci-dessus le disent clé par clé.
