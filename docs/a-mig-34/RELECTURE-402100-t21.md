# 20261112402100 T21 plan_woche_archivieren (a/t21-1112 @bb44c47b56) — A.mig, 12.11.2026 : OUI

- **Pose et rejeu PG16**, sur la prod 33a et sur 33a + la file du 34 : rc 0, rejeu diff 0.
  - Catalogue : 1 fonction réécrite (papierkorb_wiederherstellen_innen).
  - 1 fonction renommée (_vor_t21, corps identique à l'octet : même md5 b2b06707…).
  - 3 fonctions neuves. Aucune ACL anon. Seule plan_woche_archivieren est exécutable par authenticated, derrière sonder.vollzugriff.
- **AUS** (`read_from["planung:woche_archivieren"]` ≠ "an") : retour `schalter_aus` avant toute lecture ou écriture. La restauration par la corbeille ne change rien pour les entrées existantes : tout ce qui n'est pas teil « woche » passe par l'ancien corps, inchangé.
- **Pas de DELETE.** plan_bloecke et schichten restent. La valeur plan:week:<tag> reste à l'octet. Le geste est tracé (event_log) et réversible (corbeille, place gardée dans plan:index).
- **Bancs de la branche (t21)** : 8/8.
- **Remarques** :
  1. Le renommage de papierkorb_wiederherstellen_innen : toute greffe future « par motif » de _innen tombera sur l'aiguillage neuf, plus sur l'ancien corps. Aucune migration de la file du 34 ne la greffe (vérifié).
  2. La semaine 2056 n'est archivable que si une ligne plan_wochen porte son tag. Si elle n'existe que comme clé plan:week:<tag>, le résultat est « woche_fehlt ». À vérifier avant le geste : docs/a-mig-34/releve-semaines-lointaines.sql.
  3. L'interrupteur s'écrit « an », comme les clés planung:/material:, et non « ein ».
