# V2 · Registre de livraison (concept 4.4) — GÉNÉRÉ

> Généré par `node scripts/v2-registre/registre.mjs` — ne pas modifier à la main. `--check` vérifie qu'il est à jour.
> Production (code) : `origin/reprise/pose-1217-j` @ de7348af1b · Intégration : `origin/reprise/pose-1217-k` @ ff5f0ed15b.
> read_from : `docs/v2-1216/registre/read_from.json` (lu le 2026-12-18T15:40+01:00, prod et staging, lecture seule).
> Tests : Lauf nicht gelesen (seule la présence des bancs dans la production est démontrée) · C26 : nicht gelesen.

Échelle (4.4) : **dokumentiert → codiert → integriert → getestet → aktiviert → beobachtet**. On garde le dernier état démontré :
integriert = tout le code du lot est dans la branche de production ; getestet = au moins un banc du lot est dans la production et aucun résultat lu n'est rouge ;
aktiviert = la clé principale vaut « an » dans read_from de prod ; beobachtet = jamais déduit (« nicht gemessen »).

## 1. Une ligne par fonction

| Fonction | Stand | Revision | Module · Écran (hôte) | Clé principale | Clés dépendantes | Profil (Fiche) | Migration | Bancs (dans prod / total) | Staging | Prod (Aktivierung) | Intégration | Rückweg | Cas de recette (sha testé, UTC · Berlin) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| anschluss | **codiert** | 2860c0bd91 2026-12-18 | 29 Dateien · `src/lib/assistent/wissen/stellen.js`, `src/modules/signale1216/anbindung.js` | `concept:v2_echte_daten_1217` | `concept:v2_assistent_1218`, `concept:v2_ecran_selbst_1217`, `concept:v2_signal_zustaende_1218`, `concept:v2_signale_1218`, `hotfix:abdeckung_1214` | wie die V2-Bildschirme, die rechnen (Lage, Wochenplan, Dossier, Vergleich, Krise), nur lesend. | keine | 0/18 | AUS | AUS | nein | Schlüssel AUS (Fiche: Rückweg) | kein Fall im Katalog |
| ansicht · lage | **codiert** | 2b256e8168 2026-12-18 | 4 Dateien · `src/modules/zwillingRegler/leitstand/Leitstand.jsx` | `concept:v2_ecran_lage_1217` | — | Geschäftsführung und Administrator — der Leitstand, über dem die Zeile steht, erscheint nur für die Profile chefin und master (`src/modules/smart/components/Lage.jsx:432`). | keine | 0/6 | AUS | AUS | ja | Schlüssel AUS (Fiche: Rückweg) | vert @33499e503f : R34 20/20·20/20 |
| ansicht · wochenplan | **codiert** | e5db98a1ad 2026-12-18 | 4 Dateien · `src/modules/zwillingRegler/f5bAppHosts.js` | `concept:v2_ecran_wochenplan_1217` | — | Profile mit der Ansicht „plan“ (Wochenplan, `src/legacy/App.jsx:5724` über `PlanZwilling`) — die Profilliste des Menüs (NAVG) ist hier nicht ausgewertet. | keine | 0/3 | AUS | AUS | ja | Schlüssel AUS (Fiche: Rückweg) | vert @33499e503f : R34 20/20·20/20 |
| ansicht · dossier | **codiert** | 2b256e8168 2026-12-18 | 6 Dateien · `src/modules/zwillingRegler/leitstand/Leitstand.jsx` | `concept:v2_ecran_dossier_1217` | — | wie seine Hosts: Lage (Geschäftsführung, Administrator) und Wochenplan (Profile mit der Ansicht „plan“) — nur auf der Kopie, schreibt nichts. | keine | 0/7 | AUS | AUS | ja | Schlüssel AUS (Fiche: Rückweg) | vert @33499e503f : R34 20/20·20/20 |
| ansicht · vergleich | **codiert** | e5db98a1ad 2026-12-18 | 2 Dateien · `src/modules/zwillingRegler/etape7/ReglerSeite.jsx` | `concept:v2_ecran_vergleich_1217` | — | Zwilling-Steuerung (`zwilling_regler`) : Seite über `zwilling_regler_garde` ; Regeln nur die Leitung (Geschäftsführung, Administrator, `zwilling_regler_leitung`). | keine | 0/2 | AUS | AUS | ja | Schlüssel AUS (Fiche: Rückweg) | vert @33499e503f : R34 20/20·20/20 |
| ansicht · krise | **codiert** | e5db98a1ad 2026-12-18 | 3 Dateien · `src/modules/zwillingRegler/etape7/ReglerSeite.jsx` | `concept:v2_ecran_krise_1217` | — | Zwilling-Steuerung (`zwilling_regler`) : Seite über `zwilling_regler_garde` ; Regeln nur die Leitung (Geschäftsführung, Administrator, `zwilling_regler_leitung`). | keine | 0/3 | AUS | AUS | ja | Schlüssel AUS (Fiche: Rückweg) | vert @33499e503f : R34 20/20·20/20 |
| ansicht · selbst | **codiert** | 0678c5d78f 2026-12-18 | 3 Dateien · `src/modules/zwillingRegler/etape7/ReglerSeite.jsx` | `concept:v2_ecran_selbst_1217` | `concept:v2_selbst_faelle_1217` | Geschäftsführung — Stopp je Bereich nur durch die Geschäftsführung (Entscheidung der Koordination 17.12) ; Seite in der Zwilling-Steuerung. | keine | 0/4 | AUS | AUS | ja | Schlüssel AUS (Fiche: Rückweg) | vert @33499e503f : R34 20/20·20/20 |
| ansicht · stadt | **codiert** | 5c3a0e0b34 2026-12-18 | 3 Dateien · `src/modules/planspiel1215/host/PlanspielTor.jsx` | `concept:v2_ecran_stadt_1217` | — | wie sein Host: wer den Reiter „Planspiel“ von Mein Zwilling sieht (`src/modules/planspiel1215/host/PlanspielTor.jsx`) — nur auf der erfundenen Stadt, schreibt nichts. | keine | 0/2 | AUS | AUS | ja | Schlüssel AUS (Fiche: Rückweg) | vert @33499e503f : R34 20/20·20/20 |
| ansicht/lage | **codiert** | 2b256e8168 2026-12-18 | 5 Dateien · kein Bildschirm | `concept:v2_ecran_lage_voll_1218` | — | Geschäftsführung und Administrator — wie die Lage, über der die Zeile steht (Profile chefin und master, `src/modules/smart/components/Lage.jsx:432`), nur mit den Rechten des Profils gefiltert (`src/modules/v2/anschluss/lageTor.js`). | keine | 0/2 | AUS | AUS | ja | Schlüssel AUS (Fiche: Rückweg) | kein Fall im Katalog |
| ansicht/libellen | **codiert** | 4b10c52394 2026-12-18 | 3 Dateien · kein Bildschirm | `concept:v2_libellen_1218` | — | wie die Hosts, in denen die Zeile steht: Wochenplan (Profile mit der Ansicht „plan“, `src/modules/v2/ansicht/planHost.jsx`), Machbarkeit (`src/modules/einsatzsteuerung/components/WochePruefen.jsx`), Cockpit (`src/modules/tagesbericht/components/TeamCockpit.jsx`), Kraftstoff (`src/modules/zwillingRegler/verhalten/KraftstoffZwilling.jsx`) — nur lesend. | keine | 0/1 | AUS | AUS | ja | Schlüssel AUS (Fiche: Rückweg) | kein Fall im Katalog |
| ansicht/selbst | **codiert** | a343359bca 2026-12-18 | 5 Dateien · kein Bildschirm | `concept:v2_selbst_faelle_1217` | — | Geschäftsführung — `v2_selbst_faelle` liest nur für `tagesbericht_ablauf_konto() = 'leitung'`. | keine | 0/4 | AUS | AUS | ja | Schlüssel AUS (Fiche: Rückweg) | kein Fall im Katalog |
| ansicht/terrain | **codiert** | 04754feca4 2026-12-18 | 10 Dateien · `src/modules/ma-design/MaHeute.jsx` | `concept:v2_ecran_terrain_1217` | — | Mitarbeiter (Heute, `MaHeute.jsx`) für die eigenen Änderungen ; Leitung über die Hosts Lage (Geschäftsführung, Administrator) und Wochenplan (Ansicht „plan“). | keine | 0/2 | AUS | AUS | ja | Schlüssel AUS (Fiche: Rückweg) | kein Fall im Katalog |
| ausfuehrung | **aktiviert** | a343359bca 2026-12-18 | 6 Dateien · kein Bildschirm | `concept:v2_ausfuehrung_1216` | `concept:vernetzung_1217`, `vernetzung:ausfuehrer_1217`, `zwilling:autopilot_1214` | kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen). | keine | 4/5 | an | an | ja | Schlüssel AUS (Fiche: Rückweg) | vert @33499e503f : R15 7/7·7/7, R16 2/2·2/2, R20 1/1·1/1, R57 1/1·1/1, R58 1/1·1/1 |
| autonomie | **getestet** | f510f245e9 2026-12-18 | 3 Dateien · kein Bildschirm | kein Schlüssel | `concept:vernetzung_1217`, `vernetzung:ausfuehrer_1217`, `zwilling:autopilot_1214`, `zwilling:stufe5_1213` | keine Fiche (kein eigener Schlüssel) | keine | 1/2 | — | — | ja | kein Schlüssel | vert @33499e503f : R56 6/6·6/6, R58 1/1·1/1, R59 10/10·10/10 |
| dossier | **aktiviert** | 93f12f389a 2026-12-17 | 13 Dateien · kein Bildschirm | `concept:v2_dossier_1216` | — | kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen). | keine | 5/5 | an | an | ja | Schlüssel AUS (Fiche: Rückweg) | vert @33499e503f : R11 6/6·6/6, R15 7/7·7/7, R16 2/2·2/2, R17 3/3·3/3, R18 4/4·4/4, R57 1/1·1/1 |
| gedaechtnis | **codiert** | fdc5a4ec58 2026-12-18 | 12 Dateien · kein Bildschirm | `concept:v2_gedaechtnis_1216` | — | keine Fiche (kein eigener Schlüssel) | keine | 5/5 | an | an | ja | Schlüssel AUS (Fiche ohne Rückweg) | vert @33499e503f : R20 1/1·1/1, R21 4/4·4/4, R24 6/6·6/6, R25 1/1·1/1 |
| kern | **getestet** | 4d7d1bfab1 2026-12-16 | 4 Dateien · kein Bildschirm | kein Schlüssel | — | keine Fiche (kein eigener Schlüssel) | keine | 1/1 | — | — | ja | kein Schlüssel | vert @33499e503f : R05 9/9·9/9 |
| l0 | **aktiviert** | c1d199ed01 2026-12-16 | 4 Dateien · kein Bildschirm | `concept:v2_l0_1216` | — | keine Fiche (kein eigener Schlüssel) | keine | 2/2 | an | an | ja | Schlüssel AUS (Fiche ohne Rückweg) | vert @33499e503f : E1 24/24·24/24, E2 3/3·3/3, E4 4/4·4/4, E5 3/3·3/3, R01 12/12·12/12, R10 10/10·10/10, R23 1/1·1/1, R27 1/1·1/1, R37 12/12·12/12, R38 2/2·2/2, R39 12/12·12/12, R40 8/8·8/8, R41 8/8·8/8, R44 6/6·6/6, R45 5/5·5/5, R46 4/4·4/4, R47 10/10·10/10, R51 2/2·2/2, R52 1/1·1/1, R53 1/1·1/1, R54 1/1·1/1, R55 2/2·2/2 |
| personal | **aktiviert** | 2b256e8168 2026-12-18 | 8 Dateien · kein Bildschirm | `concept:v2_personal_1216` | `hotfix:abdeckung_1214` | kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen). | keine | 5/5 | an | an | ja | Schlüssel AUS (Fiche: Rückweg) | vert @33499e503f : H1 2/2·2/2, R01 12/12·12/12, R02 6/6·6/6, R03 6/6·6/6, R04 3/3·3/3, R14 4/4·4/4, R29 8/8·8/8, R37 12/12·12/12, R38 2/2·2/2, R39 12/12·12/12, R40 8/8·8/8, R41 8/8·8/8, R50 1/1·1/1 |
| propagation | **aktiviert** | fb183280b1 2026-12-16 | 5 Dateien · kein Bildschirm | `concept:v2_propagation_1216` | — | kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen). | keine | 1/1 | an | an | ja | Schlüssel AUS (Fiche: Rückweg) | vert @33499e503f : R22 5/5·5/5, R26 1/1·1/1, R30 6/6·6/6, R31 1/1·1/1, R32 1/1·1/1 |
| recette | **codiert** | a249918725 2026-12-18 | 4 Dateien · kein Bildschirm | kein Schlüssel | — | keine Fiche (kein eigener Schlüssel) | keine | 1/8 | — | — | ja | kein Schlüssel | vert @33499e503f : E3 5/5·5/5, E6 5/5·5/5, H1 2/2·2/2, H2 3/3·3/3, R02 6/6·6/6, R06 13/13·13/13, R07 1/1·1/1, R08 4/4·4/4, R09 5/5·5/5, R22 5/5·5/5, R23 1/1·1/1, R25 1/1·1/1, R26 1/1·1/1, R27 1/1·1/1, R28 3/3·3/3, R29 8/8·8/8, R30 6/6·6/6, R31 1/1·1/1, R32 1/1·1/1, R33 11/11·11/11, R34 20/20·20/20, R35 4/4·4/4, R36 1/1·1/1, R42 15/15·15/15, R43 14/14·14/14, R48 12/12·12/12, R49 8/8·8/8, R50 1/1·1/1, R53 1/1·1/1 |
| resilienz | **aktiviert** | 30f7f97e4e 2026-12-16 | 13 Dateien · kein Bildschirm | `concept:v2_resilienz_1216` | — | kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen). | keine | 8/8 | an | an | ja | Schlüssel AUS (Fiche: Rückweg) | kein Fall im Katalog |
| ressourcen | **aktiviert** | 706bc5338d 2026-12-16 | 13 Dateien · kein Bildschirm | `concept:v2_ressourcen_1216` | — | kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen). | keine | 3/3 | an | an | ja | Schlüssel AUS (Fiche: Rückweg) | vert @33499e503f : E3 5/5·5/5, E6 5/5·5/5, H2 3/3·3/3, R06 13/13·13/13, R07 1/1·1/1, R08 4/4·4/4, R09 5/5·5/5, R42 15/15·15/15, R43 14/14·14/14, R48 12/12·12/12, R49 8/8·8/8 |
| szenario | **aktiviert** | 307762086e 2026-12-16 | 7 Dateien · kein Bildschirm | `concept:v2_szenario_1216` | — | kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen). | keine | 5/5 | an | an | ja | Schlüssel AUS (Fiche: Rückweg) | kein Fall im Katalog |
| zeit | **aktiviert** | f510f245e9 2026-12-18 | 7 Dateien · kein Bildschirm | `concept:v2_zeit_1216` | — | keine Fiche (kein eigener Schlüssel) | keine | 1/1 | an | an | ja | Schlüssel AUS (Fiche ohne Rückweg) | vert @33499e503f : R28 3/3·3/3 |
| ziel | **aktiviert** | fdc5a4ec58 2026-12-18 | 15 Dateien · kein Bildschirm | `concept:v2_ziel_1216` | — | kein Bildschirm — reiner Motor, von keinem Profil direkt sichtbar (nur über die V2-Bildschirme, die ihn rufen). | keine | 3/3 | an | an | ja | Schlüssel AUS (Fiche: Rückweg) | vert @33499e503f : R12 15/15·15/15, R13 6/6·6/6, R14 4/4·4/4, R19 13/13·13/13, R36 1/1·1/1, R60 9/9·9/9 |
| registre (4.4) | **codiert** | a249918725 2026-12-18 | 1 Dateien · kein Bildschirm | kein Schlüssel | — | keine Fiche (kein eigener Schlüssel) | keine | 0/1 | — | — | ja | kein Schlüssel | kein Fall im Katalog |

