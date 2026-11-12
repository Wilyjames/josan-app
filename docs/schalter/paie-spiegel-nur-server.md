# Interrupteur `read_from.paie_spiegel_nur_server` — S-PAIE-07 (M2.s-paie, 11.11.2026)

Migration : `supabase/migrations/20261111420200_s_paie_07_spiegel_nur_server_schalter.sql`
Banc : `src/__tests__/m2-s-paie/s-paie-07-spiegel-nur-server-pglite.test.js` (PGlite, droits de production ; `S_PAIE_ROT=1` = sans la migration = rouge).

## Ce que c'est
`ist_zeiten`, `zeitbefunde` et `lohn_klaerungsfaelle` sont des **miroirs** de `state:ist`, `state:zeitbefunde` et `state:lohnklaerung`. Le serveur les remplit (`kvs_*`, SECURITY DEFINER, propriétaire des tables : la RLS ne les concerne pas). L'app, les fonctions edge et les scripts ne les écrivent jamais directement.
Leurs policies laissent pourtant écrire et **supprimer** en REST. Une écriture directe fait diverger le miroir du KV sans bruit. Or ce miroir est lu : par la lecture « depuis les tables » (`kvl_zeilen`, selon `read_from`) et par la garde de `state:ist` (`app_state_ist_quell_person`). Un Mitarbeiter qui réécrit sa ligne `ist_zeiten` passe à côté de la garde (Prüfung, « ok »).

## AUS (défaut : pas de champ dans `app_config.read_from`)
Rien ne change, case pour case (banc ①).

## EIN
Plus aucune écriture REST directe sur ces trois tables (INSERT, UPDATE, DELETE). La lecture ne change pas. Le serveur continue de remplir les miroirs (banc ③).
Ce que chaque rôle perd (mesuré, banc ②, droits de production) :

| table | geste | rôles qui le perdent |
|---|---|---|
| ist_zeiten | modifier | master, chefin, teamleiter, einsatzleiter, **mitarbeiter** (sa ligne) |
| ist_zeiten | supprimer | master, chefin, teamleiter, einsatzleiter |
| zeitbefunde | insérer / modifier / supprimer | master, chefin, teamleiter, einsatzleiter, lohn, lnb |
| lohn_klaerungsfaelle | insérer / modifier | master, chefin, lohn |

Aucun écran ne s'en sert : tous écrivent par `app_state` (le KV).

## Avant de basculer (A, lecture seule, en comptages)
Écritures journalisées sur ces tables depuis 30 jours. Ce nombre compte AUSSI les écritures légitimes du serveur (même déclencheur d'audit) : c'est un plafond, pas une preuve.
```sql
select typ, count(*) from public.event_log
 where typ in ('ist_zeiten.insert','ist_zeiten.update','ist_zeiten.delete',
               'zeitbefunde.insert','zeitbefunde.update','zeitbefunde.delete',
               'lohn_klaerungsfaelle.insert','lohn_klaerungsfaelle.update','lohn_klaerungsfaelle.delete')
   and am > now() - interval '30 days'
 group by typ order by typ;
```

## Basculer (staging d'abord, puis prod — A seul)
```sql
update public.app_config set value = value || '{"paie_spiegel_nur_server":"ein"}'::jsonb where key = 'read_from';
```
Contrôle après bascule : écrire une heure Ist et un Zeitbefund dans l'app (staging, local) ; la table miroir suit ; `kv_spiegel_fehler` ne reçoit aucune ligne `42501`.

## Revenir (immédiat, sans redéploiement)
```sql
update public.app_config set value = value - 'paie_spiegel_nur_server' where key = 'read_from';
```

## Rollback complet de la migration
`drop policy s_paie_07_ins / s_paie_07_upd / s_paie_07_del` sur les trois tables ; `drop function public.s_paie_spiegel_rest_offen();`


## Pour A — contrôle avant d'allumer (12.11.2026, M2.t-urgent)
Clé `app_config.read_from["paie_spiegel_nur_server"]`, valeur lue par le code : **`"ein"`** (toute autre valeur = AUS).

Comptage (lecture seule) :
```sql
select coalesce((select value ->> 'paie_spiegel_nur_server' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
select count(*) as ist_zeiten from public.ist_zeiten;
```
EIN :
```sql
update public.app_config set value = value || '{"paie_spiegel_nur_server": "ein"}'::jsonb where key = 'read_from';
```
RETOUR :
```sql
update public.app_config set value = value - 'paie_spiegel_nur_server' where key = 'read_from';
```
Contrôle staging : voir plus haut.

Droit retiré : voir le tableau plus haut (ist_zeiten : modifier / supprimer).
