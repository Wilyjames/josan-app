-- =============================================================================
-- NUMÉRO : 20261113432950 (A.mig …fse5), ex-20261106150700_lauf4_wa_ohne_umbenennen (jamais posée, corps périmé).
-- D5 · ma-erreichbarkeit (train 39) — LE RENOMMAGE D'UN MITARBEITER EMPORTE AUSSI state:wa_ohne,
-- SOUS L'INTERRUPTEUR read_from « mae:client » (défaut AUS). Reprise M1.ba-18, 13.11.2026.
-- =============================================================================
-- POURQUOI (150700, tour 10, relecture T9 MJ1) : depuis 432940 (ex-150500), la liste des cellules
--  orphelines à l'envoi vit dans state:wa_ohne { <tag>_<nom>: « b<bi>:t<d>:p<pi>@<maId>,… » }.
--  mitarbeiter_umbenennen recopie state:wa sous le nom neuf, mais pas state:wa_ohne : après un
--  renommage, la clé d'envoi « …_<nom neuf> » portait l'heure de l'envoi SANS sa liste, et
--  l'orpheline devenue livrable passait pour reçue.
--
-- CE QUE CE FICHIER POSE (rien d'autre) :
--  ① wa_ohne_umbenennen_karte(karte, a, neu, id) — corps de 150700 à l'octet (la règle suit les
--     CELLULES : « pos@ » ou « pos@<id renommé> » passe sous la clef neuve et quitte l'ancienne ;
--     une autre maId reste ; union si la clef neuve existe ; rejouée : rien). Fonction NEUVE :
--     REVOKE EXECUTE public, anon, authenticated ; seul service_role (et le corps security definer
--     de mitarbeiter_umbenennen, qui tourne sous son propriétaire). Banc anon → 42501.
--  ② mitarbeiter_umbenennen : le corps de 20261112418520 (dernier posé : r33 + F30 + ba-09) à
--     TROIS lignes près, toutes wa_ohne : la ligne state:wa_ohne (forme 'ohne') dans la liste
--     des cartes, le saut de cette ligne EN TÊTE de boucle (ni verrou ni lecture) si mae:client n'est pas « an », et le choix de la règle
--     (forme 'ohne' → ①, sinon r33_umbenennen_karte). Mêmes revoke/grant/comment que 418520.
--     mae:client AUS (défaut) = le comportement de 418520, à l'octet près des résultats (banc).
--  Les écritures (update public.app_state, insert event_log) restent DANS le corps de fonction ;
--  aucune écriture de données au niveau de la migration.
--
-- ORDRE : après 20261112418520 (ba-09) et 20261113432940 (ex-150500). Dépendances gardées par
--  to_regprocedure (ci-dessous) : r33_umbenennen_karte, namens_schluessel, app_state_schalter_an.
-- REJOUABLE : create or replace.
-- ROLLBACK : interrupteur (effet immédiat) :
--   update public.app_config set value = value - 'mae:client' where key = 'read_from';
--  sinon rejouer mitarbeiter_umbenennen de 20261112418520 (create or replace, mêmes revoke/grant/
--  comment), puis drop function if exists public.wa_ohne_umbenennen_karte(jsonb, text, text, text);
-- Diff du corps 418520 → 432950 : docs/D5-39/DIFF-432950.md (seules les lignes wa_ohne).
-- Bancs : src/__tests__/ma-erreichbarkeit/tour10-t9-majeurs-pglite.test.js,
--         src/__tests__/ma-erreichbarkeit/d5-39-432950-pglite.test.js
-- =============================================================================

do $garde$
begin
  if to_regprocedure('public.r33_umbenennen_karte(jsonb, text, text, text)') is null
     or to_regprocedure('public.namens_schluessel(text)') is null
     or to_regprocedure('public.app_state_schalter_an(text)') is null then
    raise exception '20261113432950 : dépendance absente (r33_umbenennen_karte, namens_schluessel ou app_state_schalter_an) — rien n''est posé';
  end if;
end
$garde$;

-- ① la règle de la liste (même règle que waOhneKarteUmhaengen côté client)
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
revoke all on function public.wa_ohne_umbenennen_karte(jsonb, text, text, text) from public, anon, authenticated;   -- A.mig …fse5 : personne ne l'appelle directement
grant execute on function public.wa_ohne_umbenennen_karte(jsonb, text, text, text) to service_role;