## 2. Une ligne par section du concept

Fonctions = les lots dont le code ou les bancs renvoient à la section (« concept N.M ») ; sinon le propriétaire de COUVERTURE.md, marqué « (COUVERTURE) ».
Stand de la section = le plus bas de ses fonctions. « observé en usage » : nicht gemessen.

| § | Titre | Propriétaire | Fonctions | Stand | Bancs qui citent la section |
|---|---|---|---|---|---|
| 1.1 | Ce que Josan doit pouvoir décider | R-A (kern : Segment/Bedarf/Ressource/Zuteilung/Verdikt) | kern, l0, zeit (COUVERTURE) | getestet | kein Banc nennt die Section |
| 1.2 | Les quatre décisions qui structurent la V2 | R-A (kern : Segment/Bedarf/Ressource/Zuteilung/Verdikt) | kern, l0, zeit (COUVERTURE) | getestet | kein Banc nennt die Section |
| 1.3 | Ce qui change dans l’usage quotidien | R-A (kern : Segment/Bedarf/Ressource/Zuteilung/Verdikt) | ansicht · lage, ansicht · wochenplan, ansicht · dossier, ansicht/terrain | codiert | `ansicht/terrain/__tests__/terrain-1218.test.jsx` |
| 1.4 | Critère directeur | R-A (kern : Segment/Bedarf/Ressource/Zuteilung/Verdikt) | kern, l0, zeit (COUVERTURE) | getestet | kein Banc nennt die Section |
| 2.1 | Le même jour, plusieurs questions | R-A (identité de verdict partagée Lage/Wochenplan/Vergleich, logique) | kern, l0, zeit (COUVERTURE) | getestet | kein Banc nennt die Section |
| 2.2 | Les 69 h du lundi | R-A (identité de verdict partagée Lage/Wochenplan/Vergleich, logique) | ansicht · lage, ansicht · dossier, ansicht/lage, zeit | codiert | `ansicht/lage/__tests__/lage-voll-1218.test.jsx`, `zeit/__tests__/zeit.test.js` |
| 2.3 | Pourquoi « −53 » et « 6 offen · machbar » peuvent coexister | R-A (identité de verdict partagée Lage/Wochenplan/Vergleich, logique) | kern, l0, zeit (COUVERTURE) | getestet | kein Banc nennt die Section |
| 2.4 | Trois usages de la simulation à préserver | R-A (identité de verdict partagée Lage/Wochenplan/Vergleich, logique) | kern, l0, zeit (COUVERTURE) | getestet | kein Banc nennt die Section |
| 2.5 | Les limites de la photographie | R-A (identité de verdict partagée Lage/Wochenplan/Vergleich, logique) | kern, l0, zeit (COUVERTURE) | getestet | kein Banc nennt die Section |
| 3.1 | La continuité des douze capacités | R-A (ADAPTATION) | kern, l0, zeit (COUVERTURE) | getestet | kein Banc nennt die Section |
| 3.2 | Cinq raisons de revoir le passage du diagnostic à la décision | R-A (ADAPTATION) | gedaechtnis | codiert | `gedaechtnis/__tests__/beweis.test.js` |
| 3.3 | Les six essais à conserver dans la recette | R-C (banc de recette) | dossier, gedaechtnis, recette, ressourcen | codiert | `dossier/__tests__/segmente.test.js`, `gedaechtnis/__tests__/wochen-q6.test.js`, `recette/__tests__/recette.test.js` |
| 3.4 | Deux essais historiques à rejouer | R-C (banc de recette) | recette | codiert | `recette/__tests__/recette.test.js`, `recette/__tests__/rejeu-1218.test.js` |
| 4.1 | Évolution entre les deux revues | REPRISE (registre de livraison + intégration) | — | dokumentiert (kein Code nennt die Section) | kein Banc nennt die Section |
| 4.2 | Parcours à conserver et à prolonger | REPRISE (registre de livraison + intégration) | — | dokumentiert (kein Code nennt die Section) | kein Banc nennt die Section |
| 4.3 | Ce que le correctif de couverture résout déjà | REPRISE (registre de livraison + intégration) | — | dokumentiert (kein Code nennt die Section) | kein Banc nennt die Section |
| 4.4 | Évolution parallèle et registre de livraison | REPRISE (registre de livraison + intégration) | anschluss, registre (4.4) | codiert | `anschluss/__tests__/registre-1217.test.js` |
| 5.1 | Les niveaux du modèle | R-A (kern) | dossier, ressourcen | aktiviert | kein Banc nennt die Section |
| 5.2 | Le schéma à afficher quand un utilisateur demande « Pourquoi ? » | R-A (kern) | dossier | aktiviert | kein Banc nennt die Section |
| 5.3 | Relations et durée de validité | R-A (kern) | dossier, ressourcen, zeit | aktiviert | `dossier/__tests__/dossier.test.js`, `zeit/__tests__/zeit.test.js` |
| 5.4 | Identité et continuité | R-A (kern) | dossier | aktiviert | `dossier/__tests__/dossier.test.js` |
| 5.5 | Trois états de travail | R-A (kern) | zeit | aktiviert | `zeit/__tests__/zeit.test.js` |
| 6.1 | Les sept maillons conservés | R-A (L0) | ansicht · lage, ansicht · dossier, ansicht/lage, zeit | codiert | `ansicht/lage/__tests__/lage-voll-1218.test.jsx`, `zeit/__tests__/zeit.test.js` |
| 6.2 | Deux axes de qualification | R-A (L0) | kern, l0, zeit (COUVERTURE) | getestet | kein Banc nennt die Section |
| 6.3 | Trois calculs qui changent les priorités | R-A | dossier, zeit, ziel | aktiviert | `dossier/__tests__/segmente.test.js`, `zeit/__tests__/zeit.test.js`, `ziel/__tests__/ziel.test.js` |
| 6.4 | Tableau de bord et dénominateurs | R-A | ansicht · lage, ansicht · dossier, ansicht/lage, personal, zeit, ziel | codiert | `ansicht/lage/__tests__/lage-voll-1218.test.jsx`, `zeit/__tests__/zeit.test.js` |
| 6.5 | L’échéance change le sens de la couleur | R-A | zeit | aktiviert | `zeit/__tests__/zeit.test.js` |
| 6.6 | Rapprocher deux indicateurs en trois gestes | R-A | ansicht · lage, ansicht · dossier, ansicht/lage, l0, zeit | codiert | `ansicht/lage/__tests__/lage-voll-1218.test.jsx`, `zeit/__tests__/zeit.test.js` |
| 6.7 | Calculer les heures distinctes sans effacer le travail de chaque service | R-A | dossier, kern, resilienz, zeit, ziel | getestet | `dossier/__tests__/segmente.test.js`, `kern/__tests__/kern.test.js`, `zeit/__tests__/zeit.test.js` |
| 7.1 | Le calcul attendu | R-B (personal) | personal, szenario (COUVERTURE) | aktiviert | kein Banc nennt die Section |
| 7.2 | Construction d’une solution | R-B (personal) | personal, ressourcen, szenario, ziel | aktiviert | kein Banc nennt die Section |
| 7.3 | Contraintes et préférences | R-B (personal) | ressourcen | aktiviert | kein Banc nennt die Section |
| 7.4 | Comment éviter les faux résultats favorables | R-B (personal) | resilienz, ressourcen | aktiviert | kein Banc nennt die Section |
| 7.5 | Degré de certitude du moteur | R-B (personal) | szenario | aktiviert | kein Banc nennt die Section |
| 7.6 | Comment prouver qu’une équipe existe vraiment | R-B (personal) | personal, ressourcen, ziel | aktiviert | kein Banc nennt die Section |
| 7.7 | Nouveau chantier et comparaison A/B | R-B | personal, szenario, ziel | aktiviert | `szenario/__tests__/szenario.test.js` |
| 7.8 | Logement, matériel et mobilité sur le même calendrier | R-C (ressourcen) | kern, resilienz, ressourcen, szenario | getestet | kein Banc nennt die Section |
| 7.9 | Le justificatif de faisabilité remis à la Disposition | R-B | szenario | aktiviert | `szenario/__tests__/szenario.test.js` |
| 8.1 | Partir du résultat recherché | T-B (ziel) | ziel | aktiviert | kein Banc nennt die Section |
| 8.2 | Ordre recommandé pour l’arbitrage | T-B (ziel) | personal, ziel | aktiviert | `ziel/__tests__/ziel.test.js` |
| 8.3 | Mesurer la fragilité | T-C (resilienz) | resilienz, ressourcen | aktiviert | `resilienz/__tests__/stoerung09.test.js` |
| 8.4 | Protéger les options qui vont expirer | T-C (resilienz) | resilienz | aktiviert | `resilienz/__tests__/letzterMoment.test.js`, `resilienz/__tests__/ruptur.test.js` |
| 8.5 | Un niveau stratégique pour la direction | T-B | ziel | aktiviert | kein Banc nennt die Section |
| 9.1 | État de départ | R-B (banc scénario sur les vrais moteurs) | dossier, ressourcen, szenario | aktiviert | `szenario/__tests__/krise.test.js` |
| 9.2 | Ce que doit comprendre le moteur | R-B (banc scénario sur les vrais moteurs) | szenario | aktiviert | `szenario/__tests__/krise.test.js` |
| 9.3 | Trois plans à comparer | R-B (banc scénario sur les vrais moteurs) | ansicht · vergleich, dossier, resilienz, szenario, ziel | codiert | `dossier/__tests__/dossier.test.js`, `resilienz/__tests__/stoerung09.test.js`, `szenario/__tests__/krise.test.js` |
| 9.4 | Épreuve de résistance | R-B (banc scénario sur les vrais moteurs) | dossier, resilienz, ressourcen, szenario, ziel | aktiviert | `dossier/__tests__/segmente.test.js`, `resilienz/__tests__/stoerung09.test.js`, `szenario/__tests__/krise.test.js` |
| 9.5 | Chronologie d’une décision | R-B (banc scénario sur les vrais moteurs) | dossier, resilienz, szenario, ziel | aktiviert | `szenario/__tests__/krise.test.js` |
| 9.6 | L’écran de décision attendu à 16 h 40 | R-B (banc scénario sur les vrais moteurs) | resilienz, szenario, ziel | aktiviert | `resilienz/__tests__/betten-kosten.test.js`, `szenario/__tests__/krise.test.js` |
| 10.1 | Une architecture de navigation | R-D, après tout le code, maquette d'abord | ansicht · vergleich | codiert | kein Banc nennt die Section |
| 10.2 | Maquette du poste de direction | R-D, après tout le code, maquette d'abord | ansicht · lage, ansicht · dossier, ansicht/lage, ansicht/libellen | codiert | `ansicht/lage/__tests__/lage-voll-1218.test.jsx`, `ansicht/libellen/__tests__/libellen-1218.test.jsx` |
| 10.3 | Digitaler Zwilling et ses quatre modes | R-D, après tout le code, maquette d'abord | ansicht · krise | codiert | kein Banc nennt die Section |
| 10.4 | Mein digitaler Zwilling pour le bureau | R-D, après tout le code, maquette d'abord | ansicht · lage, ansicht · wochenplan, ansicht · dossier, ansicht · vergleich, ansicht · krise, ansicht · selbst, ansicht · stadt, ansicht/lage, ansicht/libellen, ansicht/selbst, ansicht/terrain (COUVERTURE) | codiert | kein Banc nennt die Section |
| 10.5 | Terrain et téléphone | R-D, après tout le code, maquette d'abord | ansicht · lage, ansicht · wochenplan, ansicht · dossier, ansicht/terrain | codiert | `ansicht/terrain/__tests__/terrain-1218.test.jsx` |
| 10.6 | Zwilling-Steuerung | R-D, après tout le code, maquette d'abord | ansicht · selbst, ansicht/selbst | codiert | kein Banc nennt die Section |
| 10.7 | États à dessiner et à tester | R-D, après tout le code, maquette d'abord | ansicht · lage, ansicht · wochenplan, ansicht · dossier, ansicht/lage, ansicht/terrain | codiert | `ansicht/lage/__tests__/lage-voll-1218.test.jsx`, `ansicht/terrain/__tests__/terrain-1218.test.jsx` |
| 11.1 | Une responsabilité par résultat | R-B (+ catalogue Abläufe par profil d'ABL) | szenario | aktiviert | `szenario/__tests__/profile.test.js` |
| 11.2 | Le jumeau des fonctions de bureau | R-B (+ catalogue Abläufe par profil d'ABL) | resilienz, ressourcen, szenario | aktiviert | `resilienz/__tests__/buero.test.js`, `szenario/__tests__/profile.test.js` |
| 11.3 | Passation et retour | R-B (+ catalogue Abläufe par profil d'ABL) | szenario | aktiviert | `szenario/__tests__/profile.test.js` |
| 12.1 | Les événements qui doivent traverser Josan | R-C (avec SIGNALE pour les notifications) | propagation, resilienz | aktiviert | `propagation/__tests__/propagation.test.js` |
| 12.2 | Un seul dossier pour un incident et ses conséquences | R-C (avec SIGNALE pour les notifications) | dossier, propagation | aktiviert | `propagation/__tests__/propagation.test.js` |
| 12.3 | Règles de notification | R-C (avec SIGNALE pour les notifications) | anschluss, ansicht · lage, ansicht · wochenplan, ansicht · dossier, ansicht/terrain, ausfuehrung, dossier, propagation | codiert | `anschluss/__tests__/signal-marken-1218-pglite.test.js`, `anschluss/__tests__/signal-zustaende-1218.test.jsx`, `ansicht/terrain/__tests__/terrain-1218.test.jsx`, `propagation/__tests__/propagation.test.js` |
| 13.1 | La même entreprise à plusieurs horizons | R-A | ansicht · lage, ansicht · dossier, ansicht/lage, gedaechtnis | codiert | `ansicht/lage/__tests__/lage-voll-1218.test.jsx` |
| 13.2 | Les quatre dates d’un fait | R-A | gedaechtnis, kern | codiert | `gedaechtnis/__tests__/beweis.test.js` |
| 13.3 | La fiabilité d’une source | R-A | l0 | aktiviert | kein Banc nennt die Section |
| 13.4 | Prévisions vérifiables | R-A | kern, l0, zeit (COUVERTURE) | getestet | kein Banc nennt die Section |
| 13.5 | Qu’est-ce qu’une prévision juste ? | R-A | gedaechtnis, l0, zeit | codiert | `gedaechtnis/__tests__/beweis.test.js`, `zeit/__tests__/zeit.test.js` |
| 13.6 | Que faire quand la semaine suivante reste illisible ? | R-A | kern, l0, zeit (COUVERTURE) | getestet | kein Banc nennt die Section |
| 14.1 | Le dossier de décision | T-A (dossier) | ausfuehrung, dossier (COUVERTURE) | aktiviert | kein Banc nennt die Section |
| 14.2 | Cycle de vie | T-A (dossier) | ausfuehrung, dossier (COUVERTURE) | aktiviert | kein Banc nennt die Section |
| 14.3 | Validation juste avant application | T-A (ausfuehrung) | ausfuehrung, resilienz | aktiviert | `ausfuehrung/__tests__/ausfuehren.test.js`, `ausfuehrung/__tests__/wirkung.test.js` |
| 14.4 | Reprise d’une opération partielle | T-A (ausfuehrung) | ausfuehrung, dossier, resilienz | aktiviert | `ausfuehrung/__tests__/ausfuehren.test.js` |
| 14.5 | Ce que signifie le niveau 4 observé | T-D (autonomie) → T-A (portes) | ansicht · selbst, ansicht/selbst, autonomie, gedaechtnis | codiert | `autonomie/__tests__/zulaessigkeit.test.js`, `gedaechtnis/__tests__/register-profil.test.js` |
| 14.6 | Déterminer ce qui est autorisé pour chaque geste | T-D (autonomie) → T-A (portes) | ansicht · selbst, ausfuehrung, autonomie | codiert | `ausfuehrung/__tests__/tore.test.js`, `autonomie/__tests__/zulaessigkeit.test.js` |
| 14.7 | Distinguer une action d’un résultat | T-A (ausfuehrung) | ansicht · selbst, ansicht/selbst, ausfuehrung, gedaechtnis | codiert | `ansicht/selbst/__tests__/selbst-faelle-1217-pglite.test.js`, `ausfuehrung/__tests__/wirkung.test.js`, `gedaechtnis/__tests__/beweis.test.js` |
| 15.1 | Construire une mémoire de résultat | T-D (gedaechtnis) | gedaechtnis | codiert | `gedaechtnis/__tests__/beweis.test.js`, `gedaechtnis/__tests__/register-profil.test.js`, `gedaechtnis/__tests__/wochen-q6.test.js` |
| 15.2 | La fiche d’une leçon | T-D | gedaechtnis | codiert | `gedaechtnis/__tests__/register-profil.test.js` |
| 15.3 | Josan-Assistent comme accès au modèle | T-D (logique), écran en vague 3 | anschluss, gedaechtnis | codiert | `gedaechtnis/__tests__/register-profil.test.js` |
| 16.1 | Architecture fonctionnelle proposée | R-A (contrats) + T-B (perf) | kern, l0, zeit, ziel (COUVERTURE) | getestet | kein Banc nennt die Section |
| 16.2 | Où construire chaque responsabilité | R-A (contrats) + T-B (perf) | kern, l0, zeit, ziel (COUVERTURE) | getestet | kein Banc nennt die Section |
| 16.3 | Contrats de données conceptuels | R-A (contrats) + T-B (perf) | dossier, gedaechtnis, zeit | codiert | `zeit/__tests__/zeit.test.js` |
| 16.4 | Calcul et performance | R-A (contrats) + T-B (perf) | anschluss, ziel | codiert | `anschluss/__tests__/anschluss-neuberechnen-1217.test.js` |
| 16.5 | Droits, confidentialité et audit | R-C | propagation | aktiviert | `propagation/__tests__/propagation.test.js` |
| 16.6 | Compatibilité et réversibilité | chaque agent + REPRISE | — | dokumentiert (kein Code nennt die Section) | kein Banc nennt die Section |
| 16.7 | Raccordements précis à prévoir | REPRISE (intégration) | anschluss | codiert | `anschluss/__tests__/anschluss-lesen-1217.test.js` |
| 16.8 | Quand recalculer et quand demander un nouvel accord | R-A (+ T-A pour l'invalidation de l'autorisation) | anschluss, ausfuehrung, gedaechtnis, zeit | codiert | `anschluss/__tests__/anschluss-neuberechnen-1217.test.js`, `zeit/__tests__/zeit.test.js` |
| 17.1 | Ordre de réalisation | REPRISE (poses progressives + clés) | dossier, l0 | aktiviert | `dossier/__tests__/dossier.test.js` |
| 17.2 | Première tranche recommandée | REPRISE (poses progressives + clés) | ansicht · lage, ansicht · dossier, ansicht · krise, ansicht · stadt, ansicht/lage, kern, personal, recette | codiert | `personal/__tests__/fragen.test.js`, `recette/__tests__/r34-ecrans-chromium.test.js` |
| 17.3 | Déploiement proposé aux équipes | REPRISE (poses progressives + clés) | ansicht · wochenplan, ansicht · dossier, ansicht/terrain | codiert | kein Banc nennt die Section |
| 17.4 | Déroulé du pilote proposé | REPRISE (poses progressives + clés) | — | dokumentiert (kein Code nennt die Section) | kein Banc nennt die Section |
| 18.1 | Calculs et ressources | R-C (banc de recette commun), chaque agent y verse ses cas | recette | codiert | `recette/__tests__/recette.test.js` |
| 18.2 | Décisions, propagation et concurrence | R-C (banc de recette commun), chaque agent y verse ses cas | gedaechtnis, recette | codiert | `recette/__tests__/recette.test.js`, `recette/__tests__/rejeu-1218.test.js` |
| 18.3 | Expérience, performance et droits | R-C (banc de recette commun), chaque agent y verse ses cas | recette | codiert | `recette/__tests__/r33-recette-pglite.test.js`, `recette/__tests__/r34-maquette-browser.test.js`, `recette/__tests__/recette.test.js`, `recette/__tests__/rejeu-1218.test.js` |
| 18.4 | Cas supplémentaires issus de la revue du 15 décembre | R-C (banc de recette commun), chaque agent y verse ses cas | recette | codiert | `recette/__tests__/recette.test.js`, `recette/__tests__/rejeu-1218.test.js` |
| 18.5 | Preuves à conserver pour chaque livraison | R-C (banc de recette commun), chaque agent y verse ses cas | recette | codiert | `recette/__tests__/recette.test.js` |
| 18.6 | Mesurer l’intérêt pour Josan | T-D (indicateurs depuis la mémoire) | gedaechtnis | codiert | `gedaechtnis/__tests__/register-profil.test.js` |
| 19.1 | Décisions de conception à trancher avant un déploiement | R-A (glossaire = noms du kern ; arbitrages tranchés et notés dans ADAPTATION) | zeit | aktiviert | kein Banc nennt die Section |
| 19.2 | Glossaire de travail | R-A (glossaire = noms du kern ; arbitrages tranchés et notés dans ADAPTATION) | zeit | aktiviert | kein Banc nennt die Section |
| 19.3 | Décision de lancement recommandée | R-A (glossaire = noms du kern ; arbitrages tranchés et notés dans ADAPTATION) | kern, l0, zeit (COUVERTURE) | getestet | kein Banc nennt die Section |
| 20.1 | Photographie de travail | chaque rapport cite ses références de code | — | dokumentiert (kein Code nennt die Section) | kein Banc nennt die Section |
| 20.2 | État, chaîne et pilotage | chaque rapport cite ses références de code | — | dokumentiert (kein Code nennt die Section) | kein Banc nennt die Section |
| 20.3 | Simulation, ressources, prévision et autonomie | chaque rapport cite ses références de code | — | dokumentiert (kein Code nennt die Section) | kein Banc nennt die Section |
| 20.4 | Raccordements entre les métiers | chaque rapport cite ses références de code | — | dokumentiert (kein Code nennt die Section) | kein Banc nennt die Section |
| 20.5 | Travaux du 14 décembre présents dans la fusion du 15 | chaque rapport cite ses références de code | — | dokumentiert (kein Code nennt die Section) | kein Banc nennt die Section |
| 20.6 | Références ajoutées pour les six essais et le suivi de l’autonomie | chaque rapport cite ses références de code | — | dokumentiert (kein Code nennt die Section) | kein Banc nennt die Section |
| 20.7 | Portée et limites de l’actualisation | chaque rapport cite ses références de code | — | dokumentiert (kein Code nennt die Section) | kein Banc nennt die Section |

Résumé : 27 fonctions · dokumentiert 0 · codiert 15 · integriert 0 · getestet 2 · aktiviert 10 · beobachtet 0 · beobachtet : nicht gemessen.
