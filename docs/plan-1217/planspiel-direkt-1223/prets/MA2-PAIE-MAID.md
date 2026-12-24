# MA-2 · La paie par numéro de personne au lieu du nom (`lohn:gruppe_maid_1122`)

**Correction du 24.12., 09:40 : la clé est ALLUMÉE en production** (carte lue le 23.12., docs/plan-1217/controle/CLES-PROD-1223-H96.tsv). J'avais écrit « éteinte » par erreur, d'après la fiche et non d'après la carte. La paie suit donc déjà le numéro de la personne. Rien à allumer, aucune migration.

## Preuve : 300 mois inventés, au centime
Essai `src/modules/lohn/__tests__/ma2-gleicher-name-300-monate-1224.test.js` (branche c4/paie-tete-1224). Quatre personnes par mois : Schichten, Urlaub, Krank, Schulung, AZK, Vorschuss, Kraftstoff.
La vérité = le même mois avec quatre noms différents. Puis deux des quatre reçoivent le même nom, rien d'autre ne change.

| Cas | Clé éteinte (avant) | Clé allumée |
|---|---|---|
| Aucun nom en double, 300 mois | référence | identique, ligne par ligne, 0 centime d'écart |
| Deux personnes du même nom, 300 mois | faux dans 300 mois sur 300 | juste dans 300 mois sur 300 |

Exemple inventé, un mois (Auszahlung) :

| Personne | Vrai montant | Clé éteinte | Clé allumée |
|---|---|---|---|
| Erfunden Eins, première fiche | 2.730,99 € | 3.763,66 € | 2.730,99 € |
| Erfunden Eins, deuxième fiche | 3.539,39 € | 0,00 € | 3.539,39 € |

Total des deux personnes sur les 300 mois : vrai 1.523.851,95 € ; clé éteinte 1.141.586,25 € ; clé allumée 1.523.851,95 €.

## Ce que la clé fait aujourd'hui quand un nom est en double
Une Schicht, un Urlaub ou un Abzug **sans numéro** à ce nom n'est plus payé ni retenu : l'écran Lohn-Monat le signale (« Nicht zugeordnet »), et quelqu'un choisit la personne. Il faut donc savoir **maintenant** combien de Schichten sont sans numéro (dernière colonne ci-dessous) : si ce n'est pas 0, elles ne sont pas payées tant que personne n'a choisi. La requête ne compte pas les demandes ni les Abzüge sans numéro.
Pas couvert par cette preuve : le Büro, les Sonderfälle, les mois déjà fermés, et l'écran lui-même. D'autres essais en couvrent une partie, voir docs/schalter/lohn-gruppe-maid-1122.md.

## Pour COORD2 : compter, lecture seule, des nombres seulement
Essayée sur une petite base inventée (PGlite), pas sur la vraie. `namen_mehrfach` = 0 veut dire : aujourd'hui, aucun nom n'est porté par deux personnes actives.

```sql
-- MA-2, 24.12.2026 · LECTURE SEULE. Combien de personnes portent le même nom ? Rend une ligne de NOMBRES : aucun nom, aucune fiche, aucun montant.
begin transaction read only;
with sd as (select value::jsonb v from public.app_state where key = 'app:stammdaten'),
lebend as (select m->>'id' id, lower(btrim(m->>'name')) n from sd, jsonb_array_elements(case jsonb_typeof(v->'mitarbeiter') when 'array' then v->'mitarbeiter' else '[]' end) m where btrim(coalesce(m->>'name','')) <> ''),
weg as (select e.key id, lower(btrim(e.value->>'name')) n from sd, jsonb_each(case jsonb_typeof(v->'austritte') when 'object' then v->'austritte' else '{}' end) e
        where btrim(coalesce(e.value->>'name','')) <> '' and not exists (select 1 from lebend l where l.id = e.key)),
doppelt as (select n, count(distinct id) z from lebend group by n having count(distinct id) > 1),
gemischt as (select distinct l.n from lebend l join weg w on w.n = l.n),
zellen as (select w.key woche, lower(btrim(x->>1)) n, coalesce(nullif(btrim(x->>5),''), nullif(btrim(x->>4),'')) id
  from public.app_state w, jsonb_array_elements(case jsonb_typeof(w.value::jsonb->'blocks') when 'array' then w.value::jsonb->'blocks' else '[]' end) b,
       jsonb_array_elements(case jsonb_typeof(b->'p') when 'array' then b->'p' else '[]' end) r, jsonb_array_elements(case jsonb_typeof(r) when 'array' then r else '[]' end) x
  where w.key like 'plan:week:%' and w.value is not null and jsonb_typeof(x) = 'array')
select (select count(*) from sd) as stammdaten_gelesen,
       (select count(*) from lebend) as personen,
       (select count(*) from doppelt) as namen_mehrfach,
       (select coalesce(sum(z), 0) from doppelt) as personen_mit_gleichem_namen,
       (select count(*) from gemischt) as namen_aktiv_und_ausgetreten,
       (select count(*) from zellen where id is not null) as schichten_mit_nummer,
       (select count(*) from zellen z join doppelt d on d.n = z.n) as schichten_mehrfach_namen,
       (select count(*) from zellen z join doppelt d on d.n = z.n where z.id is null) as davon_ohne_nummer;
rollback;
```
