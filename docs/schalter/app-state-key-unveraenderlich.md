# Interrupteur `read_from["app_state.key_unveraenderlich"] = "ein"` (M2.chef-serveur-2, AUS-01)

11.11.2026. Migration `20261111429000_m2_app_state_key_unveraenderlich.sql`.
Banc : `src/__tests__/m2-audit-serveur/aus-01-schluessel-umbenennen-pglite.test.js` (24 tests ; reprend les 4 cas
du banc rouge de l'audit `aus-01-schluessel-umbenennen.rouge.test.js`).
Rapport : `docs/AUDIT-1111/serveur.md` (branche m2/audit-serveur-1111), ligne AUS-01 (MAJEURE).
État : **AUS partout** (aucune entrée). La migration posée seule ne change rien.

## La faute
La policy UPDATE `app_state_aendern` juge la clé avant et après, jamais le **changement** de la colonne `key`.
Un profil Dispo qui écrit `state:dokumente` et une clé absente fait
`update app_state set key = 'plan:week:2099-01-05' where key = 'state:dokumente'` : le domaine disparaît.
C'est un DELETE déguisé (aucune policy DELETE), sans Papierkorb ni notbremse (gardes `UPDATE OF value`).
Seules la session MA et la Lohnklärung refusaient.

## Ce que l'interrupteur change
Déclencheur `trg_000_app_state_key_unveraenderlich` (BEFORE UPDATE OF key, ligne ; premier des `trg_*` en ordre C).
À EIN : `new.key is distinct from old.key` **et** `current_user = 'authenticated'` → 42501
« app_state : la clé ne se renomme pas ». La ligne reste sous son nom.

Critère de session : `current_user` dans une fonction **SECURITY INVOKER**.
- navigateur (PostgREST, `set role authenticated`) : `authenticated` → refusé ;
- RPC SECURITY DEFINER (propriétaire postgres) : le déclencheur hérite de `postgres` → passe ;
- `service_role` (edge, tâches), migrations : passent.
Le claim JWT (`auth.role()`) ne convient pas : il reste `authenticated` dans une RPC DEFINER.
L'interrupteur est lu par `app_state_key_unveraenderlich_ein()` (DEFINER), seulement quand la clé change.

## Qui perd quoi
**Personne de légitime.** Recensement (11.11.2026) : aucune migration ni RPC ne fait `update app_state set key`
(la seule mention, 20260924070000 l.47, est un commentaire de la garde Lohnklärung) ; dans `src/`, `supabase/functions`
et `scripts/`, aucun `.update({ key … })` sur app_state. L'upsert de `src/supabase.js` (`upsert({ key, value, updated_at })`)
récrit `key = excluded.key` — même valeur, `is distinct from` faux : il passe (banc).
Le compte MA reste refusé (42501) ; à EIN le message est celui de trg_000 (qui passe avant la garde MA).

## Allumer
```sql
update public.app_config set value = value || '{"app_state.key_unveraenderlich": "ein"}'::jsonb where key = 'read_from';
select public.app_state_key_unveraenderlich_ein();   -- attendu : true
```
Ordre : migration staging → migration prod → interrupteur staging → observation → interrupteur prod.

## Observer
Erreurs 42501 « la clé ne se renomme pas » dans les journaux PostgREST : attendu 0 (aucun chemin client ne renomme).

## Retour arrière
```sql
update public.app_config set value = value - 'app_state.key_unveraenderlich' where key = 'read_from';
select public.app_state_key_unveraenderlich_ein();   -- attendu : false
```
Immédiat, sans deploy. Retrait complet (rarement utile ; dans cet ordre, le jumeau de sonde dépend de la fonction) :
```sql
drop trigger if exists trg_000_app_state_key_unveraenderlich on public.app_state;
select public.dokumente_probe_wachen_angleichen();
drop function if exists public.app_state_key_unveraenderlich();
drop function if exists public.app_state_key_unveraenderlich_ein();
```

## Bancs touchés
- `hygiene-base/c-eventlog` ⑤ : app_state 76 → 77 déclencheurs, trg_000 nommé.
- `w2/m02` : écarts nommés dans `supabase/baseline/manifest-abweichungen.json` → `ausstehend["20261111429000"]`.
