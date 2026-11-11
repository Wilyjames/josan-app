# Dossier des interrupteurs — 11.11 (A.schalter)

Lecture seule ; rien basculé. Base : origin/coord/train-ecrans-5 @90577fdbdc (bancs rejoués là). Posée prod = fichier sur le train ET version hors ausstehend (030100, 109000, 420400, 421500, 423210, 424000, 424100) ; absente du train (train 32b, m2/mig32-pret-1111…) = non posée. Les comptages prod sont donnés en SELECT à jouer par A : la lecture prod a été refusée à cette fenêtre.

Décision citée pour PRÊT-DROITS : ordre de Wilfrid 11.11 14:05Z « tous les interrupteurs doivent être activés » + délégation 11.11 ~03:15Z (PROTOCOLE §5/§7).

COMPLET : 56 fiches + annexe B. « Déjà EIN » (40–43, 45, 47, 51, 54, 55, 56) vient de la photo prod du 03.11 (src/__tests__/lot-g2/prod-schalter-0311.json) : A relit read_from avant tout geste.

## Récapitulatif

| N | clé | verdict |
|---|---|---|
| 1 | `berliner_tag` | PRÊT |
| 2 | `eigen_lesen_viele` | BLOQUÉ |
| 3 | `kvs:lohn` (+ les 9 autres `kvs:<d>` du groupe 8 lohn_buero) | RUNBOOK |
| 4 | `glocke:dm_zurueckziehen` | PRÊT-DROITS |
| 5 | `komm:konto_inaktiv_zu` | PRÊT-DROITS |
| 6 | `mitteilungen:ma_schutz` | PRÊT-DROITS |
| 7 | `app_state:stempel` | BLOQUÉ |
| 8 | `bestaetigung:woche_ablehnung_kommend` | PRÊT |
| 9 | `chantier:spiegel_fest` | PRÊT-DROITS |
| 10 | `chantier:spiegel_lesen_wie_kv` | BLOQUÉ |
| 11 | `chat:tabellen_schutz` | BLOQUÉ |
| 12 | `dispo:nachricht_grenze` | BLOQUÉ |
| 13 | `eigen_eintrag` (+ `eigen_eintrag.state:fuelreq`, `eigen_eintrag.state:antraege`, `eigen_eintrag.state:sonstige_antraege`) | PRÊT |
| 14 | `eigen_zeile` (+ `eigen_zeile.<grundschluessel>`, neuf clés du Los 1) | PRÊT |
| 15 | `e42_43` | PRÊT-DROITS |
| 16 | `entscheidungen:nur_recht` | PRÊT-DROITS |
| 17 | F2 (groupes 1–7 : unterkunft, fahrgemeinschaft, statistik_qm, planung, kanaele, dateien, legacy) | RUNBOOK |
| 18 | `geld_sicht.material`, `geld_sicht.vorschuss`, `geld_sicht.potenzial`, `geld_sicht.doku` | BLOQUÉ |
| 19 | `glocke:empfaenger_schutz` | PRÊT-DROITS |
| 20 | `kasten_kraftstoff_betrag` | PRÊT-DROITS |
| 21 | `koordination:anhang_glocke_wie_bericht` | PRÊT-DROITS |
| 22 | `koordination:loeschen_nur_poseur` | BLOQUÉ |
| 23 | `ln:anforderung_schliessen` | PRÊT |
| 24 | `ln_ma_digital` | PRÊT |
| 25 | `lohn:freigabe_monat_garde` | BLOQUÉ |
| 26 | `antraege_eigen_strikt` | PRÊT-DROITS |
| 27 | `material:miete_zeilen` | RUNBOOK |
| 28 | `material_tagesnachricht_schreibrecht` | PRÊT-DROITS |
| 29 | `paie_spiegel_nur_server` | PRÊT-DROITS |
| 30 | `pflichten:medizin_unbewertet` | PRÊT |
| 31 | `pflichten:umfang0_ohne_plakette` | PRÊT |
| 32 | `plan:treffpunkt_nur_uk_kraft` | BLOQUÉ |
| 33 | `projekte:marge-ohne-erloes` + `projekte:pdf-ohne-namen` | PRÊT |
| 34 | `sakra:empfaenger_nur` | PRÊT-DROITS |
| 35 | `sakra:schreiben_fest` | BLOQUÉ |
| 36 | `e42_42` (app_state_c15_schalter) | PRÊT-DROITS |
| 37 | `stammdaten.schreiben_ohne_plan` | PRÊT-DROITS |
| 38 | `suche:antraege_nur_antr` | PRÊT-DROITS |
| 39 | `team:verwalter_wirksam` | PRÊT |
| 40 | `schreib_zeile.<d>` (6 domaines D5) | PRÊT |
| 41 | `schreib_zeile.<d>` (15 domaines D6) | PRÊT |
| 42 | `schreib_zeile.<d>` (7 domaines « Zeile » D7) | PRÊT |
| 43 | `schreib_zeile.<d>` (domaines D8 Betrieb) | PRÊT |
| 44 | `unterkunft:monat_garde` | PRÊT-DROITS |
| 45 | `verlauf:kv` | PRÊT |
| 46 | `vertrag_komma` | RUNBOOK |
| 47 | `lies_zeile.<d>` | PRÊT |
| 48 | `kvs:dokumente` = `tables` (runbook) | RUNBOOK |
| 49 | `kvs:dokumente` = `tables` | RUNBOOK |
| 50 | `datei_kopf` | PRÊT |
| 51 | `dokumente:cas` = `fiche` | PRÊT |
| 52 | `edge_backfill_streng` | PRÊT-DROITS |
| 53 | `e42_40` (app_state_c15_schalter) | BLOQUÉ |
| 54 | `material:rueckgabe_nachholen` | PRÊT |
| 55 | `schreib_zeile.<d>` (KERN, toutes domaines) | PRÊT |
| 56 | `schreib_zeile.<d>` (D9 Rest + ZEILE-A + plan_week/plan_index) | BLOQUÉ |

## Fiches

### 1 · `berliner_tag` — docs/schalter/berliner-tag.md (train)
- **Clé / EIN** : `read_from["berliner_tag"] = "ein"` — fiche et code concordent (20261111400100 l.31 : `c.value ->> 'berliner_tag' … = 'ein'`).
- **Migrations** : 20261111400100 posée prod oui ; 20261111301000 posée prod oui.
- **Banc AN** : src/__tests__/sante-prod/s4-jour-de-berlin-sql-pglite.test.js → code 0 (11 passed) @90577fdbdc
- **Droits** : aucun retrait (la fiche : ACL des 12 fonctions comparées avant/après ; seul effet : le « jour » compté de 00:00 à 01:00/02:00 Berlin) | aucun retrait
- **EIN** : ```sql
insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
update public.app_config set value = value || '{"berliner_tag": "ein"}'::jsonb where key = 'read_from';
```
- **Retour** : ```sql
update public.app_config set value = value - 'berliner_tag' where key = 'read_from';
```
- **Preuve** : avant ```sql
select public.server_heute() schalter, current_date sitzung, (now() at time zone 'Europe/Berlin')::date berlin;
```
  (AUS : schalter = sitzung) ; après ```sql
select public.server_heute() = (now() at time zone 'Europe/Berlin')::date;
```
  → `true`.
- **Verdict** : PRÊT — migrations posées, banc 0, aucun droit, pas de reprise.

### 2 · `eigen_lesen_viele` — docs/schalter/eigen-lesen-viele.md (train)
- **Clé / EIN** : `read_from["eigen_lesen_viele"] = "ein"` — concordent (20261111106300 l.47).
- **Migrations** : 20261111106300 posée prod oui. Mais le banc mesure aussi `app_state_pfad_ohne`, dont le corps change avec 20261111420400 — posée prod NON (train 32b / ausstehend).
- **Banc AN** : src/__tests__/lot-f-lesen-1111/eigen-viele-eintraege-pglite.test.js → code 1 (2 passed / 1 failed : ② « EIN … schneller » : 109 ms attendu < 88 ms) @90577fdbdc
- **Droits** : aucun (la fiche : ni résultat ni droit ne change) | aucun retrait
- **EIN** : ```sql
update public.app_config set value = value || '{"eigen_lesen_viele": "ein"}'::jsonb where key = 'read_from';
```
- **Retour** : ```sql
update public.app_config set value = value - 'eigen_lesen_viele' where key = 'read_from';
```
- **Preuve** (avant/après, même requête) : ```sql
select calls, round(mean_exec_time::numeric, 1) ms from pg_stat_statements where query ilike '%app_state_eigen_viele_lesen%' or query ilike '%app_state_eigen_lesen(%' order by total_exec_time desc limit 5;
```
- **Verdict** : BLOQUÉ — banc rouge ② (vitesse seulement), mesure faussée par 420400 présent sur le train et absent de la prod. Rejouer le banc après décision sur 420400.

### 3 · `kvs:lohn` (+ les 9 autres `kvs:<d>` du groupe 8 lohn_buero) — docs/schalter/f2-gruppe8-lohn-buero.md (train)
- **Clé / EIN** : `read_from["kvs:<d>"] = "tables"` (via `dual`), et `kv_spiegel.<d>` = an, pour d ∈ buerokonfig, bueroabschluss, buero, azkkorrektur, nachweis, lohnsonderfall, lohnkonditionen, lohnfreigabe, lohnexporte, lohn. Piège : jamais `read_from.lohn` (autre interrupteur, lohnsaetze).
- **Migrations** : 20261031098000 posée prod oui.
- **Banc AN** : src/__tests__/schalter/f2-gruppe8-runbook.test.js → code 0 (4 passed) ; src/__tests__/schalter/f2-pruefen.test.js → code 0 (7 passed) @90577fdbdc
- **Droits** : aucun retrait voulu (la fiche : lecture réservée à master, chefin, einsatzleiter, lohn — lohnkonditionen sans einsatzleiter —, « la porte dit la même chose que le KV » ; autre image = STOPP) | aucun retrait
- **EIN** : pas de SQL — scripts, fiche §3 (staging) et §4 (prod) : `kv-spiegel.mjs schalter|anwenden|paritaet|vorschau`, `lese-schalter.mjs form|quittieren|status|schalten --modus dual` puis `--modus tables`, `f2-pruefen.mjs --gruppe lohn_buero` (prod : `--nur-lesen-prod`). Précondition : groupes 1–7 de f2.md 24 h sur `tables` sans écart.
- **Retour** : fiche §5 : `lese-schalter.mjs schalten --dom <d> --modus kv --ref <S|P> --ja`, puis seulement si le miroir écrit faux : `kv-spiegel.mjs schalter <d> aus`.
- **Preuve** : `kv-spiegel.mjs paritaet <d>` → 0/0/0 ; `lese-schalter.mjs status --dom <d>` → 0 écart ; `f2-pruefen.mjs … --gruppe lohn_buero` → EXIT 0.
- **Verdict** : RUNBOOK — remplissage du miroir (anwenden) et bascule par domaine en 3 temps ; dépend des groupes 1–7 (f2.md) ; paie → hors heures.

### 4 · `glocke:dm_zurueckziehen` — docs/schalter/glocke-dm-zurueckziehen.md (train)
- **Clé / EIN** : `read_from["glocke:dm_zurueckziehen"] = "an"` — concordent (`komm_schalter_an(…)` = `->> clé = 'an'`, 20261111423030 l.33 ; lu 20261111423120 l.119).
- **Migrations** : 20261111423120 posée prod oui ; 20261111423030 (komm_schalter_an) posée prod oui.
- **Banc AN** : src/__tests__/m2-s-komm/lot2-glocke-pglite.test.js → code 0 (11 passed) @90577fdbdc
- **Droits** : un compte bureau tiers perd le droit de retirer la cloche d'un message direct `dm:`/`dg:` entre deux autres (expéditeur et destinataire gardent). Prérequis de la fiche : demander à M1.t-notif si un écran (« tout liquidé » du bureau) en a besoin ; si oui, reste AUS. | comptage : ```sql
select count(*) from public.profiles where aktiv and role::text <> 'mitarbeiter';
```
- **EIN** : fiche sans SQL — (proposé, pas dans la fiche) ```sql
update public.app_config set value = value || '{"glocke:dm_zurueckziehen": "an"}'::jsonb where key = 'read_from';
```
- **Retour** : (proposé) ```sql
update public.app_config set value = value - 'glocke:dm_zurueckziehen' where key = 'read_from';
```
- **Preuve** : (proposé) `select value->>'glocke:dm_zurueckziehen' from public.app_config where key='read_from';` avant null, après `an`.
- **Verdict** : PRÊT-DROITS — retrait ciblé (fuite), décision : ordre de Wilfrid 11.11 14:05Z + délégation 11.11 ~03:15Z (PROTOCOLE §5). Réponse de M1.t-notif à obtenir avant.

### 5 · `komm:konto_inaktiv_zu` — docs/schalter/komm-konto-inaktiv-zu.md (train)
- **Clé / EIN** : `read_from["komm:konto_inaktiv_zu"] = "an"` — concordent (20261111423120 l.54/70, 20261111423130 l.58/73).
- **Migrations** : 20261111423120 posée prod oui ; 20261111423130 posée prod oui.
- **Banc AN** : src/__tests__/m2-s-komm/lot2-glocke-pglite.test.js → code 0 (11 passed) @90577fdbdc
- **Droits** : un compte désactivé (`profiles.aktiv = false`) perd la lecture des cloches de son ancien profil bureau (`eigene_meldungs_kanaele()` → `{}`) et du tableau d'affichage (`sieht_anschlag()` → false). Comptes actifs : rien. | comptage (fiche) : ```sql
select count(*) from public.profiles where not aktiv;
select count(*) from public.push_subscriptions s join public.profiles p on p.id = s.profile_id where not p.aktiv;
```
- **EIN** : fiche sans SQL — (proposé) ```sql
update public.app_config set value = value || '{"komm:konto_inaktiv_zu": "an"}'::jsonb where key = 'read_from';
```
- **Retour** : (proposé) ```sql
update public.app_config set value = value - 'komm:konto_inaktiv_zu' where key = 'read_from';
```
- **Preuve** : les deux comptages ci-dessus, avant ; après : `select value->>'komm:konto_inaktiv_zu' from public.app_config where key='read_from';` → `an`.
- **Verdict** : PRÊT-DROITS — retrait voulu (comptes désactivés), décision : ordre de Wilfrid 11.11 14:05Z + délégation ~03:15Z (§5).

### 6 · `mitteilungen:ma_schutz` — docs/schalter/mitteilungen-ma-schutz.md (train)
- **Clé / EIN** : `read_from["mitteilungen:ma_schutz"] = "an"` — concordent (20261111423110 l.95).
- **Migrations** : 20261111423110 posée prod oui.
- **Banc AN** : src/__tests__/m2-s-komm/lot2-glocke-pglite.test.js → code 0 (11 passed) @90577fdbdc
- **Droits** : un compte SANS `mitteilungen.write` perd : modifier texte/`von_name` d'une communication de la dispo (seul `gelesen_ma` reste), poser `gelesen_dispo`, modifier `von_name/von_rolle/created_by/created_at` de la sienne. Bureau (avec le droit) : inchangé. | comptage : ```sql
select count(*) from public.profiles p where p.aktiv and not exists (select 1 from public.role_permissions rp where rp.rolle = p.role and rp.permission = 'mitteilungen.write');
```
- **EIN** : fiche sans SQL — (proposé) ```sql
update public.app_config set value = value || '{"mitteilungen:ma_schutz": "an"}'::jsonb where key = 'read_from';
```
- **Retour** : (proposé) ```sql
update public.app_config set value = value - 'mitteilungen:ma_schutz' where key = 'read_from';
```
- **Preuve** : (proposé) `select value->>'mitteilungen:ma_schutz' from public.app_config where key='read_from';` null → `an`.
- **Verdict** : PRÊT-DROITS — décision : ordre de Wilfrid 11.11 14:05Z + délégation ~03:15Z (§5).

### 7 · `app_state:stempel` — docs/schalter/app-state-stempel.md (fiche sur m2/mig32-pret-1111, absente du train)
- **Clé / EIN** : `read_from["app_state:stempel"] = "server"` (pas "an"). Fiche et code concordent (20261111426000 l.40 : `value ->> 'app_state:stempel' … = 'server'` ; `app_state_stempel_modus()` → server/client). Aucun lecteur côté app.
- **Migrations** : 20261111426000 posée prod NON (fichier absent du train ; seulement sur origin/m2/mig32-pret-1111).
- **Banc AN** : src/__tests__/m2-s-realtime/app-state-stempel-pglite.test.js → absent du train (présent seulement sur m2/mig32-pret-1111, non rejoué).
- **Droits** : aucun droit ne change (fiche : « Il ne refuse aucune écriture. Aucun droit ne change. ») ; changement de comportement de la table centrale `app_state` (versions qui montent, `updated_at` serveur) | comptage : aucun retrait.
- **EIN** :
```sql
update public.app_config set value = value || '{"app_state:stempel": "server"}'::jsonb where key = 'read_from';
select public.app_state_stempel_modus();   -- attendu : server
```
- **Retour** :
```sql
update public.app_config set value = value - 'app_state:stempel' where key = 'read_from';
select public.app_state_stempel_modus();   -- attendu : client
```
- **Preuve** :
```sql
select count(*) from app_state a join app_state_signal s using (key) where s.version is distinct from a.version;   -- 0
```
  (+ fiche : suivre `kv_kollision_zaehler` par jour et event_log `ausstand_nachsenden_abgebrochen` grund = kollision.)
- **Verdict** : BLOQUÉ — migration 20261111426000 non posée (m2/mig32-pret-1111) et banc absent du train ; la fiche demande en plus staging + observation avant prod, et note le banc hygiene-base/c-eventlog ⑤ (72→73 déclencheurs) à mettre à jour.

### 8 · `bestaetigung:woche_ablehnung_kommend` — docs/schalter/bestaetigung-woche-ablehnung.md
- **Clé / EIN** : `read_from["bestaetigung:woche_ablehnung_kommend"] = "an"`. Code : src/modules/bestaetigung/repository.js:340-341 `schalterAn(WOCHE_ABLEHNUNG_KOMMEND)` (= "an", src/data/backendFlag.js:169-171). Concordent.
- **Migrations** : aucune (interrupteur d'app, fiche : « Keine Migration, kein Serverteil »).
- **Banc AN** : src/__tests__/rev-bestaetigung-1111/r6-ganze-woche-abgelehnt-schont-die-gearbeiteten.test.js → code 0 (2 passed / 0 failed) @90577fdbdc
- **Droits** : aucun droit retiré. Effet : « Ganze Woche abgelehnt » ne s'applique plus aux Schichten déjà finies à `empfangen_am` (les heures déjà travaillées restent comptées). Touche les heures de paie : la fiche réclame la décision du propriétaire (« Betrifft Lohnstunden → Entscheidung des Inhabers. Empfehlung: AN. », 11.11.2026) — couverte par l'ordre de Wilfrid du 11.11 14:05Z. Rien n'est réécrit rétroactivement. | comptage : aucun retrait.
- **EIN** : fiche sans SQL (elle dit : `setzeReadFrom(...)` dans System-Health ou entrée dans read_from). Proposé, pas dans la fiche :
```sql
update public.app_config set value = value || '{"bestaetigung:woche_ablehnung_kommend": "an"}'::jsonb where key = 'read_from';
```
- **Retour** : (proposé, pas dans la fiche)
```sql
update public.app_config set value = value - 'bestaetigung:woche_ablehnung_kommend' where key = 'read_from';
```
- **Preuve** : (proposé, pas dans la fiche)
```sql
select value -> 'bestaetigung:woche_ablehnung_kommend' from public.app_config where key = 'read_from';   -- avant : null ; après : "an"
```
  Effet côté navigateur sous 5 min (cache read_from).
- **Verdict** : PRÊT — aucune migration, banc 0, aucun droit retiré ; la décision propriétaire demandée par la fiche est l'ordre du 11.11 14:05Z.

### 9 · `chantier:spiegel_fest` — docs/schalter/chantier-spiegel-fest.md
- **Clé / EIN** : `read_from["chantier:spiegel_fest"] = "an"`. Code : 20261111421300 l.56 `chantier_spiegel_fest_an()` = `value ->> 'chantier:spiegel_fest' = 'an'`. Concordent.
- **Migrations** : 20261111421300 posée prod oui. Aucune migration ultérieure ne redéfinit `chantier_spiegel_fest_an` ni les 11 policies `_schreiben` (421500, non posée, ne fait que scinder `dokumentationen_schreiben` — sans effet sur ce n°).
- **Banc AN** : src/__tests__/m2-s-chantier/spiegel-schreiben-fest-pglite.test.js → code 0 (5 passed / 0 failed) @90577fdbdc
- **Droits** : retrait. À EIN, l'écriture DIRECTE (REST insert/update/delete) de dokumente_versionen, ausgangsdokumente, baustellen_fotos, datei_bearbeitung, dokument_archiv, dokumentregister, dokumentregister_zeiger, dokumentkatalog, ln_postfach_abschluesse (`dateien.write`) et dokumentationen, dokumentation_gliederung (`dokumentation.write`) n'est plus permise qu'à `sonder.vollzugriff` (admin, GF). Perdent : les profils Dispo porteurs de ces droits (fiche : 10 resp. 15 ; migration : « 8 bis 13 »). Lecture inchangée ; KV, kvs_* et `dokument_version_archivieren` (SECURITY DEFINER) continuent ; aucun écran n'écrit ces tables. Fermeture d'un abus (falsification/suppression d'archive) → décision 11.11. | comptage (proposé, la fiche n'a pas de comptage de profils) :
```sql
select rp.permission, count(distinct rp.rolle) as profile_perdent, string_agg(distinct rp.rolle::text, ', ') as liste
  from public.role_permissions rp
 where rp.permission in ('dateien.write', 'dokumentation.write')
   and rp.rolle not in (select rolle from public.role_permissions where permission = 'sonder.vollzugriff')
 group by rp.permission;
