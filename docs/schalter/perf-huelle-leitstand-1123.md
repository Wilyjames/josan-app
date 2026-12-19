# `perf:huelle_leitstand_1123` — le Leitstand préchargé au démarrage entre dans la Hülle (interrupteur de BUILD)

M8.p6, nuit du 23.11.2026 (n°734, A.l-perf C1c de a/l-perf-1111 @3fadf21efd, réécrit sur T6 bc5ec4aa54).
Interrupteur de **build** lu par `scripts/lib/chunk-plan.mjs` (donc par `vite.config.js`) : aucune lecture
d'`app_config`, aucune ligne d'écran, aucune migration, aucune donnée.

## Le défaut (performance seulement)
En prod, `perf:start_nach_laden` est « an » : après « utilisable », `src/lib/kraftstoffVorladen.js` précharge
`KraftstoffLeitstand.jsx`. Ce module n'est pas dans `HUELLE_DAZU` : ce qu'il partage reste dans `geteilt-spaet`, et le
préchargement tire tout ce morceau (+ vendor), mesuré en novembre à ≈ 400 Ko gz pour un écran de 34 Ko gz. Les deux
autres écrans montés sans geste (ZentraleBand, DispoTeamLeiste) sont déjà dans la Hülle (PR-verw-l-03).

## Ce que fait l'interrupteur
| valeur au build | effet |
|---|---|
| **AUS** (défaut ; variable absente ou autre que `an`) | `HUELLE_DAZU` d'aujourd'hui, à l'identique : même découpage, mêmes morceaux |
| **AN** (`PERF_HUELLE_LEITSTAND_1123=an npm run build`) | `KraftstoffLeitstand.jsx` entre dans `HUELLE_DAZU` : son partagé va dans la Hülle (`geteilt`, mesuré +11 Ko gz une fois pour toutes) au lieu de faire tirer `geteilt-spaet` |

Allumer : bâtir avec `PERF_HUELLE_LEITSTAND_1123=an`. Éteindre : bâtir sans. Rien à faire côté base.

## Bancs
- `src/__tests__/m8-nuit-1123/huelle-leitstand.test.js` (6 cas) : ROUGE 2/6 sur bc5ec4aa54 → VERT 6/6 ; AUS (absente, `aus`, `ein`, `true`) = liste d'aujourd'hui.
- Voisins du découpage, AUS : k4-chunk-plan, r35-chunk-gruppen, zero-pr-ma-l-04, perf-c2-1114 c2-asset-grenze, audit2-serveur sw-borne : verts.
- Sous AN (vrai build rolldown) : le banc C1 de la branche d'origine (c1-huelle-ohne-geteilt-spaet, 2/4 rouge sur T6) 4/4, et les mêmes voisins verts, borne MAX_ASSETS comprise : 28/28.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: aus** — Build-Schalter, nicht über read_from; wird beim Build entschieden (Koordination), nicht in app_config.
- **Profil** : kein Bildschirm — Aufteilung der Build-Dateien; kein Profil sieht einen Unterschied.
- **Rückweg** : Build-Variable entfernen (oder ≠ « an ») und neu bauen — dieselbe Aufteilung wie vorher; nichts in der Datenbank.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
