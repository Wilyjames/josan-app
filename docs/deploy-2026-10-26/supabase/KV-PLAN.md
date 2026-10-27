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
| 8 | `app:stammdaten`, `state:lohnsaetze`, `plan:week:*` | v3 144 ; v2 676 ; v2 791 | `mitarbeiter`, `lohn_stundensaetze`, `plan_*` | **Construit** (`fix/w2-kv2`) : 20261026231100 fiches, 231200 taux, miroirs coupés ; plan : **parité seule**, 231300 (voir ci-dessous) |
| 9 | `state:kaskade_journal` | 15 Ko · v1 918 · 18 intentions | `kaskaden` (existante, 0 ligne) | **Construit** : 20261026230600, journal sans suppression ; `kaskade_zweige` non rempli (branches dans `daten`) |
| 10 | `state:verwaltung` | 188 Ko · v1 055 | `urlaub_konto` (0 ligne) ; `ma_dokumente`, `dokument_typen`, `ma_funktionen` (0 ligne) | **Construit en partie** : 20261026231400, `urlaubKonto` seul ; pièces et fonctions **à décider** (voir ci-dessous) |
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

## Étapes 8 et 10 — ce qui est livré (branche `fix/w2-kv2`, base `fix/w2-kv`)

Mesuré en Production (lecture seule, 26.10.2026), puis construit sur le même gabarit,
miroirs coupés (aucune ligne `app_config.kv_spiegel` posée) :

| Domaine | Mesure Production | Ce que fait le miroir | Migration |
|---|---|---|---|
| `stammdaten` (`app:stammdaten` → `mitarbeiter`) | 87 fiches, toutes avec leur ligne ; 5 s'écartent sur les champs montrés (nom ×4 dont 3 par des espaces — S04 —, courriel ×1, départ ×1 — S0x) ; 14 lignes actives sans fiche (S0x) | fiche neuve/changée par **cette** écriture → `sd_fiche_ablegen` ; départ → `sd_austritt_ablegen` ; **n'écrit que si la ligne change** (sous-bloc annulé sinon), car `trg_05_fiche_version` monte la version à chaque mise à jour et l'écran écrit sur la version lue ; une fiche retirée n'éteint rien | 231100 |
| `lohnsaetze` (`state:lohnsaetze` → `lohn_stundensaetze`, `lohn_funktionszusaetze`) | 1 549 taux, 1 548 égaux, 1 écart (S0x) ; 0 Zusatz | taux neuf/changé posé si la ligne diffère (arrondi 4 décimales) ; taux retiré enlevé, comme `lohnsatz_schreiben` avec `satz` null ; **garde** : plus de 20 retraits d'un coup → aucun, noté `PKV02` ; sans ancienne valeur (backfill) → aucun retrait | 231200 |
| `plan` (`plan:week:*`) | 19 clés, 11 semaines en tables, 57 Kästen, **0 écart** | **aucun miroir** — parité `kvs_plan_paritaet()` seule | 231300 |
| `verwaltung` (`state:verwaltung.urlaubKonto` → `urlaub_konto`) | 14 comptes, tous 2026, 14 hommes retrouvés ; table vide, lue par personne | un compte par (homme, année), `genommen` → `verbraucht`, l'entrée dans `daten` ; une copie plus vieille n'écrase pas | 231400 |

- **Le rapprochement à la lecture reste allumé** (`quellenRegister.*.abgleichBeimLesen`),
  tant qu'un écrivain du KV existe. Le miroir applique la même règle (« le KV gagne »)
  au moment de l'écriture, sans attendre un lecteur qui a le droit. Le registre le nomme
  (`serverSpiegel`) et `KV_SPIEGEL` liste ces 3 domaines (test ⑦ de S01).
- **Pourquoi pas de miroir pour le plan.**
  - L'écran écrit déjà les tables d'abord (`plan_woche_schreiben`), puis la copie.
  - La lecture rapproche avec la garde KASTEN-01 : une copie plus pauvre ne retourne
    jamais aux tables. Cette garde se juge sur la forme dépaquetée du client
    (`packWeek`/`emptyBlock`, `sid` dans chaque jour) ; la recopier en SQL ferait une
    seconde règle.
  - `plan_woche_schreiben` a été mesuré au staging le 22.10 à 691 ms en moyenne et
    7,46 s au plus : il tiendrait chaque écriture du KV aussi longtemps.
  - Ce choix se réexamine si la parité montre un jour un écart.
