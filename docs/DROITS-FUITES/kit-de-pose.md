# Kit de pose — lot « droits-fuites » (LAUF 4), 06.11.2026

Pour le coordinateur, seul à poser. Rien ici n'a été joué sur une base réelle.
Source : `coord/droits-fuites` à `781db5849` (après T3 : 120510, mi-1, mi-2, MV16), d'abord `082aefc7d` (= `be5a085fb`, le RENDU T3, plus le rollback de 120500 rendu compatible avec anrufen).
Script : `scripts/pose/droits-fuites-kit.mjs` (`plan` · `poser <monde> [--anwenden]` · `kontrollen <monde>` · `md5-attendu`). Il pose par l'outil officiel `scripts/v10/balayage/migration-anwenden.mjs` (application, puis registre, puis relecture) et ne fait RIEN sans `--anwenden`.
Contrôles : `docs/DROITS-FUITES/controles-pose-lecture-seule.sql` (lecture seule, comptes et booléens) + md5 du corps (`prosrc`) des 39 fonctions du lot contre `docs/DROITS-FUITES/kit-md5-attendu.json`.
Banc : `src/__tests__/droits-fuites/kit-pose-pglite.test.js` — pose sur des données déjà là, contrôles et md5 conformes ; rouge avant la pose ; rejeu ; mauvais ordre (120100 après 120500) vu ; Notschalter B1.

## 1. Ordre de pose (une seule session)

| # | version | objet | condition |
|---|---|---|---|
| 0 | `20261106140200` (anrufen, m6) | déjà en prod par le train 22 | **pré-requis** ; voir §1.1 |
| 1 | `20261106120000` | B1 : part « ma » des 7 clés | — |
| 2 | `20261106120100` | glocke_zurueckziehen (MA : ses cloches) | **avant** 120500, qui la redéfinit |
| 3 | `20261106120200` | dokumente_vor_ganzer_geste gardée | — |
| 4 | `20261106120300` | `med_detail_erlaubt()`, vue ma_dokumente_meta | **avant** 120500, qui l'appelle |
| 5 | `20261106120400` | team_kollege, vue team_kontakte | — |
| 6 | `20261106120500` | B2 : verwaltung sans pièce médicale, planbar_medizinisch, journal, cloches, trigger notifv2 | **avant ou avec le client** (§2) |
| 7 | `20261106120510` | Ma-2 : texte EL sans type médical, garde de `waechter_uhr` ; mi-2 : `erinnerungen` masquées | **juste après 120500** (appelle `audit_med_verdeckt`, `med_maske`) |
| 8 | `20261106140300` (anrufen, composition ⑩ + m6) | glocke_meldungen = masque des pièces **et** m6 | **juste après 120510 (donc dans la foulée de 120500), même session** — quand anrufen l'aura livrée |
| 9 | `20261106120600`, `20261106150200`, `20261106150500` (mae) | plus tard ; même session si possible | après 120500 (numérotées après le lot) |
| 10 | client du lot (App.jsx, medizinUrteil, notifications…) | — | après 120500, ou dans le même train |

Ordre numérique, toutes ensemble. Ne renumérote rien. Ne pose jamais 120100 APRÈS 120500.

### 1.1 Pourquoi 140300 doit suivre 120500 sans délai
120500 (⑩, l. 897) remplace `glocke_meldungen` **en entier**, sur la base de 20261026230400. Posée après 140200, elle **efface le m6 d'anrufen** : une session MA reçoit de nouveau `daten.anrufen_ma`.
Entre 120500 et 140300, la fuite m6 est rouverte. D'où :
- **140300 pas encore livrée** → ne pose pas 120500 (les 5 autres peuvent partir seules : aucune ne touche glocke_meldungen) ; ou pose 120500 en acceptant explicitement m6 rouvert jusqu'à 140300.
- Contrôle 5 du SQL (« m6 anrufen (après 140300) ») : `false` après 120500 seule, `true` après 140300.

## 2. Client et serveur : ce qui casse si l'un part sans l'autre

