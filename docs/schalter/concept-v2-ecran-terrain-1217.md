# concept:v2_ecran_terrain_1217 — V2 · « Terrain et téléphone » (concept 10.5 ; trou T3 de C26 ; plan 1217, fenêtre V2-TERRAIN)

**Clé** : `read_from["concept:v2_ecran_terrain_1217"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/ansicht/terrain/schalter.js` (`terrainAn`). Trois hôtes, chacun par une ligne EXISTANTE complétée (voie C22) :
- `src/modules/ma-design/MaHeute.jsx` (Heute de l'app Mitarbeiter) : ligne `const held = …` → `v2TerrainHeld(…)` ;
- `src/modules/v2/ansicht/V2LageKopf.jsx` (Lage, haut V2) : ligne `return <Inhalt …/>` → `v2TerrainLeitungDazu(…)` (Leitstand.jsx reste à l'octet ; les cartes de la Lage demandent aussi concept:v2_ecran_lage_1217) ;
- `src/modules/v2/ansicht/planHost.jsx` (Wochenplan) : ligne du rendu → `v2TerrainLeitungDazu(…)`.

**Profil** : Mitarbeiter (Heute, `MaHeute.jsx`) für die eigenen Änderungen ; Leitung über die Hosts Lage (Geschäftsführung, Administrator) und Wochenplan (Ansicht „plan“).

**Rückweg** : clé absente ou ≠ "an" → les relais rendent l'élément de l'hôte LUI-MÊME (même objet) : rien monté, rien lu.

## Ce que fait la clé
- **Mitarbeiter** (Heute, sous l'en-tête) : « Was sich für dich geändert hat » — seulement ce qui change pour LUI (concept 1.3) :
  Schicht modifiée depuis sa confirmation, réponse attendue avant le début, réponse donnée sur une fassung dépassée, heure
  déplacée (confirmation gardée), réponse restée sur le téléphone (« wartet auf Senden », jamais verte). Une phrase, UNE action ;
  au plus 3, le reste « n weitere im Plan ». Jamais le motif d'autrui, jamais un coût (liste blanche). L'action OUVRE la Schicht
  dans le Plan (`q.onSchicht`, geste existant) : le circuit existant (bestaetigung) confirme ; la V2 ne crée aucune affectation.
  Vue empruntée (nurLesen) : rien.
- **Leitung en déplacement** (Lage, Wochenplan ; au téléphone, < 48rem) : « Heute auf den Baustellen » — les verdicts du jour en
  cartes, le plus grave d'abord, même id que la Lage (`useV2Verdikte`). Gestes existants : « Schichten prüfen » (Unbestätigt,
  là où l'hôte sait naviguer) et « In der Lage » / « Im Wochenplan » (déplie le même verdict dans la liste V2 de l'hôte).
  Motif privé d'une absence masqué (« Eine Person ist nicht verfügbar »), aucun montant.
- **États (10.7)** : hors ligne dit en texte avec la dernière lecture datée ; source non lue → « noch nicht vollständig geprüft »
  + « Erneut prüfen », jamais « rien ».

**Données** : `datenWahl` — `concept:v2_echte_daten_1217` AUS : copie inventée (bandeau « alle Daten erfunden ») ; AN :
Mitarbeiter = `useBestaetigung` (la même requête que le Plan, lecture seule), Leitung = verdicts réels de la semaine.

Aucun envoi de message ni de notification, aucune écriture, aucune migration. Paie : rien lu, rien écrit.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: an** — Allumage-Reihenfolge der V2-Bildschirme (… MZ, Terrain); nur mit concept:v2_echte_daten_1217 AN.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
