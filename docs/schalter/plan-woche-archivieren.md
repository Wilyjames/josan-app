# Schalter `plan.woche_archivieren` (M2.chef-serveur-2, 12.11.2026 — décision du propriétaire, option B du rendu 2vip)

## Worum es geht
La semaine `28.08-03.09.56` a été créée en 2056 par erreur (faute de frappe sur l'année, borne client
`JAHR_MAX = 2099`). Elle est vide en prod (0 Kasten, 0 Schicht). L'app n'avait AUCUN geste d'archivage :
`plan_wochen.deleted_at` existait, rien ne l'écrivait ; un `deleted_at` posé à la main était annulé (la
semaine revenait par `plan:index`, par la copie KV `plan:week:<tag>` et par `plan_woche_schreiben`, qui
retrouvait la ligne par son tag). Cette fiche ouvre un vrai geste : `plan_woche_archivieren(p_tag)`,
réservé à l'Admin, sans aucun DELETE.

## Schalter
- `app_config.read_from["plan.woche_archivieren"] = "ein"` → EIN (serveur ET client lisent la même valeur).
- absent / `aus` / toute autre valeur (`EIN`, `true`…) → AUS (Standard) : la prod mot pour mot. La RPC existe
  mais répond `{ok:false, grund:"aus", meldung:"Archivierung ist ausgeschaltet"}` et n'écrit rien ;
  `plan_woche_schreiben` se comporte comme avant ; le client ne fait aucune requête de plus.

