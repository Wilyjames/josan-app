# fix:planspiel_draehte_katalog_1219 — Planspiel · Regelkreis : „Drähte … entschieden“ zählt auf dem echten Katalog

**Clé** : `read_from["fix:planspiel_draehte_katalog_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue par `src/modules/planspiel1215/lesen/regelkreis.js` (`draehteTeil`, une ligne complétée + la constante `FIX_DRAEHTE_KATALOG_SCHALTER`),
dans la carte read_from que l'hôte a déjà lue (`quellenLesen` → `q.karte`). Clé client seulement : aucune migration, aucune écriture,
aucun réseau, aucune paie, aucun fichier épinglé.

**Relevé** (COORD2 19.12. 11:52Z : `select count(*) from public.tagesbericht_draht_entscheidungen` = 167 en prod ; PLANSPIEL, lecture du code
sur la prod 96a863913d) : `draehteTeil` construisait le catalogue avec `drahtKatalogFuer(q.schalter)`. Or `q.schalter` (host/quellen.js l.50)
ne contient que les clés des Abläufe (`ABLAEUFE_SCHLUESSEL`), en booléens, et `drahtKatalogFuer` teste `=== "an"` : toutes les extensions
du catalogue (QE `netz:draht_qe_1202`, T45, T15, T15bis, LN Offenbach, NK-Verw, Res-PSA) étaient vues éteintes, même AN en prod.
Une décision enregistrée sur un de ces Drähte tombait en « verwaist » : elle ne comptait ni dans « entschieden » ni dans « offen ».
L'écran Netz (`verbindungenSicht`) et `geschichten.js` construisent, eux, le catalogue sur les vraies clés.
Le RPC `tagesbericht_draehte_lesen` rend toute la table (droit `authenticated`, aucun filtre ; clé primaire `draht_id`, donc aucun doublon) ;
`entscheidung` ∈ {ja, nein, offen} est bien ce que `draehteMitEntscheidung` attend. Le seul écart trouvé est le catalogue.

**AN** : le catalogue est `drahtKatalogFuer(q.karte)` (valeurs « an » de la carte read_from) : « n entschieden · m offen » compte les
décisions de tous les Drähte que la prod propose, comme l'écran Netz. La ligne « Stand D1 (28.11.) » suit le même catalogue.
Sans lecture (RPC en échec) : « nicht gemessen », jamais 0.

**Profil** : Büro-Profile mit Planspiel ; entscheiden darf nur die Geschäftsführung (inchangé).

**Rückweg** : clé absente ou ≠ "an" → `drahtKatalogFuer(q.schalter)`, la sortie d'hier à l'octet (banc ①, avec et sans `q.karte`).

**Banc** : `src/modules/planspiel1215/lesen/__tests__/draehte-katalog-1219.test.js` (① AUS à l'octet pour 6 valeurs ; ② AN + QE : S98 décidé
compte, 0 verwaist, catalogue = drahtKatalogFuer(carte) ; ③ AN sans extension = AUS ; lecture absente → « nicht gemessen »).
Contre-épreuve : le code d'hier avec ce banc → ② rouge.
