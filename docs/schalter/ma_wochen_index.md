# Interrupteur · `read_from["ma_wochen_index"] = "an"` — index des cellules de plan pour la part MA (b1 ⑥)

M2.t-serveur, 12.11.2026. Migration `supabase/migrations/20261112431160_m2_ma_zellen_index.sql`. **Standard AUS.** Seul A bascule : staging d'abord, puis prod, après la preuve sous charge EIN contre AUS.
Valeur exacte : **`"an"`**, pas `"ein"`. Toute autre valeur, ou l'absence de la clé, vaut AUS.

## Pourquoi
`app_state_ma_wochen_kurz` (20261108251000:41-150) relisait, reparsait et redécoupait toutes les semaines de plan à chaque lecture de la part MA (`app_state_eigen_viele_lesen`). Le banc `droits-fuites/b1-kosten-perf-pglite` ⑥ (borne 100 ms) rougissait sous charge.

## AUS (aujourd'hui)
- Le déclencheur `trg_98_ma_zellen` sort tout de suite, sans rien écrire. Seule exception : à la suppression d'une semaine, il efface son index s'il en a un, pour qu'aucun index périmé ne survive.
- `app_state_ma_wochen_kurz` suit le chemin du 08.11, à l'identique.
- Sortie identique à la prod (banc `src/__tests__/m2-b1/b1-zellen-index-gleich-pglite.test.js`).

## EIN
- À chaque écriture de `*plan:week:*`, le déclencheur écrit les cellules de la semaine dans `app_state_ma_zellen` (avec leur clé de nom) et la version dans `app_state_ma_zellen_stand`.
- `wochen_kurz` lit par index les seules cellules des Blocks qui portent une cellule candidate (maId ou clé de nom), quand la version de l'index = celle de la ligne. Sinon, chemin d'avant.
- Sortie identique octet pour octet (même banc).
- Un échec d'indexation ne fait jamais tomber une écriture du plan : l'index de la semaine est retiré et une trace part en warning.
- Les deux tables : RLS sans policy, aucun droit pour anon ni authenticated.
- Mesure sous charge, médianes : ⑥ 57-76 ms (AUS) contre 43-55 ms (EIN) ; tour 3 b 82-95 ms (AUS) contre 50-54 ms (EIN).

## Allumer (A)
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"ma_wochen_index":"an"}'::jsonb where key = 'read_from';
select public.app_state_ma_zellen_nachfuellen();   -- remplit l'index de toutes les semaines (rend le nombre de semaines)
```

## Retour (effet immédiat)
```sql
update public.app_config set value = value - 'ma_wochen_index' where key = 'read_from';
```

## Comptage EN LECTURE SEULE pour A (avant EIN : tout à 0 ; après EIN et remplissage : écarts = 0)
```sql
with w as (select a.key, a.version, a.value from public.app_state a where position('plan:week:' in a.key) > 0),
     soll as (select w.key, count(c.*)::int n
                from w left join lateral public.app_state_ma_woche_zellen(public.app_state_ma_json(w.value)) c on true
               group by w.key),
     ist as (select z.key, count(*)::int n from public.app_state_ma_zellen z group by z.key)
select (select count(*) from w)                                                              as semaines,
       (select count(*) from w join public.app_state_ma_zellen_stand s on s.key = w.key and s.version = w.version) as semaines_indexees_a_jour,
       (select count(*) from public.app_state_ma_zellen_stand s left join w on w.key = s.key
         where w.key is null or s.version <> w.version)                                     as index_perimes,
       (select coalesce(sum(n), 0) from soll)                                                as cellules_du_plan,
       (select coalesce(sum(n), 0) from ist)                                                 as lignes_de_l_index,
       (select count(*) from soll join public.app_state_ma_zellen_stand s on s.key = soll.key
          join w on w.key = soll.key and s.version = w.version
          left join ist on ist.key = soll.key where coalesce(ist.n, 0) <> soll.n)             as ecarts_semaines_a_jour;
```
Lecture : avec EIN et après le remplissage, `semaines_indexees_a_jour = semaines`, `cellules_du_plan = lignes_de_l_index` et `ecarts_semaines_a_jour = 0`. Les `index_perimes` > 0 ne sont pas une erreur : ces semaines suivent le chemin d'avant (écrites sous AUS, ou index retiré après un échec).
