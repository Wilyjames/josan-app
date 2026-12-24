# `zwilling:ruhe_1224` — la ville calme

**État livré : AUS** (JUMEAU-1, 24.12.2026, ordre du Chef de 14:32 ; direction : `docs/plan-1217/planspiel-direkt-1223/prets/ZWILLING-RUHE-1224.md`). Lue par le client seul ; aucune migration, aucun droit changé.

- **AUS** : la ville « Digitaler Zwilling » d'aujourd'hui, au pixel près.
- **AN** : l'app l'envoie avec chaque lecture, la dernière gardée comprise (`host/buehne.js`, `ZUSATZ.ruhe`) ; éteinte, elle s'éteint donc aussi sur la ville gardée. La page met la classe `ruhe` sur `<html>` (`seite/ruhe.js`) et ses styles calmes s'appliquent (`seite/stil-zz9-ruhe.css` à l'ordinateur ; le téléphone a ses propres fichiers). À l'ouverture : les neuf questions en une ligne de mots, les noms des lieux au survol, trois cas à droite puis « Alle n Fälle ».
- Rien n'est retiré : chaque fonction reste à deux clics au plus. Entête, menu, navigation de l'app et droits : intouchés.

**Retour** : `aus`. **Bancs** : `src/modules/planspielFassung/direkt/__tests__/ruhe-schalter-1224.test.js`, `src/modules/planspielFassung/host/__tests__/host.test.js`.
