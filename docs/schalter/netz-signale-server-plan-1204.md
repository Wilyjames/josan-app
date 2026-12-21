# netz:signale_server_plan_1204 — les signaux du plan lus au serveur (M10 lot T15-bis, décision 59)

**Clé** `read_from["netz:signale_server_plan_1204"]`, livrée **AUS** (absente). Seul `"an"` allume.

**Migration** `supabase/migrations/20261204202100_netz_signale_server_plan.sql`.
**Inverse** `supabase/rollback/20261204202100_netz_signale_server_plan_inverse.sql`. Il n'est jamais joué d'office et refuse (55000) tant que la clé est AN.

**Une migration par règle** (M40-T15C, découpage D14), sous la MÊME clé, chacune avec son inverse (55000 sous AN) :
| Règle | Migration | Inverse |
|---|---|---|
| socle + S22 | `20261204202100_netz_signale_server_plan.sql` | `…202100_netz_signale_server_plan_inverse.sql` |
| S57 « Fahrzeug benötigt » | `20261204202110_netz_signale_server_plan_s57.sql` | `…202110_netz_signale_server_plan_s57_inverse.sql` |
| S90 « Unterkunft fehlt » (repli sans Stamm) | `20261204202120_netz_signale_server_plan_s90.sql` | `…202120_netz_signale_server_plan_s90_inverse.sql` |
| S70 « Fahrt nach Planänderung » | `20261204202130_netz_signale_server_plan_s70.sql` | `…202130_netz_signale_server_plan_s70_inverse.sql` |
| S80 « Material nicht bereit » (part « nicht erhalten ») | `20261204202140_netz_signale_server_plan_s80.sql` | `…202140_netz_signale_server_plan_s80_inverse.sql` |

