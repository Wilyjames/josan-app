-- =============================================================================
-- W2 (27.10.2026) — la règle planbar du serveur suit la SPERRREGEL des
-- Stammdaten, et le rattrapage du miroir des pièces ne sonne pas
-- =============================================================================
-- DEMANDE (Inhaber, par la coordination) : le paramètre des Stammdaten
-- (« Sperrregel für die Planung », app:stammdaten.dokumentRegel) est la source ;
-- allumer kv_spiegel.verwaltung_dokumente ne doit pas inonder de cloches
-- « kritisch » ni de todos.
--
-- MESURÉ (Production, lecture seule, 27.10) : dokumentRegel = nur_abgelaufen
-- (« Standard : une Akte incomplète n'arrête pas le Betrieb ; seul un
-- justificatif expiré bloque »). La règle du CLIENT (verwaltung/logic.js
-- maPlanbar), jouée localement sur le KV de Production, bloque AUJOURD'HUI
-- déjà 5 personnes actives : 4 pour une pièce expirée (les 4 que la règle
-- serveur fermerait) et 1 pour une pièce « unklar ». Le miroir ne ferme
-- donc personne que l'écran ne montre déjà fermé.
--
-- CE QUI MANQUAIT AU SERVEUR :
--  ① il ignorait le paramètre : ma_voraussetzung_offen / ma_gesperrte_funktionen
--    jugeaient toujours « nur_abgelaufen ». Maintenant dokument_sperrregel()
--    lit app:stammdaten.dokumentRegel (inconnu ou absent → nur_abgelaufen,
--    comme dokumentRegel() du client) ; « auch_fehlend » ferme aussi un type
--    exigé sans exemplaire ;
--  ② le rattrapage sonnait : le backfill (kvs_verwaltung_dokumente sans valeur
--    d'avant) pose le planbar en silence — journal seul (log_event, still),
--    ni cloche ni todo. Une écriture ordinaire du KV sonne comme avant.
-- RESTE DIFFÉRENT DU CLIENT (moins strict, aucun effet de cloche) : le serveur
-- ne juge pas la Prüfung (une pièce valable mais « unklar » ne ferme pas).
-- Les relectures « plus tard » de la paie (maPlanbarFuerEinsaetze) ne passent
-- pas par ici.
--
-- ROLLBACK : rejouer ma_voraussetzung_offen et ma_gesperrte_funktionen de
-- 20260911100000, mitarbeiter_planbar_setzen et kvs_verwaltung_dokumente de
-- 20261027030400 ; drop function if exists public.dokument_sperrregel();
-- =============================================================================

create or replace function public.dokument_sperrregel()
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case when r in ('nur_abgelaufen', 'auch_fehlend') then r else 'nur_abgelaufen' end
    from (select (select case when public.kv_lesbar(a.value, 'objekt') then a.value::jsonb ->> 'dokumentRegel' end
                    from public.app_state a where a.key = 'app:stammdaten') as r) x
$$;
comment on function public.dokument_sperrregel() is
  'La Sperrregel des Stammdaten (app:stammdaten.dokumentRegel) : nur_abgelaufen (défaut) ou auch_fehlend. Miroir de dokumentRegel() du client.';
revoke all on function public.dokument_sperrregel() from public, anon;
grant execute on function public.dokument_sperrregel() to authenticated, service_role;

create or replace function public.ma_voraussetzung_offen(p_ma uuid)
returns boolean
language sql stable
as $$
  select exists (
    select 1
    from public.dokument_typen t
    where t.aktiv
      -- ① le type conditionne quelqu'un : Pflicht (tout le monde) ou une liste
      --    de fonctions qui touche CELLES de cet homme.
      and (
        t.pflicht
        or exists (
          select 1
          from unnest(coalesce(t.voraussetzung_fuer_funktionen, '{}')) c
          join unnest(coalesce((select m.funktionen from public.mitarbeiter m where m.id = p_ma), '{}')) f
            on public.funktions_code(f) = public.funktions_code(c)
        )
      )
      -- ② il a déjà été déposé (le « manquant » relève du régime de la maison)
      -- W2 27.10.2026 : « nur_abgelaufen » (le défaut) ne juge qu'un type dont
      -- l'homme a un exemplaire ; « auch_fehlend » ferme aussi sans exemplaire.
      and (exists (
        select 1 from public.ma_dokumente d
        where d.mitarbeiter_id = p_ma and d.typ_id = t.id and d.deleted_at is null)
        or public.dokument_sperrregel() = 'auch_fehlend')
      -- ③ et aucun exemplaire encore valable ne le couvre.
      and not public.dokument_typ_gedeckt(p_ma, t.id)
  );
$$;

create or replace function public.ma_gesperrte_funktionen(p_ma uuid)
returns text[]
language plpgsql stable
as $$
declare
  v_funktionen text[];
  v_gesperrt   text[] := '{}';
  v_typ        record;
  v_regel      text := public.dokument_sperrregel();
begin
  select coalesce(m.funktionen, '{}') into v_funktionen
  from public.mitarbeiter m where m.id = p_ma;
  if v_funktionen is null then
    return '{}';
  end if;

  for v_typ in
    select t.id, t.pflicht, coalesce(t.voraussetzung_fuer_funktionen, '{}') as fuer
    from public.dokument_typen t
    where t.aktiv
      and (t.pflicht or array_length(t.voraussetzung_fuer_funktionen, 1) is not null)
  loop
    -- Un type dont un exemplaire valable existe ne ferme rien.
    continue when public.dokument_typ_gedeckt(p_ma, v_typ.id);
    -- …mais il ne ferme que s'il a DÉJÀ été déposé et qu'il est périmé :
    -- « manquant » relève du régime réglé dans l'application.
    -- W2 27.10.2026 : sans exemplaire, ne ferme qu'en régime « auch_fehlend »
    continue when v_regel <> 'auch_fehlend' and not exists (
      select 1 from public.ma_dokumente d
      where d.mitarbeiter_id = p_ma and d.typ_id = v_typ.id and d.deleted_at is null);

    if v_typ.pflicht then
      v_gesperrt := v_funktionen;      -- il les ferme toutes
      exit;
    end if;
    v_gesperrt := array(
      select distinct x from unnest(v_gesperrt || array(
        select f from unnest(v_funktionen) f
        where public.funktions_code(f) = any (
          select public.funktions_code(c) from unnest(v_typ.fuer) c)
      )) x);
  end loop;

  return coalesce(v_gesperrt, '{}');
end;
$$;

create or replace function public.mitarbeiter_planbar_setzen(p_ma uuid)
returns boolean
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_alt      boolean;
  v_neu      boolean;
  v_gesperrt text[];
  v_aktiv    boolean;
begin
  select planbar, aktiv into v_alt, v_aktiv from public.mitarbeiter where id = p_ma;
  if v_alt is null then
    return null;  -- MA inconnu
  end if;

  v_gesperrt := public.ma_gesperrte_funktionen(p_ma);
  -- 11.09.2026 — `planbar` SE DÉCIDE SUR LE MOTIF, PAS SUR LA LONGUEUR DE LA
  -- LISTE. Miroir de `maPlanbar(...).planbar === (gruende.length === 0)`. La
  -- liste dit SUR QUOI il est fermé ; elle est vide quand un Pflicht ferme
  -- tout chez un homme qui n'a pas encore de fonction au registre, et lire
  -- cette liste-là aurait rouvert la porte exactement là (voir §4bis).
  v_neu := not public.ma_voraussetzung_offen(p_ma);

  update public.mitarbeiter
     set gesperrte_funktionen = v_gesperrt
   where id = p_ma
     and gesperrte_funktionen is distinct from v_gesperrt;

  -- W2 27.10.2026 — UN HOMME INACTIF GARDE SON planbar. Sorti
  -- (sd_austritt_ablegen pose aktiv = false ET planbar = false), il n'est
  -- planifiable pour personne ; lui écrire une pièce ne doit ni le rouvrir
  -- (« planbar_frei » faux : 25 cas mesurés en Production le 27.10) ni sonner.
  if v_aktiv is false then
    return v_alt;
  end if;

  if v_neu is distinct from v_alt then
    update public.mitarbeiter set planbar = v_neu where id = p_ma;
    -- W2 27.10.2026 — LE RATTRAPAGE NE SONNE PAS. Pendant le backfill du miroir
    -- (kvs_verwaltung_dokumente sans valeur d'avant), l'état posé n'est pas un
    -- événement : l'application le montre déjà. Le journal le garde, sans
    -- cloche ni todo.
    if current_setting('josan.planbar_still', true) = 'on' then
      perform public.log_event(case when v_neu then 'mitarbeiter.planbar_frei' else 'mitarbeiter.planbar_gesperrt' end,
        'mitarbeiter', p_ma, jsonb_build_object('grund', 'kv_spiegel_nachgeholt', 'still', true,
                                                'gesperrte_funktionen', to_jsonb(v_gesperrt)));
      return v_neu;
    end if;
    if not v_neu then
      perform public.benachrichtige_rolle('einsatzleiter', 'dokument_planbar', 'kritisch',
        'Mitarbeiter nicht planbar', 'Ein Voraussetzungs-Dokument ist abgelaufen — vor Planung erneuern.',
        'mitarbeiter', p_ma);
      perform public.benachrichtige_rolle('verwaltung', 'dokument_planbar', 'wichtig',
        'Dokument abgelaufen — Mitarbeiter gesperrt', 'Bitte Voraussetzungs-Dokument aktualisieren.',
        'mitarbeiter', p_ma);
      insert into public.todos (besitzer_rolle, titel, beschreibung, quelle, ref_tabelle, ref_id, prioritaet)
      values ('verwaltung', 'Voraussetzungs-Dokument erneuern',
              'Mitarbeiter ist gesperrt (planbar=false) bis das Dokument erneuert ist.',
              'auto_vorschlag', 'mitarbeiter', p_ma, 'kritisch');
      perform public.log_event('mitarbeiter.planbar_gesperrt', 'mitarbeiter', p_ma,
        jsonb_build_object('grund', 'voraussetzung_abgelaufen',
                           'gesperrte_funktionen', to_jsonb(v_gesperrt)));
    else
      perform public.log_event('mitarbeiter.planbar_frei', 'mitarbeiter', p_ma, '{}'::jsonb);
    end if;
  end if;

  return v_neu;
end;
$$;
revoke execute on function public.mitarbeiter_planbar_setzen(uuid) from public;
grant execute on function public.mitarbeiter_planbar_setzen(uuid) to service_role;

create or replace function public.kvs_verwaltung_dokumente(p_alt jsonb, p_neu jsonb, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r        record;
  v_ma     uuid;
  v_typ    uuid;
  v_t      int := 0;
  v_d      int := 0;
  v_ohne_m int := 0;
  v_ohne_t int := 0;
  v_weg_t  int := 0;
  v_weg_d  int := 0;
  v_fehler int := 0;
begin
  -- W2 27.10.2026 (030500) : un rattrapage (aucune valeur d'avant) ne sonne pas
  if p_alt is null then perform set_config('josan.planbar_still', 'on', true); end if;
  -- 1) les types d'abord : une pièce cite son type
  for r in
    with n as (select e.k, true as aktiv from jsonb_array_elements(public.als_array(p_neu -> 'dokumentTypen')) e(k)
               union all
               select e.k, false from jsonb_array_elements(public.als_array(p_neu -> 'dokumentTypenPapierkorb')) e(k)),
         a as (select e.k, true as aktiv from jsonb_array_elements(public.als_array(p_alt -> 'dokumentTypen')) e(k)
               union all
               select e.k, false from jsonb_array_elements(public.als_array(p_alt -> 'dokumentTypenPapierkorb')) e(k))
    select n.k, n.aktiv from n
      left join a on a.k ->> 'id' = n.k ->> 'id' and a.aktiv = n.aktiv
     where jsonb_typeof(n.k) = 'object' and coalesce(n.k ->> 'id', '') <> ''
       and a.k is distinct from n.k
  loop
    begin
      insert into public.dokument_typen as t
        (id, name, kategorie, voraussetzung_fuer_funktionen, warnung_tage, pflicht, aktiv,
         source_key, daten, kv_version)
      values (public.kv_doktyp_id(r.k ->> 'id'),
              coalesce(nullif(btrim(coalesce(r.k ->> 'name', '')), ''), '(ohne Namen)'),
              case when exists (select 1 from pg_enum
                                 where enumtypid = 'public.dokument_kategorie'::regtype
                                   and enumlabel = r.k ->> 'kategorie')
                   then (r.k ->> 'kategorie')::public.dokument_kategorie
                   else 'sonstiges'::public.dokument_kategorie end,
              array(select x from jsonb_array_elements_text(public.als_array(r.k -> 'voraussetzungFuerFunktionen')) x),
              case when jsonb_typeof(r.k -> 'warnungTage') = 'array'
                   then array(select x::int from jsonb_array_elements_text(r.k -> 'warnungTage') x where x ~ '^\d{1,4}$')
                   else '{30,7}'::int[] end,
              coalesce((r.k ->> 'pflicht')::boolean, false), r.aktiv,
              r.k ->> 'id', r.k, p_version)
      on conflict (source_key) do update set
        name = excluded.name, kategorie = excluded.kategorie,
        voraussetzung_fuer_funktionen = excluded.voraussetzung_fuer_funktionen,
        warnung_tage = excluded.warnung_tage, pflicht = excluded.pflicht, aktiv = excluded.aktiv,
        deleted_at = null, geloescht_grund = null,
        daten = excluded.daten, kv_version = excluded.kv_version
      where (t.kv_version is null or t.kv_version <= excluded.kv_version)
        and (t.daten is distinct from excluded.daten or t.aktiv is distinct from excluded.aktiv
             or t.deleted_at is not null);
      v_t := v_t + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('verwaltung', p_key, p_version, left(md5(coalesce(r.k ->> 'id', '')), 12), sqlstate,
              'type refusé : ' || left(sqlerrm, 300));
    end;
  end loop;

  -- un type qui n'est plus dans aucune des deux listes : éteint, jamais effacé
  update public.dokument_typen t
     set aktiv = false, deleted_at = coalesce(t.deleted_at, now()),
         geloescht_grund = coalesce(t.geloescht_grund, 'KV : type retiré'), kv_version = p_version
   where t.kv_version is not null and t.deleted_at is null
     and t.source_key in (select e.k ->> 'id' from jsonb_array_elements(public.als_array(p_alt -> 'dokumentTypen')
                                                   || public.als_array(p_alt -> 'dokumentTypenPapierkorb')) e(k))
     and t.source_key not in (select coalesce(e.k ->> 'id', '') from jsonb_array_elements(public.als_array(p_neu -> 'dokumentTypen')
                                                   || public.als_array(p_neu -> 'dokumentTypenPapierkorb')) e(k));
  get diagnostics v_weg_t = row_count;

  -- 2) les pièces changées
  for r in
    with a as (select e.k from jsonb_array_elements(public.als_array(p_alt -> 'maDokumente')) e(k))
    select n.k from jsonb_array_elements(public.als_array(p_neu -> 'maDokumente')) n(k)
      left join a on a.k ->> 'id' = n.k ->> 'id'
     where jsonb_typeof(n.k) = 'object' and coalesce(n.k ->> 'id', '') <> ''
       and a.k is distinct from n.k
  loop
    begin
      v_ma := public.ma_von_source(r.k ->> 'mitarbeiterId');
      if v_ma is null then v_ohne_m := v_ohne_m + 1; continue; end if;
      select t.id into v_typ from public.dokument_typen t where t.source_key = r.k ->> 'typId';
      if v_typ is null then v_ohne_t := v_ohne_t + 1; continue; end if;
      insert into public.ma_dokumente as d
        (id, mitarbeiter_id, typ_id, ausgestellt_am, ablauf_am,
         pruefung_status, pruefung_wer, pruefung_am, archiviert_grund, deleted_at, created_at,
         source_key, daten, kv_version)
      values (public.kv_madok_id(r.k ->> 'id'), v_ma, v_typ,
              public.kv_datum(r.k ->> 'ausgestelltAm'), public.kv_datum(r.k ->> 'ablaufAm'),
              case when r.k -> 'pruefung' ->> 'status' in ('geprueft', 'unklar', 'ungueltig')
                   then (r.k -> 'pruefung' ->> 'status')::public.dokument_pruefung_status end,
              nullif(r.k -> 'pruefung' ->> 'wer', ''), public.kv_ts(r.k -> 'pruefung' ->> 'am'),
              nullif(r.k ->> 'archiviertGrund', ''), public.kv_ts(r.k ->> 'deletedAt'),
              coalesce(public.kv_ts(r.k ->> 'createdAt'), now()),
              r.k ->> 'id', r.k, p_version)
      on conflict (source_key) do update set
        mitarbeiter_id = excluded.mitarbeiter_id, typ_id = excluded.typ_id,
        ausgestellt_am = excluded.ausgestellt_am, ablauf_am = excluded.ablauf_am,
        pruefung_status = excluded.pruefung_status, pruefung_wer = excluded.pruefung_wer,
        pruefung_am = excluded.pruefung_am, archiviert_grund = excluded.archiviert_grund,
        deleted_at = excluded.deleted_at, daten = excluded.daten, kv_version = excluded.kv_version
      where (d.kv_version is null or d.kv_version <= excluded.kv_version)
        and (d.daten is distinct from excluded.daten or d.deleted_at is distinct from excluded.deleted_at);
      v_d := v_d + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('verwaltung', p_key, p_version, left(md5(coalesce(r.k ->> 'id', '')), 12), sqlstate,
              'pièce refusée (message non gardé : donnée personnelle)');
    end;
  end loop;

  -- 3) les pièces disparues du KV : à la corbeille — sauf une disparition en masse
  select count(*) into v_weg_d
    from jsonb_array_elements(public.als_array(p_alt -> 'maDokumente')) e(k)
   where coalesce(e.k ->> 'id', '') <> ''
     and not exists (select 1 from jsonb_array_elements(public.als_array(p_neu -> 'maDokumente')) n(k)
                      where n.k ->> 'id' = e.k ->> 'id');
  if v_weg_d > 20 then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values ('verwaltung', p_key, p_version, 'PKV02',
            'pièces : ' || v_weg_d || ' disparues d''un coup — aucune retirée (garde)');
    v_weg_d := 0;
  elsif v_weg_d > 0 then
    update public.ma_dokumente d
       set deleted_at = now(), kv_version = p_version
     where d.kv_version is not null and d.deleted_at is null
       and d.source_key in (select e.k ->> 'id' from jsonb_array_elements(public.als_array(p_alt -> 'maDokumente')) e(k))
       and d.source_key not in (select coalesce(n.k ->> 'id', '') from jsonb_array_elements(public.als_array(p_neu -> 'maDokumente')) n(k));
    get diagnostics v_weg_d = row_count;
  end if;

  perform set_config('josan.planbar_still', '', true);
  return jsonb_build_object('typen', v_t, 'typen_weg', v_weg_t, 'dokumente', v_d, 'dokumente_weg', v_weg_d,
                            'ohne_mitarbeiter', v_ohne_m, 'ohne_typ', v_ohne_t, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_verwaltung_dokumente(jsonb, jsonb, bigint, text) from public, anon, authenticated;
