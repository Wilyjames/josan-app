# A.q-waechter — dette s1-waechter (00 h–01 h Berlin) + bancs datés · rapport (11.11.2026)

Branche `a/q-waechter-1111` (depuis `claude/coord-trains-27-28-pamhni` @2a8b95bc09). Pas de PR. Aucune migration de ma main. Rien de posé, rien de déployé. `App.jsx`, `styles.js`, `roles.js`, `src/lib` : non touchés.

## WAGON 1 — s1-waechter entre 00 h et 01 h Berlin

### Verdict : (b) faute dans le CODE (SQL), pas dans le banc

- `dokumente_ablauf_pruefen()` (dernière définition : `supabase/migrations/20261108120000_sante_prod_s1_dokument_ablauf_ohne_zwilling.sql:60`, `v_tage := r.ablauf_am - current_date;`) compte au jour de la SESSION (UTC, cron et PostgREST). Le reste du tick (`waechter_uhr_ticken`, `dok_ablauf_ma_glocken`) compte au jour de Berlin. De 00:00 à 01:00 à Berlin l'hiver (00:00–02:00 l'été), le J-7 / J-30 du bureau tombe un jour trop tard.
- Le banc s1 a raison de poser ses pièces à « jour de Berlin + 7 » : c'est la règle de la maison (décision n°32 : « CORRIGER par migration neuve (jour de Berlin), lot H »). Je ne l'assouplis pas.
- La correction EXISTE : migration `20261111301000_sante_prod_ablauf_berliner_tag.sql` sur `a/lot-h-banc-rapide-1111` (M1.lot-h, non posée). Je ne la refais pas et je ne touche pas `s1-waechter-uhr-ticken-t23-pglite.test.js` (le lot H le touche : cas (f), heure tenue).

### Preuve (horloge du processus déplacée, session PGlite en UTC)

Outil : `src/__tests__/sante-prod/horloge/` (voir plus bas). `s1 s2 s3` = `src/__tests__/sante-prod` (3 fichiers).

