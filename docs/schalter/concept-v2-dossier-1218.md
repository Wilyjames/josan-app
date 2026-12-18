# concept:v2_dossier_1218 — V2 · Entscheidungsdossier gespeichert, ausgeführt von EINEM Ausführer (plan 1217, LOT R6, concept 14.1, 14.2)

**Clé** : `read_from["concept:v2_dossier_1218"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (après la pose de la
migration et avec la Vernetzung `concept:vernetzung_1217` + `vernetzung:ausfuehrer_1217`).
Lue par `src/modules/v2/dossier/speicher.js` (`speicherAn`) et au serveur par `public.v2_dossier_an()`
(migration `supabase/migrations/20261218490000_v2_entscheidungsdossier.sql`).

**Profil** : Büro mit Zwilling-Regler (Geschäftsführung, Disposition) — dieselbe Garde wie die Aufträge der Vernetzung
(`zwilling_regler_garde`). Ein Mitarbeiter-Konto sieht keine Entscheidungsdossiers.

**Rückweg** : clé absente ou ≠ "an" → chaque fonction de `speicher.js` rend `{ lief: false, grund: "aus" }` sans rien appeler,
chaque RPC répond 55000 avant toute lecture. Aucun écran n'importe `speicher.js` : app identique à l'octet (banc
`speicher-r6.test.js` ①). Inverse : `supabase/rollback/20261218490000_v2_entscheidungsdossier_inverse.sql` (fonctions retirées,
la table reste : nie löschen).

## Ce que fait la clé
- **Stocker** (`zwilling_entscheidung_speichern`) : le diagnostic (état de départ du dossier pur `entscheidung.js` : date de
  référence, versions, sources « gelesen » / « nicht gelesen », unités) et les options (variantes : hypothèses, solutions
  rejetées, coûts — « nicht gemessen » sans chiffre — et le geste Vernetzung de chaque option). Une fois : même id → le même
  dossier, rien n'est réécrit (un nouveau diagnostic donne un nouvel id).
- **Décider** (`entscheiden` → `zwilling_entscheidung_entscheiden`) : la variante choisie passe par **l'exécuteur de la
  Vernetzung** (`stufeHandeln`, `src/lib/vernetzung/ausfuehren.js`) avec la clé d'ordre `v2dossier:<id>:<option>`. Le serveur
  note le choix, **qui** (auth.uid) et **quand** (now), et la référence à l'ordre. Il n'accepte qu'un ordre EXISTANT de
  `zwilling_auftraege` portant exactement cette clé.
- **Exécution** : celle de la Vernetzung, sans changement (niveau revérifié au serveur ; 2 Vorschlag, 3 nach Ja,
  4 nach Einspruchsfrist mit Rückgängig ; 0/1 : aucun ordre, le dossier dit « keine Wirkung » / « nur Hinweis »).
  L'état d'exécution est **lu à la source** (jointure sur l'ordre), jamais recopié.
- **Verwerfen** : un dossier non décidé s'abandonne sans effet métier.

## Valeurs par défaut posées
- Délai d'Einspruch : celui du geste Vernetzung (24 Std. par défaut, `gesten.js`), aucun nouveau réglage.
- Niveau : celui du lecteur unique de la Vernetzung (`vernetzung_stufe`), aucun nouveau réglage.
- Taille : 1 à 20 options, 200 000 octets au plus par dossier ; lecture : 200 derniers dossiers.

## Ce que la clé ne fait PAS
- **Un seul exécuteur** : aucun second chemin d'écriture. `src/modules/v2/ausfuehrung/ausfuehren.js` (moteur pur, mains
  injectées) n'est ni appelé ni modifié ; `speicher.js` ne l'importe pas (banc ①).
- Aucun écran : l'écran d'exécution est le Lot E (plus tard). Aucune écriture métier dans la migration.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Une option dont le geste, l'Ablauf ou le module touche la paie est refusée
  (client et serveur, aussi par le domaine « lohn » du catalogue). Aucune clé de paie ni de motif d'absence (lohn, gehalt,
  stundensatz, brutto, netto, abwesenheitsgrund, krank, urlaub, motiv…), à toute profondeur du diagnostic, du mandat ou des
  options : refus (client `verboteneSchluessel`, serveur `v2_dossier_verbotene_schluessel`, 22023). Les projets restent manuels : aucun geste projet n'est
  posé par ce lot.

## Signaux
- Aucun signal neuf. **BESOIN COMPTE 1** (R4) : le lien signal → dossier (`signalPlan.js`) passera par l'id `ent-…` ou par la
  clé d'ordre `v2dossier:<id>:<option>`.

## Bancs (UTC et Europe/Berlin)
- `src/modules/v2/dossier/__tests__/speicher-r6.test.js` (9) : clé AUS, pureté, aucun import hors bancs, stockage, paie,
  décision par la vraie `stufeHandeln` (geste témoin), Ja → une écriture, niveau 1, Vernetzung AUS.
- `src/modules/v2/dossier/__tests__/speicher-r6-pglite.test.js` (5) : migration dans le monde complet — 55000, stockage unique,
  ordre de la Vernetzung exigé à la bonne clé, qui/quand serveur, état lu à la source, droits, classe `betrieb`, inverse.
