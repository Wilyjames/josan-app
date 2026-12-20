# fix:material_gsmr_1218

**Clé** : `read_from["fix:material_gsmr_1218"] = "an"` (AUS par défaut). C27 (18.12.2026), ordre de la Chefin :
le matériel écrit « GSM-R » (ou « Gsmr », « GMSR ») est l'article du Lager `std-gmsr` « Orange-GSMR », et l'import
Excel doit le reconnaître à l'avenir. Clé lue côté client seulement (`src/lib/materialGsmr1218.js`, appelée par
`materialSchluessel` dans `src/modules/material/materialName.js`). Aucune migration → pas d'entrée dans `ETAT-CIBLE.json`.

**Profil** : Büro-Profile mit Zugang zu Material / Lager: „GSM-R“ aus dem Plan wird dem Lagerartikel „Orange-GSMR“ zugeordnet. Rechte unverändert.

**Le défaut** : la clé de comparaison de « GSM-R », « Gsmr », « GMSR » est `gsmr` (sigles de la maison) ; celle de
« Orange-GSMR » est `orang gsmr` (le pluriel « -e » tombe). Depuis que l'article s'appelle « Orange-GSMR », un « GSM-R »
du plan ne se rattache plus (ni par la clé, ni par le début de la clé) : « Nicht im Lagerbestand ».

**AUS** (absente, ≠ « an », carte illisible) : la clé rendue telle quelle — l'app d'hier, à l'octet.

**AN** : la clé `orang gsmr` se range sous `gsmr` ; les deux côtés (le plan et l'article) passent par la même table.
« GSM-R », « Gsmr », « GMSR » se rattachent à « Orange-GSMR » s'il est le seul article de cette clé. Lu APRÈS le cache
des clés : basculer vaut au prochain appel.

**Les semaines déjà posées** (KW 50, 51, 52 en prod) : `scripts/dispo/material-rattacher.mjs` (même patron de sûreté que
`woche-ersetzen-tabellen.mjs` ; retour par `--wiederherstellen=<ts> --anwenden`).

**Bancs** : `src/__tests__/c27-material-rattacher-pglite.test.js` (6/6 UTC et Europe/Berlin).

**Paie** : aucun fichier de paie ouvert ni importé.

**Retour** : clé AUS (aucun état serveur).