Les inverses se jouent **à rebours** (la dernière règle d'abord) : l'inverse d'une règle rend à `netz_plan_server_fakten` le corps de la migration d'avant.

## Ce que fait la clé
- **AUS (clé absente)** : le groupe « plan » du Netz, `tagesbericht_netz_ereignisse_plan()`, exécute son corps d'hier à l'octet.
  - Ce groupe vient de 20261128900800 et l'edge l'appelle déjà à chaque passage.
  - Ses 3 lignes « -- lot T15-bis » ne font rien et le plan n'est pas lu.
  - Banc : corps sans ces lignes = corps d'hier ; md5 des autres fonctions, de `app_state` et de `app_config` = monde sans la migration.
- **AN** : la réponse D2 d'hier (« Baustelle abgeschlossen », même logique, banc), plus les faits du plan lus au serveur sur la semaine du jour du Tagesbericht (Berlin) :
  - `plan:schicht_problem`, objet = le sid de la Schicht : jumeau serveur de S22 (`regel:schicht_problem`). Même résultat que `problemSchichten(unpackWeek(semaine))` du navigateur, prouvé par le banc d'égalité.
  - `plan:fahrzeug_bedarf` (M40-T15C, 20261204202110), objet = `<maId>.<AAAAMMJJ du lundi>` : jumeau serveur de S57 (`regel:fahrzeug_bedarf`), lien S105 → Ablauf `fahrzeug_nehmen`. Les besoins OUVERTS de `fuhrpark/planBedarf.js#fahrzeugBedarf` sur la semaine du jour de Berlin et la suivante (`bedarfWochen`), motif par motif (kein_fahrzeug, fahrzeug_gesperrt, tuev, fuehrerschein, plaetze, unbekannt). Banc d'égalité : `t15bis-s57-pglite`.
  - `plan:unterkunft_fehlt` (M40-T15C, 20261204202120), objet = `<maId>.<AAAAMMJJ du premier jour du cas>` : jumeau serveur de S90 (`regel:unterkunft_fehlt`), lien S106 → Ablauf `unterkunft`. **Repli sans le Stamm (D19)** : seulement le verdict « andere_baustelle » de `unterkunft/menue.js#unterkunftFehltListe` (un lit ce jour-là, mais sur un AUTRE chantier), semaine du jour de Berlin. Banc d'égalité : `t15bis-s90-pglite`.
  - `plan:fahrt_nach_planaenderung` (M40-T15C, 20261204202130), objet = l'id du covoiturage : jumeau serveur de S70 (`regel:fahrt_nach_planaenderung`), lien S107 → Ablauf `fahrgemeinschaft_ausfall`. Les cas de `fahrgemeinschaft/menue.js#fahrtNachPlanaenderungListe` (« fahrer_weg » et « platz_frei ») sur la semaine du jour de Berlin. Le Stamm n'est pas lu : la règle du navigateur ne le lit pas non plus. Banc d'égalité : `t15bis-s70-pglite`.
  - `plan:material_nicht_bereit` (M40-T15C, 20261204202140 ; objet corrigé par M40-P8, 20261206100000), objet = `<id du signalement>`, stable quel que soit l'état ; l'état (`josan`, `fremd`, `unbekannt`, `eigentum_ungemessen`) est une donnée du fait (`stand`) : jumeau serveur de S80 (`regel:material_nicht_bereit`), lien S108 → Ablauf `material_verlust`. Avant 20261206100000 : objet `<état>.<id>`, une seconde proposition S108 au changement d'état (D25, réponse M10 Q3). Les signalements « nicht erhalten » encore OUVERTS de `material/nichterhalten.js#materialNichtErhaltenQuelle` (ni retirés, ni couverts par une remise après le signalement ; une remise planifiée compte à son jour de Berlin). L'état (`josan`, `fremd`, `unbekannt`, `eigentum_ungemessen`) est celui qui choisit l'un des 3 textes de la règle (`textJeStand`, entscheidungen.js:389) ou le texte de base. Banc d'égalité : `t15bis-s80-pglite`.
- **Lecture seule** : `plan_wochen`, `plan_bloecke`, `schichten.roh`. Aucune donnée de paie, aucun nom rendu.
  - S57 lit en plus (lecture seule) : les cases de personne `schicht_zeilen.roh` (index 1 à 5 : gemeldet, abgerechnet, Auto, maId, abMaId ; le nom dit seulement si la case est occupée, il n'est jamais rendu) ; `state:fuhrpark` (fahrzeuge, zuordnungen, fuehrerscheine) ; `state:verwaltung` (maDokumente du type permis).
  - **Le Stamm (`app:stammdaten`) n'est PAS lu** (décision M40 D19, décision M10 105 : aucune lecture du Stamm sans la liste de colonnes non-paie de M3). La personne d'un besoin est le maId de sa case.
  - S90 lit en plus (lecture seule) : `state:unterkunft` (unterkuenfte : baustelle ; belegungen : maId, name, von, bis). Ni loyer, ni caution, ni paiement.
  - S70 lit en plus (lecture seule) : `state:fahrgemeinschaften` (id, status, datum, baustelle, plaetze, fahrer et mitfahrer : name, maId). Les noms servent à la comparaison avec le plan ; ils ne sont jamais rendus.
  - S80 lit en plus (lecture seule) : `state:material` (nichtErhalten ; bewegungen : typ, storniert, fehlgeschlagen, geplantFuer, empfaenger, baustelle, artikelId, name, artikel, ts, menge ; inventar : id, name ; geloeschteStammdaten = le catalogue de MATÉRIEL supprimé, pas le Stamm des personnes). Le catalogue de base du matériel (`MATERIAL_STAMMDATEN`, 23 articles, id et nom) est copié dans la migration ; le banc vérifie la copie. Ni prix, ni paie. Le plan n'est pas lu.
- **L'edge n'est pas modifiée par les migrations.** Les accroches du catalogue S104–S108 y sont posées à part (M40-P8, 06.12, `p8/s80-text-1206`) : une ligne, la même lecture de la carte ; aucun groupe ajouté (« plan » est déjà lu) ; clé AUS = le catalogue d'hier (même objet). `LAUF_VERSION` « netz-vorschlaege 2026-12-06.1 » = témoin du redéploiement.

## Ordre d'allumage
1. Poser 20261204202100, puis 20261204202110 (S57), puis 20261204202120 (S90), puis 20261204202130 (S70), puis 20261204202140 (S80), puis 20261206100000 (objet stable de S80). Elles sont sans effet tant que la clé est absente.
2. `tagesbericht:netz` AN.
3. Liens du catalogue (`ereignis:plan:schicht_problem` → S104, `ereignis:plan:fahrzeug_bedarf` → S105, `ereignis:plan:unterkunft_fehlt` → S106, `ereignis:plan:fahrt_nach_planaenderung` → S107, `ereignis:plan:material_nicht_bereit` → S108) → Ablauf. Sans lien, le fait ne propose rien. À poser avec la porte visuelle de l'écran Verbindungen.
   - M40-P8 (06.12) : accroches posées (edge `netz-vorschlaege` : `drahtKatalogT15bis(drahtKatalogT15(…), t15bisSchalter(karte))` ; `netzVerbindungen.js` : catalogue + « neu » ; `netzVorschlaege.js` : `t15bisDraht` pour le texte, `netzT15bisSchalter`). Banc `src/__tests__/m10-t15bis/t15bis-accroches.test.js`. L'edge est **à redéployer** à la pose du front.
4. `netz:signale_server_plan_1204` AN, après le GO M3.

## Écarts et limites
- **Semaine lue** : le serveur n'a pas de « semaine ouverte ». Il lit la semaine du jour du Tagesbericht (lundi de Berlin). Toutes les semaines de ce lundi sont lues, et une semaine absente ne donne rien.
  - Confirmé par M10 (décision 105) : la semaine ISO du jour de Berlin (`tagesbericht_heute`), même source que le Tagesbericht.
  - **Écart écrit** (banc dédié `t15bis-s22-offene-woche-pglite`, décision 105) : quand la semaine ouverte au navigateur est la précédente ou la suivante, l'écran montre les Schichten « Problem » de cette semaine-là, et le serveur celles de la semaine du jour. Les deux listes n'ont alors aucune Schicht en commun.
  - L'égalité avec le navigateur vaut quand la semaine ouverte est la semaine du jour.
  - Une autre semaine ouverte dans le navigateur reste un affichage du navigateur seulement : le serveur ne la lit pas.
- **S57** (écarts écrits, prouvés par le banc) :
  - **sans le Stamm** (D19), le navigateur juge et le serveur non (banc ③b, un cas chacun) :
    - E1 : une case « Auto » SANS maId dont le nom est au Stamm : le navigateur retrouve la personne et peut ouvrir un besoin ; le serveur n'en fait aucun ;
    - E2 : un maId ABSENT du Stamm : le navigateur ouvre le besoin (« unbekannt ») ; le serveur juge véhicule et permis, et peut le dire couvert ;
    - E3 : la même personne un jour avec maId, un autre jour sans : le navigateur réunit les jours par le nom (von/bis, motifs) ; le serveur ne voit que les jours au maId ;
    - E4 : le permis d'un maId absent du Stamm : le navigateur ne le juge pas (« unbekannt » seul) ; le serveur le juge (« fuehrerschein ») ;
    - égalité stricte (banc ③, 400 mondes) quand chaque maId des cases est au Stamm et qu'aucune case « Auto » occupée n'est sans maId ;
    - question à M3 : lecture de `app:stammdaten` limitée à `mitarbeiter[].id` et `mitarbeiter[].name` (juge navigateur `src/modules/fuhrpark/planBedarf.js:132`) : accordée ?
  - le navigateur UTC lit la fin du besoin « bis T23:59:59 » à l'heure UTC, c'est-à-dire le lendemain à Berlin : il juge un permis qui expire le dernier jour. Le serveur juge à Berlin (le navigateur de la maison) ; en Berlin, égalité stricte ;
  - dates : les formes ISO de V8 (jour reporté « 2026-02-30 » = 2 mars, 24:00, fuseau) ; une autre forme que V8 accepterait n'est pas lue ; une heure murale sans fuseau est lue à Berlin ;
  - tri des véhicules (`localeCompare` « de », numeric) refait pour les plaques `[A-Za-z0-9 -]` (mises en majuscules avant le tri) : espace, tiret, chiffres (par valeur), lettres ; un autre alphabet (umlauts, ß) peut trier autrement ;
  - un nom NON textuel au Stamm fait lever le navigateur (`name.localeCompare`, planBedarf.js l.172) : sans effet au serveur, qui ne lit pas le Stamm ;
  - le serveur lit tout (`state:verwaltung` compris) : l'égalité vaut pour un navigateur qui voit les permis (droit plein du Fuhrpark).
- **S90** (écarts écrits, prouvés par le banc) :
  - **« Kein Bett für diese Baustelle » n'est PAS jugé au serveur** : le verdict « fehlt » mesure la distance depuis l'ADRESSE DU DOMICILE, lue au Stamm (`src/legacy/App.jsx:4442`, `startVonMenue` → `stammdaten.mitarbeiter[].start` ; juge `src/modules/unterkunft/logic.js:1407` `maBedarfStufe`). Sans le Stamm (D19), une personne sans lit reste « on ne sait pas » (comme le navigateur sans adresse : « pruefung »). Banc ③b : adresse connue et loin → le navigateur dit « Kein Bett », le serveur rien ;
  - égalité stricte (banc ③, 1000 semaines) sur le domaine sans adresse de domicile ;
  - un cas sans maId (personne retrouvée par le nom) n'a pas d'objet : il n'est pas rendu ;
  - semaine ouverte ≠ semaine du jour : même écart que S22 (le serveur lit la semaine du jour).
  - question à M3 : lecture de `stammdaten.mitarbeiter[].start` (adresse du domicile, donnée personnelle) pour « fehlt » : accordée, ou S90 reste au navigateur pour ce verdict ?
- **S70** (écarts écrits) :
  - égalité stricte (banc ③, 1000 semaines tirées au sort × covoiturages : clé du cas, jour, « fahrer_weg » / « platz_frei ») ; chemin réel aux bords (dimanche / lundi, heure d'hiver et d'été, KW 53) ;
  - un covoiturage SANS id : le navigateur nomme le cas « chantier|jour » ; le serveur le calcule aussi, mais n'a pas d'objet à rendre : il n'est pas rendu (de même pour un id hors `^[A-Za-z0-9_.-]{1,71}$`) ;
  - le « wenn » de S70 (« Fahrer betroffen ») est montré, pas jugé : comme S70, S107 démarre l'Ablauf pour chaque cas ;
  - semaine ouverte ≠ semaine du jour : même écart que S22.
- **S80** (écarts écrits) :
  - **la part « Engpass » n'est PAS lue au serveur** : `materialNichtBereitQuelle` (material/nichterhalten.js:398) ajoute au navigateur le manque tiré du plan × stock (`materialEngpass`, material/logic.js:3011 : toute la chaîne du stock). Elle reste au navigateur. Banc ③b : le plan ne change rien aux faits S80 ;
  - égalité stricte (banc ③, 1000 magasins tirés au sort : clé du signalement, état ; « pas de file » des deux côtés quand un tiroir n'est pas une liste ou quand le navigateur lève) ; chemin réel aux bords (dimanche / lundi, heure d'hiver et d'été, KW 53, remise planifiée) ;
  - **changement d'état (D25, banc ②b et `t15bis-draht`)** : quand l'état de propriété d'un signalement change (ex. « eigentum_ungemessen » → « fremd »), le navigateur garde la MÊME clé et change seulement de texte ; le serveur rend un objet NEUF (`fremd.<id>`). Le dossier ouvert sous l'ancien objet n'est pas reconnu (`netzLauf.js#laeuft`) : S108 propose un second départ. Risque de double sonnerie sous T3 : **remonté à M10** ;
  - un signalement sans id rend sa clé au navigateur (`sid#article`, avec `#`) : il n'a pas d'objet lisible pour le Netz et n'est pas rendu ;
  - l'ordre des remises : le navigateur trie par `ts` avec `localeCompare`, le serveur par octets (`collate "C"`). C'est le même ordre pour des `ts` ISO de même forme (ceux que l'app écrit). Il ne compte que pour un cumul de quantités où une remise négative suit une remise qui ferme déjà ;
  - `toLowerCase` et `lower` diffèrent sur quelques lettres hors de l'allemand (ex. « İ ») ; un nombre écrit en notation exponentielle ou plus grand que 1e21 est relu autrement par `mengeZahl`. Les deux cas sont hors du domaine de l'app ;
  - semaine ouverte ≠ semaine du jour : sans objet (le plan n'est pas lu) ; le jour compte pour une remise planifiée.
- **Clé du fait** : le navigateur nomme le fait par le titre du Kasten (`schicht_problem:<titre normalisé>`). Le serveur le nomme par le sid de la Schicht, plus précis. Un sid illisible pour le Netz (hors `^[A-Za-z0-9_.-]{1,71}$`) n'est pas rendu.

## Bancs
`src/__tests__/m10-t15bis/t15bis-plan-pglite.test.js` (socle, S22 ; monde SANS = toutes les migrations du lot), `t15bis-s57-pglite.test.js` (S57), `t15bis-s90-pglite.test.js` (S90), `t15bis-s70-pglite.test.js` (S70), `t15bis-s80-pglite.test.js` (S80), `t15bis-s22-offene-woche-pglite.test.js` (S22, semaine ouverte ≠ semaine du jour), `t15bis-draht.test.js` (liens S104, S105, S106, S107, S108). La liste du lot : `src/__tests__/m10-t15bis/_t15bis.js`.
