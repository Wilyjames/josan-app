# W2-offenbach-rouges-pret de52c7ee13

Branche **`m40w2/offenbach-rouges-1206` @ de52c7ee13** : 6 commits signés M40-W2 sur la prod **ad752bd529**. Poussée, sans PR.
- **Aucune migration.** Aucun droit changé, aucun intouchable touché, aucun calcul de paie, aucune clé neuve.
- Fichier de défauts : les **4 rouges sont verts** (13/13), en UTC et en Berlin.

| défaut | commit | ce qui a été fait |
|---|---|---|
| D1 | 18c012de85 | Le cas suit **ta porte** : les propositions d'appel D1 (`projekte:ln_abruf_vorschlag_1204`, AN). Le LN X-2027-0004, à sa forme réelle (tabellen, Freigabe de la version), passe par `abrufVorschlaegeFuerProjekt` → `abrufAusVorschlag` → `abrufHinzufuegen`. **Le scénario y arrive** : aucun pont à corriger. L'assertion d'hier est gardée mot pour mot (le LN est dans le Los). S'y ajoutent les quantités exactes (`01.01.0010` : 8, `0020` : 1, `01.02.0010` : 16, `0020` : 2), le statut « RE fehlt », l'idempotence (deux clics = un Abruf), et le fait qu'un LN repris n'est plus proposé. Le clic lui-même est prouvé par `d1-abruf-uebernehmen-1206`. **Rien d'automatique à la Freigabe.** |
| D2b | 19e5345177 | Correction M10-C5 déjà en prod (`projekte:lv_summe_tracker_1204`, AN d'après ta carte). Le cas pose cette clé, l'assertion ne change pas. AUS = hier : `c5-kopf`. **D2** était déjà vert (M10-C5, `lvCockpit.js`, sous la clé du modèle) ; même racine, rien à faire. |
| D6b | feaf40366d | Même chose avec `projekte:ln_menge_ab_null_1204`. AUS = hier : `c5-schalter`. |
| D6a (données) | c228cff977 | Même chose avec `projekte:ln_zeile_korrigieren_1204`. |
| **D6a (écran)** | 8bb36d85e2, puis de52c7ee13 | **Le geste neuf**, dans `TrackerLos.jsx` (vue Los du LV & Lose et du Nachtrag-Modell), sous la **même** clé `ln_zeile_korrigieren_1204`, AN en prod : **il sera visible dès la pose.** Détail ci-dessous. |

## D6a, le geste à l'écran (à savoir pour la relecture)
- **Qui le voit.** Avec le droit d'écrire (`darf`, comme les autres champs de la ligne) et la clé AN : un bouton « Korrigieren » (44 px) **dans la cellule LN-Nr.** de chaque ligne LN.
- **La carte.** Le bouton ouvre, sous la table, une carte : LN-Nr., LN-Datum, Rechnungs-Nr., puis les Mengen de toutes les positions du LV (vide ou 0 = pas de quantité). Boutons : « Korrektur speichern », « Abbrechen », « Zeile entfernen » ; ce dernier demande confirmation (« Ja, entfernen » / « Nein »).
- **L'écriture.** Elle passe par **la porte existante** (`onSpeichern` → `projekteRepository.aendern` → Verlauf `projekt_geaendert`), avec les patches M10-C5 (`lnFeldPatch`, `lnZeileEntfernenPatch`).
  - Un patch ne contient que les champs qui changent.
  - **Garde :** la porte relit l'état. Si la ligne visée a changé entre-temps (autre onglet, index décalé), rien n'est écrit (« Diese LN-Zeile wurde inzwischen geändert »). On ne corrige ni ne retire jamais la mauvaise ligne.
  - Une quantité négative est refusée et nommée, que la clé `ln_menge_ab_null` soit AN ou AUS.
- **AUS, ou sans droit :** le HTML de TrackerLos est **celui d'hier à l'octet** (md5 relevé sur ad752bd529, banc `offenbach-ln-zeile-geste-1206-aus`).
- **Bancs neufs.**
  - `offenbach-ln-zeile-geste-1206-aus` (3 tests) : AUS, « aus » et « true » à l'octet, avec et sans droit ; AN sans droit = hier ; AN avec droit, seul l'ajout diffère.
  - `offenbach-ln-zeile-geste-1206` (7 tests) : formulaire prérempli, un seul patch, lignes voisines intactes, garde « autre onglet », négatif refusé, rien à écrire, retrait confirmé, AUS sans bouton.
  - Mutants : sans la garde, 2 rouges ; sans la clé, 2 rouges.
- **Fiche :** `docs/schalter/projekte-ln-zeile-korrigieren-1204.md` complétée (« Nachtrag 06.12 »).
- **Mon premier passage était mauvais**, c'est la raison du commit de52c7ee13 :
  - à 1280, la colonne « Aktion » tombait hors de la table défilante ;
  - le champ date était trop étroit à 390.

## Captures AVANT / APRÈS
Dossier `travail/M10/GRAND-CHANTIER/captures/offenbach-rouges-1206/` : `avant/` = ad752bd529, `apres/` = de52c7ee13, README et script.
- Prises : 390 et 1280, clair et sombre, clé AUS puis AN ; vues Tracker et Nachtrag-Modell ; table, carte et confirmation.
- AN après :
  - 0 débordement, 0 élément hors écran ;
  - 0 cible sous 44 px ;
  - contraste le plus bas 5,78 (clair) et 5,52 (sombre) ;
  - aucun nom à l'écran ;
  - 0 erreur, 0 requête sortante.
- AUS après = avant.
- J'ai regardé les images moi-même.

## Défauts suivis ailleurs (`it.fails`)
`C1-D1` (circuit pglite) et `D-C2-7` (circuit Chromium) n'empruntent pas la porte D1 : ils attendent le LN dans le Los sans geste du bureau. **Ils restent rouges**, donc restent `it.fails`, sans changement. Ils n'ont pas été passés en `it`.

## Bancs et contrôles
- **Lot :** 227 fichiers (projekte, lv, offenbach-*, design, et tout banc qui importe TrackerLos, trackerDaten, lnAbrufTabelle ou eingabe), `--maxWorkers=2`.
  - UTC : 2084 verts, 17 expected fail, 5 rouges. Berlin : idem.
  - Les 5 rouges sont tous des défauts **C3 Mail**, hors mission : `offenbach-mail-1204-defauts-pglite` (D-C3-5, D-C3-6, D-C3-10) et `…-defauts-schirm` (2 × D-C3-8). **Ils sont identiques sur la prod pure ad752bd529**, rejoués ce soir.
- kontrollen `--pruefen` : rc 0.
- eslint : 0.
- echtzeit-karte `--check` : aktuell.
- D70 : 4 `VITE_SUPABASE_*` factices, 140 assets, seul `bank.supabase.co`. dist hors du dépôt.
- Manifeste : sans objet, aucune migration.

Garde-fous : aucun refus. Identité des commits : `M40-W2 <m40-w2@bus>`, celle de la règle du bus (ta mission écrivait `m40w2@bus`).
