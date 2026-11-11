# Dossier des interrupteurs — 11.11 (A.schalter)

Lecture seule ; rien basculé. Base : origin/coord/train-ecrans-5 @90577fdbdc (bancs rejoués là). Posée prod = fichier sur le train ET version hors ausstehend (030100, 109000, 420400, 421500, 423210, 424000, 424100) ; absente du train (train 32b, m2/mig32-pret-1111…) = non posée. Les comptages prod sont donnés en SELECT à jouer par A : la lecture prod a été refusée à cette fenêtre.

Décision citée pour PRÊT-DROITS : ordre de Wilfrid 11.11 14:05Z « tous les interrupteurs doivent être activés » + délégation 11.11 ~03:15Z (PROTOCOLE §5/§7).

EN COURS : lignes 24–56 (hors 31, 38, 46) et annexe B.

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
| 28 | `material_tagesnachricht_schreibrecht` | PRÊT-DROITS |
| 31 | `pflichten:umfang0_ohne_plakette` | PRÊT |
| 38 | `suche:antraege_nur_antr` | PRÊT-DROITS |
| 46 | `vertrag_komma` | RUNBOOK |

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

### 46 · `vertrag_komma` — docs/schalter/vertrag-komma.md (train)
- **Clé / EIN** : PAS dans app_config : variable de build `VITE_VERTRAG_KOMMA=an` (src/lib/vertrag.js ; banc : `vertragKommaSetzen(true)`).
- **Migrations** : aucune.
- **Banc AN** : src/__tests__/mod-lib-1111/k7-k8-vertrag-unterweisung.test.js → code 0 (8 passed) @90577fdbdc
- **Droits** : aucun droit ; change un CALCUL DE PAIE (Soll, congés, AZK) là où un texte à virgule est stocké. | comptage avant (fiche : nombre de `urlaubTage` et `vertragStunden` stockés comme textes à virgule) — requête à écrire sur le KV, non fournie par la fiche.
- **EIN** : Vercel → Environment Variables → `VITE_VERTRAG_KOMMA=an` → redéployer.
- **Retour** : supprimer la variable (ou `aus`) → redéployer.
- **Preuve** : comptage ci-dessus (0 → bascule sans effet).
- **Verdict** : RUNBOOK — redéploiement, calcul de paie ; comptage prod à faire d'abord (requête à écrire).
