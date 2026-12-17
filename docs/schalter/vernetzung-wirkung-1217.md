# vernetzung:wirkung_<domaine>_1217

**Clés** (une par domaine) : `read_from["vernetzung:wirkung_verw_1217"]`, `…_plan_…`, `…_terrain_…`, `…_ln_…`, `…_projekte_…`, `…_res_…`, `…_komm_…`, `…_netz_…`, `…_geld_…` et `…_notation_…` = "an".
- Chacune agit **avec** la maîtresse `concept:vernetzung_1217` et la clé des exécuteurs `vernetzung:ausfuehrer_1217` (V5).
- Toutes sont AUS par défaut.
- La paie n'a pas de clé ici : son lot est V11.
- Lots V6.* de la VERNETZUNG (`docs/ablaeufe-1217/VERNETZUNG.md` ④).

**Socle (V6, commun)** :
- **Client** : `src/lib/vernetzung/lauf.js`, le lanceur commun.
  - Un « Auslöser » réutilise la reconnaissance déjà écrite par le module et rend les faits ; chaque fait passe par `stufeHandeln` (V5), qui agit selon le niveau réglé.
  - Les fichiers de branchement (`src/lib/vernetzung/wirkung/<domaine>.js`) ne sont **chargés que sous leur clé** (import dynamique).
  - Le passage se fait à l'ouverture de « Mein Zwilling », avant l'exécution des ordres échus.
  - Sources : le domaine de chaque Ablauf (`domaenen.gen.js`) et le niveau de l'autopilote tel que le client le connaît.
- **Serveur** : migration ÉCRITE et GÉNÉRÉE `20261217120500_vernetzung_wirkung.sql`, avec son inverse (`scripts/vernetzung/wirkung-bauen.mjs`, `--check`).
  - Table `zwilling_ablauf_domaene` : 700 Abläufe et leur domaine.
  - `vernetzung_wirkung_an(domaine)`.
  - `zwilling_auftrag_anlegen` est redéfinie : un ordre pour un Ablauf du catalogue exige la clé de son domaine (55000), et le niveau est revérifié **avec** le domaine.

**Branchements livrés** :
- **V6.verw.1a** (`src/lib/vernetzung/wirkung/verw.js`) : les Abweichungen (registre `nichtkonformitaeten.js`), soit 6 Abläufe, 11 gestes (un par pas de la dissection) et 8 déclencheurs. Le tableau des plafonds est en tête du fichier. Ce qui reste humain par nature (Erklärung, Meldung du Mitarbeiter) est plafonné à 1, et c'est dit.
- **V6.verw.1b** (`src/lib/vernetzung/wirkung/verwAudit.js`, enregistré par `verw.js`) : l'Audit-Mappe et le Nachfassen du QM, soit 2 Abläufe, 8 gestes et 5 déclencheurs. Au plus « nach Ja » : Korrektur zuweisen, erledigt melden, Mappe zurückziehen, Nachfassen. Anlegen, Umfang et Befund sont plafonnés à 1, avec leur raison dite.

**Retour en arrière** :
- clé du domaine absente → son fichier n'est pas chargé, rien n'est lu ;
- l'inverse rend le corps V5 de `zwilling_auftrag_anlegen`. La table reste.

**Bancs** (UTC et Europe/Berlin) : `src/lib/vernetzung/__tests__/wirkung-verw-1a.test.js` et `wirkung-v6-pglite.test.js`.
