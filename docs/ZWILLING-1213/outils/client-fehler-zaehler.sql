select json_agg(z order by z.n desc) from (select tag, ziel, sqlstate, n from public.client_fehler_zaehler where tag >= current_date - 1) z;