```
  Avant bascule (fiche) :
```sql
select value from public.app_config where key in ('kv_spiegel', 'read_from');
select count(*) from public.dokumente_versionen;
```
- **EIN** :
```sql
update public.app_config set value = value || '{"chantier:spiegel_fest": "an"}'::jsonb where key = 'read_from';
```
- **Retour** :
```sql
update public.app_config set value = value - 'chantier:spiegel_fest' where key = 'read_from';
```
- **Preuve** : (fiche, avant) `select value from public.app_config where key in ('kv_spiegel', 'read_from'); select count(*) from public.dokumente_versionen;` ; (proposé, avant/après)
```sql
select public.chantier_spiegel_fest_an();   -- avant : false ; après : true
```
  + parcours app sur staging (fiche) : enregistrer un document, archiver une version, déposer une photo, générer une Dokumentation.
- **Verdict** : PRÊT-DROITS — migration posée, banc 0 ; retrait ciblé d'écriture directe couvert par la décision 11.11 (comptage ci-dessus à jouer).

### 10 · `chantier:spiegel_lesen_wie_kv` — docs/schalter/chantier-spiegel-lesen-wie-kv.md
- **Clé / EIN** : `read_from["chantier:spiegel_lesen_wie_kv"] = "an"`. Code : 20261111421500 l.51 `value ->> 'chantier:spiegel_lesen_wie_kv' = 'an'`. Concordent.
- **Migrations** : 20261111421500 posée prod NON (fichier sur le train mais version exclue ; portée aussi par origin/m2/mig32-pret-1111 et origin/m2/schalter-an-1111) ; 20261111421300 posée prod oui (la policy `dokumentationen_schreiben` qu'elle pose est remplacée par 421500).
- **Banc AN** : src/__tests__/m2-s-chantier/spiegel-lesen-wie-kv-pglite.test.js → code 0 (5 passed / 0 failed) @90577fdbdc
- **Droits** : retrait de lecture. `dokumentationen` : sans `lohn.betraege_lesen`, plus de lignes `betraege = true` ni de lignes Lohn à variante vide. `unterkuenfte` : le Mitarbeiter ne lit plus la fiche de sa propre maison (loyer, propriétaire) ; seul `unterkunft.select` lit. | comptage (fiche) :
```sql
select value -> 'dokumentationen' from public.app_config where key = 'kv_spiegel';
select count(*) filter (where daten @> '{"betraege": true}' or daten @> '{"abteilungId": "lohn", "variante": ""}') from public.dokumentationen;
```
- **EIN** :
```sql
update public.app_config set value = value || '{"chantier:spiegel_lesen_wie_kv": "an"}'::jsonb where key = 'read_from';
```
- **Retour** :
```sql
update public.app_config set value = value - 'chantier:spiegel_lesen_wie_kv' where key = 'read_from';
```
- **Preuve** : les deux requêtes de comptage ci-dessus (fiche, avant) ; (proposé) `select public.chantier_spiegel_lesen_wie_kv_an();` avant false / après true. Rollback complet (policies) dans la fiche.
- **Verdict** : BLOQUÉ — migration 20261111421500 non posée en prod (sans elle, `chantier_spiegel_lesen_wie_kv_an()` n'existe pas et l'interrupteur n'a aucun effet).

### 11 · `chat:tabellen_schutz` — docs/schalter/chat-tabellen-schutz.md
- **Clé / EIN** : `read_from["chat:tabellen_schutz"] = "an"`. Code : 20261111423210 l.51/86/106 `komm_schalter_an('chat:tabellen_schutz')` (= "an", 20261111423030). Concordent ; sessions sans claim de rôle (service) non concernées.
- **Migrations** : 20261111423210 posée prod NON (fichier sur le train mais version exclue ; aussi sur origin/m2/mig32-pret-1111, origin/m2/schalter-an-1111) ; dépend de 20261111423030 (`komm_schalter_an`) posée prod oui.
- **Banc AN** : src/__tests__/m2-s-komm/lot3-chat-tabellen-pglite.test.js → code 0 (8 passed / 0 failed) @90577fdbdc
- **Droits** : retrait (fermeture d'abus). `nachrichten` : identité figée, un non-auteur ne change plus que `gepinnt`, rien dans un fil archivé ; `konversation_teilnehmer` : seulement `letzte_lesung_am` ; `interne_post_empfaenger` : seulement `gelesen`, `gelesen_am`. Personne ne pourra plus retirer le message d'un autre (modération). La fiche exige AVANT bascule une question à M1.t-chat (« ob ein Büro-Profil fremde Nachrichten zurückziehen können soll ») — non tranchée dans la fiche. | comptage (proposé, pas dans la fiche) :
```sql
select count(*) as fremd_zurueckgezogen
  from public.nachrichten
 where zurueckgezogen_am is not null;   -- messages retirés (à rapprocher de l'auteur si la colonne de trace existe)
```
- **EIN** : fiche sans SQL. (proposé, pas dans la fiche)
```sql
update public.app_config set value = value || '{"chat:tabellen_schutz": "an"}'::jsonb where key = 'read_from';
```
- **Retour** : (proposé, pas dans la fiche)
```sql
update public.app_config set value = value - 'chat:tabellen_schutz' where key = 'read_from';
```
- **Preuve** : (proposé) `select public.komm_schalter_an('chat:tabellen_schutz');` avant false / après true.
- **Verdict** : BLOQUÉ — migration 20261111423210 non posée ; en plus, prérequis de la fiche (question modération à M1.t-chat) ouvert. (Colonne `nachrichten.zurueckgezogen_am` vérifiée : 20260912120000 l.81.)

### 12 · `dispo:nachricht_grenze` — docs/schalter/dispo-nachricht-grenze.md (fiche sur m2/mig32-pret-1111, absente du train)
- **Clé / EIN** : `read_from["dispo:nachricht_grenze"] = "an"`. Code (mig32-pret) : 20261111423420 l.42 `value ->> 'dispo:nachricht_grenze' = 'an'`, contrôle dans `dispo_nachricht_grenze_pruefen` appelé par `dispo_nachricht_senden`. Concordent.
- **Migrations** : 20261111423420 posée prod NON (absente du train ; seulement sur origin/m2/mig32-pret-1111).
- **Banc AN** : src/__tests__/m2-s-chantier/dispo-senden-reagieren-pglite.test.js → absent du train (non rejoué).
- **Droits** : aucun droit retiré ; limites de taille (≤ 65 536 octets, `ts` ≤ +10 min, `to`/`toIds` ≤ 200). La fiche demande avant bascule un comptage des messages qui auraient été refusés (attendu 0), sans SQL. | comptage : aucun retrait (contrôle préalable demandé par la fiche, sans requête fournie).
- **EIN** :
```sql
update public.app_config set value = value || '{"dispo:nachricht_grenze": "an"}'::jsonb where key = 'read_from';
```
- **Retour** :
```sql
update public.app_config set value = value - 'dispo:nachricht_grenze' where key = 'read_from';
```
- **Preuve** : fiche sans SQL de preuve. (proposé) `select public.dispo_nachricht_grenze_an();` avant false / après true.
- **Verdict** : BLOQUÉ — migration 20261111423420 non posée (m2/mig32-pret-1111), banc absent du train.

### 13 · `eigen_eintrag` (+ `eigen_eintrag.state:fuelreq`, `eigen_eintrag.state:antraege`, `eigen_eintrag.state:sonstige_antraege`) — docs/schalter/eigen-eintrag.md
- **Clé / EIN** : `read_from["eigen_eintrag"] = "ein"` (les trois clés) ou `read_from["eigen_eintrag.<clé>"] = "ein"` une par une ; `"aus"` sur une clé l'exclut. Code : 20261111102000 l.96 `coalesce(c.value ->> ('eigen_eintrag.' || g.gk), c.value ->> 'eigen_eintrag') = 'ein'` (la clé spécifique prime). Concordent. Côté app, `src/lib/kvEigenEintrag.js` appelle la porte ; c'est le serveur qui lit l'interrupteur.
- **Migrations** : 20261111102000 posée prod oui ; 20261110120000 (Los 1, base) posée prod oui. Aucune migration ultérieure ne redéfinit `app_state_eigen_schreiben_eintrag` / `app_state_eigen_eintrag_an`.
- **Banc AN** : src/__tests__/lot-b-1111 (lb-client, lb-client-pglite, lb-ma-je-eintrag-pglite) → code 0 (75 passed / 0 failed) @90577fdbdc
- **Droits** : aucun (fiche : « Die neue Tür enthält keine Rechte-Regel. Kein Recht wird entzogen oder vergeben. ») | comptage : aucun retrait.
- **EIN** (fiche ; une clé après l'autre recommandé) :
```sql
update public.app_config set value = value || '{"eigen_eintrag.state:fuelreq": "ein"}'::jsonb where key = 'read_from';
update public.app_config set value = value || '{"eigen_eintrag.state:antraege": "ein"}'::jsonb where key = 'read_from';
update public.app_config set value = value || '{"eigen_eintrag.state:sonstige_antraege": "ein"}'::jsonb where key = 'read_from';
```
  ou les trois d'un coup :
```sql
update public.app_config set value = value || '{"eigen_eintrag": "ein"}'::jsonb where key = 'read_from';
```
- **Retour** :
```sql
update public.app_config
   set value = (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) from jsonb_each(value) e(k, v) where k <> 'eigen_eintrag' and k not like 'eigen_eintrag.%')
 where key = 'read_from';
```
- **Preuve** : fiche sans SQL ; observation 24 h : `kv_lese_paritaet` = 0 et `system.ausstand_*` = 0 pour les trois clés, journal PostgREST de `app_state_eigen_schreiben_eintrag` (200/409/403). (proposé) `select public.app_state_eigen_eintrag_an('state:fuelreq');` avant false / après true (fonction réservée à service_role).
- **Verdict** : PRÊT — migrations posées, banc 0, aucun droit touché, aucune reprise de données. Note : pour `state:antraege`, l'effet complet suppose aussi `schreib_zeile.antraege` EIN (fiche, « Was bleibt »).

### 14 · `eigen_zeile` (+ `eigen_zeile.<grundschluessel>`, neuf clés du Los 1) — docs/schalter/eigen-zeile.md
- **Clé / EIN** : `read_from["eigen_zeile"] = "ein"` ou `read_from["eigen_zeile.<grundschluessel>"] = "ein"` (state:ist, state:conf2, state:conf, state:verf, state:anwesen, state:psaq, state:wa, state:durchfuehrung, state:msgs) ; `"aus"` exclut. Code : 20261110120000 l.77-84 `coalesce(value ->> ('eigen_zeile.' || <grundschluessel>), value ->> 'eigen_zeile') = 'ein'`. Concordent.
- **Migrations** : 20261110120000 posée prod oui. Pas de redéfinition ultérieure.
- **Banc AN** : src/__tests__/sans-collision (sc1-client, sc1-client-pglite, sc1-ma-eigene-zeile-pglite) → code 0 (73 passed / 0 failed) @90577fdbdc
- **Droits** : aucun (fiche : « Kein Recht wird entzogen oder vergeben. ») | comptage : aucun retrait.
- **EIN** (fiche, les neuf clés testées) :
```sql
update public.app_config
   set value = value || '{"eigen_zeile.state:ist": "ein", "eigen_zeile.state:conf2": "ein", "eigen_zeile.state:conf": "ein",
                          "eigen_zeile.state:verf": "ein", "eigen_zeile.state:anwesen": "ein", "eigen_zeile.state:psaq": "ein",
                          "eigen_zeile.state:wa": "ein", "eigen_zeile.state:durchfuehrung": "ein", "eigen_zeile.state:msgs": "ein"}'::jsonb
 where key = 'read_from';
