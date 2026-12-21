-- =============================================================================
-- NUMÉRO : 20261112418520, attribué par A (travail/NUMEROS.md, réserve M1), remplace le numéro provisoire de la plage ba-09, qui n'avait jamais
-- été attribué. Reprise propre M1.ba-12, 12.11.2026 ; le contenu est inchangé.
-- ba-09 · 11.11.2026 — LA VERWALTUNG QUI RENOMME UN MA EMPORTE SES RETOURS EN
-- ATTENTE (state:warueck). PORTE C15 e23, STANDARD AUS.
-- =============================================================================
-- Décision M1 (23:07Z, point 3 de la revue bestaetigung, suite de F30) :
-- renommer un MA est un geste réel de la Verwaltung et ne doit pas casser sa
-- Bestätigung. Aujourd'hui (20261111310000) la garde des parts refuse
-- state:warueck à la Verwaltung (pas de part « bestaetigung ») : le renommage
-- aboutit, le retour « Ganze Woche bestätigt » garde l'ancien nom, la Dispo
-- valide → « 0 Schichten übernommen », et le résultat dit `verweigert`.
--
-- PÉRIMÈTRE MINIMAL (rien d'autre) :
--  · mitarbeiter_umbenennen : même corps que 20261111310000 ; juste avant SON
--    update de state:warueck, il pose en local l'empreinte md5 de la liste qu'il
--    a calculée (`josan.umbenennen_warueck`) et l'efface juste après. Cette
--    liste ne change que `name` (→ nom neuf) et `name_vorher` des retours
--    « offen » de CE MA (maId, ou nom sans homonyme) : même MA, même transition.
--  · app_state_teilrecht_garde : même corps que 20261030030300 ; pour
--    state:warueck SEULEMENT, porte e23 EIN, empreinte égale à la ligne écrite
--    et schreiben.verwaltung : laisse passer. Sinon le jugement d'hier.
--  · Aucune part de app_state_teilrecht, aucune policy, aucune ligne de
--    role_permissions, aucune matrice. Un PATCH du client (Verwaltung ou autre)
--    n'a pas d'empreinte : refusé comme hier. Un rôle sans schreiben.verwaltung
--    est refusé par mitarbeiter_umbenennen dès l'entrée, comme hier.
--    planungsfaelle reste refusé à la Verwaltung (hors décision).
-- PORTE AUS = comportement d'aujourd'hui, à l'octet (banc). Fiche :
-- docs/schalter/bestaetigung-umbenennen-warueck-verwaltung.md. Seul A bascule.
-- Banc : src/__tests__/ba09/ba09-umbenennen-warueck-verwaltung-pglite.test.js
-- SPERRE : create or replace de deux fonctions, une ligne de app_state_c15_schalter.
-- REJOUABLE : create or replace ; on conflict do nothing.
-- ROLLBACK : porte AUS (effet immédiat) ; sinon rejouer mitarbeiter_umbenennen de
-- 20261111310000 et app_state_teilrecht_garde de 20261030030300.
-- =============================================================================

insert into public.app_state_c15_schalter (tuer, scharf, notiz) values
  ('e23', false, 'ba-09 (11.11.2026) : mitarbeiter_umbenennen emporte state:warueck (retours offen) sous schreiben.verwaltung, par empreinte. Standard AUS. Fiche docs/schalter/bestaetigung-umbenennen-warueck-verwaltung.md.')
on conflict (tuer) do nothing;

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
        ('state:erinner',        'tag',  'bestaetigung', 'bestaetigungen_umbenannt'),   -- F30 : relances <tag>_<nom>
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

create or replace function public.app_state_teilrecht_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_claims   text := coalesce(current_setting('request.jwt.claims', true), '');
  v_gk       text;
  v_drole    text;
  v_alt_text text;
  v_alt      jsonb;
  v_neu      jsonb;
  v_r        record;
  v_grund    text;
  v_gruende  text := '';
  v_gehalten boolean := false;
  v_teil     text;
  v_teil_alt text;
  v_teil_neu text;
  v_hat_alt  text;
  v_anzahl   int;
begin
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  v_gk := public.app_state_grundschluessel(new.key);
  if not exists (select 1 from public.app_state_teilrecht t where t.grundschluessel = v_gk and t.scharf) then
    return new;
  end if;
  if not coalesce((select s.teil_scharf from public.app_state_ma_schalter s limit 1), false) then return new; end if;
  -- le Mitarbeiter est jugé par trg_15, entrée par entrée
  if public.app_state_ma_sitzung() then return new; end if;

  v_alt_text := case when tg_op = 'UPDATE' then old.value
                     else (select s.value from public.app_state s where s.key = new.key) end;
  if v_alt_text is not distinct from new.value then return new; end if;

  -- ba-09 (porte e23, AUS) : le renommage d'un MA (mitarbeiter_umbenennen) emporte ses retours
  -- en attente. Passe SEULEMENT la liste que la fonction a calculée (empreinte md5 posée en local
  -- juste avant SON update), sous schreiben.verwaltung. Un PATCH du client n'a pas d'empreinte.
  if v_gk = 'state:warueck' and public.c15_tuer_zu('e23')
     and nullif(current_setting('josan.umbenennen_warueck', true), '') is not distinct from md5(new.value)
     and nullif(current_setting('josan.umbenennen_warueck', true), '') is not null
     and public.hat_recht('schreiben.verwaltung') then
    return new;
  end if;

  if v_gk = 'state:dokumente' then
    -- EXT-03 : une part LIBRE tenue (sicherung : config.write) laisse tout
    -- passer — la boucle plus bas le dirait aussi, sans rien avoir à déplier.
    if exists (select 1 from public.app_state_teilrecht t
                where t.grundschluessel = v_gk and t.scharf and t.regel = '{"form":"frei"}'::jsonb
                  and (public.authorize('schreiben.' || t.bereich) or (t.recht is not null and public.authorize(t.recht))
                       or public.app_state_drole() = any (public.app_state_bereich_droles(t.bereich)))) then
      return new;
    end if;
    -- EXT-03 : seules les fiches qui changent passent à la règle.
    v_teil := nullif(current_setting('josan.dokument_teil', true), '');
    v_hat_alt := nullif(current_setting('josan.dokument_teil_hat_alt', true), '');
    v_teil_alt := current_setting('josan.dokument_teil_alt', true);
    v_teil_neu := current_setting('josan.dokument_teil_daten', true);
    begin
      -- ① dokument_setzen : la fiche nommée, son ancienne rendue par la porte.
      -- La ligne à écrire doit être EXACTEMENT l'ancienne où cette fiche change
      -- (longueurs en octets : remplacée, ou ajoutée en fin avec sa virgule).
      if v_teil is not null and v_hat_alt in ('t', 'f') and v_alt_text is not null and tg_op = 'UPDATE'
         and octet_length(new.value) = octet_length(v_alt_text) + octet_length(v_teil_neu)
             - (case when v_hat_alt = 't' then octet_length(v_teil_alt)
                     when octet_length(v_alt_text) < 16 and btrim(v_alt_text) = '[]' then 0 else -1 end) then
        v_alt := case when v_hat_alt = 't' then jsonb_build_array(v_teil_alt::jsonb) else '[]'::jsonb end;
        v_neu := jsonb_build_array(v_teil_neu::jsonb);
        v_anzahl := 1;
      else
        -- ② la différence par id
        select g.alt, g.neu, g.anzahl into v_alt, v_neu, v_anzahl from public.app_state_dokumente_geaendert(v_alt_text, new.value) g;
      end if;
    exception when others then
      raise exception 'Keine Berechtigung — der Speicher ist nicht lesbar, es wird nichts geschrieben'
        using errcode = '42501';
    end;
    -- jugées = les ids qui changent (née, retirée ou autre) ; « ganz » = la liste entière
    perform set_config('josan.teilrecht_verglichen', coalesce(v_anzahl::text, 'ganz'), true);
  else
    begin
      v_alt := v_alt_text::jsonb;
      v_neu := new.value::jsonb;
    exception when others then
      raise exception 'Keine Berechtigung — der Speicher ist nicht lesbar, es wird nichts geschrieben'
        using errcode = '42501';
    end;
  end if;
  if v_alt = 'null'::jsonb then v_alt := null; end if;
  if v_neu = 'null'::jsonb then v_neu := null; end if;
  if v_alt is not distinct from v_neu then return new; end if;

  v_drole := public.app_state_drole();
  if v_drole is not null and not exists (select 1 from public.app_state_dispo_profil p where p.drole = v_drole) then
    v_drole := null;
  end if;
  for v_r in
    select t.bereich, t.regel from public.app_state_teilrecht t
     where t.grundschluessel = v_gk and t.scharf
       and ((v_drole is not null and v_drole = any (public.app_state_bereich_droles(t.bereich)))
            or public.authorize('schreiben.' || t.bereich)
            or (t.recht is not null and public.authorize(t.recht)))
     order by t.bereich
  loop
    v_gehalten := true;
    v_grund := public.app_state_ma_pruefen(v_r.regel, v_alt, v_neu, null, null,
                 jsonb_build_object('key', v_gk, 'neu', v_neu));
    if v_grund is null then return new; end if;
    v_gruende := v_gruende || case when v_gruende = '' then '' else ' / ' end || v_r.bereich || ': ' || v_grund;
  end loop;
  if not v_gehalten then
    -- hors session Dispo (aucun profil de la Disposition) et sans permission
    -- nommée qui tienne une part : la base se tait, comme la matrice
    -- (app_state_matrix_urteil, torwache.js:71-77).
    if v_drole is null then return new; end if;
    raise exception 'Keine Berechtigung — kein Schreibbereich für %', v_gk using errcode = '42501';
  end if;
  raise exception 'Keine Berechtigung — dieser Teil von % gehört nicht zum eigenen Schreibbereich (%)', v_gk, v_gruende
    using errcode = '42501';
end $function$;

revoke all on function public.app_state_teilrecht_garde() from public, anon, authenticated;
