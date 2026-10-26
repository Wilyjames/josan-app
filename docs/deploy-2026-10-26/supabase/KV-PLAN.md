# Plan KV → tables (audit Welle 2, 26.10.2026)

Mesure **en lecture seule sur la Production** (pg_stat depuis le 22.10.2026, `app_state` par
famille de clés). Les lectures de `app_state` par clé représentent **53 % du temps de la base**
(573 470 appels, 16,6 ms en moyenne). Chaque geste relit, puis réécrit la ligne **entière**
d'un domaine, et les gestes simultanés se disputent cette ligne (Kollision).

Cible : **une ligne par entité**, avec `version`/`updated_at`, une RLS par ligne et le temps
réel par table. Le plan a été validé par la coordination le 26.10. Aucune suppression ; les
`backup:*` ne sont pas migrés.

## Gabarit de chaque étape

1. **Migration** de la table : une ligne par entité, `daten` (l'entrée KV complète),
   `kv_version`, RLS, classe `tabellen_klassen`, publication temps réel.
2. **Backfill avec contrôle de parité** : `kv_spiegel_angleichen(domaine, anwenden)`.
   Sans `anwenden`, il ne fait que mesurer.
3. **Double écriture derrière un interrupteur** : le déclencheur `trg_95_kvs_<domaine>` sur
   `app_state`, coupé tant que `app_config.kv_spiegel.<domaine>` ne vaut pas `'an'`. Il ne fait
   jamais échouer l'écriture du KV ; les échecs vont dans `kv_spiegel_fehler`, sous forme
   d'empreinte, sans valeur.
4. **Bascule de lecture** par `read_from`.
5. **Rollback** : remettre le drapeau. Le KV n'est jamais vidé.
6. **Fin des écritures KV** seulement après observation (7 jours avec 0 écart et 0 erreur).

Mise en route d'un domaine (Deploy-Agent, après libération) :

```
node scripts/w2-kv/kv-spiegel.mjs schalter <domaine> an --ref <ref> --ja
node scripts/w2-kv/kv-spiegel.mjs anwenden <domaine> --ref <ref> --ja
node scripts/w2-kv/kv-spiegel.mjs paritaet alle            # Production, lecture seule
```

## Coût sur le chemin chaud (mesuré, PGlite)

`app_state` représente 53 % du temps de la base en Production. Le miroir ne doit donc rien
coûter aux clés qu'il ne copie pas. `scripts/w2-kv/trigger-messung.mjs` mesure ce coût sur
une seule base PGlite, avec toutes les migrations. Les scénarios alternent sur 9 tours de
1 000 écritures, et le tableau donne la médiane en µs par écriture. PGlite n'est pas la
Production : ces chiffres se comparent entre scénarios, pas aux temps de la Production.

| Scénario | µs/écriture | Écart |
|---|---|---|
| A — sans miroir, clé ordinaire | 576 | — |
| B — miroirs posés, clé ordinaire | 577 | **+1** (bruit ; A rejoué seul varie de ±20) |
| C0 — sans miroir, `state:dokumente` (50 documents) | 744 | — |
| C — miroir posé, interrupteur **coupé** | 934 | +190 |
| D — miroir posé, **allumé** (1 document change sur 50) | 2 234 | +1 490 |

- **Conception retenue après mesure.** Une seule paire de déclencheurs (`trg_95_kv_spiegel`,
  `trg_95_kv_spiegel_weg`) est reconstruite depuis le registre par
  `kv_spiegel_ausloeser_bauen()`. Sa clause WHEN n'est faite que de constantes
  (`key in (…)`, `left(key, n) = '…'`).
- **Ce qui a été écarté.** La première version posait 13 déclencheurs, avec la fonction
  d'interrupteur dans chaque clause WHEN. Elle coûtait **+224 µs à chaque écriture**, même sur
  une clé non miroitée.
- **Lecture de l'interrupteur** : uniquement pour les clés miroitées, `Index Scan using
  app_config_pkey`.
- **Ordre de grandeur en Production, clés miroitées coupées.** Les 8 clés concernées ont reçu
  environ 29 000 écritures entre le 22.10 et le 26.10. À +0,19 ms chacune, cela fait environ
  5,5 s en 4 jours, à comparer aux 6,4 Mo réécrits par chaque écriture de `state:dokumente`.
- **Interrupteur allumé.** Le coût D correspond à la lecture de l'ancienne et de la nouvelle
  valeur. Il dure seulement la phase de double écriture d'un domaine, qui s'allume un domaine
  à la fois.

## Inventaire et ordre (bénéfice mesuré d'abord, puis le risque)

| # | Clé (Prod) | Taille · versions 22.10→26.10 | Table | État |
|---|---|---|---|---|
| 1 | `state:eventlog`, `eventlog_stand`, `eventlog_archiv`, `eventlog_archiv_tag_*` (46 clés, 31,9 Mo) | 202 Ko · v66 951 ; v55 898 ; 1,6 Mo ; v4 366 | `event_log` | **P15 construit** (20261026200700). La reprise `verlauf_uebernahme_aus_kv` couvre aussi les tranches `archiv_tag_*`. Non exécutée. |
| 2 | `state:dokumente` | 6,4 Mo · v4 647 · 647 docs | `ausgangsdokumente` (existante, 0 ligne) | **Construit** : 20261026230100, miroir coupé |
| 3 | `state:notifv2` | 272 Ko · v5 638 · 807 avis | `notifications` (déjà `tables`, 1 840 lignes) | **Construit** : 20261026230400 + `kvAus` côté client, coupé |
| 4 | `plan:praesenz:*` (11 clés) | v9 448 | `plan_praesenz` (nouvelle) | **Construit** : 20261026230200, miroir coupé |
| 5 | `state:dispoprofiles` | 2,4 Ko · v7 198 | `dispo_profile` (nouvelle) | **Construit** : 20261026230300, miroir coupé |
| 6 | (fusionné dans 1) | — | — | les `archiv_tag_*` sont des tranches du journal |
| 7 | `state:dossiers` | 14 Ko · v3 759 · 3 dossiers | `dossiers` (nouvelle, classe `referenz`) | **Construit** : 20261026230500, miroir coupé |
| 8 | `app:stammdaten`, `state:lohnsaetze`, `plan:week:*` | v3 144 ; v2 676 ; v2 791 | `mitarbeiter`, `lohn_stundensaetze`, `plan_*` | **attend la décision S0x du Inhaber** (S01-S02-S04) |
| 9 | `state:kaskade_journal` | 15 Ko · v1 918 · 18 intentions | `kaskaden` (existante, 0 ligne) | **Construit** : 20261026230600, journal sans suppression ; `kaskade_zweige` non rempli (branches dans `daten`) |
| 10 | `state:verwaltung` | 188 Ko · v1 055 | `psa_artikel`, `urlaub_konto` (déjà `tables`) | après 8 |
| 11a | `state:sentinelle` | 38 Ko · v861 · 200 constats | `sentinelle_konstate` (existante, 0 ligne) | **Construit** : 20261026230700, append-only (la rotation à 200 n'efface rien) |
| 11b | `state:zeitbefunde` | 76 Ko · v443 · 171 Befunds | `zeitbefunde` (existante, 0 ligne) | **Construit** : 20261026230800 ; colonnes de présence/Ist/Durchführung non déduites (source dans `quellen` non mesurée) |
| 11c | `state:personalakte`, `state:fuhrpark`, `state:material` | v777 ; v551 ; v401 | `personalakte_dokumente`, `fahrzeuge` (**42 lignes déjà**), `material_*` | **non construit** : objets de réglages imbriqués ; `uebernahme_personalakte` touche aussi `presence` et `sonstige_antraege` (pas un miroir) ; `fahrzeuge` est déjà alimentée par un autre chemin, à mesurer avant tout miroir |
| 12a | `state:conf2` (+ `state:conf`) | 110 Ko · v375 · 90 entrées | `wochen_bestaetigungen` + `schicht_bestaetigungen` (0 ligne) | **Construit** : 20261026230900 ; rappelle la reprise d'origine `uebernahme_bestaetigungen()` (une seule règle de correspondance) |
| 12b | `state:unterkunft_entscheidungen`, `state:msgs` | 66 Ko · v324 ; 276 Ko · v97 | `unterkunft_*` ; `nachrichten` | **non construit** : correspondance des décisions d'hébergement à concevoir ; `msgs` appartient au domaine `chat` déjà câblé (`read_from.chat`) |
| 13 | `state:fuelreq`, `fileindex`, `chatindex` | v17 ; v25 ; v8 | — | **non construit, sans bénéfice mesuré** : réglages et listes d'index de chaînes, aucune entité, presque jamais écrits |
| — | `backup:*` | 5,3 Mo | — | **non migré** : rétention à décider par le Inhaber |

Avant chaque bascule, rejouer `scripts/audit-w2/kv-tabellen-messen.mjs` et
`scripts/w2-kv/kv-spiegel.mjs paritaet alle` : 0 écart exigé.

## Étapes 2 à 12 — ce qui est livré (branche `fix/w2-kv`)

- `20261026230000_kv_spiegel_grundlage.sql` : le socle. Il comprend `kv_spiegel_quellen`,
  `kv_spiegel_fehler`, l'interrupteur `kv_spiegel_an`, le déclencheur générique, les lecteurs
  `kv_eintraege`/`kv_aenderungen`/`kv_lesbar` et le backfill `kv_spiegel_angleichen`. Ce
  dernier est révoqué de tous les rôles d'API ; seul le SQL de déploiement peut l'appeler.
- **Étape 2, documents** : `ausgangsdokumente` reçoit `daten` et `kv_version`. Chaque document
  y a sa ligne, sans perte : les champs qui n'ont pas de colonne restent dans `daten`. Une
  entrée hors contrat (état hors des sept, `vorlage` absente) est notée et n'arrête pas les
  autres.
- **Étape 3, cloche** : `glocke_meldungen(p_typen)` permet à l'émetteur (les sentinelles) et au
  Postfach général de se relire sans `state:notifv2`, sous la même règle de lecture que la clé.
  L'interrupteur se pose en `read_from["notifications:kv"] = "aus"` (`backendFlag.kvAus`) et
  n'agit qu'en mode `tables`. Une fois posé, `sende`/`sendeAlle`/`zurueckziehen(Alle)`
  n'écrivent plus la copie, et l'id `nx-…` naît côté client. Absent, rien ne change.
- **Étape 4, présence** : une ligne par (semaine, page). Classe `system`.
- **Étape 5, profils Dispo** : une ligne par accès. Classe `referenz`. La parité ne rend que
  des comptes, aucune adresse.

Bancs : `src/__tests__/w2/kv-spiegel-pglite.test.js` (PGlite, 24 tests, étapes 2 à 12) et
`src/modules/notifications/__tests__/plan-kv-glocke-ohne-kv.test.js`.

### Points ouverts constatés en construisant (à trancher avant l'étape 6 de chaque domaine)

- **Cloche, cascade de suppression d'un chantier** (`lib/baustelleCascade.js`, vers la
  ligne 1274) : elle retire et ré-indexe les avis **dans `state:notifv2` seulement**. En mode
  `tables`, ce qui est déjà le cas en Production, les lignes de `notifications` du chantier
  supprimé restent ouvertes. Ce défaut existe déjà aujourd'hui et ne vient pas de ce plan.
  Correctif proposé : appeler `glocke_zurueckziehen` sur les ids retirés.
- **Lecteurs directs de `state:notifv2` encore présents** : `DiagnoseView` (diagnostic),
  `kw41Loeschplan` (plan de purge) et `backup.js`. Une fois la copie KV coupée, ils voient une
  copie figée. Il faut les passer à la table avant l'étape 6.
- **Étapes 2, 4, 5** : l'écriture applicative passe encore par le KV. L'étape 6 demande des
  portes d'écriture par ligne (RPC). Ce travail est prévu après observation du miroir.

## Rollback

En tête de chaque migration. Couper un miroir :
`update app_config set value = value - '<domaine>' where key = 'kv_spiegel'`.