```
  ou toutes les clés « à part » (sans banc propre pour les autres) :
```sql
update public.app_config set value = value || '{"eigen_zeile": "ein"}'::jsonb where key = 'read_from';
```
- **Retour** :
```sql
update public.app_config
   set value = (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) from jsonb_each(value) e(k, v) where k <> 'eigen_zeile' and k not like 'eigen_zeile.%')
 where key = 'read_from';
```
- **Preuve** : fiche sans SQL ; observation 24 h : `kv_lese_paritaet` = 0, `system.ausstand_*` = 0, journal PostgREST de `app_state_eigen_schreiben_zeile`. (proposé) `select public.app_state_eigen_zeile_an('state:ist');` avant false / après true.
- **Verdict** : PRÊT — migration posée, banc 0, aucun droit touché. Préférer la variante « neuf clés » (seules couvertes par le banc).

### 15 · `e42_43` — docs/schalter/einfuegen-nur-lesbar.md
- **Clé / EIN** : ce n'est PAS une clé de read_from : ligne `tuer = 'e42_43'` de `public.app_state_c15_schalter`, EIN = `scharf = true`. Code : 20261111424300 l.31, policy restrictive `app_state_einfuegen_nur_lesbar` `with check (not c15_tuer_zu('e42_43') or app_state_lesbar(key))` ; `c15_tuer_zu` = `scharf`. Concordent.
- **Migrations** : 20261111424300 posée prod oui (aucune dépendance aux versions non posées 424000/424100 : elle n'utilise que `c15_tuer_zu` et `app_state_lesbar`, non redéfinies après).
- **Banc AN** : src/__tests__/m2-s-droits/s-paie-02-einfuegen-nur-lesbar-pglite.test.js (banc trouvé par grep, la fiche n'en nomme pas) → code 0 (5 passed / 0 failed) @90577fdbdc
- **Droits** : retrait (fermeture d'abus). À EIN, un profil ne peut plus CRÉER par la table une clé `app_state` qu'il ne lit pas (mesuré : le Teamleiter crée `state:azkkorrektur`, `state:azkeinstellungen`, `state:monatsabschluss`, clés de paie). Le chemin « à part » (SECURITY DEFINER), l'UPDATE et la lecture ne changent pas. Prérequis de la fiche P021-F6 : tranché le 11.11 par A.l-supakv, « non reproduite » (client sur le train : 1 refus REST puis repli K08.3b vers la part, aucune erreur à l'écran, file vide ; commit 57e35080c3). Décision 11.11. | comptage (proposé, pas dans la fiche) :
```sql
select g.k, exists (select 1 from public.app_state a where a.key = g.k) as existe_deja
  from (values ('state:azkkorrektur'), ('state:azkeinstellungen'), ('state:monatsabschluss')) g(k);
select tuer, scharf, notiz from public.app_state_c15_schalter where tuer = 'e42_43';
```
- **EIN** :
```sql
update public.app_state_c15_schalter set scharf = true  where tuer = 'e42_43';   -- EIN
```
- **Retour** :
```sql
update public.app_state_c15_schalter set scharf = false where tuer = 'e42_43';   -- retour, effet immédiat
```
- **Preuve** : fiche sans SQL de preuve. (proposé) `select public.c15_tuer_zu('e42_43');` avant false / après true.
- **Verdict** : PRÊT-DROITS — migration posée, banc 0, prérequis P021-F6 levé, retrait ciblé couvert par la décision 11.11.

### 16 · `entscheidungen:nur_recht` — docs/schalter/entscheidungen-nur_recht.md (train)
- **Clé / EIN** : `read_from["entscheidungen:nur_recht"] = "an"` — concordent (src/lib/entscheidungen.js l.92-96, `schalterAn`).
- **Migrations** : aucune (interrupteur d'app).
- **Banc AN** : src/__tests__/parcours-030-1111/lohn-blick-in-fremder-file.test.js → code 0 (6 passed) @90577fdbdc
- **Droits** : Einsatzleitung, Lohn, QM ne voient plus l'entrée « Stunden vom Lohn-Manager abgerechnet — noch nicht angesehen » (qu'ils ne peuvent pas fermer). Aucun droit de la matrice ne change. | comptage : ```sql
select role, count(*) from public.profiles where aktiv group by role order by role;
```
  (concernés : einsatzleiter, lohn, qm)
- **EIN** : ```sql
update public.app_config set value = value || '{"entscheidungen:nur_recht": "an"}'::jsonb where key = 'read_from';
```
- **Retour** : ```sql
update public.app_config set value = value - 'entscheidungen:nur_recht' where key = 'read_from';
```
- **Preuve** : fiche : banc + écran local (profil Einsatzleitung, loupe « Lohn » : AUS = ligne présente, EIN = absente ; Teamleiter la voit toujours). SQL : `select value->>'entscheidungen:nur_recht' from public.app_config where key='read_from';`
- **Verdict** : PRÊT-DROITS — réduit ce qu'un profil voit, décision : ordre de Wilfrid 11.11 14:05Z + délégation ~03:15Z (§5).

### 17 · F2 (groupes 1–7 : unterkunft, fahrgemeinschaft, statistik_qm, planung, kanaele, dateien, legacy) — docs/schalter/f2.md (train)
- **Clé / EIN** : `read_from["kvs:<d>"] = "tables"` (via `dual`) + `kv_spiegel.<d>` = an, pour chaque domaine des groupes (61 sources). Groupe 8 = ligne 3.
- **Migrations** : 20261031095010…095090 (formes f2_kvs_*) posées prod oui (train, hors ausstehend).
- **Banc AN** : src/__tests__/schalter/f2-pruefen.test.js → code 0 (7 passed) @90577fdbdc
- **Droits** : aucun (fiche : `role_permissions` intact, la porte juge par `app_state_lesbar`) | aucun retrait
- **EIN** / **Retour** / **Preuve** : pas de SQL — scripts du tableau de la fiche (Spiegel → Form → Lesen dual → tables ; retour `--modus kv`) ; preuve `f2-pruefen.mjs --gruppe <g>` EXIT 0 (prod : `--ref P --nur-lesen-prod`) + `lese-schalter.mjs status`.
- **Verdict** : RUNBOOK — remplissage des miroirs, 3 temps par domaine, 24 h d'observation par groupe.

### 18 · `geld_sicht.material`, `geld_sicht.vorschuss`, `geld_sicht.potenzial`, `geld_sicht.doku` — docs/schalter/geld-sicht.md
- **Clé / EIN** : quatre clés `read_from["geld_sicht.<partie>"] = "ein"`. Code serveur : 20261111109100 l.88 `geld_sicht_an(p_teil)` = `value ->> ('geld_sicht.' || p_teil) = 'ein'` + déclencheur `trg_95_geld_sicht_abgleich` ; client : src/lib/geldSicht.js:36 `readFromKarte()["geld_sicht." + teil] === "ein"`. Concordent.
- **Migrations** : 20261111109000 posée prod NON (fichier sur le train, version exclue ; aussi sur origin/m2/mig32-pret-1111, origin/m2/schalter-an-1111) — c'est elle qui sème `material.miete_geld` (admin, GF, lohn, materialwirtschaft, einsatzleiter) et `antraege.vorschuss_betrag_sehen` ; 20261111109100 posée prod oui mais lit ces droits ; 20261110110100 posée prod oui. (20261111420400, non posée, s'appuie aussi sur 109000.)
- **Banc AN** : src/__tests__/lot-j-geld-sicht/geld-sicht-pglite.test.js → code 0 (23 passed / 0 failed) ; src/__tests__/lot-j-geld-sicht/geld-sicht-client.test.js → code 0 (15 passed / 0 failed) @90577fdbdc
- **Droits** : retrait de lecture large. material : Teamleiter, QM, Verwaltung, Einsatzplaner, Statistiker, Kraftstoff, LN-Management, Unterkunft, Fahrgemeinschaft, Projektmanager ne reçoivent plus les montants de location (Fuhrpark inchangé). vorschuss : écran/recherche/cloche suivent `antraege.vorschuss_betrag_sehen`. potenzial : Einsatzleitung, Verwaltung, Kraftstoff, Fuhrpark reçoivent la cloche sans montant. doku : le Teamleiter ne reçoit plus le Wirtschaftsbuch. Sans 109000 en prod, `material.miete_geld` n'existe pas : EIN couperait aussi les montants aux profils qui doivent les garder (seul `schreiben.material` resterait). La fiche note « alle vier Schalter bleiben AUS, bis er entscheidet » ; la décision 11.11 couvre. | comptage (fiche, contrôle des semences) :
```sql
select public.geld_sicht_abgleichen();
-- {"material": false, "vorschuss": false, "vorschuss_recht": "lohn.betraege_lesen", "geaendert": {alles 0}}
select rolle from public.role_permissions where permission = 'material.miete_geld' order by 1;        -- 5 Rollen
select rolle from public.role_permissions where permission = 'antraege.vorschuss_betrag_sehen' order by 1;  -- 3 Rollen
```
- **EIN** (fiche, même commande pour vorschuss, potenzial, doku) :
```sql
update public.app_config set value = value || '{"geld_sicht.material": "ein"}'::jsonb where key = 'read_from';
select public.geld_sicht_abgleichen();   -- zur Kontrolle: "material": true, geaendert alles 0 (der Auslöser hat schon abgeglichen)
```
- **Retour** :
```sql
update public.app_config set value = value - 'geld_sicht.material' where key = 'read_from';
select public.geld_sicht_abgleichen();   -- "material": false
```
- **Preuve** : `select public.geld_sicht_abgleichen();` avant/après (ci-dessus) + essais à deux comptes sur staging décrits dans la fiche (Teamleiter / Materialwirtschaft / Fuhrpark, Verwaltung / Lohn / Mitarbeiter…).
- **Verdict** : BLOQUÉ — migration 20261111109000 (semence des droits `material.miete_geld`, `antraege.vorschuss_betrag_sehen`) non posée en prod.

### 19 · `glocke:empfaenger_schutz` — docs/schalter/glocke-empfaenger-schutz.md
- **Clé / EIN** : `read_from["glocke:empfaenger_schutz"] = "an"`. Code : 20261111423110 l.65 `komm_schalter_an('glocke:empfaenger_schutz')` (= "an"). Concordent.
- **Migrations** : 20261111423110 posée prod oui ; dépend de 20261111423030 (`komm_schalter_an`) posée prod oui. `notification_update_schutz` n'est pas redéfinie après 423110.
- **Banc AN** : src/__tests__/m2-s-komm/lot2-glocke-pglite.test.js → code 0 (11 passed / 0 failed) @90577fdbdc
- **Droits** : retrait (fermeture d'abus). Le destinataire d'une cloche ne peut plus écrire `zurueckgezogen_am`, `sichtbar_ab`, `source_id` (42501) — il ne peut plus faire réapparaître une cloche retirée ni avancer une cloche programmée. Aucun écran ne le fait. RPC `glocke_zurueckziehen` / `glocke_senden` non concernées. Décision 11.11. | comptage (proposé, pas dans la fiche) :
```sql
select count(*) filter (where zurueckgezogen_am is not null) as zurueckgezogen,
       count(*) filter (where sichtbar_ab > now())         as geplant
  from public.notifications;
```
- **EIN** : fiche sans SQL. (proposé, pas dans la fiche)
```sql
update public.app_config set value = value || '{"glocke:empfaenger_schutz": "an"}'::jsonb where key = 'read_from';
```
- **Retour** : (proposé, pas dans la fiche)
```sql
update public.app_config set value = value - 'glocke:empfaenger_schutz' where key = 'read_from';
```
- **Preuve** : (proposé) `select public.komm_schalter_an('glocke:empfaenger_schutz');` avant false / après true.
- **Verdict** : PRÊT-DROITS — migration posée, banc 0, retrait ciblé couvert par la décision 11.11 ; SQL de bascule non fourni par la fiche (forme standard proposée).

### 20 · `kasten_kraftstoff_betrag` — docs/schalter/kasten-kraftstoff-betrag.md (train)
- **Clé / EIN** : `read_from["kasten_kraftstoff_betrag"] = "ein"` — concordent (App.jsx 11089 `=== "ein"`).
- **Migrations** : aucune (interrupteur d'app).
- **Banc AN** : src/__tests__/u-app2-1111/p043-1-kasten-kraftstoff-betrag-schalter.test.js → code 0 (3 passed) ; (P023-D1) u-app2-1111/p023-d1-einsatzleitung-kraftstoff-geld.test.js : non rejoué @90577fdbdc
- **Droits** : les profils sans montants du Baustellen-Postfach (`betragFormat`, ex. Verwaltung, Einsatzleitung) voient « ••• » au lieu des 4 montants € du caisson carburant du Wochenplan ; km/litres restent. Décision du 10.11 (montants réservés aux profils Geld) + décision M1 P023-D1. | comptage : ```sql
select role, count(*) from public.profiles where aktiv group by role order by role;
```
- **EIN** : fiche sans SQL — (proposé) ```sql
update public.app_config set value = value || '{"kasten_kraftstoff_betrag": "ein"}'::jsonb where key = 'read_from';
```
- **Retour** : (proposé) ```sql
update public.app_config set value = value - 'kasten_kraftstoff_betrag' where key = 'read_from';
```
- **Preuve** : (proposé) `select value->>'kasten_kraftstoff_betrag' from public.app_config where key='read_from';` + écran local (profil Verwaltung : « ••• »).
- **Verdict** : PRÊT-DROITS — décision : ordre de Wilfrid 11.11 14:05Z + délégation ~03:15Z (§5) ; décision du propriétaire du 10.11 citée par la fiche.

### 21 · `koordination:anhang_glocke_wie_bericht` — docs/schalter/koordination-anhang-glocke-wie-bericht.md
- **Clé / EIN** : `read_from["koordination:anhang_glocke_wie_bericht"] = "an"`. Code : src/modules/koordination/repository.js:51-52 `schalterAn(ANHANG_GLOCKE_WIE_BERICHT) === true` (= "an") → `opt.wieBericht` dans logic.js:1583 (`berichtAnlageNachgereichtNotifs`). Concordent.
- **Migrations** : aucune (interrupteur d'app).
- **Banc AN** : src/__tests__/rev-koordination-1111/r6-anhang-glocke-profil-fuer-profil.test.js → code 0 (34 passed / 0 failed) ; src/modules/koordination/__tests__/mod-koordination-1111-10-anhang-glocke-ohne-qm.test.js → code 0 (2 passed / 0 failed) @90577fdbdc
- **Droits** : retrait d'une notification. À EIN, la cloche « Nachgereichter Anhang » va aux destinataires de la cloche du rapport lui-même, plus à tout porteur de `berichte_lesen` : le Qualitätsmanagement (lit toujours tout) ne la reçoit plus. Fiche : décision du 07.10 « Lesen heißt nicht benachrichtigt werden » et « Dies NIMMT einem Profil eine Benachrichtigung: Entscheidung des Inhabers » → couverte par la décision 11.11. | comptage (proposé, pas dans la fiche) :
```sql
select an, count(*) from public.notifications
 where typ = 'bericht_anlage_nachgereicht' and created_at > now() - interval '30 days'
 group by an order by an;   -- la ligne dispo:qm disparaît des envois à EIN
```
- **EIN** :
```sql
update public.app_config set value = value || '{"koordination:anhang_glocke_wie_bericht": "an"}'::jsonb where key = 'read_from';
```
- **Retour** :
```sql
update public.app_config set value = value - 'koordination:anhang_glocke_wie_bericht' where key = 'read_from';
```
- **Preuve** : fiche sans SQL de preuve. (proposé) `select value -> 'koordination:anhang_glocke_wie_bericht' from public.app_config where key = 'read_from';` avant null / après "an" + comptage ci-dessus à J+7. Effet sous 5 min (cache client) ; vaut pour le navigateur qui envoie (PWA en cache : ancien comportement).
- **Verdict** : PRÊT-DROITS — sans migration, bancs 0, retrait ciblé d'une cloche couvert par la décision 11.11 (et par le principe du 07.10 cité dans la fiche).

### 22 · `koordination:loeschen_nur_poseur` — docs/schalter/koordination-loeschen-nur-poseur.md
- **Clé / EIN** : `read_from["koordination:loeschen_nur_poseur"] = "an"`. Code : src/modules/koordination/hooks.js:16/105 `schalterAn(LOESCHEN_NUR_POSEUR)` (= "an") → `todoLoeschen(…, { rolle: drole })` → garde `darfAufgabePruefen` (logic.js:2168). Concordent.
- **Migrations** : aucune (interrupteur d'app).
- **Banc AN** : src/__tests__/rev-koordination-1111/tranche-loeschen-nur-poseur.test.jsx (le tableau de M2 écrivait .js) → code 0 (5 passed / 0 failed) @90577fdbdc
- **Droits** : retrait. Ciblé : le porteur d'une tâche (ex. `lohn`) ne peut plus supprimer une tâche qu'on lui a DONNÉE ; seuls le poseur, GF et admin le peuvent. Effet collatéral, vérifié dans le code : une tâche `selbst` (sans poseur, `aufgabePoseur` = null) ne peut plus être supprimée que par `chefin`/`master` (`KOORD_UEBER`) — son auteur la perd aussi. La fiche dit : « prüfen, ob das gewollt ist, BEVOR man einschaltet. Dies NIMMT Profilen eine Möglichkeit: Entscheidung des Inhabers. » | comptage (proposé, pas dans la fiche ; noms de champs à confirmer) :
```sql
select count(*) filter (where t ->> 'quelle' = 'selbst') as selbst_aufgaben,
       count(*)                                          as alle_aufgaben
  from public.app_state a, jsonb_array_elements(a.value -> 'todos') t
 where a.key = 'state:koordination';
