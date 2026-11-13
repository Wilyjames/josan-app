# Interrupteur `read_from["dokumente:archiv_ohne_warten"] = "an"` (M2, 12.11.2026)

Migration `20261112431220_m2_dokument_version_archivieren_ohne_warten.sql`.
Banc : `src/__tests__/m2-dok-archiv-1112/dok-archiv-ohne-warten-pglite.test.js`.
État : **AUS partout** (aucune entrée). La migration posée seule ne change rien : la branche AUS
est le corps de `20261103171100` mot pour mot (banc ④).

## Pourquoi
Prod : `POST /rpc/dokument_version_archivieren` 305 appels, moyenne 4 349 ms, max 7 994 ms, un 57014
(statement timeout 8 s). Mesure PGlite (1,9 Mo incompressible) : la compressibilité n'y est pour rien,
le coût suit le **nombre de fiches** (720 fiches ≈ 0,55 s ; 5 000 fiches ≈ 2,65 s). Ce qui pèse :
le trigger `trg_97_dokumente_kopf_stand` (≈ 56 %) et le plan `dokumente_vorversionen_plan` lu deux fois (≈ 32 %).
S'y ajoutent, sous AUS, l'attente du verrou de ligne (le cron `dokumente_blob_nachziehen` à :00, les
écritures chaque minute) et, quand le blob est `veraltet`, un nachzug complet DANS la geste.

## Ce que l'interrupteur change (une seule fonction, même signature, mêmes droits)
1. Après les gardes : `for update nowait` sur la ligne `app_state(p_key)`. Si une autre transaction la tient
   (55P03) : `{ok:false, grund:'beschaeftigt'}` tout de suite, sans erreur, au lieu d'attendre jusqu'au 57014.
2. Blob `veraltet` : `{ok:false, grund:'nachzug_ausstehend'}`, sans `dokumente_vor_ganzer_geste` ni nachzug.
   Le cron de :00 rattrape. La garde 42501 de `dokumente_vor_ganzer_geste` est reprise telle quelle.
3. Le plan est lu **une fois** (CTE) pour la fiche visée et pour le test « unlesbar ».

Inchangé : 42501, 22023, kollision, fiche_fehlt, gehalten, unlesbare_fiche, insert `dokumente_versionen`,
réécriture, `set_config`, résultat. Aucun DELETE, aucun grant, aucun trigger, aucune donnée.

Côté client : `beschaeftigt` et `nachzug_ausstehend` sont des refus doux (`ok:false`) ; le client
réessaie plus tard, comme pour `kollision`.

## Allumer
```sql
update public.app_config set value = value || '{"dokumente:archiv_ohne_warten": "an"}'::jsonb where key = 'read_from';
```
Ordre : migration staging → migration prod → interrupteur staging → observation → interrupteur prod.

## Observer (lecture seule)
- durée moyenne / max de `POST /rpc/dokument_version_archivieren` : doit baisser, plus de 57014 ;
- part des réponses `beschaeftigt` / `nachzug_ausstehend` : brève, retombe après :00.

## Diagnostic d'un 500 sur /rpc/dokument_version_archivieren (lecture seule, A seul)
Le 500 de PostgREST sur cette RPC est le 57014 connu si la durée max touche 8 s :
```sql
select left(query, 80) q, calls, round(mean_exec_time) moy_ms, round(max_exec_time) max_ms
  from pg_stat_statements
 where query ilike '%dokument_version_archivieren%' or query ilike '%dokumente_vor_ganzer_geste%'
 order by max_exec_time desc limit 10;
```
pg_stat_statements ne garde pas le code. Le code est dans les logs Postgres, autour de l'heure du 500 :
« canceling statement due to statement timeout » (57014).

## Preuve des profils : AN = AUS (banc `dok-archiv-profile-an-gleich-aus-pglite`, 19/19)
Droits de production, la même geste sous AUS et sous AN : même résultat et même état final pour chaque compte.
Personne ne gagne ni ne perd le geste.

| Archive (AUS = AN) | Refus 42501 (AUS = AN) |
|---|---|
| master, chefin, teamleiter, einsatzleiter, lohn, kraftstoff, fuhrpark, verwaltung, lnb | unterkunft, fahrgemeinschaft, statistiker, projektmanager, material, qm, mitarbeiter, anon |

AN ajoute seulement deux refus doux (`ok:false`, rien d'écrit) : `beschaeftigt` (ligne verrouillée par une
autre transaction) et `nachzug_ausstehend` (blob `veraltet`, rattrapé par le cron de :00).

## Staging (A seul), puis prod
1. Sonde avant, en lecture seule. Toutes les réponses doivent être vraies :
```sql
select prosrc like '%archiv_ohne_warten%' from pg_proc where oid = 'public.dokument_version_archivieren(text,text,bigint)'::regprocedure;
select coalesce((select value ->> 'dokumente:archiv_ohne_warten' from public.app_config where key = 'read_from'), '') = '';
```
   Relever aussi les chiffres pg_stat_statements ci-dessus (calls, moy, max), pour comparer.
2. Bascule : la ligne « Allumer » (`update … || '{"dokumente:archiv_ohne_warten": "an"}'`).
   Si la ligne `read_from` n'existe pas : `insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;` d'abord.
3. Sonde après : `select value ->> 'dokumente:archiv_ohne_warten' from public.app_config where key = 'read_from';` = `an`.
   Ne pas appeler la RPC à la main : elle écrit.
4. err24 sur 15 min : aucun 500 sur `/rpc/dokument_version_archivieren`, aucun 57014. Max pg_stat_statements
   sous 8 s. Des `beschaeftigt` ou `nachzug_ausstehend` brefs sont attendus ; ils retombent après :00.
5. Retour en cas de doute : la ligne « Retour ». Effet immédiat, sans déploiement.

## Retour
```sql
update public.app_config set value = value - 'dokumente:archiv_ohne_warten' where key = 'read_from';
```
Rollback complet : rejouer le corps de `dokument_version_archivieren` de `20261103171100_lotb_dokumente_blob_nachzug.sql`.
Couper l'interrupteur suffit.