- **Client sans 120500 (grave)** : pour tout profil Dispo sans `dokumente.medizinisch.select` (einsatzleiter, teamleiter, lohn, qm…), `medizinVerdeckt()` est vrai ; `rpc("planbar_medizinisch")` n'existe pas → FAIL-CLOSED → chaque MA en « Prüfung nicht möglich », toggleAb et les portes plan / Teamleiter / paie bloquent. **La planification de ces profils s'arrête.**
- **120500 sans le client** : l'ancien client calcule planbar localement sur la part dispo, qui n'a plus les pièces médicales → jugement faux pour les profils masqués. → **même train.**
- 120000 sans client : rien ne casse (kvEigen ne demande la part que si la ligne revient absente).
- 120100–120400 : aucune dépendance client.

## 3. Déroulé : staging → contrôles → rejeu → prod

1. **Plan** : `node scripts/pose/droits-fuites-kit.mjs plan` (EXIT=0 ; signale 140300 absente).
2. **Staging, à blanc puis pour de vrai** : `… poser staging`, puis `… poser staging --anwenden`. Un fichier qui rend ≠ 0 (P0001 d'une greffe : « motif introuvable ») arrête la suite. Sans 140300 dans `supabase/migrations`, le script REFUSE (sauf `--ohne-140300`, m6 rouvert en connaissance de cause).
3. **Contrôles en lecture seule** : `… kontrollen staging` → EXIT=0. Attendus : 1 = 7 ; 2 tous vrais ; 3 = 1 ; 4 égaux ; 5 vrais (m6 après 140300) ; 6 = 7/1/1 ; 7 = 0 ; 8 en information (1 avant reliage, connu ; 0 après) ; 9 vrais (correctif Ma-2 avec texte EL unique Ma-6, audit_med_verdeckt par le KV Ma-4, garde, policy erinnerungen), plus deux informations (waechter_uhr allumée ? cloches dokument_ablauf déjà chez des EL ?) ; 10 vrais (les 7 greffes : verlauf_seite, _richtigstellungen, _zu_refs ⊃ verlauf_med_verdeckt ; event_log_partition_anlegen à 4 arguments ; app_state_ma_projektion ⊃ app_state_ma_ist_sicht et verwaltung_dispo ; app_state_eigen_schreiben ⊃ verwaltung_dispo — hors md5) ; chaque requête part en `set transaction read only;\n<q>` (lecture seule imposée, le résultat rendu est celui de q) ; md5 : 0 écart (glocke_meldungen jugée par le contrôle 5 quand 140300 est posée).
   Puis les comptes déjà connus : `inventaire-ma-cles-lecture-seule.sql`, `comptage-ist-sans-maid-hors-fenetre.sql` (mesure prod : 106 entrées ist, 0 hors fenêtre).
4. **Rejeu** : `… poser staging --anwenden` une seconde fois (registre : `on conflict do nothing`), puis `… kontrollen staging` → mêmes résultats.
5. **Prod**, sur le go du propriétaire : `… poser production --anwenden`, puis `… kontrollen production`. Le client part dans le même train, après 120500. Ensuite `node scripts/db-manifest.mjs staging-abgleich`.
6. Après la pose prod : retirer les lignes « ausstehend » 120000…120500 de `supabase/baseline/manifest-abweichungen.json` et réécrire le manifeste (`db-manifest.mjs produktion --schreiben`).

## 4. Notschalter et rollback

### 4.1 Notschalter (sans DDL, sans deploy)
- **B1 (120000)** : `update public.app_state_eigen_spec set spec = spec - 'ma' where grundschluessel in ('state:ist','state:conf','state:conf2','state:verf','state:wa','state:qualis','state:durchfuehrung'); delete from public.app_state_eigen_spec where spec = '{}'::jsonb;`
  La MA relit les lignes entières (fuite rouverte), rien ne casse.
- **B2 (120500)** : **pas d'interrupteur sans DDL** pour planbar_medizinisch. Si la planification d'un profil bloque (« Prüfung nicht möglich » partout) : donner `dokumente.medizinisch.select` à ce profil (droits, DML) → `medizinVerdeckt()` devient faux, le calcul redevient local ; **la fuite médicale est rouverte pour ce profil.** Sinon : rollback 120500 + client précédent ensemble.
- 120100–120400 : pas d'interrupteur ; rollback par fichier (§4.2), aucun n'a de dépendance client.
- **120510 (Ma-2)** : l'interrupteur est `waechter_uhr.aktiv` lui-même (prod : false). Le laisser éteint ferme la fuite Ma-2 sans rien défaire. La garde `trg_df_waechter_ma2_garde` refuse de l'allumer (P0001) si `dokumente_ablauf_pruefen` perd le correctif. **mi-2** n'a pas d'interrupteur : rollback de 120510.

### 4.2 Rollback, par migration, dans l'ordre INVERSE
Chaque fichier porte son ROLLBACK en tête. Ordre : 140300 → 120510 → 120500 → 120400 → 120300 → 120200 → 120100 → 120000.

| version | ce que le rollback remet |
|---|---|
| 140300 (anrufen) | `glocke_meldungen` de **140200** (m6 sans ⑩) — à faire **d'abord** : elle appelle `glocke_ist_stueck` / `glocke_med_verdeckt`, que le rollback de 120500 supprime (plpgsql ne crée pas de dépendance : le drop passerait, glocke_meldungen casserait à l'exécution) |
| 120510 | `dokumente_ablauf_pruefen` de 20260718400000 (droits de 20261026100000) ; policy `erinnerungen_select` de 20260717100000 ; drop `erinnerung_med_verdeckt`, trigger et fonction de garde de `waechter_uhr`. **Avant** le rollback de 120500 (② appelle `audit_med_verdeckt`) |
| 120500 | trigger et fonctions T3 supprimés après la policy ; lesematrix `state:verwaltung` → `verwaltung.daten_lesen|schreiben.abschluss` ; part « dispo » de 20261029180500 ; app_state_eigen_schreiben de 20261029180600 ; projection / zeile_nur_teil de 120000 ; fonctions B2 supprimées ; glocke_zurueckziehen de 120100 ; **glocke_meldungen de 20261106140200** (m6 d'anrufen ; sans 140200 posée : de 20261026230400) ; verlauf_* de 177500 / 177600 ; policy event_log_select simple sur parent et partitions ; event_log_partition_anlegen de 20260717000003. **Avec le client précédent.** |
| 120400 | vue team_kontakte de 20260717000005 (ist_kollege), droits de 20261026200000 ; drop team_kollege |
| 120300 | vue ma_dokumente_meta de 20260718400000, droits de 20261026200000 ; `med_detail_erlaubt()` peut rester (inoffensive) — à supprimer seulement après le rollback de 120500 |
| 120200 | dokumente_vor_ganzer_geste de 20261103171100 |
| 120100 | glocke_zurueckziehen de 20261010110000 |
| 120000 | Notschalter B1 (§4.1) ; schichten_sicht de 20261103172100 ; app_state_eigene_ids / eigener_name de 20261027040100 |

**glocke_meldungen, en résumé** : après rollback de 140300 → version 140200 ; après rollback de 120500 → version 140200 (inchangée) ; jamais 230400 tant que 140200 est en prod.

## 5. Ordre de la chaîne LAUF 4 pour le train

Le gate-sweep d'abord, puis la chaîne ; sinon les fichiers de jour gardent les numéros de ligne de l'ancien `gate-sweep.json` (mesuré : `sammelfreigabe.js:155` contre `:145`, `kontrollen.test.js` ① rouge).
1. `ERZEUGEN=1 TZ=Europe/Berlin npx vitest run src/__tests__/gate-sweep.test.js`
2. `node scripts/v10/lauf4/kontrollen.mjs` jusqu'au point fixe
3. `liens.mjs`, `profil-tage.mjs`, `joubar.mjs`, `ecran/leseplan.mjs`, `leser-anker.mjs`, puis `kontrollen.mjs`
4. Portes : `liens.mjs --plan --controle`, `refus-motif-leer.mjs` (EXIT=0)
5. `ERZEUGEN=1 TZ=Europe/Berlin npx vitest run src/__tests__/gate-sweep.test.js src/__tests__/lauf4/` (mesuré sur `be5a085fb` : EXIT=0, 1859 verts)

Bancs de temps (`*-perf-pglite`, `eigen-lesen-schnell`) : SEULS, jamais pendant la chaîne (mesuré : eigen-lesen-schnell rouge sous charge, vert seul).
