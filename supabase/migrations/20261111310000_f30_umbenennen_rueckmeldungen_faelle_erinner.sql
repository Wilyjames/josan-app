-- =============================================================================
-- F30 · REVUE bestaetigung (11.11.2026) — LE RENOMMAGE EMPORTE AUSSI LES RETOURS,
-- LES CAS OUVERTS ET LES RELANCES
-- =============================================================================
-- Faute : `mitarbeiter_umbenennen` (20261029110100, seule définition) ne touchait
-- ni state:warueck (retours WhatsApp/téléphone), ni state:planungsfaelle, ni
-- state:erinner. Cas : un retour « Ganze Woche bestätigt » de « Ana Alt » attend ;
-- la Personalakte renomme en « Ana Neu » ; la Dispo valide → « 0 Schichten
-- übernommen » (la validation apparie `name` aux cellules, qui portent le nom
-- neuf). La relance du nom neuf repartait au cran 1.
--
-- Ce qui change (et RIEN d'autre — même signature, SECURITY DEFINER,
-- search_path, droit schreiben.verwaltung, mêmes gardes, mêmes grants) :
--  · state:erinner rejoint les cartes à clef de nom (<tag>_<nom>) : recopie,
--    l'ancienne clef reste, rien n'est écrasé, pas en cas d'homonyme ;
--  · state:warueck (st « offen ») et state:planungsfaelle (status « offen ») :
--    `name` prend le nom neuf, l'ancien reste dans `name_vorher` ; un dossier
--    décidé ne change pas ; sans maId, rien ne bouge en cas d'homonyme.
--    Une ligne event_log par magasin (domaene bestaetigung,
--    rueckmeldungen_umbenannt / planungsfaelle_umbenannt).
--  · DROITS INCHANGÉS : la garde des parts (app_state_teilrecht_garde) juge
--    ces deux magasins sous le droit de qui renomme. Si elle refuse (42501,
--    p. ex. la Verwaltung sans part « bestaetigung »), CE magasin reste tel
--    quel, le renommage aboutit comme hier, et le résultat porte
--    `verweigert: [clefs]`. Ouvrir ce chemin à la Verwaltung = élargir un
--    droit → décision du propriétaire (POUR WILFRID).
-- Aucune donnée supprimée ; idempotente (rejouée, plus rien d'« offen » sous
-- l'ancien nom, plus de clef à recopier).
-- Le client fait la même chose sur son repli (démo / hors ligne) :
-- src/modules/bestaetigung/namenUmhaengen.js.
-- Avant/après : même signature, même retour ; un client d'hier l'appelle tel quel.
-- REJOUABLE : create or replace. ROLLBACK : rejouer la définition de
-- 20261029110100_r33_mitarbeiter_umbenennen.sql (de « create or replace function
-- public.mitarbeiter_umbenennen » à la fin).
-- =============================================================================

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
      update public.app_state set value = v_liste::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
       where key = s.key and version is not distinct from v_row.version;
    exception when insufficient_privilege then
      v_verweigert := v_verweigert || to_jsonb(s.key);
      continue;
    end;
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
  'R3.3 (27.10.2026) + F30 (11.11.2026) : la cascade d''un renommage (conf, conf2, wa, erinner, durchfuehrung, zeitbefunde, lohnsonderfall, lohnfreigabe, antraege, sonstige_antraege, retours et cas ouverts warueck/planungsfaelle) en une transaction, sous schreiben.verwaltung ; recopie sans écraser, homonyme refusé, idempotente.';
