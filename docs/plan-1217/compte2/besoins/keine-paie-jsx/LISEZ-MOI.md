# besoins/keine-paie-jsx — 01 (I135 KEINE-PAIE-JSX-TETE, compte 2 → compte 1)

Les sorties vers la paie qui restent sur la tête de `reprise/pose-1218-n-essai` (@82b71f3272) viennent du **compte 1**. Les chemins de
paie sont cités par leur NOM seulement, aucun n'a été ouvert (aide `_reinheitJsx.js` : reconnaissance par chemin).

## 1. Chaînes exactes (tête 82b71f3272) et commit qui les a fait entrer
| écran | maillon v2 → hors v2 | chaîne jusqu'à la paie | entré par | compte |
|---|---|---|---|---|
| V2Pilot.jsx (et pilotHost.jsx) | V2Pilot.jsx → lib/fixProfileSicht1216.js | → lib/roles.js → lib/lohnKontoProfile.js | 65c8c61db6 C2-PILOT lot 13 | **c2** — coupé : `reprise/c2-seul-keine-paie-jsx-1219` |
| V2Pilot.jsx (et pilotHost.jsx) | V2Pilot.jsx → lib/rechte.js | → lib/lohnKontoProfile.js | 84f6d80e52 REPRISE A31 | C1 |
| V2Ausfuehrung.jsx, V2Zweiter.jsx | zweiterStand.js → lib/rechte.js | → lib/lohnKontoProfile.js | be1e8b1155 REPRISE A32 | C1 |
| V2Ausfuehrung.jsx, V2Zweiter.jsx | zweiterStand.js → lib/fixProfileSicht1216.js | → lib/roles.js → lib/lohnKontoProfile.js | be1e8b1155 REPRISE A32 | C1 |
| EntscheidungAnlegen.jsx | → lib/rechte.js | → lib/lohnKontoProfile.js | 0bc4298ac0 REPRISE A2 | C1 |
| EntscheidungAnlegen.jsx | → lib/vernetzung/ausfuehren.js ; → supabase.js | → supabase.js → data/backendFlag.js → lib/lohnEntscheide1111.js (T2) | 0bc4298ac0 A2 | C1 |
| EntscheidungAnlegen.jsx | → modules/zwillingRegler/freigabe1216.js | → data/backendFlag.js → lib/lohnEntscheide1111.js (T2) | 31f5500351 A44 | C1 |
| EntscheidungAnlegen.jsx | → modules/zwillingRegler/stand.js | → data/backendFlag.js → lib/lohnEntscheide1111.js (T2) | df327dbc57 A63 | C1 |
| V2Ausfuehrung.jsx | (déjà dans QUELLEN_C1) ausfuehren.js, freigabe1216.js, stand.js, supabase.js | → … → lib/lohnEntscheide1111.js (T2) | antérieur | C1 (inchangé) |

