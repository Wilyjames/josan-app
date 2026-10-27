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

## Lot 4 — une ligne par entité, outil commun (branche `fix/w2-kv4`, base `fix/w2-kv2`)

Même gabarit, miroirs coupés (aucune ligne `app_config.kv_spiegel` posée), migrations
`2026102701xxxx`. Formes mesurées en Production (lecture seule, 27.10.2026), contenu jamais copié.

- `20261027010000_kv4_teile_werkzeug.sql` : l'outil commun. `kv4_teile(valeur, spec)` lit les
  entités d'une clé selon une spécification de parties `{ teil, pfad, form, id }` : `liste`
  (identité = un champ ou plusieurs joints par `|`), `objekt`, `objekt2` (objet d'objets),
  `objektliste` (objet de listes d'horodatages), `wert` (la valeur entière). `kv4_spiegeln` applique
  le diff à une table de forme commune `(quelle, teil, eintrag_id, daten, kv_version)` ;
  `kv4_paritaet` compte (`fehlt`, `ueberzaehlig`, `abweichend`, `unlesbar`, `ohne_id`). Aucun rôle
  d'API n'y a accès.
- Deux familles de cibles :
  - **table existante** quand elle est dessinée pour la forme, sans autre écrivain ni règle
    métier : elle reçoit `daten` et `kv_version` ; le miroir n'efface que **ses** lignes
    (`daten` non NULL) ; la parité compte à part `andere_quelle` ;
  - **table neuve `<domaine>_kv_*`** quand la table de processus est celle d'un backend
    `tables` de l'application (second écrivain → doublons) ou que ses déclencheurs font une
    règle métier (cloche, note, chiffre d'affaires). Lecture : la règle de la clé
    (`app_state_lesbar(quelle)`), écriture : le miroir seul.

| Domaine (interrupteur) | Clé KV | Table | Pourquoi cette table |
|---|---|---|---|
| `chat` (préfixe), `msgs`, `dispomsgs` | `chat:konv:*`, `state:msgs`, `state:dispomsgs` | `chat_kv_nachrichten` (neuve) | `nachrichten` = backend tables du chat (il écrit la ligne ET le KV) ; `trg_04_nachricht_basis` force l'auteur |
| `ln` | `state:ln` | `ln_kv_nachweise` (neuve) | `leistungsnachweise` = backend tables du LN |
| `lnanfragen` | `state:lnanfragen` | `ln_kv_anfragen` (neuve) | la reprise `uebernahme_lnanfragen_kv` ne met rien à jour |
| `akten` | `state:akten` | `akten` | dessinée pour (nummer) |
| `qualis` | `state:qualis` | `ma_kv_qualis` (neuve) | `ma_nachweise` a deux sources (qualis + personalakte, lot 1) |
| `psaq` | `state:psaq` | `psa_quittungen` | `einsatz_ref` = la clé |
| `wa` | `state:wa` | `wochenplan_versand` | (semaine, nom) = la clé ; `whatsapp_rueckmeldungen` = les réponses, avec cloche |
| `notifstatus` | `state:notifstatus` | `notification_quittungen` | (notif, lecteur) ; `notifications` jamais touchée |
| `geo`, `geoadr`, `route` (préfixes) | `geo:*`, `geoadr:*`, `route:*` | `geo_cache` | copie 1:1 clé/valeur |
| `dokumentationen` | `state:dokumentationen` | `dokumentationen` | `kv_id` ; les compteurs (`zaehler`) ne sont PAS miroités (`dokumentation_nummernkreise` a sa numérotation) |
| `dokumentregister`, `dokumentregister_zeiger` | idem | idem | dessinées pour ; backfill du registre AVANT les liens (clé étrangère) |
| `lohnkonfig`, `lohnabschluss`, `lohnklaerung` | idem | `lohn_konfig`, `lohn_abrechnungsstand`, `lohn_klaerungsfaelle` | identité = `source_key` de la reprise du 12.09 : une ligne reprise est reconnue |
| `lohnkosten` | `state:lohnkosten` | `lohnkosten_kv_perioden` (neuve) | une ligne par période |
| `erinner` | `state:erinner` | `bestaetigung_erinnerungen` (+`source_key`) | `erinnerungen` porte `trg_50_tankbeleg_stufe` |
| `koordination` | `state:koordination` | `koordination_kv_eintraege` (neuve) | `todos` : `trg_60_zuweisung` prévient le propriétaire |
| `notation` | `state:notation` | `notation_kv_eintraege` (neuve) | `stellungnahmen` : `trg_60_stell_aktiv` abaisse la note |
| `rechnreg`, `rechnungzuordnung` | idem | `rechnung_kv_eintraege` (neuve) | `rechnung_zuordnungen` : `trg_45_erloes` recalcule le CA |
| `bareme` | `state:bareme` | `bareme` (+`source_key`) | identité (abIso, baremId) = `barem_version_je_tag` |

Non miroité : `state:chatindex` (un index d'identifiants de fils, pas des entités).

Banc : `src/__tests__/w2/kv4-spiegel-pglite.test.js` (PGlite, un même banc par domaine : éteint
= rien ; allumé = une ligne par entité ; changée/retirée suivie ; illisible = KV écrit, erreur
notée ; backfill puis parité 0 ; lignes d'une autre source jamais effacées). Les objets neufs
sont « ausstehend » dans `supabase/baseline/manifest-abweichungen.json`, par migration.

Mise en route d'un domaine : la même que plus haut (`kv-spiegel.mjs schalter <dom> an`, puis
`anwenden`, puis `paritaet`), un domaine à la fois ; pour le registre des documents,
`dokumentregister` avant `dokumentregister_zeiger`.

### Lot 4 — chemin de réunion : UNE table par entité, pas de double tenue

Une table `*_kv_*` est un **échafaudage**, pas une seconde maison. Elle sert à observer
(miroir allumé, parité 0) jusqu'à la bascule de lecture du module, puis elle disparaît ou
devient elle-même LA table. À aucun moment deux tables ne portent la même entité comme
vérité : avant la bascule, la vérité est le KV ; après, c'est la table finale.

Chemin commun, un domaine à la fois :

1. **Observer** : `schalter <dom> an`, `anwenden`, `paritaet` → 0 écart pendant la période
   d'observation. La table `*_kv_*` est complète et suit chaque écriture.
2. **Reprendre dans la table finale** (une fois, idempotent, SQL de déploiement) : chaque ligne
   `*_kv_*` devient une ligne de la table de processus, identifiée par
   `source_key = '<quelle>|<eintrag_id>'` (le pont que les tables du 12.09 portent déjà). On lit
   `daten`, pas le KV : la correspondance est celle des reprises du 12.09, mais en **upsert**
   (elles faisaient `do nothing`). Les déclencheurs métier de la table finale se tranchent ICI,
   domaine par domaine, une fois, devant le Inhaber : les laisser jouer (p. ex. le chiffre
   d'affaires de `trg_45_erloes`, voulu quand la table devient la vérité) ou les tenir pendant la
   reprise seulement (`josan.intern = 'on'` là où la fonction l'écoute ; sinon, désactivation
   du déclencheur dans la transaction de reprise). Jamais une cloche pour un fait déjà connu.
3. **Basculer la lecture** : `read_from.<module> = tables` ; l'écran lit la table finale.
   Parité `*_kv_*` ↔ table finale = 0 exigée avant.
4. **Couper l'écrivain KV** : le repository écrit la table finale (porte RPC par ligne) et plus
   la clé ; le miroir n'a plus rien à suivre.
5. **Démonter** : `delete from kv_spiegel_quellen where domaene = '<dom>'`,
   `kv_spiegel_ausloeser_bauen()`, `drop table <dom>_kv_*`. Il reste une table par entité.

Table finale de chaque échafaudage :

| Table `*_kv_*` | Table finale (étape 2) | Ce qui se tranche à l'étape 2 |
|---|---|---|
| `chat_kv_nachrichten` | `konversationen` (par `source_key` = konvId) + `nachrichten` (`source_id`) + `nachricht_lesungen` (`gelesenVon`) | `trg_04_nachricht_basis` force l'auteur : la reprise pose `autor_id` / `von_ma_id` depuis `vonId` sous `josan.intern` ; `state:msgs` devient le fil `abteilung` de chaque homme |
| `ln_kv_nachweise` | `leistungsnachweise` + `ln_baustellen` / `ln_dateien` / `ln_entscheidungen` (`uebernahme_ln_kv` en upsert) | aucun déclencheur métier ; la bascule = `read_from.ln = tables` |
| `ln_kv_anfragen` | `ln_anfragen` + `ln_anfrage_empfaenger` (+ `ln_anfrage_mahnungen` : le compte, pas des relances inventées) | aucun |
| `ma_kv_qualis` | `ma_nachweise` (`source_key = 'qualis:<id>'`) | à faire APRÈS la décision Personalakte (deux sources pour `ma_nachweise`) |
| `lohnkosten_kv_perioden` | **elle-même** : aucune table de processus n'existe ; renommée `lohnkosten_perioden`, `quelle`/`teil` retirées, `periode` en clé primaire, écrite par une RPC | aucun |
| `koordination_kv_eintraege` | `todos` (+ `todo_*`), `ziele`, `berichte` ; `entscheidungen` / `entscheidungAufschuebe` : **elle-même**, renommée `koordination_entscheidungen` (pas de table de processus) | `trg_60_zuweisung` sur `todos` : TENU pendant la reprise (les tâches existent déjà, aucune cloche) ; `trg_20_todo_rolle` joue (il contrôle) |
| `notation_kv_eintraege` | `stellungnahmen`, `ma_bewertung_ereignis`, `notation_regeln` (`uebernahme_notation` en upsert) ; `notenVorschlaege` : elle-même, renommée, s'il n'y a pas de table | `trg_60_stell_aktiv` : TENU pendant la reprise (la note ne baisse pas deux fois pour le même fait), puis joue |
| `rechnung_kv_eintraege` | `rechnung_register_importe` / `rechnung_register_zeilen` (`rows`, `stand`) et `rechnung_zuordnungen` | `trg_45_erloes` : décision du Inhaber — le chiffre d'affaires se recalcule quand la table devient la vérité |

Les tables EXISTANTES déjà miroitées (`akten`, `psa_quittungen`, `wochenplan_versand`,
`notification_quittungen`, `geo_cache`, `dokumentationen`, `dokumentregister*`, `lohn_*`,
`bestaetigung_erinnerungen`, `bareme`) sont déjà la table finale : pour elles, les étapes 2 et 5
se réduisent à retirer le miroir après la bascule ; `daten` et `kv_version` peuvent rester
(ou partir avec le miroir).

## Lot 5 — même outil (branche `fix/w2-kv5`, base `fix/w2-kv4`)

Repris du premier agent KV. Miroirs coupés, migrations `2026102702xxxx`. **Les formes sont lues
dans le code des écrivains et des reprises** : la mesure lue en Production n'a pas pu être
refaite dans cette session (accès refusé). Personalakte et Fuhrpark s'appuient sur la mesure du
27.10 ci-dessus. La parité du déploiement donne les écarts réels.

| Domaine (interrupteur) | Clé KV | Table | Pourquoi cette table |
|---|---|---|---|
| `ist` | `state:ist` | `ist_zeiten` (+`source_key`) | la reprise w477 y écrit en upsert ; conflit sur la clé naturelle : une ligne reprise est reprise par le miroir, pas doublée |
| `elkontrolle` | `state:elkontrolle` | `einsatz_kontrollen` (+`source_key`) | idem |
| `warueck` | `state:warueck` | `bestaetigung_kv_rueckmeldungen` (neuve) | `whatsapp_rueckmeldungen` : `trg_70_eingang` sonne à chaque insertion |
| `hinweise` | `state:hinweise` | `baustellen_kv_hinweise` (neuve) | la clé KV désigne la semaine par son INDEX ; `baustellen_hinweise` exige le tag stable |
| `verf` | `state:verf` | `ma_verfuegbarkeit` (+`source_key`) | (homme, jour) ; homme via `ma_von_source` |
| `fuelwk` | `state:fuelwk` | `kraftstoff_wochen` | une semaine calculée ; le détail par jour reste dans `daten` |
| `fuelreq`, `tankbelegzuordnung` | idem | `kraftstoff_kv_eintraege` (neuve) | `kraftstoff_anfragen` : backend `tables` + `trg_20_verbuchung` / `trg_25_kosten_baustelle` ; `tankbeleg_zuordnungen` éclate un rattachement |
| `antraege`, `sonstige_antraege` | idem | `antraege_kv_eintraege` (neuve) | `presence` : `trg_60_presence_konflikt` ; reprise partielle (gespraech/sonstige) |
| `personalakte` | `state:personalakte` | `personalakte_kv_dokumente` (neuve) + `medizinisch_zugriffe` | `personalakte_dokumente` dépend de `ma_dokumente` (décision `trg_60_planbar`) |
| `fuhrpark` | `state:fuhrpark` | `fahrzeuge` (`source_key` = id KV) + `fuhrpark_kv_eintraege` (neuve) | voir ci-dessous |

**Qui écrit `fahrzeuge` (lu dans le code, 27.10).** Un seul écrivain de l'application :
`fuhrpark/repository.js` `speichern` → `tSpeichern`, **seulement** dans un navigateur qui porte
le drapeau local de recette `v2:write_to = "tables"` (`lib/storage.js` `dualSchreiben`).
`fuhrparkBackend()` rend toujours `kv`. Il pose `source_key` = l'id du KV et quelques
champs, jamais `aktueller_mitarbeiter_id`. Les 42 lignes viennent de ces sessions (copie
best-effort sans retrait, d'où 6 manquants et 1 Kennzeichen). Le miroir garde la même
identité : il reprend ces lignes et pose les manquantes. `trg_50_zuordnung` ne joue pas, car
`aktueller_mitarbeiter_id` ne bouge jamais. **Le drapeau de recette doit être coupé quand
le miroir s'allume** : une seule main par ligne.

Banc : `src/__tests__/w2/kv5-spiegel-pglite.test.js`. Mise en route : comme plus haut, un domaine
à la fois. Pour `verf`, après `stammdaten` (les fiches).

Chemin de réunion des nouvelles tables `*_kv_*` (même chemin que le lot 4) :

| Table `*_kv_*` | Table finale | Ce qui se tranche à la reprise |
|---|---|---|
| `bestaetigung_kv_rueckmeldungen` | `whatsapp_rueckmeldungen` (`uebernahme_rueckmeldungen` en upsert, `kv_id`) | `trg_70_eingang` TENU pendant la reprise (`josan.intern`) |
| `baustellen_kv_hinweise` | `baustellen_hinweise` (`source_key = hinweis:<tag>:b<bloc>`) | l'index `wi` se traduit en tag avec `plan:index` lu à l'instant de la reprise |
| `kraftstoff_kv_eintraege` | `kraftstoff_anfragen`, `tankbelege`, `kraftstoff_*`, `tankbeleg_zuordnungen` | `trg_20_verbuchung` / `trg_25_kosten_baustelle` : TENUS (les soldes et coûts sont déjà comptés au KV), puis jouent |
| `antraege_kv_eintraege` | `presence` (urlaub, krank), `sonstige_antraege`, `checkins` ; gespraech/sonstige : enum à compléter | `trg_60_presence_konflikt` : à jouer une fois, en lecture des conflits, sans cloche |
| `personalakte_kv_dokumente` | `personalakte_dokumente` (par l'id de la pièce) | après `ma_dokumente`, donc après la décision `trg_60_planbar` |
| `fuhrpark_kv_eintraege` | `fahrzeug_versicherungen`, `fahrzeug_protokolle`, `fahrzeug_ereignisse`… (par `fahrzeuge.source_key`), `fuehrerscheine` (un seul écrivain à choisir), `fahrzeug_zuordnungen` | le mapping Mitarbeiter v1 ↔ uuid, puis `trg_50_zuordnung` |

## Stufe C du DB-Agent — hébergement et matériel (branche `fix/w2-kv3b`, base `release/3`, 27.10)

Les lots de l'autre DB-Agent (`2026102702xxxx` : ist, elkontrolle, warueck, hinweise, verf,
fuelwk, kraftstoff, antraege, personalakte, fuhrpark) font foi ; ici seulement ce qu'ils ne
couvrent pas. Interrupteur **AUS**, aucune donnée changée, registre `src/data/kvSpiegelKv3.js`.

| Migration | Clé → table(s) | Ce qui est copié |
|---|---|---|
| `20261027000200_kvs_unterkunft_entscheidungen` | `state:unterkunft_entscheidungen` → `unterkunft_entscheidungen` + `unterkunft_kandidaten` (neuves) | une ligne par entrée (`id` du KV) ; homme : référence KV + uuid si elle se résout ; Baustelle, von/bis, `wahl`, `zurueckgenommen` / `entfernt` en colonnes ; `daten` = l'entrée ; erreurs : empreinte + message fixe |
| `20261027000300_kvs_material_inventar` | `state:material.inventar` → `material_inventar` (neuve, `referenz`) | une ligne par article ; **pas** `material_katalog` (autre écrivain : la reprise du plan, `on conflict (name)`) — le rapprochement par nom est une décision |

**Werksreset (décision de la coordination, 27.10)** : mesuré, les décisions d'hébergement
survivaient à la sortie d'usine. `state:unterkunft_entscheidungen` entre dans `KOMPLETT_LEEREN`
(modules/demo/global.js) et les deux tables sont `betrieb` dans la même livraison ; ses règles
(`state:unterkunft_entscheidung_regeln`) restent.

**Correctif `20261027001200`** : la reprise `uebernahme_tankbelegzuordnung_kv` (20260912160000)
écrivait cinq colonnes absentes de `tankbeleg_zuordnungen` (mesuré en Production) et tombait au
premier Beleg ; elle écrit maintenant `baustelle`, `zeitraum_von/bis`, `freigegeben_von`.

**P1 `20261027001100`** (Konto ↔ Mitarbeiter) : voir l'en-tête de la migration et
`supabase/nur-produktion/20261027_profile_mitarbeiter_verknuepfen.mjs`.

## Décisions du propriétaire du 27.10 — branches `fix/w2-p1-doppel` (base `release/3`) et `fix/w2-madok` (base `fix/w2-p1-doppel`)

**Cloche `ma:<ref>` sans compte → Disposition (`20261027030300`).** Ce n'est plus
une proposition : c'est construit. `glocke_empfaenger('ma:<ref>')` ne rend personne
quand l'homme n'a pas de compte (Production : 20 avis du KV sans destinataire). Un tel
avis repart une fois vers `dispo:verwaltung`. Le texte commence par le nom de l'homme
et « ohne App-Konto ». Le lien mène à la vue `dokumente`, et `daten` porte
`umgeleitet_von` et `ohne_konto`. `quelle_id` ne change pas : le retrait et la parité
retrouvent l'avis. Sont exclues les cloches `dokument_ablauf`, car le bureau reçoit déjà
sa propre cloche du même document dans le même lot. Si la Disposition n'a personne non
plus, l'avis reste dans `ohne_empfaenger` sous son adresse d'origine.

**Pièces du personnel (`20261027030400`).** `maDokumente` / `dokumentTypen` →
`ma_dokumente` / `dokument_typen`, repris par le DB-Agent.
- Branchement : par `kvs_verwaltung` (une seule fonction par clé), derrière un
  **second interrupteur** `app_config.kv_spiegel.verwaltung_dokumente`, éteint.
  Armer `verwaltung` (urlaubKonto) n'arme pas les pièces.
- Correspondance : `source_key` = l'id du KV, la clé du double-écrivain du client et de
  la reprise personalakte. L'id de table est l'id du KV s'il est un uuid, sinon
  `kv_madok_id()` / `kv_doktyp_id()`. Ces deux fonctions servent aussi à
  `personalakte_kv_dokumente` le jour de la bascule.
- Garde : une écriture qui fait disparaître plus de 20 pièces n'en retire aucune
  (`PKV02` dans `kv_spiegel_fehler`).
- **`trg_60_planbar` joue comme il est écrit**, simulé sur le KV de Production le 27.10 :
  - en armant, **4 hommes actifs** deviendraient non planifiables (pièce Voraussetzung
    expirée), avec une cloche « kritisch » pour l'Einsatzleiter, une cloche
    « wichtig » pour la Verwaltung et un todo chacun ;
  - **25 hommes sortis** auraient été rendus planifiables. C'est corrigé :
    `mitarbeiter_planbar_setzen` laisse le planbar d'un homme inactif tel quel.
- **Avant d'armer** : `select public.kv_spiegel_angleichen('verwaltung', false)`, la
  partie `dokumente`. Regarder les 4 cas avec la Verwaltung, puis allumer
  `verwaltung_dokumente`, puis `kv_spiegel_angleichen('verwaltung', true)`.
- **Sperrregel des Stammdaten (`20261027030500`)** : la règle serveur lit
  `app:stammdaten.dokumentRegel`, comme le client. Avec `nur_abgelaufen` (le défaut, en
  Production), seul un justificatif expiré ferme ; avec `auch_fehlend`, un type exigé
  sans exemplaire ferme aussi. Le client, joué sur le KV de Production, bloque déjà
  5 personnes actives : les 4 ci-dessus et 1 pour une pièce « unklar », que le serveur
  ne juge pas. Le backfill pose planbar sans cloche ni todo, avec le journal seul.
- La passation des cloches d'échéance au serveur reste à faire. Elle peut maintenant
  s'appuyer sur ces tables, avec le même identifiant déterministe.

**P1, compte en double (`20261027030100` + `--nachtrag`).** Quand deux comptes visent
la même fiche, celui qui s'est déjà connecté la garde, et l'autre reste sans lien. En
Production, le premier passage est fait : il reste `--nachtrag --ja --erwartet 1`, avec
sa propre sauvegarde. `trg_06` garde le lien quand l'id KV ne change pas.

**Verrou de lecture `backup:*` complets (`20261027030200`).** Concerne admin_reset,
werksreset, vor_wiederherstellung et ses parties : la lecture demande `config.write`.
Le seul lecteur est Diagnose (vue master = administrator).

## Stufe D — `file:*` / `foto:*` vers Supabase Storage (branche `fix/w2-dateien`, base `fix/w2-kv5`)

Coupé par défaut : sans `app_config.read_from.dateien`, rien ne change.

> **W4 (27.10.2026, `fix/w4-storage`)** : la fraîcheur se juge désormais par l'empreinte serveur (`kv_dateien_stand`, migration 20261027104400) et non plus par la version — un `upsert` change la valeur sans changer la version ; l'objet est la valeur KV telle quelle ; lecture par URL signées en lot. Voir `docs/W4-STORAGE.md`, qui remplace le tableau ci-dessous.

**Où l'on branche, et pourquoi.** Les binaires ne passent pas tous par
`lib/files.js` (`saveFile`/`getFile`) ni par `fotoLader.js` : `ln/`,
`dateien/`, `demo/global.js`, `backup.js` et l'avatar de `legacy/App.jsx`
appellent `sGet`/`sSet`/`sGetViele` directement sur `file:<id>`/`foto:<id>`.
Le seul passage commun est l'adaptateur du magasin d'équipe
(`supabaseSpeicher`). `lib/dateienSpeicher.js` (module feuille) enveloppe ses
`get`/`getViele`/`set` pour ces deux familles seulement ;
`lib/dateienAnbindung.js` le câble, chargé par `main.jsx` sur la ligne de
`supabase.js` (aucune citation de ligne décalée ; `supabase.js` et
`storage.js` ne sont pas touchés). `files.js`, `fotoLader.js`, l'index
`state:fileindex`, les versions, la file hors ligne et le CAS restent tels quels.

| `read_from.dateien` | écriture | lecture |
|---|---|---|
| `kv` (défaut, toute valeur inconnue) | KV | KV |
| `dual` | KV (source, version) puis l'objet | KV |
| `storage` | KV puis l'objet | l'objet **s'il porte la version que le KV annonce** (`select key,version`, sans la valeur) ; sinon KV |

- **L'objet** : nom = la clé KV (`file:<id>`, `foto:<id>`, `demo:…`), contenu
  `{"v": <version KV>, "wert": <valeur KV>}` (JSON, sans perte). Un objet en
  retard (écrit avant un retour à `kv`, dépôt tombé) ne se lit jamais.
- **Effacer** (`sSet(key, null)`, Art. 17) dépose `wert: null` : le contenu
  quitte le bucket comme le KV, sans policy DELETE.
- **Un dépôt tombé** ne fait pas tomber l'écriture : le KV reste la source.
- **Le KV n'est ni vidé ni remplacé par un pointeur** : retour à `kv`
  immédiat et sans perte. Sortir les octets du KV (pointeur + arrêt de
  l'écriture KV, puis nettoyage) est l'étape suivante, à décider à part.

**Bucket et policies** (`20261027030000_dateien_storage_bucket.sql`) : bucket
privé `kv-dateien`, `application/json`, 8 Mo par objet. Les policies sur
`storage.objects` jugent le nom par les fonctions de app_state :
`kv_dateien_lesbar(name)` = `app_state_lesbar`, `kv_dateien_schreibbar(name)`
= `app_state_schreibbar`, plus la garde `^(demo:)?(file|foto):`. select /
insert / update pour `authenticated`, pas de delete, rien pour anon. Sans
schéma `storage` (PGlite, base nue) seules les deux fonctions naissent.

**Le schalter** : la fonction Edge `konfig` accepte `dateien` = `kv|dual|storage`
(à redéployer). Valeur par monde : chaque projet a son `app_config`.

**Übernahme** (`scripts/w2-kv/dateien-uebernahme.mjs`, service_role seulement) :
trockenlauf par défaut ; `--ref <ref> --ja` dépose ; idempotent par clé +
sha256 de l'objet attendu (même fonction `objektInhalt` que l'application) ;
chaque dépôt relu ; app_state jamais écrit. Sortie : comptes, octets,
empreintes courtes.

**Ordre de mise en service (par monde, staging d'abord)** :
1. migration 20261027030000 + redéploiement de `konfig` ;
2. `read_from.dateien = dual` (les nouveaux dépôts vont aussi au bucket) ;
3. übernahme trockenlauf, puis `--ja`, puis second passage : `neu = veraltet = 0` ;
4. `read_from.dateien = storage` ; retour : `kv` (rien à rattraper).

**Bancs** : `src/__tests__/w2/dateien-storage.test.js` (enveloppe sur
doublure de Storage, übernahme) et
`src/__tests__/w2/dateien-storage-policies-pglite.test.js` (policies sur une
doublure du schéma `storage` : lecture = app_state rôle par rôle, matrice de
lecture armée comprise ; écriture, delete, anon).

### Correction 20261027021000 (branche `fix/w2-kv5b`, base `release/3`)

Mesuré en production : `state:verf` ne porte que `plus` et `nein` ; le miroir
attendait `ja|nein`, tous les jours positifs tombaient dans `kv_spiegel_fehler`.
Revue de tous les miroirs des lots 4 et 5 sur les valeurs hors liste :

| domaine | avant | après |
|---|---|---|
| verf | `plus` → erreur | `plus`/`ja` → ja, `nein` → nein, autre → erreur nommée |
| bareme | 4 des 7 stratégies de `STRATEGIE` | enum complété (freiwillige, erfahrung, last_teilen) |
| dokumentationen | tout sauf `endgueltig` → vorlaeufig, sans un mot | vorlaeufig/absent, endgueltig ; autre → erreur nommée |
| ist, elkontrolle, lohnklaerung, fuhrpark | — | inchangés : listes = code, inconnu → erreur (cast) |

Après déploiement, si le miroir est allumé : `kv-spiegel.mjs anwenden verf`
(puis bareme, dokumentationen), parité 0. Banc : `src/__tests__/w2/kv5b-werte-pglite.test.js`.

## Rollback

En tête de chaque migration. Couper un miroir :
`update app_config set value = value - '<domaine>' where key = 'kv_spiegel'`.
