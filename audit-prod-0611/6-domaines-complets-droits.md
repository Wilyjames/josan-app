# Volet 6 — Migration « ligne par ligne », domaine par domaine, et droits par rôle (PRODUCTION)

- Code contrôlé : `cfb9bb5b4` (worktree `scratchpad/prod`). La prod tourne `d61b5c158` = `cfb9bb5b4` + interface. Relevé du **06.11.2026**, **lecture seule**.
- Méthode : REST `GET` uniquement, avec les 16 comptes de test `p-rolle-<rôle>@josan-test.invalid` (liste prise dans le dépôt : master, chefin, teamleiter, einsatzleiter, statistiker, kraftstoff, fuhrpark, verwaltung, lohn, material, lnb, projektmanager, unterkunft, fahrgemeinschaft, qm, mitarbeiter). Aucune RPC appelée (pas même `plan_woche_lesen` : les résultats planung du volet 2 sont repris). Aucune écriture, aucun SQL, aucune API de gestion. **553 requêtes** au total (connexions comprises), 150 ms de pause entre deux.
- Les comptages se font avec `limit=0` et `Prefer: count=exact`. Les comparaisons blob ↔ table portent sur des **identifiants et des nombres** ; aucune valeur n'est écrite dans ce rapport.
- Les portes de ligne côté client ont été inventoriées **sans réseau**, en chargeant les modules de `cfb9bb5b4` sous Node (crochet de chargement qui expose `ZEILEN_TUEREN` de `src/lib/storage.js:2758`). Résultat : 120 portes.
- Scripts : `scratchpad/audit/d6/*.mjs`. Sorties brutes (avec des valeurs de prod, à garder dans le scratchpad) : `scratchpad/audit/d6/out/`.

## Synthèse