| instant (UTC) | à Berlin | candidate train 30 @2a8b95bc09 | lot H @e6b35ddcb (avec 301000) |
|---|---|---|---|
| heure réelle (11.11, 04:45 Berlin) | — | code 0 · 23/23 | code 0 · 26/26 |
| 2026-11-20T12:00Z | midi | code 0 · 23/23 | — |
| 2026-11-20T23:30Z | 00:30 hiver | **code 1 · 3 rouges** (b) (d) (d') | code 0 · 26/26 |
| 2027-06-14T22:30Z | 00:30 été | **code 1 · 3 rouges** | code 0 · 26/26 |
| 2027-06-14T23:30Z | 01:30 été | — | code 0 · 26/26 |
| 2027-03-27T23:30Z | 00:30, nuit du passage à l'heure d'été | **code 1 · 3 rouges** | code 0 · 26/26 |
| 2027-03-28T00:30Z / 01:30Z | 01:30 CET / 03:30 CEST | — | code 0 / 0 · 26/26 |
| 2027-03-28T22:30Z | 00:30, lendemain | **code 1 · 3 rouges** | code 0 · 26/26 |
| 2026-10-24T22:30Z | 00:30, nuit du retour à l'heure d'hiver | **code 1 · 3 rouges** | code 0 · 26/26 |
| 2026-10-25T00:30Z / 01:30Z | 02:30 CEST / 02:30 CET | code 0 · 8/8 (s1 seul) / — | code 0 / 0 · 26/26 |
| 2026-10-25T23:30Z | 00:30, lendemain | — | code 0 · 26/26 |
| 2026-12-31T23:30Z | 01.01.2027 00:30 | — | code 0 · 26/26 |

Les changements d'heure n'ajoutent AUCUN rouge propre : la faute est la même heure (deux l'été), tous les jours.
Les trois rouges, mot pour mot : « (b) un document qui expire dans 7 jours… », « (d) ne double aucune cloche « Dokument läuft ab »… », « (d') ordre inverse… ».

### Ce qui reste, trouvé en rejouant

1. **F-S4 (SQL, hors 301000) — 13 fonctions du schéma public lisent encore `current_date`** après toutes les migrations du dépôt : `app_state_ma_nahe_sicht(text)`, `app_state_ma_nahe_wochen(text)`, `d5_schreib_zeile_gleich(text,text,text,text)`, `dokument_status_wert(date,integer[])`, `dokument_typ_gedeckt(uuid,uuid)`, `dokumente_ablauf_pruefen()` (→ 301000), `kosten_zuordnung_verbuchung()`, `kvs_verwaltung(text,text,bigint,text)`, `kvs_verwaltung_paritaet()`, `push_erreichbarkeit()`, `rechnung_zuordnung_erloes()`, `team_schulung_zuweisen(text,uuid,text,date,text)`, `uebernahme_verwaltung()`. Prouvé pour `dokument_status_wert` : à 00:30 Berlin, une pièce échue la veille rend `laeuft_ab` au lieu de `abgelaufen` (4 instants, dont les deux nuits de changement d'heure). Banc `.rouge` : `src/__tests__/sante-prod/s4-jour-de-berlin-sql-pglite.rouge.mjs` (5 rouges voulus ; hors suite ; à renommer `.test.js` quand la migration existe). → RENDU « FAUTE s4-jour-de-berlin » à A (migration NEUVE à numéroter, plage 20261111400000–409999) ; je n'écris pas de SQL.
2. **F-S5 (banc s1, fichier du lot H) — bombe au 01.07.2027** : `20260717000003_event_log.sql:237` pose les partitions de `event_log` jusqu'à juin 2027 en dur. Un banc qui bâtit le schéma après le 30.06.2027 écrit ses lignes d'audit dans `event_log_default` ; `event_log_partitionen_vorbereiten(3)` jette alors « updated partition constraint for default partition "event_log_default" would be violated by some row » → `waechter_uhr_ticken()` rend `teilweise` → s1 : 7 rouges sur 8 (vu à 2027-10-20T12:00Z, 2027-10-30T22:30Z, 2028-02-29 ; vert à 2027-06-15). En prod le cron mensuel `event-log-partitionen` prépare 3 mois d'avance : à VÉRIFIER par A (lecture prod en comptage : le job existe-t-il et les partitions 2027 avancent-elles ?). → RENDU « FAUTE s1 bombe 07.2027 » à M1.lot-h (son fichier).
3. La faute P021-O1 reçue de M1.r15a (`scripts/r33/boot-bank/welt.mjs:99`) est DÉJÀ corrigée par le lot H (LOT H 2, 441107267, P013-F6) : rien à refaire, ack.

## L'OUTIL — l'horloge déplacée des bancs

- `src/__tests__/sante-prod/horloge/setup-horloge.mjs` : setup vitest ; avec `BANC_HORLOGE=<ISO>`, `Date` est décalé (il avance, il n'est pas gelé ; PGlite suit). Sans la variable : rien.
- `src/__tests__/sante-prod/horloge/vitest.horloge.config.mjs` : la config de la maison + ce setup en premier. `vite.config.js` n'est PAS touché (le lot H le touche) : la suite normale ne change pas.
- `src/__tests__/sante-prod/horloge/horloge-deplacee.test.js` : sentinelle (4 tests).
- Rejeu : `BANC_HORLOGE=2026-11-20T23:30:00Z npx vitest run --config src/__tests__/sante-prod/horloge/vitest.horloge.config.mjs <fichiers>`.

## WAGON 2… — BANCS DATÉS (en cours)

Méthode : la suite ENTIÈRE (`src/__tests__ src/lib src/components src/modules`, 6 tranches, `--maxWorkers=4`) rejouée à l'horloge déplacée, TZ du conteneur (Europe/Berlin), à 5 instants : 2026-11-11T23:30Z (00:30 Berlin, hiver), 2026-12-31T23:30Z (31.12 UTC / 01.01 Berlin), 2026-11-15T12:00Z (dimanche), 2028-02-29T12:00Z, 2027-06-14T22:30Z (00:30 Berlin, été). Chaque rouge est rejoué SEUL au même instant puis SEUL à l'heure réelle : rouge déplacé + vert réel = banc daté. Résultats : à venir ici, par propriétaire.

## BANCS (codes nus)

| quoi | code | compte |
|---|---|---|
| `src/__tests__/sante-prod` (s1 s2 s3) à l'heure réelle, avant | 0 | 23 verts |
| s1 s2 s3 à 23:30Z hiver / 22:30Z été / 2 nuits de changement d'heure, candidate | 1 | 3 rouges (s1 (b) (d) (d')) — faute de code, corrigée par 301000 (lot H) |
| s1 s2 s3 sur lot H @e6b35ddcb, 15 instants | 0 ×13, 1 ×2 | 26 verts ; les 2 codes 1 = 2028-02-28/29 : F-S5 (bombe partitions) |
| `src/__tests__/sante-prod/horloge` (sentinelle), réel et à 2028-02-29T12:00Z | 0, 0 | 4 verts |
| `s4-jour-de-berlin-sql-pglite.rouge.mjs` (BANC_ROUGES=1) | 1 | 5 rouges VOULUS |
| eslint sur mes fichiers | 0 | |

## MIGRATIONS

Aucune de ma main. Demandée à A : un numéro (plage 400000) pour F-S4.

## POINT D'ARRÊT

Wagon 1 (s1) livré : verdict + outil + banc `.rouge` S4. Wagon 2 : rejeu de la suite entière en cours (instant 1/5).
