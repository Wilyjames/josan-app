# sicherheit:eine_hand_beweis_1217

**Clé** : `read_from["sicherheit:eine_hand_beweis_1217"]` = "an" (AUS par défaut), serveur seulement.

**Profil** : Kein Bildschirm: Server-Prüfung der Messung „eine Hand“ (`zwilling_eine_hand_messen`) — ohne Beleg in `state:ketten` zählt sie nicht. Rechte unverändert.

**Rückweg** : clé AUS → `zwilling_eine_hand_messen()` rend, pour chaque mesure, ce que rendait le corps de 20261213650100
(banc ③). Une clé inventée passe donc encore, comme hier. Inverse SQL :
`supabase/rollback/20261217410200_c14_hand_beweis_inverse.sql`. Il remet le corps de 650100 à l'octet et retire les
fonctions `c14_hand_*` et `c14_huelle`. Le journal `sicherheit_journal_1217` reste. Aucun DELETE.

**Ce que fait la clé** (C14 ③, constat de l'audit 2 sur 20261213120000) : une mesure « une seule main » n'est acceptée que
si l'étape a vraiment été exécutée. **La preuve est côté serveur** : `state:ketten` doit porter un dossier qui réunit
toutes ces conditions :
- son type est celui de la clé (`<kette>`) ;
- son empreinte FNV-1a est celle de la clé (`<16 hexa>`, recalculée par `c14_huelle`, identique à `eineHand.js`) ;
- son étape `<nr>` porte le **rang** de la clé et le **stand** qui correspond : ausgefuehrt ↔ erledigt, fehler ↔ fehlgeschlagen.

Sinon la réponse est `{ gemessen: false, grund: "ohne_beleg" }`, sans exception, et :
- aucune ligne n'est écrite dans `zwilling_eine_hand_spur` ;
- `zwilling_autonomie_messen` n'est pas appelée, donc la mesure ne compte ni pour l'autonomie ni pour la Stufe 5 ;
- une ligne « abgelehnt » est écrite au journal (élément, clé, résultat, motif).

La preuve vaut aussi pour « fehler » : une erreur inventée ne fait pas descendre une ligne.

**Limite dite** : `state:ketten` est écrit par l'app. La preuve exige donc un dossier cohérent, visible et traçable dans
l'app, et non plus une empreinte inventée. Les mesures écrites avant la clé ne sont pas réévaluées : rien n'est effacé.

**Mode d'emploi** : appliquer `20261217410000`, puis `20261217410200`, puis allumer la clé.
Banc : `src/__tests__/c14-securite-1217/3-hand-beweis-pglite.test.js`.
