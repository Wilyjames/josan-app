# `dokument_ma_setzen` — le chemin MA réécrit tout le texte de `state:dokumente` (analyse, sans code)

Lot E6, 05.11.2026. Signalé par E4 (banc `audit-e4/e4-dokument-setzen-messung-pglite`, ordre de grandeur
« texte entier » ≈ 1,1 s en PGlite sur ≈ 3 Mo / 390 fiches). **Rien n'est modifié ici** : constat, options,
risques, plan de migration.

## 1. Ce qui se passe aujourd'hui

Geste d'un Mitarbeiter en session restreinte (ouvrir, signer, Rückgabe…), client
`src/lib/dokument/ablage.js` (`schreibeFuer` → `dokumentMaSetzen`) :

1. `dokument_ma_setzen(p_key, p_dok, p_version)` (SECURITY DEFINER, corps 20261103171100 §⑥) :
   - lit la liste — en Nachzug, `jsonb_agg` de **toutes** les têtes (`dokumente_kopf_zeile`), sinon
     `app_state.value::jsonb` (le texte entier, ≈ 3 Mo, parsé) ;
   - `dokumente_ma_wurzeln(v_liste, false)` sur cette liste entière ;
   - appelle `dokument_setzen`.
2. `dokument_setzen` : la branche directe (LOT B) exige `dokumente_direkt_bereit(p_key)`, qui contient
   `and not public.app_state_ma_sitzung()` et `app_state_lesbar(p_key)` → **toujours faux pour le MA**.
   Le MA prend donc le chemin d'avant LOT B :
   - lecture du texte à `version = p_version`, `json_array_elements` + `string_agg` : la liste recousue (≈ 3 Mo) ;
   - `update app_state set value = v_neu` → nouveau TOAST entier (≈ 2 Mo de WAL en Prod avant LOT B,
     cf. en-tête de 20261103171100 : `dokument_setzen` Ø 920 ms, 2,03 Mo WAL).
3. Déclencheurs BEFORE sur la ligne : `trg_15` (garde du MA, `app_state_ma_eigene_garde`) projette
   ancien et nouveau texte (`app_state_ma_dokumente`) et **réécrit toute la ligne**
   (`new.value := (v_proj -> 'wert')::text`) ; Notbremse (trg_19) ; et `trg_99_dokumente_blob_nachzug` :
   si le texte est « veraltet » (le cas normal en Nachzug, la Dispo écrit par les lignes),
   `kvs_dokumente_aenderungen(old.value, new.value)` compare deux textes de 3 Mo pour ré-injecter
   la fiche du MA dans la liste des lignes, puis remet le texte à jour.
4. AFTER : Spiegel (`trg_95`, raccourci de fiche seulement si l'empreinte de la porte tient — la
   garde l'a changée, d'où le raccourci EXT-17 `josan.dokument_ma_*`), Kopf-Stand (`trg_97`, raccourci
   EXT-17), Form (`trg_96`), Papierkorb, quittance.

Coût dominant : (a) le texte réécrit et son WAL, (b) deux projections MA sur la liste entière, (c) le
diff complet de `trg_99` quand le texte est en retard. Un MA qui signe trois pages = trois fois tout.

Effet secondaire utile à savoir : chaque geste MA **re-synchronise le texte** (veraltet → false) —
c'est aujourd'hui un « Nachzug » gratuit… au prix fort.

## 2. Options

### A. Ouvrir la porte directe (LOT B) au MA, via `dokument_ma_setzen` seulement — **recommandée**

- `dokument_ma_setzen` pose une marque locale à la transaction (`josan.dokument_ma_tuer =
  txid|id`) après avoir vérifié l'affectation (`dokumente_ma_wurzeln`).
- `dokumente_direkt_bereit` : `not app_state_ma_sitzung()` devient
  `(not app_state_ma_sitzung() or <marque valide pour cet id>)`, et `app_state_lesbar` est sauté sous la
  même marque (la porte a déjà jugé l'accès, c'est précisément son rôle).
- La fiche passe par `dokumente_fiches_direkt` : les gardes jugent **sur la Probe**
  (`dokumente_wache_probe`, déclencheurs alignés par `dokumente_probe_wachen_angleichen`, donc trg_15
  compris), la ligne KV reçoit `version + 1` sans texte, `dokumente_fiches_folgen` suit (kv_zeilen,
  Spiegel, Kopf, Form).
- **Point dur** : la Probe ne porte que les fiches écrites. Or `trg_15` et `dokumente_ma_wurzeln`
  jugent l'affectation avec le **contexte de la liste** (chaîne `wurzel`/versions, Sakra). Il faut donc
  mettre dans la Probe toute la chaîne de la fiche (les fiches de la même `wurzel`, inchangées, + la fiche
  écrite) — `dokumente_fiches_direkt` accepte déjà plusieurs ids ; vérifier que la garde rend la chaîne
  inchangée (sinon `PT409`, déjà prévu : « die Wache hat die Liste der Fiches verändert »).
- Gain attendu : de l'ordre du chemin direct Dispo (E4 : 52 ms après G6-019 contre ≈ 1,1 s), WAL
  < 100 Ko.

### B. Une garde-fonction au lieu d'une garde-déclencheur

