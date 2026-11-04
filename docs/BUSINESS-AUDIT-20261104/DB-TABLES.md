# DB-TABLES — tables, contraintes, RLS et qualité des données (Business-Audit 04.11.2026)

Source : constats G6 (back-end) et constats des groupes écran de couche BACK-DB / RLS / MIGRATION, contrôles de parité du groupe G6 (`ECRANS.csv`, lignes `groupe = g6`), migrations du train 5/6 (`MIGRATIONS.md`). Lectures faites sur staging en **lecture seule** (et production en lecture seule pour Q11) ; aucune écriture hors migrations et rattrapages décidés.

## 1. Modèle et vérité des données
- La vérité métier reste le magasin clé-valeur `public.app_state` (clés `state:*`, `plan:*`, `file:*`) ; les tables relationnelles `*_kv_*` en sont des **miroirs** tenus par les déclencheurs `trg_95_kv_spiegel` / `trg_96_kv_lese_form`, contrôlés par les fonctions `public.kvs_<famille>_paritaet()`.
- **Parité des miroirs (G6, 04.11 ~03:00, staging)** : 132 contrôles, 123 OK, 9 écarts :
  - `kvs_plan_index_paritaet` : `fehlt 12/12` → porte `plan_index_setzen` (20261103170100) en production (AUD-BACK-G6-008) ; parité à relire.
  - `kvs_stammdaten_paritaet` : `abweichend 136` (puis 120 après le rattrapage G6-001, prod 0) → explication confiée au lot B.
  - `kvs_verwaltung_paritaet` : Dokumente à parité (583/583, 0 `abweichend`), 112 documents `nicht_planbar_aktiv` signalés ; le compteur `abweichend` de la famille est tronqué dans la mesure → à relire avec la parité stammdaten (lot B).
  - 6 Edge Functions avec CORS ouvert → lot S2 déployé au train 5 (AUD-BACK-G6-024, AUD-D01-G1-003).
- **Écritures miroir** rendues incrémentales (20261103176500, lot g2-spiegel) : seules les lignes changées sont réécrites, ×1,3 à ×7,2 plus rapide, parité 0 écart sur 1700 pas.

## 2. Droits (RLS et GRANT)
- **Lecture MA (S1)** : 20261103180000 + interrupteur 20261103180290 en production depuis 04.11 13:04 — la session Mitarbeiter ne lit plus que sa liste blanche (`app_state_ma_leseliste` ∪ `app_state_eigen_spec`), l'écriture Dispo passe par la matrice, la Lesematrix est armée (AUD-D01-G1-001, AUD-D20-G5-001).
- **Plan, rôles « une colonne »** : garde de colonnes sur les tables de plan (20261104030000) ; la RPC `plan_woche_schreiben` doit recevoir la même garde → lot B (AUD-BACK-G6-002, S1, ouvert).
- **Tables mortes, accès client retiré (Q7, 20261104100000)** : `agg_kosten_baustelle`, `fahrgemeinschaften`, `kosten_zuordnungen`, `projekte`, `rechnung_register_zeilen`, `statistik_eigene_kosten`, `stats_rentabilitaet_baustelle`, `unterkuenfte`, `unterkunft_vertraege`, `unterkunft_zahlungen`, `unterkunft_zuordnungen` — COMMENT OBSOLET (20261104060000) puis REVOKE anon/authenticated. La vue de rentabilité est calculée côté serveur (`test:db` adapté).
- **Tables LN/Kraftstoff non alimentées (Q14d, 20261104100100)** : `ln_entscheidungen`, `ln_baustellen`, `ln_schichten`, `kraftstoff_lohnabzuege` — COMMENT OBSOLET + REVOKE client. `leistungsnachweise`, `kraftstoff_anfragen`, `kraftstoff_transaktionen`, `akten` restent ouvertes (utilisées).
- **Nachtrag** : décision gardée au serveur + Papierkorb `projekte`/`nachtraege` (20261104070000) ; `schreiben.nachtrag_entscheiden` retiré à l'einsatzleiter sur staging et prod (Q11, 20261104100200).
- **Lectures `using (true)`** pour tout utilisateur authentifié (17 politiques : `app_config`, `role_permissions`, `rechte_katalog`, `fahrzeuge`…) → lot B, table par table, sans retirer un droit utilisé par un écran (AUD-BACK-G6-036).
- Traces des changements de droits, comptes et appareils (20261103180350) ; `search_path` fixé pour les 78 fonctions de `public` (20261103180370) ; PIN masqués au journal (20261103180300) ; profils des sortants désactivés (20261103180310).

