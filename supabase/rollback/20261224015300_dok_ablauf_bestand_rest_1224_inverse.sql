-- 20261224015300, retour : les cloches réunies ici sont rouvertes (celles que personne n'a touchées depuis), les listes complétées reprennent leur texte, les listes neuves sont retirées.
do $z1$
declare v_intern text := coalesce(current_setting('josan.intern', true), '');
begin
  if to_regclass('public.dok_ablauf_gebuendelt_1224') is null or not exists (select 1 from pg_attribute where attrelid = 'public.dok_ablauf_gebuendelt_1224'::regclass and attname = 'lauf' and not attisdropped) then return; end if;
  perform set_config('josan.intern', 'on', true);
  delete from public.notifications n where n.typ = 'dokument_ablauf_liste' and n.quelle_id = 'dok-ablauf-liste:bestand-1224'
     and exists (select 1 from public.dok_ablauf_gebuendelt_1224 b where b.lauf = '20261224015300')
     and not exists (select 1 from public.dok_ablauf_gebuendelt_1224 b join public.notifications x on x.id = b.notification_id where b.lauf is null and x.empfaenger_id = n.empfaenger_id);
  update public.notifications n set titel = b.vorher ->> 'titel', text = b.vorher ->> 'text', daten = nullif(b.vorher -> 'daten', 'null'::jsonb), created_at = (b.vorher ->> 'created_at')::timestamptz,
         gelesen_am = (b.vorher ->> 'gelesen_am')::timestamptz, bestaetigt_am = (b.vorher ->> 'bestaetigt_am')::timestamptz, abgelehnt_am = (b.vorher ->> 'abgelehnt_am')::timestamptz, zurueckgezogen_am = (b.vorher ->> 'zurueckgezogen_am')::timestamptz
    from public.dok_ablauf_gebuendelt_1224 b where b.lauf = '20261224015300:liste' and n.id = b.notification_id;
  update public.notifications n set zurueckgezogen_am = null from public.dok_ablauf_gebuendelt_1224 b where b.lauf = '20261224015300' and n.id = b.notification_id and n.zurueckgezogen_am = b.am;
  -- la liste du Bestand : ce que 015000 seul avait réuni
  update public.dok_ablauf_gesagt_1224 s set liste = null where s.liste = 'dok-ablauf-liste:bestand-1224'
     and not exists (select 1 from public.dok_ablauf_gebuendelt_1224 b join public.notifications x on x.id = b.notification_id where b.lauf is null and x.quelle_id = s.quelle_id);
  delete from public.dok_ablauf_gebuendelt_1224 where lauf like '20261224015300%';
  perform set_config('josan.intern', v_intern, true);
end
$z1$;
