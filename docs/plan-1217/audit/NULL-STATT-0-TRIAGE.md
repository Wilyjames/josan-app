# Tri de l'audit « nicht gelesen / nicht gemessen ≠ 0 » (QUELLEN, 18.12.2026)

Constats bruts : `NULL-STATT-0.md`, généré par `node scripts/quellen-1218/null-statt-0.mjs` (base pose-1218-m cea0b203ea).
Il y a 768 rendus SSR (48 composants × 16 profils : les 15 BUERO de signalPlan + mitarbeiter), sans aucune source lue, toutes les clés « an » sauf paie.
Aucun « h » au lieu de « Std. » trouvé.

## Corrigé ici (fichier QUELLEN, sous la clé déjà AUS concept:v2_lage_kopf_details_1218)

| fichier | avant | après |
|---|---|---|
| `ansicht/lagekopf/LageKopfDetails.jsx` (`quellenPruefenDazu`, option `gelesen`) et `ansicht/lage/V2LageVoll.jsx` (ligne du complément L1, déjà QUELLEN) | Lage non lue → « Quellen prüfen · 0 » | « Quellen prüfen · nicht gelesen ». La Lage compte comme lue si elle est une copie ou si `quellen.Wochenplan === "gelesen"`. Lue et rien à vérifier : le vrai 0 reste. Banc : `lage-kopf-details-1218` (cas ajouté). |

## Aux propriétaires (non corrigé : hors de mes fichiers)

| priorité | fichier | profils | constat | propriétaire | correction proposée |
|---|---|---|---|---|---|
| **1 — plantage** | `ansicht/terrain/V2TerrainMa.jsx:109-115` (`MaEcht`) | Mitarbeiter (MaHeute) | avec `concept:v2_echte_daten_1217` AN, `sicht = datenWahl({...})` reçoit l'enveloppe `{ daten, echt, grund }` et non la vue. `TerrainMaKarte` lit `sicht.meldungen.length` → TypeError, l'écran « Heute » du Mitarbeiter plante. Reproduit avec seulement echte_daten et ecran_terrain AN. Le banc terrain-1218 ne rend jamais `MaEcht`. | V2-TERRAIN | `}).daten, [w0, …]` ligne 115 (comme V2LageVoll l.149 et la ligne 93 du même fichier) + un banc qui rend `V2TerrainMa` clé echte AN |
| 2 | `ansicht/lage/V2LageVoll.jsx` (`LageVollAnsicht`, `V2LageVoll`) | tous | Lage non lue : compteur « 0 · Prognose » (`liste.gesamt`), compteurs de groupe « 0 » (bereit/fragil/blockiert), Zeitleiste « 0 Einsätze » | V2-TERRAIN | quand la source de la Lage n'est pas lue (`!q.kopie && q.quellen.Wochenplan !== "gelesen"`) : « nicht gelesen » au lieu du nombre |
| 3 | `ansicht/mz/V2MeinZwilling.jsx` | tous | « Geprüft: 0 Einsätze dieser Woche für kein Profil. » et un « 0 » isolé, sans source lue | V2-MZ | « nicht gelesen » quand la semaine n'est pas lue |
| 4 | `planspiel1215/lesen/innen/ansicht/profil.jsx` (`ProfilTeile`) | tous | « Meine Abläufe 0 », « Beteiligt 0 » quand `innen.ablaeufe` n'est pas lu (le fichier a déjà `anzahlText` → « nicht gelesen » pour les autres lignes) | PLANSPIEL-3 | `anzahl={anzahlText(A.eigen)}` / `anzahlText(A.beteiligt)` |
| à vérifier | `ansicht/ueberwachung/V2Ueberwachung.jsx` | tous | « · 0 am Server · » par Bereich | V2-TERRAIN R8 | probablement un compteur de l'inventaire du code (pas une source) : à confirmer ; si c'est l'état serveur non lu → « nicht gelesen » |

## Non rendus sans props (couverts par leurs bancs)

`warum/DossierWarum.jsx` (DossierWarum : `bedarf`), `planspiel1215/lesen/innen/ansicht/baustelle.jsx` (SchichtKarte),
`planspiel1215/lesen/innen/ansicht/mitarbeiter.jsx` (MitarbeiterWoche) : ce sont des éléments dont l'hôte donne toujours les données.
`terrain/V2TerrainMa.jsx` : voir la priorité 1.
