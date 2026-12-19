# concept:v2_ein_ausfuehrer_1219 — V2 · ein einziger Ausführer (Vernetzung), keine Ausführung ohne gespeicherte Entscheidung (compte 3, lot K-R6, 19.12.2026)

**Clé** : `read_from["concept:v2_ein_ausfuehrer_1219"] = "an"` — **livrée AUS** (absente). **Empfehlung: an** — après la pose de la migration
`supabase/migrations/20261219683100_v2_ein_ausfuehrer_1219.sql` et avec `concept:v2_dossier_1218`, `concept:vernetzung_1217`, `vernetzung:ausfuehrer_1217`.
Lue au client par `src/modules/v2/ausfuehrung/einAusfuehrer.js` (`einAusfuehrerAn`, carte passée par l'appelant de `ausfuehren`) et au serveur par
`public.v2_ein_ausfuehrer_an()`.

**Profil** : kein eigener Bildschirm. Wirkt für das Büro mit Zwilling-Regler (Geschäftsführung, Disposition), das Entscheidungen anlegt und ausführt
(„Entscheidung anlegen“, „Ausführung der Entscheidungen“). Ein Mitarbeiter-Konto sieht und ruft nichts (Garde `zwilling_regler_garde`, unverändert).

## Ce qui existait déjà (essai e47cec2c41, non refait)

- Le dossier de décision **stocké** (`concept:v2_dossier_1218`, migration 20261218490000) : objet, diagnostic (date de référence, versions, sources
  « gelesen » / « nicht gelesen »), options ; QUI et QUAND posés par le serveur ; l'état de l'ordre lu à la source (jointure). Décider passe par
  `stufeHandeln` de la Vernetzung (`dossier/speicher.js`), Ja / Nein / Rückgängig par la Vernetzung (`V2Ausfuehrung.jsx`).

## Ce que fait la clé AN (concept 14.1-14.3, 12.2 ; LISTE-RESTE-V2 R6 ; étude-2 E2-038, E2-120, E2-141)

- **Serveur** (migration écrite seulement, jamais appliquée par le compte 3) : déclencheur `v2_auftrag_braucht_entscheidung` (BEFORE INSERT sur
  `zwilling_auftraege`) — aucun ordre de clé `v2dossier:<id>:<option>` n'est inséré si le dossier n'est pas stocké en phase « gespeichert », ou si
  l'option n'y figure pas (23514 « Keine gespeicherte Entscheidung » / « Option nicht im gespeicherten Dossier » / « Entscheidung nicht offen »).
  Un dossier déjà décidé avec exactement cette clé reste admis (réessai). Les autres ordres de la Vernetzung ne sont pas touchés.
- **Client** : `ausfuehren()` (`v2/ausfuehrung/ausfuehren.js`), le second exécuteur V2 (appelé par aucun écran), n'envoie plus rien par ses
  `haende` : la vérification de ce qui est déjà parti reste (R33), chaque opération ouverte est rendue `ueber_vernetzung` —
  « Ausführung nur über die Vernetzung: gespeicherte Entscheidung wählen. » (`lauf: "vernetzung"`).
- **Inventaire** `AUSFUEHRUNGS_WEGE` (`einAusfuehrer.js`) : chaque chemin d'écriture de `src/modules/v2` avec sa classe (vernetzung, dossier,
  marke, abgeschaltet) ; le banc balaie `src/modules/v2` et échoue si un chemin d'écriture n'y figure pas.

## Standardwerte

- Format de clé d'ordre : `v2dossier:<ent-16 hex>:<id d'option>` (celui de `speicher.js`). Phase admise : « gespeichert » (ou « entschieden » avec la même clé).
- Aucune durée, aucun montant, aucune valeur à régler.

Lohn/Projekte : manuell, auf Wunsch des Chefs (aucun geste de paie n'est proposé ni exécuté ; ce lot n'y touche pas).

## AUS

Clé absente ou ≠ « an » : le déclencheur rend la ligne telle quelle, `ausfuehren()` se comporte exactement comme avant (banc : mêmes sorties, source
= base + deux compléments de ligne, aucune ligne ajoutée). Migration non posée : rien ne change.

## Rückweg

Remettre la clé à « aus » (`read_from["concept:v2_ein_ausfuehrer_1219"] = "aus"`) : effet immédiat, rien à défaire. Inverse SQL :
`supabase/rollback/20261219683100_v2_ein_ausfuehrer_1219_inverse.sql` (déclencheur et fonctions retirés ; aucun ordre touché, nie löschen).
Retrait client : supprimer `einAusfuehrer.js` et rendre à `ausfuehren.js` ses deux lignes d'avant.
