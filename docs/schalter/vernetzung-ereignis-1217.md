# vernetzung:ereignis_1217

**Clé** : `read_from["vernetzung:ereignis_1217"]` = "an", **avec** la maîtresse `concept:vernetzung_1217` et `vernetzung:ausfuehrer_1217` (V5) = "an". La clé est AUS par défaut. Lot V7 de la VERNETZUNG (`docs/ablaeufe-1217/VERNETZUNG.md` ⑤).

**Profil** : Kein eigener Bildschirm: Folgen eines beendeten Ablaufs laufen über „Aufträge des Zwillings“ (Büro mit Zwilling-Regler); Server-Meldung nur Geschäftsführung. Kein Lohn, Rechte unverändert.

**Ce que fait la clé** : le signal de fin d'un Ablauf devient le départ de ses suites.

- **Registre** : les suites (`weiter`) du catalogue unique, soit **419** suites, depuis 324 Abläufe vers 257.
  - Côté client : `src/lib/vernetzung/ereignisse.gen.js` (dernier pas de chaque Ablauf, et pour chaque suite son premier pas et sa marque paie).
  - Côté serveur : table `vernetzung_folgen`, avec le texte du signal de fin.
  - Script : `scripts/vernetzung/ereignisse-bauen.mjs` (`--check`).
- **Client** (`src/lib/vernetzung/ereignis.js`, dans le morceau `wirkung` : aucun fichier de plus au build) :
  - `ereignisMelden({ art, ref, ablauf, ausgeloestVon })` : pour chaque suite, le premier pas passe par l'exécuteur commun `stufeHandeln` avec `ausgeloestVon` = l'Ablauf qui finit, donc l'héritage de V4 s'applique. Selon le niveau : ≥ 4 démarré (ordre avec délai d'Einspruch), 3 demandé (attend le Ja), 2 proposé, 1 signal, 0 rien. Le geste plafonne comme partout ; le serveur revérifie.
  - suite « kreis » (elle revient vers son déclencheur par le catalogue : 54 suites, 20 boucles) : plafonnée à 3, jamais seule (`KREIS_DECKEL`, LOT 34). Sans ce plafond, un niveau 4 avec exécuteurs tournerait sans fin. Côté serveur, le même plafond vient avec la migration V8 (20261217120700).
  - `ablaufEndeMelden(ordre)` : appelé par `ausfuehren.js#auftragAusfuehren` après un ordre exécuté ; ne signale que si le pas était le dernier de son Ablauf.
- **Serveur** : migration ÉCRITE et GÉNÉRÉE `20261217120600_vernetzung_ereignis.sql`, avec son inverse. Elle n'est pas appliquée ; la coordination l'applique.
  - `vernetzung_ereignis_an()` ;
  - `vernetzung_ereignis_melden(art, ref, ablauf, ausgeloest_von)` : réservée à la Geschäftsführung (`zwilling_regler_garde`). Clé AUS : `{ aus: true }`, rien n'est écrit. Sinon, une ligne par suite au journal `vernetzung_ereignis`, avec le niveau (`vernetzung_stufe`, hérité) et ce qu'il commande. Un même signal rejoué n'écrit rien de plus.
  - Nom : la spécification disait `zwilling_ereignis_melden` ; ce nom existe déjà (20261213661000, avec une autre signature) et l'appel serait ambigu.

**Ce que la clé ne fait PAS** :
- la paie : une suite qui touche la paie ne part jamais (V11) ;
- une suite d'un domaine dont la clé de branchement (`vernetzung:wirkung_<domaine>_1217`) est AUS : son geste n'est pas chargé, rien ne part (« ohne_geste »), et le serveur refuserait l'ordre (55000) ;
- la fin d'un Ablauf faite à la main, hors ordre du Zwilling, n'est pas encore observée : c'est le travail des lots V8 (E1).

**Retour en arrière** :
- clé absente → rien de V7 : aucun import, aucun appel ;
- l'inverse retire les deux fonctions. Les tables restent (nie löschen).

**Bancs** (UTC et Europe/Berlin) :
- `src/lib/vernetzung/__tests__/ereignis-v7.test.js` (6) ;
- `ereignis-v7-pglite.test.js` : registre = table ; clé AUS ; niveaux ; paie ; rejeu ; inverse.
