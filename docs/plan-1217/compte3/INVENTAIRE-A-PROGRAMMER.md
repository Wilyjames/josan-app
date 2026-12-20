# INVENTAIRE — ce qui reste à PROGRAMMER du concept V2 (compte 3, 19.12.2026)

- **Date** : `date -u` = Sat Dec 19 11:52:08 UTC 2026 (début de l'étude 11:47:09 UTC).
- **Code comparé** : essai `origin/reprise/pose-1218-n-essai` @ `0cbad0393d` ; prod `96a863913d` ; 31 branches `origin/c3/*` et 17 `origin/reprise/c3-*` (après `git fetch -q origin`).
- **Méthode** : `git grep` sur l'essai et sur chaque branche c3 (toujours avec les exclusions de paie ; aucun fichier de paie ouvert, aucun `.env*`), lecture des fiches `docs/schalter/concept-v2-*.md` / `fix-v2-*.md` de l'essai (141 clés `concept:v2_*` lues dans `src`), têtes des fichiers neufs des branches c3. Les bancs n'ont **pas** été relancés ici : un « vert » est celui écrit dans RECETTE-60 / AUDIT / MESSAGES-C3.

## Sources lues

| Source | Lignes | Lu |
|---|---:|---|
| `coord-compte1/controle/concept-v2.md` | 1800 | l.1-1528 en entier ; l.1528-1800 (§20, références S/T/N) parcourues (titres et tableaux, ~150 l. affichées) |
| `coord-compte1/controle/LISTE-RESTE-V2-1218.md` | 96 | en entier |
| `etude-v2/PROD-STAND-1218.md` | 1891 | l.1-60 + titres (le reste = liste de clés et de 1594 migrations, pas de « reste à faire ») |
| `coord-compte1/controle/etude-1.md` | 645 | l.6-38, §16 lots 0-H et §17 (l.573-645), toutes les lignes PAS FAIT / CONTREDIT (37) |
| `coord-compte1/controle/etude-2.md` | 908 | §23-24 (l.803-908), toutes les lignes PAS FAIT / CONTREDIT (45 + 4) |
| `coord-compte1/controle/etude-3.md` | 1060 | titres seulement (lots E0-E10 repris de LISTE-RESTE) |
| `AUDIT-R01-R60.md` | 149 | en entier |
| `git show 62ba2998123:docs/c3/RECETTE-60.md` | 118 | en entier (44 vert · 3 rouge · 13 NON PROUVÉ · 0 absent) |
| `compte3/PROMPT-COMPTE-3.md` | 101 | en entier (§6-§7 lots K-*) |
| `compte3/MESSAGES-C3.md` (bus distant) | 185 | en entier |

## Compteurs (89 exigences classées)

| Classe | Nombre |
|---|---:|
| FAIT-ESSAI | 52 |
| FAIT-C3 (pas encore dans l'essai) | 11 |
| PARTIEL | 14 (K-BESTAND-NULL, K-OHNE-ID-NULL, K-TEAM-ECRAN, K-SZENARIEN-ECHT, K-KRISE-ECHT, K-STEUERUNG-ECHT, K-LERNEN-ECRAN, K-R4-MIGRATION, K-MESSEN-ECHT, K-R3-RESTE, K-RECETTE-ROUGES, K-WELT-OHNE-PAIE, K-TERRAIN-BANCS, brouillon de K-VEROEFF-ENTWURF) |
| À PROGRAMMER | 6 (écart entre relevés, publication différée, valeur d'une information, délai de retour LN, banc RLS R30, banc domaines R33) |
| HORS PÉRIMÈTRE | 4 lignes (paie · Projekte · écrans R3 · langues) |
| NON VÉRIFIÉ | 2 |

→ **17 lots** prêts à donner (dont **10 P1**). Hors code : la mise en prod (staging, migrations, allumage) et les décisions humaines (prix, maxAlter, 10 arbitrages §19.1), listées à la fin.

**Constat général** : presque tout le concept a un **moteur** dans l'essai (sous clé AUS, bancs sur données fictives). Ce qui manque surtout : (1) les **écrans sur données réelles** des chapitres 07-09 et 10.3/10.6 (aujourd'hui sur le monde d'exercice `kriseWelt.js`, que le Chef garde éteint) ; (2) des **défauts visibles** (« 0 » inventé, codes techniques en texte) ; (3) les **écrans** des moteurs livrés par le compte 3 (R40, R9) ; (4) quelques **bancs** de recette encore rouges ou non prouvés.

---

## 1. LOTS À DONNER (PARTIEL + À PROGRAMMER)

Règles communes (PROMPT §5) : base = essai courant ; clé neuve **AUS** + fiche `docs/schalter/<clé>.md` ; AUS = app identique à l'octet (banc) ; aucune paie ; bancs seuls, `--maxWorkers=1`, UTC + Berlin, sous `paie-garde.wache.mjs` ; écran = Chromium 390/1280 clair/sombre ; « nicht gelesen » jamais 0 ; aucun id technique en texte ; fichiers épinglés 0 ligne ajoutée.

### P1 — visible par les utilisateurs ou branché sur les données réelles

| Lot | Exigence (§, ligne du concept) | Ce qui existe (fichier:ligne) | Ce qui manque | Clé AUS proposée | Banc attendu | Prio | Dépend de |
|---|---|---|---|---|---|---|---|
| **K-BESTAND-NULL** (60 min) | §6.2 l.394 « Inconnue : tiret, motif… » ; §7.3 l.498 « donnée obligatoire absente empêche prêt » ; R48 | `v2/ressourcen/lesen/materialLesen.js:19` `zahl(a.bestand) \|\| 0` ; `v2/ressourcen/material.js:98` `Number(art.imLager) \|\| 0` ; c3 `bestand1219/bestandGemeinsam.js:151` (même défaut) | Quantité non lue → `null` + « nicht gelesen » (jamais « Bestand 0 ») ; « bereit » refusé | `concept:v2_bestand_ungelesen_1219` | `bestand-ungelesen-1219.test.js` : article sans quantité → « nicht gelesen », AUS = octet ; R48 inchangé | P1 | c3/r48 (même ligne) |
| **K-OHNE-ID-NULL** (90 min) | §10.2 l.775 « aucun libellé privé » ; §6.4 l.428 « inconnu ≠ 0 » ; PROMPT §5 « aucun id technique » | `v2/anschluss/echt.js:22` `kurzId` → « v2·512c » ; `szenario/krise.js:21` ; `tranche172.js:55` ; « 0 % », « Posten offen: 0 », MZ « Geprüft: 0 Einsätze » (constat r2-kreuz-chromium, MESSAGES-C3 11:45Z) ; c3/lage-1219 @81e4dfe8cd retire les codes seulement dans la Lage complète | Aucun code `v2·…` en texte dans Lage, Dossier, MZ, Terrain-Leitung, Warum, Krise ; « nicht gelesen » au lieu des 0 quand la source manque | `concept:v2_ohne_id_null_1219` | r2-kreuz-chromium vert (chefin/master 390/1280) + banc AUS | P1 | fusion prod→essai (R-8 `320835c3a2`, `3c9d06dd8d`) pour ne pas doubler la correction de l'Experte |
| **K-TEAM-ECRAN** (90-120 min) | §7.7 l.542-545 (date imposée / négociable, jours dispersés) ; §7.8 l.553 ; R40-R43 | moteur c3 `c3/r40-team-unterkunft-1219` @0d9e287f66 : `teamUnterkunft1219/teamZeitraum.js`, `naechteJePerson.js` ; **aucun écran** | Carte « Neue Baustelle » sur le plan réel : une colonne par date possible, équipes complètes, premier manque, nuitées-personnes par nuit, 0 Std. prêtes sur 16 dit en clair | `concept:v2_team_ecran_1219` | `team-ecran-1219.test.jsx` + Chromium 390/1280 ; R40/R41/R42/R43 par l'écran | P1 | c3/r40 dans l'essai ; `concept:v2_echte_daten_1217` |
| **K-SZENARIEN-ECHT** (120 min) | §10.3 l.783 « une seule entrée… le premier choix est la question métier » ; §8.1 l.570-587 (mandat) | `ansicht/choix/choixWelt.js:2-11` = « sur COPIE FICTIVE » (`kriseWelt.js`) ; fiche `concept-v2-ecran-szenarien-1218.md` = « monde d'exercice » ; moteur réel `szenario/anfrageTor.js` (`concept:v2_faisable_1219`) | Entrée « Was willst du wissen? » sur la semaine réelle (copie du plan réel) : Neue Baustelle, Ausfall, Fahrzeug weg, Ziel suchen ; bandeau « Simulation · keine Änderungen am Einsatzplan » | `concept:v2_szenarien_echt_1219` | banc AUS + « aucune écriture » (mock rpc jamais appelé) + Chromium | P1 | K-TEAM-ECRAN ; `echte_daten` |
| **K-KRISE-ECHT** (120 min) | §9.4-9.6 l.677-713 (épreuve, chronologie, écran 16 h 40, coût initial/évitable) ; §14.4 l.1043 ; R12-R13, R15, R17, R19, R60 | moteurs `ziel/`, `resilienz/`, `ausfuehrung/wiederaufnahme.js:26` ; écran `ansicht/krise/Krise1640.jsx:27` sur `kriseWelt` (fiche ecran-krise-1217 « FICTIF ») ; dossier stocké `dossier/speicher.js` (`concept:v2_dossier_1218`) | Même écran sur UN dossier réel stocké : déjà obtenu / à traiter / repli maintenant ; montants « nicht gemessen » tant que D3 (prix) n'est pas décidé | `concept:v2_krise_echt_1219` | banc « 0 € inventé » ; repli sur dossier réel PGlite ; Chromium | P1 | décision prix (DECISIONS-A-PRENDRE D3) ; K-R6 (c3/r6) |
| **K-STEUERUNG-ECHT** (120 min) | §10.6 l.812-814 (4 choix ; niveau visé / meilleure semaine / capacité future / incident) | `ansicht/zwilling/zielEcht.jsx` (`concept:v2_ziel_echt_1218`) : « Beste vergleichbare Woche » = **nicht gelesen** (fiche : `modellVoll.js` non importable car `stundenKette.js` tire la paie) ; écran Steuerung sur `kriseWelt` (fiche ecran-steuerung-1218) | Lecteur sans paie de la meilleure semaine comparable (historique `zwilling_kette_woche`, par hôte) ; accueil 4 choix sur le réel | `concept:v2_steuerung_echt_1219` | banc « jamais stundenKette importé » (garde paie) + valeur sur semaine PGlite | P1 | — |
| **K-LERNEN-ECRAN** (90 min) | §15.2 l.1151-1157 (fiche d'une leçon, adoption selon les niveaux) | moteur c3 `c3/r9-lernen-1219` @cf92b3c0eb `gedaechtnis/lernen1219.js` ; table `v2_lektion` (migration 20261219680000 écrite, non appliquée) ; **aucun écran** | Carte « Beim letzten Mal … » dans le Dossier / Ergebniskontrolle réelle ; Annehmen / Ablehnen pour chefin/master seulement ; rien exécuté | `concept:v2_lernen_ecran_1219` | PGlite (leçon notée seulement si vérifiée) + Chromium | P1 | c3/r9 + migration par COORD2 |
| **K-R4-MIGRATION** (60-90 min) | §12.3 l.916 (lu / pris en charge / exécuté / vérifié, qui et quand) | c3 `c3/r4-signale-1219` @56b20ac296 = **REFUS K-REVUE** : `20261219681900_v2_signal_kreislauf_1219.sql` écrase le correctif F39 B2 (`20261218595400`, date par la BASE) | Réécrire la migration (et son inverse) sans toucher F39 ; garder « wer/wann » | `concept:v2_signal_kreislauf_1219` (existante) | `f39-b2-marken-pglite` 3/3 + kreislauf 13/13 + pglite 4/4 | P1 | — |
| **K-MESSEN-ECHT** (120 min) | §18.6 l.1455-1468 (10 indicateurs) | moteurs `v2/messen/indikatoren.js:42` (`concept:v2_messen_1219`) : « aucun fichier hors messen/ ne les importe », pas d'écran dans le lot ; `gedaechtnis/nutzen.js:59` | Lecteurs réels : heure de publication du plan (stabilité), marques des signaux (délai de réaction), pertes établies ; carte dans `ecran_nutzen` | `concept:v2_messen_echt_1219` | banc « nicht gemessen » sans donnée, valeurs sur PGlite | P1 | K-R4-MIGRATION (horodatages) |
| **K-R3-RESTE** (60-90 min) | §13.3 l.949-958 (contradictoire, relecture, échec de lecture) ; §13.6 l.984-986 | `c3/r3-reste-wip-1219` @12d3ea94de (`anschluss/lesung.js` : relecture horodatée, « widerspruch », échec) **gelé, non soumis** (MESSAGES-C3 11:36Z) ; c3/r3-quellen-zeit @5dfb6135d4 OK | Reprendre le WIP sur la tête OK, bancs, PRÊT | `concept:v2_quellen_lesung_1219` | quellen-zeit-voll + lesung UTC/Berlin | P1 | c3/r3 dans l'essai |

### P2 — moteur, recette, données réelles sans écran nouveau

| Lot | Exigence | Ce qui existe | Ce qui manque | Clé AUS proposée | Banc attendu | Prio | Dépend de |
|---|---|---|---|---|---|---|---|
| **K-LN-RUECKLAUF** (90 min) | §13.4 l.964 (délai habituel de retour des pièces) ; §15.1 l.1148 (semaine de prestation + date de réception) ; E2-090, E2-207, E2-245 | `zeit/zeitachse.js:53` (Wirkungs- und Eingangsdatum) ; `gedaechtnis/wochenLauf.js:8` (hypothèse +1 semaine) ; aucun lecteur LN dans `src/modules/v2` | Lecteur LN (semaine de prestation, date de réception, version, état) + médiane du délai de retour par horizon | `concept:v2_ln_ruecklauf_1219` | unitaire + PGlite ; « nicht gelesen » sans LN | P2 | — |
| **K-RECETTE-ROUGES** (60 min) | §18 R33, R44, R55 | RECETTE-60 « Rouges » : `autonomie/__tests__/zulaessigkeit.test.js:179-184` (compte un banc comme importeur), `c2-r25-r44-echt-1219/echt-r44-exposition-1219.test.js:56-57` (chaîne `LAUF_LESER` prise pour un import), `auditreste/__tests__/preuves-lignes-1219.test.js:75` (6 ancres décalées) | Gardes : exclure `__tests__`, chercher les vrais `import` ; recaler les ancres des audits | aucune (bancs/docs) | R33, R44, R55 verts UTC+Berlin | P2 | — |
| **K-WELT-OHNE-PAIE** (120 min) | §18 R01 R06 R26 R37 R39 R42 R43 R48 R51-R54 R56 (NON PROUVÉ) | 6 mondes factices (`l0/__tests__/sechs-versuche.test.js`, `k713.welt.js`, `zahlen-1215`, `verifier-1215`, `rest-1215`) fabriquent leurs Kästen avec une fonction d'un module de paie → refusés par la wache | Mondes construits sans module de paie (Kästen écrits à la main) ou attrape par nom ; sinon rester NON PROUVÉ | aucune | les 13 cas verts sous wache | P2 | `reprise/paie-attrappe-1219` |
| **K-R30-R33-PGLITE** (120 min) | R30 (Vertretung expirée, droits serveur) ; R33 (clés de domaine coupées) ; AUDIT M11, M12 | `recette/__tests__/r33-recette-pglite.test.js` (verw, komm seulement) ; R30 en mémoire (`r30-relais-1218.test.js`) | Banc PGlite RLS d'une Vertretung expirée ; rejouer plan, terrain, ln, geld, res avec clé coupée | aucune | 2 bancs PGlite UTC+Berlin | P2 | — |

### P3 — compléments du modèle

| Lot | Exigence | Ce qui existe | Ce qui manque | Clé AUS proposée | Banc attendu | Prio | Dépend de |
|---|---|---|---|---|---|---|---|
| **K-RELEVES** (60 min) | §2.2 l.145 « 6,5 h entre les relevés… par vacation et par version du plan » ; E1-073 | rien (grep `relevé`/`Version des Plans` vide dans `v2/zeit`) | Écart entre deux relevés datés de la Lage, par Schicht et par version | `concept:v2_ablesung_diff_1219` | unitaire (205 → 211,5 = 6,5 Std., ventilé) | P3 | — |
| **K-VEROEFF-ENTWURF** (90 min) | §5.5 l.364 « brouillon enregistré conserve ses hypothèses ; publication différée = libellé spécifique » ; E1-196, E1-197 | dossier stocké avec options (`dossier/speicher.js`, migration 20261218490000) ; copies d'exercice en état React | Libellé « Veröffentlichung geplant » ; brouillon d'exercice gardé (stockage à trancher, LISTE-RESTE §H) | `concept:v2_entwurf_1219` | unitaire + AUS | P3 | décision stockage |
| **K-INFO-WERT** (60-90 min) | §8.1 l.587 « la proposition la plus utile peut être la demande d'information qui départagera » ; E1-303 | `ziel/varianten.js`, `ziel/abwaegung.js` ; rien sur la valeur d'une information | Pour chaque donnée manquante : « si oui / si non » change-t-il la variante gagnante ? → « diese Auskunft entscheidet » | `concept:v2_info_wert_1219` | unitaire sur le cas du ch. 09 | P3 | — |
| **K-TERRAIN-BANCS** (60 min) | §10.5 l.806-808 (hors ligne, une main, connexion lente) ; §4.4 l.280 (tuile → dossier + période + retour) ; étude-1 Lot G | écran terrain (`concept:v2_ecran_terrain_1217`, « wartet auf Senden ») ; aucun banc une main / réseau lent / tuile cockpit | Bancs Chromium : réseau ralenti, cibles 1 main, réponse hors ligne puis version changée ; tuile cockpit → dossier + période + retour | aucune | Chromium 390 | P3 | c3/dossier-warum |

**Lots P1 (10)** : K-BESTAND-NULL, K-OHNE-ID-NULL, K-TEAM-ECRAN, K-SZENARIEN-ECHT, K-KRISE-ECHT, K-STEUERUNG-ECHT, K-LERNEN-ECRAN, K-R4-MIGRATION, K-MESSEN-ECHT, K-R3-RESTE.


### NON VÉRIFIÉ (à regarder avant d'ouvrir un lot)
1. §14.2/14.7, Lot E : l'écran d'exécution `ansicht/ausfuehrung` (`concept:v2_ausfuehrung_1218`) montre-t-il les états Ja / Nein / Rückgängig de la Vernetzung pour un dossier **réel** stocké ? Fiche lue, bancs non lus.
2. §10.4/10.6 : les « verbes métier » (*Bett prüfen*, *Material bereitstellen*) ouvrent-ils le module en gardant le cas d'origine ailleurs que dans le Dossier c3 ? Non vérifié.

### HORS PÉRIMÈTRE (une ligne chacun)
- **Paie** : maillon 6 *Freigegeben* (§6.1 l.381), profil Lohnbuchhaltung (§11 l.843), R32 montants, R59 geste de paie — rien à programmer, gardes déjà présentes.
- **Projekte** : maillon 1 *Beauftragt* sur source de commande indépendante (§6.1 l.376 ; K-LAGE le laisse « nicht gelesen »), émetteur « Auftrag geändert » côté Projekte, avenants / appels LV (§12.1 l.887, l.898), niveau Projekte (§14.5 l.1066).
- **Écrans d'exercice R3** (données inventées, éteints par le Chef) : `concept:v2_zwilling_suite_1218`, `concept:v2_ergebnis_1218`, `concept:v2_krise_voll_1218`, `concept:v2_vergleich_tranche_1218`, `concept:v2_ecran_stadt_1217` (et, même règle OFF : modi, szenarien, steuerung, krise, vergleich, choix sur `kriseWelt`). Leur version réelle est dans les lots ci-dessus.
- **Langues** (§10.7 l.823) : contredit par la règle de la maison (app en allemand seulement, E1-402).

---

## 2. PREUVE DE COUVERTURE — FAIT-ESSAI (52, une ligne chacun)

Clé = clé AUS dans l'essai `0cbad0393d` (fiche `docs/schalter/…`). « fictif » = moteur prouvé sur données fictives.

1. §1.1 l.96 nature de la demande (fest / Rahmen / angefragt / Hypothese) — `concept:v2_modell_1218` (`v2/modell/auftrag.js:22`).
2. §2.2 l.149-153 « 69 Std. noch zu klären », annulations — `concept:v2_ecran_lage_voll_1218`, `concept:v2_lage_gesten_1218` (R51).
3. §2.3 / §10.2 l.764-771 libellés allemands — `concept:v2_libellen_1218` (`ansicht/libellen/modell.js:15-61`).
4. §2.4 l.167 / §11.2 l.861-866 bureau : 4 listes — `concept:v2_buero_listen_1219` (R29).
5. §3.3 l.222-229 six essais — `concept:v2_l0_1216` (`l0/sechs-versuche.test.js` ; une partie NON PROUVÉ sous wache → K-WELT-OHNE-PAIE).
6. §4.3 l.274-276 trois états `hotfix:abdeckung_1214` sur le réel — V2-RACCORD 4d sous `concept:v2_echte_daten_1217` (R50).
7. §5.2 l.334 « Was hängt davon ab? », conditions vérifiées/ouvertes/inconnues — `concept:v2_warum_1218` (`dossier/graph.js wasHaengtAb`).
8. §5.3 relations datées — `concept:v2_dossier_1216` (dossier, selon étude-1 Lot C ; non relu ici).
9. §5.4 l.350-354 identités, homonymes, ambigu — `concept:v2_dossier_1216` (R11 vert).
10. §5.5 l.358-364 état de travail affiché en permanence — `concept:v2_audit_04_05_1219` (`ansicht/arbeitsstand.js`).
11. §6.1 l.372-384 sept maillons — `concept:v2_zeit_1216` (`zeit/zahlen.js` GLIEDER) + `concept:v2_wahrheit06_1219`.
12. §6.1 l.384 conversion d'unités datée — `concept:v2_modell_1218` (`modell/lv.js:88 umrechnen`).
13. §6.2 l.388-396 nature et qualité d'une valeur — `concept:v2_quellen_1218` (QuellStempel).
14. §6.3 / §6.7 exposition unique, gain combiné — `concept:v2_l0_1216` + `concept:v2_exposition_echt_1219` (R10, R44, R45).
15. §6.4 l.428 deux populations — `concept:v2_modell_1218` (fiche l.59).
16. §6.6 l.436-442 « Gleicher Umfang » en trois gestes — `zeit/zahlen.js:171`, `concept:v2_audit54_1219` (`tafel/tafelWelt.js:69`).
17. §7.2-7.6 affectation commune toutes fonctions — `concept:v2_personal_1216`, `concept:v2_equipe_1219` (R01-R03, R37-R39).
18. §7.3 préférences — classement (praeferenz-rang-1219 406/406 selon MESSAGES-C3 11:17Z) + `concept:v2_abwaegung_rang_1219`.
19. §7.3 contrainte projet / LV (moteur seul) — `concept:v2_modell_1218` (`modell/lv.js`).
20. §7.4 / §7.8 nuitées, conducteur ≠ véhicule, stock, série — `concept:v2_ressourcen_1216`, `concept:v2_ressourcen_1219` (R06, R08, R09, R42, R43, R48, R49).
21. §7.5 l.509-517 degré de certitude — `concept:v2_faisable_1219` (`szenario/anfrage.js`, moteur).
22. §7.8 l.558 éviter le double retrait — `concept:v2_ressourcen_1219` (`verbrauchAbgleichen`).
23. §7.9 l.562 Machbarkeitsnachweis — `concept:v2_ressourcen_1219` (`ressourcen/nachweisDokument.js`).
24. §8.1-8.2 jumeau inversé, ordre d'arbitrage — `concept:v2_ziel_1216`, `concept:v2_inverse_reel_1219`, `concept:v2_abwaegung_rang_1219`.
25. §8.3 fragilité, point unique — `concept:v2_resilienz_1216`, `concept:v2_inverse_reel_1219`.
26. §8.4 dernier instant utile — `concept:v2_resilienz_1216` (letzterMoment) + `concept:v2_fristen_echt_1219`.
27. §8.5 stratégie 30/90 j — `concept:v2_inverse_1219` (strategie-gf).
28. §9.2-9.5 calculs de la crise (320/465/545 €, 720/865 €, 480 €) — `concept:v2_ziel_1216`, `concept:v2_resilienz_1216` (R12, R13, R19, R60 ; fictif).
29. §10.2 l.734-756 Lage V2 (bascule Festgestellt/Prognose/Simulation, frise) — `concept:v2_ecran_lage_voll_1218`.
30. §10.3 l.779-781 modes Entreprise et Carte sur le plan réel — `concept:v2_zwilling_reel_1219`, `concept:v2_liste_karte_1219`, `concept:v2_zwilling_graphe_1219`.
31. §10.4 l.787-800 Mein digitaler Zwilling bureau — `concept:v2_ecran_mz_1217`, `concept:v2_audit_10_4_1219`.
32. §10.5 l.802-808 terrain (« wartet auf Senden ») — `concept:v2_ecran_terrain_1217`, `concept:v2_ma_optionen_1219`.
33. §11.3 l.870-872 passation et retour — `concept:v2_szenario_1216` (`passationAnlegen`, `rueckkehr`) via `concept:v2_ecran_mz_1217`.
34. §12.1 événements (panne, fin de vacation, nouvelle personne, fin de chantier…) — `concept:v2_propagation_1216` (`propagation/ereignisse.js:44-109`) + `concept:v2_ereignisse_r10_1218`, `concept:v2_auftrag_ein_fakt_1219` ; factures `concept:v2_events_factures_1219` (reste OFF par règle).
35. §12.2 un dossier par incident — `concept:v2_propagation_1216` (R22).
36. §12.3 règles de notification, rappels annulés — `concept:v2_signal_eintraege_1219` (`propagation/benachrichtigung.js:16`), `concept:v2_signal_zustaende_1218`, `concept:v2_signal_zyklus_1219`.
37. §13.1 horizons, plan publié / projet / hypothèse — `concept:v2_zeit_genau_1219`, `concept:v2_ecran_zeit_1219`.
38. §13.2 l.941 quatre dates d'un fait — `zeit/zeitachse.js:53` (`concept:v2_zeit_1216`).
39. §13.3 six états de source, maxAlter — `concept:v2_quellen_zeit_1218`, `concept:v2_maxalter_1219` (complété par FAIT-C3 n°5).
40. §13.4-13.5 prévisions vérifiables, trois cibles Ist — `concept:v2_prognose_echt_1219`, `concept:v2_zeit_audit13_1219`, `concept:v2_ecran_zeit_schnitt_1219` (R55).
41. §13.6 semaine suivante illisible — `fix:v2_vergleich_nicht_gelesen_1219`.
42. §14.1 dossier de décision stocké — `concept:v2_dossier_1218` (`dossier/speicher.js`, migration 20261218490000).
43. §14.3 validation juste avant application — `concept:v2_neuberechnen_1219`.
44. §14.4 reprise partielle, « annuler » dit ce qu'il restaure — `ausfuehrung/wiederaufnahme.js:26` + `concept:v2_teil_dossier_echt_1219`.
45. §14.5-14.6 niveaux, Selbstständigkeit, Lexoffice jamais auto — `concept:v2_autonomie_1216`, `concept:v2_niveau4_1219`, `concept:v2_ecran_selbst_1217`, `concept:v2_selbst_faelle_1217` (R56, R59).
46. §14.7 échange « accepté · à inscrire », covoiturage 4 états — `concept:v2_tausch_echt_1219`, `concept:v2_fg_echt_1219` (R57, R58).
47. §15.1 niveaux de preuve, hypothèse +1 semaine — `concept:v2_gedaechtnis_1216` (`gedaechtnis/wochenLauf.js:8`) (R21, R24, R46, R47).
48. §15.3 Assistent : 6 types de question + « Personal einstellen? » — `gedaechtnis/assistent.js:19-27`, `concept:v2_assistent_1218` (`gedaechtnis/einstellen.js`).
49. §3.1 l.190 / §5.3 cause, dépendance, coïncidence — `concept:v2_verstehen_1219` (`modell/entscheidung.js:111`).
50. §16.4 calcul par étapes, « Abbrechen », perf mesurée — `concept:v2_echte_daten_1217` (`anschluss/rechnen.js`), `concept:v2_perf_1219`, `docs/v2-1217/perf/MESSUNG-16-4.md`.
51. §16.5 droits, site masqué « Auf diesem Zeitfenster nicht verfügbar » — `anschluss/sicht.js` (4e), `propagation/sichtbarkeit.js:70`, `fix:v2_geld_sicht_1218`.
52. §16.6 / §17.3-17.4 V1↔V2 même population, registre des différences, pilote par profil, réponses factures réelles — `concept:v2_vergleich_1219` (`vergleich/vergleich.js`), `concept:v2_pilot_1219`, `concept:v2_pilot_profil_1219`, `concept:v2_population_1219`, `concept:v2_rechnungen_echt_1219` (R25) ; Planspiel en direct (étude-3 E1-E8) : `planspiel:jumeau_live_1218`, `planspiel:seit_blick_1218`, `planspiel:quartiere_echt_1218`, `planspiel:quartier_autopilot_1218`, `planspiel:ohne_maquette_1218`.

## 3. FAIT-C3 — sur une branche du compte 3, pas encore dans l'essai (11)

1. §10.2 Lage complète prêts / fragiles / bloqués, 7 maillons par engagement, volet décision — `c3/lage-1219` @81e4dfe8cd, `concept:v2_lage_komplett_1219`.
2. §10.1 l.732 lien planning → Dossier + « Warum? » + retour au même contexte — `c3/dossier-warum-1219` @b841ab01ee, `concept:v2_dossier_warum_1219`.
3. Lot A : 5 domaines (véhicules, lits, matériel, bureau) sur le réel, V1 à côté — `c3/r5-domaenen-1219` @b6709e20c4, `concept:v2_domaenen_alle_1219`.
4. §7.8 R48-R49 stock commun tous chantiers (carte sous EchtWochenplan) — `c3/r48-bestand-1219` @cb0bc87c6d, `concept:v2_bestand_gemeinsam_1219`.
5. §13.3 « veraltet » qui se déclenche, dates Berlin, n/15 sources — `c3/r3-quellen-zeit-1219` @5dfb6135d4, `concept:v2_quellen_zeit_voll_1219`.
6. §7.7 R40-R43 dates communes + nuitées par personne (moteur) — `c3/r40-team-unterkunft-1219` @0d9e287f66, `concept:v2_team_unterkunft_1219` (écran → K-TEAM-ECRAN).
7. §15.1 l.1140-1149 Q6 sur paires alignées (écran V1) — `c3/q6-1219` @f03b78a5da, `fix:v2_q6_korrelation_1219`.
8. §14.1 / §16.2 un seul exécuteur (Vernetzung) — `c3/r6-entscheidung-1219` @5f15a68cfd, `concept:v2_ein_ausfuehrer_1219` (migration 20261219683100 écrite).
9. §13.3 / §14.7 / R35 surveillance serveur sans navigateur — `c3/r8-ueberwachung-1219` @b7f00c3c0c, `concept:v2_ueberwachung_server_1219` + `_ansicht_1219` (migration 20261219691900 écrite).
10. §15.2 leçon notée puis proposée (moteur + table) — `c3/r9-lernen-1219` @cf92b3c0eb, `concept:v2_lernen_1219` (migration 20261219680000 écrite ; écran → K-LERNEN-ECRAN).
11. §18 registre des 60 cas — `c3/recette60-1219` @1fbb84469f (`docs/c3/RECETTE-60.md`).

(c3/r4-signale-1219 @56b20ac296 n'est PAS compté FAIT-C3 : REFUS K-REVUE sur sa migration → lot K-R4-MIGRATION.)

---

## 4. HORS CODE — pour la mise en production (rien à programmer)
- Poser dans l'essai les branches FAIT-C3 (train-essai 2), puis la pose n → staging → prod (COORD2 seul).
- Migrations écrites à appliquer par COORD2 : 20261219680000 (r9), 20261219683100 (r6), 20261219691900 (r8), 20261219681900 (r4, **après** K-R4-MIGRATION).
- Recette en staging (LISTE-RESTE R7, étude-3 E9) : concurrence sur une vraie réservation (§16.8 l.1287, R16), navigateurs fermés (R35), clé geld rallumée sans envoi (R59), R34 sur écrans réels à 768/1920.
- Allumage dans l'ordre de LISTE-RESTE §3 Étape 0 ; aucun écran `concept:v2_*` AN sans `concept:v2_echte_daten_1217`.
- Pilote avec de vraies personnes (§17.4) et période de référence (§18.6 l.1453).
- Décisions humaines (DECISIONS-A-PRENDRE.md) : prix renfort / location / nuit (D3), `maxAlter` des 15 sources, 10 arbitrages §19.1 (dont « indivisible par type de prestation »), stockage des brouillons.

## 5. RESTES TECHNIQUES (bancs et gardes) — sans fenêtre pour l'instant, à programmer après le train 6 (C3 23:35Z)
- RT1 · warum-1218.test.jsx (src/modules/v2/ansicht/warum/__tests__/) garde 2 sha écrits en dur, BASIS d6d256a42d et 7c9d345f77 (App.jsx), antérieurs au lot bancs-prod-t5. La règle veut un avant calculé (liste fermée de blocs) ou une réf nommée. Lot à part, après la relecture de a5ce311629.
- RT2 · question ouverte, non mesurée : la prod 2fc9b21219 a Teile.jsx à 52 lignes (hotfix ohne-marke-prod b2fa9f7509) et une autre version de warum-1218. Le banc est-il rouge en prod ? Après la pose du train 5, sa version du banc (rouge 14/15) arrive en prod ; la correction a5ce311629 suit avec le train 6 (bancs-prod-t5). — RÉPONDU (C3 01:07Z, n°62) : la pose du train 5 met en prod la version du banc qui est ROUGE. Elle reste rouge jusqu'au train 6, où entre la correction (bancs-prod-t5 cb39f6c937, fusion par K-TRAIN-6 depuis 00:53Z).
- RT3 · (C3 01:07Z) la wache de la prod, scripts/paie-garde.wache.mjs, garde readFileSync, readFile, openSync, createReadStream et promises.readFile. Elle ne garde fs.open et fs.promises.open que pour PGlite : un fd ou un FileHandle ouvert sur un chemin de paie (fs.read, fh.readFile) passerait. Elle ne garde ni copyFile, ni cp, ni rename, ni link. bank-wache.mjs garde déjà open et copyFile, promises comprises, et wache-fils a fermé les récursions cp et readdir. Proposition : un lot « wache-ouvertures » qui aligne la wache de la prod (source de paie refusée pour open, promises.open, copyFile, cp, rename, link, symlink), avec contre-épreuves sur des noms SYNTHÉTIQUES. Plus strict = permis. Aucun vrai banc connu ne passe par ces voies ; un compte reste à faire. BESOIN COORD2 (propriétaire de la garde C).
- RT4 · (C3 01:07Z) besoins/I158/V2LageVoll-stand-datum.patch est encore en prod (437ee538df), alors que le banc c2-regles-ecran-1219 le dit SANS OBJET (l.154-155). À retirer au train 6 sur ordre de COORD2 (question posée à 00:52Z).
