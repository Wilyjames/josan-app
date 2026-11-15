-- KIT M6.PERF lenteur 15.11 — SELECT SEULEMENT, prod, à jouer par M6. Aucune écriture, aucun appel de fonction qui écrit.
-- Q1. La porte kv_zeilen_lesen peut-elle servir ? Par domaine dont lies_zeile est 'ein' : clés du KV,
--     dont « form ok » (kv_zeilen_form.kv_version = app_state.version). Les autres = grund fehlt/form → 2ᵉ aller (blob).
select d.domaene,
       count(s.key)                                             as cles_kv,
       count(f.schluessel) filter (where f.kv_version = s.version) as form_ok,
       count(s.key) - count(f.schluessel) filter (where f.kv_version = s.version) as rate
from public.kv_zeilen_domaenen d
left join public.app_state s on s.key ~ d.muster and s.value is not null
left join public.kv_zeilen_form f on f.schluessel = s.key
where (select c.value ->> ('lies_zeile.' || d.domaene) from public.app_config c where c.key = 'read_from') = 'ein'
group by d.domaene order by d.domaene;
-- Q1b. Clés chat:konv:* (domaine « chat », hors kv_zeilen_domaenen) : présentes au KV, avec forme à jour.
select count(*) as konv_kv, count(f.schluessel) filter (where f.kv_version = s.version) as form_ok
from public.app_state s left join public.kv_zeilen_form f on f.schluessel = s.key
where s.key like 'chat:konv:%' and s.value is not null;
-- Q2. (Log Explorer, edge_logs — À ADAPTER au schéma de votre projet) les appels d'une ouverture, avec durée.
--     Fenêtre : 05:46:00–05:47:00Z (326 requêtes). Ce qu'il me faut : instant, méthode, chemin, statut, durée d'origine.
-- select timestamp, r.method, r.path, s.status_code, s.origin_time
-- from edge_logs cross join unnest(metadata) m cross join unnest(m.request) r cross join unnest(m.response) s
-- where timestamp between '2026-11-15T05:46:00Z' and '2026-11-15T05:47:00Z' and r.path like '/rest/v1/%'
-- order by timestamp limit 400;
