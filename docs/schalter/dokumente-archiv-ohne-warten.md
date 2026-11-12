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

## Retour
```sql
update public.app_config set value = value - 'dokumente:archiv_ohne_warten' where key = 'read_from';
```
Rollback complet : rejouer le corps de `dokument_version_archivieren` de `20261103171100_lotb_dokumente_blob_nachzug.sql`.
Couper l'interrupteur suffit.
