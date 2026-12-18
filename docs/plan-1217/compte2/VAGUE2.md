# Compte 2 · VAGUE 2 (18.12.2026, 21:50 Berlin) — 13 nouveaux lots

Écrit par la COORDINATION 2. Les règles de PROMPT-COMPTE-2.md (§0bis, §2, §2bis, §3) valent entièrement.
Ordre du Chef (18.12, 21:48) : 15 fenêtres toujours occupées. Les 13 lots de la vague 1 finis sont archivés.

## Branches C2 déjà livrées (vague 1, inscrites dans PRETS.md)
c2-chiffres @5324b98867 · c2-faisable @253a396eee · c2-ressources @bbe5c5d568 · c2-inverse @d7fd94929d · c2-krise @72fe69ad81 · c2-equipes @345e14b598 · c2-zeit @9e51937e3d · c2-niveau4 @cf24e9244f · c2-lernen @5923740ce6 · c2-archi @6027cc5578 · c2-rueckweg @d7a1390b49 · c2-nutzen @ef229142d8 · c2-modell @f9482874d2 (toutes `reprise/c2-<nom>-1219`).
Encore actives : c2-equipe (7.6, 7.7), c2-pilot (17.2–17.4).

## Hôtes d'écran déjà modifiés par une branche C2 (ne pas les toucher sans fusionner la branche qui les a modifiés)
- `src/modules/v2/ansicht/V2Vergleich.jsx` ← c2-inverse (mitStrategie)
- `src/modules/v2/ansicht/V2Krise.jsx` ← c2-ressources (nachweisDazu)
Un lot qui monte un écran ANNONCE son hôte dans son premier SYNC ; la COORDINATION 2 arbitre.

## Les 13 lots

