# projektierung:lf_abschnitt1

- **Carte** : `read_from` (app_config), valeur `"an"`. Absente = éteinte. Dépend de `projektierung:modul`.
- **Lecteur** : `lfAbschnitt1An()` — `src/modules/projektierung/schalter.js`. Pas de lecteur serveur.
- **AN** :
  - l'outil « Lf ohne Sicherungsplan » et la fonction Lf d'un dossier deviennent l'Abschnitt 1 « Auf- und Abbau Lf-Signale »,
    rempli depuis la Betra ou le Formbogen 819.1305 (`LfAbschnitt1.jsx`, `lfAbschnitt1.js`) ;
  - la Betra se lit avec les signaux Lf de sa 3.1.1 (`betraLfLesen.js`) ;
  - un plan qui EST un « Auf- und Abbau Lf-Signale » ne demande aucune Projektierung.
- **AUS** : la Betra, les écrans Lf et le dossier restent ceux d'avant (calcul de la Lf-Signalisierung).

## Valeurs proposées — des propositions, pas des valeurs fixes

Ordre du propriétaire, 20.11.2026 : « Rien ne doit être fermé, tout doit être ouvert et réglable par l'usager de
l'application » — ces valeurs dépendent de la situation. (Le QCM du 19.11 les avait d'abord retenues comme valeurs de
départ ; le propriétaire a précisé le lendemain qu'aucune n'est figée.) L'app les pré-remplit, l'usager les change ; sous la
clé `projektierung:abschnitt1_offen`, chaque ligne est directement un champ de saisie.

| Ligne de l'Abschnitt 1 | Valeur proposée | Dans le code |
|---|---|---|
| Durée (1.4) et validité | la Langsamfahrstelle, un jour avant et un jour après, de 00:00 à 00:00 | `LF1_RAND_TAGE` |
| Longueur d'un point | 10 m | `LF1_PUNKT_LAENGE_M` |
| 1.7 Weitere Angaben | le numéro de la Betra | `vorschlaege()` |
| Arbeitsbreite côté Feldseite | 1,50 m | `vorschlaege()` |
| 1.2 Art der Arbeiten | « Auf-, Abbau und Wartung Lf-Signale » | `LF1_ARBEITEN` |

- **Banc** : `src/modules/projektierung/__tests__/lfAbschnitt1.test.js`.
- **Retour en arrière** : retirer la clé.
- **Depuis le 20.11.2026** : avec la clé `projektierung:abschnitt1_offen` allumée, plus aucune valeur de la maison pour la durée, les Beschäftigte, la 1.2 Lf, l'Arbeitsbreite Lf et la longueur des points : la valeur vient du document chargé, sinon le champ reste vide et l'usager le remplit. Voir `projektierung-abschnitt1-offen.md`.
