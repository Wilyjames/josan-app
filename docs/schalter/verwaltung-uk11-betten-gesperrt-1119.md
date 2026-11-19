# `verwaltung:uk11_betten_gesperrt_1119` — le départ d'un MA compte les lits gardés (UK-11, côté Verwaltung)

**État livré : AUS.** Reprise 19.11.2026 (audit M6) de la part Verwaltung d'UK-11 du train 41 (`fa6e9e4230`,
5 remplacements, jamais posée), sur la tête prod `90f504f2bb`. La part Unterkunft est déjà en prod :
`unterkunft/repository.js#mitarbeiterEntfernt` rend `gesperrt` (lits d'un mois clos qu'elle refuse de libérer)
et sonne la cloche.

| | Compte rendu et journal de `verwaltungRepository.mitarbeiterEntfernt` |
|---|---|
| **AUS** (absente, autre valeur, carte illisible) | comme aujourd'hui : pas de champ `bettenGesperrt`. |
| **AN** | le compte rendu et le journal (`details`) portent `bettenGesperrt` (le nombre de lits gardés), y compris à zéro. |

Ce qui ne change pas : aucune écriture neuve, aucun lit libéré de plus ou de moins ; seul le compte rendu dit le chiffre.

## Fichiers
- `src/modules/verwaltung/uk11BettenGesperrt.js` (neuf) — la clé.
- `src/modules/verwaltung/repository.js` — `mitarbeiterEntfernt` : le chiffre lu de l'Unterkunft, rendu sous AN (lignes inchangées en nombre).

## Banc
`src/modules/verwaltung/__tests__/f-plan-01-uk11-1119.test.js` — clé ; AUS = compte rendu d'aujourd'hui ; AN = `bettenGesperrt: 0` présent.

## Allumage / retour
`read_from["verwaltung:uk11_betten_gesperrt_1119"] = "an"` ; retour : retirer la clé. Aucune migration, aucune donnée.
