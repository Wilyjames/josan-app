# AUDIT « nicht gelesen / nicht gemessen ≠ 0 » — écrans V2 et intérieurs du Planspiel (QUELLEN, 18.12.2026)

Généré par `node scripts/quellen-1218/null-statt-0.mjs` : chaque composant exporté rendu en SSR SANS AUCUNE source lue, toutes
les clés « an » (sauf paie), pour 16 profils (BUERO + mitarbeiter). 768 rendus.
Un « 0 » (avec ou sans unité) rendu alors qu'aucune source n'est lue est un DÉFAUT présumé (à relire : un compteur de choses
réellement comptées dans un exemple fixe n'en est pas un) ; « h » au lieu de « Std. » est un défaut d'unité.

| fichier | composant | art | valeur | contexte | profils | propriétaire |
|---|---|---|---|---|---|---|
| `src/modules/planspiel1215/lesen/innen/ansicht/profil.jsx` | ProfilTeile | 0 ohne Quelle | `0` | 0 | alle | PLANSPIEL-3 |
| `src/modules/v2/ansicht/lage/V2LageVoll.jsx` | LageVollAnsicht | 0 ohne Quelle | `0` | 0 · Prognose | alle | V2-TERRAIN LOT |
| `src/modules/v2/ansicht/lage/V2LageVoll.jsx` | LageVollAnsicht | 0 ohne Quelle | `0` | 0 | alle | V2-TERRAIN LOT |
| `src/modules/v2/ansicht/lage/V2LageVoll.jsx` | LageVollAnsicht | 0 ohne Quelle | `0 Einsätze` | 0 Einsätze | alle | V2-TERRAIN LOT |
| `src/modules/v2/ansicht/lage/V2LageVoll.jsx` | V2LageVoll | 0 ohne Quelle | `0` | 0 · Prognose | alle | V2-TERRAIN LOT |
| `src/modules/v2/ansicht/lage/V2LageVoll.jsx` | V2LageVoll | 0 ohne Quelle | `0` | 0 | alle | V2-TERRAIN LOT |
| `src/modules/v2/ansicht/lage/V2LageVoll.jsx` | V2LageVoll | 0 ohne Quelle | `0 Einsätze` | 0 Einsätze | alle | V2-TERRAIN LOT |
| `src/modules/v2/ansicht/mz/V2MeinZwilling.jsx` | V2MeinZwilling | 0 ohne Quelle | `0` | 0 | alle | V2-MZ WIP |
| `src/modules/v2/ansicht/mz/V2MeinZwilling.jsx` | V2MeinZwilling | 0 ohne Quelle | `0 Einsätze` | Geprüft: 0 Einsätze dieser Woche für kein Profil. | alle | V2-MZ WIP |
| `src/modules/v2/ansicht/ueberwachung/V2Ueberwachung.jsx` | UeberwachungAnsicht | 0 ohne Quelle | `0` | · 0 am Server · | alle | V2-TERRAIN R8 |
| `src/modules/v2/ansicht/ueberwachung/V2Ueberwachung.jsx` | V2Ueberwachung | 0 ohne Quelle | `0` | · 0 am Server · | alle | V2-TERRAIN R8 |

## Non rendus sans props (4) — à couvrir par leurs bancs

| fichier | composant | raison |
|---|---|---|
| `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx` | V2TerrainMa | Cannot read properties of undefined (reading 'length') |
| `src/modules/v2/ansicht/warum/DossierWarum.jsx` | DossierWarum | Cannot read properties of undefined (reading 'bedarf') |
| `src/modules/planspiel1215/lesen/innen/ansicht/baustelle.jsx` | SchichtKarte | Cannot read properties of undefined (reading 'von') |
| `src/modules/planspiel1215/lesen/innen/ansicht/mitarbeiter.jsx` | MitarbeiterWoche | Cannot read properties of undefined (reading 'schichten') |
