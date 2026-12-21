-- =============================================================================
--  T25 · 431310 v3 (12.11.2026, A.chef-lib / M2.chef-lib-a) — une restauration qui ne perd rien en silence
--  et ne rouvre rien sans le dire. Numéro 20261112431310 (réserve M2 431300–431390). Non posée : amendée.
--  À POSER DANS LA MÊME POSE que 20261112431300, ordre dur 431300 → 431310.
--
--  ① COLONNES NOMMÉES (verdict A.mig …omwq) : ② réinsérait par « select * » ; une colonne générée (431300)
--     faisait échouer la table, l'erreur était avalée, et ① l'avait vidée. Les colonnes sont nommées, sans les
--     générées (comme scripts/sicherung/wiederherstellen.mjs, T18) ; « overriding system value » garde une identity.
--  ② AUCUNE ERREUR AVALÉE (M2 13:33Z) : une table qui refuse sa photo lève, tout est annulé (① compris).
--  ②b EN TOURS (verdict A.mig …tkhw) : une fille refusée pour clé étrangère attend le tour suivant (sa mère
--     rentre d'abord), tant qu'un tour avance ; une table qui reste à la fin lève (23503) et se nomme. Sans cela,
--     l'ordre alphabétique faisait échouer (v2) — ou perdre en silence (prod d'aujourd'hui) — une table fille.
--  ③ TABLES-VERROUS EN DERNIER (banc t-serveur m2/t25-monat-zu-1112) : buero_monatsabschluss et lohn_freigaben
--     sont remises après les autres ; sinon trg_10_monat_offen refuse les heures d'un mois que la photo a clos,
--     et aucune photo d'après une clôture ne se restaure. Aucune garde n'est contournée.
--  ④ CONFIRMATION (décision du propriétaire 13:55Z) : wiederherstellung_pruefen(id) rend, SANS RIEN ÉCRIRE, les
--     mois qui seraient rouverts et les Freigaben qui seraient retirées. wiederherstellung_tabellen(id, p_bestaetigt)
--     refuse (55000, detail = la liste) tant que la liste n'est pas vide et que p_bestaetigt n'est pas true.
--     Liste vide : la restauration passe comme avant, sans paramètre.
--  Signature : (uuid) devient (uuid, boolean default false) ; l'ancienne est retirée (drop function) pour qu'un
--  appel à un argument ne soit pas ambigu. Le client (src/lib/backup.js) n'envoie p_bestaetigt que sur OUI.
--  Droits : les mêmes (authenticated via authorize('config.write'), service_role ; ni public ni anon).
--  ROLLBACK : drop function public.wiederherstellung_tabellen(uuid, boolean); drop function public.wiederherstellung_pruefen(uuid);
--             puis rejouer la définition de 20260912380000 (et retirer 431300 avant).
--  Bancs : src/__tests__/t25-1112/t25-wiederherstellung-generiert-pglite.test.js,
--          src/__tests__/t25-1112/t25-wiederherstellung-monate-pglite.test.js
-- =============================================================================

drop function if exists public.wiederherstellung_tabellen(uuid);

create or replace function public.wiederherstellung_pruefen(p_sicherung_id uuid)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  foto_ab jsonb; foto_fr jsonb; monate jsonb := '[]'::jsonb; freigaben jsonb := '[]'::jsonb;
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Tabellen wiederherstellen' using errcode = '42501';
  end if;
  if not exists (select 1 from public.sicherung_tabellen where sicherung_id = p_sicherung_id) then
    raise exception 'Diese Sicherung traegt keine Tabellen' using errcode = '23514';
  end if;
  select zeilen into foto_ab from public.sicherung_tabellen where sicherung_id = p_sicherung_id and tabelle = 'buero_monatsabschluss';
  select zeilen into foto_fr from public.sicherung_tabellen where sicherung_id = p_sicherung_id and tabelle = 'lohn_freigaben';

  -- Un mois CLOS aujourd'hui que la photo ne porte pas clos : la restauration le rouvrirait.
  -- (Seulement si la table est vidée par ① : classe betrieb/gemischt.)
  if exists (select 1 from public.tabellen_klassen where tabelle = 'buero_monatsabschluss' and klasse in ('betrieb', 'gemischt')) then
    select coalesce(jsonb_agg(jsonb_build_object('monat', a.monat, 'heute', a.status::text, 'foto', f.status) order by a.monat), '[]'::jsonb)
      into monate
      from public.buero_monatsabschluss a
      left join lateral (select x ->> 'status' as status from jsonb_array_elements(coalesce(foto_ab, '[]'::jsonb)) x
                          where x ->> 'monat' = a.monat limit 1) f on true
     where a.status = 'geschlossen' and f.status is distinct from 'geschlossen';
  end if;

  -- Une Freigabe EN VIGUEUR aujourd'hui que la photo ne porte pas en vigueur : la restauration la retirerait.
  if exists (select 1 from public.tabellen_klassen where tabelle = 'lohn_freigaben' and klasse in ('betrieb', 'gemischt')) then
    select coalesce(jsonb_agg(jsonb_build_object('monat', l.monat, 'mitarbeiter_ref', l.mitarbeiter_ref, 'name', l.name,
                                                 'heute', l.status::text, 'foto', f.status) order by l.monat, l.mitarbeiter_ref), '[]'::jsonb)
      into freigaben
      from public.lohn_freigaben l
      left join lateral (select x ->> 'status' as status from jsonb_array_elements(coalesce(foto_fr, '[]'::jsonb)) x
                          where x ->> 'monat' = l.monat and x ->> 'mitarbeiter_ref' = l.mitarbeiter_ref limit 1) f on true
     where l.status = 'freigegeben' and f.status is distinct from 'freigegeben';
  end if;

  return jsonb_build_object('sicherung_id', p_sicherung_id,
                            'monate_geoeffnet', monate, 'freigaben_entfernt', freigaben,
                            'bestaetigung_noetig', jsonb_array_length(monate) + jsonb_array_length(freigaben) > 0);
end $$;

revoke all on function public.wiederherstellung_pruefen(uuid) from public, anon;
grant execute on function public.wiederherstellung_pruefen(uuid) to authenticated, service_role;

create or replace function public.wiederherstellung_tabellen(p_sicherung_id uuid, p_bestaetigt boolean default false)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  r record; k record; n int; spalten text; pruefung jsonb; rest text[]; runde int := 0; fortschritt boolean := true;
  n_tab int := 0; n_zeilen bigint := 0; n_geloescht bigint := 0;
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Tabellen wiederherstellen' using errcode = '42501';
  end if;
  if not exists (select 1 from public.sicherung_tabellen where sicherung_id = p_sicherung_id) then
    raise exception 'Diese Sicherung traegt keine Tabellen' using errcode = '23514';
  end if;

  -- ⓪ T25 (431310 v3, décision du propriétaire 12.11 13:55Z) : CONFIRMATION. Une photo d'avant une clôture
  --    ROUVRE des mois et RETIRE des Freigaben. Sans OUI explicite (p_bestaetigt), on refuse AVANT d'écrire,
  --    et on rend la liste (detail, jsonb). Rien à confirmer : la restauration passe comme avant.
  pruefung := public.wiederherstellung_pruefen(p_sicherung_id);
  if (pruefung ->> 'bestaetigung_noetig')::boolean and not coalesce(p_bestaetigt, false) then
    raise exception 'Wiederherstellung braucht eine Bestätigung: % Monat(e) würden wieder geöffnet, % Lohnfreigabe(n) zurückgenommen',
      jsonb_array_length(pruefung -> 'monate_geoeffnet'), jsonb_array_length(pruefung -> 'freigaben_entfernt')
      using errcode = '55000', detail = pruefung::text;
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

  -- ② REMETTRE LA PHOTOGRAPHIE, EN TOURS (T25 v3, verdict A.mig …tkhw). Une table fille ne rentre qu'après
  --    sa mère (176 clés étrangères relient les tables restaurées ; l'ordre alphabétique met souvent la fille
  --    avant) : une table refusée pour clé étrangère attend le tour suivant, tant qu'un tour avance. Les
  --    tables-verrous (buero_monatsabschluss, lohn_freigaben) ne passent qu'une fois TOUTES les autres rentrées :
  --    sinon trg_10_monat_offen refuserait les heures d'un mois que la photo a clos. Toute autre erreur lève
  --    (aucune erreur avalée : ① a déjà vidé les tables, la transaction entière est annulée). Une table qui
  --    reste à la fin lève et se nomme. Le conflit sur la clef primaire couvre une ligne qui n'avait pas pu partir.
  select coalesce(array_agg(tabelle order by tabelle), '{}') into rest
    from public.sicherung_tabellen where sicherung_id = p_sicherung_id;
  fortschritt := true; runde := 0;
  while fortschritt and cardinality(rest) > 0 loop
    fortschritt := false;
    runde := runde + 1;
    for r in
      select st.tabelle, st.zeilen from public.sicherung_tabellen st
       where st.sicherung_id = p_sicherung_id and st.tabelle = any(rest)
         and (st.tabelle not in ('buero_monatsabschluss', 'lohn_freigaben')
              or not exists (select 1 from unnest(rest) x(t) where x.t not in ('buero_monatsabschluss', 'lohn_freigaben')))
       order by (st.tabelle in ('buero_monatsabschluss', 'lohn_freigaben')), st.tabelle
    loop
      begin
        -- les colonnes NOMMÉES, sans les colonnes générées (une colonne générée refuse toute valeur :
        -- « select * » faisait échouer la table entière, en silence).
        select string_agg(quote_ident(a.attname), ', ' order by a.attnum) into spalten
          from pg_attribute a
         where a.attrelid = format('public.%I', r.tabelle)::regclass
           and a.attnum > 0 and not a.attisdropped and a.attgenerated = '';
        execute format(
          'insert into public.%1$I (%2$s) overriding system value select %2$s from jsonb_populate_recordset(null::public.%1$I, $1) on conflict do nothing',
          r.tabelle, spalten) using r.zeilen;
        get diagnostics n = row_count;
        n_tab := n_tab + 1; n_zeilen := n_zeilen + n;
        rest := array_remove(rest, r.tabelle);
        fortschritt := true;
      exception
        when foreign_key_violation then
          null;   -- sa mère n'est pas encore rentrée : le tour suivant réessaiera
        when others then
          raise exception 'Wiederherstellung: % abgelehnt (%)', r.tabelle, sqlerrm using errcode = sqlstate;
      end;
    end loop;
  end loop;
  if cardinality(rest) > 0 then
    raise exception 'Wiederherstellung: % nicht wiederherstellbar (Fremdschlüssel)', array_to_string(rest, ', ') using errcode = '23503';
  end if;

  return jsonb_build_object('tabellen', n_tab, 'zeilen', n_zeilen,
                            'geloescht', n_geloescht, 'runden', runde,
                            'sicherung_id', p_sicherung_id);
end $$;

revoke all on function public.wiederherstellung_tabellen(uuid, boolean) from public, anon;
grant execute on function public.wiederherstellung_tabellen(uuid, boolean) to authenticated, service_role;
