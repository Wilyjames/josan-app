# zwilling:uploads_verbunden_1214

**Clé** : `read_from["zwilling:uploads_verbunden_1214"] = "an"` (AUS par défaut). Elle n'agit qu'avec l'état unique allumé
(`zwilling:ein_zustand_1213`). ULTRA, mission 3 du 14.12.2026 : « tous les uploads branchés au Zwilling », en passant par les
mécanismes existants (concept ch. 7 « une seule main », ch. 10 « qui reçoit quoi », ch. 13 « propagation »).

**Relevé** : `travail/ULTRA/UPLOADS-1214.md` (bus `coord/bus-1111`). Les uploads déjà reliés (Tankbeleg MA, LN, Kontrolle,
LV, Material, …) ne sont pas touchés.

**Serveur** (`20261214200000_zwilling_uploads_verbunden.sql`, additif : fonctions neuves et un déclencheur, aucune table créée
ni modifiée, aucune fonction existante redéfinie, aucune table de paie lue, aucun DELETE) :

- `trg_98_zwilling_uploads` : AFTER INSERT OR UPDATE OF value ON `app_state`. Il ne se déclenche que pour `state:fuhrpark`,
  `state:qualis` et `state:verwaltung`. Il n'écrit que dans `zwilling_fakten` et ne bloque jamais l'écriture qui l'a
  déclenché.
- **TÜV-/HU-Bericht** déposé dans le Fahrzeug-Postfach (pièce neuve d'art `tuev`) :
  - Fait ouvert : « TÜV-Bericht eingegangen — neues TÜV-Datum eintragen ». Ligne du catalogue `5419ac8929` (« Neues TÜV-Datum
    eintragen »), profil `fuhrpark`, objet `fahrzeug` (empreinte de `fahrzeug-id:<id>`, sans plaque).
  - Il se ferme quand le `tuevBis` du véhicule change. La règle existante `fahrzeug_tuev_laeuft_ab` suit alors d'elle-même.
  - Il se ferme aussi quand la pièce ou le véhicule disparaît.
- **ADAC-Ausweis** déposé dans le Fahrzeug-Postfach (pièce neuve d'art `adac`), sur le même modèle que le TÜV :
  - Fait ouvert : « ADAC-Ausweis eingegangen — neues ADAC-Datum eintragen ». Ligne du catalogue `42e3dce656` (« ADAC-Daten
    speichern / ADAC-Ausweis hochladen »), profil `fuhrpark`, objet `fahrzeug`.
  - Il se ferme quand le `adacBis` du véhicule change, ou quand la pièce ou le véhicule disparaît.
  - Non touchés : la Versicherung (montants, Kfz-Kosten) et la Werkstatt-Rechnung d'une Panne (coûts de réparation, déjà
    suivie par le Netz : S60 → `fahrzeug_schaden`).
- **Nachweis** déposé par le Mitarbeiter (entrée de `state:qualis` qui reçoit son fichier, à la création ou par
  « Datei nachreichen ») :
  - Fait ouvert : « Nachweis eingereicht — prüfen und übernehmen ». Ligne du catalogue `79d494a15d`, profil `verwaltung`,
    objet `person` (empreinte de `person|<maId>`, sans nom ni type de pièce).
  - Il se ferme à l'Übernahme (`maDokumente` porte `dok-q-<id>`). `ma_nicht_planbar` suit alors par son propre chemin.
  - Il se ferme aussi quand l'entrée ou son fichier disparaît.
- Le fait est servi par `zwilling_fakten_lesen`, aux titulaires, aux profils de la ligne du catalogue et à la Vertretung du
  jour. Aucune action automatique : le fait demande un geste humain, et c'est ce geste qui ferme l'attente.

**AUS** : aucun fait n'est ouvert. Tant qu'aucun fait d'upload n'est ouvert, le déclencheur rend la main sans rien écrire : la
base est celle d'aujourd'hui (prouvé par le banc ③). Si la clé est éteinte après un essai, il ne fait plus que fermer ce qu'il
avait ouvert.

**Coût** : quand la clé est allumée, ou qu'un fait d'upload reste ouvert, chaque écriture de ces trois clés relit leur JSON
(ancien et nouveau). Clé éteinte et rien d'ouvert : une lecture d'index sur `zwilling_fakten`, rien d'autre.

**Banc** : `src/__tests__/ultra-uploads-1214/uploads-zwilling-pglite.test.js`. Rouge sans la migration (7 échecs sur 9), vert
avec (9 sur 9) ; cas ADAC ajouté ensuite : rouge 3 échecs sur 10, vert 14 sur 14 (avec le banc client), en UTC et en Europe/Berlin. `vertretung-pglite` connaît la migration.

**Retour** : clé ≠ "an". Inverse serveur : `supabase/rollback/20261214200000_zwilling_uploads_verbunden_inverse.sql`. Il retire
le déclencheur et les fonctions ; les faits restent, et ceux encore ouverts sont fermés (`zu = inverse`). Rien n'est effacé.

**Photo du signalement d'écart (client seulement, pas de serveur)** : `MaAbweichungMelden` portait un champ photo qui ne
s'affichait jamais (aucun hôte ne passe `onFoto`). Clé AN : le champ « Foto (freiwillig) » paraît ; la photo est rangée par le
magasin existant (`prepFile` + `saveFile`, images seulement, 1600), identifiant `nkf-…`, portée par `herkunftRef` (la référence que
la porte avait déjà). Deux MA qui signalent le même fait avec deux photos restent UN dossier (R3.3) : la seconde photo va dans
l'Ergänzung (son champ `ref` existait). Le registre QM montre « Foto ansehen » (lecteur existant `useDateiAnsicht` →
`DateiVorschau`). AUS : formulaire, registre et règle de doublon à l'identique (banc `abweichung-foto.test.jsx` ①③,
`aus-md5` inchangé). Les hôtes gardent leur nombre de lignes. Captures 390 et 1440, AUS et AN :
`src/__tests__/ultra-uploads-1214/browser/captures-foto-1214.mjs`.

**Laissés, avec leur raison** : voir `travail/ULTRA/RENDU-3.md`.
