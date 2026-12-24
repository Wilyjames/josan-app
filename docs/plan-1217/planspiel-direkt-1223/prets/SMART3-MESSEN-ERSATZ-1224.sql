-- ZWILLING-SMART-3, 25.12.2026 : « zwilling-ersatz » (l'Ersatz jugé au serveur, à blanc) sur le projet de TEST. Même méthode que SMART3-MESSEN-NACHT-1224.sql.
-- Avant : migration 20261224016200, fonction déployée (--no-verify-jwt). La clé zwilling:ersatz_server_1224 peut rester éteinte pour la mesure.

-- ① Adresse et secret, fabriqués dans la base. Rien n'est affiché. Rejouable.
do $$
declare v_url text;
begin
  select u into v_url from (select edge_url u from public.lohnkosten_server_uhr union all select edge_url from public.ks_schaetz_waechter_uhr union all select dispatch_url from public.push_uhr) x where u is not null limit 1;
  if v_url is null then raise exception 'Keine Uhr dieses Projekts hat eine Adresse. Bitte edge_url von Hand setzen: https://<Projekt>.supabase.co/functions/v1/zwilling-ersatz'; end if;
  update public.zwilling_ersatz_uhr set edge_url = regexp_replace(v_url, '/functions/v1/.*$', '/functions/v1/zwilling-ersatz') where id = 1 and edge_url is null;
  if not exists (select 1 from vault.secrets where name = 'zwilling_ersatz_secret') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'zwilling_ersatz_secret', 'Zwilling: Signatur der Uhr, in der Basis erzeugt');
  end if;
end $$;

-- ② L'appel : lit la semaine en cours et passe chaque case occupée par la porte du Wochenplan. N'écrit rien, rend des nombres.
with u as (select floor(extract(epoch from now()))::bigint::text as zeit, (select edge_url from public.zwilling_ersatz_uhr where id = 1) as url,
                  (select decrypted_secret from vault.decrypted_secrets where name = 'zwilling_ersatz_secret') as geheim)
select net.http_post(url := u.url, body := '{"messen": true}'::jsonb,
         headers := jsonb_build_object('Content-Type', 'application/json', 'x-uhr-zeit', u.zeit, 'x-uhr-sig', encode(extensions.hmac(u.zeit, u.geheim, 'sha256'), 'hex')),
         timeout_milliseconds := 50000) as nummer
  from u;

-- ③ Une dizaine de secondes plus tard (mettre le numéro de ②).
select status_code, timed_out, error_msg, left(content, 800) as antwort from net._http_response where id = :nummer;
-- Attendu : 200, { "messen": true, "gelesen": true, "personen": …, "zellen": …, "erlaubt": …, "ms": { "lesen": …, "je_zelle": …, "max": … } }.