```
- **EIN** :
```sql
update public.app_config set value = value || '{"koordination:loeschen_nur_poseur": "an"}'::jsonb where key = 'read_from';
```
- **Retour** :
```sql
update public.app_config set value = value - 'koordination:loeschen_nur_poseur' where key = 'read_from';
```
- **Preuve** : fiche sans SQL de preuve. (proposé) `select value -> 'koordination:loeschen_nur_poseur' from public.app_config where key = 'read_from';` avant null / après "an". Effet sous 5 min (cache client).
- **Verdict** : BLOQUÉ — prérequis de la fiche ouvert : décider si les tâches `selbst` doivent devenir non supprimables par leur auteur (retrait non ciblé). Si A estime que l'ordre du 11.11 14:05Z couvre aussi ce point, le verdict passe à PRÊT-DROITS (migrations : aucune, banc 0).

### 23 · `ln:anforderung_schliessen` — docs/schalter/ln-anforderung-schliessen.md (train)
- **Clé / EIN** : `read_from["ln:anforderung_schliessen"] = "ein"` — concordent (src/modules/ln/anforderungSchliessen.js l.20).
- **Migrations** : aucune.
- **Banc AN** : src/__tests__/rev-ln-1111/n15-anforderung-schliessen.test.js → code 0 (3 passed) @90577fdbdc
- **Droits** : aucun retrait ; effet : après un dépôt de LN, le client répond `{beleg}` à la plus ancienne demande `ln_anfordern` ouverte du salarié (best-effort, aucune donnée réécrite). La fiche note « Geste von Wilfrid » : couvert par la délégation ~03:15Z. | aucun retrait
- **EIN** : ```sql
update public.app_config set value = value || '{"ln:anforderung_schliessen": "ein"}'::jsonb where key = 'read_from';
```
- **Retour** : ```sql
update public.app_config set value = value - 'ln:anforderung_schliessen' where key = 'read_from';
```
- **Preuve** : (proposé) `select value->>'ln:anforderung_schliessen' from public.app_config where key='read_from';` ; après un dépôt en staging : la demande ouverte passe à répondue.
- **Verdict** : PRÊT — sans migration, banc 0, aucun droit retiré.

### 24 · `ln_ma_digital` — docs/schalter/ln-ma-digital.md (train)
- **Clé / EIN** : `read_from["ln_ma_digital"]`. Fiche : premier état « ein » = EIN, puis **décision n° 5** (306100) : sans entrée = admis, `"aus"` = frein. Code : `ln_ma_digital_an()` (dernière définition 20261111306100) = `(value ->> 'ln_ma_digital') is distinct from 'aus'` ; garde `app_state_ln_ma_inhalt_garde` (306000) laisse passer `st = 'digital'` si `ln_ma_digital_an()`. Le code fait foi : **l'effet « EIN » est déjà actif en prod** dès que la clé est absente ; poser `"ein"` ne change rien. Client : `src/modules/ln/maDigital.js` / `src/modules/maDesign2/plan/lnDigitalAn.js` (porte `ln_ma_digital_an`).
- **Migrations** : 20261111306000 posée prod oui ; 20261111306100 posée prod oui ; 20261107192500 posée prod oui.
- **Banc AN** : src/__tests__/rev-ln-1111/ln-digital-ma-pglite.test.js → code 0 (4 passed / 0 failed) @90577fdbdc
- **Droits** : aucun retrait — l'état actif DONNE au Mitarbeiter le droit d'écrire `st: "digital"` dans `state:ln` (avant : 42501 à chaque tap). Décision citée par la fiche : « Entscheidung Nr. 5 (Koordinator auf Anweisung von Wilfrid, 11.11) : « digital » ist ZUGELASSEN » ; premier état « TRANCHÉ, Delegation von Wilfrid vom 10.11 ». | comptage : « aucun retrait »
- **EIN** : fiche « Stand nach Entscheidung Nr. 5 » : « Kein Schalter zu setzen ». Le bloc EIN historique de la fiche (sans effet après 306100, la clé ≠ 'aus' suffit) :
  ```sql
  insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
  update public.app_config set value = value || '{"ln_ma_digital": "ein"}'::jsonb where key = 'read_from';
  ```
- **Retour** : frein d'urgence de la fiche (seul vrai retour après 306100) :
  ```sql
  update public.app_config set value = value || '{"ln_ma_digital": "aus"}'::jsonb where key = 'read_from';
  ```
- **Preuve** : fiche sans SQL de preuve. (proposé, pas dans la fiche) :
  ```sql
  select value -> 'ln_ma_digital' as ln_ma_digital, public.ln_ma_digital_an() as an from public.app_config where key = 'read_from';
  ```
- **Verdict** : PRÊT — migrations posées, banc 0, aucun retrait ; en pratique déjà actif (clé absente = admis), rien à basculer ; poser `"ein"` est inoffensif.

### 25 · `lohn:freigabe_monat_garde` — docs/schalter/lohn-freigabe-monat-garde.md (s-lohn-freigabe)
- **Clé / EIN** : `read_from["lohn:freigabe_monat_garde"] = "an"`. Code (branche, 20261111420900 l.42) : `c.value ->> 'lohn:freigabe_monat_garde' = 'an'` → concorde. Fiche absente du train.
- **Migrations** : 20261111420900 posée prod NON (origin/m2/s-lohn-freigabe-1111, commit 683827b7f5) ; dépend de `lohnmonat_geschlossen` (20261107152900, posée prod oui).
- **Banc AN** : src/__tests__/m2-s-chantier/lohn-freigabe-monat-garde-pglite.test.js → absent du train (non rejoué) @90577fdbdc
- **Droits** : refus d'écrire une Lohn-Freigabe dans un mois clos (42501, HINT `lohnfreigabe_monat_zu`) ; fiche : « Kein Rollen-Recht ändert sich ». Garde d'intégrité, pas un retrait de droit de profil. Prérequis client de la fiche : « Die App muss 42501 mit HINT `lohnfreigabe_monat_zu` … anzeigen … Erst danach umlegen » — aucun `lohnfreigabe_monat_zu` dans src du train (grep vide). | comptage (fiche, avant bascule) :
  ```sql
  select count(*) as eintraege
    from public.app_state s, jsonb_each(s.value::jsonb) e(k, v)
   where s.key = 'state:lohnfreigabe'
     and public.lohnmonat_geschlossen(coalesce(e.v ->> 'monat', split_part(e.k, '|', 1)), '');
  ```
- **EIN** :
  ```sql
  update public.app_config set value = value || '{"lohn:freigabe_monat_garde": "an"}'::jsonb where key = 'read_from';
  ```
- **Retour** :
  ```sql
  update public.app_config set value = value - 'lohn:freigabe_monat_garde' where key = 'read_from';
  ```
- **Preuve** : la requête de comptage ci-dessus (avant) ; après : fiche = geste staging (Freigabe en mois clos → message). (proposé, pas dans la fiche) :
  ```sql
  select value -> 'lohn:freigabe_monat_garde' from public.app_config where key = 'read_from';
  ```
- **Verdict** : BLOQUÉ — 20261111420900 non posée (m2/s-lohn-freigabe-1111), banc absent du train, prérequis client (affichage du HINT `lohnfreigabe_monat_zu`) absent du train.

### 26 · `antraege_eigen_strikt` — docs/schalter/lot-l-antraege-eigen-strikt.md (train)
- **Clé / EIN** : `read_from["antraege_eigen_strikt"] = "ein"`. Code : `app_state_ma_antraege_sicht` (20261111419500 l.61) `coalesce(c.value ->> 'antraege_eigen_strikt', '') = 'ein'` → concorde. Pas de lecteur client.
- **Migrations** : 20261111419500 posée prod oui ; 20261103172100 posée prod oui (corps de référence). Garde md5 : 419500 ne remplace le corps que s'il est celui de prod (`fa943865…`) — vérifier avant EIN (requête Preuve).
- **Banc AN** : src/__tests__/lot-l-f-l2-2/antraege-homonym-eigen-strikt-pglite.test.js → code 0 (7 passed / 0 failed) @90577fdbdc
- **Droits** : EIN ferme une fuite : un homonyme ne lit plus `detail`, `grund`, l'AU d'un Antrag SANS `maId` d'un autre. Retrait collatéral : un Mitarbeiter ne lit plus en entier SON PROPRE ancien Antrag sans `maId` (au plus l'absence s'il est dans l'équipe du jour) tant que la `maId` n'est pas reportée. Fiche : « Entscheid des Inhabers, PROTOCOLE §5 » ; décision Wilfrid 11.11 14:05Z + délégation ~03:15Z (§5). | comptage (fiche) :
  ```sql
  select count(*) ohne_maid, count(*) filter (where e ->> 'typ' = 'krank') davon_krank
    from public.app_state a, jsonb_array_elements(case when jsonb_typeof(a.value::jsonb) = 'array' then a.value::jsonb else '[]' end) e
   where a.key = 'state:antraege' and btrim(coalesce(e ->> 'maId', '')) = '';
  ```
- **EIN** :
  ```sql
  insert into public.app_config (key, value) values ('read_from', '{"antraege_eigen_strikt": "ein"}')
  on conflict (key) do update set value = public.app_config.value || excluded.value;
  ```
- **Retour** :
  ```sql
  update public.app_config set value = value - 'antraege_eigen_strikt' where key = 'read_from';
  ```
- **Preuve** : (fiche, avant EIN, doit être `true`) :
  ```sql
  select position('LOT L F-L2-2' in prosrc) > 0 from pg_proc
   where oid = to_regprocedure('public.app_state_ma_antraege_sicht(text, jsonb, text, text)');
  ```
- **Verdict** : PRÊT-DROITS — fermeture de fuite (homonymes), retrait collatéral sur ses propres Anträge sans `maId` ; décision Wilfrid 11.11 (14:05Z + §5) ; faire d'abord la Preuve (`true`) et le comptage.

### 27 · `material:miete_zeilen` — docs/schalter/material-miete-zeilen.md (train)
- **Clé / EIN** : `read_from["material:miete_zeilen"] = "an"` (tout autre valeur = AUS). Code serveur : `material_miete_zeilen_an()` (20261111101000 l.96) `->> 'material:miete_zeilen' = 'an'` ; client : `schalterAn("material:miete_zeilen")` via `mieteZeilenAn` (src/modules/material/schreibZeile.js l.87) → concorde. **La fiche interdit de poser la clé à la main** : la bascule passe par `material_miete_zeilen_schalten(true)` (clé + Tür-Anmeldung + spec du miroir + reprise des lignes + parité, une transaction sous verrou de `state:material`, propriétaire seulement). Prérequis : `schreib_zeile.material = "ein"` et `kv_spiegel.material` an (selon la fiche, en prod depuis le 31.10 — non vérifiable ici).
- **Migrations** : 20261111101000 posée prod oui ; 20261110110100 posée prod oui. (Fiche §3.3 : retirer `ausstehend 20261111101000` du manifeste après pose.)
- **Banc AN** : src/__tests__/lot-a/miete-zeilen-pglite.test.js → code 0 (26 passed / 0 failed) @90577fdbdc ; src/__tests__/k1/r3637-u4-material-anmeldung-eng-pglite.test.js → code 0 (8 passed / 0 failed) @90577fdbdc
- **Droits** : aucun retrait (fiche §8 : « Unverändert: keine Policy, kein Grant … kein `role_permissions` » ; MA : jamais la Zeilen-Tür, `miete` sur aucun chemin de lecture, 110100). | comptage : « aucun retrait »
- **EIN** :
  ```sql
  select public.material_miete_zeilen_schalten(true);    -- EIN
  ```
- **Retour** :
  ```sql
  select public.material_miete_zeilen_schalten(false);   -- Rückweg (AUS)
  ```
- **Preuve** : (fiche §5, Abnahme 24 h) :
  ```sql
  select public.kv_lese_paritaet('material', false);          -- abweichend 0, form_fehlt 0, unlesbar 0
  select count(*) from public.kv_spiegel_fehler where domaene in ('material', 'lese_material') and am > now() - interval '24 hours';   -- 0
  select jsonb_array_length(value::jsonb -> 'miete') from public.app_state where key = 'state:material';
  select count(*) from public.material_kv_eintraege where quelle = 'state:material' and teil = 'miete';   -- dieselbe Zahl
  ```
- **Verdict** : RUNBOOK — migrations posées, bancs 0, aucun retrait ; mais EIN = fonction propriétaire qui reprend les lignes (kv_zeilen_rueckfuellen + kv4_spiegeln) sous verrou de `state:material`, avec parité et recette 24 h : geste de runbook, hors heures, prérequis `schreib_zeile.material`/`kv_spiegel.material` à confirmer.

### 28 · `material_tagesnachricht_schreibrecht` — docs/schalter/material-tagesnachricht-schreibrecht.md (train)
- **Clé / EIN** : `read_from["material_tagesnachricht_schreibrecht"] = "ein"` — concordent (App.jsx 15730 `!=="ein"||kannMaterial`).
- **Migrations** : aucune.
- **Banc AN** : src/__tests__/u-app2-1111/p074-tagesnachricht-schalter.test.js → code 0 (3 passed) @90577fdbdc
- **Droits** : les profils sans droit d'écriture Material (ex. QM) perdent l'envoi « Tages-Nachricht » du Material › Woche. Le droit `nachrichten` reste. | comptage : ```sql
select role, count(*) from public.profiles where aktiv group by role order by role;
```
- **EIN** : fiche sans SQL — (proposé) ```sql
update public.app_config set value = value || '{"material_tagesnachricht_schreibrecht": "ein"}'::jsonb where key = 'read_from';
```
- **Retour** : (proposé) ```sql
update public.app_config set value = value - 'material_tagesnachricht_schreibrecht' where key = 'read_from';
```
- **Preuve** : (proposé) lecture de la clé + écran local (profil QM : le champ disparaît).
- **Verdict** : PRÊT-DROITS — décision : ordre de Wilfrid 11.11 14:05Z + délégation ~03:15Z (§5).

### 29 · `paie_spiegel_nur_server` — docs/schalter/paie-spiegel-nur-server.md (train)
- **Clé / EIN** : `read_from["paie_spiegel_nur_server"] = "ein"`. Code : `s_paie_spiegel_rest_offen()` (20261111420200 l.46) = `coalesce(->> 'paie_spiegel_nur_server', '') <> 'ein'` → concorde (policies restrictives `s_paie_07_ins/upd/del`).
- **Migrations** : 20261111420200 posée prod oui.
- **Banc AN** : src/__tests__/m2-s-paie/s-paie-07-spiegel-nur-server-pglite.test.js → code 0 (3 passed / 0 failed) @90577fdbdc
- **Droits** : EIN retire toute écriture REST directe sur les miroirs (lecture inchangée, le serveur remplit toujours) — fiche : `ist_zeiten` modifier : master, chefin, teamleiter, einsatzleiter, mitarbeiter (sa ligne) ; supprimer : master, chefin, teamleiter, einsatzleiter ; `zeitbefunde` insérer/modifier/supprimer : master, chefin, teamleiter, einsatzleiter, lohn, lnb ; `lohn_klaerungsfaelle` insérer/modifier : master, chefin, lohn. « Aucun écran ne s'en sert ». Fermeture d'un contournement (un MA réécrit sa ligne `ist_zeiten` et passe à côté de la garde). Décision Wilfrid 11.11 14:05Z + délégation ~03:15Z (§5). | comptage (fiche, plafond — inclut les écritures du serveur) :
  ```sql
  select typ, count(*) from public.event_log
   where typ in ('ist_zeiten.insert','ist_zeiten.update','ist_zeiten.delete',
                 'zeitbefunde.insert','zeitbefunde.update','zeitbefunde.delete',
                 'lohn_klaerungsfaelle.insert','lohn_klaerungsfaelle.update','lohn_klaerungsfaelle.delete')
     and am > now() - interval '30 days'
   group by typ order by typ;
  ```
- **EIN** :
  ```sql
  update public.app_config set value = value || '{"paie_spiegel_nur_server":"ein"}'::jsonb where key = 'read_from';
  ```
- **Retour** :
  ```sql
  update public.app_config set value = value - 'paie_spiegel_nur_server' where key = 'read_from';
  ```
- **Preuve** : fiche = contrôle par geste (heure Ist + Zeitbefund en app ; `kv_spiegel_fehler` sans `42501`), sans SQL. (proposé, pas dans la fiche) :
  ```sql
  select public.s_paie_spiegel_rest_offen() as rest_offen;   -- avant : true ; après EIN : false
  select count(*) from public.kv_spiegel_fehler where am > now() - interval '1 hour';   -- après : 0 nouvelle ligne 42501
  ```
- **Verdict** : PRÊT-DROITS — migration posée, banc 0 ; retrait ciblé (écriture REST directe des miroirs de paie, contournement de la garde Ist) couvert par la décision Wilfrid 11.11 14:05Z + §5 ; comptage event_log avant.

### 30 · `pflichten:medizin_unbewertet` — docs/schalter/pflichten-medizin-unbewertet.md (train)
- **Clé / EIN** : `read_from["pflichten:medizin_unbewertet"] = "an"`. Code : `schalterAn("pflichten:medizin_unbewertet")` dans `VERDECKT` (src/modules/pflichten/components/PflichtenDeckung.jsx l.82) → `=== "an"`, concorde. Client seul.
- **Migrations** : aucune (fiche : « Server, Migrationen, Daten: unberührt »).
- **Banc AN** : src/__tests__/mod-pflichten-1111/rev-pflichten-kopf.test.jsx (la fiche dit `.jsx` ; le `.js` du tableau de M2 n'existe pas) → code 0 (11 passed / 0 failed) @90577fdbdc
- **Droits** : aucun retrait (fiche : « Kein Recht wird entzogen oder erweitert ») ; pour un profil sans `dokumente.medizinisch.select`, une obligation médicale devient « nicht bewertet » au lieu d'un faux « Nachweis fehlt / sperrende Pflicht offen ». | comptage : « aucun retrait »
- **EIN** : fiche sans SQL (« Schlüssel … auf "an" setzen »). (proposé, pas dans la fiche) :
  ```sql
  update public.app_config set value = value || '{"pflichten:medizin_unbewertet": "an"}'::jsonb where key = 'read_from';
  ```
- **Retour** : fiche sans SQL (« Den Schlüssel entfernen »). (proposé, pas dans la fiche) :
  ```sql
  update public.app_config set value = value - 'pflichten:medizin_unbewertet' where key = 'read_from';
  ```
- **Preuve** : fiche sans SQL. (proposé, pas dans la fiche) :
  ```sql
  select value -> 'pflichten:medizin_unbewertet' from public.app_config where key = 'read_from';
  ```
- **Verdict** : PRÊT — client seul, aucune migration, banc 0, aucun retrait de droit.

### 31 · `pflichten:umfang0_ohne_plakette` — docs/schalter/pflichten-umfang0-ohne-plakette.md (train)
- **Clé / EIN** : `read_from["pflichten:umfang0_ohne_plakette"] = "an"` — concordent (PflichtenDeckung.jsx l.182, `schalterAn`).
- **Migrations** : aucune.
- **Banc AN** : src/__tests__/mod-pflichten-1111/rev-pflichten-kopf.test.jsx → code 0 (11 passed) @90577fdbdc (le tableau de M2 citait `.test.js`, « hors train » : le fichier est `.jsx`, présent).
- **Droits** : aucun — affichage seul (plus de pastille « gedeckt » à côté de « Umfang: 0 »). | aucun retrait
- **EIN** : fiche sans SQL — (proposé) ```sql
update public.app_config set value = value || '{"pflichten:umfang0_ohne_plakette": "an"}'::jsonb where key = 'read_from';
```
- **Retour** : (proposé) ```sql
update public.app_config set value = value - 'pflichten:umfang0_ohne_plakette' where key = 'read_from';
```
- **Preuve** : (proposé) lecture de la clé ; écran local Pflichten sans obligation : pastille absente.
- **Verdict** : PRÊT — sans migration, banc 0, aucun droit.

### 32 · `plan:treffpunkt_nur_uk_kraft` — docs/schalter/plan-treffpunkt-nur-uk-kraft.md (train = express-flotte, identiques)
- **Clé / EIN** : `read_from["plan:treffpunkt_nur_uk_kraft"] = "an"`. Code : `treffpunktSchalterAn()` = `schalterAn(...) === true` (src/lib/treffpunktRecht.js), `treffpunktDarf` → `TREFFPUNKT_SCHREIBER = master, chefin, unterkunft, kraftstoff` ; garde `setDay` (src/legacy/App.jsx l.9305) → concorde. Client seul, pas de garde serveur.
- **Migrations** : aucune (fiche : « Kein Server-Tor »).
- **Banc AN** : src/__tests__/hotfix-flotte-1111/treffpunkt-schalter.test.js → code 0 (9 passed / 0 failed) @90577fdbdc
- **Droits** : EIN retire à l'Einsatzleitung, au Teamleiter et à tout autre Plan-Schreiber l'écriture du Treffpunkt (`tp`) à l'écran. Ordre de Wilfrid cité par la fiche : « SEULS le Unterkunft-Manager et le Tank-Manager peuvent modifier le Treffpunkt » (11.11 ~12:05Z, point 5) ; fiche : « Bascule : Wilfrid, nach Beweis auf Staging ». **Prérequis manquant** : unterkunft / kraftstoff n'écrivent pas le plan (`DISPO_PLAN_SCHREIBT = master, chefin, einsatzleiter`, roles.js l.922) et le serveur (`plan:week`) n'a pas de droit `tp` pour eux → à EIN, ils voient un champ ouvert dont l'écriture serait refusée ; fiche : « auf Staging zu beweisen, BEVOR der Schalter in Prod auf « an » geht ». | comptage : fiche sans SQL. (proposé, pas dans la fiche) :
  ```sql
  select drole, count(*) from public.profiles
   where aktiv and drole in ('einsatzleiter', 'teamleiter', 'unterkunft', 'kraftstoff')
   group by drole order by drole;
  ```
- **EIN** : fiche sans SQL (« `setzeReadFrom("plan:treffpunkt_nur_uk_kraft", "an")` … oder Eintrag in `app_config.read_from` »). (proposé, pas dans la fiche) :
  ```sql
  update public.app_config set value = value || '{"plan:treffpunkt_nur_uk_kraft": "an"}'::jsonb where key = 'read_from';
  ```
- **Retour** : fiche sans SQL (« Wert entfernen »). (proposé, pas dans la fiche) :
  ```sql
  update public.app_config set value = value - 'plan:treffpunkt_nur_uk_kraft' where key = 'read_from';
  ```
- **Preuve** : fiche sans SQL. (proposé, pas dans la fiche) :
  ```sql
  select value -> 'plan:treffpunkt_nur_uk_kraft' from public.app_config where key = 'read_from';
  ```
- **Verdict** : BLOQUÉ — prérequis : droit serveur d'écriture du Treffpunkt pour unterkunft/kraftstoff à créer (ou preuve staging qu'il existe) avant EIN, la fiche l'exige ; sinon personne de « nouveau » ne peut écrire et l'Einsatzleitung perd la main.

### 33 · `projekte:marge-ohne-erloes` + `projekte:pdf-ohne-namen` — docs/schalter/projekte-revue-1111.md (train)
- **Clé / EIN** : deux clés, `read_from["projekte:marge-ohne-erloes"] = "an"` (P-15) et `read_from["projekte:pdf-ohne-namen"] = "an"` (P-16). Code : `P15_SCHALTER` (src/modules/projekte/nachtrag.js l.325) lu par `schalterAn(P15_SCHALTER)` (ProjekteBereich.jsx l.752) ; `P16_SCHALTER` (src/modules/projekte/export.js l.10/19) `ohneNamen = schalterAn(P16_SCHALTER)` → `=== "an"`, concorde.
- **Migrations** : aucune (fiche : « Es gibt keine Migration »).
- **Banc AN** : src/modules/projekte/__tests__/rev-projekte-1111-p15-marge-ohne-erloes.test.jsx → code 0 (4 passed / 0 failed) ; src/modules/projekte/__tests__/rev-projekte-1111-p16-pdf-betreff-ohne-namen.test.js → code 0 (5 passed / 0 failed) @90577fdbdc
- **Droits** : aucun retrait de droit (affichage : « Marge nicht messbar » sans Erlös ; nom du Mitarbeiter retiré du PDF client — moins de donnée personnelle vers le client). Fiche cite la règle de Wilfrid du 11.11.2026 00:25Z (« Was das, was ein Profil sieht oder tun kann, VERRINGERT, wird hinter einem Schalter ausgeliefert, der standardmäßig AUS ist »). | comptage : « aucun retrait »
- **EIN** : fiche sans SQL (`setzeReadFrom(<Schlüssel>, "an")`). (proposé, pas dans la fiche) :
  ```sql
  update public.app_config set value = value || '{"projekte:marge-ohne-erloes": "an", "projekte:pdf-ohne-namen": "an"}'::jsonb where key = 'read_from';
  ```
- **Retour** : fiche sans SQL. (proposé, pas dans la fiche) :
  ```sql
  update public.app_config set value = value - 'projekte:marge-ohne-erloes' - 'projekte:pdf-ohne-namen' where key = 'read_from';
  ```
- **Preuve** : fiche sans SQL. (proposé, pas dans la fiche) :
  ```sql
  select value -> 'projekte:marge-ohne-erloes' as p15, value -> 'projekte:pdf-ohne-namen' as p16 from public.app_config where key = 'read_from';
  ```
- **Verdict** : PRÊT — client seul, aucune migration, deux bancs 0, aucun retrait de droit ; poser les deux clés.

### 34 · `sakra:empfaenger_nur` — docs/schalter/sakra-empfaenger-nur.md (train)
- **Clé / EIN** : `read_from["sakra:empfaenger_nur"] = "an"`. Code : `sakra_kanal_empfaenger_nur_an()` (20261111421000 l.76) `->> 'sakra:empfaenger_nur' = 'an'` → concorde (policy `sakra_kanal_nachrichten_select`).
- **Migrations** : 20261111421000 posée prod oui. 20261111111000 (Lot L) : NON posée, mais **pas nécessaire** à l'interrupteur (correction sans interrupteur, sortie du train 32 par c17c9097a4, retour chez M1.lot-l1) ; le tableau de M2 la comptait à tort comme prérequis.
- **Banc AN** : src/__tests__/m2-s-chantier/sakra-kanal-empfaenger-pglite.test.js → code 0 (8 passed / 0 failed) @90577fdbdc
- **Droits** : EIN retire à un Mitarbeiter la lecture des messages Sakra adressés à un AUTRE (fuite) ; messages au canal entier : inchangés ; aucun profil Dispo ne perd (banc 16 rôles). Décision Wilfrid 11.11 14:05Z + délégation ~03:15Z (§5). | comptage (fiche) :
  ```sql
  select count(*) filter (where exists (select 1 from public.sakra_kanal_empfaenger e where e.nachricht_id = n.id)) gerichtet,
         count(*) filter (where not exists (select 1 from public.sakra_kanal_empfaenger e where e.nachricht_id = n.id)) ganzer_kanal
    from public.sakra_kanal_nachrichten n;
  ```
- **EIN** :
  ```sql
  update public.app_config set value = value || '{"sakra:empfaenger_nur": "an"}'::jsonb where key = 'read_from';
  ```
- **Retour** :
  ```sql
  update public.app_config set value = value - 'sakra:empfaenger_nur' where key = 'read_from';
  ```
- **Preuve** : comptage ci-dessus (avant) ; après : geste MA en staging. (proposé, pas dans la fiche) :
  ```sql
  select value -> 'sakra:empfaenger_nur' from public.app_config where key = 'read_from';
  ```
- **Verdict** : PRÊT-DROITS — 421000 posée, banc 0 ; fermeture de fuite (messages adressés à d'autres) couverte par la décision Wilfrid 11.11 14:05Z + §5 ; 111000 non requise.

### 35 · `sakra:schreiben_fest` — docs/schalter/sakra-schreiben-fest.md (mig32-pret)
- **Clé / EIN** : `read_from["sakra:schreiben_fest"] = "an"`. Code (branche, 20261111421800 l.38) : `->> 'sakra:schreiben_fest' = 'an'` → concorde. Fiche et clé absentes du train.
- **Migrations** : 20261111421800 posée prod NON (origin/m2/mig32-pret-1111, commit de31dc18e3).
- **Banc AN** : src/__tests__/m2-s-chantier/sakra-schreiben-fest-pglite.test.js → absent du train (non rejoué) @90577fdbdc
- **Droits** : EIN retire : épingler (`gepinnt = true`) à qui n'a pas `ln.bearbeiten` (dont le Mitarbeiter) ; poser « gelesen » sur une message qu'on ne peut pas lire. Décision Wilfrid 11.11 14:05Z + §5 applicable, mais sans effet tant que la migration n'est pas posée. | comptage : fiche sans SQL. (proposé, pas dans la fiche) :
  ```sql
  select count(*) filter (where n.gepinnt) gepinnt from public.sakra_kanal_nachrichten n;
  ```
- **EIN** :
  ```sql
  update public.app_config set value = value || '{"sakra:schreiben_fest": "an"}'::jsonb where key = 'read_from';
  ```
- **Retour** :
  ```sql
  update public.app_config set value = value - 'sakra:schreiben_fest' where key = 'read_from';
  ```
- **Preuve** : fiche sans SQL. (proposé, pas dans la fiche) :
  ```sql
  select value -> 'sakra:schreiben_fest' from public.app_config where key = 'read_from';
  ```
- **Verdict** : BLOQUÉ — 20261111421800 non posée (m2/mig32-pret-1111) et banc absent du train.

### 36 · `e42_42` (app_state_c15_schalter) — docs/schalter/spiegel-nur-trigger.md (train)
- **Clé / EIN** : ce n'est PAS `read_from` : porte `tuer = 'e42_42'` de `public.app_state_c15_schalter`, EIN = `scharf = true`. Code : 20261111424200 insère la ligne (`scharf = false`) et pose 3 policies restrictives par table `not (select public.c15_tuer_zu('e42_42'))` → concorde. `c15_tuer_zu` vient de 20261031160100…20261101566000 (posées) ; aucune dépendance à 424000/424100 (e42_40, non posées).
- **Migrations** : 20261111424200 posée prod oui.
- **Banc AN** : src/__tests__/m2-s-droits/s-droits-02-spiegel-nur-trigger-pglite.test.js → code 0 (4 passed / 0 failed) @90577fdbdc
- **Droits** : EIN retire à `authenticated` INSERT/UPDATE/DELETE directs (REST) sur 9 miroirs : `ma_dokumente`, `dokument_typen` (dokumente.write), `urlaub_konto` (urlaub.write), `medizinisch_zugriffe`, `ma_verfuegbarkeit` (presence.write, et le MA sur ses lignes), `einsatz_kontrollen`, `psa_quittungen` (durchfuehrung.write), `wochenplan_versand` (plan.anlegen), `bestaetigung_erinnerungen` (plan.write) — profils concernés selon fiche : Admin, GF, Teamleiter, Einsatzleitung, Verwaltung (et MA sur ses lignes de Verfügbarkeit). Lecture inchangée, déclencheurs inchangés. Fermeture d'un abus (DELETE sans trace). Décision Wilfrid 11.11 14:05Z + délégation ~03:15Z (§5). | comptage : fiche « Rien à compter ». (proposé, pas dans la fiche — plafond, seules `urlaub_konto`, `dokument_typen`, `ma_dokumente` portent `trg_99_audit` ; inclut les écritures des déclencheurs) :
  ```sql
  select typ, count(*) from public.event_log
   where split_part(typ, '.', 1) in ('ma_dokumente','dokument_typen','urlaub_konto','medizinisch_zugriffe','ma_verfuegbarkeit',
                                      'einsatz_kontrollen','psa_quittungen','wochenplan_versand','bestaetigung_erinnerungen')
     and am > now() - interval '30 days'
   group by typ order by typ;
  ```
- **EIN** :
  ```sql
  update public.app_state_c15_schalter set scharf = true  where tuer = 'e42_42';   -- EIN
  ```
- **Retour** :
  ```sql
  update public.app_state_c15_schalter set scharf = false where tuer = 'e42_42';   -- retour, effet immédiat
  ```
- **Preuve** : fiche sans SQL (contrôle par geste staging). (proposé, pas dans la fiche) :
  ```sql
  select tuer, scharf from public.app_state_c15_schalter where tuer = 'e42_42';
  ```
- **Verdict** : PRÊT-DROITS — 424200 posée et indépendante de e42_40, banc 0 ; retrait ciblé (écriture/suppression REST des 9 miroirs) couvert par la décision Wilfrid 11.11 14:05Z + §5 ; EIN par `app_state_c15_schalter`, pas `read_from`.

### 37 · `stammdaten.schreiben_ohne_plan` — docs/schalter/stammdaten-schreiben-ohne-plan.md (train)
- **Clé / EIN** : `read_from["stammdaten.schreiben_ohne_plan"] = "ein"` (« ein », pas « an »). Code serveur : `app_state_stammdaten_ohne_plan_an()` (20261111400200 l.43) `coalesce(->> 'stammdaten.schreiben_ohne_plan', '') = 'ein'` ; client : `rollenSchalterAn(STAMM_OHNE_PLAN)` `k[name] === "ein"` (src/lib/roles.js), lecteur posé par `setRollenSchalter(readFromKarte)` (src/data/backendFlag.js l.20) → concorde.
- **Migrations** : 20261111400200 posée prod oui (la fiche exige sa pose AVANT EIN : condition remplie) ; 20261029181000 (corps AUS) posée prod oui. (Manifeste : `ausstehend["20261111400200"]` à retirer après lecture du manifeste prod.)
- **Banc AN** : src/__tests__/u-roles-1111/stamm-schreiben-ohne-plan-schalter.test.js → code 0 (6 passed / 0 failed) ; banc serveur src/__tests__/u-roles-1111/stamm-ohne-plan-server-pglite.test.js → code 0 (3 passed / 0 failed) @90577fdbdc
- **Droits** : EIN retire à l'Einsatzleitung (seul profil touché avec les droits standard) l'écriture des groupes `stamm` (Parameter, LN-Korrekturgründe) et `mitarbeiter` (« + Mitarbeiter », Telefon/Adresse) de `app:stammdaten`, serveur et écran ; elle garde la lecture. Décision citée par la fiche : Wilfrid §0 bis (roles.js l.279) « le einsatzleiter doit pouvoir voir les stammdaten » (lecture) + « Geste von A (Delegation 11.11) » ; + ordre 11.11 14:05Z. | comptage : fiche sans SQL. (proposé, pas dans la fiche) :
  ```sql
  select count(*) as einsatzleitung_aktiv from public.profiles where aktiv and drole = 'einsatzleiter';
  ```
- **EIN** : fiche sans SQL (`setzeReadFrom("stammdaten.schreiben_ohne_plan", "ein")`). (proposé, pas dans la fiche) :
  ```sql
  update public.app_config set value = value || '{"stammdaten.schreiben_ohne_plan": "ein"}'::jsonb where key = 'read_from';
  ```
- **Retour** : fiche sans SQL (« Wert entfernen »). (proposé, pas dans la fiche) :
  ```sql
  update public.app_config set value = value - 'stammdaten.schreiben_ohne_plan' where key = 'read_from';
  ```
- **Preuve** : fiche sans SQL. (proposé, pas dans la fiche) :
  ```sql
  select value -> 'stammdaten.schreiben_ohne_plan' as wert, public.app_state_stammdaten_ohne_plan_an() as an from public.app_config where key = 'read_from';
  ```
- **Verdict** : PRÊT-DROITS — 400200 posée (condition de la fiche remplie), bancs client et serveur 0 ; retrait (Einsatzleitung : écriture stamm/mitarbeiter) couvert par Wilfrid §0 bis + délégation 11.11 + ordre 14:05Z ; valeur « ein ».

### 38 · `suche:antraege_nur_antr` — docs/schalter/suche-antraege_nur_antr.md (train)
- **Clé / EIN** : `read_from["suche:antraege_nur_antr"] = "an"` — concordent (src/lib/globalSuche.js l.31-37, `schalterAn`).
- **Migrations** : aucune.
- **Banc AN** : src/__tests__/parcours-082-1111/suche-zeigt-fremde-antraege.test.js → code 0 (8 passed) @90577fdbdc
- **Droits** : un profil sans la vue `antr` (ex. Materialwirtschaft) ne trouve plus aucune demande à la loupe (nom, type, motif). Personne reste trouvable. Décision n° 20 (CHEFS-1111/DECISIONS-1111.md, « À FERMER derrière AUS »). | comptage : ```sql
select role, count(*) from public.profiles where aktiv group by role order by role;
```
- **EIN** : ```sql
update public.app_config set value = value || '{"suche:antraege_nur_antr": "an"}'::jsonb where key = 'read_from';
```
- **Retour** : ```sql
update public.app_config set value = value - 'suche:antraege_nur_antr' where key = 'read_from';
```
- **Preuve** : fiche : banc + écran local (profil Materialwirtschaft, loupe sur un nom avec demande ouverte : AUS ligne grisée, EIN seulement « Mitarbeiter »).
- **Verdict** : PRÊT-DROITS — fermeture d'une fuite, décision n° 20 + ordre de Wilfrid 11.11 14:05Z + délégation (§5).

### 39 · `team:verwalter_wirksam` — docs/schalter/team-verwalter-wirksam.md (train)
- **Clé / EIN** : `read_from["team:verwalter_wirksam"] = "an"`. Code : `komm_schalter_an('team:verwalter_wirksam')` (20261111423030 l.73, l.104 ; `->> clé = 'an'`) dans `team_gruppe_mitglieder_setzen` et `team_gruppe_verlassen` → concorde.
- **Migrations** : 20261111423030 posée prod oui (dépend de `team_gruppe_darf_verwalten`, 20261108260200, posée).
- **Banc AN** : src/__tests__/m2-s-komm/lot1-gruppen-pglite.test.js → code 0 (11 passed / 0 failed) @90577fdbdc
- **Droits** : aucun retrait de droit de profil : garde d'intégrité — un gestionnaire (`schreiben.chat_gruppen`) ne peut plus laisser une groupe sans Verwalter effectif (22023). Mitarbeiter : rien. | comptage : « aucun retrait » ; comptage préalable de la fiche (groupes déjà orphelins, > 0 → signaler à M2.s-komm) :
  ```sql
  select count(*) from public.team_gruppen g
   where not exists (select 1 from public.team_gruppen_mitglieder m
                      where m.gruppe = g.id and m.verwalter and m.ausgetreten_am is null
                        and public.team_gruppe_darf_verwalten(g.id, m.profil));
  ```
- **EIN** : fiche sans SQL (`setzeReadFrom("team:verwalter_wirksam", "an")`). (proposé, pas dans la fiche) :
  ```sql
  update public.app_config set value = value || '{"team:verwalter_wirksam": "an"}'::jsonb where key = 'read_from';
  ```
- **Retour** : fiche sans SQL (« Wert entfernen »). (proposé, pas dans la fiche) :
  ```sql
  update public.app_config set value = value - 'team:verwalter_wirksam' where key = 'read_from';
  ```
- **Preuve** : comptage d'orphelins ci-dessus (avant). (proposé, pas dans la fiche) :
  ```sql
  select value -> 'team:verwalter_wirksam' from public.app_config where key = 'read_from';
  ```
- **Verdict** : PRÊT — 423030 posée, banc 0, garde d'intégrité sans retrait de droit ; jouer avant le comptage des groupes orphelins (> 0 → M2.s-komm).

### 40 · `schreib_zeile.<d>` (6 domaines D5) — docs/schalter/umzug-u5.md
- **Clé / EIN** : `read_from["schreib_zeile.<d>"] = "ein"` pour d ∈ stammdaten, verwaltung, personalakte, qualis, fuhrpark, dispoprofile. La fiche et le code concordent (`schreib_zeile_an`, `schreibZeile`). Les règles serveur `trg_41_d5_regeln` (500200) ne jouent qu'à `ein`. **Déjà `ein` pour les 6 domaines dans l'instantané prod du 03.11.**
- **Migrations** : 20261031500000 posée prod oui ; 20261031500100 oui ; 20261031500200 oui ; KERN 20261031161100–161950 oui (toutes présentes sur le train et hors de la liste d'exclusion).
- **Banc AN** : src/__tests__/umzug-d5/d5-regeln-pglite.test.js → code 0 (20 passed / 0 failed) @90577fdbdc
- **Droits** : « Rechte: Es ändert sich nichts » (porte INVOKER, RLS de l'appelant). Le compte MA « en part » reste sur le chemin Eigen.  | comptage : aucun retrait
- **EIN** :
```sql
select public.kv_zeilen_rueckfuellen('<d>', true);
update public.app_config set value = value || '{"schreib_zeile.<d>": "ein"}'::jsonb where key = 'read_from';
```
- **Retour** :
```sql
update public.app_config set value = value - 'schreib_zeile.<d>' where key = 'read_from';
```
- **Preuve** :
```sql
select public.kv_zeilen_paritaet('<d>');   -- abweichend = 0, fehlen_in_zeilen = 0 (neue Einträge über die Tür), schalter = true
select public.kvs_<d>_paritaet();          -- fehlt = 0, abweichend = 0, fehler_24h = 0
```
- **Verdict** : PRÊT (déjà EIN) — migrations posées, banc 0, aucun retrait de droit ; selon l'instantané du 03.11 c'est déjà basculé : relire `read_from`, ne rien réécrire. Le Rückfüllen (reprise) n'est à jouer que pour une domaine qui serait absente.

### 41 · `schreib_zeile.<d>` (15 domaines D6) — docs/schalter/umzug-u6.md
- **Clé / EIN** : `read_from["schreib_zeile.<d>"] = "ein"` pour d ∈ bestaetigungen, bestaetigungen_v1, ist, anwesen, zeitbefunde, verf, elkontrolle, durchfuehrung, warueck, erinner, wa, psaq, hinweise, msgs, plan_index. La fiche et le code concordent. Au 03.11, les 14 premières sont à `ein` en prod. `plan_index` est mis à `ein` par la migration 20261103170100 (posée), qui allume aussi `kv_spiegel.plan_index`.
- **Migrations** : 20261031510000 posée prod oui ; KERN 20261031161100–161700 oui. Le tableau de M2 cite 20261031160000 : c'est une autre migration (`c15_direkt_anon_funktionen_zu`), posée mais sans rapport (la fiche dit que l'ancienne 160000 du KERN a été retirée).
- **Banc AN** : src/__tests__/umzug-u6/d6-zeilen-pglite.test.js → code 0 (193 passed / 0 failed ; 22 `it.fails` KERN_ROT comptés verts) @90577fdbdc. Autres bancs de la fiche : d6-ma-eigen-pglite → code 0 (6/0) ; d6-schreibstellen → code 0 (6/0).
- **Droits** : aucun changement (porte INVOKER, RLS ; MA « en part » sur le chemin Eigen).  | comptage : aucun retrait
- **EIN** :
```sql
select public.kv_zeilen_rueckfuellen('<domäne>', true);
update public.app_config set value = value || '{"schreib_zeile.<domäne>":"ein"}' where key = 'read_from';
```
- **Retour** :
```sql
update public.app_config set value = value - 'schreib_zeile.<domäne>' where key = 'read_from';
```
- **Preuve** :
```sql
select public.kv_zeilen_paritaet('<domäne>');   -- abweichend = 0, fehlen_in_zeilen = 0
select public.umzug_d6_vorschau() -> '<schlüssel>';   -- Spiegel fehlt = 0
```
- **Verdict** : PRÊT (déjà EIN) — migrations posées, bancs 0, aucun retrait ; tout est déjà à `ein` en prod (instantané du 03.11 + migration 170100). Vérification en lecture seulement.

### 42 · `schreib_zeile.<d>` (7 domaines « Zeile » D7) — docs/schalter/umzug-u7.md
- **Clé / EIN** : `read_from["schreib_zeile.<d>"] = "ein"` pour d ∈ ln, nachweis, lohnkosten, lohn, lohnabschluss, lohnfreigabe, lohnsonderfall. Les 9 domaines BLOB (antraege, sonstige_antraege, lnanfragen, lohnkonditionen, lohnexporte, lohnklaerung, azkkorrektur, azkeinstellungen, lohnkonfig) n'étaient pas inscrites : le commutateur restait sans effet. Depuis ZEILE-A (20261101565100, posée), toutes sauf azkeinstellungen sont inscrites avec une ligne gardienne. La fiche date d'avant et ne le dit pas. Au 03.11, les 7 domaines plus les domaines ZEILE-A sont à `ein` en prod.
- **Migrations** : 20261031520000 posée prod oui ; 20261031520100 oui ; KERN 20261031161100–161500 oui (le tableau de M2 cite aussi 161100/161500 : correct).
- **Banc AN** : src/__tests__/umzug-d7/d7-schreib-zeile-pglite.test.js → code 0 (78 passed / 0 failed) @90577fdbdc
- **Droits** : « Wer den Schlüssel heute nicht schreiben darf, schreibt auch keine Zeile » ; role_permissions, policies et grants intacts (banc hash des droits).  | comptage : aucun retrait
- **EIN** :
```sql
select public.kv_zeilen_rueckfuellen('<d>', true);
insert into public.app_config (key, value) values ('read_from', '{"schreib_zeile.<d>":"ein"}'::jsonb)
on conflict (key) do update set value = public.app_config.value || excluded.value;
select public.schreib_zeile_an('<d>');   -- erwartet: true
```
- **Retour** :
```sql
update public.app_config set value = value - 'schreib_zeile.<d>' where key = 'read_from';
select public.schreib_zeile_an('<d>');   -- erwartet: false
```
- **Preuve** :
```sql
select public.kv_zeilen_paritaet('<d>');           -- abweichend = 0, fehlen_in_zeilen = 0, zeilen = kv_eintraege
select public.kv_spiegel_angleichen('<d>', false);  -- Spiegel weiter 0
```
- **Verdict** : PRÊT (déjà EIN) — migrations posées, banc 0, aucun retrait ; déjà `ein` en prod au 03.11. Vérification en lecture seulement.

### 43 · `schreib_zeile.<d>` (domaines D8 Betrieb) — docs/schalter/umzug-u8.md
- **Clé / EIN** : `read_from["schreib_zeile.<d>"] = "ein"` pour d ∈ unterkunft, unterkunft_elmarke, unterkunft_entscheidungen, unterkunft_vertraege, unterkunft_zahlungen, unterkunft_zuordnungen, fahrgemeinschaft, fahrgemeinschaften, fahrgemeinschaft_vorschlaege, fahrgemeinschaft_probleme, fahrgemeinschaft_papierkorb, koordination, notation, dokumentationen, dokumentregister_zeiger, datencenter, rechnreg, rechnungzuordnung, smart_bilanz. Les domaines « (a) ganzer Wert » (unterkunft_regeln, unterkunft_entscheidung_regeln, fahrgemeinschaft_regeln, planungsfaelle) et bareme, sentinelle, dokumentregister ont été inscrites depuis par ZEILE-A. Toutes sont à `ein` en prod au 03.11.
- **Migrations** : 20261031530000 posée prod oui ; KERN 20261031161100–161700 oui.
- **Banc AN** : src/__tests__/umzug-u8/u8-zeilen-pglite.test.js → code 0 (128 passed / 0 failed) @90577fdbdc. Autres bancs de la fiche : u8-write-skew-pglite → code 0 (36/0) ; u8-fg-vorschlaege-stand-pglite → code 0 (6/0) ; u8-ma-eigen-pglite → code 0 (13/0).
- **Droits** : « Rechte, RLS, Policies: unverändert ».  | comptage : aucun retrait
- **EIN** :
```sql
select public.kv_zeilen_rueckfuellen('<d>', true);
update public.app_config set value = value || '{"schreib_zeile.<d>": "ein"}'::jsonb where key = 'read_from';
```
- **Retour** :
```sql
update public.app_config set value = value - 'schreib_zeile.<d>' where key = 'read_from';
```
- **Preuve** :
```sql
select public.kv_zeilen_paritaet('<d>');   -- abweichend = 0, fehlen_in_zeilen = 0, zeilen = kv_eintraege
select public.kv_spiegel_angleichen('<d>', false);
```
- **Verdict** : PRÊT (déjà EIN) — migrations posées, bancs 0, aucun retrait ; déjà `ein` en prod au 03.11. La condition « toutes les sessions ≥ r363.6 » est dépassée (le train est bien plus récent). Vérification en lecture seulement.

### 44 · `unterkunft:monat_garde` — docs/schalter/unterkunft-monat-garde.md
- **Clé / EIN** : `read_from["unterkunft:monat_garde"] = "an"`. La fiche et le code concordent : `unterkunft_monat_garde_an()` (20261111421600:48) vaut `->> 'unterkunft:monat_garde' = 'an'`, le trigger `trg_17_unterkunft_monat_garde` est sur `app_state`. Clé absente de l'instantané du 03.11, donc AUS.
- **Migrations** : 20261111421600 posée prod oui. Elle dépend de `lohnmonat_geschlossen` (20261107152900, posée oui).
- **Banc AN** : src/__tests__/m2-s-chantier/unterkunft-monat-garde-pglite.test.js → code 0 (6 passed / 0 failed) @90577fdbdc
- **Droits** : retrait ciblé. Selon la migration, à EIN « nimmt den 6 Schreibern des Wohnens das Ändern von Geld und Daten eines geschlossenen Monats ausserhalb der App-Wege (die App verweigert es schon) » (42501). Le statut « In Klärung », les mois ouverts et service_role restent permis. Décision de Wilfrid : ordre du 11.11 14:05Z « tous les interrupteurs doivent être activés » ; délégation du 11.11 ~03:15Z (PROTOCOLE §5 : « Ce qui RÉDUIT ce qu'un profil voit ou peut faire … se livre derrière un interrupteur AUS ; A le bascule après preuve »).  | comptage (proposé, pas dans la fiche) : entrées des mois clos qui deviennent intouchables au serveur
```sql
select s.key, count(*) as eintraege_geschlossener_monat
  from public.app_state s
 cross join lateral jsonb_array_elements(coalesce(s.value::jsonb -> (case when s.key = 'state:unterkunft_zahlungen' then 'zahlungen' else 'entscheidungen' end), '[]'::jsonb)) e
 where s.key in ('state:unterkunft_zahlungen', 'state:unterkunft_entscheidungen')
   and jsonb_typeof(e) = 'object'
   and public.lohnmonat_geschlossen(left(coalesce(e ->> (case when s.key = 'state:unterkunft_zahlungen' then 'monat' else 'von' end), ''), 7), '')
 group by s.key;
