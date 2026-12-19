select minute, sum(n) n from public.client_fehler_takt where minute > now() - interval '40 minutes' group by 1 order by 1;
