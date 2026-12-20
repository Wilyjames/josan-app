# Banc M02 : les 225 écarts anciens (M3, bus t34p, 29.11)

`src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js` est rouge sur 225 écarts. Aucun ne vient du lot netz. Ce rapport ne propose qu'une correction du **manifeste**. Aucun objet de paie n'y est changé, et rien n'est à poser en base.

Preuve objet par objet : `docs/m02/ecarts-anciens.json`. Elle donne pour chaque objet sa section, sa ou ses migrations, ses md5 côté dépôt et côté référence, et son état avant le 27.11 ; jamais un corps.

Générateur : `node scripts/betrieb/m02-ecarts-zuordnen.mjs`. Il lit le dépôt seulement, dans PGlite. Avec `--pruefen`, il vérifie que les fichiers sont à jour.

## 1. Le banc échouait déjà avant le réseau

| Commit | Date | `vergleich` |
|---|---|---|
| b4a13e9d56 (parent de 820b10c2ea) | 27.11 avant 10:08 | **0 écart** (vert) |
| 820b10c2ea, merge m3/tb-anhang dans m3/tb-train13 | 27.11 10:08 | **49 écarts** : le premier rouge |
| b962026ffc (train24) | 28.11 22:51 | **225 écarts** |
| m3/train34 @1d0bb4960d | 29.11 | **225 écarts** |

Les 225 écarts de b962026ffc sont **identiques** à ceux d'aujourd'hui : mêmes ids, mêmes valeurs. Tout le lot netz (20261128900100 et suivantes) est neutre pour ce banc.

## 2. Une seule cause : 20 migrations du 27 et 28.11, jamais reportées

- La référence `supabase/baseline/manifest-produktion.json` a été lue en prod le **25.11 à 01:16Z**. Sa dernière migration est 20261124210000.
- Rejeu PGlite pas à pas, un instantané après chaque migration à partir du 27.11 :
  - **les 225 objets** sont tous produits par les 20 migrations ci-dessous ;
  - **avant** la première d'entre elles, chacun des 225 objets est **égal** à la référence (`vor_27_11_gleich_produktion` = true pour 225 sur 225).
- Aucune de ces 20 versions n'a jamais eu de ligne `ausstehend` : `git log -S` sur `manifest-abweichungen.json` ne trouve rien. Aucune n'a non plus été reportée dans `manifest-produktion.json`.

Les trois causes demandées se lisent donc version par version :

- **Version posée en prod** : le manifeste est **périmé**, et la migration n'a **jamais été reportée** (les deux à la fois).
- **Version pas posée** : sa ligne `ausstehend` **manque**.
- **Objet réellement différent** : **aucun** à la date de la référence (preuve ci-dessus). L'état de la prod aujourd'hui ne se lit qu'en prod, avec le relevé du §4.

| Version | Migration | Objets | nur_depot | verschieden | dont paie |
|---|---|---|---|---|---|
| 20261127110000 | tagesbericht_ohne_gf | 3 | 3 | 0 | 0 |
| 20261127120000 | tagesbericht_anhang | 48 | 48 | 0 | 0 |
| 20261127140000 | kraftstoff_beleg_stellvertretend | 59 | 59 | 0 | 0 |
| 20261127150000 | kraftstoff_beleg_stellvertretend_betrag | 1 | 1 | 0 | 0 |
| 20261128090000 | hotfix_a22_homonym_nur_aktive | 1 | 0 | 1 | 0 |
| 20261128110000 | tagesbericht_zuordnung_ohne_gf_beenden | 2 | 2 | 0 | 0 |
| 20261128150000 | tagesbericht_anhang_dsgvo | 11 | 11 | 0 | 0 |
| 20261128180000 | kraftstoff_beleg_ablehnen | 47 | 47 | 0 | 0 |
| 20261128210000 | ln_ma_eingang_glocke | 2 | 2 | 0 | 2 |
| 20261128230000 | bestaetigung_erinnerung_nur_aktive | 1 | 0 | 1 | 0 |
| 20261128250000 | lohn_umbenennen_mois_clos_empreinte | 9 | 4 | 5 | 9 |
| 20261128260000 | srv_stammdaten_austritte_ma_ohne_satz | 1 | 0 | 1 | 1 |
| 20261128270000 | fahrgemeinschaft_homonym_kein_namensrueckfall | 3 | 0 | 3 | 0 |
| 20261128280000 | material_teilannahme_fehlt_tuer | 1 | 0 | 1 | 0 |
| 20261128400200 | kraftstoff_beleg_teilannahme | 9 | 7 | 2 | 1 |
| 20261128410000 | tagesbericht_loeschauftraege_versuche | 9 | 9 | 0 | 0 |
| 20261128411000 | tagesbericht_loeschprotokoll_ohne_person | 1 | 1 | 0 | 0 |
| 20261128412000 | ln_ma_eingang_glocke_intern | 1 | 1 | 0 | 1 |
| 20261128420000 | urlaub_hausfeiertage_lesen | 2 | 2 | 0 | 2 |
| 20261128430000 | tagesbericht_auto_erinnerung | 14 | 14 | 0 | 0 |
| **Total** | | **225** | **211** | **14** | **16** |

- `nur_depot` : l'objet existe dans la base rebâtie et manque à la référence (table, colonne, droit, policy, index, trigger, contrainte, fonction neuve).
- `verschieden` : l'objet existait le 25.11, et une de ces migrations a remplacé le corps de la fonction.

