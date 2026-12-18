# RECETTE « tout allumé » du compte 2 sur l'ESSAI de la pose n

Fenêtre C2-RECETTE-POSE-N (lot interne I23, COORDINATION 2), 19.12.2026.
Essai relu : `origin/reprise/pose-1218-n-essai` @ `fb80c7f245` (dernière fusion : c2-relecture 9e4af07e67). Refetch avant le
PRÊT : tête `58cd803f58` = fb80c7f245 + `docs/plan-1217/POSE-N-VERTS.md` seulement (aucun fichier de code) → résultats inchangés ;
cette tête est fusionnée dans la branche.
Branche : `reprise/c2-recette-pose-n-1219`, créée depuis cette tête. **Aucun fichier de l'app modifié** : un banc, sa liste de
noms, ce rapport. La paie n'a pas été ouverte (le graphe c2-paie ne lit que des chemins).

Sources : `docs/plan-1217/compte2/PRETS.md` et `LIVRAISON-C2.md` (dernière sha de chaque branche), `docs/plan-1217/POSE-N-ESSAI.md`
(rapport de B), `git merge-base --is-ancestor`.

---

## (a) Inventaire des branches c2 dans l'essai

Méthode : pour chaque branche `reprise/c2-*` citée dans PRETS.md, la DERNIÈRE sha inscrite, puis la tête d'origin,
testées avec `git merge-base --is-ancestor <sha> origin/reprise/pose-1218-n-essai`. « Périmée » = une sha plus ancienne
de la même branche est dans l'essai, mais pas la bonne.

### Présentes (57) — bonne version, tête d'origin incluse

Arrivées par b-pilot-coherence (qui amène c2-population et c2-maquette), c2-ressource-retour, c2-liste-karte, c2-montages,
c2-besoins-c1 et c2-relecture :

