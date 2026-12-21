-- =============================================================================
-- H10 · KIT DE MESURE (LECTURE SEULE) · 02 · STOCKAGE EN DOUBLE
-- Préparé par PERF (train 40). JAMAIS joué par un lot : rendu à M4, qui le joue
-- lui-même (staging d'abord). Toute requête est dans une transaction READ ONLY,
-- bornée à 15 s, terminée par ROLLBACK : aucune écriture n'est possible.
-- Aucune valeur métier n'est lue : seulement des tailles, des comptes, des stats.
-- =============================================================================
begin transaction read only;
set local statement_timeout = '15s';
set local lock_timeout = '2s';

-- 2.1 Clés file:/foto: dont la valeur est identique (md5) : groupes, clés, octets en trop.
select left(key, 5) as prefixe, count(*) as groupes, sum(n) as cles, pg_size_pretty(sum(octets * (n - 1))::bigint) as octets_en_trop
  from (select key, md5(value) h, count(*) over (partition by left(key, 5), md5(value)) n, octet_length(value) octets,
               row_number() over (partition by left(key, 5), md5(value) order by key) rn
          from public.app_state where (key like 'file:%' or key like 'foto:%') and coalesce(value, '') <> '') g
 where n > 1 and rn = 1 group by 1;

-- 2.2 Même fichier dans app_state (base64) ET dans storage : comptes seulement.
--     (le lien clé → objet dépend du nommage ; à confirmer par M4 avant de conclure)
select count(*) filter (where key like 'file:%') as cles_file,
       count(*) filter (where key like 'foto:%') as cles_foto,
       pg_size_pretty(sum(octet_length(value)) filter (where key like 'file:%' or key like 'foto:%')) as volume_kv
  from public.app_state;
rollback;