| N° | Fenêtre | Travail |
|---|---|---|
| 16 | C2-INTEGRATION | Fusionner les 13 branches C2 livrées (+ c2-equipe et c2-pilot quand elles livrent) dans `reprise/c2-integration-1219`, depuis pose-1217-l. Conflits des fichiers générés : relancer leur script (zwilling-fichen-index.mjs, schalterManifest), jamais de main. Lancer UNE fois les bancs C2 (ceux ajoutés par les branches C2, liste par git diff) sur l'état fusionné, UTC + Berlin, + build factice. Livrer une seule branche verte au compte 1. Recommencer à chaque nouvelle livraison C2 (je te les annonce). Corriger dans la branche d'origine toute remarque de REPONSES.md visant une fenêtre archivée. |
| 17 | C2-CITATIONS | Registre : sections « getestet » ou « codiert » où « kein Banc nennt die Section » et dont le banc qui prouve est dans une zone permise : 1.1, 1.2, 1.4, 2.1, 2.3, 2.4, 2.5, 3.1, 13.4, 13.6, 19.3. Pour chacune : trouver le banc qui prouve déjà (kern, l0, zeit…), ajouter UNE ligne de commentaire « concept N.M ». Si aucun banc ne prouve vraiment la section, écrire le banc. Ne pas toucher les sections aktiviert. |
| 18 | C2-REPRISE4 | Concept 4.1, 4.2, 4.3 (dokumentiert, aucun code ne les cite) : lire ce que chaque section exige ; écrire les bancs qui prouvent les parcours à conserver (4.2) et ce que le correctif de couverture résout (4.3) ; doc courte pour 4.1. |
| 19 | C2-REFERENZEN | Chapitre 20 (20.1–20.7, dokumentiert) : chaque référence de code citée par le concept existe encore (fichier, export, ligne approximative) → banc qui le vérifie + liste des références disparues (doc `docs/v2-1216/architektur/REFERENZEN-20.md`). |
| 20 | C2-SIGNALE | Concept 12.3 (règles de notification, codiert) dans la limite des zones : moteur voisin dans `src/modules/v2/propagation/` (ajout seulement, aktiviert) qui fournit, prêtes à brancher, les entrées de signal demandées en vague 1 (`lektion_revision`, `v2_falsch_bereit`, `v2_nachweis_neu_pruefen`) avec destinataires, canal, délai, palier GF ; banc « concept 12.3 ». signalPlan.js reste au compte 1 (BESOIN COMPTE 1 : 1 import). |
| 21 | C2-MODES | Concept 10.3 (Digitaler Zwilling et ses quatre modes, codiert, aucun banc) : banc placé HORS des zones interdites (ex. `src/modules/v2/__tests__/`) qui prouve les quatre modes à partir des écrans existants, en lecture seule. Aucune modification de `ansicht/krise`. |
| 22 | C2-EINSTELLEN-A | §2bis sur `v2/szenario`, `v2/ziel`, `v2/personal`, `v2/modell` : chaque paramètre laissé « à l'appelant » (seuil, délai, Soll, destinataire) reçoit une valeur par défaut réelle et sourcée, dans un fichier voisin `voreinstellung.js` (modèle : `v2/gedaechtnis/voreinstellung.js` de c2-lernen) ; valeur donnée = ancien résultat exact (banc) ; fiches de ces clés complétées (Empfehlung: an) sauf celles déjà faites en vague 1. |
| 23 | C2-EINSTELLEN-B | Même travail sur `v2/resilienz`, `v2/ressourcen`, `v2/propagation`, `v2/ausfuehrung`, `v2/autonomie`, `v2/dossier`, `v2/l0`, `v2/kern`, `v2/zeit` (aktiviert : ajout seulement, banc même sortie). |
| 24 | C2-ECRAN-TAFEL | Écran du tableau de bord 6.4 + deux axes 6.2, à partir de `v2/modell/tafel64.js` et `achsen62.js` (branche c2-chiffres : la fusionner d'abord dans ta branche). Nouveau dossier `src/modules/v2/ansicht/tafel/`, clé de c2-chiffres ou nouvelle clé AUS. |
| 25 | C2-ECRAN-ZEIT | Écran de la Bezugszeit permanente et des quatre dates (13.1, 13.2) et de la prévision juste (13.5), à partir de `v2/zeit/genau.js` (fusionner c2-zeit d'abord). Nouveau dossier `src/modules/v2/ansicht/zeit/`. |
| 26 | C2-ECRAN-CHOIX | Écran du degré de certitude 7.5 (textes prêts dans `szenario/anfrage.js`, c2-faisable) et du choix « Kosten vor Reserve » 8.2 (`ziel/abwaegung.js`, c2-inverse). Fusionner c2-faisable ET c2-inverse d'abord ; hôte probable V2Vergleich par-dessus mitStrategie. |
| 27 | C2-ECRAN-NUTZEN | Écran GF de la mesure d'intérêt 18.6 (`v2/messen`, c2-nutzen) et du niveau 4 par famille 14.5 (`autonomie/niveau4.js`, c2-niveau4). Fusionner les deux d'abord. Visible chefin + master seulement. |
| 28 | C2-PERF | Concept 16.4 : c2-archi a mesuré le plus long bloc à 1133 ms (cible 300 ms NON atteinte, docs/v2-1217/perf/MESSUNG-16-4.md). Trouver le bloc lent dans les moteurs permis (personal/ziel/szenario), l'accélérer SANS changer un seul résultat (banc même sortie sur les 200 mondes existants), remesurer en ms réels avec scripts/v2-mess/messen.mjs. Le Worker côté anschluss reste au compte 1 (BESOIN). |

Plages de migration (seulement si le concept l'exige) : lot n → 2026121950n00 à 2026121950n99 sur 4 chiffres (lot 16 = 20261219501600–20261219501699, …, lot 28 = 20261219502800–20261219502899).

## Ajout 21:55 Berlin
| 29 | C2-MAQUETTE | Les écrans livrés par le compte 2 (StrategieGF c2-inverse, V2Nachweis c2-ressources, Pilot c2-pilot, puis tafel/zeit/choix/nutzen à mesure) comparés à docs/v2-1216/maquette et MAQUETTE.md : un banc chromium par écran (rendu clé AN sur la copie, largeur téléphone et bureau, clavier/aria, contrastes, « Std. », pas de px) dans `src/modules/v2/ansicht/__tests__/c2-maquette-*.test.jsx` ; écarts listés et corrigés dans la branche d'origine (fusionnée d'abord). |

## Hôtes attribués (arbitrage COORDINATION 2, 21:59 Berlin)
- V2Vergleich.jsx → c2-inverse (mitStrategie) puis c2-ecran-choix (mitChoix par-dessus). Fermé aux autres.
- V2Krise.jsx → c2-ressources (nachweisDazu). Fermé aux autres.
- V2LageKopf.jsx → c2-ecran-tafel (tafelDazu, 1 ligne). Fermé aux autres.
- V2Selbst.jsx → REFUSÉ (compte 1 V2-TERRAIN en cours).
- Écran Pilot (c2-pilot) → hôte de c2-ecran-nutzen.
| 30 | C2-REGISTRE | Le registre (scripts/v2-registre, zone compte 1) ne voit pas les clés _1219 ni les bancs des branches C2. Écrire `scripts/c2-registre/c2registre.mjs` (nouveau, hors zone) qui produit `docs/plan-1217/compte2/REGISTRE-C2.md` : pour chaque section du concept touchée par une branche C2 → branche @ sha, fichiers, bancs qui citent « concept N.M », clé, fiche (Profil, Empfehlung, Rückweg), BESOIN COMPTE 1. Option `--check`. Banc du script. Proposer au compte 1 le correctif exact de registre.mjs (regex _121\d) en BESOIN, sans toucher le fichier. |
- V2WochenplanBand.jsx → c2-ecran-zeit (v2ZeitDazu, 1 ligne). Fermé aux autres. (V2LageKopf refusé à zeit : déjà à tafel)
| 31 | C2-ECRAN-BAUSTELLE | Écran « Neue Baustelle » : comparaison A/B 7.7 (szenario/aenderung.js) et preuve d'équipe 7.6 (personal/teamNachweis.js), branche c2-equipe ; hôte = V2Krise.jsx PAR-DESSUS nachweisDazu de c2-ressources (fusionner c2-equipe ET c2-ressources d'abord ; une seule ligne existante complétée). Nouveau dossier src/modules/v2/ansicht/baustelle/, clé AUS. |
