# AUDIT CONSOLIDÉ — TRAINS 1 → 37 (josan-app) — 13.11.2026

Lecture seule. Prod = `origin/coord/train-ecrans-5 @1e9ec7af02`. Train 38 = `origin/a/train38-1113 @0e3606b312` (19:23).
Méthode : historique first-parent de la prod, docs de coordination (`docs/BUSINESS-AUDIT-20261104/*` sur `origin/docs/business-audit-20261104`, `coord/uebergabe` : UEBERGABE-KOORDINATOR.md, ETAT-NOUVEAU-COORDINATEUR.md, lots/*.md, `coord/bus`, branches `coord/preuves-*` (233 verdicts ACCEPTÉ relus), 442 branches à tête 02–08.11 balayées (ancêtre / `git cherry` / patch-id contre 7224 patch-ids prod depuis 01.11 et 114 patch-ids propres au 38), liste M4 du 13.11 (29–37) re-vérifiée.
Prod (SELECT seuls) : `schema_migrations` (948), `app_config.read_from` (416 clés), `kv_spiegel`, `app_state_c15_schalter`, `app_state_ma_schalter`, `app_state_matrix_schalter`, comptes (`role_permissions`, `profiles`, `state:ist`, `fahrzeuge`, traces `backup:daten-reparatur:*`).
Bruts : scratchpad `a28_*` (a28_np.txt, a28_npfiles.txt, a28_npdetail.txt, a28_brstat.txt, a28_acc_check.txt, a28_m4check.txt, a28_switch_off3.txt, a28_readfrom_kv.txt).

## 0. Ce qu'est la numérotation (important)
Il y a DEUX séries numérotées sur la lignée de la prod :
- **Série I (02–07.11)** : « Zug/Train » 1 → 26 (puis un t27 jamais posé), intégration `hotfix/ma-plan-farbe` → `zug5` → `audit/integration-20261104` → `refonte/k3-coque` → `k3/deploy-t21…t26` → `coord/hotfix-accueil`.
- **Série II (08–13.11)**, `coord/train-ecrans-1…5` : trains « écrans » 1 → 26 (08.11–10.11, surtout hotfix KOMM-12/Wilfrid), puis **27 → 37** (10.11 soir → 13.11).
Le « train 37 en prod » est donc le 37 de la série II. La table A couvre les deux séries.

Contrôles globaux :
- Migrations : 948 posées = arbre de la prod, sauf `20261105030100` (dans l'arbre, jamais posée : voulu) et **`20261113432650` posée en prod mais absente du git de la prod** (présente dans le 38 → C1).
- 1048 versions de migration commitées au total sur toutes les branches ; 150 versions jamais posées ; après retrait des renumérotées (même nom posé sous un autre numéro : 44 cas) et des 13 déjà connues → **111 fichiers jamais posés sous aucun numéro** ; 31 sont d'AVANT le train 1 (27.10–01.11, ère r363/EXT), 14 de la série I (03–10.11), 66 des 11–13.11.

---

## A. EN PROD — une ligne par train

### Série I
| Train | Date (prod) | Contenu | Migrations |
|---|---|---|---|
| 1 | 02–03.11 (non numéroté explicitement) | RESTAURATION PROD (main = 971380f7b), hotfix Empfang MA/Dispo/Baustelle, lecteur PDF téléphone, Safari update, LN-Zentrale 5 Bereiche, Zentralen/Ressorts, Dispo-Team présence, conf2 « vorbei » serveur | 20261102180000–180200, 20261103090000 |
| 2 | 03.11 19:47 | perf (lesen-tabellen, eventlog-dateien, rls-app-state, client-module/rendu, dokumente-schreiben), kollision (dokumente-tuer, schichten-aufraeumen, lies-zeile), serene-cray | 13 : 20261103120000–140100 |
| 3 | 03.11 21:29 | serene-cray + fix/lohn-kraftstoff-server | 160000, 160300, 160400 |
| 4 / 4b | 04.11 01:23 | c13c34fc9 : Ankunft/Passwort-Link, « Nur Deutsch », Planungsassistent | — |
| 5 | 04.11 12:20 | zug5 (9 lots serveur A, B, B2, C, G, H, H2, S1, S2) + audit métier 04.11 (d20-ma, g1, d16-lohn, g2, g4a, g2-spiegel, appjsx-queue, g4b, backend-g6, g3, g3b-ln, perf-transverse, entscheid-écrans/données, collision) ; Edge admin-accounts, assistent-ki, backfill, kartenlink, konfig, notify, push-dispatch | 44 : 20261103170000 → 20261104100300 |
| 6 | 04.11 12:50 | serene-cray (feuilles chat) ; IA MA e22_12 ; interrupteurs 171300 (blob Dokumente) et 180290 (S1) allumés 13:05 | 20261104100500 |
| 7 | 04.11 13:42 | barre du haut téléphone, pied nav, versionsWache | — |
| 8 | 04.11 18:45 | lots A (App.jsx), B (back-end), C (modules), A2 perf + serene | 20261104120000 → 120700 |
| 9 | 04.11 23:35 | paie LN-ABGLEICH dès 01.09 (Zuschläge sur Grundlohn, AZK, VMA 8 €, pauses, Feiertag), gate-sweep frischeLesung ; hotfix paie 05.11 03:45 (rien « bereits ausgezahlt ») | — |
| 10 | 05.11 06:49 | lots E1–E6, paie serene + AZK (« ok paie »), hotfix démarrage | E2–E6 (0510xxxx–0504xxxx) sauf 030100 |
| 11 | 05.11 08:35 | E6-suite, DATEV-PNr, ancres gate-sweep | 050000, 050100 |
| 12 | 05.11 08:50 | E7 serene-cray | 060000 |
| 13 | 05.11 10:50 | E8 (13 CHECK NOT VALID) | 070000, 080000 |
| 14 | 05.11 11:50 | lenteur Lohn 13 s → 3,6 s, E9 code, 4 correctifs gate-sweep | — |
| 15 | 05.11 15:10 | CHECK E9, warueck `st`, VALIDATE | 090000, 090100, 090200 |
| 16 | 05.11 15:10 | lenteur Diagnose/Dispo, papierLnAnlegen sans orphelin | — |
| 17–20 | 05.11 18:00 → 06.11 01:37 | audit/train17–20 : ancres App.jsx, démo/reconnexion serene, gate-sweep ; t20 = ca85b48a4 fondu dans la refonte K3 (prod 78c7a3e0d) | — |
| 21 | 06.11 18:33 | 0da52d588 : k1676-libelle, fn-kette, fn-datencenter, fn-rappels, Anrufen partie A (+3 correctifs) | — |
| 22 | 06.11 19:02 | glocke Anrufen B, fn-datencenter, rouges, fin-telefon, wiedervorlage-geteilt | 140200, 150000 |
| 23 | 06.11 ~23:00 | droits-fuites, dispoteam-modern, hygiène base, rappels-push, okt (R2–R6, R8), ist-maid (code), portee, lenteur, H2-bis, hotfix Schicht, K3 mineurs/retours/assistent/écrans-2, H3 serene t6bis | 120000–120520, 120600*, 140000–140300, 150050–150600 (*SQL de ma-erreichbarkeit copié seul, voir D5) |
| 24 | 07.11 ~07:55 | k3/deploy-t24d : srv, kv-parité, doku D2–D4, notif, notation, brett, A3/A5/A6, R1 Ist-garde, plan mineurs, lohn-droits D1–D9, lohn-büro, glocke-droits, PS01/PS03, LN L1/L2 ; Notschalter erinnerung_server rallumé | 33 (20261107…) |
| 25 | 07.11 ~14:30 | 15 lots (refonte-reste, K4 T3, D-IDEM, CET, ANC3, doku-mineurs, vorschlag-note, PLAN-MINEURS…) ; 5 lots sortis (dont R3 koord, voir D3) | 138100, 138200, 115200… |
| 26 | 07.11 18:20 | ANC1, kv-droits-a10, kraftstoff-rest, gf-projekte, notif-mineurs/audit2, wache-sonden, team-reaktionen ; + hotfix team_gruppen 19:30 | 5 (209800, 209810, 209950, 100300, 120200) + 203200 |
| (27) | 07.11 20:52 | k3/deploy-t27 : seulement « rollen-inventar ① » (données de banc) — jamais posé, sans perte de code | — |

### Série II
| Train | Date | Contenu | Migrations |
|---|---|---|---|
| écrans-1 | 08.11 16:00 | MA design b1–b3, c1, c2, komm-design(-9), gate-sweep-w0, hex-digue ; hotfix Team MA (08.11 soir) | 2026110820xxxx, 270100–270900 |
| écrans-2 | 09.11 08:00 | audit Business serveur/écrans 0911, KOMM-12, anfr-1, dispo-css-a | 20261109070200 |
| 5–7 | 09.11 12:00–17:16 | audit-decisions, eine-wurzel, démo hors ligne, KOMM-12 « Alle Mitarbeiter » | 110000–110500, 110200 (G25), 110700 |
| 8–16 | 09.11 17:56 → 10.11 02:16 | fuhrpark-suche, suche-module, cs4n Kraftstoff mehrtage, KOMM-12 ② | 111000, 112000, 112100 |
| 17–26 | 10.11 03:46 → 17:23 | KOMM-12 hotfix Wilfrid (noms, épingler, modifier, plein écran…), audit 10.11 LN/Tank/écrans (52 défauts), audit paie/Urlaub | 112200–112500, 20261110110000 |
| 27 | 10.11 18:27 | a/audit-fix-reste-1011 | — |
| 28 | 10.11 20:48 | audit2 métier/fonction/perf/serveur/démarrage/restes, Mietmaterial, team-confort, hotfix Sperre médecin, serveur-rapide | 9 × 2026111011xxxx |
| 29 | 10.11 23:38 | statistik, sans-collision-1, paie-1011, lot-i Sperre stricte | 112000, 120000, 121000 |
| 30 / 30b | 11.11 01:23 | lot-a Miete-Zeilen… (express 30b) | 11.11 (lot) |
| 31 / 31b | 11.11 11:35 | 309000, 310000, 400200 (AUS), 410000, 421000 (AUS) ; hotfix écrans/tablettes | 5 |
| 32 / 32h | 11.11 | lots J, L, C, express l-zero/l-refus | 11.11 (147 migrations ce jour-là au total) |
| 33 / 33a / 33b | 11.11 22:00 → 12.11 08:14 | fix-komm, t-dispoteam-postfach, zero-p094, A.mig (424110…), express krank/ba01/A7 | 11.11–12.11 |
| 34 | 12.11 08:21 → 11:03 | enveloppe sondes navigateur, hotfix logo, hotfix Postfach, 402110 (t37) | 12.11 |
| 35 | 12.11 16:25 → 21:07 | charge-rouges, glocke-geld 431240, LN papier, dark-reste, ketten-500 431340, P2 T38 (431100/110) | 12.11 |
| 36 | 12.11 23:52 → 13.11 02:55 | archivage 431220, express 431350, sombre ; revert smart-ki-36 (420600/420800) | — |
| 37 | 13.11 06:12 → 16:49 | ~60 wagons (m1/m2/m3 : T19, T15, T35, T45, T46, T34, t24, josan-g18, s-droits/rechte/rouges/chat/lib/maplan/secu, A2-*, ba-*, assets), FILE-37 v9 (432230, 432560, 418650 v3, 431400, 431100–432340…) ; 030100 « jamais » ; reverts T03 v2, A2-ma-07, T33, a2-durch-fix, A2-gestes-03 « partent au 38 » | 14 (13.11) + 432650 (hotfix ArbZG) |

---

## B. FAIT SANS TRAIN / FAIT AUTREMENT (ordre exécuté hors du canal prévu)
| Item | Source de l'ordre | Où c'est fait |
|---|---|---|
| Q11 retirer `schreiben.nachtrag_entscheiden` à l'Einsatzleiter | DECISIONS 04.11 ~06:10 | prod : 0 ligne (SELECT) |
| Q7 / Q14d REVOKE tables mortes | DECISIONS 04.11 | 20261104100000/100100 (au lieu de `audit/vorschlag-g4a-tote-tabellen`, non fusionnée) |
| Rattrapage G6-003, Q14c archivage LNW doubles | DECISIONS 04.11 | joués staging + prod le 04.11 |
| R2, R3, R4, R5 (06.11), R6 (06.11 18:22), R8 comptes test (06.11 18:54) | UEBERGABE §3, ETAT | traces `backup:daten-reparatur:*` en prod ; comptes test actifs : 2/16 |
| « 1 MA réelle active sans fiche » | UEBERGABE §4 | prod : 0 compte MA actif sans `mitarbeiter_id` |
| Garde serveur `state:dispomsgs` | UEBERGABE §10/§13.6 | 20261106150400 + `trg_00_dispomsgs_garde*` en prod (branche `coord/dispomsgs-garde` jamais fusionnée telle quelle) |
| ZF-m4 : le MA n'écrit plus `ist_zeiten` en direct (`20261107157500` jamais posée) | audit Zeiterfassung 07.11 | couvert par 20261111420200 S-PAIE-07 (policies restrictives) + `paie_spiegel_nur_server = ein` |
| Sonde LOT B / trg_13 (`20261107124500` jamais posée) | droits-fuites T23 | `dokumente_probe_wachen_angleichen()` rappelée par 431120, 431330, 431400, 432270 |
| Masque Lohn du Verlauf (`20261112999900`) | 12.11 | posé comme 431350, `verlauf:lohn_verdeckt = an` |
| Interrupteurs `lohn:sammelruecknahme`, `abwesenheit:selbstrueckzug` | UEBERGABE §13.4 (après fn-retours) | `an` en prod |
| Libellé « Wochenplan bestätigen » (perte n°1 de l'audit fonctions 06.11) | Wilfrid 06.11 | présent (App.jsx, UnbestaetigtBoard, planNachricht) |
| Hotfix cascade (« Löschung unterbrochen – prüfen ») | audit fonctions 06.11 | en prod par une autre tête que `coord/hotfix-kaskade-ca85*` |
| H3 serene (Schonfrist 401, mois clos des écrivains de fond, backup, chat) | UEBERGABE §13.2 | t6 bis `coord/serene-h3-t6b @472d66bba` en prod ; les branches `coord/h3*`, `coord/train-A` sont dépassées |
| ma-erreichbarkeit, partie serveur (rappels D4) | lot ma-erreichbarkeit | 120600 + 150200 copiées dans un autre lot et posées (le client, lui, manque : D5) |

## C. À INTÉGRER AU 38 (absent de la prod, présent dans `a/train38-1113 @0e3606b312`)
| # | Item | Preuve dans le 38 |
|---|---|---|
| C1 | hotfix ArbZG GF : **432650 déjà posée en prod** mais absente du git de la prod | `m2/hotfix-arbzg-gf-1113 @d66f09b29c` (dernier wagon du 38) |
| C2 | A2' fichier orphelin (ex-431440) | `20261113432750_app_state_datei_waise_marke` |
| C3 | fileindex Dispo serré (ex-432350) | `20261113432770_app_state_fileindex_dispo_eng` |
| C4 | Permis v4 (ex-432210) | 432600 |
| C5 | T06 congés (ex-418450), T02 dommage par véhicule (ex-418402), T07 retenue Fuhrpark | 432320, 432330, 432370 |
| C6 | ma_zellen_index (ex-429980) ; classe audit_g6_nz_sicherung | 432580 ; 432630 |
| C7 | T33-38, a2-modules mineures, uk-06/07 planSammel, cloche Team (dtZielFaden), ba07-07, idempotence wocheArchivieren, T50, b1, T07, fiche Postfach-Domänen, jvnamen | wagons du 38 (first-parent) |
| C8 | Reverts du 37 « partent au 38 » : A2-ma-07, A2-gestes-03, T33, a2-durch-fix | a2-ma-07-38, a2-gestes-38, t33-38, a2-durch-min4 |
| C9 | T18 sauvegardes : Worker | `ba-24-t18w-38` (ATTENTION : les migrations 401800/401810/401820 du wagon ne sont PAS dans l'arbre du 38 → D17) |

---

## D. OUBLIÉ (ordonné / décidé / RENDU-ACCEPTÉ, ni en prod, ni dans le 38, ni abandonné)

### D-I. Série I (02–10.11) et ordres de cette période
| # | Item | Ordre / verdict (source) | État vérifié |
|---|---|---|---|
| D1 | **lohn-mineurs** (paie) : Wartezeit EFZG pour le Krank chantier, ÜZ 25 % par jour civil (m6), Fixgehalt Büro sans jours non payés (m2/m3/m12), Feiertag dans un Unbezahlt (EFZG §2), Stundenzettel au taux par fonction, Urlaub au prorata (m1), vertragVerlauf depuis le journal, L-D7 (Brutto libéré lisible par l'EL), migration 20261107155100 | Inhaber 07.11 « traite tt ce qui est ouvert » (`coord/audit-lohn:AUDIT-lohn.md` § Correctifs des ouverts) ; PREUVE lohn-mineurs T3 **ACCEPTÉ 14af4c53c** (`coord/preuves-lohn-ouverts @0fc8e2aa3e`, 07.11 12:18) | 14 commits absents (patch-id) ; `krankInWartezeit`, `Lohnausfallprinzip` absents de prod et du 38 ; 155100 et 190100 jamais posées (L-D7 peut-être couvert par 20261109110000 g40 : à vérifier) |
| D2 | **Audit lohn — ouverts restants** : L-M17 versement du solde AZK à la sortie, L-M7/L-M12 Statistik ≠ paie (FinanzenView), L-B2 Wartezeit | AUDIT-lohn.md « Réserve 1 … à faire », « Toujours ouvert » | non traités par un lot en prod |
| D3 | **R3 koord / T1 (droit MAJEUR)** : un profil avec `schreiben.koordination` peut passer à « geprüft » ou vider les Aufgaben d'un autre ; le porteur efface une tâche donnée (20261107135300, 135400) | audit Einsatzsteuerung T1 (MAJEUR droits) ; retiré du train 25 par `cbe1cb245d` « part en train 26 » ; ETAT 07.11 « TRAIN 27 : à ouvrir… (R3 koord + …) » | revert jamais défait ; migrations absentes de prod et du 38 ; seul GF-03 (QM) est gardé au serveur |
| D4 | **rueckzahlung-garde** : Rückforderung seulement pour une Anfrage genehmigt, une seule non stornierte (client + trg_12, 20261108201000) | décision e4rr de A ; PREUVE rueckzahlung T2 **ACCEPTÉ 54d382bcd** (07.11 11:22) | `rueckzahlungAnfordern` (kraftstoff/repository.js:2760) ne vérifie toujours pas le statut ; migration jamais posée |
| D5 | **ma-erreichbarkeit, partie client** : D1 « nicht gesendet » par Schicht, D2 « Versand unvollständig », D3 MaPlan par maId, D5 invite push, D6 refus journalisés, `state:wa_ohne` + renommage (150500, 150700), mi-5 hotfix Schicht × mae | lot ordonné (UEBERGABE §5/§13.2) ; PREUVE T8 ACCEPTÉ 1b37d2c48, **T10 ACCEPTÉ 077e2e1c5 + kit 939ca47df** (06.11 22:12) | 8 fichiers du lot absents (meineSchicht.js, verdiktSetter.js, erinnerungenWoche.js, NichtGesendetMarke.jsx, WaZeileHinweis.jsx, useWaOhne.js, urlaubFreigabenLesen.js, ErinnerungVermerk.jsx) ; 150500/150700 jamais posées |
| D6 | **R7 ist-maid jamais joué** | UEBERGABE §4 « À confier à un futur lot : écrire le maId » ; R7 ACCEPTÉ (PREUVE T2 ist-maid, 06.11 21:14) | aucune trace `backup:daten-reparatur:r7` ; prod : **112 / 640** cases de `state:ist` sans maId |
| D7 | `fahrzeuge.aktueller_mitarbeiter_id` rempli par l'app à chaque attribution, avec l'historique | QCM propriétaire 05.11 ~03:40 (DECISIONS.md) | prod : 3 / 48 renseignés ; fuhrpark/repository.js:1617/1672 « volontairement absent / sauté » |
| D8 | Bascule `zuweisungen` → `schicht_zeilen`, puis arrêt de `zuweisungen` | QCM propriétaire 05.11 | 20261105010300 écrit « DIE UMSTELLUNG BLEIBT OFFEN » ; jamais repris ; 14 déclencheurs toujours sur `zuweisungen` |
| D9 | stat-mineurs : « Kosten/Erlös je Mitarbeiterstunde » sur les heures du Lohn | audit Statistik « VERDICT mineur validé (fabec2574) » 07.11 | wirtschaft.js inchangé en prod et dans le 38 |
| D10 | ma-v22-dispo d-1 « Stunden v5 » (MaStundenV5) + MJ-D1/MJ-D3 | PREUVES ACCEPTÉ 2c6aef66f4 (08.11 00:05) et 97f0c2e6f9 (08.11 04:42) | `src/modules/ma/MaStundenV5.jsx` absent de prod et du 38 |
| D11 | Mineurs acceptés jamais montés : dispoteam m-k (la marque « réaction vue » garde l'e-mail du collègue sur l'appareil) et m-l ; ANC1 m-4 + delta 3 ; K2 témoin ⑥ ; css-mobile m2 (« Abmelden » par ancre) ; ZF-m1/m2/m3/m5 ; ln-ml1 option (i) ; faul-hors-ligne n-2 | PREUVES ACCEPTÉ e4391dc8c, cdf4a9fcd/fa5fcd75b, 4137a62ef, 06863467e, ed58004a4, ae0b02b8f, e986559c8 (06–07.11) | patch absent de prod et du 38 (`kennungsId`, `schale-abmelden` : 0 occurrence) |
| D12 | Mesures « rouges-charge » 3/4 (g6 sous charge, josan-v2-001 sans timeout monté) | ORDRE DE WILFRID 06.11 18:55 (lots/rouges-toleres.md) | branche `coord/rouges-charge` = 1 ligne d'état ; repris au train 35 par `m2/charge-rouges-1112` → probablement fait : À VÉRIFIER sur la suite entière |

### D-II. Trains 29–37 (liste M4 du 13.11, re-vérifiée ce soir contre la prod ET la tête actuelle du 38)
| # | Item (tête) | Ordre / état | Absent de |
|---|---|---|---|
| D13 | **Décisions Lohn A–G** (7 clés `lohn:entscheide_1111_*`) @f430fb0cae | décisions propriétaire 11.11 | prod + 38 |
| D14 | **l-audit-lohn** lots 1/2/3 @bdba06a317 / 22c04da55e / 1128782475 | audit paie 11–12.11 | prod + 38 |
| D15 | **Paquet s-lohn04 / ba-03** : lot 1 (420700 Q6 FK, 431250/431260 fzteam) @73b8e70f30, paie @60fd119355, paie-rouges @9a72ad28b3, C6 @a5c64b3738, É1 @f64f2b9738, fzteam2 @e88cab1776, lohn-04 @b314309fc3, Q6 @b75dc72b6c, ba-03/03b @b1283eea7a/c754e9fe9b | RENDUS 12–13.11 | prod + 38 |
| D16 | **Verwaltung AV-02 / AD-2 / AD-3** @85772f5042 | décision propriétaire 11.11 21:47 | prod + 38 |
| D17 | **T18 sauvegardes, wagon SQL** (401800, 401810, 401820) | M4 13.11 : « le WAGON va au 38 » | migrations absentes de l'arbre du 38 (seul le worker y est) |
| D18 | **T48 Bautagebuch v2** (432260) @5eb5aae7b2 | OUI propriétaire 12.11 07:38 ; sorti au GEL 37 | prod + 38 |
| D19 | **T03 v2 Unterkunft Probleme-Fall** (ex-432200) | revert du 37 « part au 38 avec 432200 » | aucune migration unterkunft_probleme_fall dans le 38 |
| D20 | R2 purge `s2_aufbewahrung_purgen` 432380 @b909d071fb ; masque Verlauf des sortis 432360 @7c8cb15515 (= rendu-38-austritt @b076ce644b) ; Fahrzeug-Notiz 432410 @c4b786cbf8 ; maregel @3a1ef46fd1 | OUI A.mig / « rendus d'allumage du 38 » | prod + 38 |
| D21 | A2-sql mineures 432460–432520 @1ca9669763, a2-partiels 06 (432300) @12a982274a, a2-ma fix A2-ma-19 @c246ac39fc | RENDUS 13.11 (OUI M4 sous condition pour A2-ma-19) | prod + 38 |
| D22 | **T10 Kaution** @15b3c7ea53 ; T28 @c8d52e866e ; T05 @2fc7d0d5d7 ; T45 @e7ad8b75dc (« NE PAS LIVRER » ? à trancher) ; a2-plan-14 @117606bb42 | RENDUS 13.11 | prod + 38 |
| D23 | ba-05 wagon 2 (K-01, R-02 MAJEURES) @c33b1dec9b + ba-05-material @371e5ebe (418400 RF2 archive, 418410 fuelreq double Freigabe, 418420 material nicht erhalten) | RENDUS 11–12.11 | prod + 38 |
| D24 | lot j nurLesen TeamChat @a00889dcc4 ; T01 hors ligne warteschlange @db2c8225ea ; L07 Josan G3 @d631e38201 | RENDUS 12–13.11 | prod + 38 |
| D25 | ba-06 aup-uk-01/02, dt-01 @5ca5f3908c + B3 @30acf0350d (« routés au 34, jamais montés ») | M4 13.11 | prod + 38 |
| D26 | Anciens sans successeur, à trancher : s-flotte (422000/422200 : montants Miete/Kaution aux seuls profils argent ; client 4/5 en prod, SQL jamais posé), zero-g10 masque Lohn serveur du Verlauf (429910), zero-g42 alarme miroir KV (429920), zero-abschluss-journal nur anfügen (429943), zero-ein-fix-stunden / lot L « Stunden eigene Fiche » (428600), zero-g38 PDF (429880), l-f47-f94 permis GF (404700), koepfe-direkt (431370), perf-w1-verlauf (431200), s-chantier datei-vorkommen (421910–421960), mod-tutorial, l-audit-mix, l-revue-b, fix-verw-2, ba-01-ma, rechte_setzen_rollenname (303000), s-realtime read_from clé par clé (426100) | M4 13.11 « ANCIENS SANS SUCCESSEUR, à TRANCHER » | prod + 38 |

## E. PAS COMMENCÉ / JAMAIS TRANCHÉ
| # | Item | Source |
|---|---|---|
| E1 | `idle_in_transaction_session_timeout` 60 s (20261103180395, VORSCHLAG S2) : « pas sans observation staging », jamais repris | DECISIONS 04.11 n°5 |
| E2 | admin-accounts redéployée AVEC vérification du jeton (staging puis prod) | QCM 05.11 ~03:40 — non vérifiable par SELECT ; aucun commit ni trace de pose trouvés |
| E3 | Staging : août 2026 « geschlossen » hors KV aligné, miroir Stammdaten staging allumé + réaligné | QCM 05.11 (staging seulement) — aucune trace |
| E4 | Paie : tableau prod vs documents (Lohnnachweise) par personne, puis réalignement des PARAMÈTRES par l'app | Inhaber 05.11 ~04:00 « tout doit être réaligné à la vérité » — aucune trace d'exécution |
| E5 | Patchs E3 (a)…(e) `ag-E3/`, 98 ancres `anc64-train21.bundle`, `h2-ca85/` « à reprendre ou à classer » | UEBERGABE §13.8 point 10 |
| E6 | Wortlaut à acter : L-M5 (ÜZ 25 % > 8 h/jour contredit le n°154) | AUDIT-lohn.md « à ACTER AU WORTLAUT par A » |
| E7 | Pré-train 1 (27.10–01.11) : 31 migrations jamais posées sous aucun numéro, dont 6 issues de QCM du propriétaire : `qcm_k26_7d_notation_dispo_zusammenfassung`, `qcm_k27_15b_barem_am_server`, `qcm_k27_6b_note_korrigieren_am_server`, `qcm_d12_backfill_nur_leere`, `qcm_a5_nachtraege_wache`, `qcm_w1d1_buero_ueberlappung`, plus `c2_ln_postfach_recht`, `k3_sakra_ln_aendern`, `k3_waechter_glocken_recht`, `k3_meine_dokumente`, `k4_k05_plan_schreiben`, `zeile_c/d_blob_aus` | à trancher (couverture partielle possible par des migrations ultérieures ; voir a28_npdetail.txt) |
| E8 | En vol le 13.11 (ni prod, ni 38) : 432620 écran Arbeitszeitregelung, 432670 hotfix Tank Anfrage, 439999 torWache MA, 439901–439904 a2m, 432540, gf38 L5 (432570/432620, WIP « décision demandée ») | bus 13.11 |

## F. INTERRUPTEURS jamais allumés (prod, `read_from` / c15 lus en SELECT)
Comparé à `docs/schalter/ETAT-CIBLE.json` (146 gardes) et aux 170 clés citées par les fiches et les migrations : 114 sont allumées. Restent AUS :
| Clé | Livrée (migration) | Note |
|---|---|---|
| `eigen_zeile` | 20261110120000 (train 28) | fiche eigen-eintrag.md ; AUS depuis 3 jours |
| `eigen_eintrag` | 20261111102000 | AUS |
| `stunden_ohne_plan_write` | 20261111111950 (lot L sécurité) | AUS |
| `chantier:spiegel_lesen_wie_kv` | 20261111421500 | AUS |
| `funktion.code_normalisieren`, `plan.sperre_serveur`, `plansperre.je_funktion` | 20261111429860 / 429900 | AUS (Plansperre embarquée au 37 « 3 gardes AUS ») |
| `verlauf:archiv_tabelle`, `chat:nach_abschluss_tage`, `verlauf:antraege_wie_bildschirm` | 20261112402120 / 418440 / 418650 | AUS |
| `smart.auftragsbuch_server`, `josan.gedaechtnis`, `db:pflichten`, `kraftstoff:wochen_archiv` | 20261112420100 / 431320 / 431100 / 431150 | AUS |
| **`lohn:abrechnung_nur_lohn`** | 20261112431400 | AUS — paie/droits |
| **`buero:alter_monat_sperre`** | 20261113432280 | AUS — paie |
| `ma:arbeitsunfall`, `arbeitsunfall:foto_nur_verbandbuch`, `nk:zweite_meldung`, `dokumente:ma_beteiligt_schluessel`, `kraftstoff:ma_nachtraeglich` | 13.11 (train 37) | AUS (récents) |
| c15 `e21_02`, `e23`, `e42_40` | 20261112418650 / 418520 / 20261111424000 | `scharf = false` |
| `planung:arbzg_streng`, `josan.arbzg_tor`, `josan.vorwarnen` | 402110 / fiches | `aus` posé exprès (hotfix ArbZG 13.11) |
| `kvs:dokumente` | 20261031021000 (pré-train) | question D2 du propriétaire (GESAMT-K4 §253) jamais tranchée |
| 26 clés de fiches sans migration en prod (`lohn:bestaetigt_ein_richter`, `lohn:feiertag_stundengenau`, `lohn:minijob_baustelle_mindest`, `lohn:urlaub_ohne_vertrag_unbezahlt`, `notation:*` ×3, `smart:*` ×3, `todo:*` ×2, `anschlaege:nur_besetzte_rollen`, `material:stueck_familien`, `verwaltung:kosten_archiviert`…) | — | le code n'est pas en prod (lots D13–D26) : allumer ne servirait à rien |
Contrôles : `app_state_ma_schalter` et `app_state_matrix_schalter` tout `true` ; `kv_spiegel` tout `an` ; les gardes à défaut « an » (E3/E6 `*:fristen_server`, `ln:unterschrift_server`, `push:abo_erinnerung`, `bestaetigung:erinnerung_ep_server`) sont actives (clé absente = an) ; `notifications:kv = aus` et `verlauf:kv = aus` = valeurs cibles (allumées) ; `ETAT-CIBLE.json` a toujours `confirme_par_A: false`.

## G. ABANDONNÉ / REMPLACÉ (décision connue)
| Item | Motif |
|---|---|
| `audit/vorschlag-g4a-leerstand` (Q1) et `vorschlag-d16-zuschlag-basis` (Q4) | Q1 « état gardé » ; Q4 révisée le 04.11 18:15 (Zuschläge sur Grundlohn seul, train 9) |
| R1 (avis unterkunft réinjectés) | lots/okt.md : « la décision tient, ne pas jouer » |
| `20261103120000 dispoteam_praesenz` | renuméroté 140000/140100 |
| `20261107170000 glocke_droits_ma_an_kollegen_liste` | remplacée par `…_sachverhalt` (même numéro, posé) |
| 44 migrations renumérotées (même nom posé sous un autre numéro) + les 13 connues (418450, 418480, 418800, 429970, 431160, 431380, 432210, 420800, 431500, 432200, 432640, 030100 voulu « jamais », 439990 brouillon) | — |
| smart-ki-36 (420600, 420800) | REVERT DÉCLARÉ au 36 |
| ketten-einmal / chef-uniques-t38-klassen (431340/431360), coord/b-rouges-sondes (270900, `20261108990000` provisoire), s-lib37-waise-brouillon (439990), design-stamm5-refus | M4 13.11 « À NE PAS REPRENDRE » |
| k3/deploy-t27 (série I) | seulement des données de banc |
| `kvs:lohnsaetze` | retiré exprès par 20261103120200 |
| Branches `coord/h3*`, `coord/train-A`, `refonte-fix-*3`, `coord/hotfix-kaskade-*` | dépassées par des têtes posées (t6 bis, refonte, cascade) |

---

## Comptes
| Classe | Nombre |
|---|---|
| A — trains en prod | 37 numéros de série II + 26 de série I (63 trains ; t27 de la série I jamais posé, sans perte) |
| B — fait sans train / autrement | 14 |
| C — à intégrer au 38 (déjà dans sa tête) | 9 lignes (≈ 20 lots) |
| D — oublié | 26 lignes : 12 de la série I (dont 6 paie/droits/données majeurs), 14 des trains 29–37 (≈ 60 têtes) |
| E — pas commencé / jamais tranché | 8 (dont 31 migrations pré-train 1) |
| F — interrupteurs jamais allumés | 27 clés `read_from` + 3 portes c15 (+ 26 clés de fiches sans code en prod) |
| G — abandonné / remplacé | 10 lignes (+ 57 migrations renumérotées ou connues) |
Migrations : 111 fichiers jamais posés sous aucun numéro (31 pré-train, 14 série I, 66 des 11–13.11) ; 1 posée hors git (432650).

## TOP 15 des oubliés par impact (paie → droits → données)
1. **D1 lohn-mineurs** (ACCEPTÉ 07.11, 14af4c53c) : Wartezeit EFZG, ÜZ par jour, Fixgehalt Büro, Feiertag dans Unbezahlt, Urlaub au prorata, L-D7 — ordre « traite tt ce qui est ouvert ».
2. **D13 + D14 + D15 paie 11–13.11** : décisions Lohn A–G (OUI propriétaire), l-audit-lohn 1/2/3, paquet s-lohn04 / ba-03 (420700, 431250/431260).
3. **D2 restes audit paie** : solde AZK non versé à la sortie (L-M17), Statistik ≠ paie (L-M7/L-M12).
4. **D3 R3 koord / T1** (droit MAJEUR) : retiré du train 25 « pour le 26 », jamais revenu.
5. **D4 rueckzahlung-garde** (ACCEPTÉ) : on peut réclamer de l'argent sur une Anfrage non genehmigt.
6. **D16 Verwaltung AV-02 / AD-2 / AD-3** (décision propriétaire 11.11 21:47).
7. **D26 s-flotte 422000/422200** : montants Miete/Kaution lisibles hors profils argent (le SQL n'a jamais été posé).
8. **D20 masque Verlauf des sortis (432360) + R2 purge (432380)**.
9. **D6 R7 ist-maid jamais joué** : 112 / 640 cases `state:ist` sans maId en prod.
10. **D5 ma-erreichbarkeit, partie client** (ACCEPTÉ T10) : le plan envoyé ne dit toujours pas qui ne l'a pas reçu ; un renommage perd la liste.
11. **D17 T18 sauvegardes** (401800–401820) : promis au 38, absent de sa tête.
12. **D23 ba-05** (K-01, R-02 MAJEURES ; double Freigabe Kraftstoff vue par le MA, Material nicht erhalten, archive RF2).
13. **D7 + D8 décisions du 05.11** : `aktueller_mitarbeiter_id` (3/48) ; bascule `zuweisungen` → `schicht_zeilen` restée « OFFEN ».
14. **D18 T48 Bautagebuch v2** (OUI propriétaire 12.11) et **D19 T03 v2 Unterkunft Probleme-Fall** (« part au 38 », absent).
15. **D22 T10 Kaution** (argent) + **D26 zero-abschluss-journal** (journal en ajout seul) et **zero-g10** (masque Lohn serveur du Verlauf).

Plus F : `lohn:abrechnung_nur_lohn` et `buero:alter_monat_sperre` livrés AUS (paie), `eigen_zeile` AUS depuis le train 28.