| # | Constat | Gravité |
|---|---|---|
| **B1** | La session **Mitarbeiter** (rôle `mitarbeiter`, sans droit) reçoit par `GET app_state` les blobs **entiers** des collègues : `state:ist` (143 entrées, autant que l'administrateur), `state:conf2` (137), `state:wa` (63), `state:verf` (11 personnes), `state:qualis` (5 entrées, environ 6 personnes). C'est contraire à r35 (« DER MITARBEITER SIEHT NUR SICH SELBST ») et c'est précisément ce que le lot S1 devait fermer. | **BLOQUANT** (fuite de données personnelles vers chaque compte salarié) |
| **B2** | **Lohn** et **QM** (sans aucun droit santé) lisent dans `state:verwaltung` les **184 pièces médicales** (dont 143 actives) avec `mitarbeiterId`, `typId` (catégorie médicale) et les dates. La table `ma_dokumente` leur refuse ces mêmes pièces (QM : 384/568, Lohn : 0). Teamleiter et Einsatzleiter sont dans le même cas, mais ils ont `personal.gesundheit_lesen`. | **BLOQUANT** pour lohn et qm ; **majeur** pour teamleiter et einsatzleiter (règle à trancher) |
| A1 | Inventaire **sans trou côté interrupteurs** : 120 interrupteurs `schreib_zeile` correspondent à 119 portes client et à `plan_week` (porte serveur). 0 interrupteur sans porte, 1 porte sans interrupteur (`eventlog`, qui a son propre aiguillage). 36 portes n'ont aucune clé en prod. | conforme |
| A2 | 121 domaines de lecture (`KV_LESE_QUELLEN`) : **36 MIGRÉS ET CONCORDANTS** (sur les 48 `kvs:` : 36 concordants, 5 vides des deux côtés, 7 non mesurables), 17 concordants mais encore lus au blob, 21 vides des deux côtés, 37 sans clé ni ligne, **2 écarts**, 8 non mesurables. | conforme dans l'ensemble |
| A3 | `verwaltung` (miroir `verwaltung_dokumente`, allumé hors registre) : **3 pièces de `state:verwaltung.maDokumente` n'ont pas de ligne `ma_dokumente`**. Ce sont les 3 pièces au type introuvable, que le miroir compte sans les écrire. | mineur |
| A4 | `stammdaten` : 7 fiches divergentes (volet 2, C3). L'écran lit toujours le blob. | majeur (rappel) |
| A5 | Familles de clés **sans porte de ligne** : `file:*` (54) et `foto:*` (12) passent par `dateien` = dual (Storage, `DATEIEN_QUELLE`) ; `geo:*`, `geoadr:*`, `route:*` (57) sont des caches avec miroir serveur ; `plan:week:*` (19) passe par la porte serveur `plan_woche_schreiben_zeile` ; `state:eventlog*` (147) est figé depuis le 03.11. **Aucune famille présente en prod n'échappe au registre.** | conforme |
| A6 | **Portes trouées** (structurelles) : (a) `akten` et `dossiers` ont une porte propre (`tuer` posé), donc une écriture blob qui la contourne n'est **pas** reportée dans `kv_zeilen` (`kv_zeilen_blob_nachziehen` sort sur `v_dom.tuer is not null`), et seule `dokumente` a un déclencheur de suivi ; (b) les replis `ZEILE_BLOB` du client (`schreibZeile.js:69, 94, 123`) et `D5_BLOB` (`fuhrpark.zuordnungen`, `d5Zeilen.js:71`). Le nombre réel n'est **pas mesurable** : `kv_zeilen` et `kv_zeilen_fremd` sont refusées (42501). | mineur (latent) |
| A7 | 8 domaines **NON MESURABLES** : `akten`, `dokumentregister`, `dokumentregister_zeiger`, `geo`/`geoadr`/`route`, `dokumente` (tables refusées par GRANT, 42501, **même à l'administrateur**) et `notifstatus` (forme propre, 47 sous-entrées contre 35 lignes). Les 7 domaines `lies_zeile` sont lus depuis `kv_zeilen`, refusée : seule l'égalité blob = table `kvs:` est prouvée. | à vérifier par service_role |
| B3 | **Einsatzleiter** a `lohn.select` et lit en entier `state:lohn`, `lohnabschluss`, `lohnklaerung`, `lohnkonfig`, `lohnkosten`, `nachweis` ainsi que `lohn_konfig` et `lohn_klaerungsfaelle`. C'est une **décision écrite** (Q23, `20260902190000`), mais le serveur rend les clés **entières**, alors que l'écran n'en montre que le « suivi » (`roles.js:274-277`). Les taux (`lohnsaetze`, `lohn_stundensaetze`) lui sont bien refusés. | majeur (à confirmer par le propriétaire) |
| B4 | La matrice accorde à **QM** `ansicht.medizinisch` sans `dokumente.medizinisch.select` ni `personal.gesundheit_lesen`, et à **Teamleiter** `sonder.verdienst_je_person` sans aucune donnée de paie lisible (contre `roles.js:966`, `LOHN_JE_PERSON`). Ce sont des droits sans effet ou des menus vides. | mineur |
| B5 | `kraftstoff_lohnabzuege` : 403 (42501) pour **les 16 comptes**. Aucun lecteur dans `src/`, donc pas d'écran cassé : c'est une table morte. | mineur |
| B6 | Paie, Personalakte, médical, sauvegardes, journal : **aucune lecture interdite** observée dans la matrice 16 rôles × 35 objets (détail plus bas). Aucun « écran cassé » non plus : chaque refus correspond à une politique ou à une projection voulue. | conforme |

---

## MISSION A — Le tableau de tous les domaines

### A.0 Comment l'écran lit, et comment l'app écrit (le code)

Ordre des lectures d'une clé dans le navigateur, du premier essai au dernier repli :
1. **`lies_zeile.<d>` = ein** (7 domaines : ln, chat, fuelwk, fuelreq, dokumente, bestaetigungen, tankbelegzuordnung). La lecture passe par la porte `kv_zeilen_lesen`, qui recompose la valeur depuis `kv_zeilen`. Code : `src/supabase.js:1068`, qui enveloppe `get`, et `src/lib/liesZeile.js:1-60`. Si la porte répond « blob » ou si le réseau tombe, on revient au chemin de l'étape 2 ou de l'étape 3.
2. **`kvs:<d>` = tables** (48 domaines). La lecture passe par la porte `kv_tabellen_lesen`, qui recompose depuis la table du registre. Code : `src/supabase.js:225` et `src/data/kvTabellenLesen.js`. En cas d'`abweichung`, la règle est « es gilt das KV » (`kvTabellenLesen.js:189`).
3. **Sinon** : lecture du blob `app_state` (`sGet`, `src/lib/storage.js`).
4. **Domaines `read_from` historiques** (19). planung lit `plan_woche_lesen` et retombe sur le KV (`src/data/repositories/planung.js:899`, `:589`). verwaltung/stammdaten lit le **blob** `app:stammdaten` (`src/lib/lohnsaetze.js:220-221`, rapprochement coupé l. 237). lohn lit le blob `state:lohnsaetze` (l. 244). La configuration lohn passe par `lohnBackend()` (`src/modules/lohn/repository.js:72`). notifications lit la table, et `notifv2` n'est relu que hors `kvAus` (`src/modules/notifications/repository.js:448`). verlauf lit `verlauf_seite` ∪ KV (`src/lib/verlaufTabelle.js:178`, `quellenRegister.js:357`). Les 14 autres sont à `kv` : leur interrupteur `read_from.<d>` ne pilote plus que les **anciennes** branches relationnelles, et leurs clés suivent les étapes 1 à 3.

Écriture :
- **Porte de ligne + interrupteur `schreib_zeile.<d>` = ein** : `kv_zeilen_setzen` écrit la ligne **et** le blob dans la même transaction (`src/lib/schreibZeile.js:66-127`). Les miroirs `kv_spiegel` (122 à `an`) remplissent ensuite les tables de lecture à partir du blob.
- **Repli `ZEILE_BLOB`** (pas de base lue, plus de 200 changements, serveur à `aus`, porte absente) : on écrit le blob seul (`schreibZeile.js:69, 94, 123`). Le déclencheur serveur `trg_97_u1_kv_zeilen_blob` / `kv_zeilen_blob_nachziehen` reporte alors l'écriture dans `kv_zeilen`, **sauf pour les domaines à porte propre** (`supabase/migrations/20261103176000_perf_app_state_ausloeser_when.sql:220`).
- **Portes propres** : `dokumente` (`dokumente_zeilen_setzen`, suivi par `trg_97_u2_dokumente_zeilen_folgen`), `akten` et `dossiers` (`*_zeilen_setzen`, **sans déclencheur de suivi**). Voir A6.

### A.1 Les interrupteurs contre les portes (inventaire sans trou)

| Source | Nombre | Écart |
|---|---|---|
| `read_from.schreib_zeile.<d> = ein` | 120 | — |
| Portes de ligne annoncées par le client (`ZEILEN_TUEREN`, chargées sous Node) | 120 | `eventlog` n'a pas d'interrupteur `schreib_zeile` (il suit `verlaufZeileSchreiben`) ; `plan_week` a un interrupteur sans porte client (porte serveur `plan_woche_schreiben_zeile`) |
| Domaines inscrits côté serveur (`kv_zeilen_domaenen`, d'après les migrations ; table refusée en lecture) | ≥ 96 + D5 (6) + D6 (14) | non vérifiable en direct (42501) |
| `kvs:<d> = tables` | 48 | tous présents dans `KV_LESE_QUELLEN`, aucun avec `sperre` |
| `lies_zeile.<d> = ein` | 7 | chacun a aussi `schreib_zeile = ein` |
| Portes sans aucune clé en prod | 36 | sans objet |

### A.2 Les familles de clés en prod (master : 389 clés, `select=key,version,updated_at`)

| Famille | Clés | Version max | Dernière écriture | Domaine qui la couvre | Porte de ligne | Lecture |
|---|---|---|---|---|---|---|
| `state:<nom>` (clés uniques) | 78 | 7 213 | 06.11 | chacune a son domaine `KV_LESE_QUELLEN` **sauf** `state:notifv2` (notifications, porte U3) | 78/78 | voir A.3 |
| `app:stammdaten`, `app:ui` | 2 | 3 183 | 05.11 | stammdaten, app_ui | oui | blob |
| `chat:konv:*` | 8 | 8 | 04.11 | chat | oui | `kv_zeilen` |
| `plan:praesenz:*` | 11 | 3 102 | 06.11 | praesenz | oui (U3, `fluechtig`) | `kvs:` |
| `plan:index` | 1 | 32 | 22.10 | plan_index (D6) | oui | blob |
| `plan:week:*` | 19 | 1 034 | 05.11 | planung (`read_from=tables`) | porte **serveur** (`plan_week`) | `plan_woche_lesen` (repli KV) |
| `state:eventlog*` | 147 | 73 167 | 03.11 | verlauf (`tables`) | porte `eventlog` (vers `event_log`) | `verlauf_seite` ∪ KV |
| `file:*` | 54 | 0 | 02.11 | `DATEIEN_QUELLE` (`dateien=dual`) | **aucune** (Storage) | blob, copie Storage |
| `foto:*` | 12 | 5 | 04.11 | `DATEIEN_QUELLE` (`dateien_foto=dual`) | **aucune** | blob |
| `geo:*`, `geoadr:*`, `route:*` | 57 | 2 | 03.11 | geo, geoadr, route (`kvs:`) | **aucune** (miroir serveur seulement) | `kvs:` (table refusée) |
| `backup:*` | 0 visible | — | — | sicherung | — | `sicherungen` : 1 ligne, lisible par master et chefin seulement |

**Aucune famille de prod n'est hors registre.** Celles qui n'ont pas de porte de ligne (`file:*`, `foto:*`, caches géo) sont « blob seul » **par conception** : fichiers sous `dual`, caches recalculables.

### A.3 Le tableau domaine par domaine (les 121 domaines de `KV_LESE_QUELLEN`)

Légende. « L'écran lit » applique l'ordre de A.0. « L'app écrit » : ligne + blob quand la porte et l'interrupteur sont posés. « Table (master) » donne le statut HTTP : 206/200 = lisible, 403 = refus de GRANT (42501). « Blob ↔ table » : nombre d'entrées au blob (émulation de `kv4_teile`, `20261031099300`) ↔ lignes de la table pour cette clé, puis le nombre d'identifiants présents **seulement au blob** / **seulement en table**. « Nombres seuls » : aucune colonne de la table ne porte l'identifiant du blob. Le compte de test voit **toutes** les lignes : la politique des tables kv4 est `app_state_lesbar(quelle)` et master lit toutes les clés concernées.


**Hors `KV_LESE_QUELLEN`** (domaines `read_from` historiques et portes à part) :

| Domaine | Clés | L'écran lit | L'app écrit | Table | Concordance | Verdict |
|---|---|---|---|---|---|---|
| planung | `plan:week:*` ×19, `plan:index` | `plan_woche_lesen` (repli KV) `planung.js:899` | serveur `plan_woche_schreiben_zeile` (ligne + copie KV) | `plan_wochen` 11, `plan_kv_index` 11 | 11 semaines indexées : 0 écart (volet 2, C7) ; 8 semaines vides hors index | MIGRÉ ET CONCORDANT ; la semaine 05.10 est vide des deux côtés (volet 2, C4) |
| plan_index | `plan:index` v32 | blob | ligne + blob (D6) | `plan_kv_index` 11 | 11 ↔ 11, kv_version 32/32 | CONCORDANT (lecture encore au blob) |
| notifications | `state:notifv2` v5 818 | table `notifications` (`notifications:kv=aus`) | ligne (U3) ; blob figé depuis le 03.11 | `notifications` 273 | 12 entrées seulement au blob (volet 2, C2) | ÉCART (12) |
| verlauf | `state:eventlog*` ×147 | `verlauf_seite` ∪ KV | `verlauf_anhaengen` → `event_log` | `event_log` 162 939 | 0 entrée KV absente (volet 2, C6) | MIGRÉ ET CONCORDANT (KV redondant) |
| lohn (read_from) | `state:lohnsaetze` | blob | ligne + blob (U3) | `lohnsatz_kv_eintraege` 79 ; `lohn_stundensaetze` 397 | 79 ↔ 79 ; 0/0 ; et 397 = 397 (volet 2, C8) | CONCORDANT (lecture encore au blob) |
| verwaltung (read_from) | `app:stammdaten` | **blob** (`lohnsaetze.js:221`) | ligne + blob (D5) | `mitarbeiter` 140 (lisible en colonnes) | 7 fiches divergentes (volet 2, C3) | ÉCART (7) |
| dateien | `file:*` ×54, `foto:*` ×12 | blob (copie Storage `dual`) | blob seul | `kv_dateien_stand` (non lue) | — | PAS MIGRÉ en lignes (voulu : Storage) |
| sicherung | `backup:*` : 0 visible | — | — | `sicherungen` 1 ligne | — | NON MESURABLE (aucune clé visible, même avec `config.write`) |

**Les 121 domaines :**

| # | Domaine (registre) | Clé(s) en prod | L'écran lit | L'app écrit | Table de lecture (master) | Blob ↔ table (entrées ; seulement blob / seulement table) | Verdict |
|---|---|---|---|---|---|---|---|
| 1 | geo | `geo:*` ×52 | porte `kv_tabellen_lesen` → table (repli KV si écart) | blob seul ; miroir serveur an | geo_cache (403) | — | NON MESURABLE (table refusée 42501 même à l'administrateur) |
| 2 | geoadr | `geoadr:*` ×2 | porte `kv_tabellen_lesen` → table (repli KV si écart) | blob seul ; miroir serveur an | geo_cache (403) | — | NON MESURABLE (table refusée 42501 même à l'administrateur) |
| 3 | route | `route:*` ×3 | porte `kv_tabellen_lesen` → table (repli KV si écart) | blob seul ; miroir serveur an | geo_cache (403) | — | NON MESURABLE (table refusée 42501 même à l'administrateur) |
| 4 | bareme | `state:bareme` v3 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | bareme (206) | 3 ↔ 3 ; ? / ? (nombres seuls) | MIGRÉ ET CONCORDANT |
| 5 | dokumentregister | `state:dokumentregister` v3 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | dokumentregister (403) | — | NON MESURABLE (table refusée 42501 même à l'administrateur) |
| 6 | dokumentregister_zeiger | `state:dokumentregister_zeiger` v1 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | dokumentregister_zeiger (403) | — | NON MESURABLE (table refusée 42501 même à l'administrateur) |
| 7 | qualis | `state:qualis` v64 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | ma_kv_qualis (206) | 5 ↔ 5 ; 0 / 0 · kv_version 63/64 | MIGRÉ ET CONCORDANT |
| 8 | dispoprofile | `state:dispoprofiles` v7213 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | dispo_profile (206) | 39 ↔ 39 ; 0 / 0 | MIGRÉ ET CONCORDANT |
| 9 | akten | `state:akten` v10 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne (porte propre) + blob ; miroir serveur an | akten (403) | — | NON MESURABLE (table refusée 42501 même à l'administrateur) |
| 10 | dokumentationen | `state:dokumentationen` v39 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | dokumentationen (200) | 0 ↔ 0 ; ? / ? (nombres seuls) | CONCORDANT (vide des deux côtés) |
| 11 | dokumente | `state:dokumente` v6164 | lignes `kv_zeilen` (porte `kv_zeilen_lesen`), repli blob | ligne (porte propre) + blob ; miroir serveur an | ausgangsdokumente (403) | — | NON MESURABLE (`kv_zeilen` et `ausgangsdokumente` refusés 42501) |
| 12 | dossiers | `state:dossiers` v3785 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne (porte propre) + blob ; miroir serveur an | dossiers (206) | 3 ↔ 3 ; 0 / 0 | MIGRÉ ET CONCORDANT |
| 13 | hinweise | `state:hinweise` v120 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | baustellen_kv_hinweise (200) | 0 ↔ 0 ; ? / ? (nombres seuls) | CONCORDANT (vide des deux côtés) |
| 14 | koordination | `state:koordination` v27 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | koordination_kv_eintraege (206) | 10 ↔ 10 ; 0 / 0 | MIGRÉ ET CONCORDANT |
| 15 | rechnreg | `state:rechnreg` v1 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | rechnung_kv_eintraege (200) | 1 ↔ 1 ; 0 / 0 | MIGRÉ ET CONCORDANT |
| 16 | rechnungzuordnung | `state:rechnungzuordnung` v2 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | rechnung_kv_eintraege (200) | 0 ↔ 0 ; 0 / 0 | CONCORDANT (vide des deux côtés) |
| 17 | chat | `chat:konv:*` ×8 | lignes `kv_zeilen` (porte `kv_zeilen_lesen`), repli blob | ligne + blob (même transaction) ; miroir serveur an | chat_kv_nachrichten (206) | 10 ↔ 10 ; 0 / 0 | MIGRÉ ET CONCORDANT (blob = table ; `kv_zeilen` lu par l'écran : non mesurable) |
| 18 | msgs | `state:msgs` v129 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | chat_kv_nachrichten (206) | 466 ↔ 466 ; 0 / 0 | MIGRÉ ET CONCORDANT |
| 19 | dispomsgs | `state:dispomsgs` v3 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | chat_kv_nachrichten (206) | 1 ↔ 1 ; 0 / 0 | MIGRÉ ET CONCORDANT |
| 20 | praesenz | `plan:praesenz:*` ×11 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | plan_praesenz (206) | 2 ↔ 2 ; ? / ? (nombres seuls) | MIGRÉ ET CONCORDANT |
| 21 | notifstatus | `state:notifstatus` v57 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | notification_quittungen (206) | 10 clés racine / 47 sous-entrées ↔ 35 lignes · kv_version 56/57 | NON MESURABLE (forme `notifstatus` propre) |
| 22 | wa | `state:wa` v60 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | wochenplan_versand (206) | 63 ↔ 63 ; ? / ? (nombres seuls) | MIGRÉ ET CONCORDANT |
| 23 | psaq | `state:psaq` v20 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | psa_quittungen (206) | 10 ↔ 10 ; ? / ? (nombres seuls) | MIGRÉ ET CONCORDANT |
| 24 | lnanfragen | `state:lnanfragen` v3 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | ln_kv_anfragen (206) | 2 ↔ 2 ; 0 / 0 | MIGRÉ ET CONCORDANT |
| 25 | ln | `state:ln` v104 | lignes `kv_zeilen` (porte `kv_zeilen_lesen`), repli blob | ligne + blob (même transaction) ; miroir serveur an | ln_kv_nachweise (206) | 20 ↔ 20 ; 0 / 0 · kv_version 103/104 | MIGRÉ ET CONCORDANT (blob = table ; `kv_zeilen` lu par l'écran : non mesurable) |
| 26 | antraege | `state:antraege` v20 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | antraege_kv_eintraege (206) | 9 ↔ 9 ; 0 / 0 | MIGRÉ ET CONCORDANT |
| 27 | sonstige_antraege | `state:sonstige_antraege` v10 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | antraege_kv_eintraege (206) | 5 ↔ 5 ; 0 / 0 | MIGRÉ ET CONCORDANT |
| 28 | elkontrolle | `state:elkontrolle` v94 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | einsatz_kontrollen (206) | 42 ↔ 42 ; ? / ? (nombres seuls) | MIGRÉ ET CONCORDANT |
| 29 | warueck | `state:warueck` v229 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | bestaetigung_kv_rueckmeldungen (206) | 46 ↔ 46 ; 0 / 0 | MIGRÉ ET CONCORDANT |
| 30 | verf | `state:verf` v94 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | ma_verfuegbarkeit (206) | 28 ↔ 28 ; ? / ? (nombres seuls) | MIGRÉ ET CONCORDANT |
| 31 | zeitbefunde | `state:zeitbefunde` v500 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | zeitbefunde (206) | 192 ↔ 192 ; 0 / 0 | MIGRÉ ET CONCORDANT |
| 32 | ist | `state:ist` v300 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | ist_zeiten (206) | 143 ↔ 143 ; ? / ? (nombres seuls) | MIGRÉ ET CONCORDANT |
| 33 | fuelwk | `state:fuelwk` v3 | lignes `kv_zeilen` (porte `kv_zeilen_lesen`), repli blob | ligne + blob (même transaction) ; miroir serveur an | kraftstoff_wochen (200) | 1 ↔ 1 ; 0 / 0 | MIGRÉ ET CONCORDANT (blob = table ; `kv_zeilen` lu par l'écran : non mesurable) |
| 34 | tankbelegzuordnung | `state:tankbelegzuordnung` v3 | lignes `kv_zeilen` (porte `kv_zeilen_lesen`), repli blob | ligne + blob (même transaction) ; miroir serveur an | kraftstoff_kv_eintraege (206) | 1 ↔ 1 ; 0 / 0 | MIGRÉ ET CONCORDANT (blob = table ; `kv_zeilen` lu par l'écran : non mesurable) |
| 35 | fuelreq | `state:fuelreq` v24 | lignes `kv_zeilen` (porte `kv_zeilen_lesen`), repli blob | ligne + blob (même transaction) ; miroir serveur an | kraftstoff_kv_eintraege (206) | 14 ↔ 14 ; 0 / 0 | MIGRÉ ET CONCORDANT (blob = table ; `kv_zeilen` lu par l'écran : non mesurable) |
| 36 | fuhrpark | `state:fuhrpark` v553 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | fuhrpark_kv_eintraege+fahrzeuge (206+206) | 101 ; 0 / 0 (53 lignes kv4 + 48 fahrzeuge) | MIGRÉ ET CONCORDANT |
| 37 | notation | `state:notation` v5 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | notation_kv_eintraege (206) | 4 ↔ 4 ; 0 / 0 | MIGRÉ ET CONCORDANT |
| 38 | kaskaden | `state:kaskade_journal` v2001 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | kaskade_kv_eintraege (206) | 20 ↔ 20 ; 0 / 0 | MIGRÉ ET CONCORDANT |
| 39 | sentinelle | `state:sentinelle` v943 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | sentinelle_kv_eintraege (206) | 19 ↔ 19 ; 0 / 0 | MIGRÉ ET CONCORDANT |
| 40 | bestaetigungen | `state:conf2` v502 | lignes `kv_zeilen` (porte `kv_zeilen_lesen`), repli blob | ligne + blob (même transaction) ; miroir serveur an | bestaetigung_kv_eintraege (206) | 137 ↔ 137 ; 0 / 0 | MIGRÉ ET CONCORDANT (blob = table ; `kv_zeilen` lu par l'écran : non mesurable) |
| 41 | bestaetigungen_v1 | `state:conf` v218 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) | bestaetigung_kv_eintraege (206) | 67 ↔ 67 ; 0 / 0 | MIGRÉ ET CONCORDANT |
| 42 | erinner | `state:erinner` v17 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | bestaetigung_erinnerungen (200) | 0 ↔ 0 ; ? / ? (nombres seuls) | CONCORDANT (vide des deux côtés) |
| 43 | lohnkonfig | `state:lohnkonfig` v33 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | lohn_konfig (206) | 4 ↔ 4 ; 0 / 0 | MIGRÉ ET CONCORDANT |
| 44 | lohnabschluss | `state:lohnabschluss` v1 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | lohn_abrechnungsstand (200) | 0 ↔ 0 ; ? / ? (nombres seuls) | CONCORDANT (vide des deux côtés) |
| 45 | lohnklaerung | `state:lohnklaerung` v1 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | lohn_klaerungsfaelle (200) | 1 ↔ 1 ; ? / ? (nombres seuls) | MIGRÉ ET CONCORDANT |
| 46 | lohnkosten | `state:lohnkosten` v42 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | lohnkosten_kv_perioden (200) | 1 ↔ 1 ; 0 / 0 | MIGRÉ ET CONCORDANT |
| 47 | personalakte | `state:personalakte` v778 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | personalakte_kv_dokumente+medizinisch_zugriffe (206+200) | 462 ↔ 462 ; 0 / 0 | MIGRÉ ET CONCORDANT |
| 48 | stammdaten | `app:stammdaten` v3183 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | mitarbeiter (403) | — | ÉCART (7 fiches, volet 2 C3) ; table `mitarbeiter` lisible en colonnes, l'écran lit le blob |
| 49 | lohnsaetze | `state:lohnsaetze` v3928 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | lohnsatz_kv_eintraege (206) | 79 ↔ 79 ; 0 / 0 · kv_version 3927/3928 | CONCORDANT (lecture encore au blob) |
| 50 | verwaltung | `state:verwaltung` v1059 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | urlaub_konto (206) | urlaubKonto 14 = 14 lignes (ids de forme différente, nombres seuls) ; maDokumente 571 ↔ ma_dokumente 568 : 3 / 0 · kv_version 1055/1059 | ÉCART (3 pièces sans ligne) ; lecture KV (sperre) |
| 51 | material | `state:material` v440 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | material_kv_eintraege (206) | 94 ↔ 94 ; 0 / 0 | MIGRÉ ET CONCORDANT |
| 52 | unterkunft_entscheidungen | `state:unterkunft_entscheidungen` v337 | porte `kv_tabellen_lesen` → table (repli KV si écart) | ligne + blob (même transaction) ; miroir serveur an | unterkunft_entscheidungen+unterkunft_kandidaten (206+206) | 132 ; 0 / 0 (19 + 113 kandidaten) | MIGRÉ ET CONCORDANT |
| 53 | monatsabschluss | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | monatsabschluss_kv_eintraege (200) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 54 | unterkunft | `state:unterkunft` v40 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | unterkunft_kv_eintraege (206) | 0 ↔ 0 ; 0 / 0 | CONCORDANT (vide des deux côtés) |
| 55 | unterkunft_regeln | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | unterkunft_kv_eintraege (206) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 56 | unterkunft_entscheidung_regeln | `state:unterkunft_entscheidung_regeln` v2 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | unterkunft_kv_eintraege (206) | 1 ↔ 1 ; 0 / 0 | CONCORDANT (lecture encore au blob) |
| 57 | unterkunft_vertraege | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | unterkunft_kv_eintraege (206) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 58 | unterkunft_zahlungen | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | unterkunft_kv_eintraege (206) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 59 | unterkunft_zuordnungen | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | unterkunft_kv_eintraege (206) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 60 | unterkunft_elmarke | `state:unterkunft:elmarke` v25 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | unterkunft_kv_eintraege (206) | 15 ↔ 15 ; 0 / 0 | CONCORDANT (lecture encore au blob) |
| 61 | fahrgemeinschaft | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | fahrgemeinschaft_kv_eintraege (200) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 62 | fahrgemeinschaft_papierkorb | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | fahrgemeinschaft_kv_eintraege (200) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 63 | fahrgemeinschaft_probleme | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | fahrgemeinschaft_kv_eintraege (200) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 64 | fahrgemeinschaft_regeln | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | fahrgemeinschaft_kv_eintraege (200) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 65 | fahrgemeinschaft_vorschlaege | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | fahrgemeinschaft_kv_eintraege (200) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 66 | fahrgemeinschaften | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | fahrgemeinschaft_kv_eintraege (200) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 67 | ketten | `state:ketten` v1 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | planung_kv_eintraege (206) | 0 ↔ 0 ; 0 / 0 | CONCORDANT (vide des deux côtés) |
| 68 | planungsfaelle | `state:planungsfaelle` v2 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | planung_kv_eintraege (206) | 1 ↔ 1 ; 0 / 0 | CONCORDANT (lecture encore au blob) |
| 69 | steuerfaelle | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | planung_kv_eintraege (206) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 70 | lehren | `state:lehren` v1 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | planung_kv_eintraege (206) | 0 ↔ 0 ; 0 / 0 | CONCORDANT (vide des deux côtés) |
| 71 | finanzen | `state:finanzen` v2 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | planung_kv_eintraege (206) | 0 ↔ 0 ; 0 / 0 | CONCORDANT (vide des deux côtés) |
| 72 | distanzmatrix | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | planung_kv_eintraege (206) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 73 | aufgabenerinnerung | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | planung_kv_eintraege (206) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 74 | aufgabenerinnerung_zurueck | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | planung_kv_eintraege (206) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 75 | chatindex | `state:chatindex` v9 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | kanal_kv_eintraege (200) | 1 ↔ 1 ; 0 / 0 | CONCORDANT (lecture encore au blob) |
| 76 | sakrakanal | `state:sakrakanal` v1 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | kanal_kv_eintraege (200) | 0 ↔ 0 ; 0 / 0 | CONCORDANT (vide des deux côtés) |
| 77 | lnklaerung | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | kanal_kv_eintraege (200) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 78 | smart_bilanz | `state:smart-bilanz` v5 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | planung_kv_eintraege (206) | 5 ↔ 5 ; 0 / 0 | CONCORDANT (lecture encore au blob) |
| 79 | statistik | `state:statistik` v1 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | statistik_kv_eintraege (200) | 0 ↔ 0 ; ? / ? (nombres seuls) | CONCORDANT (vide des deux côtés) |
| 80 | statistik_befunde | `state:statistik_befunde` v1 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | statistik_kv_eintraege (200) | 0 ↔ 0 ; ? / ? (nombres seuls) | CONCORDANT (vide des deux côtés) |
| 81 | statistik_entscheidungen | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | statistik_kv_eintraege (200) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 82 | statistik_wirtschaftregeln | — | blob `app_state` | blob seul ; miroir serveur an | statistik_kv_eintraege (200) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 83 | projekte | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | statistik_kv_eintraege (200) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 84 | nachtraege | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | statistik_kv_eintraege (200) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 85 | kundenkataloge | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | statistik_kv_eintraege (200) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 86 | nichtkonformitaeten | `state:nichtkonformitaeten` v1 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | qm_kv_eintraege (200) | 0 ↔ 0 ; ? / ? (nombres seuls) | CONCORDANT (vide des deux côtés) |
| 87 | qm_freigaben | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | qm_kv_eintraege (200) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 88 | auditmappen | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | qm_kv_eintraege (200) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 89 | nachfassen | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | qm_kv_eintraege (200) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 90 | lohn | `state:lohn` v1 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | lohn_kv_eintraege (206) | 0 ↔ 0 ; 0 / 0 | CONCORDANT (vide des deux côtés) |
| 91 | lohnexporte | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | lohn_kv_eintraege (206) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 92 | lohnfreigabe | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | lohn_kv_eintraege (206) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 93 | lohnkonditionen | `state:lohnkonditionen` v1 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | lohn_kv_eintraege (206) | 1 ↔ 1 ; 0 / 0 | CONCORDANT (lecture encore au blob) |
| 94 | lohnsonderfall | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | lohn_kv_eintraege (206) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 95 | nachweis | `state:nachweis` v2 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | lohn_kv_eintraege (206) | 1 ↔ 1 ; 0 / 0 | CONCORDANT (lecture encore au blob) |
| 96 | azkkorrektur | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | lohn_kv_eintraege (206) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 97 | buero | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | lohn_kv_eintraege (206) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 98 | bueroabschluss | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | lohn_kv_eintraege (206) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 99 | buerokonfig | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | lohn_kv_eintraege (206) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 100 | dateien_archiv | `state:dateien_archiv` v2 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | dateien_kv_eintraege (206) | 1 ↔ 1 ; 0 / 0 | CONCORDANT (lecture encore au blob) |
| 101 | dateien_status | `state:dateien_status` v3 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | dateien_kv_eintraege (206) | 1 ↔ 1 ; 0 / 0 | CONCORDANT (lecture encore au blob) |
| 102 | datencenter | `state:datencenter` v7 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | dateien_kv_eintraege (206) | 6 ↔ 6 ; 0 / 0 | CONCORDANT (lecture encore au blob) |
| 103 | dokumentkatalog | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | dateien_kv_eintraege (206) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 104 | dokumentation_regeln | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | dateien_kv_bleibend (200) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 105 | baustellenfotos | `state:baustellenfotos` v2 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | dateien_kv_eintraege (206) | 0 ↔ 0 ; 0 / 0 | CONCORDANT (vide des deux côtés) |
| 106 | baustellenfotos_papierkorb | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | dateien_kv_bleibend (200) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 107 | ln_postfach | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | dateien_kv_eintraege (206) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 108 | fileindex | `state:fileindex` v56 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | dateien_kv_eintraege (206) | 1 ↔ 1 ; 0 / 0 | CONCORDANT (lecture encore au blob) |
| 109 | anwesen | `state:anwesen` v254 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | durchfuehrung_kv_eintraege (206) | 184 ↔ 184 ; 0 / 0 | CONCORDANT (lecture encore au blob) |
| 110 | durchfuehrung | `state:durchfuehrung` v3 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | durchfuehrung_kv_eintraege (206) | 1 ↔ 1 ; 0 / 0 | CONCORDANT (lecture encore au blob) |
| 111 | brett | `state:brett` v1 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | anschlag_kv_eintraege (200) | 0 ↔ 0 ; ? / ? (nombres seuls) | CONCORDANT (vide des deux côtés) |
| 112 | brettack | `state:brettack` v1 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | anschlag_kv_eintraege (200) | 0 ↔ 0 ; ? / ? (nombres seuls) | CONCORDANT (vide des deux côtés) |
| 113 | anschlaege | `state:anschlaege` v1 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | anschlag_kv_eintraege (200) | 0 ↔ 0 ; ? / ? (nombres seuls) | CONCORDANT (vide des deux côtés) |
| 114 | anschlag_lesungen | `state:anschlag_lesungen` v1 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | anschlag_kv_eintraege (200) | 0 ↔ 0 ; ? / ? (nombres seuls) | CONCORDANT (vide des deux côtés) |
| 115 | baustelle_delete_audit | `state:baustelle_delete_audit` v235 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | rest_kv_eintraege (206) | 29 ↔ 29 ; 0 / 0 | CONCORDANT (lecture encore au blob) |
| 116 | admin_reset_audit | `state:admin_reset_audit` v3 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | rest_kv_eintraege (206) | 3 ↔ 3 ; 0 / 0 | CONCORDANT (lecture encore au blob) |
| 117 | showroom | `state:showroom` v1 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | rest_kv_eintraege (206) | 0 ↔ 0 ; 0 / 0 | CONCORDANT (vide des deux côtés) |
| 118 | abschluss | `state:abschluss` v1 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | rest_kv_eintraege (206) | 0 ↔ 0 ; 0 / 0 | CONCORDANT (vide des deux côtés) |
| 119 | app_ui | `app:ui` v24 | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | rest_kv_eintraege (206) | 2 ↔ 2 ; 0 / 0 | CONCORDANT (lecture encore au blob) |
| 120 | woerterbuch | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | rest_kv_eintraege (206) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |
| 121 | erloeszuordnung | — | blob `app_state` | ligne + blob (même transaction) ; miroir serveur an | rest_kv_eintraege (206) | 0 ; 0 / 0 | rien à migrer (ni clé ni ligne) |

### A.4 Les constats de la mission A, en détail

**A3 — verwaltung_dokumente : 3 pièces sans ligne (mineur).**
- Preuve (`d6/a5.mjs`) : `state:verwaltung.maDokumente` contient 571 pièces, `ma_dokumente` 568 lignes. Les identifiants ont été mis en correspondance avec la règle du serveur (`kv_madok_id` : l'id s'il a la forme d'un uuid, sinon `md5('vw:madok:'||id)`, `supabase/migrations/20261027030400_kvs_verwaltung_dokumente.sql:84-90`). Résultat : **3 seulement au blob, 0 seulement en table** ; 118 supprimées des deux côtés.
- `d6/b4.mjs` trouve aussi exactement **3 pièces dont le `typId` est introuvable** dans `dokumentTypen`. Or la règle du miroir est « sans homme ou sans type : comptée, pas écrite » (même migration, l. 43-44). Ce sont très probablement les mêmes 3.
- Effet : l'écran Verwaltung lit le blob et voit ces pièces ; les lecteurs de `ma_dokumente` (RLS, part du Mitarbeiter) ne les voient pas.
- `urlaubKonto` : 14 entrées ↔ 14 lignes `urlaub_konto`. Les identifiants sont de forme différente, donc seul le nombre est comparé. La `kv_version` max est 1 055 pour une clé en v1 059 (signal faible).

**A6 — Portes trouées structurelles (mineur, latent ; non mesurable).**
- `kv_zeilen_blob_nachziehen` ignore les domaines à porte propre (`20261103176000_perf_app_state_ausloeser_when.sql:220`, `v_dom.tuer is not null`). Les portes propres sont `dokumente`, `akten` et `dossiers` (`set tuer = …`, `20261031171*`, `…:447`). Seule `dokumente` a un déclencheur de suivi (`trg_97_u2_dokumente_zeilen_folgen`, `20261103120900_perf_dokumente_schreiben.sql:373`). Pour `akten` et `dossiers`, une écriture blob qui contourne la porte (client ancien, repli `ZEILE_BLOB`) laisse donc `kv_zeilen` en retard. La lecture de l'écran passe par `kvs:`, qui lit les tables miroirs et non `kv_zeilen` : il n'y a pas d'effet visible aujourd'hui, mais le CAS de ligne suivant peut entrer en collision.
- Replis blob côté client : `schreibZeile.js:69` (rien lu), `:94` (plus de 200 lignes), `:123` (serveur `aus`), `d5Zeilen.js:71` (`fuhrpark.zuordnungen` reste au CAS du blob, voulu).
- Mesure impossible : `kv_zeilen`, `kv_zeilen_fremd` (la marque « écrit à côté de la porte ») et `kv_zeilen_domaenen` renvoient 42501 au compte administrateur de test.

**A7 — Domaines non mesurables.**
- Tables refusées par GRANT **même à l'administrateur** (42501, y compris en ne sélectionnant que la clé primaire) : `akten`, `ausgangsdokumente`, `dokumentregister`, `dokumentregister_zeiger`, `geo_cache`, `kv_zeilen`, `kv_zeilen_fremd`, `kv_lese_abweichungen`, `app_state_lesematrix`. Ces tables ne sont lues que par des portes `security definer`, et aucun `from("…")` direct n'existe dans `src/`. Ce n'est donc pas un écran cassé, mais la concordance n'est mesurable qu'avec le service_role.
- `notifstatus` : forme propre (`notifstatus`), non émulée. Le blob a 10 clés racine et 47 sous-entrées ; la table `notification_quittungen` a 35 lignes ; `kv_version` est à 56 pour 57. À vérifier par `kvs_notifstatus_paritaet`.
- Les 7 domaines `lies_zeile` : l'écran lit `kv_zeilen` (refusée). Ce rapport prouve seulement **blob = table `kvs:`** (ln 20/20, chat 10/10, fuelwk 1/1, fuelreq 14/14, tankbelegzuordnung 1/1, bestaetigungen 137/137) ; `dokumente` est entièrement non mesurable.

**Signaux faibles** (version du miroir en retard, contenu identique) : qualis 63/64, ln 103/104, lohnsaetze 3 927/3 928, notifstatus 56/57, urlaub_konto 1 055/1 059. Ce n'est pas un écart : le miroir ne réécrit que les lignes changées.

**Domaines sans clé en prod (37)** : leurs tables sont vides aussi, il n'y a rien à migrer. Ce sont fahrgemeinschaft (×6), unterkunft_regeln/vertraege/zahlungen/zuordnungen, statistik_entscheidungen/wirtschaftregeln, projekte, nachtraege, kundenkataloge, qm_freigaben, auditmappen, nachfassen, lohnexporte, lohnfreigabe, lohnsonderfall, azkkorrektur, buero, bueroabschluss, buerokonfig, dokumentkatalog, dokumentation_regeln, baustellenfotos_papierkorb, ln_postfach, woerterbuch, erloeszuordnung, steuerfaelle, distanzmatrix, aufgabenerinnerung(_zurueck), lnklaerung, monatsabschluss.

**Lus encore au blob alors que la table concorde (17)** : lohnsaetze, unterkunft_entscheidung_regeln, unterkunft_elmarke, planungsfaelle, chatindex, smart_bilanz, lohnkonditionen, nachweis, dateien_archiv, dateien_status, datencenter, fileindex, anwesen, durchfuehrung, baustelle_delete_audit, admin_reset_audit, app_ui. Leur table est déjà juste : ils sont prêts pour `kvs:` ou `lies_zeile`.

---

## MISSION B — Les droits réels, compte par compte

### B.0 La référence « ce que chaque rôle devrait voir »
- **Serveur** : `authorize(p)` = `role_permissions` (1 863 lignes, lues en direct) ∩ `aktuelle_rollen()` (profil `drole` ∪ `droles` → `rolle_aus_drole`, `20261001120100:33-62` ; `rechte_nur_aktives_profil` est absent, donc on prend l'union). Les 16 profils de test sont chacun mono-rôle et actifs.
- **Politiques** (dernière définition, migrations triées) : `lohn_stundensaetze` = `lohnsatz.select ∧ lohn.saetze_lesen` (`20261027040600:128`) ; les tables kv4 = `app_state_lesbar(quelle)` ; `app_state_lesbar` : `state:lohnsaetze` → `lohnsatz.select`, `state:lohnkosten` → `lohn.select ∨ personalkosten.select`, `state:lohn*` / `nachweis` / `buero*` / `lohnklaerung` → `lohn.select`, `state:personalakte` → `personal.select`, sinon `app_state_lesematrix` (`20261103180000_s1_lesen_schreiben_schliessen.sql`, fonction `app_state_lesbar`) ; `personalakte_dokumente` / `medizinisch_zugriffe` = `personal.select` (`20260912210000`) ; `ma_dokumente` = médical → `dokumente.medizinisch.select`, sinon `dokumente.select` ∨ propre (`20260718400000`) ; `mitarbeiter` = `mitarbeiter.select` ∨ propre ; `urlaub_konto` = `urlaub.select` ∨ propre ; `sicherungen` = `config.write` (`20260912230000`) ; `event_log` = `verlauf.select` ; tables paie (`lohn_konfig`, `lohn_klaerungsfaelle`…) = `lohn.select` (`20260912170000:914-935`).
- **Client** (`src/lib/roles.js`) : `DISPO_ALLOW` (menus), `LOHN_JE_PERSON = master, chefin, lohn` (l. 966), lohnauto de l'Einsatzleitung en lecture « suivi » (l. 274-277). Le menu vivant suit `ansicht.<vue>` de `role_permissions`.

### B.1 La matrice mesurée (nombre de lignes visibles ; `V` = clé visible, `-` = masquée ; suffixe : `+` attendu, `x` non attendu, `e` = lignes propres seulement, `?` = jugé par `app_state_lesematrix`, non lisible)

```
objet                        maste chefi teaml einsa stati kraft fuhrp verwa lohn  mater lnb   proje unter fahrg qm    mitar 
lohn_stundensaetze           397+  397+  0x    0x    0x    0x    0x    0x    397+  0x    0x    0x    0x    0x    0x    0x    
lohnsatz_kv_eintraege        79+   79+   0x    0x    0x    0x    0x    0x    79+   0x    0x    0x    0x    0x    0x    0x    
lohn_kv_eintraege            2+    2+    0x    1+    0x    0x    0x    0x    2+    0x    0x    0x    0x    0x    0x    0x    
lohnkosten_kv_perioden       1+    1+    0x    1+    1+    0x    0x    0x    1+    0x    0x    1+    0x    0x    1+    0x    
lohn_konfig                  4+    4+    0x    4+    0x    0x    0x    0x    4+    0x    0x    0x    0x    0x    0x    0x    
lohn_klaerungsfaelle         1+    1+    0x    1+    0x    0x    0x    0x    1+    0x    0x    0x    0x    0x    0x    0x    
lohn_abrechnungen            0+    0+    0e    0+    0e    0e    0e    0e    0+    0e    0e    0e    0e    0e    0e    0e    
kraftstoff_lohnabzuege       403+  403+  403+  403e  403+  403+  403e  403e  403+  403e  403+  403e  403e  403e  403+  403e  
personalakte_kv_dokumente    462+  462+  0x    0x    0x    0x    0x    462+  0x    0x    0x    0x    0x    0x    0x    0x    
personalakte_dokumente       403+  403+  403x  403x  403x  403x  403x  403+  403x  403x  403x  403x  403x  403x  403x  403x  
medizinisch_zugriffe         0+    0+    0x    0x    0x    0x    0x    0+    0x    0x    0x    0x    0x    0x    0x    0x    
ma_dokumente                 568+  568+  0e    0e    0e    0e    0e    568+  0e    0e    0e    0e    0e    0e    384+  0e    
mitarbeiter                  140+  140+  140+  140+  140+  140+  140+  140+  140+  140+  140+  140+  140+  140+  140+  0e    
urlaub_konto                 14+   14+   14+   0e    0e    0e    0e    14+   14+   0e    0e    0e    0e    0e    14+   0e    
sicherungen                  1+    1+    0x    0x    0x    0x    0x    0x    0x    0x    0x    0x    0x    0x    0x    0x    
event_log                    1+    1+    1+    0x    0x    0x    0x    0x    0x    0x    0x    0x    0x    0x    1+    0x    
app:stammdaten               V?    V?    -?    -?    -?    -?    -?    -?    -?    -?    -?    -?    -?    -?    -?    -?    
state:akten                  V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    -?    
state:dokumente              V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    -?    
state:dossiers               V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    -?    
state:finanzen               V+    V+    V+    -?    V+    -?    -?    -?    V+    -?    -?    V+    -?    -?    V+    -?    
state:fuelreq                V?    V?    -?    -?    -?    V?    -?    -?    V?    -?    -?    -?    -?    -?    -?    -?    
state:lohn                   V+    V+    -x    V+    -x    -x    -x    -x    V+    -x    -x    -x    -x    -x    -x    -x    
state:lohnabschluss          V+    V+    -x    V+    -x    -x    -x    -x    V+    -x    -x    -x    -x    -x    -x    -x    
state:lohnklaerung           V+    V+    -?    V+    -?    -?    -?    -?    V+    -?    -?    -?    -?    -?    -?    -?    
state:lohnkonditionen        V+    V+    -x    -+    -x    -x    -x    -x    V+    -x    -x    -x    -x    -x    -x    -x    
state:lohnkonfig             V+    V+    -x    V+    -x    -x    -x    -x    V+    -x    -x    -x    -x    -x    -x    -x    
state:lohnkosten             V+    V+    -x    V+    V+    -x    -x    -x    V+    -x    -x    V+    -x    -x    V+    -x    
state:lohnsaetze             V+    V+    -x    -x    -x    -x    -x    -x    V+    -x    -x    -x    -x    -x    -x    -x    
state:nachweis               V+    V+    -x    V+    -x    -x    -x    -x    V+    -x    -x    -x    -x    -x    -x    -x    
state:personalakte           V+    V+    -x    -x    -x    -x    -x    V+    -x    -x    -x    -x    -x    -x    -x    -x    
state:qualis                 V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    
state:sentinelle             V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    V?    -?    
state:verwaltung             V?    V?    V?    V?    -?    -?    -?    V?    V?    -?    -?    -?    -?    -?    V?    -?    
state:zeitbefunde            V?    V?    -?    -?    -?    -?    -?    -?    V?    -?    -?    -?    -?    -?    -?    -?    

```
(colonnes : maste = master, chefi = chefin, teaml = teamleiter, einsa = einsatzleiter, stati = statistiker, kraft = kraftstoff, fuhrp = fuhrpark, verwa = verwaltung, lohn, mater = material, lnb, proje = projektmanager, unter = unterkunft, fahrg = fahrgemeinschaft, qm, mitar = mitarbeiter)

Compléments, par compte :
- clés `app_state` visibles : master et chefin 389, teamleiter 370, qm 369, lohn 232, einsatzleiter 230, verwaltung 222, kraftstoff 221, statistiker 219, fuhrpark/lnb/projektmanager 218, material/unterkunft/fahrgemeinschaft 217, **mitarbeiter 93** ;
- `backup:*` : 0 pour les 16 (avec `config.write` aussi) ; `sicherungen` : 1 ligne pour master et chefin, 0 ailleurs ;
- `file:*` : 54 pour les 5 rôles qui ont `personal.gesundheit_lesen` (master, chefin, teamleiter, einsatzleiter, verwaltung), 53 pour les 10 autres (1 fichier de santé masqué, conforme à `20261027040700`), 0 pour mitarbeiter ;
- `personalakte_dokumente` : table vide (0 partout).

**Lectures « x » obtenues (fuite au sens des politiques) : 0. Refus « + » non expliqués (écran cassé) : 0.**
Les deux seuls refus « + » ont une explication. `kraftstoff_lohnabzuege` est en 403 pour tous, sans lecteur dans le code (B5). `state:lohnkonditionen` est masquée à l'Einsatzleiter malgré `lohn.select`, et `lohn_kv_eintraege` ne lui montre qu'1 ligne sur 2 : c'est le resserrement par la matrice de lecture (`app_state_lohn_enger`), cohérent avec un menu en « suivi » seul. `ma_dokumente` 384/568 pour QM est conforme à la politique : il n'a pas `dokumente.medizinisch.select`.

### B.2 Les constats de droits, en détail

**B1 — La session Mitarbeiter lit les données de tous (BLOQUANT).**
- Preuve (`d6/b6.mjs`, compte `p-rolle-mitarbeiter`, qui n'a aucune donnée propre) : `GET app_state?key=in.(…)` rend `state:ist` avec 143 entrées (= le total vu par master), `state:conf2` avec 137 (= master), `state:wa` avec 63 (= master), `state:verf` avec 11 clés-personnes, `state:qualis` avec 5 entrées et environ 6 identifiants de personne distincts. Le compte voit 93 clés au total (`d6/b5.mjs`) : `state:ist`, `state:conf`, `state:conf2`, `state:verf`, `state:wa`, `state:qualis`, `state:durchfuehrung`, `state:notifstatus`, `state:lnanfragen`, `state:unterkunft`, `state:dokumentregister(_zeiger)`, `foto:*` ×12, etc.
- Ce qui était voulu : r35 « DER MITARBEITER SIEHT NUR SICH SELBST » (`20261029180600_r35_ma_nur_eigene_zeilen.sql:3`). Le constat S1 C1 (`20261103180000_s1_lesen_schreiben_schliessen.sql:6-12`) cite **mot pour mot** « les conf/conf2/wa/verf/ist de tous, qualis » comme la fuite à fermer.
- Cause probable : la liste blanche MA = `app_state_ma_leseliste` ∪ `eigen_spec` ∪ **`app_state_ma_schreibregel` (« qui écrit doit lire »)** (`20261103180000:31, 96`). Le Mitarbeiter écrit sa part de `ist`, `conf2`, `verf`, `wa` ; il obtient donc la lecture de la **clé entière**, et un `GET` ne projette rien. Le basculement S1 EIN (`20261103180290_s1_schalter_ein.sql:17`) est bien actif : on passe de 321 clés à 93. Mais il ne ferme pas ces clés-là.
- Portée : les 84 comptes Mitarbeiter de prod (S1, l. 15). Ce sont des données d'autres salariés : heures réelles, confirmations, disponibilités, qualifications.

**B2 — Les métadonnées médicales lisibles par Lohn et QM via `state:verwaltung` (BLOQUANT pour lohn et qm).**
- Preuve (`d6/b4.mjs`, comptes qm, lohn et einsatzleiter) : le blob rendu contient 571 `maDokumente`, dont **184 d'un type de catégorie médicale** (143 non supprimées). Champs présents : `id`, `mitarbeiterId`, `typId`, `ausgestelltAm`, `ablaufAm`, `pruefung`, `archiviertGrund`, `createdAt`, `deletedAt`. Ni fichier ni note : ceux-là sont dans `state:personalakte`, réservé à `personal.select`.
- Ce que disent les politiques : `ma_dokumente_select` réserve les pièces médicales à `dokumente.medizinisch.select` (`20260718400000`). Mesure : QM voit 384/568 (les non médicales seulement), Lohn 0, Teamleiter 0, Einsatzleiter 0. La décision du 27.10 (`20261027040700:5-12`) dit : « documents médicaux … ne se lisent que par le Mitarbeiter concerné et par `personal.gesundheit_lesen` ». QM et Lohn n'ont **pas** ce droit.
- Pourquoi ils lisent : `('state:verwaltung', 'verwaltung.daten_lesen')` (`20261027040300:38`) ; r35 A4 (`20261029180500:18-21`) donne la clé **entière** à tout profil qui a un des menus dokumente, schulungen, urlaubverw, psakleidung, kosten, medizinisch ou stamm. Le masquage santé n'existe que dans la projection « dispo », c'est-à-dire pour ceux qui n'ont **pas** le menu. Lohn l'obtient par `ansicht.urlaubverw`, QM par ses 7 menus, Teamleiter et Einsatzleiter par `ansicht.stamm`.
- Gravité : pour **lohn et qm**, c'est une lecture qu'aucun droit santé ne couvre (bloquant). Pour **teamleiter et einsatzleiter**, ils ont `personal.gesundheit_lesen` mais pas `dokumente.medizinisch.select`, donc la table leur refuse ce que le blob leur donne : c'est une règle à trancher (majeur).

**B3 — Einsatzleiter et la paie (majeur, à confirmer).** C'est une décision écrite (Q23, `20260902190000_q23_lohn_lesen_einsatzleitung.sql:1-30` : « l'Einsatzleitung LIT la paie et ne l'écrit pas »). La migration dit elle-même qu'elle « ne découpe pas les clés de paie en deux étages ». Mesure : l'Einsatzleiter lit `state:lohn`, `lohnabschluss`, `lohnklaerung`, `lohnkonfig`, `lohnkosten`, `nachweis`, ainsi que `lohn_konfig` 4/4, `lohn_klaerungsfaelle` 1/1 et `lohn_kv_eintraege` 1/2. Les taux (`lohnsaetze`, `lohn_stundensaetze` 0/397, `lohnsatz_kv_eintraege` 0/79) lui sont bien refusés. L'écran n'en montre que le suivi (`roles.js:274-277`), alors que le serveur rend tout. Ce n'est pas une fuite au sens de la politique, mais il y a un écart avec `LOHN_JE_PERSON` (`roles.js:966`).

**B4 — Droits sans effet (mineur).** QM a `ansicht.medizinisch` sans `dokumente.medizinisch.select` ni `personal.gesundheit_lesen`, alors que `rechteModulKarte.js:104` exige `personal.gesundheit_lesen` pour cette vue : il obtient un menu vide ou masqué selon `ANSICHT_BRAUCHT`. Teamleiter a `sonder.verdienst_je_person` (et `sonder.verdienst_eigen`) mais n'a ni `lohn.select` ni `lohnsatz.select` : il ne peut rien afficher, et `roles.js:966` réserve ce droit à master, chefin et lohn.

**B5 — `kraftstoff_lohnabzuege` (mineur).** 403 (42501) pour les 16 comptes, malgré des politiques `kraftstoff.select ∨ (lohn.select ∧ lohn.betraege_lesen) ∨ propre` (`20261031138200`). Le GRANT manque. Aucun lecteur dans `src/` : c'est une table morte, pas un écran cassé.

**B6 — Conformes.**
- Paie par personne : `lohn_stundensaetze` 397, `lohnsatz_kv_eintraege` 79 et `state:lohnsaetze`, **uniquement master, chefin, lohn**.
- `state:lohnkosten` (agrégé) : en plus statistiker, projektmanager et qm (`personalkosten.select`), comme le prévoit `roles.js:966` (« coûts AGRÉGÉS … restent lisibles »).
- Personalakte (`personalakte_kv_dokumente` 462, `state:personalakte`) : **uniquement master, chefin, verwaltung**. Médical `ma_dokumente` 568 : idem.
- `app:stammdaten` est masquée par `GET` à 14 rôles : c'est la projection voulue par la porte (`20261027040750`, lecture entière réservée à `config.write`). `mitarbeiter` (colonnes accordées) est lisible par les 15 profils Dispo.
- `event_log` : seulement master, chefin, teamleiter et qm (`verlauf.select`). Les autres passent par `verlauf_seite`, non testée (RPC interdite).
- **Non mesurable** : la ligne propre du Mitarbeiter (`mitarbeiter`, `urlaub_konto` : 0). Le compte de test n'est probablement lié à aucune fiche.

---

## Recommandations (rien n'a été modifié)
1. **B1** : retirer `state:ist`, `conf`, `conf2`, `verf`, `wa`, `qualis` et `durchfuehrung` de la lecture « qui écrit doit lire » pour la session MA, et les servir par une projection `ma` (`app_state_eigen_spec`), comme `plan:week` et `antraege`. Vérifier aussi les miroirs `*_kv_*` correspondants (`app_state_lesbar(quelle)`).
2. **B2** : appliquer à la lecture entière de `state:verwaltung` le même masquage santé que la projection « dispo » pour tout profil sans `dokumente.medizinisch.select`, ou exiger ce droit pour la lecture entière.
3. **A3** : traiter les 3 pièces au type introuvable (rattacher un type) pour que le miroir les écrive.
4. **A6/A7** : contrôle par le service_role de `kv_zeilen` contre le blob pour `akten`, `dossiers` et les 7 domaines `lies_zeile`, et de `kv_zeilen_fremd` (écritures à côté de la porte) ; envisager un déclencheur de suivi pour `akten` et `dossiers`.
5. **B3/B4** : faire trancher par le propriétaire l'étendue de `lohn.select` pour l'Einsatzleitung (clés entières ou suivi seul), et nettoyer les droits sans effet (QM `ansicht.medizinisch`, Teamleiter `sonder.verdienst_je_person`).
