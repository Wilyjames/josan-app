# Interrupteur `planung:woche_archivieren` — protection en écriture d'une semaine archivée (20261112431170)

**Clé :** `app_config` `read_from["planung:woche_archivieren"]`. C'est le même interrupteur que l'archivage T21 (20261112402100).
**Valeur EIN :** `"an"`. Toute autre valeur, ou l'absence de clé, vaut AUS.

## Ce que fait la greffe

Une greffe dans `plan_woche_schreiben`, marquée `/* 20261112431170 */` et placée après le motif `end if; /* aud_b */`.

Elle bloque toute écriture d'une semaine dont la ligne `plan_wochen` porte `deleted_at` (semaine archivée) et qui n'a pas de ligne vivante.

Le serveur répond alors `{ok:false, code:'woche_archiviert', kaesten:[], tag}` et n'écrit rien.

## Qui gagne quoi sous EIN

Cas visé : un client resté ouvert pendant l'archivage écrit avec les empreintes (`gelesen`) qu'il avait lues avant.

- **Aujourd'hui :** le serveur répond `ok:true` et réécrit le Kasten dans la semaine archivée, sans rien dire.
- **Sous EIN :** l'écriture est refusée et rien ne bouge.

Personne ne perd un geste légitime : pour écrire de nouveau dans la semaine, il faut d'abord la restaurer par la corbeille (`papierkorb_wiederherstellen`, 402100 ②).

## AUS

Sous AUS, l'écriture se comporte exactement comme aujourd'hui. L'archivage T21 est lui aussi coupé.

## Allumer

Sous les claims d'un administrateur, ou en service :

```sql
update public.app_config set value = value || '{"planung:woche_archivieren": "an"}'::jsonb where key = 'read_from';
```

Cela allume l'archivage T21 et cette protection ensemble.

## Observer

La réponse `woche_archiviert` apparaît côté client (`plan_woche_schreiben: woche_archiviert`).

Pour vérifier en base qu'aucune semaine archivée n'a reçu d'écriture :

```sql
select tag, deleted_at, updated_at from public.plan_wochen where deleted_at is not null order by deleted_at desc;
```

## Retour

```sql
update public.app_config set value = value - 'planung:woche_archivieren' where key = 'read_from';
```

L'effet est immédiat.

## Rollback

Reposer la définition de `plan_woche_schreiben` sans le bloc marqué `/* 20261112431170 */` : `pg_get_functiondef`, puis retirer le bloc.

Aucune donnée, aucun droit ni aucun trigger ne sont à défaire.