```
  La fiche donne seulement ce contrôle préalable :
```sql
select key, value::jsonb -> '2026-10' ->> 'status' from public.app_state where key = 'state:monatsabschluss';
```
- **EIN** :
```sql
update public.app_config set value = value || '{"unterkunft:monat_garde": "an"}'::jsonb where key = 'read_from';
```
- **Retour** :
```sql
update public.app_config set value = value - 'unterkunft:monat_garde' where key = 'read_from';
```
- **Preuve** : la fiche n'a pas de requête après. Elle prévoit un essai en app sur staging (« In Klärung » passe ; saisir ou corriger est refusé). Proposé, pas dans la fiche :
```sql
select value ->> 'unterkunft:monat_garde' as wert, public.unterkunft_monat_garde_an() as an from public.app_config where key = 'read_from';
```
- **Verdict** : PRÊT-DROITS — migration posée, banc 0, retrait ciblé (6 profils d'écriture Wohnen, mois clos) couvert par l'ordre de Wilfrid du 11.11 14:05Z et sa délégation de ~03:15Z ; A joue le comptage avant.

### 45 · `verlauf:kv` — docs/schalter/verlauf-nur-insert.md
- **Clé / EIN** : `read_from["verlauf:kv"] = "aus"`. Ici **« EIN » veut dire la valeur `"aus"`**, et elle n'agit que si `read_from.verlauf = "dual"`. Code : `verlaufKvAus()` (backendFlag.js:293) vaut `modusFuer("verlauf") === "dual" && konfig["verlauf:kv"] === "aus"`, utilisé par verlauf.js:1716 et verlaufTabelle.js:249. Le tableau de M2 (« verlauf:kv, verlauf ») mélange la clé et sa condition. **Instantané prod du 03.11 : `verlauf` = `tables` ET `verlauf:kv` = `aus`.** La valeur est donc déjà posée, mais sans effet sous `tables`, ce qui est voulu : la fiche vise `tables` comme état final.
- **Migrations** : la fiche n'en cite aucune (interrupteur d'app). La table et `verlauf_anhaengen` viennent de 20261031161400 (posée oui). 20261105030100 (borne de `verlauf_anhaengen` à +5 min) est **NON posée** (elle est sur le train, mais exclue). Elle ne conditionne pas cet interrupteur.
- **Banc AN** : src/__tests__/k4/eventlog-kollision-last-pglite.test.js → code 0 (2 passed / 0 failed) @90577fdbdc
- **Droits** : « Rechte ändern sich nicht. Daten werden nicht umgeschrieben. »  | comptage : aucun retrait
- **EIN** :
```sql
update public.app_config
   set value = jsonb_set(value, '{verlauf:kv}', '"aus"')
 where key = 'read_from' and value ->> 'verlauf' = 'dual';
