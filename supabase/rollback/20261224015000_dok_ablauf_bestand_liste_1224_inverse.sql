-- 20261224015000, retour : les cloches réunies sont rouvertes (celles que personne n'a touchées depuis), la liste du Bestand est retirée. Rien n'est effacé que la table du retour.
do $z1$
declare v_intern text := coalesce(current_setting('josan.intern', true), '');
begin
  if to_regclass('public.dok_ablauf_gebuendelt_1224') is null then return; end if;
  perform set_config('josan.intern', 'on', true);
  update public.notifications n set zurueckgezogen_am = null from public.dok_ablauf_gebuendelt_1224 b where n.id = b.notification_id and n.zurueckgezogen_am = b.am;
  delete from public.notifications where typ = 'dokument_ablauf_liste' and quelle_id = 'dok-ablauf-liste:bestand-1224';
  if to_regclass('public.dok_ablauf_gesagt_1224') is not null then update public.dok_ablauf_gesagt_1224 set liste = null where liste = 'dok-ablauf-liste:bestand-1224'; end if;
  perform set_config('josan.intern', v_intern, true);
end
$z1$;
drop table if exists public.dok_ablauf_gebuendelt_1224;
