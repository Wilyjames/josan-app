-- Z2 · 24.12.2026 — DEUXIÈME LECTURE : ce que les comptes de 15:41 laissent ouvert. SELECT seuls, des COMPTES, aucun nom, aucune id.

-- @1 cloches netz_motor : d'où, et l'étape est-elle encore ouverte ?
with n as (select n.*, split_part(n.quelle_id, ':', 2) sorte, (select coalesce(p.role::text, '?') from public.profiles p where p.id = n.empfaenger_id) rolle from public.notifications n where n.typ = 'netz_motor' and n.zurueckgezogen_am is null),
s as (select n.id, n.sorte, n.rolle, n.created_at, n.bestaetigt_am, k.id kid, k.zustand, k.simuliert, (select string_agg(distinct v.stand, '+' order by v.stand) from public.netz_motor_vorgaenge v where v.ablauf_id = k.ablauf_id and v.anlass = k.anlass and v.nr = coalesce(k.nr, 1)) stand
        from n left join public.netz_motor_aktionen k on 'netz:motor:' || k.id::text = n.quelle_id)
select sorte, rolle, kid is not null aktion_da, zustand, simuliert, coalesce(stand, 'kein Vorgang') stand, bestaetigt_am is not null bestaetigt, count(*) glocken, min(created_at)::date aelteste from s group by 1, 2, 3, 4, 5, 6, 7 order by 8 desc;

-- @2 cloches des Aufgaben : la tâche nommée, où en est-elle ?
with t as (select x ->> 'id' id, x ->> 'status' st from public.app_state a, jsonb_array_elements(case when jsonb_typeof(nullif(a.value, '')::jsonb -> 'todos') = 'array' then nullif(a.value, '')::jsonb -> 'todos' else '[]'::jsonb end) x where a.key = 'state:koordination')
select n.typ, regexp_replace(n.quelle_id, '[0-9A-Za-z_-]{6,}', '#', 'g') muster, coalesce((select t.st from t where position(t.id in n.quelle_id) > 0 and t.id <> '' order by length(t.id) desc limit 1), 'nicht gefunden') aufgabe, count(distinct n.quelle_id) cas, count(*) cloches, min(n.created_at)::date aelteste
  from public.notifications n where n.typ like 'aufgabe%' and n.zurueckgezogen_am is null group by 1, 2, 3 order by 5 desc;

-- @3 Aufnahme : la personne existe-t-elle encore, est-elle partie, a-t-elle déjà travaillé ?
with m as (select public.zwilling_q6_kurz_hash('person|' || (x ->> 'id')) h, x from public.app_state a, jsonb_array_elements(case when jsonb_typeof(nullif(a.value, '')::jsonb -> 'mitarbeiter') = 'array' then nullif(a.value, '')::jsonb -> 'mitarbeiter' else '[]'::jsonb end) x where a.key = 'app:stammdaten')
select count(*) ouvertes, count(*) filter (where m.h is null) personne_introuvable, count(*) filter (where coalesce(m.x ->> 'geloescht', m.x ->> 'deletedAt', m.x ->> 'austritt', '') not in ('', 'false')) partie_ou_effacee,
       count(*) filter (where exists (select 1 from public.app_state w where w.key like 'plan:week:%' and position('"' || (m.x ->> 'id') || '"' in w.value) > 0)) deja_au_plan, min(z.erste_am)::date plus_ancienne
  from public.zwilling_fakten z left join m on m.h = z.objekt_ref where z.offen and z.quelle = 'ereignis' and z.herkunft = 'aufnahme';

-- @4 Nachweis eingereicht : l'entrée est-elle déjà contrôlée ?
with q as (select x from public.app_state a, jsonb_array_elements(case when jsonb_typeof(nullif(a.value, '')::jsonb) = 'array' then nullif(a.value, '')::jsonb else '[]'::jsonb end) x where a.key = 'state:qualis')
select coalesce(q.x ->> 'status', 'ohne Status') status, coalesce(q.x ->> 'geprueft', '-') geprueft, q.x is not null eintrag_da, count(*) faelle, min(z.erste_am)::date plus_ancien
  from public.zwilling_fakten z left join q on public.zwilling_uploads_kurz(coalesce(q.x ->> 'id', '')) = z.daten ->> 'stueck' where z.offen and z.herkunft = 'upload_nachweis' group by 1, 2, 3 order by 4 desc;

-- @5 Kette Schritt wartet : quelle chaîne, quelle étape, quelle Frist
select z.herkunft, z.daten ->> 'nr' nr, z.daten ->> 'stand' stand, z.id like 'netz:kette:%' aus_kette, (now() at time zone 'Europe/Berlin')::date - z.frist tage_drueber, count(*) from public.zwilling_fakten z where z.offen and z.regel = 'kette_schritt_wartet' group by 1, 2, 3, 4, 5 order by 6 desc;

-- @6 « Warum geht es nicht weiter » : ce que sont les cloches kritisch, les Aufträge en attente et en erreur
select 'glocke' was, n.typ art, count(distinct coalesce(n.quelle_id, n.id::text)) n, min(n.created_at)::date aelteste from public.notifications n join public.profiles p on p.id = n.empfaenger_id
 where coalesce(p.aktiv, true) and p.role = 'disposition' and n.prioritaet = 'kritisch' and n.bestaetigt_am is null and n.zurueckgezogen_am is null and n.created_at < now() - interval '3 days' and coalesce(n.an, '') <> 'dispo:lohn' and n.typ !~* 'lohn|vorschuss|gehalt|pfaendung' group by 2
union all select 'auftrag ' || a.status, a.geste, count(*), min(a.erstellt_am)::date from public.zwilling_auftraege a where a.status in ('wartet_ja', 'fehler', 'faellig') group by 1, 2 order by 1, 3 desc;

-- @7 Planänderung, Schicht offen, Frist heute/morgen : jours de retard, et la règle annoncée
select z.regel, coalesce(z.daten ->> 'quelle_regel', '-') angekuendigt, (now() at time zone 'Europe/Berlin')::date - z.frist tage_drueber, count(*) from public.zwilling_fakten z where z.offen and z.regel in ('planaenderung', 'schicht_offen', 'frist_droht') group by 1, 2, 3 order by 1, 3;
