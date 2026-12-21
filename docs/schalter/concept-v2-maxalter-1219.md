# concept:v2_maxalter_1219 — V2 · Gültigkeitsdauer der Quellen (maxAlter, concept 13.3 ; compte 2, F6 + C2-BESOINS)

**Clé** : `read_from["concept:v2_maxalter_1219"] = "an"` — livrée AUS (absente).
Lue par `src/modules/v2/anschluss/maxAlter.js` (`v2MaxAlterAn`, `maxAlterFuer`) ; passée à `quellenZeit` par
`src/modules/v2/anschluss/QuellenBand.jsx` (ligne existante complétée, sous `concept:v2_quellen_zeit_1218`).

**Profil** : Büro mit Planrecht (wer den Quellen-Streifen der V2 sieht: Geschäftsführung, Administrator, Disposition) — nur lesend; Mitarbeiter-Konten sehen den Streifen nicht.

**Empfehlung: an** — après la pose de la table (branche reprise/c2-maxalter-1219) et l'accord des propriétaires des sources. **À allumer AVEC `concept:v2_quellen_lesung_1219`** (K-RACCORDS-C1, raccord n° 45 remplacé par `anschluss/lesung.js`) : sans elle, une relecture réussie sans changement ne fait pas avancer l'heure de lecture et « veraltet » peut s'afficher à tort.

**Rückweg** : clé absente ou ≠ "an" → `maxAlterFuer()` rend `{}`, exactement l'argument d'avant (app identique) : aucune source « veraltet »,
le texte « Gültigkeitsdauer der Quellen nicht festgelegt » reste (banc `src/modules/v2/anschluss/__tests__/maxalter-band-1219.test.js`).
Aucune migration, aucune écriture.

## Valeurs par défaut posées (source : docs/v2-1216/quellen/MAXALTER.md, table générée maxalter.gen.json)
| Palier | maxAlter | Source |
|---|---|---|
| Handeln (Zwilling-Katalog) | 30 Min. | `zwillingRegler/conceptReste/frische.js:22` |
| Betrieb (Wochenplan, Abwesenheiten, Verfügbarkeit, Zuordnungen, Unterkünfte, Bewegungen, Vertretungsplan) | 24 Std. | `zwillingRegler/stundenKette.js:115` |
| Stamm (Stammdaten, Qualifikationen, Dokumente, Schulungen, Fahrzeuge, Führerscheine, Material) | 7 Tage | `v2/zeit/zeitachse.js:29` |

Signal : `quelle_veraltet` (patch 09, même clé) → le profil propriétaire de la source, digest.

**Lohn/Projekte : manuell, auf Wunsch des Chefs** — aucune source de paie ni de projet dans le registre ; rien n'est allumé ici.

## Sichtbar (Simulation C2-ALLUMAGE-REJEU, I133, 19.12.2026)

- **Bildschirme** (überall, wo der Quellen-Streifen `src/modules/v2/anschluss/QuellenBand.jsx` steht) : Lage (vollständig, `lage/V2LageVoll.jsx`),
  **Pilot** (`pilot/V2Pilot.jsx`), Tafel der Kennzahlen (`tafel/V2Tafel.jsx`), Ziel suchen auf dem echten Plan (`inverse/InverseEcht.jsx`), Terrain Leitung,
  Fortschritt und Echt-Ansicht.
- Simulation (Kopie, 19.12) : sichtbar auf **Pilot** (Geschäftsführung, Administrator) ; auf der Lage ohne echte Daten
  (`concept:v2_echte_daten_1217`) keine Änderung — erwartet.
