-- SRV2-SCHNELL · 23.12.2026 — LES FICHIERS SONT ÉCRITS DEUX FOIS (dateien_file = dual) : LA COPIE DU STOCKAGE EST-ELLE COMPLÈTE ?
-- LECTURE SEULE, pour COORD2. Des nombres seulement : aucune clé, aucun nom de fichier. N2 relit tous les octets (jusqu'à une minute) : hors des heures chargées.
begin transaction read only;
set local statement_timeout = '180s';

-- N1 · chaque fichier du magasin a-t-il son objet dans le stockage, de la même taille ? (l'objet est la valeur telle quelle)
select split_part(a.key, ':', 1) famille, count(*) fichiers, pg_size_pretty(sum(octet_length(a.value))) text,
       count(*) filter (where o.name is null) sans_objet, count(*) filter (where o.name is not null and (o.metadata ->> 'size') is null) taille_inconnue,
       count(*) filter (where (o.metadata ->> 'size')::bigint <> octet_length(a.value)) autre_taille,
       max(a.updated_at) filter (where o.name is null or (o.metadata ->> 'size')::bigint <> octet_length(a.value))::date dernier_ecart
  from public.app_state a left join storage.objects o on o.bucket_id = 'kv-dateien' and o.name = a.key
 where a.key ~ '^(file|foto):' and a.value is not null and a.value <> 'null' group by 1 order by 1;

-- N2 · le contrôle que la maison a déjà : pour « file » et « foto », ohne_stand, abweichend, stand_waisen et ohne_objekt doivent être 0
select public.kv_dateien_paritaet();

-- N3 · les copies en trop du même fichier, par mois : continuent-elles d'arriver ?
select to_char(am, 'YYYY-MM') mois, count(*) copies_en_trop, pg_size_pretty(sum(laenge)) text
  from (select am, laenge, row_number() over (partition by sha256, name, typ order by am, key) r from public.app_state_datei_kopf where key like 'file:%' and sha256 is not null) x
 where r > 1 group by 1 order by 1;

-- N4 · le reste du magasin, sans les fichiers : les dix familles les plus lourdes
select case when key ~ '^plan:week:' then 'plan:week:*' when key ~ '^state:[a-z0-9_-]+:' then 'state:' || split_part(key, ':', 2) || ':*'
            when key ~ '^(state|app):[a-z0-9_-]+$' then key else split_part(key, ':', 1) || ':*' end familie,
       count(*) n, pg_size_pretty(sum(octet_length(value))) text, max(updated_at)::date derniere
  from public.app_state where key !~ '^(file|foto):' group by 1 order by sum(octet_length(value)) desc nulls last limit 10;
rollback;
