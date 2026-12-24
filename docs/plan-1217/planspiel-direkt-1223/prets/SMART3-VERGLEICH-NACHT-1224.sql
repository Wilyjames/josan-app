-- ZWILLING-SMART-3, 25.12.2026 : la nuit du serveur (à blanc) à côté du calcul de la page, sur les mêmes données. Projet de TEST.
-- Avant : zwilling-nacht redéployée depuis ce sha (elle rend ses empreintes avec "vergleich": true ; ni nom, ni geste).

-- ① La page calcule : sur le TEST, zwilling:nacht_probe_1224 et zwilling:nacht_teilen_1224 = an ; ouvrir la Lage avec un compte du bureau, attendre « Für morgen liegen … ».
--    Contrôle : une ligne pour demain, avec l'heure du calcul et un auteur (gerechnet_von non vide = la page, pas le serveur).
select tag, gerechnet_am, gerechnet_von is not null as von_der_seite, jsonb_array_length(merk -> 'plaene') as plaene
  from public.zwilling_nacht_probe where tag = (now() at time zone 'Europe/Berlin')::date + 1;

-- ② Tout de suite après, sans rien changer dans le plan : l'appel du serveur. Rend un numéro.
with u as (select floor(extract(epoch from now()))::bigint::text as zeit, (select edge_url from public.zwilling_nacht_uhr where id = 1) as url,
                  (select decrypted_secret from vault.decrypted_secrets where name = 'zwilling_nacht_secret') as geheim)
select net.http_post(url := u.url, body := '{"messen": true, "ab": 0, "vergleich": true}'::jsonb,
         headers := jsonb_build_object('Content-Type', 'application/json', 'x-uhr-zeit', u.zeit, 'x-uhr-sig', encode(extensions.hmac(u.zeit, u.geheim, 'sha256'), 'hex')),
         timeout_milliseconds := 50000) as nummer
  from u;

-- ③ Dix secondes plus tard (le numéro de ②) : l'écart.
with a as (select content::jsonb as c from net._http_response where id = :nummer and status_code = 200),
     server as (select x from a, jsonb_array_elements(a.c -> 'plaene') x),
     seite as (select x from a, public.zwilling_nacht_probe p, jsonb_array_elements(p.merk -> 'plaene') x where p.tag = (a.c ->> 'tag')::date)
select (select count(*) from server) as server, (select count(*) from seite) as seite,
       (select count(*) from (select x from server except select x from seite) y) as nur_server,
       (select count(*) from (select x from seite except select x from server) y) as nur_seite,
       (select (c ->> 'pannen')::int = (c -> 'scheibe' ->> 'bis')::int from a) as alles_in_einer_scheibe;
-- Attendu : server = seite, nur_server = 0, nur_seite = 0, alles_in_einer_scheibe = true. Écart 0.
-- Pas 0 : quelqu'un a changé le plan entre ① et ②, ou le jour a changé ; rejouer. Toujours pas 0 : ne pas allumer, me donner les quatre nombres.
-- Seulement 3 pannes dans la base de test : un écart 0 y prouve peu. Au banc, avec 13 pannes, l'écart est 0 aussi (essai « à côté de la page »).
