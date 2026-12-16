# `perf:vendor_export_1216` — xlsx et pdf-lib hors du démarrage (interrupteur de BUILD)

FIX-VITESSE, 16.12.2026 (audit 3 C1 ①, point 3 de la mission). Interrupteur de **build** lu par
`scripts/lib/chunk-plan.mjs` (donc par `vite.config.js`) : aucune lecture d'`app_config`, aucune ligne d'écran,
aucune migration, aucune donnée.

## Le défaut (performance seulement)
Le groupe `vendor` (node_modules partagés par ≥ 2 morceaux) contenait xlsx (≈ 1 Mo de source), pdf-lib, @pdf-lib/*
et pako : 356 333 octets gz, importés **statiquement par App**, donc téléchargés pendant l'écran de connexion
(préchargement AuthGate). Ces bibliothèques ne servent qu'à l'export Excel, à l'import du registre et aux PDF.
De plus, `modules/ln/registerV5.js`, du démarrage (erloesSchicht.js, ErloesSchirm.jsx, registerErsatz.js), importait
`xlsx` statiquement pour deux adresses de cellules (`utils.encode_cell`, `utils.decode_range`).

## Ce que fait l'interrupteur
| valeur au build | effet |
|---|---|
| **AUS** (défaut ; variable absente ou autre que `an`) | découpage d'aujourd'hui : dist **octet pour octet identique** (vérifié, `diff -r`) |
| **AN** (`VITE_PERF_VENDOR_EXPORT_1216=an` dans l'environnement du build, ou la ligne `"VITE_PERF_VENDOR_EXPORT_1216": "an"` dans `build-schalter.json`) | ① groupe `vendor-export` (xlsx, pdf-lib, @pdf-lib/*, pako) chargé seulement par les `import()` existants ; ② l'import `xlsx` de `registerV5.js` — de lui seul — est résolu vers `src/lib/xlsxZellen.js` (les deux fonctions recopiées de SheetJS 0.20.3) |

Éteindre : retirer la variable / la ligne et rebâtir. Rien à faire côté base.

## Mesures (build de banc, adresses Supabase factices, 0 hôte prod dans dist)
| | AUS | AN |
|---|---|---|
| assets | 139 | 140 (= MAX_ASSETS, marge nulle) |
| démarrage + App, fermeture statique, gz | 3 826 269 | **3 491 257** (−335 012, −8,8 %) |
| `vendor` gz | 356 333 | 20 996 (qrcode, fflate) |
| `vendor-export` gz | — | 350 475, à la demande |
| écran de connexion, octets décompressés jusqu'au repos (390, SW bloqué) | 16 017 909 | 15 096 732 |

## Bancs
- `src/__tests__/fix-vitesse-1216/xlsx-zellen.test.js` : xlsxZellen = SheetJS sur une grille ; AUS = aucun groupe, plugin seul ; AN = groupe + redirection de registerV5.js seul. UTC et Europe/Berlin.
- Voisins du découpage (k4-chunk-plan, r35-chunk-gruppen, q11-perf-1213, perf-c2-1114, t34-a-assets-37, l1b-faul-vorladen, audit2-perf, sw-borne) : verts sur le dist AN.
