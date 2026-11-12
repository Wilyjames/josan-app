-- =============================================================================
--  07.11.2026 · ORDRE DE LE PROPRIÉTAIRE « répare en base sans notification ».
--  Le 06.11 à 23:20:26Z, la cascade d'une modification de Baustelle a retiré
--  de state:wa les 24 envois de la KW45 (02.11-08.11.26), posés le 01.11.
--  Effet : la semaine en cours a disparu du portail de tous les Mitarbeiter.
--
--  Réparation : on REMET ces 24 envois, tels que le journal (event_log,
--  wochenplan_versand.delete) les a gardés, par le chemin de l'app :
--  la clé KV state:wa (le miroir trg_95_kv_spiegel → kvs_wa recrée les
--  lignes de wochenplan_versand). Aucune notification, aucune suppression.
--  Une clé déjà présente n'est jamais écrasée. Rejouable : la 2e fois, rien.
--  Vérification dans la même transaction : sinon tout est annulé.
--  ROLLBACK : retirer ces 24 clés de state:wa (ne pas le faire sans décision).
-- =============================================================================
do $$
declare
  v_patch  jsonb;
  v_n      int;
  v_avant  int;
  v_apres  int;
begin
  select coalesce(jsonb_object_agg(e.payload->>'woche_tag' || '_' || (e.payload->>'name_schluessel'), e.payload->'daten'), '{}'::jsonb),
         count(*)
    into v_patch, v_n
    from public.event_log e
   where e.typ = 'wochenplan_versand.delete'
     and e.am between timestamptz '2026-11-06 23:20:00+00' and timestamptz '2026-11-06 23:21:00+00'
     and e.payload->>'woche_tag' = '02.11-08.11.26'
     and not exists (select 1 from public.wochenplan_versand w
                      where w.woche_tag = e.payload->>'woche_tag' and w.name_schluessel = e.payload->>'name_schluessel');
  raise notice 'kw45 : % envoi(s) à remettre', v_n;
  if v_n = 0 then return; end if;

  select count(*) into v_avant from public.wochenplan_versand where woche_tag = '02.11-08.11.26';

  update public.app_state s
     set value = (v_patch || coalesce(case when jsonb_typeof(s.value::jsonb) = 'object' then s.value::jsonb end, '{}'::jsonb))::text,
         version = s.version + 1,
         updated_at = now()
   where s.key = 'state:wa';

  -- si le miroir n'a pas recréé les lignes (schreib_zeile), on les pose ici, comme kvs_wa le ferait
  insert into public.wochenplan_versand (woche_tag, name_schluessel, gesendet_am, daten, kv_version)
  select split_part(k, '_', 1), substr(k, position('_' in k) + 1),
         coalesce(public.kv_ts(v #>> '{}'), now()), v,
         (select version from public.app_state where key = 'state:wa')
    from jsonb_each(v_patch) as p(k, v)
  on conflict (woche_tag, name_schluessel) do nothing;

  select count(*) into v_apres from public.wochenplan_versand where woche_tag = '02.11-08.11.26';
  raise notice 'kw45 : lignes avant %, après %', v_avant, v_apres;
  if v_apres - v_avant <> v_n then
    raise exception 'kw45 : % attendues, % posées — tout est annulé', v_n, v_apres - v_avant;
  end if;
  if not (select (value::jsonb) ?& array(select jsonb_object_keys(v_patch)) from public.app_state where key = 'state:wa') then
    raise exception 'kw45 : state:wa ne porte pas les clés remises — tout est annulé';
  end if;
end $$;
