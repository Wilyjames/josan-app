-- =============================================================================
-- K1-UNTERKUNFT-ADRESSEN · 30.10.2026 — DIE BAUSTELLEN-ADRESSE HAT EIN RECHT.
-- =============================================================================
-- Inhaber, 30.10 ~22:55 Paris : « il doit aussi pouvoir de son module mettre les
-- adresses des Baustellen pour que ça marche et cela doit être mis dans un panel
-- central pour toute l'app ».
--
-- BEFUND (gemessen, PGlite) : stammdaten.baustellenAdr fiel in der Feldprojektion
-- von 20261028020400 in « rest » = Gruppe stamm (Bereiche plan, verwaltung,
-- stammdaten_import). Der Unterkunft-Verantwortliche wurde vom Server abgewiesen,
-- obwohl er die Adressen braucht (Entfernung, Bedarf, Fahrgemeinschaft).
--
-- DER GESTE (additiv) :
--   · neues Recht 'baustellen.adresse_bearbeiten' (Katalog + Standard-Zeilen) ;
--     Standard = wer heute Baustellen schreibt (administrator, geschaeftsfuehrung,
--     einsatzleiter, teamleiter, verwaltung) + unterkunft. Die Zeilen fallen NUR,
--     wenn der Katalog-Eintrag in diesem Lauf neu entsteht : ein zweiter Lauf legt
--     nichts wieder an, was der Inhaber inzwischen entzogen hat.
--   · neue Feldgruppe 'baustellen_adresse' : ihre Bereiche sind die der Gruppe
--     stamm IM AUGENBLICK DES LAUFS (wer heute schreibt, schreibt weiter — kein
--     bestehendes Recht wird entzogen), dazu das neue Recht, das auch die CLÉ
--     öffnet (oeffnet, wie die Gruppen lohn / kraftstoff).
--   · baustellenAdr und das neue Feld baustellenAdrFelder (Straße, PLZ, Ort, Land,
--     Koordinaten) gehören dieser Gruppe. Kein anderes Feld bewegt sich.
--
-- KEINE Funktion, KEINE Tabelle : der Schema-Manifest bewegt sich nicht.
-- Rejouable : on conflict do nothing, jsonb_set idempotent.
-- ROLLBACK :
--   update public.app_state_feldprojektion set form = form #- '{teile,baustellenAdr}' #- '{teile,baustellenAdrFelder}'
--    where grundschluessel = 'app:stammdaten';
--   delete from public.app_state_feldgruppe where grundschluessel = 'app:stammdaten' and gruppe = 'baustellen_adresse';
--   delete from public.role_permissions where permission = 'baustellen.adresse_bearbeiten';
--   delete from public.rechte_katalog where recht = 'baustellen.adresse_bearbeiten';
-- =============================================================================

do $$
begin
  if to_regclass('public.rechte_katalog') is not null then
    with neu as (
      insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
        ('baustellen.adresse_bearbeiten', 'sonder', 'Planung', 'Baustellen-Adressen bearbeiten',
         'Trägt die Adresse jeder Baustelle ein (Straße, PLZ, Ort, Land) — im zentralen Panel, aus den Stammdaten, der Unterkunft und Kraftstoff. Prüft der Server.',
         array['master', 'chefin', 'einsatzleiter', 'teamleiter', 'verwaltung', 'unterkunft']::text[], array['master']::text[])
      on conflict (recht) do nothing
      returning recht
    )
    insert into public.role_permissions (rolle, permission)
    select r.rolle::public.rolle, neu.recht
    from neu cross join (values ('administrator'), ('geschaeftsfuehrung'), ('einsatzleiter'), ('teamleiter'),
                                ('verwaltung'), ('unterkunft')) as r(rolle)
    on conflict do nothing;
  end if;

  -- Sans la projection des champs (bancs qui rejouent sans 020000 / 020400) :
  -- rien à classer, la migration se tait.
  if to_regclass('public.app_state_feldgruppe') is null or to_regclass('public.app_state_feldprojektion') is null then
    return;
  end if;

  insert into public.app_state_feldgruppe (grundschluessel, gruppe, bereiche, rechte, oeffnet, notiz)
  select 'app:stammdaten', 'baustellen_adresse',
         coalesce((select g.bereiche from public.app_state_feldgruppe g
                    where g.grundschluessel = 'app:stammdaten' and g.gruppe = 'stamm'), '{plan,verwaltung}'::text[]),
         '{baustellen.adresse_bearbeiten}'::text[], true,
         'K1 30.10.2026 : baustellenAdr + baustellenAdrFelder — Bereiche wie stamm beim Lauf, dazu das Recht baustellen.adresse_bearbeiten.'
  on conflict (grundschluessel, gruppe) do nothing;

  update public.app_state_feldprojektion
     set form = jsonb_set(jsonb_set(form, '{teile,baustellenAdr}', '{"g":"baustellen_adresse"}'::jsonb, true),
                          '{teile,baustellenAdrFelder}', '{"g":"baustellen_adresse"}'::jsonb, true)
   where grundschluessel = 'app:stammdaten'
     and jsonb_typeof(form -> 'teile') = 'object'
     and ((form #> '{teile,baustellenAdr}') is distinct from '{"g":"baustellen_adresse"}'::jsonb
          or (form #> '{teile,baustellenAdrFelder}') is distinct from '{"g":"baustellen_adresse"}'::jsonb);
end;
$$;
