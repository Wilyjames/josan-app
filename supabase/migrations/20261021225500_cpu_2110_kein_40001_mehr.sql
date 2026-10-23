-- ============================================================
--  21.10.2026, 22:55 : LE CPU DE LA PRODUCTION. AUCUNE FONCTION DE LA MAISON
--  NE LÈVE PLUS 40001.
--
--  LA MESURE. Depuis le 14.10 au moins, la base de production passait 98,7 %
--  de son travail en transactions annulées : 293 361 509 annulations contre
--  3 905 796 validations entre le redémarrage du 16.10 (13:21 UTC) et le
--  21.10 au soir, environ 870 par seconde, jour et nuit. Toutes portaient la
--  même erreur, « fiche_geaendert », levée par stammdaten_fiche_schreiben.
--  Le tableau de bord le disait aussi : « Your project is currently facing
--  high CPU usage ».
--
--  LA CAUSE. stammdaten_fiche_schreiben (20261010130000) et lohnsatz_schreiben
--  (20261010150000) disent « la ligne a bougé depuis la lecture » par
--  errcode = '40001'. Or 40001 est le code de serialization_failure, et
--  PostgREST 14 (celui de la production, « PostgREST 14.5 ») le prend pour
--  un conflit PASSAGER : il rejoue la transaction, encore et encore, tant
--  qu'elle échoue. Une collision VRAIE ne passe jamais : la boucle est sans
--  fin. Supabase le documente, mot pour mot notre cas :
--  https://supabase.com/docs/guides/troubleshooting/high-cpu-and-infinite-transaction-retries-when-using-custom-error-codes-in-rpc-functions-77326b
--  Corrigé dans PostgREST 16, pas encore livré.
--
--  CE QUE LES JOURNAUX MONTRAIENT, ET QU'ON A D'ABORD MAL LU. Une clé
--  refusée à la fois par processus PostgREST, et chaque boucle née 58 à
--  115 ms après une écriture réussie de sa ligne : une seule requête de
--  l'app, une collision ordinaire, puis le serveur qui ne lâche plus. Six
--  clés en une semaine (ijjn63x, honnore-nzoupet-kaptuemen, opfv5cl,
--  o26s4b1, 1nap0aq, rbz4cl6). Les quatre premières se sont tues ensemble au
--  redémarrage du 16.10 ; aucun appareil n'était en cause, et la passerelle
--  d'API n'en voyait aucune.
--
--  LE REMÈDE, celui de la documentation : PT409. PostgREST le rend en HTTP
--  409 Conflict, sans rejouer. Le message (« fiche_geaendert »,
--  « satz_geaendert ») et le détail (la clé) ne changent pas : le client les
--  reconnaît à leur message (stammdatenTabellen.js), il n'y a rien à
--  reprendre de son côté pour que la collision reste une collision.
--
--  CE QUE CETTE MIGRATION NE FAIT PAS. Elle n'arrête pas les boucles déjà
--  lancées : une transaction en cours garde l'ancienne fonction. Il faut
--  terminer leurs processus (pg_terminate_backend sur le pid que le journal
--  nomme, process_id de la ligne « fiche_geaendert ») ou redémarrer le
--  projet. C'est un geste de production, à Wilfrid.
--
--  LES CORPS CI-DESSOUS sont ceux EN SERVICE au 21.10 (pg_get_functiondef,
--  identiques à l'octet entre les deux mondes : md5 du corps
--  f396e0267dd1db2317649d3ad610dce5 et 43caf4720b4083667afdf51d80177a48).
--  Seul le code d'erreur change ; les droits d'exécution sont conservés par
--  create or replace.
-- ============================================================

