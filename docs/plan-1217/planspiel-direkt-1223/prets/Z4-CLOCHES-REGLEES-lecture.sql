-- Z4 · 24.12.2026 — CLOCHES RESTÉES OUVERTES ALORS QUE LA CHOSE EST RÉGLÉE : pourquoi, et combien se retireraient. SELECT seuls, des COMPTES, aucun nom, aucune id.

-- @0 la clé et les tâches qui retirent déjà des cloches : allumée ? dernier passage ? réussi ?
select (select c.value ->> 'zwilling:meldungen_ablegen_1223' from public.app_config c where c.key = 'read_from') cle, j.jobname, j.schedule, j.active, r.status, r.start_time, left(r.return_message, 120) message
  from cron.job j left join lateral (select d.status, d.start_time, d.return_message from cron.job_run_details d where d.jobid = j.jobid order by d.start_time desc limit 1) r on true
 where j.jobname in ('signale-faelle-zu', 'signale-faelle-zu-2', 'ma-fristen-glocken') or j.command ~ 'zwilling_meldungen_erledigt|dok_ablauf_ma_glocken|dokumente_ablauf_pruefen' order by 2;

-- @1 cloches retirées par ces tâches, par raison (7 derniers jours)
select n.typ, n.daten ->> 'zurueck_weil' weil, count(*) from public.notifications n where n.daten ->> 'zurueck_weil' is not null and n.zurueckgezogen_am > now() - interval '7 days' group by 1, 2 order by 3 desc limit 30;

-- @2 Dokument läuft ab : cloches ouvertes, rangées par raison (la première qui convient)
with v as (select nullif(a.value, '')::jsonb s from public.app_state a where a.key = 'state:verwaltung'),
d as (select e ->> 'id' id, e ->> 'mitarbeiterId' ma, e ->> 'typId' typ, left(coalesce(e ->> 'ablaufAm', ''), 10) ab, coalesce(e ->> 'deletedAt', '') <> '' weg,
             coalesce(e -> 'pruefung' ->> 'status', case when left(e ->> 'createdAt', 10) < '2026-08-04' then 'geprueft' end) pr from v, jsonb_array_elements(v.s -> 'maDokumente') e),
n as (select x.id, case when x.quelle_id like 'dok-ablauf-ma:%' then 'personne' when x.quelle_id like 'dok-ablauf:%' then 'bureau' else 'autre' end chez, split_part(x.quelle_id, ':', 2) dok, left(split_part(x.quelle_id, ':', 3), 10) ab, split_part(x.quelle_id, ':', 4) stufe,
             x.quelle_id, x.empfaenger_id, x.gelesen_am, x.created_at from public.notifications x where x.typ = 'dokument_ablauf' and x.zurueckgezogen_am is null)
