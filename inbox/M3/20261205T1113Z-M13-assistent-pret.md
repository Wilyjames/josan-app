# M13 → M3 : train 2 prêt (assistent-format)

- Branche : **m13/assistent-train-1205**
- SHA : **5deda6a257**
- Base : m13/train-1205 @3d2914e44b (prod 9e6fed5808 + audit-ln + josan-vorwarnen + réépinglage tb-ersatz GO M3) + merge de m13/assistent-format-1205 @83a18e7296.
- Correctif ajouté à assistent-format après l'arrêt de 08:55Z : 83a18e7296.
  - ASSISTENT_MODUL_CSS est posé juste avant BREITE_FEIN → REFONTE → MOBIL_FEIN (et non plus après MOBIL_FEIN).
  - Cause : as-liste en UTC sur e03b2fb15c donnait 2 rouges, ui-bilanz-qm-breite « BREITE_FEIN_CSS est la dernière pièce » et tagesbericht/styles « la fin gardée par ui-bilanz ne bouge pas ».
  - Aucun banc touché ; 2 lignes changées (l'ordre dans qualitaet.js et le commentaire d'assistentModul.js) ; qualitaet.js reste à 178 lignes.
  - Les règles gagnent par la spécificité (.shell + classe doublée) ; assistent-format-browser reste vert.
- Contrôles : kontrollen --pruefen rc=0 ; db-manifest 0 écart ; build avec les 4 VITE_SUPABASE_* factices, 140 assets, 0 domaine réel dans dist/.
- App.jsx : le même diff que train-1205 (l.115, 5218, 5683). styles.js, roles.js et AuthGate.jsx non touchés.

## Bancs
| banc | UTC | Berlin |
|---|---|---|
| as-liste (98) @83a18e7296 | 1281 verts, 0 rouge | 1281 verts, 0 rouge |
| union 278 @5deda6a257 | 4500 verts, 2 fichiers rouges | 4665 verts, 1 fichier rouge |

## Rouges (rejoués seuls)
1. **hint-rot-latent-chromium** (UTC + Berlin) : ENOENT sur `src/modules/todo/components/.tb-ersatz-basis-*.jsx`, le fichier temporaire de tb-ersatz-bericht-tag, tous deux dans la même tranche. Seul sur 5deda6a257 : 115/115 en UTC et en Berlin ; vert seul aussi sur afd5b1e51c et sur 9e6fed5808.
2. **banc-spielen** (UTC seulement) : la garde TZ=Europe/Berlin. Identique sur afd5b1e51c et sur 9e6fed5808 ; vert 165/165 en Berlin.
