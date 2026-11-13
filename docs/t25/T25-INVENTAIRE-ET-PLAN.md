# T25 — Une seule façon de marquer « supprimé » : inventaire et plan (12.11.2026, A.chef-lib / M2.chef-lib-a)

Base lue : la prod coord/train-ecrans-5 @ed7fbec01e. Plage de numéros : M2 431300–431390.
Inventaire brut (table, colonne, migration:type:geste) : docs/t25/inventaire-colonnes.tsv (32 lignes, relevé par lecture des `create table` et `alter table … add column` de supabase/migrations).

## 1. Ce qui existe (colonnes de table)
| Convention | Tables | Sens |
|---|---|---|
| deleted_at timestamptz | 15 (baustellen, mitarbeiter, plan_wochen, unterkuenfte, ma_dokumente, ma_nachweise, psa_*, showroom_*, kosten_positionen, dokument_typen, presence, schulungen, sonstige_antraege) | **cible** « supprimé » |
| archiviert_am timestamptz | 8 (event_log, berichte, konversationen, team_*, push_subscriptions_archiv, ma_chat_sprachnachrichten, archiv.eventlog_kv_tage) | **autre sens** : archivé, toujours lisible. On le GARDE tel quel. |
| geloescht_am timestamptz | 5 : baustellen_fotos, buero_zeiten, fahrgemeinschaft_fahrten, material_stammdaten_tombstones, statistik_eigene_kosten | même sens que deleted_at |
| geloescht boolean | 3 : buero_zeiten (avec geloescht_am), datencenter_dokument_overlay, dokumentregister | drapeau sans date |
| entfernt boolean | 1 : unterkunft_kandidaten | drapeau sans date |

Hors colonnes : les blobs JSON de app_state portent aussi `geloescht` / `entfernt` (kraftstoff 20261027120000:174, tausch 20261028020600:98, unterkunft 20261027000200:141, client src/ : ~224 et ~335 fichiers). Ce n'est PAS dans T25 : le format des blobs est lu par l'app et les bancs ; on n'y touche pas.

## 2. Lecteurs des 8 tables à faire converger (prod @ed7fbec01e)
| Table | code src/ + functions | migrations | bancs |
|---|---|---|---|
| baustellen_fotos | 0 | 5 | 5 |
| buero_zeiten | 0 | 3 | 3 |
| fahrgemeinschaft_fahrten | 0 | 3 | 2 |
| material_stammdaten_tombstones | 0 | 4 | 1 |
| statistik_eigene_kosten | 0 | 4 | 2 |
| datencenter_dokument_overlay | 0 | 2 | 1 |
| dokumentregister | 23 | 14 | 44 |
| unterkunft_kandidaten | 3 | 3 | 4 |
Lecteurs SQL relevés : index partiels (`where geloescht_am is null`, `where not geloescht`), contraintes (motif obligatoire si supprimé : buero_zeiten l.617, statistik_eigene_kosten l.418, overlay l.619), un compteur de corbeille (baustellen_fotos l.1267), un upsert (statistik l.1838), un déclencheur (buero_zeiten l.851).

## 3. Plan de convergence (sans casser un lecteur, sans DELETE, sans renommer)
Principe : on n'enlève ni ne renomme AUCUNE colonne existante. On AJOUTE `deleted_at timestamptz` là où il manque, et un déclencheur BEFORE INSERT/UPDATE garde les deux formes égales :
- geloescht_am ↔ deleted_at : même valeur dans les deux sens (la dernière écrite gagne ; si les deux changent dans la même écriture et diffèrent : refus 23514).
- geloescht / entfernt (boolean) ↔ deleted_at : `true` sans date → deleted_at = now() ; deleted_at posé → booléen true ; deleted_at remis à null → booléen false.
- Remplissage initial dans la même migration : `update … set deleted_at = coalesce(geloescht_am, case when geloescht then <date connue ou now()> end) where deleted_at is null and (…)` — UPDATE seulement, aucun DELETE. Sonde avant/après : nombre de lignes « supprimées » identique sous les deux formes.

Lots :
- **Lot 1 — 431300** : les 6 tables sans lecteur client (baustellen_fotos, buero_zeiten, fahrgemeinschaft_fahrten, material_stammdaten_tombstones, statistik_eigene_kosten, datencenter_dokument_overlay). Pas d'interrupteur : aucun écran ne change (les lecteurs SQL lisent toujours l'ancienne colonne, qui reste juste). Bancs PGlite : par table, ① écrire l'ancienne forme → deleted_at suit ; ② écrire deleted_at → l'ancienne suit ; ③ remplissage initial = même compte ; ④ les contraintes de motif et les index partiels inchangés ; rouges sans la migration.
- **Lot 2 — 431310** : dokumentregister (geloescht) et unterkunft_kandidaten (entfernt), même migration de synchro. Les lecteurs client restent sur l'ancienne colonne.
- **Lot 3 (plus tard, AUS)** : les lecteurs client et SQL passent à deleted_at derrière read_from["t25:deleted_at_lesen"] = "an" ; l'ancienne colonne reste écrite par la synchro. Aucune suppression de colonne sans décision du propriétaire.

## 4. Règles
Migrations relues par M2.mig-a, posées par le coordinateur (staging, sonde, prod, sonde). Jamais de DELETE. App.jsx/styles.js/roles.js non touchés. Aucun navigateur.
