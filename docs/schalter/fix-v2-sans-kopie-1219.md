# fix:v2_sans_kopie_1219 — V2 · echte Daten AN : nie die Kopie, sondern „nicht gelesen“ (I159, C2-SANS-KOPIE)

**Clé** : `read_from["fix:v2_sans_kopie_1219"] = "an"` — AUS par défaut (absente), client seulement. Elle n'agit qu'avec
`concept:v2_echte_daten_1217` AN (clé AUS : la copie EST l'écran, avec son bandeau « alle Daten erfunden » — inchangé).
Lue par `src/modules/v2/ansicht/ohnekopie/schalter.js` (`ohneKopieAn`). **Empfehlung: an** — en même temps que
`concept:v2_echte_daten_1217` (règle C1 du 19.12 : aucun écran V2 sur données réelles ne retombe sur la Kopie).

**Profil** : alle Profile mit V2-Bildschirmen (Büro, Disponent, Geschäftsführung, Mitarbeiter) — jedes Profil sieht nur „nicht gelesen“ statt der erfundenen Übung.

**Rückweg** : clé absente ou ≠ "an" → chaque ligne complétée rend l'élément d'hier, même objet : l'App est identique, à
l'octet (banc `src/__tests__/c2-aus-octet-global-1219`, clé c2 AUS). Rien n'est écrit ni lu en base : aucune donnée, aucune
migration, rien à défaire.

## Ce que fait la clé (avec echte_daten AN)
- **Vergleich · Gewissheit und Abwägung** (`choix/Choix.jsx`, `mitChoix`) : l'Übung fictive (« C annehmen, A und B halten »)
  n'est plus montée ; une carte « nicht gelesen » la remplace (`ohnekopie/NichtGelesen.jsx`).
- **Vergleich · Strategie GF** (`inverse/InverseEcht.jsx`, `mitInverseEcht`, appelé par `mitStrategie`) : l'Übung « Auftrag N » et ses Übungsannahmen
  (128 Std., Schulung 2 Wochen…) ne sont plus le repli de « Strategie · echter Plan » non lu : « nicht gelesen ».
- **Lage · Tafel** (`tafel/V2Tafel.jsx`) : une lecture réelle qui casse donne une Tafel vide (« nicht gelesen ») au lieu des
  verdicts de la copie 17.2.
- Code du compte 1 (patchs `docs/plan-1217/compte2/besoins/sans-kopie/`, même clé) : Lage (`useV2Verdikte`), Lage complète
  (`V2LageVoll`), Stadt (couche A · B · C erfundene, retirée), Szenarien (Übung → « nicht gelesen »).

Lohn/Projekte : manuell, auf Wunsch des Chefs — la clé ne touche ni la paie ni les projets (aucun montant, aucun Auftrag réel).

## Valeurs par défaut
Aucune valeur à régler : un interrupteur (`ohneKopieAn` = la clé ET `v2EchteDatenAn`, `ohnekopie/schalter.js` l.13-15).

## Preuve
`src/__tests__/c2-sans-kopie-1219/sans-kopie-1219.test.js` (Chromium, sans réseau) : echte_daten AN + données réelles
vides (D), remplies (E), lecture cassée (F) ; 3 profils × 18 scènes × 390/1280. Rapport : `docs/plan-1217/compte2/audit/SANS-KOPIE.md`.
