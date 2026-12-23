-- C2-VITESSE-SERVEUR (23.12.2026) : TOUTES LES ERREURS DU SERVEUR DES DERNIÈRES 24 HEURES, comptées par genre.
-- À jouer dans l'explorateur des journaux (Logs, pas l'éditeur SQL), période « dernières 24 heures ». Lecture seule.
-- Les valeurs entre guillemets et les nombres sont remplacés par « … » : aucun nom, aucun montant dans le résultat.

-- E1 · la base : code, texte, rôle, nombre, première et dernière fois
select p.sql_state_code as code, p.error_severity as gravite, p.user_name as role,
       substr(regexp_replace(regexp_replace(event_message, r'''"[^"]*"|'[^']*\'''', '…'), r'[0-9]+', '…'), 1, 160) as texte,
       count(*) as n, min(cast(t.timestamp as datetime)) as de, max(cast(t.timestamp as datetime)) as a
  from postgres_logs t cross join unnest(t.metadata) m cross join unnest(m.parsed) p
 where p.error_severity in ('ERROR', 'FATAL', 'PANIC')
 group by 1, 2, 3, 4 order by n desc limit 100;

-- E2 · les adresses : ce que l'app et les fonctions ont reçu en 4xx ou 5xx
select q.method as geste, regexp_replace(q.path, r'[0-9a-f]{8}-[0-9a-f-]{27}|[0-9]{4,}', '…') as adresse, r.status_code as statut, count(*) as n,
       max(r.origin_time) as pire_ms
  from edge_logs t cross join unnest(t.metadata) m cross join unnest(m.request) q cross join unnest(m.response) r
 where r.status_code >= 400
 group by 1, 2, 3 order by n desc limit 100;

-- E3 · les délais dépassés (57014) : la fonction en cause, d'après la première ligne du contexte
select substr(regexp_replace(regexp_replace(coalesce(p.context, p.query, ''), r'''"[^"]*"|'[^']*\'''', '…'), r'[0-9]+', '…'), 1, 140) as ou, p.user_name as role, count(*) as n
  from postgres_logs t cross join unnest(t.metadata) m cross join unnest(m.parsed) p
 where p.sql_state_code = '57014'
 group by 1, 2 order by n desc limit 50;
