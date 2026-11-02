# K14 · Les cas que relit la vérification

`scripts/w532-k14-pruefen.mjs` se lance sur un monde, APRÈS chaque application (la migration, puis la réparation), et il NE FAIT QUE LIRE : chaque requête passe par un garde qui refuse tout ce qui n'est pas un `select` ou un `with`, et qui refuse aussi un mot d'écriture n'importe où dans la requête. Il tourne aussi AVANT la migration, pour mesurer l'étendue du défaut. Sortie : une ligne par cas, `VERT`, `ROUGE` ou `INFO`, et le code de sortie vaut 1 s'il reste un rouge.

Il juge les lignes PAR LUI-MÊME, en SQL ordinaire (`at time zone 'Europe/Berlin'`), sans appeler `plan_montag` : un verdict qui ne parle qu'au nom de l'app ne prouve rien. Quand la migration est posée, il compare en plus son propre compte à celui de `plan_datum_bericht()`, et le cas ⑬ tombe si les deux mesures divergent.

```bash
cd C:\Users\wilfr\AppData\Local\Temp\josan-k14
```

```bash
node scripts/w532-k14-pruefen.mjs staging
```

Puis la même ligne avec `production`. La liste ci-dessous se réimprime à tout moment, sans toucher aucun monde, par `node scripts/w532-k14-pruefen.mjs --faelle`.

| Cas | Ce qu'il relit | Ce qu'il prouve |
| --- | --- | --- |
| ① | `plan_montag`, `plan_montag_aus_tag`, `plan_datum_reparieren`, `plan_datum_reparatur_zurueck` répondent | la migration 20261011140000 est bien posée dans CE monde |
| ② | `plan_woche_schreiben` passe par `plan_montag` et ne porte plus `::timestamptz::date` | une semaine enregistrée demain sera juste |
| ③ | `uebernahme_plan_woche` de même | un rejeu de la reprise du KV ne redécalera pas ce qui vient d'être réparé |
| ④ | `plan_montag('2026-10-18T22:00:00.000Z')` | un lundi d'été rend le 19.10, pas le dimanche 18 |
| ⑤ | `plan_montag('2026-12-13T23:00:00.000Z')` | un lundi d'hiver rend le 14.12 : l'heure d'hiver décale d'une heure de plus |
| ⑥ | `plan_montag('2026-10-19T00:00:00.000Z')` | minuit UTC (import Excel, outil sans TZ) ne bascule pas dans l'autre sens |
| ⑦ | `plan_montag('2026-10-19')` | une date nue est un jour, aucun fuseau ne s'y applique |
| ⑧ | `plan_montag('kein Datum')` | un lundi illisible reste inconnu (`null`), il n'est pas inventé |
| ⑨ | `plan_montag_aus_tag('19.10-25.10.26')` | le lundi que nomme un tag ordinaire |
| ⑩ | `plan_montag_aus_tag('28.12-03.01.27')` | l'année écrite est celle du dimanche : le lundi est en 2026 |
| ⑪ | `plan_wochen.monday` contre le lundi recalculé depuis `kopf` | combien de semaines sont justes, combien valent la veille, combien s'écartent autrement, avec six exemples |
| ⑫ | `schichten.datum` contre lundi + `wochentag` | même partage sur la colonne que lisent la KW, la paie et la facturation |
| ⑬ | ce compte contre `plan_datum_bericht()` | deux calculs indépendants disent la même chose |
| ⑭ | `plan_datum_reparatur` | combien de lignes, sous combien de passages, et s'il en reste un non repris (la garde du passage unique) |
| ⑮ | `kraftstoff_anfragen` comptabilisées sur une Schicht encore décalée | `agg_kraftstoff` et la rentabilité par chantier ne sont plus faux d'un jour |
| ⑯ | `app_config.read_from.planung` | si ces colonnes sont la vérité du planning (« tables ») ou une copie (« kv ») |

Les cas ④ à ⑭ ne se jugent pas tant que la migration n'est pas posée : ils sortent en `INFO` et le disent. Les cas ⑪, ⑫ et ⑮ se jugent toujours, puisqu'ils ne dépendent que des colonnes. Le banc `src/__tests__/wortlaut-532-k14-kein-instant-ohne-zeitzone.test.js` tient le garde de lecture seule (sept gestes d'écriture refusés, les cinq requêtes du script acceptées), le refus d'une indication inconnue et la forme des seize cas.
