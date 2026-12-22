# planspiel:wenn_eins_montag_1222 — Planspiel « Wenn? » : le lundi 05:40 → 05:52 rejoué par un vrai calcul, et ce qui n'est pas calculé (C2-PS-WENN-EINS P4, 22.12.2026)

**Clé** : `read_from["planspiel:wenn_eins_montag_1222"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/wennEins1222.js` (`montagAn`), appelée par `host/wennSimulation1221.js`. Module chargé par
`import()` à l'ouverture de l'onglet : `host/WennEinsMontag1222.jsx`, calcul et semaine inventée `host/wennEinsMontag1222.js`.

**Retour / Rückweg** : « aus » ou absente → l'onglet sans ce bas de page, à l'octet ; module jamais chargé. Retrait complet : supprimer
les deux fichiers et leurs appels (commentés « P4 ») dans `wennSimulation1221.js`, `WennEins1222.jsx`, `wennEinsModell1222.js`.

**Pourquoi** : test d'acceptation du concept 1213, ch. 16. Jusqu'ici c'était un récit de six cases, sans calcul. Et le Chef demande :
« Est-ce que toutes les simulations sont bonnes ? » : l'écran dit donc aussi ce que la simulation ne sait pas.

**Dépend de** : `planspiel:wenn_eins_1222` (AUS : cette clé ne fait rien).

## Ce que fait la clé AN

- Tout en bas de l'onglet, tant qu'aucun événement réel n'est choisi : « Ein Montagmorgen, 05:40 bis 05:52 », marqué « Übungswelt ·
  Personen und Baustellen erfunden ». Six pas, montrés aussi dans la ville.
- Les heures du récit viennent du concept ; les états, noms proposés, Std. et lits sortent du moteur. À 05:52, la semaine est relue avec
  le remplaçant : le retour à « bereit » est un verdict recalculé (contre-épreuve au banc).
- « Was hier nicht gerechnet wird » : onze lignes, toujours visibles sur demande.

## Limites (dites)

- Le « oui » du remplaçant, la notification et la réécriture du lit sont posés par le récit, pas exécutés par l'app.
- Le récit ne contient pas de véhicule (le permis se juge avec un outil que l'app dépose au démarrage).

## Empfehlung

**Empfehlung: an** — lecture seule, semaine inventée séparée des vraies données.

## Bancs

`src/modules/planspiel1215/host/__tests__/wenn-eins-montag-1222.test.jsx`. Captures : `scripts/planspiel-wenn-eins-1222/wenn-cap.mjs
--nur=montag --schluessel=planspiel:wenn_eins_1222,planspiel:wenn_eins_montag_1222` (données inventées).
