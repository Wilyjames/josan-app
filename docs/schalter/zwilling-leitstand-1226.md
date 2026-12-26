# `zwilling:leitstand_1226` — le Zwilling, poste de pilotage

**État livré : AUS** (ordre du Chef du 26.12.2026, vers 11:35 ; concept et partage : `docs/plan-1217/compte4/reprise-1224/ZWILLING-LEITSTAND-1226.md`). Une seule clé pour toutes les parties (A à G). Lue par le client seul ; aucune migration, aucun droit changé.

- **AUS** : la page d'avant, au pixel près.
- **AN** : `host/buehne.js` envoie `ZUSATZ.leitstand1226` avec chaque lecture, la dernière gardée comprise. La page le lit une fois : `LEIT.an` (`seite/ruhe-grund.js`), et `<html>` porte la classe `leit` pour les styles.
  - **D · la carte** (JUMEAU-1, `seite/leitstand-karte.js`) : seuls les lieux touchés par une affaire ouverte portent leur nom ; les autres gardent leur signe et donnent leur nom à l'appui, au survol, au clavier ou de près. L'affaire choisie montre son chemin.
  - Les autres parties ajoutent leur ligne ici.

**Droits** : la page ne montre que ce que la lecture du profil contient déjà.

**Retour** : `aus`. **Bancs** : `src/modules/planspielFassung/direkt/__tests__/leitstand-schalter-1226.test.js`, `host.test.js`.
