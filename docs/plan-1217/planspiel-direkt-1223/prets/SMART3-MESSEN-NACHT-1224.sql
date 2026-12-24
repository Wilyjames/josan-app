-- ZWILLING-SMART-3, 24.12.2026 : mesurer « zwilling-nacht » sur le projet de TEST, sans sortir la clé service.
-- La base signe elle-même l'heure avec le secret de la Nacht-Uhr (Vault), comme le tic de la nuit. La fonction lit et calcule UNE tranche,
-- n'écrit rien et ne rend que des nombres. La clé zwilling:nacht_server_1224 peut rester éteinte.
-- Il faut : la fonction redéployée (elle accepte maintenant {"messen":true} avec cette signature), « zwilling_nacht_secret » au Vault, edge_url posée.

-- ① Est-ce prêt ? Trois fois true.
select (select edge_url is not null from public.zwilling_nacht_uhr where id = 1) as adresse,
       exists (select 1 from vault.decrypted_secrets where name = 'zwilling_nacht_secret') as geheimnis,
       to_regprocedure('net.http_post(text,jsonb,jsonb,jsonb,integer)') is not null as pg_net;

-- ② L'appel. Rend un numéro. Pour une autre tranche : "ab": 10 (à partir de la onzième panne).
with u as (select floor(extract(epoch from now()))::bigint::text as zeit, (select edge_url from public.zwilling_nacht_uhr where id = 1) as url,
                  (select decrypted_secret from vault.decrypted_secrets where name = 'zwilling_nacht_secret') as geheim)
select net.http_post(url := u.url, body := '{"messen": true, "ab": 0}'::jsonb,
         headers := jsonb_build_object('Content-Type', 'application/json', 'x-uhr-zeit', u.zeit, 'x-uhr-sig', encode(extensions.hmac(u.zeit, u.geheim, 'sha256'), 'hex')),
         timeout_milliseconds := 50000) as nummer
  from u;

-- ③ Une dizaine de secondes plus tard : la réponse (mettre le numéro de ②).
select status_code, timed_out, error_msg, left(content, 1200) as antwort from net._http_response where id = :nummer;

-- Attendu : 200 et { "messen": true, "gelesen": true, "wochen": …, "personen": …, "pannen": …, "kb": …, "ms": { "lesen": …, "pannen_finden": …, "scheibe": … } }.
-- 401 : secret différent, ou la même seconde jouée deux fois (une signature ne vaut qu'une fois). 546 : limite de processeur dépassée ; le dire, c'est le résultat le plus important.
-- Le temps de processeur se lit au journal de la fonction (cpu_time_used).