```
  Sous `verlauf = tables` (prod au 03.11), cette requête touche 0 ligne.
- **Retour** :
```sql
update public.app_config set value = value - 'verlauf:kv' where key = 'read_from';
```
- **Preuve** : la fiche le dit en prose. Les deux requêtes de lecture citées dans la fiche :
```sql
select tag, n from kv_kollision_zaehler where schluessel_gefaltet like 'state:eventlog%' order by tag desc limit 5;
select count(*) from event_log where aktion = 'ausstand_automatisch_zusammengefuehrt' and am > now() - interval '1 hour';
```
- **Verdict** : PRÊT (déjà posé) — banc 0, aucun retrait ; `aus` est déjà en prod et sans effet puisque `verlauf = tables`. Rien à basculer. Ne pas le retirer, sinon un retour à `dual` relancerait l'écriture KV.

### 46 · `vertrag_komma` — docs/schalter/vertrag-komma.md (train)
- **Clé / EIN** : PAS dans app_config : variable de build `VITE_VERTRAG_KOMMA=an` (src/lib/vertrag.js ; banc : `vertragKommaSetzen(true)`).
- **Migrations** : aucune.
- **Banc AN** : src/__tests__/mod-lib-1111/k7-k8-vertrag-unterweisung.test.js → code 0 (8 passed) @90577fdbdc
- **Droits** : aucun droit ; change un CALCUL DE PAIE (Soll, congés, AZK) là où un texte à virgule est stocké. | comptage avant (fiche : nombre de `urlaubTage` et `vertragStunden` stockés comme textes à virgule) — requête à écrire sur le KV, non fournie par la fiche.
- **EIN** : Vercel → Environment Variables → `VITE_VERTRAG_KOMMA=an` → redéployer.
- **Retour** : supprimer la variable (ou `aus`) → redéployer.
- **Preuve** : comptage ci-dessus (0 → bascule sans effet).
- **Verdict** : RUNBOOK — redéploiement, calcul de paie ; comptage prod à faire d'abord (requête à écrire).

### 47 · `lies_zeile.<d>` — docs/schalter/zeile-lesen.md
- **Clé / EIN** : `read_from["lies_zeile.<d>"] = "ein"`, effectif seulement avec `schreib_zeile.<d> = "ein"`. Serveur : `lies_zeile_an` (20261101570000:72-74). Client : `liesZeile` (backendFlag.js:326). La fiche et le code concordent. d ∈ fuelreq, fuelwk, tankbelegzuordnung, ln, chat, plus bestaetigungen (migration 20261103120800). dokumente, notifv2 et praesenz sont laissées AUS par la fiche ; dokumente a ensuite été mis à `ein` par 20261103171200 si la parité était 0. **Instantané prod du 03.11 : les 6 domaines sont `ein`.** Le chat n'est plus « nicht_angemeldet » : ZEILE-A (565100) l'a inscrit.
- **Migrations** : 20261101570000 posée prod oui ; 20261103120800 oui (et 20261103120910, forme incrémentale, oui).
- **Banc AN** : src/__tests__/zeile-b/lies-zeile-pglite.test.js → code 0 (36 passed / 0 failed) @90577fdbdc
- **Droits** : « Es ändert sich nichts » (`app_state_lesbar` par clé ; le MA lit sa part). Décision de Wilfrid citée dans la fiche : « Inhaber, 01.11. ~01:55 Paris » : « ils doivent basculer..je tai dit que tout doit avoir leur ligne..plus rien ds les block ».  | comptage : aucun retrait
- **EIN** :
```sql
update public.app_config set value = value || '{"lies_zeile.<d>": "ein"}'::jsonb where key = 'read_from';
select public.kv_zeilen_form_rueckfuellen('<d>');   -- {form: n, unlesbar: 0}
```
- **Retour** :
```sql
update public.app_config set value = value - 'lies_zeile.<d>' where key = 'read_from';
```
- **Preuve** :
```sql
select public.kv_zeilen_paritaet('<d>');   -- abweichend = 0, fehlen_in_zeilen = 0, schalter = true   (avant)
select public.kv_zeilen_lese_paritaet('<d>');
-- gleich = schluessel, abweichend = 0, form_fehlt = 0, unlesbar = 0 ; bytes_kv / bytes_zeilen zum Vergleich
```
- **Verdict** : PRÊT (déjà EIN) — migrations posées, banc 0, aucun retrait ; les 6 domaines de la fiche sont déjà à `ein` en prod (03.11). Vérifier `kv_zeilen_lese_paritaet` ; « Blob aus » reste ouvert et hors de cet interrupteur.

### 48 · `kvs:dokumente` = `tables` (runbook) — docs/schalter/d2-runbook.md
- **Clé / EIN** : `read_from["kvs:dokumente"] = "tables"` (en passant par `dual`). Serveur : 20261031021000:58 `->> 'kvs:dokumente'`. Côté client : listenLeser.js lit les têtes en `tables`. M2 indique « kvs:dokumente, verlauf » ; `verlauf` n'est qu'un renvoi de la fiche (« ne pas basculer le même jour »), ce n'est pas une clé. Prod : absent (kv) au 03.11 et au 06.11 (LENTEUR.md : « D2 non basculé »).
- **Migrations** : 20261031021000 posée prod oui (`dokumente_koepfe_stand_lesen` est déjà en prod, lu par le menu).
- **Banc AN** : src/__tests__/schalter/d2-umgeher.test.jsx → code 0 (12 passed / 0 failed) @90577fdbdc. M2 l'a dit « hors train » parce qu'il cherchait `.test.js` alors que le fichier est en `.jsx`.
- **Droits** : « Rechte ändern sich nicht » ; seule la lecture change, les écritures (`ablage.js`, CAS) jamais.  | comptage : aucun retrait
- **EIN** : la fiche n'a pas de SQL. Elle passe par `node scripts/w4/lese-schalter.mjs schalten --dom dokumente --modus dual|tables --ref <Ref> --ja`. **Divergence : ce script REFUSE `dokumente`.** `bedingungen()` (lese-schalter.mjs:91) bloque toute domaine `!leseOffen`, et src/data/kvLeseQuellen.js:45-46 met `dokumente.sperre` = « Wert zu groß … ». Le KIT du coordinateur (docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/LENTEUR-KIT-D2.md §2) le confirme et donne le SQL du script, sans `:seit` :
```sql
insert into public.app_config (key, value) values ('read_from', jsonb_build_object('kvs:dokumente', 'tables'))
  on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value
  returning value ->> 'kvs:dokumente' as r;   -- attendu : tables
