# Dossier des interrupteurs — 11.11 (A.schalter)

Lecture seule ; rien basculé. Base : origin/coord/train-ecrans-5 @90577fdbdc. Posée prod = sur le train ET hors ausstehend (030100, 109000, 420400, 421500, 423210, 424000, 424100). Comptages prod : requêtes SELECT à jouer par A (lecture prod refusée à cette fenêtre).

EN COURS : lignes 7–15, 18–19, 21–22, 24–27, 29–30, 32–37, 39–56 et annexe B à venir.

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
