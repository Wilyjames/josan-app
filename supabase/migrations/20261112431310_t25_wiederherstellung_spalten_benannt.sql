-- =============================================================================
--  T25 · 431310 (12.11.2026, A.chef-lib / M2.chef-lib-a) — la restauration nomme ses colonnes.
--  Numéro 20261112431310 (réserve M2 431300–431390). À POSER DANS LA MÊME POSE que 20261112431300,
--  ordre dur 431300 → 431310 (verdict A.mig …omwq, T25).
--
--  LE DÉFAUT (prouvé par A.mig) : wiederherstellung_tabellen ② réinsère la photo par
--  « insert into public.<t> select * from jsonb_populate_recordset(…) ». Une colonne GÉNÉRÉE (431300 en pose
--  quatre : deleted_at) refuse toute valeur : la table entière échoue, l'erreur est avalée par
--  « exception when others » — et ① l'a déjà vidée. La restauration VIDAIT donc ces tables en silence.
--  LE GESTE : la fonction est reprise MOT POUR MOT de 20260912380000 ; seule l'insertion ② change :
--  les colonnes sont NOMMÉES, sans les colonnes générées ni supprimées (attgenerated = '', not attisdropped),
--  comme scripts/sicherung/wiederherstellen.mjs (T18). « overriding system value » garde la valeur photographiée
--  d'une colonne identity (sans effet sur les autres). Droits inchangés.
--  ET (M2, 13:33Z) : plus AUCUNE erreur avalée en ②. Une table qui refuse sa photo lève une exception qui la
--  nomme : toute la restauration est annulée (① compris), au lieu de rendre un compte « réussi » sur des tables vides.
--  ROLLBACK : rejouer la définition de 20260912380000 (create or replace), APRÈS avoir retiré 431300.
--  Banc : src/__tests__/t25-1112/t25-wiederherstellung-generiert-pglite.test.js
-- =============================================================================

create or replace function public.wiederherstellung_tabellen(p_sicherung_id uuid)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  r record; k record; n int; spalten text; runde int := 0; fortschritt boolean := true;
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
      -- T25 (431310) : les colonnes NOMMÉES, sans les colonnes générées (une colonne générée refuse
      -- toute valeur : « select * » faisait échouer la table entière, en silence).
      select string_agg(quote_ident(a.attname), ', ' order by a.attnum) into spalten
        from pg_attribute a
       where a.attrelid = format('public.%I', r.tabelle)::regclass
         and a.attnum > 0 and not a.attisdropped and a.attgenerated = '';
      execute format(
        'insert into public.%1$I (%2$s) overriding system value select %2$s from jsonb_populate_recordset(null::public.%1$I, $1) on conflict do nothing',
        r.tabelle, spalten) using r.zeilen;
      get diagnostics n = row_count;
      n_tab := n_tab + 1; n_zeilen := n_zeilen + n;
    exception when others then
      -- T25 (431310, M2 13:33Z) : AUCUNE erreur avalée. ① a déjà vidé les tables : une table qui refuse
      -- sa photo ferait une perte silencieuse. On lève : la transaction entière est annulée, ① compris,
      -- et rien n'est perdu ; le message nomme la table.
      raise exception 'Wiederherstellung: % abgelehnt (%)', r.tabelle, sqlerrm using errcode = sqlstate;
    end;
  end loop;

  return jsonb_build_object('tabellen', n_tab, 'zeilen', n_zeilen,
                            'geloescht', n_geloescht, 'runden', runde,
                            'sicherung_id', p_sicherung_id);
end $$;

revoke all on function public.wiederherstellung_tabellen(uuid) from public, anon;
grant execute on function public.wiederherstellung_tabellen(uuid) to authenticated, service_role;
