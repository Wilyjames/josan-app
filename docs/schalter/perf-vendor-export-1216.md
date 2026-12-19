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

C3 (17.12) : sous AN, un second groupe du même nom, en DERNIER (priorité 3, après `faul-klein`), prend les modules
à la demande qui n'existent que pour ces bibliothèques (`lib/excel.js`, `lib/dokument/original/{index,checkliste,kontrolle,lnw,werkzeug,laden}.js`,
liste `VENDOR_EXPORT_MIT`) : leurs trois morceaux (`excel`, `original`, `laden`) deviennent un seul. Placés en dernier, ils ne
prennent que les restes : aucun module partagé ne quitte son morceau (essayé dans le 1er groupe, rolldown y entraînait
leurs dépendances et `vendor-export` entrait au démarrage). Sans ce groupe, AN donnait 141 assets, au-dessus de la borne.

Retour : retirer la variable / la ligne et rebâtir (dist redevient celui d'avant, octet pour octet). Rien à faire côté base.

## Mesures
Mesures C3 (17.12, pose 03b1782844 + C3 ; build de banc, toutes les adresses Supabase factices, 0 hôte de prod) :

| | AUS | AN |
|---|---|---|
| assets | 140 (= la pose, morceaux identiques) | **139** (marge 1) |
| démarrage + App, fermeture statique, gz | 3 838 268 | **3 502 602** (−335 666, −8,7 %) |
| `vendor` gz | 356 918 | 21 037 |
| `vendor-export` gz, à la demande | — | 351 019 + 15 435 (excel et originaux) |
| `vendor-export` dans la fermeture du démarrage | — | non |

AUS : dist identique à l'octet avant et après le second groupe (`diff -r`).
Mesures d'origine (16.12, autre base) : 139 → 140 assets, 3 826 269 → 3 491 257 o gz.

## Bancs
- `src/__tests__/fix-vitesse-1216/xlsx-zellen.test.js` : xlsxZellen = SheetJS sur une grille ; AUS = aucun groupe, plugin seul ; AN = groupe + redirection de registerV5.js seul ; second groupe en dernier, sans `tabelle.js`, `unterschriftFelder.js` ni `pdf.js`. UTC et Europe/Berlin.
- Voisins du découpage (k4-chunk-plan, r35-chunk-gruppen, q11-perf-1213, perf-c2-1114, t34-a-assets-37, l1b-faul-vorladen, audit2-perf, sw-borne) : verts sur le dist AN.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: aus** — Build-Schalter (« Restent AUS : clé de build »); Entscheidung beim Build.
- **Profil** : kein Bildschirm — Aufteilung der Build-Dateien; kein Profil sieht einen Unterschied.
- **Rückweg** : Build-Variable entfernen (oder ≠ « an ») und neu bauen — dieselbe Aufteilung wie vorher; nichts in der Datenbank.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
