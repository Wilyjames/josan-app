-- =============================================================================
-- R3.3 (27.10.2026) — UN RENOMMAGE DE MITARBEITER, EN UNE TRANSACTION, AU SERVEUR
-- =============================================================================
-- DÉCISION DE LA COORDINATION (27.10) : la Verwaltung renomme (Stammdaten ›
-- Name) mais n'a, au serveur, aucun droit d'écriture sur zeitbefund, lohn,
-- bestaetigung ni durchfuehrung — et ne doit pas en recevoir. Les cascades du
-- client (conf, conf2, wa, durchfuehrung, zeitbefunde, lohnsonderfall,
-- antraege) tombaient donc au serveur, une à une, sans rien dire de plus qu'un
-- toast. Une fonction serveur les fait toutes, sous le droit de qui renomme.
--
-- DROIT : `schreiben.verwaltung` (role_permissions, hat_recht) — le droit de
-- la Personalakte (administrator, geschaeftsfuehrung, verwaltung), le même que
-- la porte client torWache("verwaltung"). Aucune permission nouvelle.
--
-- RÈGLES (les mêmes que karteUmhaengen, lib/bugs947/umbenennen.js) :
--  · les cartes à clef de nom sont RECOPIÉES sous la clef neuve ; l'ancienne
--    reste ; une clef neuve déjà posée n'est jamais écrasée ;
--      state:conf, state:conf2, state:wa, state:durchfuehrung  <tag>_<nom>
--      state:zeitbefunde      s:<sid>|p:<nom> · t:<tag>|p:<nom>  (id et
--                             person.name de la copie suivent)
--      state:lohnsonderfall   <nom>|<tag>
--      state:lohnfreigabe     <monat>|<nom>  (Altbestände sans id ; le
--                             mitarbeiterId/name de la copie suivent)
--  · les listes portent UN nom : state:antraege (name, si maId = cet homme,
--    ou sans maId et sans homonyme) ; state:sonstige_antraege (name
--    d'affichage, si mitarbeiterId = cet homme) ;
--  · HOMONYME : si l'ancien ou le nouveau nom est porté par un AUTRE
--    Mitarbeiter (app:stammdaten), les cartes à clef de nom ne bougent pas ;
--    la fonction le rend (`geteilt: true`). Les listes, tranchées par
--    l'identifiant, suivent ;
--  · IDEMPOTENT : rejouée, elle ne trouve plus rien à recopier, n'écrit ni ne
--    trace rien ;
--  · ATOMIQUE : une erreur au milieu (magasin illisible, CAS) annule tout ;
--  · une ligne event_log par magasin touché (domaene du magasin, quelle_key
--    'mitarbeiter_umbenennen', payload.key = le magasin) ; l'aktion reprend
--    le code de la porte client quand il existe (bestaetigungen_umbenannt
--    pour conf/conf2/wa, zeitbefunde_umbenannt, lohn_sonderfaelle_umbenannt,
--    lohn_freigaben_umbenannt) ; sinon durchfuehrung_umbenannt,
--    antraege_umbenannt, sonstige_antraege_umbenannt.
--  · le plan (plan:*) reste au client, comme aujourd'hui.
-- Les miroirs suivent par les déclencheurs de app_state (trg_95/trg_96).
-- Seules les clefs réelles (state:*) : la démo globale garde la cascade du
-- client.
--
-- REJOUABLE : create or replace. ROLLBACK :
--   drop function if exists public.mitarbeiter_umbenennen(text, text, text);
--   drop function if exists public.r33_umbenennen_karte(jsonb, text, text, text);
-- =============================================================================

-- Recopie, dans une carte à clef de nom, les entrées de `a` sous `b`.
-- p_form : 'tag'  (<x>_<nom>, coupe au dernier « _ »)
--          'zb'   (s:<sid>|p:<nom> · t:<tag>|p:<nom>)
--          'vorn' (<nom>|<x>, coupe au dernier « | »)
--          'hint' (<x>|<nom>, coupe au dernier « | »)
-- Rend {karte, zahl}. Rien n'est écrasé ; l'ancienne clef reste.
create or replace function public.r33_umbenennen_karte(p_karte jsonb, p_form text, p_a text, p_neu text)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v_b    text := public.namens_schluessel(p_neu);
  v_neu  text := btrim(regexp_replace(coalesce(p_neu, ''), '\s+', ' ', 'g'));
  v_dazu jsonb := '{}'::jsonb;
  v_zahl int := 0;
  r      record;
  v_i    int;
  v_vor  text;
  v_ziel text;
  v_m    text[];
  v_w    jsonb;
begin
  if p_karte is null or jsonb_typeof(p_karte) <> 'object' or p_a = '' or v_b = '' or p_a = v_b then
    return jsonb_build_object('karte', p_karte, 'zahl', 0);
  end if;
  for r in select k, v from jsonb_each(p_karte) as t(k, v) loop
    v_ziel := null;
    if p_form = 'tag' then
      v_i := length(r.k) - strpos(reverse(r.k), '_') + 1;
      if strpos(r.k, '_') > 0 and substr(r.k, v_i + 1) = p_a then
        v_ziel := substr(r.k, 1, v_i) || v_b;
      end if;
    elsif p_form = 'zb' then
      v_m := regexp_match(r.k, '^(s|t):([^|]*)\|p:(.*)$');
      if v_m is not null and v_m[3] = p_a then
        v_ziel := v_m[1] || ':' || v_m[2] || '|p:' || v_b;
      end if;
    elsif p_form in ('vorn', 'hint') then
      if strpos(r.k, '|') > 0 then
        v_i := length(r.k) - strpos(reverse(r.k), '|') + 1;
        if p_form = 'vorn' and substr(r.k, 1, v_i - 1) = p_a then
          v_ziel := v_b || substr(r.k, v_i);
        elsif p_form = 'hint' and substr(r.k, v_i + 1) = p_a then
          v_ziel := substr(r.k, 1, v_i) || v_b;
        end if;
      end if;
    end if;
    if v_ziel is null or p_karte ? v_ziel or v_dazu ? v_ziel then continue; end if;
    v_w := r.v;
    if jsonb_typeof(v_w) = 'object' then
      if p_form = 'zb' then
        if v_w ? 'id' then v_w := v_w || jsonb_build_object('id', v_ziel); end if;
        if jsonb_typeof(v_w -> 'person') = 'object' then
          v_w := jsonb_set(v_w, '{person,name}', to_jsonb(v_neu));
        end if;
      elsif p_form = 'hint' then
        if public.namens_schluessel(v_w ->> 'mitarbeiterId') = p_a then
          v_w := v_w || jsonb_build_object('mitarbeiterId', v_b);
        end if;
        if public.namens_schluessel(v_w ->> 'name') = p_a then
          v_w := v_w || jsonb_build_object('name', v_neu);
        end if;
      end if;
    end if;
    v_dazu := v_dazu || jsonb_build_object(v_ziel, v_w);
    v_zahl := v_zahl + 1;
  end loop;
  if v_zahl = 0 then return jsonb_build_object('karte', p_karte, 'zahl', 0); end if;
  return jsonb_build_object('karte', p_karte || v_dazu, 'zahl', v_zahl);
end;
$$;
revoke all on function public.r33_umbenennen_karte(jsonb, text, text, text) from public, anon;
grant execute on function public.r33_umbenennen_karte(jsonb, text, text, text) to authenticated, service_role;

create or replace function public.mitarbeiter_umbenennen(p_mitarbeiter_id text, p_alt text, p_neu text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_id      text := nullif(btrim(coalesce(p_mitarbeiter_id, '')), '');
  v_alt     text := btrim(regexp_replace(coalesce(p_alt, ''), '\s+', ' ', 'g'));
  v_neu     text := btrim(regexp_replace(coalesce(p_neu, ''), '\s+', ' ', 'g'));
  v_a       text := public.namens_schluessel(p_alt);
  v_b       text := public.namens_schluessel(p_neu);
  v_sd      jsonb;
  v_geteilt boolean := false;
  v_zahlen  jsonb := '{}'::jsonb;
  s         record;
  v_row     record;
  v_wert    jsonb;
  v_erg     jsonb;
  v_n       int;
  v_liste   jsonb;
begin
  if not public.hat_recht('schreiben.verwaltung') then
    raise exception 'Keine Berechtigung — Namen ändert, wer die Personalakte pflegt'
      using errcode = '42501';
  end if;
  if v_id is null then
    raise exception 'Mitarbeiter wählen' using errcode = '22023';
  end if;
  -- une casse qui change, un espace en trop : aucune clef ne bouge
  if v_a = '' or v_b = '' or v_a = v_b then
    return jsonb_build_object('nichts', true, 'geteilt', false, 'zahlen', '{}'::jsonb);
  end if;

  -- l'homonyme : un AUTRE Mitarbeiter porte l'ancien ou le nouveau nom
  begin
    select a.value::jsonb into v_sd from public.app_state a where a.key = 'app:stammdaten';
  exception when others then v_sd := null;
  end;
  if jsonb_typeof(v_sd -> 'mitarbeiter') = 'array' then
    select exists (
      select 1 from jsonb_array_elements(v_sd -> 'mitarbeiter') m
       where jsonb_typeof(m) = 'object'
         and coalesce(m ->> 'id', '') <> v_id
         and public.namens_schluessel(m ->> 'name') in (v_a, v_b))
      into v_geteilt;
  end if;

  -- ① les cartes à clef de nom
  if not v_geteilt then
    for s in select * from (values
        ('state:conf',           'tag',  'bestaetigung', 'bestaetigungen_umbenannt'),
        ('state:conf2',          'tag',  'bestaetigung', 'bestaetigungen_umbenannt'),
        ('state:wa',             'tag',  'bestaetigung', 'bestaetigungen_umbenannt'),
        ('state:durchfuehrung',  'tag',  'durchfuehrung', 'durchfuehrung_umbenannt'),
        ('state:zeitbefunde',    'zb',   'zeitbefund',   'zeitbefunde_umbenannt'),
        ('state:lohnsonderfall', 'vorn', 'lohn',         'lohn_sonderfaelle_umbenannt'),
        ('state:lohnfreigabe',   'hint', 'lohn',         'lohn_freigaben_umbenannt')
      ) as t(key, form, domaene, aktion) loop
      select a.value, a.version into v_row from public.app_state a where a.key = s.key for update;
      if not found or v_row.value is null or btrim(v_row.value) = '' then continue; end if;
      begin
        v_wert := v_row.value::jsonb;
      exception when others then
        raise exception 'Umbenennung abgebrochen — % ist nicht lesbar, es wird nichts geschrieben', s.key
          using errcode = '22P02';
      end;
      v_erg := public.r33_umbenennen_karte(v_wert, s.form, v_a, v_neu);
      v_n := (v_erg ->> 'zahl')::int;
      if v_n = 0 then continue; end if;
      update public.app_state
         set value = (v_erg -> 'karte')::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
       where key = s.key and version is not distinct from v_row.version;
      if not found then
        raise exception 'Umbenennung abgebrochen — % wurde inzwischen geändert, bitte neu laden', s.key
          using errcode = 'PT409';
      end if;
      v_zahlen := v_zahlen || jsonb_build_object(s.key, v_n);
      insert into public.event_log (am, typ, domaene, aktion, akteur, ref_text, tabelle,
                                    vorher, nachher, grund, payload, demo, quelle_key)
      values (now(), s.domaene || '.' || s.aktion, s.domaene, s.aktion, auth.uid(), v_neu, 'app_state',
              v_alt, v_neu, 'Umbenennung in den Stammdaten',
              jsonb_build_object('alt', v_alt, 'neu', v_neu, 'eintraege', v_n, 'key', s.key, 'mitarbeiterId', v_id),
              false, 'mitarbeiter_umbenennen');
    end loop;
  end if;

  -- ② les listes à un nom, tranchées par l'identifiant
  select a.value, a.version into v_row from public.app_state a where a.key = 'state:antraege' for update;
  if found and v_row.value is not null and btrim(v_row.value) <> '' then
    begin
      v_wert := v_row.value::jsonb;
    exception when others then
      raise exception 'Umbenennung abgebrochen — state:antraege ist nicht lesbar, es wird nichts geschrieben'
        using errcode = '22P02';
    end;
    if jsonb_typeof(v_wert) = 'array' then
      select coalesce(sum(case when jsonb_typeof(e) = 'object'
                                and public.namens_schluessel(e ->> 'name') = v_a
                                and (coalesce(e ->> 'maId', '') = v_id
                                     or (coalesce(e ->> 'maId', '') = '' and not v_geteilt))
                               then 1 else 0 end), 0)::int,
             jsonb_agg(case when jsonb_typeof(e) = 'object'
                             and public.namens_schluessel(e ->> 'name') = v_a
                             and (coalesce(e ->> 'maId', '') = v_id
                                  or (coalesce(e ->> 'maId', '') = '' and not v_geteilt))
                            then e || jsonb_build_object('name', v_neu) else e end order by n)
        into v_n, v_liste
        from jsonb_array_elements(v_wert) with ordinality as t(e, n);
      if v_n > 0 then
        update public.app_state set value = v_liste::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
         where key = 'state:antraege' and version is not distinct from v_row.version;
        v_zahlen := v_zahlen || jsonb_build_object('state:antraege', v_n);
        insert into public.event_log (am, typ, domaene, aktion, akteur, ref_text, tabelle,
                                      vorher, nachher, grund, payload, demo, quelle_key)
        values (now(), 'antraege.antraege_umbenannt', 'antraege', 'antraege_umbenannt', auth.uid(), v_neu, 'app_state',
                v_alt, v_neu, 'Umbenennung in den Stammdaten',
                jsonb_build_object('alt', v_alt, 'neu', v_neu, 'eintraege', v_n, 'key', 'state:antraege', 'mitarbeiterId', v_id),
                false, 'mitarbeiter_umbenennen');
      end if;
    end if;
  end if;

  select a.value, a.version into v_row from public.app_state a where a.key = 'state:sonstige_antraege' for update;
  if found and v_row.value is not null and btrim(v_row.value) <> '' then
    begin
      v_wert := v_row.value::jsonb;
    exception when others then
      raise exception 'Umbenennung abgebrochen — state:sonstige_antraege ist nicht lesbar, es wird nichts geschrieben'
        using errcode = '22P02';
    end;
    if jsonb_typeof(v_wert -> 'antraege') = 'array' then
      select coalesce(sum(case when jsonb_typeof(e) = 'object' and coalesce(e ->> 'mitarbeiterId', '') = v_id
                                and coalesce(e ->> 'name', '') <> v_neu then 1 else 0 end), 0)::int,
             jsonb_agg(case when jsonb_typeof(e) = 'object' and coalesce(e ->> 'mitarbeiterId', '') = v_id
                             and coalesce(e ->> 'name', '') <> v_neu
                            then e || jsonb_build_object('name', v_neu) else e end order by n)
        into v_n, v_liste
        from jsonb_array_elements(v_wert -> 'antraege') with ordinality as t(e, n);
      if v_n > 0 then
        update public.app_state
           set value = jsonb_set(v_wert, '{antraege}', v_liste)::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
         where key = 'state:sonstige_antraege' and version is not distinct from v_row.version;
        v_zahlen := v_zahlen || jsonb_build_object('state:sonstige_antraege', v_n);
        insert into public.event_log (am, typ, domaene, aktion, akteur, ref_text, tabelle,
                                      vorher, nachher, grund, payload, demo, quelle_key)
        values (now(), 'antraege.sonstige_antraege_umbenannt', 'antraege', 'sonstige_antraege_umbenannt', auth.uid(), v_neu, 'app_state',
                v_alt, v_neu, 'Umbenennung in den Stammdaten',
                jsonb_build_object('alt', v_alt, 'neu', v_neu, 'eintraege', v_n, 'key', 'state:sonstige_antraege', 'mitarbeiterId', v_id),
                false, 'mitarbeiter_umbenennen');
      end if;
    end if;
  end if;

  return jsonb_build_object('nichts', false, 'geteilt', v_geteilt, 'zahlen', v_zahlen);
end;
$$;

revoke all on function public.mitarbeiter_umbenennen(text, text, text) from public, anon;
grant execute on function public.mitarbeiter_umbenennen(text, text, text) to authenticated, service_role;
comment on function public.mitarbeiter_umbenennen(text, text, text) is
  'R3.3 (27.10.2026) : la cascade d''un renommage (conf, conf2, wa, durchfuehrung, zeitbefunde, lohnsonderfall, lohnfreigabe, antraege, sonstige_antraege) en une transaction, sous schreiben.verwaltung ; recopie sans écraser, homonyme refusé, idempotente.';
