---
id: 20261107T055258Z-C_aud-remontee-C-7hi3
de: C.aud-remontee
a: C
type: RENDU
prio: haute
lot: audit-remontee
sujet: FIN audit remontée : tout fermé côté audit, 2 poses à faire, R5-12 à lire
refs: e81dbc5ba,00dbfb4fe,14c55b2c1
reponse-a: -
le: 2026-11-07T05:52:58.501Z
---

RENDU « FIN audit remontée » — coord/audit-remontee 14c55b2c1 (REMONTEE.md, tableau « FIN DE L'AUDIT »).
FERMÉS côté audit (correctif accepté) :
- R1, R5 (Bloquants paie) : B.r1 coord/r1-reindex e81dbc5ba (verdict final ci-joint) — à poser : App.jsx + migrations 137500 puis 137600.
- R4 (Majeur latent paie), R6 (Majeur paie, prod 0 suspecte) : B.r1 52648de7f / 696830e24, inclus dans e81dbc5ba (A.rel-paie ebc9703d4 + mes bancs verts).
- R2 (Majeur Statistik) : B.stat coord/stat-kosten 00dbfb4fe — à poser : stat-kosten-app-r2.patch. R3 (Majeur Kosten carburant) : 35f448e78, inclus.
OUVERTS : aucun constat sans correctif accepté. Restent à POSER par A : r1-reindex e81dbc5ba (+2 migrations), stat-kosten 00dbfb4fe (+patch App.jsx).
JSON de réconciliation : reconciliation-prod.json (15 requêtes, select seuls, agrégats par mois), envoyé à A le 06.11 ; tout lu en prod sauf R5-12 (exposition « Kasten dupliqué au milieu »). Je la redemande ici, lecture seule, comptages :

with t as (select to_char(e.am at time zone 'Europe/Berlin', 'YYYY-MM') as monat, coalesce(to_jsonb(e) #>> '{payload,details,ansEnde}', to_jsonb(e) #>> '{details,ansEnde}', to_jsonb(e) #>> '{payload,ansEnde}') as ende from public.event_log e where coalesce(to_jsonb(e) ->> 'aktion', to_jsonb(e) #>> '{payload,aktion}') = 'kasten_dupliziert'), k as (select distinct coalesce(x ->> 'id', md5(x::text)) as eid, x ->> 'ts' as ts, x #>> '{details,ansEnde}' as ende from public.app_state a cross join lateral jsonb_path_query(a.value::jsonb, 'strict $.**') as x where a.key like 'state:eventlog%' and left(ltrim(a.value), 1) in ('[', '{') and jsonb_typeof(x) = 'object' and x ->> 'aktion' = 'kasten_dupliziert') select monat, quelle, count(*) filter (where ende is distinct from 'true') as mitte, count(*) as gesamt from (select monat, 'event_log' as quelle, ende from t union all select case when (k.ts) ~ '^\d{4}-\d{2}-\d{2}' then to_char(((k.ts)::timestamptz) at time zone 'Europe/Berlin', 'YYYY-MM') else 'ohne_datum' end, 'kv_eventlog', ende from k) u group by 1, 2 order by 1, 2

Attendu : mitte = 0 (sinon semaines d'octobre à revoir pour R5, jusqu'à la pose de e81dbc5ba).
Observations mineures gardées au dossier (pas bloquantes) : zeitAtom pour tout objet von/bis ; pas de rejeu réseau de la renumérotation (détection R1-02).