## 3. Contraintes et types
- Heures : le serveur lit l'heure comme l'écran (« 07.00-15.30 » sans von/bis, plus de « 25:00 ») — 20261104030900 (AUD-BACK-G6-005).
- Lignes de plan rattachées par `kv_id` d'abord, plus par le nom (20261104030100, AUD-BACK-G6-003) ; rattrapage exécuté (staging 58/20, prod 37/38, sauvegarde `audit_g6_nz_sicherung_20261104`).
- Versions de documents jamais datées après `now()+5 min` (20261104090100, AUD-D08-416) ; sauvegarde des lignes futures.
- Ist-Zeit : le MA déclare, il ne libère pas ; projection par personne (20261104080000).
- **Ouverts (lot B)** : CHECK des colonnes texte date/semaine (`woche_tag` du chat d'abord, AUD-BACK-G6-012), listes CHECK des statuts en NOT VALID (AUD-BACK-G6-013), argent en `numeric(12,2)` si aucun arrondi ne change (AUD-BACK-G6-014), `zuweisungen` presque vide (1 ligne / 2702) à déclarer OBSOLET ou alimenter (AUD-BACK-G6-006), 42 lignes `fahrzeuge` `imp-*` à archiver (AUD-D10-306).

## 4. Index, statistiques, maintenance
- Listes d'alerte au lieu de données muettes, maintenance `event_log` (partitions au-delà de 2027-06), ANALYZE des tables jamais analysées, 260 clés étrangères sans index traitées (20261104030600 : AUD-BACK-G6-004/010/011/015/016/033).
- `app_state_eigen_viele_lesen` sans assemblage quadratique (20261104030700) ; `app_state_datei_meta` sans parser le base64 (20261104030300) ; index du journal (20261103177500/177600) ; `chat_faden_bilanz` filtrée par clé (20261103177000).
- Rétention : `event_log` 6 mois (20261103180320) ; instantané `be_schluss_photo_kopie` (205 tables du 24.09) purgé après 6 mois, staging seulement (nur-staging/20261104030800, Q12).
- **Ouverts, non repris** : 21 erreurs miroir `kaskade_journal` (23505 `kaskaden_offen_unik`) depuis le 29.10 (AUD-BACK-G6-007) ; 2 lignes `monatsabschluesse` sans données (AUD-BACK-G6-009) ; 95 rechargements du cache de schéma PostgREST (AUD-BACK-G6-023) ; SQL ad hoc `chat_faden_bilanz` hors code (AUD-BACK-G6-021).

## 5. Qualité des données (constats ligne par ligne)
- Fiches Mitarbeiter actives incomplètes : 20/137 sans Funktion, 120/137 sans Personalnummer, 127/137 sans Eintritt (AUD-D02-G1-003, ouvert, non repris).
- Doublons de fiches actives et 64 inactives sans date de sortie, comptes actifs de sortants (AUD-BACK-G6-010/011 : listes d'alerte en production).
- Chevauchements de Schichten (9 cas, 13 personne×jour) → liste d'alerte (AUD-BACK-G6-004).
- 64 racines LNW doubles et versions identiques consécutives (jusqu'à 58 versions d'un document) → archivées (Q14c : staging 448, prod 50).
- Zuordnungen et contrats Unterkunft en double (AUD-D12-002/003) → corrigés à l'écran et dans la logique.

## 6. Table par table — constats rattachés
Liste générée à partir de `BEFUNDE.json` (tables citées par le constat), avec le statut final.

### agg_kosten_baustelle

- AUD-D12-008 (S3, BACK-DB) — Tables relationnelles mortes et divergentes de la vérité KV → **CORRIGÉ (83a9e57ed, a2fe3c537)**

### app_state

- AUD-D01-G1-001 (S1, RLS) — Un Mitarbeiter sans droit lit par REST ≈ 48 Mo d'état métier d'autrui : tous les file:* (PDF Lohnbuchhaltung/Bestätigungen/Durchführung du mois, signatures, Tankbelege, AU-Beschei… → **CORRIGÉ (train 6 (13:04) : 20261103180000 + interrupteur 20261103180290 (S1, l…)**
- AUD-D02-G1-003 (S3, BACK-DB) — Fiches Mitarbeiter actives incomplètes sans alerte : 20/137 sans Funktion, 120/137 sans Personalnr (DATEV-PNR), 127/137 sans Eintritt → **OUVERT — non repris dans OFFEN.md ni dans un commit : à affecter à un lot**
- AUD-D12-002 (S1, BACK-DB) — Zuordnungen en double (même maison, même Baustelle, mêmes dates) : têtes comptées deux fois → **CORRIGÉ (328bc6f8e)**
- AUD-D12-003 (S3, BACK-DB) — Trois contrats identiques de 444 € (2026-10-01→2026-10-01) actifs sur la même maison → **CORRIGÉ (328bc6f8e)**
- AUD-D14-001 (S1, RLS) — La décision « genehmigt/abgelehnt » d’un Nachtrag n’est gardée que dans le navigateur ; le serveur laisse tout porteur de schreiben.projekte écrire le statut → **CORRIGÉ (88b029e0e, ac85258c1)**

### baustellen_hinweise

- AUD-BACK-G6-002 (S1, RLS) — Rollen « eine Spalte » (kraftstoff, fuhrpark, materialwirtschaft, ln_manager) dürfen über plan.write JEDE Spalte von schicht_zeilen ändern (abgerechnet_name = wem die Stunden beza… → **OUVERT — Lot B**

### be_schluss_photo_kopie

- AUD-BACK-G6-031 (S3, MIGRATION) — 205 Kopien von Tabellen (Photo A vom 24.09, echte Personendaten) liegen dauerhaft auf Staging ; die Aufbewahrung 6 Monate (S2) erfasst dieses Schema nicht → **CORRIGÉ (369856ed9)**

### dokumente_versionen

- AUD-D08-415 (S3, BACK-DB) — Explosion des versions LNW (jusqu’à 58 versions d’un même document) et numéros de version manquants → **CORRIGÉ (bf30c0a1b)**
- AUD-D08-416 (S3, BACK-DB) — Versions LNW et Checklisten datées dans le futur (25.11, 26.11, 30.11.2026) sur Staging au 04.11 → **CORRIGÉ (a23b5f095)**

### event_log

- AUD-BACK-G6-033 (S4, MIGRATION) — Partitionen nur bis 2027-06 angelegt, kein Job legt neue an — ab 01.07.2027 landet alles in event_log_default (die Aufbewahrung löscht dort nur zeilenweise) → **CORRIGÉ (369856ed9)**

### fahrzeug_zuordnungen

- AUD-D10-306 (S3, BACK-DB) — Table fahrzeuge : 42 lignes « fantômes » invisibles à l’écran, et aktueller_mitarbeiter_id jamais tenu → **OUVERT — Lot B**

### fahrzeuge

- AUD-D10-306 (S3, BACK-DB) — Table fahrzeuge : 42 lignes « fantômes » invisibles à l’écran, et aktueller_mitarbeiter_id jamais tenu → **OUVERT — Lot B**

### ist_zeiten

- AUD-D07-G2-006 (S2, BACK-DB) — La projection ist_zeiten d’une saisie MA n’a ni mitarbeiter_id ni ma_name → **CORRIGÉ (62d76fa71)**

### kosten_zuordnungen

- AUD-D12-008 (S3, BACK-DB) — Tables relationnelles mortes et divergentes de la vérité KV → **CORRIGÉ (83a9e57ed, a2fe3c537)**

### kraftstoff_anfragen

- AUD-D08-417 (S3, BACK-DB) — Tables relationnelles LN et Kraftstoff vides ou figées : la vérité vit dans les blobs KV (state:dokumente 1,19 Mo, state:fuelreq) → **CORRIGÉ (83a9e57ed)**

### kraftstoff_lohnabzuege

- AUD-D08-417 (S3, BACK-DB) — Tables relationnelles LN et Kraftstoff vides ou figées : la vérité vit dans les blobs KV (state:dokumente 1,19 Mo, state:fuelreq) → **CORRIGÉ (83a9e57ed)**

### kraftstoff_transaktionen

- AUD-D08-417 (S3, BACK-DB) — Tables relationnelles LN et Kraftstoff vides ou figées : la vérité vit dans les blobs KV (state:dokumente 1,19 Mo, state:fuelreq) → **CORRIGÉ (83a9e57ed)**

### kv_spiegel_fehler

- AUD-BACK-G6-007 (S3, BACK-DB) — 21 Spiegel-Fehler state:kaskade_journal (23505 kaskaden_offen_unik) seit 29.10 unbehandelt ; Tabelle kaskaden 36 Zeilen bei 21 im KV → **OUVERT — non repris dans OFFEN.md ni dans un commit : à affecter à un lot**

### leistungsnachweise

- AUD-D08-417 (S3, BACK-DB) — Tables relationnelles LN et Kraftstoff vides ou figées : la vérité vit dans les blobs KV (state:dokumente 1,19 Mo, state:fuelreq) → **CORRIGÉ (83a9e57ed)**

### ln_baustellen

- AUD-D08-417 (S3, BACK-DB) — Tables relationnelles LN et Kraftstoff vides ou figées : la vérité vit dans les blobs KV (state:dokumente 1,19 Mo, state:fuelreq) → **CORRIGÉ (83a9e57ed)**

### ln_entscheidungen

- AUD-D08-417 (S3, BACK-DB) — Tables relationnelles LN et Kraftstoff vides ou figées : la vérité vit dans les blobs KV (state:dokumente 1,19 Mo, state:fuelreq) → **CORRIGÉ (83a9e57ed)**

### ln_schichten

- AUD-D08-417 (S3, BACK-DB) — Tables relationnelles LN et Kraftstoff vides ou figées : la vérité vit dans les blobs KV (state:dokumente 1,19 Mo, state:fuelreq) → **CORRIGÉ (83a9e57ed)**

### material_kv_eintraege

- AUD-D09-302 (S3, BACK-DB) — Retours supérieurs aux sorties sur 3 couples article/Baustelle, et « 72 Stück draußen » non rapprochable → **CORRIGÉ (b373129cd)**

### mitarbeiter

- AUD-BACK-G6-001 (S1, BACK-FN) — backfill leert mitarbeiter.funktionen bei JEDEM Lauf (liest m.funktion statt m.funktionen) — 117 Fiches am 29.10 22:00 geleert, Zeilen ≠ KV seitdem → **CORRIGÉ (3b7a4b69b)**
- AUD-BACK-G6-010 (S2, BACK-DB) — Aktive Logins von ausgetretenen Mitarbeitern (3) und verwaiste Verweise (profiles 2, konversationen 6, nachrichten 5) → **CORRIGÉ (369856ed9)**
- AUD-BACK-G6-011 (S2, BACK-DB) — Zwei AKTIVE Fiches mit gleichem Namen (Dublette) und 64 inaktive Fiches ohne Austrittsdatum → **CORRIGÉ (369856ed9)**
- AUD-D02-G1-003 (S3, BACK-DB) — Fiches Mitarbeiter actives incomplètes sans alerte : 20/137 sans Funktion, 120/137 sans Personalnr (DATEV-PNR), 127/137 sans Eintritt → **OUVERT — non repris dans OFFEN.md ni dans un commit : à affecter à un lot**

### monatsabschluesse

- AUD-BACK-G6-009 (S4, BACK-DB) — Spiegel monatsabschluss: Tabelle 4 Zeilen bei 2 Monaten im KV (2 Zeilen aus Übernahme L.8 ohne daten) → **OUVERT — non repris dans OFFEN.md ni dans un commit : à affecter à un lot**

### plan_bloecke

- AUD-BACK-G6-002 (S1, RLS) — Rollen « eine Spalte » (kraftstoff, fuhrpark, materialwirtschaft, ln_manager) dürfen über plan.write JEDE Spalte von schicht_zeilen ändern (abgerechnet_name = wem die Stunden beza… → **OUVERT — Lot B**

### plan_kv_index

- AUD-BACK-G6-008 (S3, BACK-DB) — plan:index ohne Spiegel: fehlt 12/12 → **CORRIGÉ (train 5 : 20261103170100 (porte plan_index_setzen) en production ; pa…)**

### plan_wochen

- AUD-BACK-G6-002 (S1, RLS) — Rollen « eine Spalte » (kraftstoff, fuhrpark, materialwirtschaft, ln_manager) dürfen über plan.write JEDE Spalte von schicht_zeilen ändern (abgerechnet_name = wem die Stunden beza… → **OUVERT — Lot B**

### profiles

- AUD-BACK-G6-010 (S2, BACK-DB) — Aktive Logins von ausgetretenen Mitarbeitern (3) und verwaiste Verweise (profiles 2, konversationen 6, nachrichten 5) → **CORRIGÉ (369856ed9)**

### role_permissions

- AUD-D14-001 (S1, RLS) — La décision « genehmigt/abgelehnt » d’un Nachtrag n’est gardée que dans le navigateur ; le serveur laisse tout porteur de schreiben.projekte écrire le statut → **CORRIGÉ (88b029e0e, ac85258c1)**

### schema_migrations

- AUD-D01-G1-002 (S2, MIGRATION) — 28 migrations d'origin/zug5 absentes de staging (20261103170000 … 20261103180395), dont la fermeture RLS S1, le masquage des PIN, l'Aufbewahrung, les index du journal et le search… → **CORRIGÉ (train 5 : 44 migrations appliquées staging puis prod ; 171300/180290…)**

### schicht_zeilen

- AUD-BACK-G6-002 (S1, RLS) — Rollen « eine Spalte » (kraftstoff, fuhrpark, materialwirtschaft, ln_manager) dürfen über plan.write JEDE Spalte von schicht_zeilen ändern (abgerechnet_name = wem die Stunden beza… → **OUVERT — Lot B**
- AUD-BACK-G6-003 (S1, BACK-DB) — Planzeilen zeigen auf die AUSGETRETENE Namensgleiche statt auf die aktive Fiche (Auflösung nur über Namen, kv_id ignoriert) — Stunden/Lohn der falschen Person → **CORRIGÉ (b1d53580a)**
- AUD-BACK-G6-004 (S2, BACK-DB) — Gleiche Person zur gleichen Zeit auf zwei Schichten (9 Überschneidungen, 13 Person×Tag doppelt) ohne Sperre oder Warnung in der Base → **CORRIGÉ (369856ed9)**

### schichten

- AUD-BACK-G6-004 (S2, BACK-DB) — Gleiche Person zur gleichen Zeit auf zwei Schichten (9 Überschneidungen, 13 Person×Tag doppelt) ohne Sperre oder Warnung in der Base → **CORRIGÉ (369856ed9)**
- AUD-BACK-G6-005 (S3, BACK-DB) — Typisierte Zeitspalten fast leer: 1692 von 2009 Schichten ohne von/bis — Serverrechnung (Überschneidung, Agg, Lohn) kann keine Zeit lesen → **CORRIGÉ (da9bd36b4)**

### stats_rentabilitaet_baustelle

- AUD-D12-008 (S3, BACK-DB) — Tables relationnelles mortes et divergentes de la vérité KV → **CORRIGÉ (83a9e57ed, a2fe3c537)**

### unterkunft_vertraege

- AUD-D12-003 (S3, BACK-DB) — Trois contrats identiques de 444 € (2026-10-01→2026-10-01) actifs sur la même maison → **CORRIGÉ (328bc6f8e)**
- AUD-D12-008 (S3, BACK-DB) — Tables relationnelles mortes et divergentes de la vérité KV → **CORRIGÉ (83a9e57ed, a2fe3c537)**

### unterkunft_zahlungen

- AUD-D12-008 (S3, BACK-DB) — Tables relationnelles mortes et divergentes de la vérité KV → **CORRIGÉ (83a9e57ed, a2fe3c537)**

### unterkunft_zuordnungen

- AUD-D12-002 (S1, BACK-DB) — Zuordnungen en double (même maison, même Baustelle, mêmes dates) : têtes comptées deux fois → **CORRIGÉ (328bc6f8e)**
- AUD-D12-008 (S3, BACK-DB) — Tables relationnelles mortes et divergentes de la vérité KV → **CORRIGÉ (83a9e57ed, a2fe3c537)**

### wochen_bestaetigungen

- AUD-BACK-G6-002 (S1, RLS) — Rollen « eine Spalte » (kraftstoff, fuhrpark, materialwirtschaft, ln_manager) dürfen über plan.write JEDE Spalte von schicht_zeilen ändern (abgerechnet_name = wem die Stunden beza… → **OUVERT — Lot B**

### zuweisungen

- AUD-BACK-G6-006 (S3, BACK-DB) — zuweisungen praktisch leer (1 Zeile bei 2702 Planzeilen) — Policies, Realtime und Trigger, die auf zuweisungen bauen, sehen nichts → **OUVERT — Lot B**
