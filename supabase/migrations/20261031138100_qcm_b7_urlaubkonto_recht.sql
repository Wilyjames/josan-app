-- =============================================================================
-- QCM B7 b (30.10.2026, K1-QCM-R1B) — LE COMPTE DE CONGÉS A SON DROIT NOMMÉ :
-- schreiben.urlaubkonto. RIEN N'EST RETIRÉ.
-- =============================================================================
-- Inhaber (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md, B7) : « la paie voit les
-- jours des congés et peut lire et écrire ». La lecture est venue avec LOS-R1
-- (20261031150000 : ansicht.urlaubverw, verwaltung.daten_lesen). L'ÉCRITURE :
--  · le serveur la laissait déjà passer : state:verwaltung s'écrit par
--    verwaltung.write (app_state_schreibbar), que le Lohn porte depuis n°403
--    (20260902180000:59) ;
--  · c'est la porte du client qui refusait : urlaubSpeichern et
--    urlaubJahrUebernehmen étaient sous torWache("verwaltung") (master, chefin,
--    verwaltung). Elles passent au domaine `urlaubkonto` (roles.js,
--    SCHREIB_BEREICHE ; carte `je` de modules/verwaltung/repository.js).
--
-- LE DROIT (règle du propriétaire : un droit nouveau peut avoir un standard ;
-- personne ne perd rien ; aucun droit lié en dur à un rôle) :
--  · catalogue : schreiben.urlaubkonto, standard master, chefin, verwaltung,
--    lohn (mot pour mot rechteKatalog() de src/lib/rechteKatalog.js) ;
--  · lignes : chaque rôle qui porte AUJOURD'HUI schreiben.verwaltung (il
--    écrivait le compte de congés hier, il l'écrit demain — une surcharge du
--    monde est donc reprise telle quelle), plus lohn ;
--  · les lignes ne tombent qu'au PREMIER passage (tant que le catalogue ne
--    connaît pas le droit) : un second passage ne rend rien de ce que
--    l'administrateur aurait retiré entre-temps ;
--  · la saat W4 (20261028030000, jouée) reste byte-égale :
--    scripts/w4/rechte-saat.mjs NACH_W4 nomme le droit.
-- Aucune table, aucune fonction, aucune policy : rien pour le manifeste.
-- LA MATRICE DU SERVEUR (app_state_schreibmatrix) suit le code (banc
-- josan-v2-001 ⑥, matrixAusDemCode) : verwaltung/repository.js porte les
-- domaines de sa garde, carte `je` comprise, sur les clés qu'il écrit hors
-- state:verwaltung — state:antraege, state:qualis, state:statistik. Le
-- domaine `urlaubkonto` y entre comme einsatz_freigabe et meldungen avant
-- lui. Aucune écriture nouvelle : ces trois clés portent déjà `meldungen`
-- (les quinze profils). state:verwaltung reste jugée par verwaltung.write
-- (app_state_schreibbar), que le Lohn porte (n°403).
--
-- ROLLBACK :
--   delete from public.role_permissions where permission = 'schreiben.urlaubkonto';
--   delete from public.rechte_katalog where recht = 'schreiben.urlaubkonto';
--   delete from public.app_state_schreibmatrix where bereich = 'urlaubkonto';
--   delete from public.app_state_bereich_standard where bereich = 'urlaubkonto';
--   (le client retombe alors sur le standard du code ; pour revenir à l'état
--   d'avant, rejouer aussi le commit de roles.js / repository.js)
-- =============================================================================

do $do$
declare
  v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog where recht = 'schreiben.urlaubkonto');
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('schreiben.urlaubkonto', 'schreiben', 'Personal & Kosten', 'Urlaubskonten (Anspruch, Übertrag)',
       'Darf im Bereich „Urlaubskonten (Anspruch, Übertrag)“ schreiben: anlegen, ändern, löschen. Ohne dieses Recht nur lesen.',
       array['master', 'chefin', 'verwaltung', 'lohn']::text[], array['master', 'chefin']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster then
    insert into public.role_permissions (rolle, permission)
    select distinct rp.rolle, 'schreiben.urlaubkonto'
      from public.role_permissions rp
     where rp.permission = 'schreiben.verwaltung'
    on conflict do nothing;
    insert into public.role_permissions (rolle, permission) values
      ('administrator', 'schreiben.urlaubkonto'),
      ('lohn',          'schreiben.urlaubkonto')
    on conflict do nothing;
  end if;
  if to_regclass('public.app_state_bereich_standard') is not null then
    insert into public.app_state_bereich_standard (bereich, drole) values
      ('urlaubkonto', 'master'), ('urlaubkonto', 'chefin'), ('urlaubkonto', 'verwaltung'), ('urlaubkonto', 'lohn')
    on conflict do nothing;
  end if;
  if to_regclass('public.app_state_schreibmatrix') is not null then
    insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
      ('state:antraege', 'urlaubkonto'), ('state:qualis', 'urlaubkonto'), ('state:statistik', 'urlaubkonto')
    on conflict do nothing;
  end if;
end
$do$;
