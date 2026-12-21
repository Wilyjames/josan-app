# Interrupteur `planung:lokaler_flag_nur_ohne_team` (M2, 12.11.2026 — bascule : A)

Branche `m2/fix-plansperre-client-2-1111`. Client seulement, aucune migration.
Code : `src/data/repositories/planung.js` (l.98 `planungBackend`, l.159 `planungBackendBereit`, fonction
`lokalerFlagNurOhneTeam` en fin de fichier). Bancs : `src/__tests__/m2-plansperre-client-2-1111/`.

## Le problème

Le drapeau local de recette `localStorage["v2:read_from"]` (`FLAG_KEY`) prime aujourd'hui sur la décision
d'équipe (`app_config.read_from.planung`, « tables » en prod), même en mode équipe. Un poste qui l'a gardé à
« kv » ou « dual » écrit la semaine au KV (`plan:week:<tag>`) au lieu des tables.

Avec le serveur Plansperre (`20261111429900` + `20261111429950`, interrupteur `plan.sperre_serveur = "ein"`),
une semaine **absente des tables** écrite au KV avec un homme gesperrt est refusée (42501 `nicht_planbar`).
Ce poste ne peut alors plus enregistrer cette semaine, et l'écriture reste retenue dans sa file hors ligne.

## L'interrupteur

- `app_config.read_from["planung:lokaler_flag_nur_ohne_team"] = "ein"` (valeur exacte) → **EIN**.
- Absent, toute autre valeur (`"an"`, `"EIN"`, `true`…), carte jamais lue → **AUS** (Standard, la prod mot pour mot).
- Le client lit la dernière carte que `backendFlag.js` a lue (`konfigZuletzt`). Il ne lance **aucune** lecture
  de plus et n'attend rien : sous AUS, ni requête ni délai en plus.

## Ce que EIN change

- **En mode équipe** (navigateur connecté au serveur), hors DÉMO : le drapeau local est **ignoré** ; la
  semaine se lit et s'écrit selon la décision d'équipe (`read_from.planung`, sinon le défaut d'équipe « tables »).
- **Hors mode équipe** (poste sans serveur, bancs) et en **DÉMO** : rien ne change, quelle que soit la valeur.
- Le drapeau local n'est **pas effacé** : il reste dans le navigateur, sans effet tant que EIN vaut.
- Limite connue : tant que la carte n'a jamais été lue dans l'onglet (les premières secondes d'un démarrage),
  le drapeau local prime encore, comme sous AUS.

## Qui perd quoi

- Perd : un poste en mode équipe qui garde `v2:read_from` = « kv », « dual » ou « tables » contraire à la
  décision d'équipe. Il perd sa surcharge locale : il lit et écrit comme toute l'équipe (aujourd'hui : les tables).
  C'est une recette terminée (voir `purgeRezeptFlag` dans `backendFlag.js`) ; personne ne doit en dépendre.
- Ne perd rien : tous les autres postes (pas de drapeau local), la DÉMO, les postes hors mode équipe.
- Aucun droit n'est retiré, aucune donnée n'est réécrite.

## Comptage avant EIN (lecture seule, pour A)

Le serveur ne voit pas le `localStorage` des postes. On compte la trace qu'ils laissent : les semaines
écrites **au KV seul** (absentes des tables) ces 14 derniers jours. Sous `read_from.planung = "tables"`,
le chemin normal écrit d'abord les tables ; une semaine avec des Kästen qui n'existe qu'au KV vient d'un
poste en « kv » (ou d'une écriture directe). C'est une borne haute (une semaine vide de Schicht peut aussi
y figurer).

```sql
-- LECTURE SEULE
select count(*)::int as wochen_nur_kv, max(a.updated_at) as zuletzt
  from public.app_state a
 where a.key like 'plan:week:%'
   and a.updated_at >= now() - interval '14 days'
   and a.value ~ '^\s*\{'
   and jsonb_typeof(a.value::jsonb -> 'blocks') = 'array'
   and jsonb_array_length(a.value::jsonb -> 'blocks') > 0
   and not exists (select 1 from public.plan_wochen w
                    where w.tag = substr(a.key, 11) and w.deleted_at is null);
```

Le banc PGlite `kv-nicht-planbar-bout-en-bout-pglite.test.js` exécute cette requête mot pour mot.
`0` → EIN ne change rien de visible. `> 0` → ces semaines viennent probablement d'un poste à drapeau local.

## Allumer / revenir

```sql
-- EIN
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"planung:lokaler_flag_nur_ohne_team":"ein"}'::jsonb where key = 'read_from';
-- AUS (retour arrière) : la clé tombe
update public.app_config set value = value - 'planung:lokaler_flag_nur_ohne_team' where key = 'read_from';
```

Le client relit la carte toutes les 5 minutes, sans redéploiement. Au retour, le drapeau local reprend la
main sur ce poste (il n'a pas été effacé). Retirer **la clé** (pas toute la ligne `read_from`) : une ligne
absente garde la dernière carte lue.

## Va avec (sans interrupteur)

Le refus `nicht_planbar` de la **voie KV** est maintenant reconnu (F2) : même phrase que la voie des tables
(`PLAN_TABELLEN_REFUS.nicht_planbar`), code `nicht_planbar`, `erneut: false`, jamais rejoué en boucle.
Dans `src/supabase.js` (l.1061), un refus `nicht_planbar` ne passe plus par le repli « part »
(`teilRueckfall`), qui répondait « n'a pas de part » et effaçait le motif. Sous `plan.sperre_serveur` AUS, le
serveur n'envoie jamais ce motif : rien ne change.

## Ordre

1. Serveur `20261111429900` + `20261111429950` posés (A).
2. Comptage ci-dessus (lecture seule).
3. EIN de cet interrupteur, puis `plan.sperre_serveur = "ein"` — ou les deux ensemble.
