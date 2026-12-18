# État V2-MZ (plan 1217) — session_016ocQJbMfBHSM8ds3y5gbYd

Branche : reprise/v2-mz-1218 (depuis reprise/pose-1217-k @ 6fb9bc2b2b).
Mission : §10.4 « Mein digitaler Zwilling » pour le bureau (trou T2 de C26). Clé concept:v2_ecran_mz_1217 (AUS).

## Fait
- src/modules/v2/ansicht/mz/{schalter.js, modell.js, V2MeinZwilling.jsx} ; fiche docs/schalter/concept-v2-ecran-mz-1217.md ; fichenIndex régénéré.
- Modèle : REGELN par profil (15 profils ; UN profil agit par résultat ; verbes métier), limite utile = début de Schicht,
  ≤ 3 en tête + urgentes, six blocs 10.4, Vertretung + retour (passationAnlegen/rueckkehr), motif privé filtré,
  raisons de personnel cachées hors planification. Mêmes ids que la Lage (copie) ; réel par datenWahl/echteVerdikte.
- Hôte : MeinZwilling.jsx, 268 lignes inchangées (l. 69 `ms2 = mzVorne(...)` complétée ; import sur l. 25).
- Tests : mz-1218.test.jsx 23/23 UTC+Berlin ; mz-1218-chromium.test.js 4/4 UTC+Berlin (hôte réel tagesbericht/index.js rendu avec la carte de clés prod) — sha 77344881e0.
- Captures : docs/v2-1217/mz/captures (20, 390/1280 clair/sombre).
- Build factice : 139 assets, 0 hôte.

## LOT 2 PRÊT (demande COORD 18.12 ~17:13)
- §10.2 « Wo werde ich gebraucht? » monté au-dessus du bloc MZ : `mzLibell` + `libellDazu` de V2-TERRAIN (clé concept:v2_libellen_1218, AUS : rien).
  eigene = les actions du bloc ; liste commune comptée à part, passée par l'hôte (tagesbericht/index.js : gemeinsamOffen + file unique) — v2/ansicht n'importe ni zustand ni backendFlag.
- Branche : pose-1217-k 13661f917b fusionnée (fichenIndex régénéré) ; commit 4b1bd12d3f. mz 27/27 + Chromium 4/4 UTC+Berlin. Build 142, 0 hôte.
- Chromium : depuis la pose k, verlauf.js → pontHoerer → import("./pont.js") empêche l'IIFE de rolldown ; mon banc remplace pont.js par un module vide (clé vernetzung:pont_1218 non posée).
- Série 237 fichiers : UTC FINIE — 0 rouge nouveau. Rouges hérités (aussi sur la pose k) : chiffres-einsatz-1215, classeur-ops, zeit.test, les 14 pglite tagesbericht (migration 201400), garde-lecteurs planspiel (2/6, rouge sur 13661f917b : wasWaere → … → pontHoerer → pont.js → supabase ; signalé à COORD). « skipped » légitimes : app-pruefung-1215 (9+1), parcours-complet (44+1), fichiers verts. Berlin FINIE — les mêmes 20 fichiers qu'en UTC (18 rouges hérités + 2 skipped légitimes), 0 rouge nouveau.

## Réponse COORD (1) : les 14 « skipped » du LOT 1 = ROUGES cachés (beforeAll : migration 20261217201400, netz_motor_stufen absente) — hérités, transmis.

## À signaler
- Garde zeit.test.js « aucun fichier hors v2 n'importe v2 » : nouvel hôte src/modules/tagesbericht/index.js (relais mz/host.jsx) (à admettre par ROUGES).

## Série voisine (code 77344881e0, 236 fichiers, un à la fois, --maxWorkers=1)
- UTC : 222 verts, 14 « skipped » (pglite tagesbericht, sautés par conception), 3 rouges hérités.
- Berlin : 222 verts, 14 « skipped », les mêmes 3 rouges hérités.
- Rouges hérités (rouges aussi sur pose-1217-k @ 6fb9bc2b2b) : chiffres-einsatz-1215 (1/20 : fichiers lohn du LOT 54), zeit.test.js (1/33 : garde des hôtes → admettre tagesbericht/index.js), classeur-ops (1/11 : migration 20261217201400, netz_motor_stufen absente) → ROUGES.
- Build factice : 139 assets, 0 hôte. Aucune migration. Paie : rien lu, rien écrit.

## LOT 1 PRÊT
