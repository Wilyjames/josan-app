# concept:v2_dossier_mehrere_auftraege_1220 — V2 · Entscheidungen: mehrere Aufträge je Dossier (n°105, lot 14, compte 3, 20.12.2026)

**Clé** : `read_from["concept:v2_dossier_mehrere_auftraege_1220"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_dossier_1218`.
Lue par le client (`src/modules/v2/dossier/speicher.js`, `mehrereAn`) ET par le serveur (RPC des opérations, migration écrite).

**Retour** : concept §14.1 « Exécution : liste des opérations, module responsable, dépendances, identité de requête et réponse
métier » ; §14.4 « conserver la confirmation de la voiture, suspendre les actions dépendant du logement » ; §14.6 (dépendance entre
ordres) ; §17.1. Hier : un dossier = UN ordre de la Vernetzung.

**Ce que fait la clé** :
- une option peut porter **plusieurs opérations** (id, geste, module, sorte, dépendances) ; `zumSpeichern` les garde (champs fermés,
  aucun texte libre, aucune paie) ;
- `mehrereEntscheiden` envoie chaque opération par la main de la Vernetzung (exécuteur unique), **chacune sa clé d'ordre**
  `v2dossier:<dossier>:<option>:<opération>`, dans l'ordre : dépendances d'abord, puis préparer → réversible → accord → irréversible ;
- **un échec ne suspend que ses suites** (directes et indirectes) : les autres opérations partent ; rien n'est rejoué ;
- le serveur note les ordres de chaque opération (il n'accepte qu'un ordre EXISTANT portant exactement la clé de l'opération).
`entscheiden` (un ordre) reste celui d'hier, clé AN ou AUS. Aucun écran ne change dans ce lot.

**Profil** : celui du dossier (Büro ; garde zwilling_regler_garde au serveur).

**Empfehlung: aus** tant que la migration n'est pas posée et qu'aucun écran n'appelle `mehrereEntscheiden` (BESOIN COORD2).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune opération de paie (refus ici et au serveur par la règle du dossier) ; aucun montant, aucun nom.

## À allumer avec
`concept:v2_dossier_1218`, l'exécuteur de la Vernetzung (`concept:vernetzung_1217`, `vernetzung:ausfuehrer_1217`).

## Migration (écrite, jamais posée par le lot) — BESOIN COORD2
`docs/plan-1217/compte3/besoins/concept-v2-dossier-mehrere-auftraege-1220.sql` et `…_inverse.sql` : table `public.zwilling_entscheidung_operationen`,
RPC `zwilling_entscheidung_operationen_melden(text, text, jsonb)` et `zwilling_entscheidung_operationen_lesen(text[])`. Absente : les ordres
partent quand même par la Vernetzung, le résultat dit `gespeichert: false`.

## Standardwerte
Au plus 12 opérations par option (`MAX_OPERATIONEN`, = borne du serveur) ; rang d'envoi : vorbereitend 0, umkehrbar 1,
zustimmungspflichtig 2, unumkehrbar 3 (concept §14.1 l. 1008) ; identifiant d'opération : lettres, chiffres, « _ . - » (80 au plus).

## Écarts
La porte des dépendances (`folgeTor`) est dans `dossier/speicher.js` et non dans `ausfuehrung/tore.js` : la règle 16.1 §1b (4) interdit à
dossier/ d'importer ausfuehrung/, et `speicher.js` n'importe que la carte des clés et l'acteur (banc a63). Aucun écran n'appelle encore
`mehrereEntscheiden` (écran « Entscheidung anlegen » hors de ce lot) ; dépend du lot 13 (branche de base).

## Rückweg
Clé « aus » : `mehrereEntscheiden` rend `{ lief: false, grund: "aus" }` sans appel ; `zumSpeichern` rend les options d'hier à l'octet (banc).
En base : l'inverse. Retrait complet : l'ajout « lot 14 » en fin de `dossier/speicher.js`, les 2 lignes marquées « lot 14 » de `zumSpeichern`,
la ligne de `pilot/plan.js`.

## Fichiers
`src/modules/v2/dossier/speicher.js`, `src/modules/v2/pilot/plan.js` (1 ligne), cette fiche, la migration écrite.

## Bancs
`src/modules/v2/dossier/__tests__/mehrere-auftraege-1220.test.js` (UTC + Europe/Berlin) ; `src/modules/v2/dossier/__tests__/mehrere-auftraege-1220-pglite.test.js`
(PGlite, NON PROUVÉ sous la garde n°46 : à jouer par COORD2 en mode autorisé).