## Ce que EIN change
Serveur — migration `supabase/migrations/20261111429970_plan_woche_archivieren.sql` (numéro provisoire,
demandé à A.mig ; un renommage du fichier suffit) :
- `public.plan_woche_archivieren(p_tag text) → jsonb` — SECURITY DEFINER, `search_path = public, pg_temp`,
  execute à `authenticated` et `service_role` seulement (pas `anon`, pas `public`).
  - **Juge = le DROIT `plan.archivieren`** (réécriture 12.11, proposition d'A.chef-uniques ; plus de nom de
    rôle dans le code, banc `rechte/rollen-inventar-wache`) : `public.authorize('plan.archivieren')`
    (`role_permissions` du rôle de `auth.uid()`, même mécanisme que les autres portes à droit), sinon **42501**
    « Recht plan.archivieren fehlt ». La migration sème le droit pour **administrator SEUL** (profil Dispo
    `master`) : ligne `rechte_katalog` (sonder, Planung, standard {master}, unentziehbar {master}) puis
    `role_permissions (administrator, plan.archivieren)` — idempotent, semence seulement si aucun rôle ne le
    porte. La Geschäftsführung (`chefin`) n'a PAS ce droit (réglable dans l'écran « Rechte »).
    Catalogue client `src/lib/rechteKatalog.js` : PATCH à A.chef-lib
    (`arch-patches/rechte-katalog-plan-archivieren.diff`).
  - Refus nommés, rien n'est écrit : `woche_fehlt` (pas de ligne `plan_wochen` pour ce tag),
    `schon_archiviert`, `woche_nicht_leer` (un Kasten, une Schicht ou une copie KV avec des Kästen),
    `aus` (Schalter). Tag vide : 22023.
  - Effets : `plan_wochen.deleted_at = now()` (l'audit du dépôt `trg_99_audit` écrit `plan_wochen.update`) ;
    le tag quitte `app_state 'plan:index'` par **la même CAS que `plan_index_setzen`** (ligne verrouillée,
    liste filtrée dans son ordre, `version = v_db + 1 where version = v_db`, exception si rien n'est écrit) ;
    le miroir `plan_kv_index` suit par `trg_95` (comme pour `plan_index_setzen`) ;
    `log_event('plan_woche.archiviert', 'plan_wochen', <id>, {tag, deleted_at, index_entfernt,
    index_version, kv_schluessel, kv_bleibt})` (akteur = `auth.uid()`, aucun nom).
  - **Aucun DELETE** : la ligne `plan_wochen` reste, la clé `plan:week:<tag>` reste.
  - Réponse : `{ok:true, tag, deleted_at, index_entfernt, index_version}`.
- `plan_woche_schreiben` (greffe, marque `/* 20261111429970`) : sous EIN, un compte qui a `plan.write`
  reçoit `{ok:false, code:"woche_archiviert", kaesten:[], tag}` pour une semaine archivée.
  `plan_woche_schreiben_zeile` et `audit_b_plan_woche_eine_spalte` passent par elle.

Client — `src/data/repositories/planung.js` (l.643, appels l.545, 893, 902, 1154, 1159, 1314, 1316) :
- `listWeeks` retire une semaine dont la ligne `plan_wochen` porte `deleted_at`, même si `plan:index` la porte ;
- `readWeek` / `wochenLesen` ne retombent plus sur la copie KV pour elle (→ `null`) ;
- `writeIndex` (appelé par `persistAll`, App.jsx:2286) ne la remet pas dans `plan:index` ;
- le refus `woche_archiviert` se dit « Diese Woche ist archiviert und kann nicht mehr geschrieben werden. »
- AUS, DÉMO, hors équipe : rien ne change.

## Qui gagne / perd quoi (`supabase/baseline/rollenrechte-produktion.json`)
- `administrator` (porteur semé de `plan.archivieren`) : gagne le geste « archiver une semaine vide ».
  Tout rôle à qui le propriétaire donnerait `plan.archivieren` dans l'écran « Rechte » le gagnerait aussi.
- Rôles avec `plan.write` (administrator, einsatzleiter, fuhrpark, geschaeftsfuehrung, kraftstoff,
  ln_manager, materialwirtschaft, teamleiter) : perdent l'écriture d'une semaine **archivée** (refus nommé),
  rien d'autre.
- Tous les lecteurs du plan : ne voient plus une semaine archivée dans la liste des semaines.
- Personne d'autre ; aucune donnée n'est effacée.

## Allumer (A, après pose de la migration ET du client planung.js)
```sql
update public.app_config set value = value || '{"plan.woche_archivieren": "ein"}' where key = 'read_from';
```
(le client relit la carte toutes les 5 minutes).

## Commande EXACTE à lancer après la pose et EIN
```sql
select public.plan_woche_archivieren('28.08-03.09.56');
```
**Sous un rôle qui porte `plan.archivieren`** (semé : `administrator`). Le juge exige que `auth.uid()` soit
le compte d'un profil dont le rôle a ce droit dans `role_permissions` (dans l'app : profil Dispo `master`).
Commande inchangée. Deux façons :
1. **Session Admin de l'app** (préférée) : connecté avec le compte Admin, bouton « Woche archivieren » (PATCH
   App.jsx, s'il est posé) ou, depuis la console du navigateur de cette session, l'appel RPC
   `plan_woche_archivieren` avec `{p_tag: "28.08-03.09.56"}`.
2. **SQL avec les claims Admin** (éditeur SQL, une seule transaction) — `<ADMIN_UUID>` = `profiles.id` d'un
   compte `drole = 'master'` actif :
   ```sql
   begin;
   select set_config('request.jwt.claims', '{"sub":"<ADMIN_UUID>","role":"authenticated"}', true);
   set local role authenticated;
   select public.plan_woche_archivieren('28.08-03.09.56');
   commit;
   ```
   Sans claims (rôle `postgres` nu), `auth.uid()` est nul → 42501 « Recht plan.archivieren fehlt ».
Réponse attendue : `{"ok": true, "tag": "28.08-03.09.56", "deleted_at": "…", "index_entfernt": true, "index_version": <n+1>}`.

## Contrôle (les 2 SELECT du rendu 2vip, lecture seule)
```sql
select tag, monday, deleted_at, (kopf is not null) as hat_kopf, version,
    (select count(*) from public.plan_bloecke b where b.woche_id = w.id) as kaesten,
    (select count(*) from public.schichten s where s.woche_id = w.id) as schichten
  from public.plan_wochen w where w.tag = '28.08-03.09.56';
select key, length(value) as laenge, (value::jsonb -> 'blocks') as blocks from public.app_state where key = 'plan:week:28.08-03.09.56'
  union all select 'plan:index enthält 28.08-03.09.56', null, to_jsonb((value::jsonb) ? '28.08-03.09.56') from public.app_state where key = 'plan:index';
```
Attendu après le geste : 1 ligne, **`deleted_at` posé**, kaesten 0, schichten 0 ; clé KV présente (blocks `[]`) ;
**« enthält » = `false`**.

## Retour AUS
```sql
update public.app_config set value = value - 'plan.woche_archivieren' where key = 'read_from';
```
La RPC refuse de nouveau, l'écrivain redevient celui d'aujourd'hui. Une semaine déjà archivée reste hors de
`plan:index` (le client AUS liste `plan:index` ∪ `plan_wochen` sans `deleted_at` : elle n'y revient pas) ;
pour la rendre, voir ci-dessous.

## Rollback d'une semaine archivée (sans DELETE)
```sql
update public.plan_wochen set deleted_at = null where tag = '28.08-03.09.56';
-- le tag revient dans plan:index par la même CAS (plan_index_setzen, INVOKER, Schalter
-- schreib_zeile.plan_index = ein en prod) — sous une session qui a les droits de plan:index :
select public.plan_index_setzen('["28.08-03.09.56"]'::jsonb, null);
```
Le miroir `plan_kv_index` suit par `trg_95`. Rollback complet du code (y compris le droit : `delete from role_permissions / rechte_katalog where … = 'plan.archivieren'`) : voir l'en-tête de la migration.

## Bancs
- `src/__tests__/zero-plan-woche-archiv-1112/plan-woche-archivieren-pglite.test.js` (toutes les migrations,
  vrai client planung.js sur PGlite) : ⓪ rouge prod (la semaine revient), ① AUS, ② sans le droit (GF, anon, sans compte) 42501
  puis Admin (droit semé), ③ listWeeks / readWeek / wochenLesen / persistAll / écrivain, ④ refus nommés, ⑤ cette requête
  de contrôle, ⑥ rejeu, ⑦ ce rollback.
- `src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js` (ligne `ausstehend` « 20261111429970 »).
