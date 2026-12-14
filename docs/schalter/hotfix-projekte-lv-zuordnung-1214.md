# hotfix:projekte_lv_zuordnung_1214

**Clé** : `read_from["hotfix:projekte_lv_zuordnung_1214"]` = "an" (AUS par défaut), client seulement, aucune migration.
Rückweg : clé absente ou ≠ "an" → la carte « ZWILLING · PROJEKTE » d'aujourd'hui, au caractère près (banc ①).

**Le constat** (prod, 14.12, capture de la propriétaire) : la carte dit « 3 geplante Funktionen stehen nicht im LV ».
`funktionAusserhalbLv` (verhalten/projekteZwilling.js) prenait le LV = les clés de `projekt.sollStunden`, telles quelles.
- Un projet du Nachtrag-Modell dont le LV chiffre des heures **par groupe** (pool 01.01.0010 Sicherungsaufsicht, pool
  01.02.0010 Sicherungspersonal, Zulage 03.02.0010) n'a au Soll saisi qu'**une** fonction par pool (saisie tirée du LV : 150 et 100).
  Les autres fonctions du pool 01.02 (325 BÜP, 350 HBÜP, 375 HIB) et 250 BAE (Zulage) sont au LV : la grille Soll/LV du projet
  (`projekte:soll_lv_gruppen_1212`, allumée en prod) les y montre. La carte les disait « nicht im LV » : c'est une fausse alerte.
- Une clé saisie avec son sigle (« 100 SI ») n'était pas ramenée au code, alors que la Schicht l'est (`fnCode`).

**Ce que fait la clé** : LV = codes saisis ramenés par `fnCode` ∪ fonctions d'un groupe du LV (`sollLvGruppen` : pool, Zulage,
Soll propre). Une fonction sans position reste signalée (ex. 425 ; 300 SAS, hors pool sous `funktion:sas_infrago_1213`).
Un projet sans Soll saisi reste sans LV par fonction : rien n'est inventé.

**2e correctif (même clé)** : une Schicht « Ausfallschicht » ou « Storniert » ne compte plus (règle de `projektIst` :
`/Ausfall/` sur `wirk.label`, puis `geplanteSchicht`). Hier, la carte les comptait comme des fonctions planifiées.

Fichiers : `src/modules/zwillingRegler/verhalten/projekteLvZuordnung.js` (clé et règle, pur) ; `projekteZwilling.js` (ligne 29
complétée, import en fin de la dernière ligne : aucun numéro de ligne ne bouge).
Banc : `src/modules/zwillingRegler/__tests__/hotfix-projekte-lv-zuordnung-1214.test.js` (UTC et Europe/Berlin), données inventées.
Heures seulement, aucun montant lu. Aucune donnée de paie.
