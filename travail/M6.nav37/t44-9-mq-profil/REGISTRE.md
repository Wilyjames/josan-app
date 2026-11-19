# T44.9 — écran mort MQ_PROFIL · zones jamais affichées + visuel du vrai écran

M6.nav37 · 19.11.2026 · courses vers 00:15Z–00:45Z.
Code : e27d61b295 (prod hf/1129l), worktree local. Build LOCAL, serveur LOCAL, monde du banc INVENTÉ (welt.mjs + `daten.mjs` : 1 panne, 1 demande de véhicule, 1 problème FG, 1 Handfahrt future pour le MA du banc). Ni le staging ni la prod n'ont été ouverts. Clés `VITE_SUPABASE_*` bidon.
Profil : mitarbeiter. 390 px (téléphone) et 1280 px, clair.
Captures : HORS dépôt (`/home/user/nav-mq/bilder*`, conteneur éphémère), md5 dans `captures-hors-depot.md5`. Aucun PNG dans le dépôt ni le bus.

## Cartes
- AUS = carte prod 958 `prod-attendu-lotFA-1936-01-CTRL.json` (md5 516c6ad99518). `ma:profil_p57a`, `ma:startpunkt_meldung`, `ma:meine_meldungen`, `fahrgemeinschaft:handfahrten_ma` y sont déjà `an` ; les trois secondes clés `_profil` sont ABSENTES.
- AN = 958 + `ma:startpunkt_meldung_profil`, `ma:meine_meldungen_profil`, `fahrgemeinschaft:handfahrten_ma_profil` (961). Course du correctif : + `ma:profil_pw_hinweis_1119` (962).

## 1. Zones mortes (`zones.mjs`, résultat `zones-e27d.json`)
Méthode : les jetons visibles (data-anker, data-testid, titres `Sec`, textes `tt("…")`) de chaque zone non montée, cherchés dans tout le code vivant (src hors App.jsx + App.jsx hors zones mortes).
| zone | lignes App.jsx | pourquoi morte | jetons absents du vivant |
|---|---|---|---|
| Z1 MaProfil | 21562–21865 | MQ_PROFIL=true | 6 (petits textes : « Stunden gesamt/unbekannt », bascule clair/sombre, phrase Dispositions-Profil, phrase tutoriel) — tous ont un équivalent dans ProfilMaquette ; rien de fonctionnel |
| Z2 MaFahrzeugPanel (partie `sichtbar`) | 20428–20489 | sichtbar = profil && !MQ_PROFIL (le panneau reste monté pour le scan QR) | 4 (ancre `ma-fz-tuev`, 3 textes de la demande de véhicule) — le TÜV et la demande existent dans sFz sous d'autres mots |
| Z3 MaUnterkunftPanel | 20087–20178 | MQ_PROFIL=true | 1 (sous-titre) |
| Z4 MaFahrgemeinschaftPanel | 20184–20337 | MQ_PROFIL=true | 0 — tout est porté (FZ-08 b, FZ-09) |
| Z6 MaStunden | 21221–21379 | MQ2.stunden=true | 10 — **le bloc « BESTÄTIGTE BÜROTAGE » (`ma-buerotage`) n'existe NULLE PART dans le vivant = P60 (b), fiche 45/P60b, pas encore porté** ; le reste (Urlaub & Stundenkonto) a son équivalent dans Stunden.jsx |
| Z8 AntragModal, branches krank/gespraech/sonstige/vorschuss | 22031–22064 | MQ_EINR.antrag=true (C2) | 13 textes d'aide de l'ancien modal ; le C2 a les siens. Hors MQ_PROFIL. urlaub/tausch restent vivants |
Seul manque fonctionnel : **P60 (b) Bürotage** (déjà au plan, train 45, après la preuve R9 sur `state:buero`).

## 2. Le vrai écran, AUS contre AN (`mesures.json`)
| point | AUS (prod) | AN (+3 `_profil`) | verdict |
|---|---|---|---|
| P60 (a) cloche Startpunkt | écriture `app_state_eigen_schreiben` seule, **0 cloche** | écriture + `glocke_unveraendert_lesen` + `glocke_senden`, **2 avis** | conforme, 390 et 1280 |
| P64 + FZ-08 (a) « Meine Meldungen » Fahrzeug | absent | présent sous « MEIN FAHRZEUG » : la panne (gemeldet) et la demande (offen) du MA, lecture seule | conforme |
| FZ-08 (b) « Meine Meldungen » FG | absent | présent sous « MEINE FAHRGEMEINSCHAFT » : son problème (offen) | conforme |
| FZ-09 Handfahrten | « Aktuell bist du in keiner bestätigten Fahrgemeinschaft. » | la Handfahrt de demain, « du fährst », Abfahrt + Treffpunkt | conforme (rôle conducteur ; boutons einsteigen/aussteigen non joués : pas de trajet passager dans le monde) |
| P57 A ⑥ « Änderung melden » | (clé déjà AN en prod) ouvre le C2 « Sonstiger Antrag » pré-rempli « Änderung meiner Stammdaten (…) : » | idem | conforme, 390 et 1280 |
| P57 A ② / I5 photo | fichier illisible → « Foto konnte nicht verarbeitet werden » ; refus d'écriture SIMULÉ (403 42501) → « Dafür fehlt deinem Profil das nötige Recht … » | idem | conforme : les deux cas sont distincts |
| P57 A ④ mot de passe | 422 weak_password SIMULÉ → « Das Passwort ist zu schwach — … », jamais l'anglais brut | idem | conforme |
| Débordement horizontal | non | non | — |
| HTTP ≥ 400 | `GET notifications` 400 (limite du double PostgREST, identique AUS/AN) | idem | bruit du banc |

## 3. Défauts trouvés dans l'écran vivant
1. **Aide du mot de passe fausse** (390 et 1280) : « Mindestens 6 Zeichen » alors que l'écran refuse < 10 (savePassword, AuthGate, neuesPasswort.js MINDESTLAENGE=10). Texte hérité de l'écran mort. → **CORRIGÉ** sur `m6/t44-mq-profil-1119` @8668b9f4d3 (depuis e27d61b295), clé `ma:profil_pw_hinweis_1119` livrée AUS ; AN vérifié au rendu : « Mindestens 10 Zeichen. Ändert dein Login-Passwort. » à 390 et 1280.
2. (hors MQ_PROFIL, non corrigé) C2 « Sonstiger Antrag » à 390 : le texte pré-rempli de « Änderung melden » est coupé à mi-ligne, car le champ ne grandit pas. Ça reste lisible au défilement. À juger par M6 (écrivain du C2).

## 4. Banc de la branche
- `src/__tests__/t44-mq-profil/pw-hinweis-10.test.js` : ROUGE 5/5 sur e27d61b295, VERT 5/5 sur la branche.
- Banc ciblé (152 audit-* + design/profil/passwort/t44/k3-ma-dokumente/b9/ab11/fz09/w1i3 = 472 fichiers) : 471 verts, 2888 tests verts. 1 rouge : `profils-1111/verw-c-sondes.rouge.test.js`, une garde d'environnement (« pas de dist construit AVANT vitest (SONDES_DIST) »), sans lien avec le diff.
- La suite complète ne finit pas en 40 min dans ce conteneur (coupée) : non jugée.
- ESLint sur les 3 fichiers : 0 erreur neuve ; `saveFile` inutilisé (ProfilMaquette:26) existe déjà sur e27d61b295.
- 0 PNG, 0 trailer, 4 fichiers (profilHilfen.js, ProfilMaquette.jsx, docs/schalter/ma-profil-pw-hinweis-1119.md, le banc).
