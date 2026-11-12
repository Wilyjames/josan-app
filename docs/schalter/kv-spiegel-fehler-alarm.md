# Interrupteur `read_from["kv.spiegel_fehler_alarm"] = "ein"` (K4 G42, AUDIT-1111)

11.11.2026. Migration `20261111429920_g42_kv_spiegel_fehler_alarm.sql`.
Banc : `src/__tests__/zero-g42-1111/kv-spiegel-fehler-alarm-pglite.test.js` (6 tests).
État : **AUS partout** (aucune entrée). La migration posée seule ne change rien : la tâche horaire tourne et rend `aus`, sans rien écrire.

## Le constat
Les miroirs KV → tables (`kv_spiegel_trg`, `kv4_spiegeln`, `kvs_*`, `kv_lese_form_trg`, `kv_spiegel_angleichen`) consignent leurs
échecs dans `public.kv_spiegel_fehler` (domaine, clé, version, sqlstate). Personne ne la lisait : une ligne perdue dans une table
(23514 statut hors liste, 23502 colonne NULL…) restait invisible (docs/AUDIT-1111/serveur.md:85).

## Ce que l'interrupteur change
`public.kv_spiegel_fehler_alarm()` (pg_cron `kv-spiegel-fehler-alarm`, minute 17 de chaque heure) :
- **AUS** : rend `{"ergebnis":"aus"}`, n'écrit rien (ni cloche, ni mémoire).
- **EIN** : compte les lignes de `kv_spiegel_fehler` d'id supérieur au dernier annoncé (`kv_spiegel_fehler_alarm_stand.letzte_id`).
  S'il y en a : **une** cloche agrégée (`typ = kv_spiegel_fehler`, `wichtig`, `an = dispo:chefin`, `quelle_id = kv-spiegel-fehler:<dernier id>`,
  `ziel = {"view":"diagnose"}`), une ligne par profil de `glocke_empfaenger('dispo:chefin')` (chefin + Administrator), avec le push habituel.
  Texte : nombre, première et dernière heure (Berlin), les 5 domaines et les 5 sqlstates les plus fréquents. Jamais la valeur, jamais
  `meldung` (le message Postgres peut citer la ligne refusée), jamais `eintrag`.
  Sans nouvelle ligne : `{"ergebnis":"still"}`, aucune cloche.
- Ne supprime ni ne modifie **rien** dans `kv_spiegel_fehler`. Si la table a été vidée (sortie d'usine), la mémoire repart de 0.
- Au moment de la migration, la mémoire est posée au `max(id)` existant : l'historique n'est pas re-sonné. Les erreurs nées entre la
  migration et EIN sonnent au premier passage EIN, en une seule cloche.

## Droits
Aucun droit retiré ni ajouté sur une table existante. Fonction SECURITY DEFINER, `search_path = ''`, exécutable par personne
(public, anon, authenticated, service_role révoqués) : seul pg_cron (propriétaire) l'appelle. Table mémoire : RLS sans policy,
droits révoqués. Personne ne perd rien (supabase/baseline/rollenrechte-produktion.json inchangé) ; chefin et Administrator gagnent
une cloche quand un miroir échoue.

## Avant EIN : mesurer le volume (lecture seule)
Pour décider si une cloche horaire est supportable (sinon, demander un seuil avant EIN) :
```sql
-- kv_spiegel_fehler par domaine / clé / jour (Berlin), 30 derniers jours. LECTURE SEULE.
select (am at time zone 'Europe/Berlin')::date as tag,
       domaene,
       schluessel,
       count(*)                                         as fehler,
       string_agg(distinct coalesce(sqlstate, '?'), ',') as codes,
       min(am) as erste, max(am) as letzte
  from public.kv_spiegel_fehler
 where am >= now() - interval '30 days'
 group by 1, 2, 3
 order by 1 desc, fehler desc;
```
Lecture rapide : le nombre de cloches par jour sous EIN = le nombre d'heures de la journée ayant au moins une erreur (≤ 24).
```sql
select (am at time zone 'Europe/Berlin')::date as tag,
       count(distinct date_trunc('hour', am)) as cloches_par_jour_sous_ein,
       count(*) as fehler
  from public.kv_spiegel_fehler
 where am >= now() - interval '30 days'
 group by 1 order by 1 desc;
```

## Allumer
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"kv.spiegel_fehler_alarm": "ein"}'::jsonb where key = 'read_from';
select public.kv_spiegel_fehler_alarm();   -- en SQL editor (postgres) : "alarm" ou "still"
select jobname, schedule from cron.job where jobname = 'kv-spiegel-fehler-alarm';   -- 17 * * * *
```
Ordre : migration staging → interrupteur staging → observation (une journée) → migration prod → interrupteur prod.

## Observer (lecture seule)
- `select * from public.kv_spiegel_fehler_alarm_stand;` : `letzter_lauf` avance chaque heure sous EIN, `letzte_id` = `max(id)` de `kv_spiegel_fehler`.
- `select created_at, titel, text from public.notifications where typ = 'kv_spiegel_fehler' order by created_at desc limit 20;`
- `select status, return_message from cron.job_run_details where jobid = (select jobid from cron.job where jobname = 'kv-spiegel-fehler-alarm') order by start_time desc limit 5;`

## Retour
```sql
update public.app_config set value = value - 'kv.spiegel_fehler_alarm' where key = 'read_from';
```
Immédiat, sans deploy. Les cloches déjà émises restent (elles se lisent et se quittancent comme les autres).
Rollback complet : voir l'en-tête de la migration (unschedule, drop function, drop table).

## Limites connues
- Pas de seuil : la moindre erreur sonne (au plus une cloche par heure). Si la requête de volume montre un bruit de fond
  permanent, régler un seuil (nouvelle migration) avant EIN.
- Le texte nomme le domaine, pas la clé KV complète (certaines clés portent un identifiant de salarié) ; la requête de volume la donne à A.
- `ziel = diagnose` : un profil chefin sans l'écran Diagnose voit la cloche mais ne l'ouvre pas sur l'écran.
