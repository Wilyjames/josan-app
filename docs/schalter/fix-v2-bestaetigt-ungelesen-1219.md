# fix:v2_bestaetigt_ungelesen_1219 — V2 · Lage : „bestätigt“ nur, wenn die Bestätigungen gelesen sind (I161b, compte 2)

**Clé** : `read_from["fix:v2_bestaetigt_ungelesen_1219"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_echte_daten_1217` AN.
Lue par le client seulement (`src/modules/v2/ansicht/quote/quoteEcht.js`, `bestaetigtUngelesenAn`).

**Profil** : alle Profile, die die V2-Lage sehen (Geschäftsführung, Büro, Disposition) — statt „68,5 von 68,5 Std. bestätigt · 100 %“ steht „Bestätigung nicht gelesen“, solange die Bestätigungen nicht geladen sind.

**Empfehlung: an** — en même temps que `concept:v2_echte_daten_1217` : sans elle, une vraie semaine dont la porte de confirmation
n'est pas chargée affiche 100 % confirmé (faux vert, constat I161 du 19.12).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** La clé ne lit ni la paie ni les projets : elle ne regarde que le RÉSULTAT
« porte de confirmation chargée » déposé par l'app (appTor), jamais `lib/woche.js`.

## Ce que fait la clé (avec echte_daten AN)
- Constat : la Lage (V2LageKopf.jsx:22, V2LageVoll.jsx:36/:145) lit le maillon 3 de `leitstandRechnen` → `ketteVoll`
  (kette.js:120 `bestaetigt = geplant && !e.unbestaetigt`, Einsätze de `weekEinsaetze`, import kette.js:21 depuis
  `lib/woche.js`, non ouvert). Porte de confirmation non chargée (`bestaetigungsTorLesen()` = null) → aucune Schicht
  « unbestaetigt » → 68,5 von 68,5 Std., 100 % ; porte chargée et vide → 0 Std.
- Correctif : tant que l'app n'a pas déposé `bestaetigungsTorGeladen: true` (appTor, à côté de `setBestaetigungsTor`,
  bestaetigung/repository.js:163), le maillon 3 devient « nicht gelesen » : phrase « Bestätigung nicht gelesen », quote
  « nicht gelesen », « davon fällig » non lu.
- Pose : code du compte 1 (V2LageKopf.jsx, V2LageVoll.jsx, bestaetigung/repository.js) — patch
  `docs/plan-1217/compte2/besoins/I161b/01-lage-bestaetigt-ungelesen.patch`.

## Valeurs par défaut
Aucune valeur à régler : un interrupteur (la clé ET `concept:v2_echte_daten_1217`) et un résultat déposé par l'app.

## Rückweg

**Rückweg** : remettre la clé à « aus » (`read_from["fix:v2_bestaetigt_ungelesen_1219"] = "aus"`) : `ohneUngeleseneBestaetigung` et
`kopfOhneUngeleseneBestaetigung` rendent l'objet reçu (même référence) → la Lage est identique, à l'octet. Rien n'est écrit en base,
aucune migration : rien à défaire. Retrait complet : supprimer `src/modules/v2/ansicht/quote/` et défaire le patch C1.

Banc : `src/__tests__/c2-i161b-1219/bestaetigt-ungelesen-1219.test.jsx` (UTC et Berlin ; `I161B_STRENG=1` avec le patch posé).