c2-zeit 9e51937e3d · c2-krise 72fe69ad81 · c2-lernen 5923740ce6 · c2-chiffres 5324b98867 · c2-nutzen ef229142d8 ·
c2-inverse 616c4e2638 · c2-modell f9482874d2 · c2-equipes 6e9c1e99b9 · c2-faisable 253a396eee · c2-archi 6027cc5578 ·
c2-ressources bbe5c5d568 · c2-niveau4 cf24e9244f · c2-rueckweg d7a1390b49 · c2-equipe 2a8daad3a8 · c2-pilot 74f401a856 ·
c2-citations 8eea699907 · c2-reprise4 1b36ab2f71 · c2-referenzen b694b144bd · c2-signale 49d89015b7 · c2-modes 7566af0c65 ·
c2-ecran-tafel 4cb488c0ca · c2-ecran-nutzen 24083313f5 · c2-ecran-choix 4e8e9dddf3 · c2-signale-cycle 63d843c1ca ·
c2-verstehen 14185a0fbb · c2-maquette bd9505b61d · c2-vergleich a2d5626186 · c2-ecran-zeit 1453d20683 · c2-registre 3934b4ad63 ·
c2-events-factures 43224592b9 · c2-arbitrages 95ceab5b66 · c2-pilot-profil 6ac0003512 · c2-maxalter f48b35ae09 ·
c2-rechte 34045e5f0e · c2-ma-optionen 30e53ca546 · c2-stammqualitaet 8a11ec2b68 · c2-chat-ereignis cc0e8ad3db (avec son
correctif ↓) · c2-audit-06 206b3d17ef · c2-audit-11 86a73951d3 · c2-audit-00-01 c4f18454a4 · c2-audit-07 a4b2a8a97d ·
c2-audit-14-15 7f773f1b30 · c2-zugang d5ad28b54b · c2-audit-08 494af229ab · c2-audit-13 5563575f1d · c2-audit-04-05 abadfc75f1 ·
c2-audit-02-03 877d6372e5 · c2-relecture-ecrans a26280c9bc · c2-langsam ed9d8ce895 · c2-fichen dcd036ade5 ·
**c2-relecture 9e4af07e67** (bonne version : chat-ereignis n'est PAS seule) · c2-ressource-retour cc7122dbab ·
c2-population 5dc7987ade · c2-audit-18-20 54ec806598 · c2-liste-karte c1932b05d8 · **c2-montages 0b08af51ce** · c2-besoins-c1-1218 065e192383.

### Périmée (1)

| branche | dans l'essai | bonne version | effet |
|---|---|---|---|
| c2-integration-1219 | 593303e9fd, 7b1bbf2281 (par c2-fichen / c2-population) | **6f5dac7f27** (PRÊT 3 partiel, 15 commits de plus) | manquent fiches au format (4 rouges c2-fichen), zwilling-reel, fristen-fragil, langue, paie-garde, audit-reste, inverse-reel, zwilling-graphe, pilot-branche, audit-10-4 f66f78b5fa, ziel-haus |

### Manquantes — avec du code (à ajouter dans la pose n)

| branche | bonne version | dans c2-integration 6f5dac7f27 ? | remarque |
|---|---|---|---|
| c2-audit-10-4 | **f66f78b5fa** (pas f1722ea7a4 : aucune des deux n'est dans l'essai) | oui | + 4 remarques V2-MZ (REPONSES 23:00) en cours (I28) |
| c2-bestaetigung-verantwortlich | **ed3e45d052** (pas 4b0bdb5411 : aucune des deux n'est dans l'essai) | non | |
| c2-fristen-fragil | b10036fcbb | oui | |
| c2-audit-reste | 6fc8265c8a | oui | |
| c2-zwilling-reel | ba42524cac | oui | contient p-audit-09-10-1218 (déjà dans la pose m) |
| c2-inverse-reel | 221143c4ed | oui | doublon Strategie tranché par c2-abwaegung-rang |
| c2-zwilling-graphe | 982d547d1b | oui | |
| c2-pilot-branche | 00d2f3c3b2 | oui | |
| c2-ziel-haus | 596e2e2bd6 | oui | |
| c2-langue | 6697356a37 | oui | ses 2 corrections font verdir c2-langue (↓) |
| c2-paie-garde | 855d623a5d | oui | outil scripts/c2-paie |
| c2-168-appelant | 9b3f90e410 | non | |
| c2-audit-12 | 2dec4196a6 | non | |
| c2-kontinuitaet-experte | 552a36ae5a | non | |
| c2-abwaegung-rang | 77bbaba382 | non (contient integration ancienne) | |
| c2-pilot-p3 | cc7e048099 | **contient 6f5dac7f27** | |
| c2-recette-an | a256184cca | non (contient integration de261a0c5d) | **corrige R1 et zeit.test (↓)** |
| c2-zugang-c1 | 2d20470384 (pas de PRÊT lu) | non | |
| c2-pilot-validierung | e70ee156d4 (pas de PRÊT ; migration 506100 ANNULÉE) | non | à ne pas prendre en l'état |
| c2-solveur / c2-solveur-schnell / c2-perf | fb0329a48d / 059a6eb9b8 / b233e7a9f3 | non | lot « vitesse » du compte 1 (LIVRAISON (b2)) |
| c2-einstellen-a / -b | ca8427420b / 1fe7773c69 | non | exclues (lot EINSTELLUNG du compte 1) |

### Manquantes — documents ou bancs seuls (sans effet sur l'app)

c2-getestet 2bd66f277b, c2-besoins 6416bc0060 (patchs), c2-livraison 6d358f42dd, c2-relecture-c1-pose-l 5bc46b40ed,
c2-relecture-c1-pose-m 339e7515dd, c2-relecture-migrations-m 92e63d7935, c2-relecture-pose-n 0697a99276, c2-403-scan 62c3588f92,
c2-relecture-planspiel 8d21596ce2, c2-langue-patches 1e6f1b0605 (pas de PRÊT lu).

---

## (b) Banc « tout allumé » rejoué sur l'essai

Banc : `src/modules/v2/ansicht/__tests__/c2-recette-pose-n-1219-chromium.test.jsx` (copie du banc c2-recette-an @ a256184cca,
+ `_c2-recette-an-namen.js` identique). Carte : **38 clés c2 présentes** (une par fiche `docs/schalter/*-1219.md` de l'essai) +
prérequis (clés d'écran V2 1217/1218, `zwilling:ein_zustand_1213`, `zwilling:q2_konzept_1213`, `concept:v2_pilot_1218`) +
**les 31 clés de la pose m** (liste `POSE_M`, fiches ajoutées entre d454b85b13 et 2a5c88e806), toutes à « an ».
7 hôtes (Lage, Terrain · Leitung, Wochenplan, Vergleich, Krise, Pilot, Terrain · MA) × 390/1440 × clair/sombre × chefin /
einsatzleiter / mitarbeiter.

Résultat : **26/26 en UTC et en Europe/Berlin** (`--maxWorkers=1`, grep `failed|skipped|:: *$` vide), avec les 3 rouges de
l'essai ci-dessous inscrits comme CONSTATS (`BEKANNT`) : chacun a son test qui prouve qu'il est encore là. Avec `C2_ROUGE=1`
le filtre est coupé : les 9 tests d'hôte touchés redeviennent rouges (vérifié, UTC).

Contrôles verts sur tout le reste :
- 0 erreur de page, 0 console.error ;
- profil mitarbeiter (Terrain · MA, Pilot) : aucun autre nom, aucune zone de direction ; aucune ville, aucun motif d'absence,
  aucun montant de paie sur aucun écran ;
- 0 requête réseau ;
- 390 px : aucune page plus large que l'écran (seuls les tableaux de R3).

### Rouges de l'essai (b)

| # | hôte | ce qu'on voit | cause (fichier:ligne) | branche fautive | correctif |
|---|---|---|---|---|---|
| R1 | Wochenplan (3 profils) | « Bezugszeit … (Europe/Berlin) » : identifiant anglais, et « Berlin » lu comme une ville | `src/modules/v2/zeit/genau.js` + `ansicht/zeit/V2ZeitBand.jsx` (écran Zeit, c2-ecran-zeit) | compte 2 — correctif sur **c2-recette-an 8d813bc928** (« (Berliner Zeit) »), absent de l'essai | fusionner c2-recette-an |
| R2 | Lage (3 profils) | « Ausführung nicht gemessen · **Nachweise 0 Std.** · Freigabe nicht gelesen » : 0 sans dénominateur ; le même écran dit dans la Tafel « Nachweis im Zeitraum nicht gelesen · nicht gemessen » | `src/modules/v2/ansicht/lagekopf/LageKopfDetails.jsx:17` (ligne sans `data-gemessen`) ← `lagekopf/modell.js:31` `folgeText` (maillon 5 de kette7 rendu tel quel) | **pose m, compte 1** (concept:v2_lage_kopf_details_1218) | donner le dénominateur (« 0 Std. von N Std. ») ou marquer la mesure `data-gemessen="ja"`, et accorder avec la Tafel (lecture « nicht gelesen ») |
| R3 | Vergleich (3 profils, 390 px) | 2 tableaux plus larges que l'écran : « Baustelle · Kennung · heute (einzeln…) » 416 px et « ohne Verstärkung · mit Verstärkung » 357 px + marges | `src/modules/v2/ansicht/tranchevgl/TrancheVergleich.jsx:20` et `:30` (tables dans `.v2e-scroll` : défilement interne, la page ne déborde pas) | **pose m, compte 1** (QUELLEN K4 9b206245ab, concept:v2_vergleich_tranche_1218) | au téléphone, tableau empilé (une carte par Baustelle) au lieu de 4–5 colonnes |

---

## (c) Bancs de garde sur l'essai (UTC et Europe/Berlin, chaque fichier seul, --maxWorkers=1)

| banc / script | UTC | Berlin | cause si rouge | branche fautive |
|---|---|---|---|---|
| v2/__tests__/keine-paie | 322/322 | 322/322 | — (chatEreignis corrigé par c2-relecture 9e4af07e67) | — |
| lib/wache1-jede-tabelle-sagt-ihre-klasse | 9/9 | 9/9 | — | — |
| tagesbericht/vertretung-pglite (NACH) | 24/24 | 24/24 | — | — |
| v2/zeit/zeit.test (V2_HOSTS) | **1 rouge** /33 | **1 rouge** /33 | hôte `src/hooks/useC2Quellen.js → kanal/chatEreignis.js` et `→ kanal/einmal.js` non déclarés (zeit.test.js, test « AUS = l'app identique ») | compte 2 — correctif sur **c2-recette-an 8ac46e10ac + 41b2789459**, absent |
| design.klassen-existieren | **1 rouge** /8 | **1 rouge** /8 | 12 classes `ps-liste-*` / `pl-*` de `planspiel1215/liste/ListeInhalt.jsx` et `PlanspielListe.jsx` : `liste/stil.js` non lu par la garde | compte 1, P H6 (4c6e7dec13) — déjà dans POSE-N-ESSAI §3b |
| c2-paie `graphe.mjs --check` (base pose-1217-l) | rc 1 : 186 chaînes, **1 fautive, pas c2** | — | `src/__tests__/vitesse-1218/week-einsaetze-gemerkt.test.js → src/lib/woche.js` (import direct, banc de la pose m) | compte 1 (SELBST vitesse, pose m) ; base pose-1218-m : **rc 0, 0 fautive** |
| c2-fichen `pruefen.mjs --check` | rc 1 : 38 fiches, **4 manques** | — | Rückweg incomplet : audit-18-20, maxalter, population (« App identisch »), ressource-rueckkehr (« was in der Datenbank bleibt ») | compte 2 — correctifs sur **c2-integration 4b0bf31525 + 6f5dac7f27**, absents |
| c2-langue `pruefen.mjs --check` | rc 1 : 108 fichiers, **2 fautes** | — | `ansicht/lage/V2LageVoll.jsx:84` guillemets « » ; `v2/pilot/profilSchalter.js:85` guillemets "an" | compte 2 — correctif sur **c2-langue 6697356a37**, absent |

Bancs du §3b de B relancés (pour l'état à jour) :

| banc | UTC | Berlin | cause | branche fautive |
|---|---|---|---|---|
| chiffres-einsatz-1215 | **2 rouges** /20 | **2 rouges** /20 | `src/hooks/useC2Quellen.js` épinglé : 144 lignes au lieu de 143, ligne AUS changée | compte 2 (c2-chat-ereignis cc0e8ad3db + c2-relecture) — **aucun correctif sur origin** |
| m2-t12/t12-etat-cible-pglite | **1 rouge** /6 | **1 rouge** /6 | `docs/schalter/ETAT-CIBLE.json` sans `read_from\|zwilling:chat_ereignis_1219` (lu par 20261219503600) | compte 2 (c2-chat-ereignis) — **aucun correctif sur origin** (aucune branche c2 n'a l'entrée) |
| v2/pilot/pilot-173-174 | **2 rouges** /17 | **2 rouges** /17 | ① liste des fiches concept-v2-* ≠ SCHLUESSEL de `pilot/plan.js` ; ② le banc affirme encore l'absence de `v2_pilot_anhalten` dans signalPlan.js (posé par B2) | compte 2 (c2-pilot) — **aucun correctif sur origin** |
| chiffres-einsatz-1215/paie-code-temoin | 2/2 | 2/2 | — | — |

Le build factice n'a pas été refait : cette branche n'ajoute qu'un banc et un document (rien n'entre dans dist).

## (d) Fichiers générés

`node scripts/zwilling-fichen-index.mjs` et `node scripts/messung-schalter-manifest.mjs` (pas d'option `--check`) relancés sur
l'essai : **aucune différence** (`git status` propre). fichenIndex.json et schalterManifest.json sont à jour.

---

## (e) À AJOUTER ou REMPLACER dans l'essai (ordre conseillé)

1. **Remplacer** c2-integration périmée (593303e9fd / 7b1bbf2281) par **c2-integration @ 6f5dac7f27** — ou directement
   **c2-pilot-p3 @ cc7e048099**, qui la contient. Apporte : audit-10-4 f66f78b5fa, fristen-fragil, audit-reste, zwilling-reel,
   inverse-reel, zwilling-graphe, pilot-branche, ziel-haus, langue, paie-garde, fiches au format. Fait verdir c2-fichen et c2-langue.
2. **Ajouter c2-recette-an @ a256184cca** : fait verdir R1 (écran Zeit) et zeit.test (hôtes useC2Quellen → chatEreignis/einmal).
3. **Ajouter c2-bestaetigung-verantwortlich @ ed3e45d052** (et non 4b0bdb5411, retenue pour zone krise).
4. Ajouter c2-168-appelant 9b3f90e410, c2-audit-12 2dec4196a6, c2-kontinuitaet-experte 552a36ae5a, c2-abwaegung-rang 77bbaba382.
5. Compte 2 doit encore livrer (rien sur origin) : épingle useC2Quellen.js à 143 lignes (voie C22), entrée ETAT-CIBLE
   `read_from|zwilling:chat_ereignis_1219`, banc pilot-173-174 (SCHLUESSEL + inversion l.160).
6. Hors pose n (inchangé) : solveur / solveur-schnell / perf (lot vitesse), einstellen-a/b (EINSTELLUNG), pilot-validierung (migration annulée).
7. Après fusion : régénérer fichenIndex / schalterManifest / REGISTRE ; relancer ce banc (`c2-recette-pose-n-1219-chromium`) :
   R1 doit disparaître (retirer alors sa ligne de `BEKANNT`), R2 et R3 restent tant que le compte 1 n'a pas corrigé.

## BESOIN COMPTE 1

- Fusionner dans l'essai : c2-integration 6f5dac7f27 (ou c2-pilot-p3 cc7e048099), c2-recette-an a256184cca,
  c2-bestaetigung-verantwortlich ed3e45d052, c2-168-appelant, c2-audit-12, c2-kontinuitaet-experte, c2-abwaegung-rang.
- R2 : `ansicht/lagekopf/LageKopfDetails.jsx:17` / `lagekopf/modell.js:31` — « Nachweise 0 Std. » sans dénominateur,
  contraire à la Tafel (« nicht gelesen ») ; propriétaire de concept:v2_lage_kopf_details_1218.
- R3 : `ansicht/tranchevgl/TrancheVergleich.jsx:20,30` — tableaux 416 px à 390 px ; QUELLEN K4 (concept:v2_vergleich_tranche_1218).
- design.klassen : P H6 (liste/stil.js à lire par la garde).
- c2-paie (base pose l) : `src/__tests__/vitesse-1218/week-einsaetze-gemerkt.test.js` importe directement `src/lib/woche.js`
  (banc de la pose m) — à voir avec SELBST ; aucune chaîne c2 fautive.
