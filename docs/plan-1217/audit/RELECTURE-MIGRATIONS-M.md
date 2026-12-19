# Relecture SQL des migrations de la pose m (lot F45, C2-RELECTURE-MIGRATIONS-M)

Compte 2, 18.12.2026. Relu sur `origin/reprise/pose-1218-m` @ `cea0b203ea`. Les migrations sont identiques à `2a5c88e806`, la première version lue : entre les deux, seul le registre a été régénéré.
Branche du banc : `reprise/c2-relecture-migrations-m-1219`.
Banc : `src/__tests__/c2-relecture-m/relecture-migrations-m-pglite.test.js`.

**Périmètre.** Ce lot relit la **sécurité et l'exploitation**, points (a) à (i). La logique métier est relue par F40 (C2-RELECTURE-C1-POSE-M), qui prouve trois points : le motif « grund », R10 schicht_offen au-delà de 12 Std., et L2 avec 2 titulaires. Ces trois points ne sont pas refaits ici.
**Paie.** Aucun fichier de paie n'a été ouvert. Aucune des 9 migrations ne touche une table de paie : les mots « lohn » qu'elles contiennent sont des **filtres d'exclusion**, comme 490000:64/81/170, 510000:34-46 et 540000:27.
**Aucune migration n'est modifiée ou ajoutée.** Les correctifs reviennent au compte 1.

## Tableau

Légende : OK = conforme ; BUG = prouvé par le banc ; n.a. = sans objet ; « rem. » = remarque sans bug prouvé.

| Migration | (a) SECDEF + search_path | (b) grants | (c) read_from / portes | (d) inverse | (e) NACH | (f) classe | (g) ETAT-CIBLE | (h) idempotence / ordre | (i) RLS / MA / paie-motif |
|---|---|---|---|---|---|---|---|---|---|
| 20261218490000_v2_entscheidungsdossier | OK : `''` partout (l.22, 87, 101, 145, 191, 211) | OK : clé et aides révoquées à public/anon/authenticated ; 4 RPC → authenticated + service_role (l.223-230) | OK : `v2_dossier_an` (55000) avant `zwilling_regler_garde` (existante, non redéfinie) | OK : 8 fonctions retirées ; la table et la ligne de classe restent (« nie löschen ») | OK | OK : `betrieb` (l.55) ; werksreset gère la FK vers `zwilling_auftraege` par tours | OK : `concept:v2_dossier_1218` → 490000 | OK : `if not exists` / `or replace` ; FK `zwilling_auftraege` (17.12) déjà posée | OK : RLS sans politique, table révoquée (l.48-49) ; MA → 42501 (banc). `grund` libre : **vu aussi par F40** |
| 20261218500000_v2_ereignisse_r10 | OK `''` (l.36, 43) | OK : service_role seul (l.39-40, 172-173) | OK : clé AUS → `{aus:true}`, rien lu | OK : job + 2 fonctions ; les faits restent | OK | n.a. (aucune table) | OK | OK : job retiré puis reposé ; **BUG B1** (exploitation) l.66 et l.110 | OK : aucun nom, aucun maId, aucune paie |
| 20261218510000_v2_buero_offen | OK `''` (l.16, 23) | OK : clé → service_role ; RPC → authenticated (l.51-52) | OK : `v2_zwilling_echt_an` puis `zwilling_buero_garde` (existante) | OK : 2 fonctions, toutes deux nées ici | OK | n.a. | OK | OK | OK : bureau seulement (MA → 42501, banc) ; profil `lohn` et faits `lohn` filtrés ; libellé du catalogue seulement |
| 20261218520000_v2_erinnerung_sofort_l3 | OK, rem. : l.33 `search_path = public, pg_temp` au lieu de `''` (non détournable : public sans CREATE pour authenticated/anon, banc (a) ; tout est qualifié `public.`) | OK : la fonction du déclencheur est révoquée partout (l.93) | OK | OK : déclencheur + 2 fonctions | OK | n.a. | OK | OK : `drop trigger if exists` puis `create` | OK : retire des cloches seulement, n'écrit rien d'autre |
| 20261218525000_v2_befund_l2 | OK `''` (l.35, 42) | OK : service_role seul (l.38-39, 112-113) | OK : `tagesbericht_traeger_am` lue, pas redéfinie | OK, rem. : refuse le retour (55000) s'il existe des faits `funktion`. Rien n'est effacé, mais l'inverse est bloqué une fois la clé allumée | OK | n.a. | OK | OK : la contrainte est retirée puis reposée, avec la liste de 20261213730000 plus `funktion` ; **BUG B2** (exploitation) l.60 | OK : réf. md5, aucun maId |
| 20261218530000_vernetzung_folgen_deutsch | n.a. | n.a. | n.a. | OK : UPDATE miroir, ligne par ligne, gardé par l'ancien texte | OK | n.a. | n.a. (aucune clé) | OK : rejouable (garde sur le texte) | n.a. |
| 20261218531000_v2_klassen_nachtrag | n.a. | n.a. | n.a. | OK : `select 1` (rien effacé ; lignes de catalogue) | OK | OK : `v2_signal_marken`, `zwilling_melde_puls` → `betrieb` | n.a. | OK : `on conflict do nothing` | n.a. |
| 20261218540000_v2_dossier_wohnort | OK : pas SECDEF, `''` (l.16) | OK : révoquée (l.31) ; l'ACL est gardée par `or replace` | OK : `v2audit:g6_wohnort_1218` ; clé AUS = corps de 490000 | OK : remet le corps de 490000 (immutable) | OK | n.a. | OK | OK : `or replace`, `immutable` → `stable` (elle lit la clé) | OK |
| 20261218540100_v2_dossier_messung | OK `''` (l.18, 50, 57, 88) | OK : clé révoquée ; 2 RPC → authenticated (l.100-103) | OK : `v2_dossier_messung_an` (inclut `v2_dossier_an`) puis `zwilling_regler_garde` | OK : 4 fonctions ; la table reste | OK | OK : `betrieb` (l.44) ; FK vers `zwilling_entscheidungen`, que werksreset gère par tours | OK : `v2audit:g3_messung_1218` → 540100 | OK : dépend de 490000 (FK, `v2_dossier_an`) ; ordre respecté | OK : RLS sans politique (l.36-37) ; MA → 42501 (banc) |