```
- **Retour** : la fiche donne un script (même refus improbable, le retour `kv` est toujours permis). SQL du KIT §4 :
```sql
update public.app_config set value = value - 'kvs:dokumente' - 'kvs:dokumente:seit'
 where key = 'read_from' returning value ->> 'kvs:dokumente' as r;   -- attendu : null (= kv)
```
- **Preuve** : la fiche passe par des scripts (`d2-pruefen.mjs --nur-lesen-prod`, `lese-schalter.mjs status`). SQL du KIT §1 et §3 :
```sql
select (select value ->> 'kvs:dokumente' from public.app_config where key = 'read_from') as mode,
       public.kv_spiegel_an('dokumente') as spiegel_an,
       public.ext28_dokumente_spiegel_grund('state:dokumente') as grund,
       public.ext28_dokumente_lesemodus() as modus_serveur;
select count(*) as spiegel_fehler from public.kv_spiegel_fehler e
 where e.domaene in ('dokumente', 'lese_dokumente') and e.schluessel = 'state:dokumente'
   and e.am > coalesce((select q.quittiert_am from public.kv_lese_quellen q where q.domaene = 'dokumente'), '-infinity'::timestamptz);
-- après 5 min :
select public.ext28_dokumente_lesemodus() as modus_serveur, public.ext28_dokumente_spiegel_grund('state:dokumente') as grund;
select count(*) as abweichungen_1h from public.kv_lese_abweichungen where domaene = 'dokumente' and am > now() - interval '1 hour';
```
- **Verdict** : RUNBOOK — migration posée, banc 0, aucun retrait. Mais la fiche impose `dual` puis staging, au moins un jour de maintien, un retest sur 16 rôles et une fenêtre calme en prod, et sa commande est refusée par le verrou du script. Il faut suivre le KIT LENTEUR-KIT-D2 (SQL direct), contrôles §1 b/c d'abord.

### 49 · `kvs:dokumente` = `tables` — docs/schalter/d2.md
- **Clé / EIN** : la même que le n° 48 (`read_from["kvs:dokumente"] = "tables"`). d2.md est la fiche de fond, d2-runbook.md le mode d'emploi. Prod : kv (absent).
- **Migrations** : 20261031021000 posée prod oui.
- **Banc AN** : src/__tests__/schalter/d2-leser-ansichten.test.jsx → code 0 (14 passed / 0 failed) ; src/__tests__/schalter/d2-leser-paritaet.test.js → code 0 (6 passed / 0 failed) ; src/__tests__/schalter/d2-kopf-wache.test.js → code 0 (3 passed / 0 failed) @90577fdbdc. M2 marquait d2-leser-ansichten « hors train » : il est présent, en `.jsx`.
- **Droits** : « Rechte ändern sich nicht. role_permissions, rechte_katalog und die Policies bleiben unberührt. »  | comptage : aucun retrait
- **EIN** : la fiche n'a pas de SQL. Elle utilise `node scripts/w4/lese-schalter.mjs schalten --dom dokumente --modus tables --ref <ref> --ja`, refusé par le verrou `dokumente.sperre` (voir n° 48). SQL : celui du KIT, au n° 48.
- **Retour** : la fiche n'a pas de SQL (`lese-schalter.mjs … --modus kv`). SQL : celui du KIT, au n° 48.
- **Preuve** : par scripts dans la fiche ; SQL du KIT au n° 48.
- **Verdict** : RUNBOOK — même interrupteur et même procédure que le n° 48 (dual, staging, retest, fenêtre) ; à traiter en un seul geste avec le n° 48.

### 50 · `datei_kopf` — docs/schalter/datei-kopf.md
- **Clé / EIN** : `read_from["datei_kopf"] = "ein"`. La fiche et le code concordent : 20261111106100:88 `coalesce(->> 'datei_kopf', '') = 'ein'`. Absent de l'instantané du 03.11, donc AUS. M2 marque « runbook oui » : le nachziehen est déjà dans la migration 106200, ce n'est pas un geste de reprise.
- **Migrations** : 20261111106100 posée prod oui ; 20261111106200 oui.
- **Banc AN** : src/__tests__/lot-f-lesen-1111/datei-kopf-pglite.test.js → code 0 (5 passed / 0 failed) ; datei-meta-client.test.js → code 0 (4 passed / 0 failed) @90577fdbdc
- **Droits** : « Die Rechte ändern sich in keinem Fall » (la ligne est lue d'abord sous la RLS de l'appelant).  | comptage : aucun retrait
- **EIN** :
```sql
update public.app_config set value = value || '{"datei_kopf": "ein"}'::jsonb where key = 'read_from';
```
- **Retour** :
```sql
update public.app_config set value = value - 'datei_kopf' where key = 'read_from';
```
- **Preuve** :
```sql
select public.app_state_datei_kopf_nachziehen(null);   -- {gesetzt, unlesbar, offen} ; offen = unlesbar erwartet
select s.key
  from public.app_state s
  join public.app_state_datei_kopf k on k.key = s.key and k.version is not distinct from s.version
       and k.am is not distinct from s.updated_at and k.laenge = octet_length(s.value)
 cross join lateral public.audit_g6_datei_kopf(s.value) j
 where s.key like 'file:%' and s.value is not null
   and (k.objekt is distinct from (jsonb_typeof(j.wert) = 'object')
        or (k.objekt and (k.name, k.typ, k.groesse, k.sha256) is distinct from (j.wert ->> 'name', j.wert ->> 'type', j.laenge, j.wert ->> 'sha256')));
