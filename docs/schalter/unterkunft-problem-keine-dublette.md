# unterkunft:problem_keine_dublette

- **Clé** : `app_config.read_from["unterkunft:problem_keine_dublette"]` — allumée : `"an"`. Absente ou autre valeur : AUS.
- **Lecteur** : `src/modules/unterkunft/repository.js` (`PROBLEM_KEINE_DUBLETTE_SCHALTER`, UK-10, 14.11.2026). Client seul.
- **État** : absente en prod (relevé du 17.11.2026).
- Ne joue que si `unterkunft:problem_fall` est éteinte (sous cette autre clé, le signalement devient un cas et
  ne s'empile déjà plus).

## AUS (défaut)
Deux clics, ou deux personnes qui décrivent la même panne d'une Unterkunft, posent deux fois les trois cloches
identiques.

## AN
Avant de sonner, la porte LIT la boîte : tant que la cloche identique y est encore, elle n'en pose pas une
seconde. Le problème traité et sa cloche retirée, le signaler de nouveau est un acte neuf, et il sonne.
Une lecture qui échoue ne fait taire personne : on sonne.

## Banc
`src/modules/unterkunft/__tests__/uk10-ohne-monat-und-ohne-dublette.test.js`.

## Retour arrière
Retirer la valeur.

**Profil** : Sichtbar für: nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20053` (`MaUnterkunftPanel`).
