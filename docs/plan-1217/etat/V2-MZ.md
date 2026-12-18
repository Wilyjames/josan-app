# État V2-MZ (plan 1217) — session_016ocQJbMfBHSM8ds3y5gbYd

Branche : reprise/v2-mz-1218 (depuis reprise/pose-1217-k @ 6fb9bc2b2b).
Mission : §10.4 « Mein digitaler Zwilling » pour le bureau (trou T2 de C26). Clé concept:v2_ecran_mz_1217 (AUS).

## Fait
- src/modules/v2/ansicht/mz/{schalter.js, modell.js, V2MeinZwilling.jsx} ; fiche docs/schalter/concept-v2-ecran-mz-1217.md ; fichenIndex régénéré.
- Modèle : REGELN par profil (15 profils ; UN profil agit par résultat ; verbes métier), limite utile = début de Schicht,
  ≤ 3 en tête + urgentes, six blocs 10.4, Vertretung + retour (passationAnlegen/rueckkehr), motif privé filtré,
  raisons de personnel cachées hors planification. Mêmes ids que la Lage (copie) ; réel par datenWahl/echteVerdikte.
- Hôte : MeinZwilling.jsx, 268 lignes inchangées (l. 69 `ms2 = mzVorne(...)` complétée ; import sur l. 25).
- Tests : mz-1218.test.jsx 22/22 UTC+Berlin ; mz-1218-chromium.test.js 4/4 UTC+Berlin (hôte réel rendu avec la carte de clés prod).
- Captures : docs/v2-1217/mz/captures (20, 390/1280 clair/sombre).
- Build factice : 139 assets, 0 hôte.

## En cours
- Série voisine (144 fichiers : MeinZwilling, épingles, v2/ansicht, anschluss, zeit, design.klassen, vertretung-pglite…) UTC puis Berlin.

## À signaler
- Garde zeit.test.js « aucun fichier hors v2 n'importe v2 » : nouvel hôte src/modules/tagesbericht/components/MeinZwilling.jsx (à admettre par ROUGES).
