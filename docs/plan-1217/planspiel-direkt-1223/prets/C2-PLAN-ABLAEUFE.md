# C2-PLAN-ABLAEUFE (ligne 8)

PRÊT · `ablaeufe`, `ablaufKatalog`, `ablaufBild` · c2/direkt-ablaeufe-1223 @ 0822ef566a9 · égalité 19/19 · 158 ms (38 + 0 + 120, sans `quellen`)

- **Livrent** : ABL, EXTRA (`ablaeufe`, remplace s4.js) ; K7, KH, S117, SP, K1216 (`ablaufKatalog`, remplace f/a6.js et f/a9.js) ; ABLAEUFE, KHN (`ablaufBild`, forme de `ablaeufe.json`).
- **f/p16.js** refait le calcul de s4.js : prendre ABL et EXTRA partout, il n'y a pas d'ABLNETZ ni d'EXTRANETZ.
- **Besoins** : Q, I, IQ (`quellen`).
- **Durée** : banc PGlite, catalogues déjà chargés par les scripts d'origine joués avant ; pas la prod.
- **Tests** : 13 nouveaux, avec ceux du socle 20/20 en UTC et à Berlin. Aucune écriture directe dans une table pendant les Teile.
- **Écarts voulus** : `stand` = l'heure de la lecture ; `kw` vient de K ; les suites sont comparées triées ; champ de plus `nichtGelesen`, seulement quand une lecture manque.
- **Obergrenzen, signaux et suites** : leurs tables ne sont lisibles par aucun compte. Ils viennent des fichiers générés depuis la même source (`autoMax.gen.json`, `ereignisse.gen.js`, `luecken.gen.js`, et `ablaufSignale.gen.json`, contrôlé par un test). Le banc avait passé quatre migrations de plafonds avant que la clé `vernetzung:auto_max_1217` soit AN : la preuve les repasse, comme en prod où la clé est AN. Si la clé était coupée, la page montrerait encore les plafonds hauts.

## À savoir
- **Bauer (`rest.mjs`, `ablaeufe(S)`)** : `S.laufend` et `S.zahlen.laufend` valent `null` quand les dossiers ne sont pas lus. Aujourd'hui `S.laufend.map` y tomberait en erreur. Prévoir « nicht gelesen ».
- **`quellen`** : les Vorgänge des Abläufe lus dans Q ne se rafraîchissent que si `quellen` nomme les tables du Tagesbericht (`tagesbericht_ablaeufe`, `tagesbericht_draht_entscheidungen`, `tagesbericht_zuordnungen`). Elles n'y sont pas dans le modèle.

## Pas vérifié
- Le véhicule d'un dossier : sur le banc, aucun véhicule ne contient la panne, l'original et le Teil rendent tous deux « aucun ». Le cas trouvé n'est prouvé que par le test.
- Le navigateur, le temps réel, la vraie base.

Preuve : `BANK_TMP=… node scripts/planspiel-direkt-1223/ablaeufe-gleich.mjs <CLES.tsv> <dossier planspiel-direkt-1223 du bus>`

EN COURS · réserve R2 : un passage complet de tous les Teile prêts, et les trois plus lents.
