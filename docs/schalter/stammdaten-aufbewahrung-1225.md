# `stammdaten:aufbewahrung_1225` — Stammdaten : les durées de conservation se lisent

**Clé** : `read_from["stammdaten:aufbewahrung_1225"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune écriture.

**Pourquoi** : demande du Chef, 25.12. : aucune fonction sans écran. `src/lib/aufbewahrung.js` (01.10.2026) savait dire combien de temps une pièce du Datencenter est gardée ; aucun écran ne le montrait.

| Avant | AN |
|---|---|
| Rien | une ligne « Aufbewahrungsfristen » tout en bas de Stammdaten, fermée ; ouverte : chaque sorte de pièce du Datencenter avec sa durée, ou « Keine Frist festgelegt » |

Aucune durée n'est inventée : tant que le Chef n'en a fixé aucune, chaque ligne le dit. La carte dit aussi que rien ne s'efface de soi-même, et que ce qui sort du Papierkorb après 30 jours reste dans l'archive (`papierkorb_verfallen`).

**Écrans** : Stammdaten, tout en bas.

**Rückweg** : `update public.app_config set value = value - 'stammdaten:aufbewahrung_1225' where key = 'read_from';`

**Banc** : `src/modules/stammdaten/__tests__/aufbewahrung-1225.test.jsx`.

## Valeurs par défaut
Aucune valeur à régler. Les durées manquent : c'est au Chef de les fixer.

**Empfehlung: an**
