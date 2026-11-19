# projektierung:fa_abschnitt1

- **Carte** : `read_from` (app_config), valeur `"an"`. Absente = éteinte. Dépend de `projektierung:modul`.
- **Lecteur** : `faAbschnitt1An()` — `src/modules/projektierung/schalter.js`. Pas de lecteur serveur.
- **AN** : l'écran et le PDF « Abschnitt 1 · Auf- und Abbau Feste Absperrung » (`FaAbschnitt1.jsx`, `faAbschnitt1.js`, `faAbschnitt1Pdf.js`).
- **AUS** : ni écran ni carte.
- **Clés voisines** : `projektierung:fa_nur_abschnitt1` (FA sans Projektierung), `projektierung:fa_telefon_merken`,
  `projektierung:abschnitt1_unterschrift` (nom, téléphone, e-mail et date tapés dans l'app).

## Valeurs proposées — choix du propriétaire, QCM 19.11.2026, confirmé à M6

Comparées aux quatre plans « Auf- und Abbau Feste Absperrung » corrigés par la maison, qui ne s'accordent pas entre eux sur ces
trois points. Le propriétaire a tranché ; chaque valeur reste modifiable à l'écran (« Angaben ändern »).

| Ligne de l'Abschnitt 1 | Valeur proposée | Dans le code |
|---|---|---|
| Arbeitsgleis (voie de la Feste Absperrung) | la voie où le plan d'origine fixe la Feste Absperrung | `faGleise()`, `vorschlaege()` |
| Gleichzeitig anwesende Beschäftigte | 6 | `vorschlaege()` |
| Fin de la durée (1.4) | fin du plan d'origine + 5 jours | `FA1_ABBAU_TAGE` |

- **Banc** : `src/modules/projektierung/__tests__/faAbschnitt1.test.js`.
- **Retour en arrière** : retirer la clé.
