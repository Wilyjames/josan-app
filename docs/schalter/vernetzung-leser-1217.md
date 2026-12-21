# vernetzung:leser_1217

**Clé** : `read_from["vernetzung:leser_1217"]` = "an", **avec** la maîtresse `concept:vernetzung_1217` = "an". La clé est AUS par défaut. Lot V2 de la VERNETZUNG (`docs/ablaeufe-1217/VERNETZUNG.md` ①).

**Profil** : Kein neuer Bildschirm: ein gemeinsamer Leser der Stufen; im Zwilling-Regler (etape7) die Zeile „Wirksam“ für alle, die ihn heute sehen. Rechte unverändert.

**Ce que fait la clé (les deux « an »)** — les quatre lecteurs du niveau passent par le lecteur unique :
- client, `src/lib/vernetzung/leser.js` :
  - `autopilotStufe(domaene)` (`src/lib/autopilot/autopilot.js`) → `stufeFuer({ domaene }).wirksam` ;
  - `niveauMax(schritt)` (`src/lib/zwilling/katalog.js`) → `katalogNiveauMax` ;
  - `stufenGrenze(schutz)` (`src/modules/tagesbericht/netzSteuerung.js`) → `netzGrenzeMax`, même texte ;
- les niveaux de l'autopilote sont relus à chaque carte des clés et après chaque réglage (Regler etape7, Selbstständigkeit) : fin de la lecture unique au démarrage ;
- Regler etape7 : chaque ligne affiche « Wirksam: Stufe n (aus der Katalogzeile | Standard), gedeckelt auf g (…) » ;
- serveur (migration ÉCRITE `20261217120100_vernetzung_leser.sql`, inverse `supabase/rollback/20261217120100_vernetzung_leser_inverse.sql`) :
  - `public.vernetzung_leser_an()` lit les deux clés ;
  - `zwilling_autonomie_darf` et `autopilot_darf` passent par `vernetzung_stufe`. Clé AUS : leur corps d'aujourd'hui, recopié mot pour mot.

**Valeurs** : V3 n'est pas posé, donc les plafonds sont ceux d'aujourd'hui (paie 0 · Schutz 1 · sinon 3 ; catalogue : Schutz 1, sinon 3). Le client rend les mêmes valeurs AUS et AN.

Au serveur, `autopilot_darf` ne change pas. `zwilling_autonomie_darf` peut changer pour une ligne **sans réglage propre** : l'ordre unique (Katalogzeile → domaine → défaut) remplace l'ordre propre au catalogue, et le bereich « projekte » tombe au défaut. Le banc PGlite le vérifie : chaque écart concerne une ligne sans réglage propre.

**Ce que la clé ne fait PAS** :
- elle ne rallume aucun autopilote : `autopilotStufe` reste null quand la clé de l'autopilote est AUS ;
- elle ne touche pas la paie : pas de domaine, plafond inchangé.

**Retour en arrière** : clé absente → les chemins d'avant V2. Migration : l'inverse de V2 d'abord, puis celui de V1.

**Bancs** (UTC et Europe/Berlin) :
- `src/lib/vernetzung/__tests__/leser-v2.test.js` (client) :
  - matrice AUS = instantané d'aujourd'hui ;
  - une seule clé = AUS ;
  - AN = `stufeFuer` = AUS ;
  - relecture ;
  - phrase du Regler.
- `leser-v2-pglite.test.js` (monde PGlite) :
  - AUS = corps d'avant V2, rejoués par l'inverse ;
  - AN = `wirksam ≥ noetig` de `vernetzung_stufe` ;
  - droits ;
  - gardes t12.
