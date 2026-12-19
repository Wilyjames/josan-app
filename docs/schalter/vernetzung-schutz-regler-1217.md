# vernetzung:schutz_regler_1217

**Clé** : `read_from["vernetzung:schutz_regler_1217"]` = "an", **avec** la maîtresse `concept:vernetzung_1217` = "an". La clé est AUS par défaut. Lot V3 de la VERNETZUNG (`docs/ablaeufe-1217/VERNETZUNG.md` ③).

**Profil** : Zwilling-Regler, Reiter Autonomie, Bildschirm „Schutz als Regler“: einstellen nur Geschäftsführung (`chefin`), lesen das Büro. Rechte unverändert.

**Ce que fait la clé** : chaque Schutz devient un Regler.

**Serveur** : migration ÉCRITE et GÉNÉRÉE `20261217120200_vernetzung_schutz_regler.sql`, avec son inverse. Script : `scripts/vernetzung/schutz-regler-bauen.mjs`, avec `--check`.
- Table `zwilling_schutz_regler` :
  - **388** lignes d'inventaire (`VERNETZUNG-ZUORDNUNG.json`) : 247 plafonds et 141 limites « grenze », ces dernières seulement affichées ;
  - **6** plafonds lus par les lecteurs (`quelle = 'vernetzung'`, colonne `leser`) : `V3.netz.paie` 0, `V3.netz.schutz` 2, `V3.katalog.schutz` 2, `V3.zeile.lohn` 1, `V3.zeile.lohn_anker` 2, `V3.zeile.geld` 3 ;
  - standard = wert = valeur d'aujourd'hui ; échelle 0–5.
- `vernetzung_schutz_wert(id, constante)` : clé AN → la valeur réglée ; sinon la constante.
- `zwilling_autonomie_grenze` et `vernetzung_stufe` : leurs corps sont recopiés, seules leurs constantes de plafond passent par `vernetzung_schutz_wert`.
- `zwilling_schutz_regler_lesen()` : réservée au Büro.
- `zwilling_schutz_regler_setzen(id, wert, grund)` :
  - Geschäftsführung seule (42501) ; Grund de 3 à 300 caractères (22023) ; Grenze refusée (0A000) ; clé AUS (55000) ;
  - plafond 0–5, paie comprise ;
  - chaque réglage écrit `zwilling_regler_verlauf` (art `autonomie`, ziel `schutz:<id>`).

**Client** (`src/lib/vernetzung/leser.js`) :
- les valeurs sont lues à la carte des clés (`backendFlag.konfigSetzen` → `vernetzungKarteGekommen`), puis relues à chaque carte si V2 est AN ;
- `netzDeckel`, `stufenGrenze` (texte allemand compris) et `niveauMax` les utilisent **sous V2** (`vernetzung:leser_1217`), qui route ces lecteurs ;
- écran « Schutz als Regler » (`src/modules/zwillingRegler/vernetzung/SchutzRegler.jsx`), dans l'onglet Autonomie du Regler :
  - les 6 plafonds ont un nom allemand et 6 boutons, avec Grund obligatoire ;
  - les lignes d'inventaire sont repliées, marquées « Noch ohne Wirkung » (aucun lecteur ne les lit encore : V6.*).

**Choix notés** :
- le Verlauf passe par l'art `autonomie`, avec un ziel préfixé `schutz:`, pour ne pas toucher la contrainte de `zwilling_regler_verlauf` ;
- les plafonds « frei » (Netz 4, catalogue 4) ne sont pas réglables : la marche au-dessus est la Stufe 5, qui a sa propre clé ;
- le trigger serveur du Netz (`netz_motor_stufen_schutz`) ramène toujours une écriture de paie à 0 et un élément protégé à 1. Un plafond Netz monté change ce que le client offre et `vernetzung_stufe`, mais pas encore l'écriture du Netz : V11 pour la paie, V5/V6 pour le reste.

**Retour en arrière** :
- clé absente → les constantes ;
- l'inverse rend les corps d'avant V3 et retire les 4 fonctions. La table reste : réglages et Verlauf, nie löschen.
- ordre des inverses : V3 → V2 → V1.

**Bancs** (UTC et Europe/Berlin) :
- `src/lib/vernetzung/__tests__/schutz-v3.test.jsx` (13) ;
- `schutz-v3-pglite.test.js` (5) :
  - seed 394 ;
  - AUS = corps d'avant V3, même avec des plafonds montés ;
  - refus du setter ;
  - un plafond monté change la grenze et le plafond de `vernetzung_stufe`.
