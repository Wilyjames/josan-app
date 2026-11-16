-- =============================================================================
-- HOTFIX 13.11 (ordre du propriétaire) — L'INTERRUPTEUR « ARBEITSZEITREGELUNG »
-- DANS L'APP.
--
-- La Arbeitszeitregelung (ArbZG-Prüfung) est la clé read_from
-- ["planung:arbzg_streng"] : « an » = contrôle et avertissements ArbZG ;
-- toute autre valeur ou absente = AUS (rien ne s'affiche, rien ne bloque).
-- Jusqu'ici elle ne se changeait que par SQL. Désormais un écran de l'app
-- (Stammdaten → « Arbeitszeitregelung ») l'écrit, par CETTE fonction seule.
--
--  ① LE DROIT : sonder.arbzg_regelung (catalogue, standard ['chefin','master'],
--    jamais retirable au master). Semé UNE fois à geschaeftsfuehrung (chefin)
--    et administrator (master). Aucun droit retiré.
--  ② LA PORTE : public.arbzg_regelung_setzen(p_an boolean) — security definer,
--    juge hat_recht('sonder.arbzg_regelung') (42501 sinon), écrit SEULEMENT la
--    clé planung:arbzg_streng de read_from (jsonb ||, une instruction : les
--    autres clés ne bougent pas), rend { an, vorher, nachher }.
--  ③ LA TRACE : une entrée du Verlauf (verlauf_anhaengen, domaine « system »,
--    aktion « arbzg_regelung », ref « planung:arbzg_streng », vorher/nachher
--    an|aus) — qui (auth.uid()), quand (now()), an/aus.
--  ④ REVOKE public, anon ; GRANT authenticated seulement.
--
-- Rejouable : create or replace, on conflict, semis au PREMIER passage.
-- AUS reste AUS : poser la migration ne change pas la clé.
-- ROLLBACK : drop function if exists public.arbzg_regelung_setzen(boolean) ;
--   le droit reste au catalogue (inerte).
-- Banc : src/__tests__/hotfix-arbzg-regelung-schalter-pglite-1113.test.js
-- =============================================================================

-- ① le droit -------------------------------------------------------------------
do $do$
declare
  v_erster boolean := true;
begin
  if to_regclass('public.rechte_katalog') is not null then
    v_erster := not exists (select 1 from public.rechte_katalog where recht = 'sonder.arbzg_regelung');
    insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
      ('sonder.arbzg_regelung', 'sonder', 'Planung', 'Arbeitszeitregelung ein- und ausschalten',
       'Schaltet die Arbeitszeitregelung (ArbZG-Prüfung) im Wochenplan an oder aus. Aus: keine ArbZG-Prüfung, keine ArbZG-Warnung, nichts wird gesperrt. Jede Änderung steht im Verlauf. Prüft der Server.',
       array['chefin', 'master']::text[], array['master']::text[])
    on conflict (recht) do nothing;
  end if;
  if v_erster then
    insert into public.role_permissions (rolle, permission) values
      ('geschaeftsfuehrung', 'sonder.arbzg_regelung'),
      ('administrator', 'sonder.arbzg_regelung')
    on conflict do nothing;
  end if;
end
$do$;

-- ② + ③ la porte -----------------------------------------------------------------
create or replace function public.arbzg_regelung_setzen(p_an boolean)
returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_vorher text;
  v_nachher text;
begin
  if not coalesce(public.hat_recht('sonder.arbzg_regelung'), false) then
    raise exception 'Die Arbeitszeitregelung kann nur die Geschäftsführung umschalten (sonder.arbzg_regelung).' using errcode = '42501';
  end if;
  if p_an is null then
    raise exception 'Arbeitszeitregelung: an oder aus angeben.' using errcode = '22023';
  end if;
  v_nachher := case when p_an then 'an' else 'aus' end;
  select case when c.value ->> 'planung:arbzg_streng' = 'an' then 'an' else 'aus' end
    into v_vorher
    from public.app_config c where c.key = 'read_from';
  v_vorher := coalesce(v_vorher, 'aus');

  insert into public.app_config as c (key, value, geaendert_von, geaendert_am)
  values ('read_from', jsonb_build_object('planung:arbzg_streng', v_nachher), auth.uid(), now())
  on conflict (key) do update
     set value = (case when jsonb_typeof(c.value) = 'object' then c.value else '{}'::jsonb end)
                 || jsonb_build_object('planung:arbzg_streng', v_nachher),
         geaendert_von = auth.uid(),
         geaendert_am = now();

  perform public.verlauf_anhaengen(jsonb_build_array(jsonb_build_object(
    'id', 'arbzg-regelung-' || replace(gen_random_uuid()::text, '-', ''),
    'domaene', 'system',
    'aktion', 'arbzg_regelung',
    'ref', 'planung:arbzg_streng',
    'vorher', v_vorher,
    'nachher', v_nachher,
    'grund', 'Arbeitszeitregelung (ArbZG-Prüfung) ' || v_nachher)));

  return jsonb_build_object('an', p_an, 'vorher', v_vorher, 'nachher', v_nachher);
end $$;
revoke all on function public.arbzg_regelung_setzen(boolean) from public, anon;
grant execute on function public.arbzg_regelung_setzen(boolean) to authenticated;

comment on function public.arbzg_regelung_setzen(boolean) is
  'HOTFIX 13.11 : schaltet read_from[planung:arbzg_streng] an/aus (nur diese Taste), mit Recht sonder.arbzg_regelung und Eintrag im Verlauf.';
