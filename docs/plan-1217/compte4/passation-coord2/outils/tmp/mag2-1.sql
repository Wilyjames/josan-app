select split_part(a.key, ':', 1) famille, count(*) fichiers, pg_size_pretty(sum(octet_length(a.value))) text,
       count(*) filter (where o.name is null) sans_objet, count(*) filter (where o.name is not null and (o.metadata ->> 'size') is null) taille_inconnue,
       count(*) filter (where (o.metadata ->> 'size')::bigint <> octet_length(a.value)) autre_taille,
       max(a.updated_at) filter (where o.name is null or (o.metadata ->> 'size')::bigint <> octet_length(a.value))::date dernier_ecart
  from public.app_state a left join storage.objects o on o.bucket_id = 'kv-dateien' and o.name = a.key
 where a.key ~ '^(file|foto):' and a.value is not null and a.value <> 'null' group by 1 order by 1