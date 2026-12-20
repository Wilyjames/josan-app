-- ============================================================
--  M12 (03.12) — OF-2 : UN TIC À LA MAIN (ESSAI, staging seulement, rôle service).
--  Écrit seulement ln_mail_uhr (letzter_aufruf / letzter_grund) ; avec la clé AN, appelle l'edge « faellig ».
--  Attendu : AUS → 'aus' · URL absente → 'url_fehlt' · secret absent → 'schluessel_fehlt' · tout prêt → 'aufgerufen'
--  (puis 'laeuft' pendant 8 min). Lire ensuite la réponse HTTP (code seul).
-- ============================================================
select public.ln_mail_ticken() as ergebnis;
-- ~5 s plus tard :
select status_code, timed_out, created from net._http_response order by created desc limit 1;
select letzter_aufruf, letzter_grund from public.ln_mail_uhr where id = 1;
