# V2 · Registre de livraison (concept 4.4) — GÉNÉRÉ

> Généré par `node scripts/v2-registre/registre.mjs` — ne pas modifier à la main. `--check` vérifie qu'il est à jour.
> Production (code) : `origin/reprise/pose-1217-j` @ de7348af1b · Intégration : `origin/reprise/pose-1217-k` @ 533fe87f9c.
> read_from : `docs/v2-1216/registre/read_from.json` (lu le 2026-12-18T15:40+01:00, prod et staging, lecture seule).
> Tests : Lauf nicht gelesen (seule la présence des bancs dans la production est démontrée) · C26 : nicht gelesen.

Échelle (4.4) : **dokumentiert → codiert → integriert → getestet → aktiviert → beobachtet**. On garde le dernier état démontré :
integriert = tout le code du lot est dans la branche de production ; getestet = au moins un banc du lot est dans la production et aucun résultat lu n'est rouge ;
aktiviert = la clé principale vaut « an » dans read_from de prod ; beobachtet = jamais déduit (« nicht gemessen »).

## 1. Une ligne par fonction

| Fonction | Stand | Revision | Module · Écran (hôte) | Clé principale | Clés dépendantes | Profil (Fiche) | Migration | Bancs (dans prod / total) | Staging | Prod (Aktivierung) | Intégration | Rückweg |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| anschluss | **codiert** | 2da1129aa8 2026-12-18 | 26 Dateien · `src/lib/assistent/wissen/stellen.js`, `src/modules/signale1216/anbindung.js` | `concept:v2_echte_daten_1217` | `concept:v2_assistent_1218`, `concept:v2_ecran_selbst_1217`, `concept:v2_signale_1218`, `hotfix:abdeckung_1214` | Teamleiter, GF | keine | 0/15 | AUS | AUS | nein | Schlüssel AUS (Fiche: Rückweg) |
| ansicht · lage | **codiert** | e5db98a1ad 2026-12-18 | 3 Dateien · `src/modules/zwillingRegler/leitstand/Leitstand.jsx` | `concept:v2_ecran_lage_1217` | — | in der Fiche nicht genannt | keine | 0/4 | AUS | AUS | ja | Schlüssel AUS (Fiche: Rückweg) |
| ansicht · wochenplan | **codiert** | e5db98a1ad 2026-12-18 | 4 Dateien · `src/modules/zwillingRegler/f5bAppHosts.js` | `concept:v2_ecran_wochenplan_1217` | — | in der Fiche nicht genannt | keine | 0/3 | AUS | AUS | ja | Schlüssel AUS (Fiche: Rückweg) |
| ansicht · dossier | **codiert** | e5db98a1ad 2026-12-18 | 5 Dateien · `src/modules/zwillingRegler/leitstand/Leitstand.jsx` | `concept:v2_ecran_dossier_1217` | — | in der Fiche nicht genannt | keine | 0/5 | AUS | AUS | ja | Schlüssel AUS (Fiche: Rückweg) |
| ansicht · vergleich | **codiert** | e5db98a1ad 2026-12-18 | 2 Dateien · `src/modules/zwillingRegler/etape7/ReglerSeite.jsx` | `concept:v2_ecran_vergleich_1217` | — | in der Fiche nicht genannt | keine | 0/2 | AUS | AUS | ja | Schlüssel AUS (Fiche: Rückweg) |
| ansicht · krise | **codiert** | e5db98a1ad 2026-12-18 | 3 Dateien · `src/modules/zwillingRegler/etape7/ReglerSeite.jsx` | `concept:v2_ecran_krise_1217` | — | in der Fiche nicht genannt | keine | 0/3 | AUS | AUS | ja | Schlüssel AUS (Fiche: Rückweg) |
| ansicht · selbst | **codiert** | 0678c5d78f 2026-12-18 | 3 Dateien · `src/modules/zwillingRegler/etape7/ReglerSeite.jsx` | `concept:v2_ecran_selbst_1217` | `concept:v2_selbst_faelle_1217` | Geschäftsführung | keine | 0/4 | AUS | AUS | ja | Schlüssel AUS (Fiche: Rückweg) |
| ansicht · stadt | **codiert** | 0312530146 2026-12-18 | 3 Dateien · `src/modules/planspiel1215/host/PlanspielTor.jsx` | `concept:v2_ecran_stadt_1217` | — | in der Fiche nicht genannt | keine | 0/2 | AUS | AUS | ja | Schlüssel AUS (Fiche: Rückweg) |
| ansicht/selbst | **codiert** | a343359bca 2026-12-18 | 5 Dateien · kein Bildschirm | `concept:v2_selbst_faelle_1217` | — | Geschäftsführung | keine | 0/4 | AUS | AUS | ja | Schlüssel AUS (Fiche: Rückweg) |
| ansicht/terrain | **codiert** | 3e6990b171 2026-12-18 | 10 Dateien · `src/modules/ma-design/MaHeute.jsx` | `concept:v2_ecran_terrain_1217` | — | Leitung | keine | 0/2 | AUS | AUS | ja | Schlüssel AUS (Fiche: Rückweg) |
| ausfuehrung | **aktiviert** | a343359bca 2026-12-18 | 6 Dateien · kein Bildschirm | `concept:v2_ausfuehrung_1216` | `concept:vernetzung_1217`, `vernetzung:ausfuehrer_1217`, `zwilling:autopilot_1214` | in der Fiche nicht genannt | keine | 4/5 | an | an | ja | Schlüssel AUS (Fiche: Rückweg) |
| autonomie | **getestet** | f510f245e9 2026-12-18 | 3 Dateien · kein Bildschirm | kein Schlüssel | `concept:vernetzung_1217`, `vernetzung:ausfuehrer_1217`, `zwilling:autopilot_1214`, `zwilling:stufe5_1213` | in der Fiche nicht genannt | keine | 1/2 | — | — | ja | kein Schlüssel |
| dossier | **aktiviert** | 93f12f389a 2026-12-17 | 13 Dateien · kein Bildschirm | `concept:v2_dossier_1216` | — | in der Fiche nicht genannt | keine | 5/5 | an | an | ja | Schlüssel AUS (Fiche: Rückweg) |
| gedaechtnis | **codiert** | fdc5a4ec58 2026-12-18 | 12 Dateien · kein Bildschirm | `concept:v2_gedaechtnis_1216` | — | in der Fiche nicht genannt | keine | 5/5 | an | an | ja | Schlüssel AUS (Fiche ohne Rückweg) |
| kern | **getestet** | 4d7d1bfab1 2026-12-16 | 4 Dateien · kein Bildschirm | kein Schlüssel | — | in der Fiche nicht genannt | keine | 1/1 | — | — | ja | kein Schlüssel |
| l0 | **aktiviert** | c1d199ed01 2026-12-16 | 4 Dateien · kein Bildschirm | `concept:v2_l0_1216` | — | in der Fiche nicht genannt | keine | 2/2 | an | an | ja | Schlüssel AUS (Fiche ohne Rückweg) |
| personal | **aktiviert** | 823a7b9398 2026-12-16 | 8 Dateien · kein Bildschirm | `concept:v2_personal_1216` | `hotfix:abdeckung_1214` | in der Fiche nicht genannt | keine | 5/5 | an | an | ja | Schlüssel AUS (Fiche: Rückweg) |
| propagation | **aktiviert** | fb183280b1 2026-12-16 | 5 Dateien · kein Bildschirm | `concept:v2_propagation_1216` | — | in der Fiche nicht genannt | keine | 1/1 | an | an | ja | Schlüssel AUS (Fiche: Rückweg) |
| recette | **codiert** | 0678c5d78f 2026-12-18 | 3 Dateien · kein Bildschirm | kein Schlüssel | — | in der Fiche nicht genannt | keine | 1/5 | — | — | ja | kein Schlüssel |
| resilienz | **aktiviert** | 30f7f97e4e 2026-12-16 | 13 Dateien · kein Bildschirm | `concept:v2_resilienz_1216` | — | in der Fiche nicht genannt | keine | 8/8 | an | an | ja | Schlüssel AUS (Fiche: Rückweg) |
| ressourcen | **aktiviert** | 706bc5338d 2026-12-16 | 13 Dateien · kein Bildschirm | `concept:v2_ressourcen_1216` | — | in der Fiche nicht genannt | keine | 3/3 | an | an | ja | Schlüssel AUS (Fiche: Rückweg) |
| szenario | **aktiviert** | 307762086e 2026-12-16 | 7 Dateien · kein Bildschirm | `concept:v2_szenario_1216` | — | Disposition | keine | 5/5 | an | an | ja | Schlüssel AUS (Fiche: Rückweg) |
| zeit | **aktiviert** | f510f245e9 2026-12-18 | 7 Dateien · kein Bildschirm | `concept:v2_zeit_1216` | — | in der Fiche nicht genannt | keine | 1/1 | an | an | ja | Schlüssel AUS (Fiche ohne Rückweg) |
| ziel | **aktiviert** | fdc5a4ec58 2026-12-18 | 15 Dateien · kein Bildschirm | `concept:v2_ziel_1216` | — | in der Fiche nicht genannt | keine | 3/3 | an | an | ja | Schlüssel AUS (Fiche: Rückweg) |
| registre (4.4) | **codiert** | fa7091f9f8 2026-12-18 | 1 Dateien · kein Bildschirm | kein Schlüssel | — | in der Fiche nicht genannt | keine | 0/1 | — | — | ja | kein Schlüssel |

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
| 2.2 | Les 69 h du lundi | R-A (identité de verdict partagée Lage/Wochenplan/Vergleich, logique) | zeit | aktiviert | `zeit/__tests__/zeit.test.js` |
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
| 6.1 | Les sept maillons conservés | R-A (L0) | zeit | aktiviert | `zeit/__tests__/zeit.test.js` |
| 6.2 | Deux axes de qualification | R-A (L0) | kern, l0, zeit (COUVERTURE) | getestet | kein Banc nennt die Section |
| 6.3 | Trois calculs qui changent les priorités | R-A | dossier, zeit, ziel | aktiviert | `dossier/__tests__/segmente.test.js`, `zeit/__tests__/zeit.test.js`, `ziel/__tests__/ziel.test.js` |
| 6.4 | Tableau de bord et dénominateurs | R-A | personal, zeit, ziel | aktiviert | `zeit/__tests__/zeit.test.js` |
| 6.5 | L’échéance change le sens de la couleur | R-A | zeit | aktiviert | `zeit/__tests__/zeit.test.js` |
| 6.6 | Rapprocher deux indicateurs en trois gestes | R-A | l0, zeit | aktiviert | `zeit/__tests__/zeit.test.js` |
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
| 10.2 | Maquette du poste de direction | R-D, après tout le code, maquette d'abord | ansicht · lage, ansicht · dossier | codiert | kein Banc nennt die Section |
| 10.3 | Digitaler Zwilling et ses quatre modes | R-D, après tout le code, maquette d'abord | ansicht · krise | codiert | kein Banc nennt die Section |
| 10.4 | Mein digitaler Zwilling pour le bureau | R-D, après tout le code, maquette d'abord | ansicht · lage, ansicht · wochenplan, ansicht · dossier, ansicht · vergleich, ansicht · krise, ansicht · selbst, ansicht · stadt, ansicht/selbst, ansicht/terrain (COUVERTURE) | codiert | kein Banc nennt die Section |
| 10.5 | Terrain et téléphone | R-D, après tout le code, maquette d'abord | ansicht · lage, ansicht · wochenplan, ansicht · dossier, ansicht/terrain | codiert | `ansicht/terrain/__tests__/terrain-1218.test.jsx` |
| 10.6 | Zwilling-Steuerung | R-D, après tout le code, maquette d'abord | ansicht · selbst, ansicht/selbst | codiert | kein Banc nennt die Section |
| 10.7 | États à dessiner et à tester | R-D, après tout le code, maquette d'abord | ansicht · lage, ansicht · wochenplan, ansicht · dossier, ansicht/terrain | codiert | `ansicht/terrain/__tests__/terrain-1218.test.jsx` |
| 11.1 | Une responsabilité par résultat | R-B (+ catalogue Abläufe par profil d'ABL) | szenario | aktiviert | `szenario/__tests__/profile.test.js` |
| 11.2 | Le jumeau des fonctions de bureau | R-B (+ catalogue Abläufe par profil d'ABL) | resilienz, ressourcen, szenario | aktiviert | `resilienz/__tests__/buero.test.js`, `szenario/__tests__/profile.test.js` |
| 11.3 | Passation et retour | R-B (+ catalogue Abläufe par profil d'ABL) | szenario | aktiviert | `szenario/__tests__/profile.test.js` |
| 12.1 | Les événements qui doivent traverser Josan | R-C (avec SIGNALE pour les notifications) | propagation, resilienz | aktiviert | `propagation/__tests__/propagation.test.js` |
| 12.2 | Un seul dossier pour un incident et ses conséquences | R-C (avec SIGNALE pour les notifications) | dossier, propagation | aktiviert | `propagation/__tests__/propagation.test.js` |
| 12.3 | Règles de notification | R-C (avec SIGNALE pour les notifications) | anschluss, ansicht · lage, ansicht · wochenplan, ansicht · dossier, ansicht/terrain, ausfuehrung, dossier, propagation | codiert | `ansicht/terrain/__tests__/terrain-1218.test.jsx`, `propagation/__tests__/propagation.test.js` |
| 13.1 | La même entreprise à plusieurs horizons | R-A | gedaechtnis | codiert | kein Banc nennt die Section |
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
| 17.2 | Première tranche recommandée | REPRISE (poses progressives + clés) | ansicht · dossier, ansicht · krise, ansicht · stadt, kern, personal, recette | codiert | `personal/__tests__/fragen.test.js`, `recette/__tests__/r34-ecrans-chromium.test.js` |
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

Résumé : 25 fonctions · dokumentiert 0 · codiert 13 · integriert 0 · getestet 2 · aktiviert 10 · beobachtet 0 · beobachtet : nicht gemessen.
