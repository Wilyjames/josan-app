# projektierung:fa_abschnitt1

- **Carte** : `read_from` (app_config), valeur `"an"`. Absente = éteinte. Dépend de `projektierung:modul`.
- **Lecteur** : `faAbschnitt1An()` — `src/modules/projektierung/schalter.js`. Pas de lecteur serveur.
- **AN** : l'écran et le PDF « Abschnitt 1 · Auf- und Abbau Feste Absperrung » (`FaAbschnitt1.jsx`, `faAbschnitt1.js`, `faAbschnitt1Pdf.js`).
- **AUS** : ni écran ni carte.
- **Clés voisines** : `projektierung:fa_nur_abschnitt1` (FA sans Projektierung), `projektierung:fa_telefon_merken`,
  `projektierung:abschnitt1_unterschrift` (nom, téléphone, e-mail et date tapés dans l'app).

## Valeurs proposées — des propositions, pas des valeurs fixes

Ordre du propriétaire, 20.11.2026 : « Rien ne doit être fermé, tout doit être ouvert et réglable par l'usager de
l'application » — ces valeurs dépendent de la situation. (Le QCM du 19.11 les avait d'abord retenues comme valeurs de
départ ; le propriétaire a précisé le lendemain qu'aucune n'est figée.) L'app les pré-remplit, l'usager les change ; sous la
clé `projektierung:abschnitt1_offen`, chaque ligne est directement un champ de saisie.

| Ligne de l'Abschnitt 1 | Valeur proposée | Dans le code |
|---|---|---|
| Arbeitsgleis (voie de la Feste Absperrung) | la voie où le plan d'origine fixe la Feste Absperrung | `faGleise()`, `vorschlaege()` |
| Gleichzeitig anwesende Beschäftigte | 6 | `vorschlaege()` |
| Fin de la durée (1.4) | fin du plan d'origine + 5 jours | `FA1_ABBAU_TAGE` |

- **Banc** : `src/modules/projektierung/__tests__/faAbschnitt1.test.js`.
- **Retour en arrière** : retirer la clé.
- **Depuis le 20.11.2026** : avec la clé `projektierung:abschnitt1_offen` allumée, plus aucune valeur de la maison pour la durée, les Beschäftigte, la 1.2 Lf, l'Arbeitsbreite Lf et la longueur des points : la valeur vient du document chargé, sinon le champ reste vide et l'usager le remplit. Voir `projektierung-abschnitt1-offen.md`.
