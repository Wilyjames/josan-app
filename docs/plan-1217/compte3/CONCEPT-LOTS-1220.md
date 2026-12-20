# Concept V2 : les lots jusqu'à la fin complète (K-CONCEPT-LOTS, compte 3, 20.12.2026)

Ordre n°105 de COORD2. Base : `af681c95c5` (prod). Source : `docs/plan-1217/controle/CONCEPT-COMPLET-INVENTAIRE-1220.md`
(bus `reprise/plan-1217`), relevé `docs/plan-1217/audit/RESTE-CONCEPT-1220-A.tsv` et `-B.tsv` (colonne `lot_propose`),
états des clés en prod : `docs/plan-1217/controle/CLES-PROD-1330.tsv` (une clé absente = AUS).
Aucun montant, aucun nom, aucun motif d'absence dans ce document.

## 1. Les 6 sections incertaines, tranchées

| § | Verdict | Preuve |
|---|---|---|
| 3.3 | **ALLUMÉ** (l'essai 6, radios, est programmé et allumé) | `src/modules/v2/recette/katalog.js:35` (E6 → `src/modules/v2/ressourcen`) ; banc `src/modules/v2/recette/__tests__/recette.test.js:46` (« deux lignes, un stock ») ; clé `concept:v2_ressourcen_1216` = an |
| 3.4 | **ALLUMÉ** (R04 et R07 rejoués) | H1 = R04 : banc `src/modules/v2/recette/__tests__/rejeu-1218.test.js:22` ; H2 = R07 : banc `recette.test.js:54` + `src/modules/v2/audit1820/naechtePreis.js` ; clé `fix:v2_aufenthalt_grenze_1219` = an |
| 4.1 | **ÉTEINT** (même correctif que 12.3) | « la réponse annule les rappels » = `concept:v2_erinnerung_sofort_1218` (absente en prod = AUS ; déclencheur serveur, migration `20261218520000_v2_erinnerung_sofort_l3.sql`, fiche « Empfehlung: aus ») ; « vérifier le destinataire » = `glocke:empfaenger_schutz` = an |
| 5.4 | **ALLUMÉ** | `src/modules/v2/dossier/identitaet.js:31` (`kopieVon` : identité distincte + origine) ; « nicht zugeordnet » avec candidats : `src/modules/v2/dossier/lesen/projekte.js:7` ; banc `src/modules/v2/dossier/__tests__/dossier.test.js` ; clés `concept:v2_dossier_1216` et `concept:v2_echte_daten_1217` = an |
| 7.8 | **ALLUMÉ** (lit et matériel) | `src/modules/v2/ressourcen/betten.js:108` (BETT_DOPPELT), matériel MAT_DOPPELT ; banc `src/modules/v2/ressourcen/__tests__/r-c-ressourcen.test.js:187` et `:211` ; clé `concept:v2_ressourcen_1216` = an. Réserve : la place de véhicule n'a pas de banc « double retrait » (à ajouter au lot n°11 ci-dessous, sans nouvelle clé) |
| 15.2 | **ALLUMÉ** | La fiche de leçon et ses niveaux : `src/modules/v2/gedaechtnis/lektion.js` + `lektionSchalter.js:14`, banc `src/modules/v2/gedaechtnis/__tests__/lektion-schwelle-1220.test.js`, clé `concept:v2_lektion_schwelle_1220` = an. « Départs de nuit par plage » est un EXEMPLE d'étude dans le concept (l. 1155), pas une fonction |

Nouveaux totaux : 44 allumées (39 + 3.3, 3.4, 5.4, 7.8, 15.2), 27 éteintes (26 + 4.1), 8 train 7, 27 pas programmées, 0 incertaine.

## 2. Les questions pour le Chef (oui / non)

| § | Question |
|---|---|
| 7.3 | Voulez-vous que Josan tienne compte des préférences (véhicule, matériel, projet, bureau) quand il propose une équipe, en sachant que le bureau devra d'abord les saisir ? |
| 12.1 | Quand un logement est annulé, voulez-vous que Josan montre les frais d'annulation qui restent à payer, à partir d'un chiffre saisi à la main par le bureau ? |
| 16.7 | Un chantier encore hypothétique doit-il pouvoir être envoyé vers une étude de projet dans Josan, alors que les projets restent gérés à la main ? |
| 19.2 | Josan doit-il lire les données de projet (Projektierung), alors que vous avez décidé que les projets restent gérés à la main ? |
| 18.6 | Prenez-vous les quatre semaines avant le lancement comme période de comparaison pour mesurer ce que Josan fait gagner ? |
| 19.1 | Acceptez-vous que les prix restent affichés « Preis nicht festgelegt » tant que vous n'avez pas fixé un prix ? |
| 10.2 / 16.5 | (pour le lot n°19) Un salarié qui travaille sur un chantier que vous ne voyez pas doit-il apparaître seulement comme « nicht verfügbar », sans le nom du chantier ? |

## 3. Les 27 sections éteintes : ce qu'il faut pour les allumer

Règle commune aux écrans R3 (Krise, Vergleich, Szenarien, Steuerung, Modi, Stadt) : ils **restent OFF par décision** (n°67,
décision 3). Rien ne s'allume sans une décision écrite du Chef qui lève cette règle. La preuve demandée pour chacun :
le banc AUS octet (déjà en prod), une capture AN sur données réelles en staging, et la recette rejouée de sa section.

| § | Clé(s) à allumer | Correctif nécessaire | Preuve à fournir |
|---|---|---|---|
| 1.2 | v2_szenarien_echt_1219, v2_inverse_1219, v2_inverse_reel_1219, v2_fristen_echt_1219 | Aucun correctif connu ; `v2_fristen_fragil_1219` reste OFF (règle) | Décision Chef (R3) ; capture Inverse + Fristen réelles |
| 1.3 | v2_ergebnis_1218, v2_ergebnis_echt_1219 | La fiche dit « ne pas allumer tant que la copie nourrit l'écran » : brancher Ergebnis sur les vraies données d'abord ; + lot n°8 (verlagert) | Capture AN réelle, banc « pas de Kopie » (`fix:v2_sans_kopie_1219`) |
| 1.4 | v2_entlastung_belegt_1219, v2_ecran_krise_1217, v2_krise_voll_1218 | Aucun (`entlastung_belegt` : affichage pur, Empfehlung an) | Décision Chef (Krise) ; `entlastung_belegt` peut s'allumer seule |
| 2.4 | v2_ecran_vergleich_1217, v2_szenarien_echt_1219, v2_buero_listen_1219 | `buero_listen` : relecture du contenu réel en staging exigée par sa fiche | Décision Chef (R3) ; relecture staging |
| 2.5 | v2_kataloge_vergleich_1220 | Dépend de l'écran Vergleich | Décision Chef (Vergleich) |
| 3.2 | v2_ergebnis_1218, v2_team_unterkunft_1219 | `team_unterkunft` : moteur pur, Empfehlung an | Allumer `team_unterkunft` seule ; Ergebnis comme 1.3 |
| 7.7 | v2_team_unterkunft_1219 | Aucun | Banc `team-unterkunft-1219.test.js` vert ; allumage simple |
| 7.9 | v2_ecran_krise_1217 | Aucun | Décision Chef (Krise) |
| 8.1 | v2_inverse_1219, v2_inverse_reel_1219 | Aucun (Empfehlung an après pose) | Capture Inverse réelle |
| 8.2 | v2_ecran_choix_1219, v2_abwaegung_rang_1219 | Aucun (Empfehlung an après pose) | Capture Choix/Rang |
| 8.3 | v2_szenarien_echt_1219 | Aucun | Décision Chef (Szenarien) |
| 8.4 | v2_fristen_echt_1219 | Aucun ; `fristen_fragil` reste OFF | Capture Fristen réelles |
| 8.5 | v2_ecran_krise_1217, v2_krise_echt_1219, v2_inverse_1219 | `krise_echt` : un premier dossier réel relu par la direction | Décision Chef (Krise) + relecture |
| 9.2 | v2_ecran_krise_1217 | Aucun | Décision Chef (Krise) |
| 9.3 | v2_krise_finition_1218, v2_zwilling_suite_1218 | `zwilling_suite` : « aus, décision Chef » | Décision Chef |
| 9.4 | v2_krise_finition_1218 | Aucun | Décision Chef (Krise) |
| 9.5 | v2_bestaetigung_verantwortlich_1219, v2_inverse_1219 | Aucun (Empfehlung an après pose) | Capture du dossier avec responsable |
| 9.6 | v2_krise_voll_1218 | Aucun (avec `ecran_krise`) | Décision Chef (Krise) |
| 10.3 | v2_szenarien_echt_1219, v2_ecran_szenarien_1218, v2_ecran_modi_1218 | Aucun | Décision Chef (Szenarien, Modi) |
| 10.6 | v2_ecran_steuerung_1218, v2_steuerung_echt_1219, v2_pilot_1218, v2_pilot_1219 | Pilot : lots n°24 à 26 d'abord | Décision Chef (Steuerung) |
| 10.7 | v2_bestaetigung_verantwortlich_1219 | Aucun ; la paie reste humaine | Capture « échec partiel » |
| 11.1 | v2_bestaetigung_verantwortlich_1219 | « tâche attestée par le métier » : à vérifier dans la même pose | Capture + banc existant |
| 11.2 | v2_buero_listen_1219, v2_zwilling_echt_1218 | Relecture staging (fiche) ; `zwilling_echt` « aus » (allumage-pose-n 11) | Relecture staging |
| 12.3 | v2_erinnerung_sofort_1218 | Déclencheur serveur : vérifier que la migration est en prod (BESOIN COORD2), sinon la poser | Banc pglite de la migration + clé AN en staging |
| 4.1 | v2_erinnerung_sofort_1218 | Comme 12.3 | Comme 12.3 |
| 14.5 | autopilot:geld_1214 (aus), v2_empfaenger_pruefung_1220 (train 7) | Banc AUTO-MAX manquant ; argent hors paie : décision Chef | Banc AUTO-MAX après le train 7 |
| 15.1 | v2_ergebnis_1218 (+ v2_lernen_ln_1220, train 7) | Comme 1.3 | Comme 1.3, après le train 7 |

## 4. Les 26 lots à créer, par priorité

Règles communes à toutes les fiches : clé livrée AUS ; AUS = octet identique (banc exact `toEqual`), AN = fonction prouvée
par banc ; fiche `docs/schalter/<clé>.md` ; une clé `concept:` a une ligne dans `src/modules/v2/pilot/plan.js`, une clé
`fix:` n'en a pas ; aucun fichier épinglé ; bancs en UTC puis Europe/Berlin, 1 worker, BANK_AUSSCHLUSS (Lohn). « HOTFIX »
= branche depuis `af681c95c5` ; « train 8 » = le lot lit un fichier qui n'existe qu'au train 7.

### A. Ce que le Chef voit à l'écran (hôte déjà allumé en prod)

**1. Signal en double** — `fix:v2_signal_doppel_1220` — §13.3 — Sonnet — HOTFIX — *lot B de cette fenêtre*
- Fichiers : `src/modules/v2/anschluss/signale.js`, `src/modules/v2/propagation/signalEintraege.js` (+ nouveau module pur `src/modules/v2/anschluss/signalDoppel1220.js`).
- Données : lignes de « Meine Signale » déjà lues (V1 Ausfall + ligne V2 « Schicht ohne Besetzung »). Pas de migration.
- Banc : `src/modules/v2/anschluss/__tests__/signal-doppel-1220.test.js` — AUS : sortie `toEqual` à l'identique ; AN : un même fait (même Schicht, même jour) ne donne qu'une ligne.
- Hôte : Meine Signale (`concept:v2_signale_1218` = an).

**2. Confirmer un rapprochement** — `concept:v2_zuordnung_bestaetigen_1220` — §12.2, §16.5 — Sonnet — HOTFIX
- Fichiers : `src/modules/v2/propagation/dossier.js`, `src/modules/v2/anschluss/SignalMarken.jsx`, `src/modules/v2/propagation/sichtbarkeit.js`.
- Données : statut `zu_bestaetigen` déjà calculé. Le geste doit rester local (marque lue/écrite comme les marques existantes) ; si un stockage serveur est nécessaire → BESOIN COORD2.
- Banc : `src/modules/v2/anschluss/__tests__/zuordnung-bestaetigen-1220.test.jsx` (AUS octet, AN bouton « Zuordnung bestätigen » + état après geste) ; captures AUS/AN.
- Hôte : Meine Signale (an).

**3. Perte établie et corrections** — `concept:v2_verlust_korrektur_1220` — §6.4 — Sonnet — HOTFIX
- Fichiers : `src/modules/v2/ansicht/tafel/tafelWelt.js` (+ module pur à côté).
- Données : Durchführung et LN déjà lus par la Tafel. Pas de migration.
- Banc : `src/modules/v2/ansicht/tafel/__tests__/verlust-korrektur-1220.test.js` (AN : « keine Eingabe » ≠ perte ; une correction garde l'ancienne valeur visible). Captures.
- Hôte : V2Tafel (`concept:v2_ecran_tafel_1219` = an).

**4. Réponse tardive ≠ semaine choisie** — `fix:v2_antwort_woche_1220` — §13.6 — Sonnet — HOTFIX
- Fichiers : `src/modules/v2/zeit/zeitachse.js`, `src/modules/v2/anschluss/quellenZeitVoll.js` (brancher `antwortGilt`).
- Données : réponses déjà lues. Pas de migration.
- Banc : `src/modules/v2/zeit/__tests__/antwort-woche-1220.test.js` (AN : une réponse datée de la semaine précédente ne remplace pas la semaine sélectionnée) ; UTC et Berlin (bord dimanche–lundi).
- Hôte : Zeit (`concept:v2_ecran_zeit_1219` = an).

**5. Variante d'origine et recalculée** — `concept:v2_variante_neu_1220` — §13.6 — Sonnet — HOTFIX
- Fichiers : `src/modules/v2/zeit/zeitachse.js`, `src/modules/v2/anschluss/neuberechnen.js` (appeler `varianteNeuBerechnen`). À enchaîner APRÈS le lot 4 (même fichier `zeitachse.js`) ou dans la même fenêtre.
- Données : existantes. Pas de migration.
- Banc : `src/modules/v2/zeit/__tests__/variante-neu-1220.test.js` ; captures.
- Hôte : Zeit (an).

**6. Un seul moteur « recalculer / nouvel accord »** — `fix:v2_neubewerten_einheit_1220` — §16.8 — **Opus** — HOTFIX
- Fichiers : `src/modules/v2/zeit/vertraege.js`, `src/modules/v2/zeit/neuBewertung168.js`.
- Données : aucune nouvelle. Pas de migration.
- Banc : `src/modules/v2/zeit/__tests__/neubewerten-einheit-1220.test.js` (AUS : les deux sorties d'hier à l'octet ; AN : les deux appelants rendent le même verdict sur 10 cas).
- Hôte : Zeit (an). Ne pas toucher le lot 4/5 en même temps (fichiers distincts, mais même écran).

**7. Liste des cas par domaine** — `concept:v2_selbst_faelle_liste_1220` — §14.7 — **Opus** — HOTFIX
- Fichiers : `src/modules/v2/ansicht/selbst/faelle.js` (+ composant d'affichage voisin).
- Données : ordres et exécutions déjà lus. Pas de migration. Tentatives ≠ dossiers distincts.
- Banc : `src/modules/v2/ansicht/selbst/__tests__/selbst-faelle-liste-1220.test.jsx` ; captures.
- Hôte : Selbst-Fälle (`concept:v2_selbst_faelle_1217` = an).

**8. « Amélioré ou seulement déplacé »** — `concept:v2_verlagert_1220` — §1.3 — Sonnet — HOTFIX
- Fichiers : `src/modules/v2/ansicht/ergebnis/` (module pur neuf), `src/modules/v2/versprechen/versprechen.js`. Hôte V2MeinZwilling ÉPINGLÉ : se brancher seulement par un point d'extension déjà lu par l'hôte ; s'il n'y en a pas → BESOIN COORD3 (hôte Lage).
- Données : bilans mensuels déjà calculés (`tafelZusatz/gewinnTafel.js`). Pas de migration.
- Banc : `src/modules/v2/ansicht/ergebnis/__tests__/verlagert-1220.test.js` ; captures.

**9. L'écran explique l'ordre des urgences** — `concept:v2_ordnung_regel_1220` — §6.5 — Sonnet — **train 8** (lit `UeberfaelligMarke.jsx` / `fix:v2_rot_datum_1220`, train 7)
- Fichiers : `src/modules/zwillingRegler/leitstand/kette.js` (LeitstandPremium épinglé : non touché).
- Données : existantes. Pas de migration.
- Banc : `src/modules/zwillingRegler/leitstand/__tests__/ordnung-regel-1220.test.jsx` ; captures.

**10. Contrat de données pour tous les objets** — `concept:v2_vertrag_alle_1220` — §16.3 — **Opus** — HOTFIX
- Fichiers : `src/modules/v2/anschluss/audit16.js`, `src/modules/v2/anschluss/vertragEcht.js`.
- Données : relation, créneau, scénario, décision, mesure — déjà en mémoire. Pas de migration.
- Banc : `src/modules/v2/anschluss/__tests__/vertrag-alle-1220.test.js` (AN : un objet sans champ indispensable est signalé « unvollständig »).
- Hôte : Lage (`concept:v2_ecran_lage_voll_1218` = an).

**11. Logement annulé : frais restants** — `concept:v2_unterkunft_storno_1220` — §12.1 — Opus — HOTFIX — *attend la réponse du Chef (question 12.1)*
- Fichiers : `src/modules/v2/propagation/l2.js`, `src/modules/v2/modell/ressourcen.js`. Ajoute aussi le banc « double retrait » de la place de véhicule (§7.8, sans clé nouvelle : banc seul).
- Données : `state:unterkunft` (lu). Le frais d'annulation n'existe pas comme donnée : sans réponse du Chef, afficher « Preis nicht festgelegt ». Un champ nouveau en base → BESOIN COORD2.
- Banc : `src/modules/v2/propagation/__tests__/unterkunft-storno-1220.test.js`.
- Hôte : Meine Signale (an).

**12. Lien décision → opération → quantité → preuve** — `concept:v2_dossier_statistik_1220` — §16.2 — **Opus** — **train 8** (`VertragFelder.jsx`, `v2_rueckkehr_ecran_1220`, train 7)
- Fichiers : `src/modules/v2/gedaechtnis/wirtschaft.js`, `src/modules/v2/dossier/speicher.js`.
- Données : Statistik et LN (SELECT existants, sans paie). Si le lien doit être stocké → migration → BESOIN COORD2.
- Banc : `src/modules/v2/dossier/__tests__/dossier-statistik-1220.test.js`.
- Hôte : Entscheidung anlegen (`concept:v2_entscheidung_anlegen_1219` = an).

### B. Le fond (moteurs, droits, base)

**13. Cycle de vie complet du dossier** — `concept:v2_dossier_phasen_1220` — §14.2 — **Opus** — **train 8** (Wiederaufnahme 14.4, train 7) — **BESOIN COORD2 (migration)**
- Fichiers : `src/modules/v2/dossier/speicher.js` ; migration écrite seulement (avec son inverse), jamais posée par le lot.
- Données : `zwilling_dossier` (3 états stockés sur 13).
- Banc : `src/modules/v2/dossier/__tests__/dossier-phasen-1220.test.js` + banc pglite de la migration.

**14. Plusieurs opérations dans un dossier** — `concept:v2_dossier_mehrere_auftraege_1220` — §14.1, §14.6, §17.1 — **Opus** — **train 8** (après le lot 13 et `v2_gesten_natur_1220`) — BESOIN COORD2 si le stockage change
- Fichiers : `src/modules/v2/dossier/speicher.js`, `src/modules/v2/dossier/entscheidung.js`, `src/modules/v2/ausfuehrung/tore.js`.
- Banc : `src/modules/v2/dossier/__tests__/mehrere-auftraege-1220.test.js` (un échec ne suspend que ses suites).

**15. Le « Ja » tombe quand le projet change** — `fix:v2_ja_veraltet_1220` — §14.6 — **Opus** — **train 8** (`stufe5.js`, train 7) — **BESOIN COORD2 (migration)**
- Fichiers : `src/lib/vernetzung/ausfuehren.js` ; migration écrite seulement (`zwilling_auftrag_ja` : version du brouillon).
- Banc : `src/lib/vernetzung/__tests__/ja-veraltet-1220.test.js` + pglite.

**16. Les quatre dates d'un fait** — `concept:v2_vier_daten_basis_1220` — §13.2 — Opus — HOTFIX côté code — **BESOIN COORD2 (migration)**
- Fichiers : `src/modules/v2/zeit/genau.js` ; migration écrite seulement (`zwilling_fakten` : 2 dates de plus).
- Banc : `src/modules/v2/zeit/__tests__/vier-daten-basis-1220.test.js` + pglite. Hôte : Zeit (an).

**17. Journal des lectures** — `concept:v2_sicht_audit_1220` — §16.5 — **Opus** — HOTFIX côté code — **BESOIN COORD2 (migration)**
- Fichiers : `src/modules/v2/propagation/sichtbarkeit.js` (appeler `auditEintrag`) ; migration écrite seulement.
- Banc : `src/modules/v2/propagation/__tests__/sicht-audit-1220.test.js` + pglite. Aucun nom de salarié dans le journal (identifiant de profil seulement).

**18. Droits par chantier** — `concept:v2_sicht_baustelle_1220` — §16.5 — **Opus** — HOTFIX — attend la question 10.2/16.5
- Fichiers : `src/modules/v2/anschluss/sicht.js`, `src/modules/v2/propagation/sichtbarkeit.js`.
- Données : droits existants (`app_state_lesbar`). Un droit par chantier nouveau en base → BESOIN COORD2.
- Banc : `src/modules/v2/anschluss/__tests__/sicht-baustelle-1220.test.js` (AN : « nicht verfügbar », sans chantier ni personne).

**19. Même périmètre partout (exports, historique, assistant)** — `concept:v2_sicht_kanal_1220` — §10.2, §16.5 — **Opus** — HOTFIX après le lot 18 — attend la question 10.2/16.5
- Fichiers : `src/modules/v2/propagation/sichtbarkeit.js` (`fuerKanal`), `src/modules/v2/ansicht/ergebnis/echt.js` (Ergebnis OFF : effet visible plus tard).
- Banc : `src/modules/v2/propagation/__tests__/sicht-kanal-1220.test.js`.

**20. Alertes LV d'une même cause** — `concept:v2_lv_ursache_1220` — §4.2 — Opus — HOTFIX
- Fichiers : `src/lib/c2Quellen.js`, `src/modules/v2/propagation/` (module pur neuf `lvUrsache1220.js`). Hôte à choisir : Meine Signale (an) conseillé. Banc T08 manquant à écrire aussi.
- Données : LV déjà lus. Pas de migration.
- Banc : `src/modules/v2/propagation/__tests__/lv-ursache-1220.test.js`.

**21. Priorité contractuelle par poste** — `concept:v2_vertrag_prioritaet_1220` — §7.6 — Sonnet — HOTFIX
- Fichiers : `src/modules/v2/kern/vertrag.js`, `src/modules/v2/modell/auftrag.js`.
- Données : la priorité contractuelle doit exister dans les données d'Auftrag ; si elle n'existe pas → BESOIN COORD2 (pas de donnée inventée, « nicht hinterlegt »).
- Banc : `src/modules/v2/kern/__tests__/vertrag-prioritaet-1220.test.js`.

**22. Préférences véhicule, matériel, projet, bureau** — `concept:v2_praeferenzen_1220` — §7.3 — Opus — HOTFIX — *attend la réponse du Chef (7.3)* ; la saisie demande une donnée nouvelle → BESOIN COORD2
- Fichiers : `src/modules/v2/ziel/praeferenzRang.js`, `src/modules/v2/szenario/`, `src/modules/v2/ressourcen/`. Hôte Szenarien OFF.
- Banc : `src/modules/v2/ziel/__tests__/praeferenzen-1220.test.js`.

**23. « Mit Lage abgleichen » dans Ziele** — `concept:v2_ziele_lage_abgleich_1220` — §2.1 — Opus — HOTFIX (moteur seul ; hôte Steuerung reste OFF)
- Fichiers : `src/modules/zwillingRegler/leitstand/ziele.js`, `src/modules/v2/ansicht/zwilling/zielEcht.jsx`.
- Banc : `src/modules/zwillingRegler/leitstand/__tests__/ziele-lage-abgleich-1220.test.jsx`.

**24. Compteurs réels du pilote** — `concept:v2_pilot_befunde_1220` — §17.3 — Sonnet — HOTFIX (écran Pilot OFF)
- Fichiers : `src/modules/v2/ansicht/pilot/pilotDaten.js`, `src/modules/v2/pilot/plan.js` (sa ligne de clé incluse).
- Banc : `src/modules/v2/ansicht/pilot/__tests__/pilot-befunde-1220.test.js`.

**25. Une seule règle de correction du pilote** — `fix:v2_pilot_abweichung_1220` — §17.4 — Sonnet — HOTFIX — après le lot 24 (même `plan.js`)
- Fichiers : `src/modules/v2/pilot/pilot1218.js` (pas de ligne dans `plan.js` : clé `fix:`).
- Banc : `src/modules/v2/pilot/__tests__/pilot-abweichung-1220.test.js`.

**26. Validation du passage par rôle** — `concept:v2_pilot_passage_1220` — §17.4 — Opus — HOTFIX côté code — **BESOIN COORD2 (migration, l'ancienne 506100 annulée)**
- Fichiers : `src/modules/v2/pilot/plan.js` ; migration écrite seulement.
- Banc : `src/modules/v2/pilot/__tests__/pilot-passage-1220.test.js` + pglite.

### Hors lots de code (pour mémoire)
§18.5, §20.7, §17.1 (recette L0) : rejouer E1–E6 et H1–H2 sur la prod, essai « navigateurs fermés », banc « tout allumé »,
registre de livraison à jour, validation par le Chef — travail de recette, pas de clé.
Bancs manquants sans clé : 4.4 (tuile → dossier → retour), 10.5 (connexion lente), 16.6 (éteindre puis rallumer avec un ordre en cours).

## 5. Écarts déclarés
- Les 6 incertaines sont tranchées sur pièces ; 4.1 passe en ÉTEINT (pas ALLUMÉ) : il dépend de `v2_erinnerung_sofort_1218`.
- 7.8 est déclaré ALLUMÉ avec une réserve (banc véhicule à ajouter au lot 11).
- L'inventaire liait 6.5 à `UeberfaelligMarke.jsx` : ce fichier n'existe pas sur `af681c95c5`, d'où le lot 9 en train 8.
- J'ai ajouté une 7e question (10.2/16.5) : les lots 18 et 19 ne peuvent pas l'éviter.
- Modèle : Opus pour 14.x et 16.x comme demandé ; Opus aussi pour les lots non mécaniques (11, 13.2, 20, 22, 23, 26).