Les fiches `docs/schalter/*.md` des 7 clés existent. Les 9 migrations sont dans la liste `NACH` de `vertretung-pglite.test.js`, et ce banc contrôle leur ordre trié.

## Bugs CONFIRMÉS (2, exploitation, gravité moyenne)

### B1 · 20261218500000_v2_ereignisse_r10.sql:66 (et :110)
- **Constat.** La date est filtrée par la regex `^\d{4}-\d{2}-\d{2}`, puis convertie par `::timestamptz` **hors** de tout bloc `exception`. Une valeur comme `datum: "2026-02-30"` dans `state:fuhrpark.ereignisse` passe la regex, puis fait échouer le cast. C'est **tout** le tick qui s'arrête alors, avec l'erreur `22008`. Plus aucun fait panne, material_defekt, schicht_offen ni schicht_ende n'est écrit, toutes les 15 min, tant que la donnée reste. Même cas l.110 pour `bewegungen[].ts` (`^\d{4}-\d{2}-\d{2}T`).
- **Banc.** `B1 · 20261218500000:66 …` est en `it.fails`. Son témoin, avec une date valide, est vert. Version rouge : `it(` au lieu de `it.fails(` ; le résultat reçu est `"22008"`.
- **Correctif proposé** (nouvelle migration du compte 1, `or replace` de `v2_ereignisse_r10_ticken`) : une conversion qui ne lève jamais d'erreur.
```sql
create or replace function public.v2_ts_oder_null(p text)
returns timestamptz language plpgsql immutable set search_path = '' as $$
begin
  return p::timestamptz;
exception when others then
  return null;
end $$;
revoke all on function public.v2_ts_oder_null(text) from public, anon, authenticated;
-- dans v2_ereignisse_r10_ticken :
--   l.66  max(public.v2_ts_oder_null(coalesce(e ->> 'createdAt', e ->> 'datum'))) seit
--   l.109-110  and public.v2_ts_oder_null(b ->> 'ts') > p_jetzt - interval '7 days'
```

### B2 · 20261218525000_v2_befund_l2.sql:60
- **Constat.** Pour `split_part(n.quelle_id, ':', 3)`, la regex `^\d{4}-\d{2}-\d{2}$` est suivie d'un `::date`. Une cloche `fahrt-fahrer-fehlt:<maId>:2026-02-30` fait échouer **tout** le tick L2 avec `22008`. Plus aucun fait fahrer_fehlt, unterkunft_weg, lv_knapp ni verantwortlich_fehlt n'est écrit.
- **Banc.** `B2 · 20261218525000:60 …` est en `it.fails`. Son témoin est vert. Version rouge : `it(` ; le résultat reçu est `"22008"`.
- **Correctif proposé** (`or replace` de `v2_befund_l2_ticken`) :
```sql
create or replace function public.v2_datum_oder_null(p text)
returns date language plpgsql immutable set search_path = '' as $$
begin
  return p::date;
exception when others then
  return null;
end $$;
revoke all on function public.v2_datum_oder_null(text) from public, anon, authenticated;
-- l.60 : public.v2_datum_oder_null(split_part(n.quelle_id, ':', 3)) frist
```
Ces deux aides sont à ajouter à l'inverse, à NACH, et aussi à l'ETAT-CIBLE si une clé est lue (ici, aucune).

## ÉCARTÉS (non prouvés)
1. **Catalogue « lohn » dans `zwilling_buero_offen_lesen`** (510000:44-46). Aucune ligne du catalogue n'a `domaene = 'lohn'`, et chaque ligne de paie porte le profil `lohn`, donc elle est filtrée (sondé en pglite). Un fait dont `inhaber` est NULL est exclu, parce que `not (NULL)` donne NULL.
2. **`search_path = public, pg_temp` détournable** (520000:33). `public` ne donne pas CREATE à authenticated ni à anon (banc (a)). Tous les objets sont qualifiés `public.` ; les fonctions du système sont résolues dans pg_catalog, qui est implicite et passe en premier. C'est une remarque de forme : il vaudrait mieux `''`.
3. **Rollback 490000 hors ordre** : si on le joue avant 540100, `v2_dossier_messung_an` perd `v2_dossier_an`. Le retour se joue dans l'ordre inverse : ce n'est pas un bug.
4. **Rollback 525000 bloqué** dès qu'il existe des faits `funktion`. C'est un choix voulu (aucune donnée effacée). C'est noté en remarque.
5. **`grund` libre** (490000:40, 201) : il relève de F40 (logique) et y est **vu aussi**.

## Contrôles
- Le banc est lancé seul, `--maxWorkers=1`. En UTC : 6 passed, 2 expected fail. En Europe/Berlin : 6 passed, 2 expected fail. `grep -E 'failed|skipped|:: *$'` est vide dans les deux cas.
- Version rouge (`it.fails` → `it`) : 2 failed, reçu `"22008"` les deux fois.