Extraire de `app_state_ma_eigene_garde` le jugement d'UNE fiche (`ma_dokument_urteil(alt, neu, ma, kette)
→ fiche admise | refus`) ; le déclencheur l'appelle pour chaque fiche, la porte MA l'appelle directement
puis écrit par `dokumente_fiches_folgen`. Plus net à terme (une règle, deux appelants), mais touche le
cœur de la garde → banc de parité beaucoup plus lourd. À garder comme étape 2 si A révèle des
dépendances de contexte trop larges.

### C. Rester sur le texte, mais moins cher

- Lire la liste en Nachzug depuis les lignes plutôt que du texte (déjà fait pour l'affectation) et
  laisser `trg_99` sans diff complet en posant la marque « une seule fiche » (comme `josan.dokument_teil`).
- Gain partiel (on garde l'écriture TOAST + WAL ≈ 2 Mo) : ne règle pas le fond. Non recommandé.

### D. Ne rien faire

Tolérable tant que les gestes MA restent rares (quelques dizaines par jour) ; mais chaque geste bloque
la ligne `state:dokumente` (`for update` implicite de l'UPDATE) ≈ 1 s → collisions (`kollision`) côté
Dispo qui écrit en même temps, et 2 Mo de WAL par signature.

## 3. Risques (option A)

| Risque | Parade |
|---|---|
| Contournement de garde : le MA écrirait une fiche qui n'est pas la sienne | La marque ne vaut que pour l'id vérifié par `dokument_ma_setzen` ; la Probe applique trg_15 ; banc : MA écrit une fiche d'autrui / ajoute / supprime / change `wurzel` → refus identique au chemin texte |
| Garde dépendante du contexte (chaîne) | Probe = chaîne complète ; banc de parité sur chaînes v1→v3, Sakra changé, fiche archivée |
| Dérive des déclencheurs de la Probe | `dokumente_probe_paritaet()` dans le banc et dans la ronde (déjà en place pour la Dispo) |
| Effets AFTER liés au **texte** (`UPDATE OF value`) qui ne se déclenchent plus (Verlauf, cloches dérivées d'un changement de fiche, Realtime de la ligne) | Inventaire `pg_trigger` sur `app_state` (AFTER, `UPDATE OF value`) ; même liste que pour la Dispo, déjà en Prod depuis LOT B — vérifier qu'aucun n'est propre au MA (signature MA → cloche bureau ?) |
| Le texte reste « veraltet » plus longtemps (le geste MA ne le resynchronise plus) | Nachzug pg_cron chaque minute (171300) ; les vieux clients relisent sur `version + 1` |
| CAS : le MA écrit sur la version de la chaîne (`kettenDerIdsLesen`) | `dokumente_fiches_direkt` fait le CAS sur la ligne verrouillée ; le repli « fiche inchangée → nouvelle version » du client reste valable |
| RLS : `dokumente_fiches_direkt` est SECURITY INVOKER, appelé sous le DEFINER de `dokument_ma_setzen` | Vérifier en banc avec un rôle propriétaire non superuser (comme Supabase) ; policy `dokumente_wache_probe_eigen` (`wer = auth.uid()`) inchangée |

Aucun droit ni rôle ne change : la porte reste `dokument_ma_setzen`, mêmes GRANTs.

## 4. Plan de migration

1. **Banc d'abord (rouge)** : `src/__tests__/audit-e6/` (ou lot dédié) — monde Prod-taille (390 fiches,
   ≈ 3 Mo, Nachzug EIN, e16_01 EIN), session MA restreinte ; 30 gestes MA tirés au sort (ouvrir, signer,
   Rückgabe, fiche d'autrui, chaîne v2) exécutés sur DEUX bases identiques, chemin texte vs chemin direct :
   `kv_zeilen`, Spiegel, `dokumente_kopf_zeile`, Form, Papierkorb, `notifications`, Verlauf, réponse de la
   porte et, après `dokumente_blob_nachziehen()`, le texte — **égaux à l'octet**. Mesure ms + WAL (méthode
   E4 `messen`).
2. **Migration** `2026110xxxxxxx_dokument_ma_direkt.sql` : `dokument_ma_setzen` (marque + chaîne dans la
   Probe), `dokumente_direkt_bereit` (exception sous marque), derrière un interrupteur sans DDL
   `read_from["dokumente:ma_direkt"] = "an"` (défaut AUS : chemin d'aujourd'hui, mot pour mot) ;
   `manifest-abweichungen.json` « ausstehend ».
3. **Staging** : appliquer, interrupteur AUS ; `dokumente_probe_paritaet()` ; interrupteur AN ; un MA de test
   signe ; comparer `dokumente_blob_paritaet()` avant/après Nachzug ; pg_stat_statements
   (`dokument_ma_setzen` Ø ms, WAL).
4. **Prod** : même séquence, interrupteur AN un jour ouvré, surveillance `kollision` et refus PT409.
5. **Rollback** : interrupteur AUS (immédiat, sans DDL) ; puis rejouer les corps de 20261103171100 si besoin.
6. Étape 2 éventuelle : option B (garde-fonction) si le banc montre des dépendances de contexte au-delà
   de la chaîne.