-- ② la cascade du renommage : corps de 20261112418520, plus les trois lignes wa_ohne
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
  v_verweigert jsonb := '[]'::jsonb;   -- F30 : magasins que la garde des parts a refusés à ce compte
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
        ('state:wa_ohne',        'ohne', 'bestaetigung', 'bestaetigungen_umbenannt'),   -- D5 (39) : tour 10 (MJ1), sous mae:client
        ('state:erinner',        'tag',  'bestaetigung', 'bestaetigungen_umbenannt'),   -- F30 : relances <tag>_<nom>
        ('state:durchfuehrung',  'tag',  'durchfuehrung', 'durchfuehrung_umbenannt'),
        ('state:zeitbefunde',    'zb',   'zeitbefund',   'zeitbefunde_umbenannt'),
        ('state:lohnsonderfall', 'vorn', 'lohn',         'lohn_sonderfaelle_umbenannt'),
        ('state:lohnfreigabe',   'hint', 'lohn',         'lohn_freigaben_umbenannt')
      ) as t(key, form, domaene, aktion) loop
      if s.form = 'ohne' and not public.app_state_schalter_an('mae:client') then continue; end if;   -- D5 (39) : mae:client AUS = comportement de 418520 (ni verrou ni lecture)
      select a.value, a.version into v_row from public.app_state a where a.key = s.key for update;
      if not found or v_row.value is null or btrim(v_row.value) = '' then continue; end if;
      begin
        v_wert := v_row.value::jsonb;
      exception when others then
        raise exception 'Umbenennung abgebrochen — % ist nicht lesbar, es wird nichts geschrieben', s.key
          using errcode = '22P02';
      end;
      v_erg := case when s.form = 'ohne' then public.wa_ohne_umbenennen_karte(v_wert, v_a, v_neu, v_id)   -- D5 (39) : tour 10 (MJ1)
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

  -- ③ F30 (revue bestaetigung 11.11.2026) — les retours EN ATTENTE (state:warueck, st « offen »)
  --    et les cas OUVERTS (state:planungsfaelle, status « offen ») nomment l'homme par `name` :
  --    la validation apparie ce nom aux cellules. Le nom neuf, l'ancien gardé dans `name_vorher`.
  --    Un retour ou un cas décidé est un dossier clos : il ne change pas. Sans identifiant dans
  --    l'entrée, rien ne bouge en cas d'homonyme (comme state:antraege).
  for s in select * from (values
      ('state:warueck',        'st',     'rueckmeldungen_umbenannt'),
      ('state:planungsfaelle', 'status', 'planungsfaelle_umbenannt')
    ) as t(key, feld, aktion) loop
    select a.value, a.version into v_row from public.app_state a where a.key = s.key for update;
    if not found or v_row.value is null or btrim(v_row.value) = '' then continue; end if;
    begin
      v_wert := v_row.value::jsonb;
    exception when others then
      raise exception 'Umbenennung abgebrochen — % ist nicht lesbar, es wird nichts geschrieben', s.key
        using errcode = '22P02';
    end;
    if jsonb_typeof(v_wert) <> 'array' then continue; end if;
    select coalesce(sum(case when jsonb_typeof(e) = 'object' and coalesce(e ->> s.feld, '') = 'offen'
                              and public.namens_schluessel(e ->> 'name') = v_a
                              and (coalesce(e ->> 'maId', '') = v_id
                                   or (coalesce(e ->> 'maId', '') = '' and not v_geteilt))
                             then 1 else 0 end), 0)::int,
           jsonb_agg(case when jsonb_typeof(e) = 'object' and coalesce(e ->> s.feld, '') = 'offen'
                           and public.namens_schluessel(e ->> 'name') = v_a
                           and (coalesce(e ->> 'maId', '') = v_id
                                or (coalesce(e ->> 'maId', '') = '' and not v_geteilt))
                          then e || jsonb_build_object('name', v_neu, 'name_vorher', e ->> 'name') else e end order by n)
      into v_n, v_liste
      from jsonb_array_elements(v_wert) with ordinality as t(e, n);
    if v_n = 0 then continue; end if;
    -- La garde des parts (app_state_teilrecht_garde) juge ces magasins sous le droit de QUI
    -- renomme : sans part « bestaetigung »/« plan », elle refuse (42501). Ce refus n'annule
    -- PAS le renommage (il aboutissait hier) : le magasin reste tel quel et le résultat le
    -- nomme (`verweigert`). Aucun droit n'est élargi.
    begin
      -- ba-09 (e23) : l'empreinte de la SEULE liste écrite ici ; la garde des parts ne la lit que porte EIN
      if s.key = 'state:warueck' then perform set_config('josan.umbenennen_warueck', md5(v_liste::text), true); end if;
      update public.app_state set value = v_liste::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
       where key = s.key and version is not distinct from v_row.version;
    exception when insufficient_privilege then
      v_verweigert := v_verweigert || to_jsonb(s.key);
      continue;
    end;
    perform set_config('josan.umbenennen_warueck', '', true);   -- ba-09 (e23) : l'empreinte ne survit pas à l'écriture
    if not found then
      raise exception 'Umbenennung abgebrochen — % wurde inzwischen geändert, bitte neu laden', s.key
        using errcode = 'PT409';
    end if;
    v_zahlen := v_zahlen || jsonb_build_object(s.key, v_n);
    insert into public.event_log (am, typ, domaene, aktion, akteur, ref_text, tabelle,
                                  vorher, nachher, grund, payload, demo, quelle_key)
    values (now(), 'bestaetigung.' || s.aktion, 'bestaetigung', s.aktion, auth.uid(), v_neu, 'app_state',
            v_alt, v_neu, 'Umbenennung in den Stammdaten',
            jsonb_build_object('alt', v_alt, 'neu', v_neu, 'eintraege', v_n, 'key', s.key, 'mitarbeiterId', v_id),
            false, 'mitarbeiter_umbenennen');
  end loop;

  if jsonb_array_length(v_verweigert) > 0 then
    return jsonb_build_object('nichts', false, 'geteilt', v_geteilt, 'zahlen', v_zahlen, 'verweigert', v_verweigert);
  end if;
  return jsonb_build_object('nichts', false, 'geteilt', v_geteilt, 'zahlen', v_zahlen);
end;
$$;

revoke all on function public.mitarbeiter_umbenennen(text, text, text) from public, anon;
grant execute on function public.mitarbeiter_umbenennen(text, text, text) to authenticated, service_role;
comment on function public.mitarbeiter_umbenennen(text, text, text) is
  'R3.3 (27.10.2026) + F30 (11.11.2026) : la cascade d''un renommage (conf, conf2, wa, erinner, durchfuehrung, zeitbefunde, lohnsonderfall, lohnfreigabe, antraege, sonstige_antraege, retours et cas ouverts warueck/planungsfaelle) en une transaction, sous schreiben.verwaltung ; recopie sans écraser, homonyme refusé, idempotente. ba-09 (porte e23, AUS) : la Verwaltung emporte les retours en attente.';