```
  Le premier appel ÉCRIT : il fait le nachziehen (rattrapage) des têtes manquantes. A le joue en service_role ; ce n'est pas une lecture pure.
- **Verdict** : PRÊT — migrations posées, bancs 0, aucun retrait, pas de reprise (le nachziehen est déjà dans 106200) ; l'ordre de la fiche est staging puis prod.

### 51 · `dokumente:cas` = `fiche` — docs/schalter/dokumente-cas-fiche-runbook.md
- **Clé / EIN** : `read_from["dokumente:cas"] = "fiche"`. La valeur EIN est **`fiche`**, pas `ein` ni `an`. Code : 20261031022000:59 `->> 'dokumente:cas' = 'fiche'`. **La fiche dit « an seit 30.10.2026 11:45Z auf Staging und Prod (Inhaber-OK) », et l'instantané du 03.11 montre `dokumente:cas = fiche`.**
- **Migrations** : 20261031022000 posée prod oui.
- **Banc AN** : la fiche n'en cite aucun (le tableau de M2 met « — »). Le banc du lot présent sur le train, src/__tests__/ext28/d2-cas-je-fiche-pglite.test.js, donne code 0 (12 passed / 0 failed) @90577fdbdc.
- **Droits** : « Kein Recht ändert sich. »  | comptage : aucun retrait
- **EIN** : fiche sans SQL d'EIN (déjà posé). Proposé, pas dans la fiche :
```sql
update public.app_config set value = value || '{"dokumente:cas": "fiche"}'::jsonb where key = 'read_from';
```
- **Retour** :
```sql
update public.app_config set value = value - 'dokumente:cas' where key = 'read_from';
select public.ext28_dokumente_cas_modus();   -- erwartet: schluessel
```
- **Preuve** : la fiche la donne en prose (`kv_kollision_zaehler` state:dokumente, `kv_spiegel_fehler` vide). Proposé :
```sql
select public.ext28_dokumente_cas_modus();   -- attendu : fiche
```
- **Verdict** : PRÊT (déjà EIN) — migration posée, aucun retrait, banc du lot 0 ; déjà basculé le 30.10 avec l'OK du propriétaire (confirmé au 03.11). Rien à faire sauf vérifier `ext28_dokumente_cas_modus()` = `fiche`.

### 52 · `edge_backfill_streng` — docs/schalter/edge-backfill-streng.md
- **Clé / EIN** : **ligne propre `app_config` key = `edge_backfill_streng`**, valeur `"ein"`. Ce n'est pas `read_from` : le tableau de M2 (« kraftstoff, ln ») confond la clé avec les conditions des phases 2, 5 et 6. Code : supabase/functions/backfill/index.ts:200 lit `app_config.edge_backfill_streng`. `backfillStreng()` (l.135-137) accepte `true`, `"true"`, `"an"`, `"ein"`, `"on"` et `"1"`. La fiche et le code concordent.
- **Migrations** : aucune. Le prérequis est la fonction Edge `backfill` v14 (`stats.version: 14`, index.ts:246), présente sur le train. Son déploiement en prod n'est pas une migration : A doit le vérifier (`{"phase":1,"trocken":true}` → `stats.version = 14`).
- **Banc AN** : src/__tests__/m2-s-edge/backfill.test.js → code 0 (11 passed / 0 failed) @90577fdbdc
- **Droits** : retrait ciblé. À EIN, les comptes `sonder.vollzugriff` + role `disposition` (« Geschäftsführung / Administrator ») perdent `{"loeschen": true}` (409) et l'écriture des `ma_konto_bewegungen` en phase 2. Les phases 2/5/6 sont sautées hors `kraftstoff`/`ln` = `kv`. La fiche dit : « Es zu verbieten nimmt der Geschäftsführung / dem Administrator eine Geste » et « Umlegen darf nur A (Delegation vom 11.11) ». Décision de Wilfrid : ordre du 11.11 14:05Z + délégation du 11.11 ~03:15Z (PROTOCOLE §5).  | comptage (proposé, pas dans la fiche) :
```sql
select count(*) as konten_mit_backfill
  from public.profiles p
 where p.aktiv is not false and p.role = 'disposition'
   and public.hat_recht_fuer(p.id, 'sonder.vollzugriff');
```
- **EIN** :
```sql
insert into public.app_config (key, value) values ('edge_backfill_streng', '"ein"'::jsonb)
on conflict (key) do update set value = excluded.value;
```
- **Retour** :
```sql
update public.app_config set value = '"aus"'::jsonb where key = 'edge_backfill_streng';
```
- **Preuve** : la fiche passe par des appels HTTP (`{"phase":1,"trocken":true}` → `stats.streng: true` ; `{"phase":1,"loeschen":true}` → 409 `streng_kein_loeschen`). SQL proposé :
```sql
select value from public.app_config where key = 'edge_backfill_streng';   -- attendu : "ein"
```
- **Verdict** : PRÊT-DROITS — pas de migration, banc 0, retrait ciblé (un geste ôté aux comptes vollzugriff) couvert par l'ordre de Wilfrid du 11.11 14:05Z et sa délégation de ~03:15Z ; condition : backfill v14 déployée en prod.

### 53 · `e42_40` (app_state_c15_schalter) — docs/schalter/konto-gueltig.md
- **Clé / EIN** : **ce n'est pas `app_config`**. C'est `public.app_state_c15_schalter` : `tuer = 'e42_40'`, `scharf = true`. Code : `konto_gueltig()` (424000:44) et `konto_vor_anfrage()` (424100:30) via `c15_tuer_zu('e42_40')`. La fiche et le code concordent.
- **Migrations** : 20261111424000 posée prod **NON** (présente sur le train coord/train-ecrans-5 mais exclue ; ajoutée par le commit 5256fa1881 « m2/s-droits: WIP — migrations 424000/424100 non jouees, POINT D'ARRET », aussi sur origin/m2/mig32-pret-1111 et origin/m2/schalter-an-1111) ; 20261111424100 posée prod **NON** (mêmes branches). Sans 424000, la ligne `e42_40`, la policy `konto_gueltig_sperre` et `konto_gueltig()` n'existent pas en prod.
- **Banc AN** : src/__tests__/m2-s-droits/s-droits-01-konto-gueltig-pglite.test.js → code 0 (7 passed / 0 failed) @90577fdbdc
- **Droits** : retrait LARGE. Une policy RESTRICTIVE est posée sur 262 tables, plus `storage.objects`, plus `pgrst.db_pre_request`. Effet : tout compte `authenticated` désactivé ou sans ligne `profiles` perd tout accès serveur (il lisait 39 clés KV et appelait 29 RPC ; le compte sans profil écrivait aussi 37 clés). La fiche exige que les deux comptes aillent dans un message à Wilfrid (« Un compte sans profil peut être un compte technique ; à vérifier avant EIN »). La délégation du 11.11 est citée.  | comptage (fiche) :
```sql
select count(*) filter (where p.aktiv is false) as desactives,
       (select count(*) from auth.users u where not exists (select 1 from public.profiles p2 where p2.id = u.id)) as sans_profil
  from public.profiles p;
```
- **EIN** :
```sql
update public.app_state_c15_schalter set scharf = true where tuer = 'e42_40';
```
- **Retour** :
```sql
update public.app_state_c15_schalter set scharf = false where tuer = 'e42_40';
```
  Retrait complet (fiche) :
```sql
select public.konto_gueltig_sperre_setzen(false);
alter role authenticator reset pgrst.db_pre_request; notify pgrst, 'reload config';
```
- **Preuve** : le comptage ci-dessus, avant. Après, la fiche demande une vérification à la main (un compte actif Dispo et un compte MA : l'app s'ouvre, le plan se lit, une écriture passe). SQL proposé :
```sql
select tuer, scharf from public.app_state_c15_schalter where tuer = 'e42_40';
```
- **Verdict** : BLOQUÉ — migrations 424000/424100 non posées en prod ; de plus, le retrait est large (tous les comptes inactifs ou sans profil, 262 tables, pre-request global). Il faudra un RUNBOOK et le comptage transmis à Wilfrid après la pose.

### 54 · `material:rueckgabe_nachholen` — docs/schalter/material-rueckgabe-runbook.md
- **Clé / EIN** : `read_from["material:rueckgabe_nachholen"] = "an"` (exactement `"an"` ; `"ein"` n'allume rien). Code : `schalterAn(NACHHOLEN_SCHALTER)` (rueckgabeTuer.js:256 → backendFlag.js:169 `=== "an"`). La fiche et le code concordent. **Instantané prod du 03.11 : déjà `an`.**
- **Migrations** : 20261031151000 posée prod oui ; 151100 oui ; 151200 oui ; 151300 oui ; 151400 oui. La fiche exige les cinq ; M2 n'en citait que trois.
- **Banc AN** : src/__tests__/k1/material-rueckgabe-einreichen-pglite.test.js → code 0 (16 passed / 0 failed) ; k1/material-rueckgabe-grenzen-pglite.test.js → code 0 (20 passed / 0 failed) ; k1/material-rueckgabe-ausstand-pglite.test.js → code 0 (9 passed / 0 failed) @90577fdbdc
- **Droits** : aucun retrait. AN rattrape les retours que le MA avait parqués, par la porte étroite (idempotente par `id`). Les bornes serveur (151400) jouent sans l'interrupteur.  | comptage : aucun retrait
- **EIN** :
```sql
update public.app_config
   set value = coalesce(value, '{}'::jsonb) || '{"material:rueckgabe_nachholen":"an"}'::jsonb
 where key = 'read_from';
```
- **Retour** :
```sql
update public.app_config set value = value - 'material:rueckgabe_nachholen' where key = 'read_from';
```
- **Preuve** :
```sql
select value -> 'material:rueckgabe_nachholen' from public.app_config where key = 'read_from';
```
- **Verdict** : PRÊT (déjà EIN) — migrations posées, bancs 0, aucun retrait ; déjà `an` en prod au 03.11. Vérification seulement.

### 55 · `schreib_zeile.<d>` (KERN, toutes domaines) — docs/schalter/umzug-kern.md
- **Clé / EIN** : `read_from["schreib_zeile.<domäne>"] = "ein"`, pour chaque domaine inscrite dans `kv_zeilen_domaenen`. `schreib_zeile_an` (161100:62) vaut `= 'ein'`. C'est la fiche centrale des n° 40 à 43 et 56. Au 03.11, 118 domaines sont à `ein` en prod.
- **Migrations** : 20261031161100 oui ; 161200 oui ; 161300 oui ; 161400 oui ; 161500 oui ; 161600 oui ; 161700 oui ; 161800 oui ; 161900 oui ; 161950 oui (toutes posées prod).
- **Banc AN** : la fiche n'en cite aucun (M2 met « — »). Bancs KERN du train : src/__tests__/umzug/kern-schreib-zeile-pglite.test.js → code 0 (38 passed / 0 failed) ; umzug/kern-muster-schutz-pglite.test.js → code 0 (7 passed / 0 failed) @90577fdbdc
- **Droits** : aucun (porte INVOKER ; les fiches de lot le confirment).  | comptage : aucun retrait
- **EIN** : la fiche n'a pas de SQL d'EIN (elle renvoie aux fiches de lot). Contrôle préalable de la fiche, à rendre vide :
```sql
select domaene from public.kv_zeilen_domaenen where not public.kv_zeilen_muster_gueltig(muster);
```
  Forme standard (proposé, pas dans la fiche) :
```sql
update public.app_config set value = value || '{"schreib_zeile.<d>": "ein"}'::jsonb where key = 'read_from';
```
- **Retour** : la fiche n'a pas de bloc SQL (« `schreib_zeile.<domäne>` aus `read_from` entfernen »). Forme standard :
```sql
update public.app_config set value = value - 'schreib_zeile.<d>' where key = 'read_from';
```
- **Preuve** : la fiche en prose (`kv_lese_paritaet` = 0 et `system.ausstand_*` = 0 ; `kv_zeilen_paritaet` n'est qu'indicatif). Les requêtes de la fiche :
```sql
select public.kv_zeilen_rueckfuellen('<domäne>', false);
select public.kv_zeilen_paritaet('<domäne>');
```
- **Verdict** : PRÊT (déjà EIN) — migrations KERN posées, bancs KERN 0, aucun retrait ; c'est la fiche-mère, sans bascule propre, et ses domaines sont déjà `ein` en prod. Le Rückfüllen se fait en propriétaire (Management-API), pas en service_role.

### 56 · `schreib_zeile.<d>` (D9 Rest + ZEILE-A + plan_week/plan_index) — docs/schalter/umzug-u9.md
- **Clé / EIN** : `read_from["schreib_zeile.<d>"] = "ein"` pour :
  - les 24 domaines D9 : dispomsgs, baustellenfotos, dateien_status, dateien_archiv, dokumentation_regeln, kundenkataloge, qm_freigaben, nachfassen, anschlag_lesungen, brett, brettack, ketten, lehren, steuerfaelle, distanzmatrix, aufgabenerinnerung, aufgabenerinnerung_zurueck, bueroabschluss, buerokonfig, monatsabschluss, showroom, abschluss, app_ui, erloeszuordnung ;
  - la porte index : fileindex, chatindex ;
  - les 17 de ZEILE-A + dokumentkatalog, baustellenfotos_papierkorb ;
  - `plan_week` (effectif seulement si `read_from.planung = tables`).

  M2 note « schreib_zeile.plan_week, planung » : `planung` est une condition, pas la clé. **`plan_week` et `plan_index` sont mis à `ein` par les migrations 20261103170000:152 et 20261103170100:64 (posées). Les autres sont `ein` en prod au 03.11** (`planung` = `tables`).
- **Migrations** : 20261031540000 oui ; 540100 oui ; 540200 oui ; 540300 oui ; 20261101565000 oui ; 20261101565100 oui ; 20261103170000 oui ; 20261103170100 oui ; 20261103170200 oui (toutes posées prod).
- **Banc AN** : src/__tests__/umzug/d9-plan-week-pglite.test.js → code 0 (14 passed / 0 failed) ; src/__tests__/umzug/d9-pglite.test.js → **code 1 (17 passed / 1 failed)** @90577fdbdc. Autres bancs de la fiche : umzug/zeile-a-pglite → code 0 (11/0) ; lot-a-planung/zwei-planer-pglite → code 0 (10/0).
  - Cause du rouge : « N4 Lese-Policy rest_kv_eintraege_lesen ». Le banc attend une seule policy sur `rest_kv_eintraege` et en voit deux ; la seconde est `{cmd: ALL, qual: (SELECT konto_gueltig())}`, c'est-à-dire la policy `konto_gueltig_sperre` de **20261111424000, NON posée en prod**. Le rouge vient donc du train, qui contient une migration non jouée, pas d'un défaut de D9.
  - Ce n'est pas le flottement K2 que décrit la fiche.
  - Le banc devra être mis à jour quand 424000 sera posée.
- **Droits** : aucun (porte INVOKER ; la Teilsicht reçoit `aus` (`eigen`)). Décision de Wilfrid citée dans la fiche (ZEILE-A) : « Inhaber-Weisung vom 01.11. gegen 01:55 Paris » : « ils doivent basculer..je tai dit que tout doit avoir leur ligne..plus rien ds les block ».  | comptage : aucun retrait
- **EIN** :
```sql
select public.kv_zeilen_rueckfuellen('<d>', true);   -- bzw. d9_index_paritaet('<k>', true)
update public.app_config set value = value || '{"schreib_zeile.<d>": "ein"}' where key = 'read_from';
```
- **Retour** :
```sql
update public.app_config set value = value - 'schreib_zeile.<d>' where key = 'read_from';
```
- **Preuve** :
```sql
select public.kv_zeilen_paritaet('<d>');
select public.d9_index_paritaet('<k>', false);
select public.kvs_plan_paritaet(), public.kvs_plan_index_paritaet();
select count(*) from public.plan_week_kopie_ersetzt;
```
- **Verdict** : BLOQUÉ (banc d9-pglite code 1) — à la lettre de la règle. Le rouge vient de 424000, non posée et présente sur le train ; en prod, l'interrupteur est déjà `ein` (03.11 + migrations LOT A). Rien à basculer. Il faut ou bien un banc rejoué sans 424000, ou bien accepter cette cause nommée.

---

## Annexe B — clés sans fiche (tableau de M2, annexe B)

Verdict commun : **BLOQUÉ — pas de fiche** (pas de SQL de retour ni de banc AN désigné). Aucune bascule avant une fiche. Certaines sont peut-être déjà posées (photo prod du 03.11) : A relit read_from.

- `abwesenheit:selbstrueckzug` - `akten_zeilen_setzen` - `archive_auf_abruf` - `bestaetigung:erinnerung_ep_server` - `bestaetigung:erinnerung_server` - `c15:e23` - `chat:bilanz` - `dateien_file` - `dateien_foto` - `dokumente:blob` - `dokumente:fristen_server` - `dokumente:koepfe` - `dokumente:ma_direkt` - `dokumente_zeilen_setzen` - `dossiers:cas` - `dossiers_zeilen_setzen` - `e16` - `e16_01` - `e18` - `e19` - `e20` - `e21` - `e22_12` - `e22_14` - `jahr` - `kvs:baustellenfotos` - `kvs:baustellenfotos_papierkorb` - `kvs:dateien_archiv` - `kvs:dateien_status` - `kvs:datencenter` - `kvs:dokumentation_regeln` - `kvs:dokumentkatalog` - `kvs:fileindex` - `kvs:ln_postfach` - `kvs:lohnsaetze` - `kvs:material` - `kvs:monatsabschluss` - `kvs:tankbelegzuordnung` - `ln:unterschrift_server` - `lohn:sammelruecknahme` - `material:baustellen_qr` - `material:schreib_zeile` - `notation:vorschlag_null_weglassen` - `notifications:kv` - `papierkorb:leeren_sicherung` - `push:abo_erinnerung` - `schreib_zeile.akten` - `schreib_zeile.dokumente` - `schreib_zeile.dossiers` - `schreib_zeile.eventlog` - `schreib_zeile.fuelreq` - `schreib_zeile.fuelwk` - `schreib_zeile.kaskade_journal` - `schreib_zeile.lohnsaetze` - `schreib_zeile.notifv2` - `schreib_zeile.praesenz` - `schreib_zeile.tankbelegzuordnung` - `tuer_nachtschicht_ende` - `unterkunft:fristen_server` - `unterweisung:fristen_server` - `verlauf_marke` - `verlauf_nutzung`