## 3. Paie : 16 objets listés à part, rien n'y est changé

| Objet | Migration(s) |
|---|---|
| funktion:ln_ma_eingang_glocke_trg() | 20261128210000 |
| koerper:ln_ma_eingang_glocke_trg() | 20261128210000, 20261128412000 |
| trigger:app_state.trg_97_ln_ma_eingang_glocke | 20261128210000 |
| funktion:lohn_umbenennen_empreinte_an() | 20261128250000 |
| koerper:lohn_umbenennen_empreinte_an() | 20261128250000 |
| funktion:lohn_umbenennen_empreinte_passt(p_wert text) | 20261128250000 |
| koerper:lohn_umbenennen_empreinte_passt(p_wert text) | 20261128250000 |
| koerper:lohn_freigabe_monat_garde() | 20261128250000 |
| koerper:lohn_monat_antraege_garde() | 20261128250000 |
| koerper:lohn_monat_conf2_ds_garde() | 20261128250000 |
| koerper:mitarbeiter_umbenennen(p_mitarbeiter_id text, p_alt text, p_neu text) | 20261128250000 |
| koerper:zeitbefund_abrechnung_nur_lohn_garde() | 20261128250000 |
| koerper:app_state_ma_stammdaten_fremd_ohne(p_wert jsonb, p_id text) | 20261128260000 |
| koerper:lohndroits_kraftstoff_konto_garde() | 20261128400200 |
| funktion:urlaub_hausfeiertage_lesen() | 20261128420000 |
| koerper:urlaub_hausfeiertage_lesen() | 20261128420000 |

Le critère : le nom contient lohn, urlaub, abwesen, zeitbefund, stundenzettel, stammdaten ou `ln_`, ou bien l'objet vient d'une migration de paie (210000, 250000, 260000, 412000, 420000). Dans 20261128400200, un seul objet sur 9 est de paie.

## 4. Correction proposée : le manifeste seulement, sur ta décision

**Étape A (M3)** : jouer `scripts/betrieb/m02-manifest-releve.sql` en prod (psql).

- La transaction est READ ONLY, donc aucune écriture n'est possible.
- Pour chacune des 20 versions, le relevé sort :
  - `registriert` (la version est-elle au registre `supabase_migrations.schema_migrations`) ;
  - `objekte / gleich / fehlt / verschieden`, en md5 de la même requête de catalogue que `db-manifest.mjs` ;
  - `paie`.
- Une seconde requête donne le détail des objets réellement différents d'une version posée. Elle nomme la section et l'objet, et un objet de paie s'y lit seulement « (paie) ».
- Aucun corps ni aucune donnée ne sort.
- Le banc est `src/__tests__/w2/m02-manifest-releve-pglite.test.js`.

**Étape B (M9, d'après le relevé, versions HORS paie seulement)** :

1. `registriert` et `gleich = objekte` → reporter dans `manifest-produktion.json` la valeur du dépôt pour ces objets. C'est la pratique déjà suivie pour les migrations netz posées.
2. `registriert = false` → écrire la ligne `ausstehend[<version>]` avec ses objets.
3. `registriert` et `verschieden > 0` → ne rien corriger, et te rendre le détail.

**Paie** : les 16 objets restent tels quels.

- Le banc M02 restera rouge sur eux, ou sur la part paie de 400200, tant que tu n'as pas tranché.
- Option 1 : tu relis toute la référence (`node scripts/db-manifest.mjs produktion --schreiben`, avec ton jeton). C'est le manifeste seul, mais les lignes de paie y sont réécrites aussi.
- Option 2 : une décision explicite de reporter ces 16 lignes comme les autres.

**Une relecture globale de la référence** (`produktion --schreiben`) réglerait aussi tout le « périmé » d'un coup. Je ne la recommande pas sans ta décision, pour deux raisons :

- elle réécrit les lignes de paie ;
- elle oblige à revoir les 1160 écarts acceptés.

## 5. Pour la suite (proposition, rien n'est fait)

Le banc M02 est rouge depuis le 27.11 sans que personne ne l'ait vu. Il pourrait entrer dans la porte du train, avec la règle « une migration neuve = sa ligne `ausstehend` dans le même lot ».

## 6. Fait le 29.11, sur la décision de M3 (bus m02e)

- **Relevé** : M3 a joué `m02-manifest-releve.sql` à 07:21Z, en staging et en prod, en lecture seule.
  - Les 20 versions sont toutes enregistrées.
  - Les 225 objets sont identiques au dépôt, avec 0 manquant et 0 différent.
- **209 objets hors paie** : ils sont reportés dans `manifest-produktion.json` à la valeur du dépôt, celle que la prod a montrée identique. Il n'y avait aucune ligne `ausstehend` à retirer.
- **16 objets de paie** : ils sont déclarés un par un dans `akzeptiert` de `manifest-abweichungen.json`, avec la raison « paie, hors périmètre M3/M9, état constaté identique le 29.11 ». Ils ne sont ni reportés ni modifiés : leur ligne de référence est intacte.
- **Résultat** : `node scripts/db-manifest.mjs vergleich` donne 0 écart, et le banc M02 est vert.
- **Le banc ⑥** de `m02-manifest-releve-pglite.test.js` garde cette correction.
- **Fichiers figés** : la preuve `docs/m02/ecarts-anciens.json` et le relevé restent à l'état d'avant la correction. Sans écart, `m02-ecarts-zuordnen.mjs` n'écrit plus rien.
