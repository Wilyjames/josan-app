-- =============================================================================
-- LAUF 4 · ma-erreichbarkeit · TOUR 10 (06.11.2026) — LE RENOMMAGE D'UN
-- MITARBEITER EMPORTE AUSSI state:wa_ohne (relecture T9, MJ1).
-- =============================================================================
-- POURQUOI. Depuis le tour 9 (20261106150500), la liste des cellules orphelines
--  à l'envoi vit dans state:wa_ohne { <tag>_<nom>: « b<bi>:t<d>:p<pi>@<maId>,… » },
--  et non plus dans state:wa sous « ohne:<tag>_<nom> ». mitarbeiter_umbenennen
--  (r33, 20261029110100, EN PROD) recopie state:wa sous le nom neuf, mais pas
--  state:wa_ohne : après un renommage, la clé d'envoi « …_<nom neuf> » portait
--  l'heure de l'envoi SANS sa liste. L'orpheline devenue livrable passait pour
--  reçue (scénario Jon Doe → Jonathan Doe : ma-9 ne recevait jamais son mercredi).
--
-- CE QUE CE FICHIER POSE :
--  ① wa_ohne_umbenennen_karte(karte, a, neu, id) — la règle de la liste. Recopier la
--     liste ENTIÈRE en laissant l'ancienne (r33_umbenennen_karte) se tromperait deux
--     fois : l'ancienne pointerait des cellules qui ne portent plus l'ancien nom (liste
--     périmée → renvoi à celui qui garde l'ancien nom), la neuve des cellules d'un autre.
--     La règle suit donc les CELLULES, comme le renommage du plan (wocheUmbenennen) :
--     une entrée « pos@ » (sans maId) ou « pos@<id renommé> » passe sous la clef neuve
--     et QUITTE l'ancienne ; une entrée d'une autre maId reste. Une clef neuve déjà là
--     reçoit l'union (une entrée de plus = un renvoi, jamais un faux reçu) ; une valeur
--     qui n'est pas un texte n'est jamais touchée. Rejouée : rien.
--  ② mitarbeiter_umbenennen : la fonction de r33, à deux lignes près — state:wa_ohne
--     entre dans les cartes à clef de nom (forme 'ohne' → ①, domaine et aktion de
--     state:wa). Mêmes règles pour le reste : homonyme → rien ne bouge ; idempotente ;
--     atomique (CAS par version). r33_umbenennen_karte n'est pas touchée.
--  Côté client, la même règle : waOhneKarteUmhaengen (lib/bugs947/umbenennen.js),
--  via umbenennenPlan et waOhneUmhaengen (modules/einsatzsteuerung/planSenden.js).
--
-- ORDRE : après 20261029110100 (r33). Indépendante de 120600 / 150200 / 150500
--  (sans ligne state:wa_ohne, la boucle passe : « not found → continue »).
-- REJOUABLE : create or replace.
-- ROLLBACK : rejouer la fonction mitarbeiter_umbenennen de 20261029110100 (create or
--  replace, mêmes revoke/grant/comment), puis
--   drop function if exists public.wa_ohne_umbenennen_karte(jsonb, text, text, text);
-- Banc : src/__tests__/ma-erreichbarkeit/tour10-t9-majeurs-pglite.test.js
-- =============================================================================

-- ① la règle de la liste (même règle que waOhneKarteUmhaengen, lib/bugs947/umbenennen.js)
create or replace function public.wa_ohne_umbenennen_karte(p_karte jsonb, p_a text, p_neu text, p_id text)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v_b      text := public.namens_schluessel(p_neu);
  v_id     text := btrim(coalesce(p_id, ''));
  v_aus    jsonb := '{}'::jsonb;
  v_zahl   int := 0;
  r        record;
  v_i      int;
  v_ziel   text;
  v_mit    text[];
  v_bleibt text[];
  v_vorh   text[];
  v_neuz   text;
begin
  if p_karte is null or jsonb_typeof(p_karte) <> 'object' or coalesce(p_a, '') = '' or v_b = '' or p_a = v_b then
    return jsonb_build_object('karte', p_karte, 'zahl', 0);
  end if;
  for r in select k, v from jsonb_each(p_karte) as t(k, v) loop
    if jsonb_typeof(r.v) <> 'string' or strpos(r.k, '_') = 0 then continue; end if;
    v_i := length(r.k) - strpos(reverse(r.k), '_') + 1;
    if substr(r.k, v_i + 1) <> p_a then continue; end if;
    v_ziel := substr(r.k, 1, v_i) || v_b;
    if p_karte ? v_ziel and jsonb_typeof(p_karte -> v_ziel) <> 'string' then continue; end if;
    -- « pos@maId » : maId = ce qui suit le premier « @ » (vide sans « @ »)
    select coalesce(array_agg(x order by n) filter (where btrim(coalesce(substr(x, nullif(strpos(x, '@'), 0) + 1), '')) in ('', v_id)), '{}'),
           coalesce(array_agg(x order by n) filter (where btrim(coalesce(substr(x, nullif(strpos(x, '@'), 0) + 1), '')) not in ('', v_id)), '{}')
      into v_mit, v_bleibt
      from unnest(string_to_array(r.v #>> '{}', ',')) with ordinality as u(x, n)
     where x <> '';
    if p_karte ? v_ziel and cardinality(v_mit) = 0 then continue; end if;
    v_vorh := case when p_karte ? v_ziel
                   then array(select x from unnest(string_to_array(p_karte ->> v_ziel, ',')) with ordinality as u(x, n) where x <> '' order by n)
                   else '{}'::text[] end;
    select coalesce(string_agg(x, ',' order by n0), '') into v_neuz
      from (select x, min(n) as n0 from unnest(v_vorh || v_mit) with ordinality as u(x, n) group by x) q;
    v_aus := v_aus || jsonb_build_object(v_ziel, v_neuz);
    if cardinality(v_mit) > 0 then
      v_aus := v_aus || jsonb_build_object(r.k, array_to_string(v_bleibt, ','));
    end if;
    v_zahl := v_zahl + 1;
  end loop;
  if v_zahl = 0 then return jsonb_build_object('karte', p_karte, 'zahl', 0); end if;
  return jsonb_build_object('karte', p_karte || v_aus, 'zahl', v_zahl);
end;
$$;
revoke all on function public.wa_ohne_umbenennen_karte(jsonb, text, text, text) from public, anon;
grant execute on function public.wa_ohne_umbenennen_karte(jsonb, text, text, text) to authenticated, service_role;

-- ② la cascade du renommage, avec state:wa_ohne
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
        ('state:wa_ohne',        'ohne', 'bestaetigung', 'bestaetigungen_umbenannt'),   -- tour 10 (MJ1)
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
      v_erg := case when s.form = 'ohne' then public.wa_ohne_umbenennen_karte(v_wert, v_a, v_neu, v_id)   -- tour 10 (MJ1)
                    else public.r33_umbenennen_karte(v_wert, s.form, v_a, v_neu) end;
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
  'R3.3 (27.10.2026), tour 10 LAUF 4 (20261106150700, state:wa_ohne) : la cascade d''un renommage (conf, conf2, wa, wa_ohne, durchfuehrung, zeitbefunde, lohnsonderfall, lohnfreigabe, antraege, sonstige_antraege) en une transaction, sous schreiben.verwaltung ; recopie sans écraser, homonyme refusé, idempotente.';