## 2. Le patch `01-rechteKarte.patch` (s'applique sur `reprise/c2-seul-keine-paie-jsx-1219` @d5fd5ad957 ; 8 fichiers, +31 −17)
- `src/lib/rechteKarte.js` (nouveau, AUCUN import) : lecteur pur `hatRecht(name, drole, fallback)` ; `rechte.js` pose SON `hatRecht`
  à son chargement (une ligne en BAS de `rechte.js`, dont les lignes du haut sont citées par numéro). Même modèle que
  `akteurKarte.js` / `verlauf.js`. Dans l'app : `src/legacy/App.jsx` importe `lib/rechte.js` statiquement → lecteur posé avant tout
  rendu, même fonction, mêmes arguments (le nombre d'arguments est conservé : les défauts de hatRecht jouent), même réponse.
  Sans lecteur (module chargé seul) : `false` = droit absent (le côté sûr).
- `V2Pilot.jsx`, `zweiterStand.js`, `EntscheidungAnlegen.jsx` : `hatRecht` lu par `lib/rechteKarte.js` ; `zweiterStand.js` :
  `meineProfile` par le voisin pur `ansicht/pilot/meineProfileRein.js` (I40, égalité prouvée par son banc).
- Clés : aucune touchée ; AUS = même rendu (les écrans calculent les mêmes droits).
- Bancs mis à jour par la règle de leurs cliquets (les listes ne font que rétrécir) :
  - `v2/__tests__/keine-paie.test.js` : V2Pilot.jsx, pilotHost.jsx, V2Zweiter.jsx retirés de ROUGE_JSX_19_12 (ils n'atteignent plus
    la paie : le banc l'EXIGE) ; et le rouge préexistant `ansicht/zweiter/zweiterStand.js` (règle dure .js) tombe.
  - `v2/__tests__/keine-paie-jsx-1219.test.js` : C1_NEU et C1_OFFEN vidées (les it.fails deviennent rouges sans cela : prouvé) ;
    EntscheidungAnlegen.jsx entre dans QUELLEN_C1 — **décision du compte 1, justifiée** : fichier créé par le compte 1 après le relevé
    (A2/A44/A63) ; ses sorties restantes passent TOUTES par le tuyau T2 déjà compté (même cas que V2Ausfuehrung.jsx) et tombent avec
    la coupe de T2 à sa source (data/backendFlag.js). Si C1 préfère couper, `entscheidungDazu` reçoit déjà `recht` et `buero` en
    paramètres : la même injection est possible pour la porte et `supabase`.
  - `ansicht/pilot/__tests__/a31-pilot-daten-1219.test.jsx` : + `import "lib/rechte.js"` (comme l'app) — sans lui le lecteur n'est
    pas posé dans ce banc (5 rouges « expected +0 to be 1 »), avec lui 20/20.

## 3. Preuve (arbre jetable = tête 82b71f3272 + d5fd5ad957 + 01 ; chaque banc seul, --maxWorkers=1, UTC ET Berlin)
Bascule prouvée : la version c2 du banc keine-paie-jsx (sans 01) sur l'arbre patché → 5 ROUGES (C1_OFFEN guéris + garde C1_NEU) ;
d'où la mise à jour du banc DANS 01.

| banc | tête 82b71f3272 | tête + c2 d5fd5ad957 + patch |
|---|---|---|
| `src/lib/__tests__/b4-rechte-rt-kanalstatus.test.js` | OK 1 passed (1) | OK 1 passed (1) |
| `src/lib/__tests__/b4-rechte-rt-wieder-lesen.test.js` | OK 4 passed (4) | OK 4 passed (4) |
| `src/lib/__tests__/k3-ln-mittel-planfolger-netz.test.js` | OK 7 passed (7) | OK 7 passed (7) |
| `src/lib/__tests__/r34-rechte-einmal-beim-start.test.js` | OK 1 passed (1) | OK 1 passed (1) |
| `src/lib/__tests__/r34-rechte-seiten-parallel.test.js` | OK 3 passed (3) | OK 3 passed (3) |
| `src/lib/__tests__/rechte-katalog-einmal.test.js` | OK 4 passed (4) | OK 4 passed (4) |
| `src/lib/__tests__/sim5-qm-nachfassen-pointer-sans-ordonner.test.js` | OK 12 passed (12) | OK 12 passed (12) |
| `src/lib/__tests__/w4-rechte-helper.test.js` | OK 7 passed (7) | OK 7 passed (7) |
| `src/lib/dokument/__tests__/l-revue-b-geburt-liest-den-katalog-hoechstens-einmal.test.js` | OK 3 passed (3) | OK 3 passed (3) |
| `src/lib/vernetzung/__tests__/stufe-v1.test.js` | OK 24 passed (24) | OK 24 passed (24) |
| `src/lib/vernetzung/__tests__/wirkung-plan-reprise.test.js` | OK 9 passed (9) | OK 9 passed (9) |
| `src/lib/vernetzung/__tests__/wirkung-verw-reprise.test.js` | OK 6 passed (6) | OK 6 passed (6) |
| `src/modules/antraege/__tests__/agenten-szenario-s19-recht-entzogen-lohnwoche.test.js` | OK 15 passed (15) | OK 15 passed (15) |
| `src/modules/audit/__tests__/q1-q4-zugaenge-und-massnahme.test.js` | OK 18 passed (18) | OK 18 passed (18) |
| `src/modules/audit/__tests__/qm2-der-schirm-des-registers.test.jsx` | OK 18 passed (18) | OK 18 passed (18) |
| `src/modules/dokumentation/__tests__/r33-doku-schwellen-recht-pglite.test.js` | OK 4 passed (4) | OK 4 passed (4) |
| `src/modules/lohn/__tests__/agenten-bauB-lohn-freigabe.test.js` | OK 31 passed (31) | OK 31 passed (31) |
| `src/modules/lohn/__tests__/azk-monatsentscheid.test.js` | OK 23 passed (23) | OK 23 passed (23) |
| `src/modules/lohn/__tests__/pruefassistent.erreichbar.test.js` | OK 5 passed (5) | OK 5 passed (5) |
| `src/modules/planspiel1215/__tests__/rechte-matrix/rechte-matrix-1215.test.js` | OK 16 passed (16) | OK 16 passed (16) |
| `src/modules/planspiel1215/host/__tests__/montagen-browser-1218.test.js` | OK 5 passed (5) | OK 5 passed (5) |
| `src/modules/planspiel1215/host/__tests__/zeit-browser-1218.test.js` | OK 5 passed (5) | OK 5 passed (5) |
| `src/modules/rechte/__tests__/modc-1208-je-konto.test.jsx` | OK 5 passed (5) | OK 5 passed (5) |
| `src/modules/tagesbericht/__tests__/hotfix-profil-1213-transversal-pglite.test.js` | ROUGE 1 failed | 20 passed (21) | ROUGE 1 failed | 20 passed (21) |
| `src/modules/v2/__tests__/keine-paie-jsx-1219.test.js` | ROUGE 14 failed | 56 passed | 6 expected fail (76) (version I40 e319c59dc6) | OK 73 passed | 5 expected fail (78) |
| `src/modules/v2/__tests__/keine-paie.test.js` | ROUGE 1 failed | 436 passed (437) | OK 438 passed (438) |
| `src/modules/v2/__tests__/rechte-c2-ecrans-1219.test.jsx` | OK 15 passed (15) | OK 15 passed (15) |
| `src/modules/v2/ansicht/__tests__/c2-maquette-nutzen.test.jsx` | ROUGE 8 failed | 2 passed (10) | ROUGE 8 failed | 2 passed (10) |
| `src/modules/v2/ansicht/__tests__/c2-maquette-pilot.test.jsx` | ROUGE 4 failed | 2 passed (6) | ROUGE 4 failed | 2 passed (6) |
| `src/modules/v2/ansicht/__tests__/c2-zugang-1219-chromium.test.jsx` | ROUGE 4 failed | 15 passed (19) | ROUGE 4 failed | 15 passed (19) |
| `src/modules/v2/ansicht/ausfuehrung/__tests__/audit-19.test.jsx` | OK 4 passed (4) | OK 4 passed (4) |
| `src/modules/v2/ansicht/ausfuehrung/__tests__/audit-g3-messung.test.jsx` | OK 5 passed (5) | OK 5 passed (5) |
| `src/modules/v2/ansicht/ausfuehrung/__tests__/ausfuehrung-audit19-1218-chromium.test.js` | OK 2 passed (2) | OK 2 passed (2) |
| `src/modules/v2/ansicht/ausfuehrung/__tests__/ausfuehrung-e.test.jsx` | OK 10 passed (10) | OK 10 passed (10) |
| `src/modules/v2/ansicht/ausfuehrung/__tests__/signale-sicht.test.jsx` | OK 3 passed (3) | OK 3 passed (3) |
| `src/modules/v2/ansicht/entscheidung/__tests__/entscheidung-anlegen-a2-chromium.test.js` | OK 2 passed (2) | OK 2 passed (2) |
| `src/modules/v2/ansicht/entscheidung/__tests__/entscheidung-anlegen-a2.test.jsx` | OK 11 passed (11) | OK 11 passed (11) |
| `src/modules/v2/ansicht/entscheidung/__tests__/entscheidung-garde-a44.test.jsx` | OK 14 passed (14) | OK 14 passed (14) |
| `src/modules/v2/ansicht/inverse/__tests__/strategie-profile-1219.test.jsx` | OK 4 passed (4) | OK 4 passed (4) |
| `src/modules/v2/ansicht/nutzen/__tests__/ecran-nutzen-1219.test.jsx` | OK 14 passed (14) | OK 14 passed (14) |
| `src/modules/v2/ansicht/pilot/__tests__/a31-pilot-daten-1219.test.jsx` | OK 20 passed (20) | OK 20 passed (20) |
| `src/modules/v2/ansicht/pilot/__tests__/meine-profile-rein-1219.test.js` | absent | OK 3 passed (3) |
| `src/modules/v2/ansicht/pilot/__tests__/pilot-ecran-1219.test.jsx` | OK 21 passed (21) | OK 21 passed (21) |
| `src/modules/v2/ansicht/pilot/__tests__/pilot-karte-neu-1219.test.jsx` | OK 2 passed (2) | OK 2 passed (2) |
| `src/modules/v2/ansicht/zugangc1/__tests__/zugang-c1-1219-chromium.test.js` | OK 9 passed (9) | OK 9 passed (9) |
| `src/modules/v2/ansicht/zweiter/__tests__/a32-zweiter-1219-chromium.test.js` | OK 2 passed (2) | OK 2 passed (2) |
| `src/modules/v2/ansicht/zweiter/__tests__/a32-zweiter-1219.test.jsx` | OK 17 passed (17) | OK 17 passed (17) |
| `src/modules/v2/dossier/__tests__/a63-buero-regel-1219.test.js` | OK 9 passed (9) | OK 9 passed (9) |
| `src/modules/v2/dossier/__tests__/k1-zweiter.test.js` | OK 5 passed (5) | OK 5 passed (5) |
| `src/modules/v2/dossier/__tests__/speicher-r6.test.js` | OK 10 passed (10) | OK 10 passed (10) |
| `src/modules/v2/kern/__tests__/app-tor-a61-1219.test.jsx` | OK 4 passed (4) | OK 4 passed (4) |
| `src/modules/v2/pilot/__tests__/pilot-profil-1219.test.js` | OK 27 passed (27) | OK 27 passed (27) |
| `src/modules/v2/vergleich/__tests__/vergleich-r11-1219.test.js` | OK 10 passed (10) | OK 10 passed (10) |
| `src/modules/v2/zeit/__tests__/zeit.test.js` | OK 33 passed (33) | OK 33 passed (33) |

Rouges restants, IDENTIQUES sur la tête seule (préexistants, non causés) : `c2-maquette-nutzen` 8, `c2-maquette-pilot` 4,
`c2-zugang-1219-chromium` 4 (délais chromium de l'environnement), `hotfix-profil-1213-transversal-pglite` 1 — ce dernier liste les
fichiers clients NEUFS qui lisent `droles` (revue avant l'instantané) : 9 sur la tête (dont HeuteZuerst.jsx, fix403.js) ; la branche c2
y ajoute `ansicht/pilot/meineProfileRein.js` (copie exacte de fixProfileSicht1216#meineProfile, déjà dans l'instantané) — à inscrire
à la revue de ce banc (compte 1), garde non modifiée ici.
