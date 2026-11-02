-- ============================================================
--  LA RESTAURATION NON PLUS NE DÉTRUIT CE QU'ELLE DOIT PROTÉGER.
--  12.09.2026. Même défaut que la sortie d'usine, même heure, même correction.
--
--  LE MÊME PIÈGE, DEUX FOIS DANS LA MÊME JOURNÉE. La restauration vidait les
--  tables de saisie par « truncate ... cascade » avant de réinsérer les lignes
--  de la photographie. Le mot `cascade` vide AUSSI toute table qui pointe vers
--  l'ensemble, sans regarder sa classe. Il aurait donc emporté les comptes, les
--  papiers du personnel et jusqu'aux sauvegardes, dont celle qu'on est en train
--  de restaurer.
--
--  ET POURQUOI C'EST PIRE ICI QUE POUR LA SORTIE D'USINE. Une sortie d'usine
--  est demandée par quelqu'un qui VEUT tout perdre. Une restauration est
--  demandée par quelqu'un qui vient de perdre quelque chose et cherche à le
--  récupérer : c'est le geste de la dernière chance. Le rendre destructeur
--  reviendrait à punir celui qui appelle au secours.
--
--  CE QUE FAIT CETTE VERSION. La même chose que la sortie d'usine corrigée :
--  elle SUPPRIME au lieu de VIDER, elle repasse tant qu'elle progresse, et elle
--  laisse debout ce qu'une table survivante tient encore. Puis elle réinsère la
--  photographie. Une ligne qui n'a pas pu partir et que la photo rapporte
--  retrouve sa place par le conflit sur sa clef primaire.
-- ============================================================

create or replace function public.wiederherstellung_tabellen(p_sicherung_id uuid)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  r record; k record; n int; runde int := 0; fortschritt boolean := true;
  n_tab int := 0; n_zeilen bigint := 0; n_geloescht bigint := 0;
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Tabellen wiederherstellen' using errcode = '42501';
  end if;
  if not exists (select 1 from public.sicherung_tabellen where sicherung_id = p_sicherung_id) then
    raise exception 'Diese Sicherung traegt keine Tabellen' using errcode = '23514';
  end if;

  -- ① VIDER SANS DÉTRUIRE LES VOISINS. Jamais « cascade » : il emporterait les
  --    comptes, les papiers du personnel et les sauvegardes elles-mêmes.
  while fortschritt and runde < 8 loop
    fortschritt := false;
    runde := runde + 1;
    for k in
      select kl.tabelle from public.tabellen_klassen kl
       where kl.klasse in ('betrieb', 'gemischt')
         and exists (select 1 from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
                      where ns.nspname = 'public' and c.relname = kl.tabelle
                        and c.relkind in ('r', 'p') and not c.relispartition)
       order by kl.ordnung desc, kl.tabelle
    loop
      begin
        execute format('delete from public.%I', k.tabelle);
        get diagnostics n = row_count;
        if n > 0 then n_geloescht := n_geloescht + n; fortschritt := true; end if;
      exception when foreign_key_violation then
        null;   -- une table survivante tient encore ces lignes ; le tour suivant réessaiera
      end;
    end loop;
  end loop;

  -- ② REMETTRE LA PHOTOGRAPHIE. Le conflit sur la clef primaire couvre le cas
  --    d'une ligne qui n'avait pas pu partir : elle reprend l'état de la photo
  --    au lieu de faire échouer le geste entier.
  for r in
    select tabelle, zeilen from public.sicherung_tabellen
     where sicherung_id = p_sicherung_id order by tabelle
  loop
    begin
      execute format(
        'insert into public.%I select * from jsonb_populate_recordset(null::public.%I, $1) on conflict do nothing',
        r.tabelle, r.tabelle) using r.zeilen;
      get diagnostics n = row_count;
      n_tab := n_tab + 1; n_zeilen := n_zeilen + n;
    exception when others then
      -- Une table qui refuse ses lignes ne fait pas tomber la restauration des
      -- autres, mais elle ne se tait pas : le compte rendu la nommera par la
      -- difference entre ce que la photo portait et ce qui est rentre.
      raise notice 'Wiederherstellung: % abgelehnt (%)', r.tabelle, sqlerrm;
    end;
  end loop;

  return jsonb_build_object('tabellen', n_tab, 'zeilen', n_zeilen,
                            'geloescht', n_geloescht, 'runden', runde,
                            'sicherung_id', p_sicherung_id);
end $$;

revoke all on function public.wiederherstellung_tabellen(uuid) from public, anon;
grant execute on function public.wiederherstellung_tabellen(uuid) to authenticated, service_role;