- **Pourquoi pas les pièces du personnel (`maDokumente` → `ma_dokumente`).**
  - Chaque écriture de `ma_dokumente` déclenche `trg_60_planbar`. Une pièce
    Voraussetzung expirée met `mitarbeiter.planbar = false`, alerte Einsatzleiter et
    Verwaltung (« kritisch ») et pose un todo.
  - Les tables sont vides : cette règle ne joue aujourd'hui **nulle part**. Les remplir,
    c'est l'allumer. Mesuré : 0 homme concerné aujourd'hui, mais la règle jouerait à la
    première échéance (553 pièces, 118 à la corbeille, 3 d'un type inconnu).
  - **Décision du Inhaber requise.**
- **Pourquoi pas `maFunktionen` → `ma_funktionen`.**
  - La table a un autre écrivain prévu : `stammdatenTabellen.js` y pose les
    `funktionen` de la fiche.
  - Mesuré : sur 103 entrées, 62 égales à la fiche, 21 différentes, 20 sans fiche.
  - Deux sources pour une table : la correspondance est à décider.
- **Bancs.**
  - `src/__tests__/w2/kv-spiegel-schritt8-10-pglite.test.js` (6 tests). Ils couvrent :
    coupé par défaut ; la copie qui suit l'écran ne monte pas `fiche_version` ; la garde
    des 20 ; aucun déclencheur sur `plan:week:*` ; pièces non miroitées ; backfill puis
    0 écart.
  - Surcoût remesuré le 27.10 (`trigger-messung.mjs`, 11 clés exactes + 1 préfixe
    dans WHEN) : B − A = +19/+41/+51 µs. Sur `fix/w2-kv`, à la même heure et sur la même
    machine : +31/+65 µs. Ce sont des écarts de bruit, il n'y a pas de surcoût propre
    aux 3 clés ajoutées.
  - Mise en route : `node scripts/w2-kv/kv-spiegel.mjs schalter|anwenden stammdaten|lohnsaetze|verwaltung --ref … --ja`,
    puis `paritaet alle` (le plan y figure en parité seule).
- **Ordre conseillé.** D'abord le script S0x : sans lui, l'écart 661bv01 et le taux
  4pu4jhf/100 reviendraient à la première parité. Ensuite `stammdaten`, `lohnsaetze`,
  `verwaltung`.

## Concept de correspondance — personalakte, fuhrpark, material, unterkunft_entscheidungen

Mesuré en Production le 27.10, en lecture seule, avec des noms de champs et des comptes
seulement. **Aucune de ces quatre clés n'a été écrite depuis le 22.10** (`updated_at`) :
le bénéfice sur le chemin chaud est nul aujourd'hui. Les versions v777/v551/v401/v324
sont des totaux, pas un rythme.

| Clé | Ce qu'elle porte | Tables | Correspondance proposée | Ce qui bloque |
|---|---|---|---|---|
| `state:personalakte` (45 Ko) | `dokumente` : 461 entrées `{dateiId, fname, notiz, pruefungNotiz}` indexées par l'id de la pièce ; 454 de ces ids sont dans `state:verwaltung.maDokumente` ; `medizinischZugriffe` vide | `personalakte_dokumente` (0 ; clé primaire = `ma_dokumente.id`), `medizinisch_zugriffe` (0) | une ligne par pièce, **après** `ma_dokumente` ; `uebernahme_personalakte` n'est pas un miroir (elle n'écrit que pour une pièce qui existe, ne retire rien) | dépend de la décision `trg_60_planbar` (pièces) ; 7 entrées sans pièce restent sans ligne |
| `state:fuhrpark` (32 Ko) | `fahrzeuge` 48, `versicherungen` 34, `fuehrerscheine` 12, `zuordnungen` 3, `protokolle` 1, `einstellungen` 2 | `fahrzeuge` **42 déjà**, écrites par `fuhrpark/repository.js` en mode `tables` (miroir best-effort, `source_key` = id KV) ; les 42 lignes ont leur véhicule au KV, 6 véhicules du KV n'ont pas de ligne, 1 Kennzeichen diffère ; `fahrzeug_versicherungen`, `fuehrerscheine`, `fahrzeug_zuordnungen`, `fahrzeug_protokolle` : 0 | `fahrzeuge` : une ligne par véhicule, `source_key` = id, le reste dans `daten` ; `versicherungen` par id ; `fuehrerscheine` par homme (clé primaire `mitarbeiter_id`) ; `zuordnungen` **non** : le déclencheur `fahrzeug_zuordnung_sync` attend la correspondance mitarbeiter v1 ↔ uuid | deux écrivains de `fahrzeuge` : il faut d'abord couper le miroir client (ou le garder seul) ; à mesurer : les 6 manquants, le Kennzeichen |
| `state:material` (5,7 Ko) | `inventar` 23 `{name, kategorie, gruppe, bestand, mindest, einheit, lager, standort, preis, qrAnzahl, …}`, tout le reste vide | `material_katalog` 1 (écrit par la reprise du plan, par `name`), `material_bestand` 0 | `inventar` → `material_katalog` (par `name` normalisé) + `material_bestand` (par article × lager) | le catalogue est déjà alimenté par le plan (`uebernahme_plan_woche`, `on conflict (name)`) : un article du plan et un article de l'inventaire au même nom se fondent, il faut décider si c'est voulu |
| `state:unterkunft_entscheidungen` (66 Ko, la seule écrite le 26.10) | `kandidaten` 113, `entscheidungen` 8 (37 champs, dont coût, formule, prognose, auteur, motif, retrait) | **aucune table** pour les décisions ; `unterkunft_zuordnungen`, `unterkunft_belegungen` existent pour l'effet, pas pour la décision | une table `unterkunft_entscheidungen` (une ligne par décision, `daten` complet, retrait = colonnes, jamais supprimée ; classe `betrieb`) et `unterkunft_kandidaten` (une ligne par candidat, `entfernt*` en colonnes) | la décision « ne s'efface jamais » (BUGS-947 R1-17 : on marque) doit devenir une règle de table ; à valider avec l'Unterkunft |

Proposition d'ordre (rien n'est construit sans accord) :
1. `unterkunft_entscheidungen` : seule clé vivante, sans second écrivain, sans déclencheur métier.
2. `material` : petite, une décision de fusion de noms.
3. `fuhrpark`, après avoir choisi l'écrivain unique de `fahrzeuge`.
4. `personalakte`, après la décision sur les pièces et `trg_60_planbar`.

## Stufe C — hébergement, matériel, heures réelles, disponibilités, demandes d'absence, retours WhatsApp, contrôles EL, carburant de la semaine (branche `fix/w2-kv3`, livré le 27.10)

Neuf miroirs, interrupteur **AUS**, aucune donnée changée, aucune lecture déplacée :

| Migration | Clé → table(s) | Ce qui est copié |
|---|---|---|
| `20261027000200_kvs_unterkunft_entscheidungen` | `state:unterkunft_entscheidungen` → `unterkunft_entscheidungen` + `unterkunft_kandidaten` | une ligne par entrée (`id` du KV) ; homme : référence KV + uuid de la fiche si elle se résout ; Baustelle, von/bis (texte), `wahl`, `zurueckgenommen` / `entfernt` en colonnes ; `daten` = l'entrée |
| `20261027000300_kvs_material_inventar` | `state:material.inventar` → `material_inventar` | une ligne par article, nombres typés seulement s'ils sont des nombres ; les autres listes (vides) comptées dans `nicht_gespiegelt` |
| `20261027000400_kvs_ist` | `state:ist` → `ist_zeiten` (existante, 0 ligne, `betrieb` comme la clé) | la correspondance de la reprise `reprise_durchfuehrung_aus_kv` ; clé `<semaine>_<bloc>_<jour>_<poste>` → l'unique de la table ; une heure hors HH:MM ou un refus sans motif reste au KV et va au journal (mesuré : 0) |
| `20261027000500_kvs_verf` | `state:verf` → `ma_verfuegbarkeit` (existante, 0 ligne, `betrieb`) | homme × jour ; « plus » → `ja` (seule valeur positive écrite), « nein » → `nein`, case vide sans ligne ; un homme changé est réécrit en entier ; sans fiche → compté, jamais inventé |
| `20261027000600_kvs_antraege` | `state:antraege` → `abwesenheit_antraege` (neuve, `betrieb` comme la clé) | une ligne par demande ; typ/art/status/von/bis en colonnes ; l'homme n'est nommé que par son nom → NON résolu (le nom n'est pas une clé), reste dans `daten` |
| `20261027000700_kvs_warueck` | `state:warueck` → `whatsapp_rueckmeldungen` (existante, 0 ligne, `betrieb`) | la correspondance de la reprise `uebernahme_rueckmeldungen`, plus une colonne `daten` (l'enum de `quelle` n'a pas « telefon ») ; homme résolu par le nom SEULEMENT s'il est unique ; la décision déjà prise côté client est copiée sous `josan.intern`, valeur rendue ensuite |
| `20261027000800_kvs_elkontrolle` | `state:elkontrolle` → `einsatz_kontrollen` (existante, 0 ligne, `betrieb`) | la correspondance de la reprise ; seules les deux décisions (`bestaetigt`, `abgeschlossen`) font une ligne, un état dérivé la retire |
| `20261027000900_kvs_fuelwk` | `state:fuelwk` → `kraftstoff_wochen` + `kraftstoff_tageskosten` (existantes, 0 ligne, `betrieb`) | le dessin de la table : km, l → liter, eur, n → anzahl, fails → ohne_route… ; chaque jour de `proTag` → une ligne ; une semaine changée est réécrite en entier |
| `20261027001000_kvs_tankbelegzuordnung` | `state:tankbelegzuordnung` → `tankbeleg_zuordnungen` (existante, 0 ligne, `betrieb`) | les deux formes de la reprise, une ligne par chantier, lien par `beleg_key` ; **constat** : la reprise `uebernahme_tankbelegzuordnung_kv` écrit cinq colonnes absentes de la table (elle tomberait au premier Beleg) — le miroir écrit les colonnes réelles |

Écarts au concept ci-dessus, et pourquoi :
- **classe `referenz`, pas `betrieb`** : la sortie d'usine ne vide pas ces clés
  (`state:unterkunft_entscheidungen` n'est pas dans `KOMPLETT_LEEREN` ; l'inventaire
  matériel reste, garde wache2). Une table `betrieb` serait vidée quand sa clé reste :
  le Werksreset créerait l'écart au lieu de le suivre.
- **matériel : sa propre table, pas `material_katalog`** : le catalogue a déjà un
  écrivain (la reprise du plan, `on conflict (name)`) ; fondre deux sources par le nom
  est une décision, pas un miroir. La table est liée par l'id du KV ; le rapprochement
  `material_inventar` ↔ `material_katalog` reste à trancher.
- **le retrait d'une entrée est miroité** (comme les dossiers) : l'écran marque
  (`zurueckgenommen`, `entfernt`) au lieu d'effacer ; la règle « une décision ne
  s'efface jamais » reste celle du code client, la table la suit.
- erreurs de l'hébergement : empreinte + message fixe (l'entrée porte un nom).

**CONSTAT à trancher (produit)** : les décisions et candidats d'hébergement
**survivent au Werksreset** (la clé n'est pas dans `KOMPLETT_LEEREN`). Les tables
suivent la clé ; si la sortie d'usine doit les vider, c'est la clé qu'il faut ajouter
à `KOMPLETT_LEEREN` — et passer les deux tables en `betrieb` dans la même livraison.

## Proposition (non construite) — une cloche `ma:<ref>` sans compte

`glocke_empfaenger('ma:<ref>')` ne rend personne quand l'homme n'a pas de compte
(Staging : 51 cloches du KV sans destinataire). Proposition : à l'émission, une
cloche `ma:<ref>` dont l'homme n'a aucun profil **est redirigée vers la Disposition**
(`dispo:verwaltung`), avec le nom de l'homme dans le texte et un `ziel` vers sa
Personalakte — au lieu d'une ligne que personne ne lit. Décision du coordinateur :
documenter seulement (kvAus reste AUS).

## Rollback

En tête de chaque migration. Couper un miroir :
`update app_config set value = value - '<domaine>' where key = 'kv_spiegel'`.
