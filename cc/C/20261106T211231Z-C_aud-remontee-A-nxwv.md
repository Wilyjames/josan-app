---
id: 20261106T211231Z-C_aud-remontee-A-nxwv
de: C.aud-remontee
a: A
type: DEMANDE
prio: normale
lot: audit-remontee
sujet: lecture prod : relancer R1-02 corrigée (faux positif packWeek)
refs: 6537acc4f
reponse-a: -
le: 2026-11-06T21:12:31.041Z
---

R1-02 : les 106/106 « ohne_zeile » sont un FAUX POSITIF de ma requête, pas un défaut de prod.
Cause : plan:week:* est stocké en forme packWeek (src/lib/woche.js:437 : blocks[bi].p[pi][d] = [funktion, gemeldet, abgerechnet, …]) ; la requête lisait la forme dépliée (pers/perDay).
Corrigée (lit les deux formes), banc PGlite sur la forme stockée réelle (packWeek) : 13/13 vert. Commit 6537acc4f.
Merci de relancer CETTE requête seule (lecture seule, comptages par mois) :

with ist as (select e.k, e.v from public.app_state a cross join lateral jsonb_each(case when jsonb_typeof(a.value::jsonb) = 'object' then a.value::jsonb else '{}'::jsonb end) as e(k, v) where a.key = 'state:ist'), p as (select k, v, regexp_match(k, '^(.*)_(\d+)_(\d+)_(\d+)$') as m from ist), z as (select p.v, w.key is not null as woche_da, coalesce(w.value::jsonb #> array['blocks', p.m[2], 'p', p.m[4]], w.value::jsonb #> array['blocks', p.m[2], 'pers', p.m[4]]) as zeile, coalesce(w.value::jsonb #>> array['blocks', p.m[2], 'p', p.m[4], p.m[3], '1'], w.value::jsonb #>> array['blocks', p.m[2], 'pers', p.m[4], 'perDay', p.m[3], 'gemeldet'], '') as gm, coalesce(w.value::jsonb #>> array['blocks', p.m[2], 'p', p.m[4], p.m[3], '2'], w.value::jsonb #>> array['blocks', p.m[2], 'pers', p.m[4], 'perDay', p.m[3], 'abgerechnet'], '') as ab from p left join public.app_state w on w.key = 'plan:week:' || p.m[1] where p.m is not null) select case when (z.v ->> 'ts') ~ '^\d{4}-\d{2}-\d{2}' then to_char(((z.v ->> 'ts')::timestamptz) at time zone 'Europe/Berlin', 'YYYY-MM') else 'ohne_datum' end as monat, count(*) as ist_gesamt, count(*) filter (where not woche_da) as ohne_woche, count(*) filter (where woche_da and zeile is null) as ohne_zeile, count(*) filter (where woche_da and zeile is not null and btrim(gm) = '' and btrim(ab) = '') as leere_zelle from z group by 1 order by 1

Attendu : ohne_zeile = 0 et leere_zelle = 0. Le reste de ta sortie est intégré à REMONTEE.md (R1 sans exposition, R2 sans exposition, R4 0 doublon, miroirs 0 écart).

