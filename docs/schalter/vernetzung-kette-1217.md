# vernetzung:kette_1217

**Clé** : `read_from["vernetzung:kette_1217"]` = "an", **avec** la maîtresse `concept:vernetzung_1217` = "an". La clé est AUS par défaut. Lot V4 de la VERNETZUNG (`docs/ablaeufe-1217/VERNETZUNG.md` ②).

**Profil** : Zwilling-Regler, Reiter Autonomie, Bildschirm „Ketten“: Stufen setzen nur Geschäftsführung (`chefin`), lesen das Büro. Kein Lohn, Rechte unverändert.

**Ce que fait la clé** : héritage le long d'une chaîne.

- **Chaînes** : ce sont les composantes connexes du graphe `weiter` du catalogue unique (`docs/ablaeufe-1217/KATALOG.json`), soit **88** chaînes et **434** Abläufe membres. Les 266 autres Abläufe sont seuls.
  - Côté client, elles sont générées dans `src/lib/vernetzung/ketten.gen.js` ; côté serveur, dans la table `zwilling_ablauf_kette` (700 lignes).
  - Script : `scripts/vernetzung/ketten-bauen.mjs` (`--check`).
- **Serveur** : migration ÉCRITE et GÉNÉRÉE `20261217120300_vernetzung_kette.sql`, avec son inverse.
  - `zwilling_ablauf_stufe` : niveau propre (`eigen`) ou de chaîne (`kette`) d'un Ablauf.
  - `vernetzung_stufe` est redéfinie (corps de V3). Sous la clé, la ligne de l'Ablauf passe avant sa Netz-Steuerung, et un Ablauf sans ligne lancé par un autre (`p_ausgeloest_von`) hérite de son niveau.
  - Clé AUS : ni ligne lue, ni héritage.
  - `zwilling_kette_stufe_setzen(kette, stufe, grund)` : pose la ligne `kette` de chaque membre hors paie, sans toucher une ligne `eigen`.
  - `zwilling_ablauf_stufe_setzen(ablauf, stufe, grund)` : pose la ligne `eigen` ; refusée pour la paie (0A000).
  - Les deux setters sont réservés à la Geschäftsführung (42501), exigent un Grund de 3 à 300 caractères (22023) et répondent 55000 clé AUS. Ils écrivent le Verlauf : ziel `kette:…` ou `ablauf:…`.
  - `zwilling_ablauf_stufen_lesen()` : réservée au Büro.
- **Client** :
  - `leser.js` (`ketteAn`, `ablaufStufen`, `vernetzungQuellen`) : niveaux lus à la carte des clés, relus avec V2 ; `stufeFuer` n'hérite pas quand `kette` vaut false (clé AUS).
  - écran « Ketten » (`src/modules/zwillingRegler/vernetzung/KettenRegler.jsx`), dans l'onglet Autonomie : une ligne par chaîne, titrée par son premier Ablauf (titre allemand) ; un curseur 0–5 ; les membres repliés, chacun avec sa « eigene Stufe » ; Grund obligatoire.

**Ce que la clé ne fait PAS** :
- la paie : ses Abläufe ne sont jamais réglés ici (V11) ;
- aucun Ablauf ne transmet encore `ausgeloest_von` : cela vient de V7 (événements). D'ici là, l'héritage agit pour les appels qui le passent, et la ligne de chaîne agit pour chaque membre.

**Retour en arrière** :
- clé absente → rien de V4 ;
- l'inverse rend le corps V3 de `vernetzung_stufe` et retire les 4 fonctions. Les tables restent (nie löschen).
- ordre des inverses : V4 → V3 → V2 → V1.

**Bancs** (UTC et Europe/Berlin) :
- `src/lib/vernetzung/__tests__/kette-v4.test.jsx` (8) ;
- `kette-v4-pglite.test.js` (5) : chaîne A → B → C ; ligne propre de B respectée ; héritage ; clé AUS ; paie jamais ; inverse.
