-- ROLLBACK de 20261130140000_papierkorb_zeitbefund_monat_zu.sql (L8, nuit 30.11).
-- Rejoue papierkorb_wiederherstellen de 20261030340000 (le corps de prod, md5 e32af206f8cf2134c5d4f983cc255dcf),
-- droits à l'identique ; puis retire les deux fonctions de la garde. Aucune donnée touchée, aucun DELETE de ligne.
-- (L'interrupteur read_from["papierkorb:zeitbefund_monat_zu_1130"] peut rester : sans la garde, il ne lit plus rien.)
create or replace function public.papierkorb_wiederherstellen(p_id uuid)
returns jsonb
language plpgsql volatile
security definer set search_path = public, pg_temp
as $$
declare
  v_r     jsonb;
  p       public.papierkorb%rowtype;
  v_name  text;
  v_rolle text;
  v_text  text;
begin
  v_r := public.papierkorb_wiederherstellen_innen(p_id);
  if not coalesce((v_r ->> 'ok')::boolean, false) then return v_r; end if;
  select * into p from public.papierkorb where id = p_id;
  select coalesce(nullif(btrim(m.name), ''), nullif(btrim(pr.name), ''), pr.email) into v_name
    from public.profiles pr left join public.mitarbeiter m on m.id = pr.mitarbeiter_uuid
   where pr.id = auth.uid();
  v_rolle := case when coalesce(current_setting('request.jwt.claims', true), '') = '' then 'service'
                  else array_to_string(public.aktuelle_rollen(), ',') end;
  v_text := 'wiederhergestellt von ' || coalesce(v_name, v_rolle, 'System') || ' am '
            || to_char(now() at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI')
            || coalesce(', Grund: ' || nullif(btrim(p.grund), ''), '');
  insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, tabelle, ref_id, ref_text,
                                nachher, grund, payload, demo)
  values (now(), 'papierkorb.wiederhergestellt',
          case p.domaene when 'plan' then 'plan' when 'ln' then 'ln'
                         when 'antraege' then 'antraege' when 'sonstige_antraege' then 'antraege'
                         else 'verwaltung' end,
          'papierkorb_wiederhergestellt', auth.uid(), v_name, v_rolle, 'papierkorb', p.id,
          p.schluessel || ' · ' || coalesce(v_r ->> 'id', p.eintrag_id, ''),
          v_text, p.grund,
          jsonb_strip_nulls(jsonb_build_object('papierkorb_id', p.id, 'domaene', p.domaene, 'teil', p.teil,
            'schluessel', p.schluessel, 'eintrag_id', p.eintrag_id, 'version', v_r -> 'version',
            'entfernt_am', p.entfernt_am, 'umgeschluesselt', v_r -> 'umgeschluesselt')),
          p.schluessel like 'demo:%');
  return v_r;
end $$;
revoke all on function public.papierkorb_wiederherstellen(uuid) from public, anon;
grant execute on function public.papierkorb_wiederherstellen(uuid) to authenticated, service_role;

drop function if exists public.papierkorb_zeitbefund_monat_zu(uuid);
drop function if exists public.papierkorb_zeitbefund_monat_zu_an();