CREATE OR REPLACE FUNCTION public.stammdaten_fiche_schreiben(p_liste jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  e jsonb; v_ref text; v_ist bigint; v_da boolean; v_erw bigint; v_id uuid;
  v_raus jsonb := '[]'::jsonb;
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if not public.authorize('mitarbeiter.write') then
    raise exception 'Keine Berechtigung — Mitarbeiter-Stammdaten' using errcode = '42501';
  end if;
  if p_liste is null or jsonb_typeof(p_liste) <> 'array' then
    raise exception 'Liste fehlt' using errcode = '22023';
  end if;

  for e in select value from jsonb_array_elements(p_liste) loop
    v_ref := case when e ? 'fiche' then public.sd_text(e -> 'fiche', 'id') else e ->> 'ref' end;
    if coalesce(v_ref, '') = '' then
      raise exception 'Fiche ohne id' using errcode = '22023';
    end if;
    select m.fiche_version into v_ist from public.mitarbeiter m where m.source_key = v_ref for update;
    v_da := found;
    v_erw := case when jsonb_typeof(e -> 'version') = 'number' then (e ->> 'version')::bigint end;
    if v_da and (v_erw is null or v_erw <> v_ist) then
      raise exception 'fiche_geaendert' using errcode = 'PT409', detail = v_ref;
    end if;
    if e ? 'fiche' then
      v_id := public.sd_fiche_ablegen(e -> 'fiche', 'app');
    else
      v_id := public.sd_austritt_ablegen(v_ref, e -> 'austritt');
    end if;
    if v_id is null then
      raise exception 'Fiche ohne Namen' using errcode = '22023', detail = v_ref;
    end if;
    select m.fiche_version into v_ist from public.mitarbeiter m where m.id = v_id;
    v_raus := v_raus || jsonb_build_array(jsonb_build_object('ref', v_ref, 'version', v_ist, 'id', v_id));
  end loop;
  return jsonb_build_object('ok', true, 'fichen', v_raus);
end $function$;

CREATE OR REPLACE FUNCTION public.lohnsatz_schreiben(p_liste jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare e jsonb; v_key text; v_ist numeric; v_alt numeric; v_neu numeric; v_n int := 0;
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if not (public.authorize('lohn.write') and public.authorize('lohnsatz.select')) then
    raise exception 'Keine Berechtigung — Stundenlöhne' using errcode = '42501';
  end if;
  if p_liste is null or jsonb_typeof(p_liste) <> 'array' then
    raise exception 'Liste fehlt' using errcode = '22023';
  end if;

  for e in select value from jsonb_array_elements(p_liste) loop
    v_alt := case when jsonb_typeof(e -> 'alt') = 'number' then round((e ->> 'alt')::numeric, 4) end;
    v_neu := case when jsonb_typeof(e -> (case when e ? 'zusatz_funktion' then 'zusatz' else 'satz' end)) = 'number'
                  then (e ->> (case when e ? 'zusatz_funktion' then 'zusatz' else 'satz' end))::numeric end;
    if e ? 'zusatz_funktion' then
      if coalesce(e ->> 'zusatz_funktion', '') = '' then raise exception 'Funktion fehlt' using errcode = '22023'; end if;
      v_key := public.funktionszusatz_quelle(e ->> 'zusatz_funktion');
      select t.zusatz into v_ist from public.lohn_funktionszusaetze t where t.source_key = v_key for update;
      if v_ist is distinct from v_alt then
        raise exception 'satz_geaendert' using errcode = 'PT409', detail = v_key;
      end if;
      if v_neu is null then
        delete from public.lohn_funktionszusaetze where source_key = v_key;
      else
        insert into public.lohn_funktionszusaetze as t (funktion, zusatz, gueltig_ab, source_key, geaendert_von)
        values (e ->> 'zusatz_funktion', v_neu, date '1970-01-01', v_key, auth.uid())
        on conflict (source_key) do update set zusatz = excluded.zusatz, geaendert_von = excluded.geaendert_von, geaendert_am = now();
      end if;
    else
      if coalesce(e ->> 'ref', '') = '' or (e ->> 'art') not in ('grundlohn', 'funktionssatz', 'eigener_zusatz')
         or ((e ->> 'art') <> 'grundlohn' and coalesce(e ->> 'funktion', '') = '') then
        raise exception 'Satz unvollständig' using errcode = '22023';
      end if;
      v_key := public.lohnsatz_quelle(e ->> 'ref', e ->> 'art', case when e ->> 'art' = 'grundlohn' then null else e ->> 'funktion' end);
      select t.satz into v_ist from public.lohn_stundensaetze t where t.source_key = v_key for update;
      if v_ist is distinct from v_alt then
        raise exception 'satz_geaendert' using errcode = 'PT409', detail = v_key;
      end if;
      if v_neu is null then
        delete from public.lohn_stundensaetze where source_key = v_key;
      else
        insert into public.lohn_stundensaetze as t (mitarbeiter_ref, mitarbeiter_id, art, funktion, satz, gueltig_ab, source_key, geaendert_von)
        values (e ->> 'ref', public.lohn_ma_uuid(e ->> 'ref'), (e ->> 'art')::public.lohn_satz_art,
                case when e ->> 'art' = 'grundlohn' then null else e ->> 'funktion' end,
                v_neu, date '1970-01-01', v_key, auth.uid())
        on conflict (source_key) do update set satz = excluded.satz, geaendert_von = excluded.geaendert_von, geaendert_am = now();
      end if;
    end if;
    v_n := v_n + 1;
  end loop;
  return jsonb_build_object('ok', true, 'geschrieben', v_n);
end $function$;

-- La garde de la migration : plus une seule fonction de la maison ne lève 40001.
do $$
declare v_reste text;
begin
  select string_agg(n.nspname || '.' || p.proname, ', ') into v_reste
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.prosrc ~ '40001';
  if v_reste is not null then
    raise exception 'encore 40001 dans : %', v_reste;
  end if;
end $$;
