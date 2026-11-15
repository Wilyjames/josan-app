-- KIT M6.PERF lenteur Q3 — SELECT SEULEMENT, prod, par M6. Qui écrit pendant l'ouverture de 05:46Z, et la forme suit-elle ?
-- Q3a. Clés du KV écrites entre 05:45:30 et 05:47:30Z (16 kv_zeilen_setzen + 1 PATCH dans la trace), avec la forme de lecture.
select s.key, s.version, s.updated_at, f.kv_version as form_version, f.updated_at as form_am,
       (f.kv_version = s.version) as form_a_jour
from public.app_state s left join public.kv_zeilen_form f on f.schluessel = s.key
where s.updated_at between '2026-11-15T05:45:30Z' and '2026-11-15T05:47:30Z'
order by s.updated_at;
-- Q3b. Même chose sur toute la matinée : combien de clés de domaine « porte » écrites, combien de fois, depuis 05:00Z.
select s.key, s.version, s.updated_at, f.kv_version as form_version, (f.kv_version = s.version) as form_a_jour
from public.app_state s left join public.kv_zeilen_form f on f.schluessel = s.key
where s.updated_at > '2026-11-15T05:00:00Z' and (s.key like 'chat:konv:%' or s.key in ('state:conf2','state:dokumente','state:fuelreq','state:fuelwk','state:ln','state:tankbelegzuordnung'))
order by s.updated_at;