select n.chez, case when n.chez = 'autre' then 'nom sans pièce' when d.id is null then 'pièce introuvable' when d.weg then 'pièce supprimée' when d.ab <> n.ab then 'date changée'
         when m.weg then 'personne partie' when exists (select 1 from d x where x.ma = d.ma and x.typ = d.typ and x.id <> d.id and not x.weg and x.pr = 'geprueft' and (x.ab = '' or (x.ab > d.ab and x.ab >= to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD')))) then 'pièce renouvelée'
         when exists (select 1 from n y where y.dok = n.dok and y.ab = n.ab and y.chez = n.chez and y.empfaenger_id = n.empfaenger_id and y.id <> n.id and (case when y.stufe = 'abgelaufen' then -1 when y.stufe ~ '^\d+$' then y.stufe::int else 999 end) < (case when n.stufe = 'abgelaufen' then -1 when n.stufe ~ '^\d+$' then n.stufe::int else 999 end)) then 'étape suivante déjà sonnée'
         when n.ab < to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD') and n.stufe <> 'abgelaufen' then 'dit « läuft ab », la pièce est finie' when n.ab < to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD') then 'vrai : pièce finie, pas renouvelée' else 'vrai : finit bientôt' end raison,
       count(distinct n.quelle_id) cas, count(*) cloches, count(n.gelesen_am) lues, min(n.created_at)::date plus_ancienne
  from n left join (select distinct on (id) * from d order by id, weg) d on d.id = n.dok
  left join lateral (select bool_or(p.deleted_at is not null or not p.aktiv or p.austritt < (now() at time zone 'Europe/Berlin')::date) weg from public.mitarbeiter p where p.source_key = d.ma) m on true
 group by 1, 2 order by 4 desc;

-- @3 les « autre » de @2 : à quoi ressemble leur nom (chiffres et lettres masqués)
select left(regexp_replace(regexp_replace(x.quelle_id, '[0-9a-f]{8}-[0-9a-f-]{27}', 'U', 'g'), '\d+', '9', 'g'), 24) forme, x.an, count(*) from public.notifications x
 where x.typ = 'dokument_ablauf' and x.zurueckgezogen_am is null and coalesce(x.quelle_id, '') not like 'dok-ablauf%' group by 1, 2 order by 3 desc limit 12;

-- @4 Neuer Antrag : cloches ouvertes, par destinataire et par état réel de la demande
with e as (select x, 'a' livre from public.app_state s, jsonb_array_elements(case when jsonb_typeof(nullif(s.value, '')::jsonb) = 'array' then nullif(s.value, '')::jsonb else '[]'::jsonb end) x where s.key = 'state:antraege'
           union all select x, 's' from public.app_state s, jsonb_array_elements(coalesce(case when jsonb_typeof(nullif(s.value, '')::jsonb) = 'array' then nullif(s.value, '')::jsonb else nullif(s.value, '')::jsonb -> 'antraege' end, '[]'::jsonb)) x where s.key = 'state:sonstige_antraege')
select case when n.an = 'dispo:lohn' then 'lohn' when n.an like 'dispo:%' then 'bureau' else 'personne' end chez, case when n.quelle_id like 'antrag:%' then 'antrag' else left(regexp_replace(coalesce(n.quelle_id, 'ohne'), '[0-9].*$', ''), 24) end nom,
       coalesce(z.st, 'introuvable') etat, z.typ sorte, count(distinct n.quelle_id) cas, count(*) cloches, min(n.created_at)::date plus_ancienne
  from public.notifications n left join lateral (select string_agg(distinct coalesce(e.x ->> 'status', '?') || case when e.x ->> 'geloescht' = 'true' or coalesce(e.x ->> 'deletedAt', '') <> '' then '+supprimé' else '' end, '/') st, min(e.x ->> 'typ') typ
         from e where split_part(e.x ->> 'id', ':', 1) = split_part(n.quelle_id, ':', 2)) z on true
 where n.typ = 'antrag_neu' and n.zurueckgezogen_am is null group by 1, 2, 3, 4 order by 6 desc;

-- @5 Abwesenheit trifft eine Schicht : le jour nommé est passé, ou pas
select case when n.an like 'ma:%' then 'personne' else 'bureau' end chez, case when t.tag is null then 'pas de jour lisible' when t.tag < to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD') then 'jour passé' else 'à venir' end etat, count(distinct n.quelle_id) cas, count(*) cloches
  from public.notifications n left join lateral (select m[3] || '-' || m[2] || '-' || m[1] tag from regexp_match(n.text, '(\d\d)\.(\d\d)\.(\d{4})') m) t on true where n.typ = 'abwesenheit_konflikt' and n.zurueckgezogen_am is null group by 1, 2 order by 4 desc;

-- @6 les autres sortes ouvertes depuis plus de 14 jours : nombre, lues ou non, et chez qui
select n.typ, case when n.an like 'ma:%' then 'personne' when n.an = 'dispo:lohn' then 'lohn' else 'bureau' end chez, n.prioritaet::text prio, count(distinct n.quelle_id) cas, count(*) cloches, count(n.gelesen_am) lues, count(*) filter (where n.created_at < now() - interval '14 days') plus_de_14_jours
  from public.notifications n where n.zurueckgezogen_am is null group by 1, 2, 3 having count(*) filter (where n.created_at < now() - interval '14 days') > 0 order by 7 desc limit 60;
