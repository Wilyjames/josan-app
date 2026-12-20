-- =============================================================================
-- L7 · 30.11.2026 — C44-ZIEL et C48-AUSH : DEUX RELANCES DE PLUS DANS LE RAPPEL QUOTIDIEN SERVEUR.
-- =============================================================================
-- Le porteur : notify_auto_taeglich (T44, 20261112402130), cron « notify-auto-taeglich » 06:41 UTC, allumé en
--  prod (read_from["notify:auto_taeglich"] = "an"). Aucun nouveau cron, aucun Wächter navigateur.
-- CONSTATS (audit L7) :
--  C44 : une Vertagung porte TOUJOURS sa date (repository.js : « Ohne Datum ist das keine Vertagung ») ;
--        à cette date le Kompass remonte la décision à l'écran, mais aucune cloche ne le dit à l'Abteilung.
--  C48 : un Aushang non signé n'est relancé que par le clic « Erinnern » du Brett.
-- CE QUI CHANGE : notify_auto_taeglich_soll, corps PROD (md5 prosrc 39e67a5906386650ca087e81e860d299 =
--  20261112402130), reçoit deux sections, chacune derrière SON interrupteur AUS :
--   ⑤ read_from["notify:auto_taeglich_vertagung_1130"] = "an" : Vertagung échue depuis 0..6 jours, non fermée
--      → dispo:<besitzer>, typ entscheidung_vertagung_faellig ;
--   ⑥ read_from["notify:auto_taeglich_aushang_1130"] = "an" : Aushang en vigueur, jours 1..7, Mitarbeiter actif
--      qui n'a pas signé la version en vigueur → ma:<id>, typ anschlag_erinnerung (« Lesebestätigung fehlt »).
--  notify_auto_taeglich elle-même ne change pas : clé auto-taeglich:<jour>:<objet>, un rappel par jour, celui de
--  la veille retiré (jamais supprimé). Les deux éteints (défaut) : le soll d'hier, ligne pour ligne.
--  Droits ré-émis à l'identique (revoke public, anon, authenticated ; search_path public, pg_temp).
-- ROLLBACK : supabase/rollback/20261130132000_l7_rappels_vertagung_aushang_inverse.sql
-- Banc : src/__tests__/l7-1130/l7-server-pglite.test.js (L7_ROT=1 : rouge sans les migrations L7).
-- =============================================================================
create or replace function public.notify_auto_taeglich_soll(p_heute date default null)
returns table (objekt text, an text, typ text, prioritaet text, titel text, text text, ziel jsonb, daten jsonb, schon_heute text)
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare
  v_heute date := coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date);
  v_koord jsonb; t jsonb; v_frist jsonb; v_tag date; v_rolle text; v_id text; v_an text; v_titel text;
  -- L7 (30.11.2026) : ⑤ Vertagung échue, ⑥ Aushang sans Lesebestätigung
  v_ko jsonb; v_zu jsonb; v_bis text; v_bes text; v_grund text;
  v_brett jsonb; v_les jsonb; v_z jsonb; v_stand text; v_g text; v_gtag date; v_seit date; v_mid text; v_sig jsonb; v_gelesen boolean; v_m text[];
begin
  -- ① Unterweisung fällig (0..14 jours)
  return query
    select 'uw:' || m.schulung_id || ':' || m.ablauf_roh || ':ma:' || m.ma, 'ma:' || m.ma, 'unterweisung_faellig',
           case when m.tage <= 3 then 'wichtig' else 'info' end,
           case when m.tage = 0 then 'Deine Unterweisung läuft heute ab' else 'Deine Unterweisung läuft bald ab' end,
           coalesce(nullif(m.thema, ''), 'Unterweisung') || ' — gültig bis ' || to_char(m.ablauf, 'DD.MM.YYYY')
             || ' · Bitte vereinbare die Auffrischung mit der Verwaltung.',
           '{"tab": "profil"}'::jsonb,
           jsonb_build_object('schulungId', m.schulung_id, 'ablaufAm', m.ablauf_roh, 'auto', 'taeglich'),
           'uw-faellig:' || m.schulung_id || ':' || m.ablauf_roh || ':%'
      from public.uw_massgeblich(v_heute) m
     where m.tage between 0 and 14 and coalesce(m.ma, '') <> '';

  -- ② LN à signer : la demande vivante, née avant ce jour
  return query
    select distinct on (n.quelle_id, n.an)
           'ln:' || n.quelle_id, n.an, 'ln_unterschrift_angefordert', 'wichtig',
           'Erinnerung: Leistungsnachweis zur Unterschrift', n.text, n.ziel,
           coalesce(n.daten, '{}'::jsonb) || jsonb_build_object('auto', 'taeglich'),
           replace(replace(n.quelle_id, '%', '\%'), '_', '\_') || '%'
      from public.notifications n
     where n.quelle_id like 'ln-zur-unterschrift:%' and n.quelle_id not like '%:erinnerung:%'
       and n.zurueckgezogen_am is null and coalesce(n.an, '') <> ''
       and (n.created_at at time zone 'Europe/Berlin')::date < v_heute
     order by n.quelle_id, n.an, n.created_at;

  -- ③ Todo échu, au porteur (aufgabenErinnerungen)
  begin
    select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb -> 'todos' into v_koord
      from public.app_state a where a.key = 'state:koordination';
  exception when others then v_koord := null;                                 -- illisible → rien (n°266)
  end;
  if v_koord is not null and jsonb_typeof(v_koord) = 'array' then
    for t in select e from jsonb_array_elements(v_koord) e where jsonb_typeof(e) = 'object' loop
      if coalesce(t ->> 'status', '') not in ('offen', 'zugewiesen', 'in_arbeit', 'blockiert', 'unzureichend') then continue; end if;
      v_frist := case when t ->> 'organisationStatus' = 'akzeptiert' and coalesce(t ->> 'organisationDeadline', '') <> ''
                      then t -> 'organisationDeadline' else t -> 'deadline' end;
      v_tag := public.e6_js_berlin_tag(v_frist);
      if v_tag is null or v_tag > v_heute then continue; end if;
      v_id := btrim(coalesce(t ->> 'id', ''));
      if v_id = '' then continue; end if;
      v_rolle := btrim(coalesce(t ->> 'besitzerRolle', ''));
      v_an := null;
      if v_rolle <> '' and exists (select 1 from public.profiles p
                                    where p.drole = v_rolle or v_rolle = any (coalesce(p.droles, '{}'))) then
        v_an := 'dispo:' || v_rolle;
      elsif btrim(coalesce(t ->> 'besitzerId', '')) <> '' then
        v_an := 'konto:' || btrim(t ->> 'besitzerId');
      end if;
      if v_an is null then continue; end if;
      v_titel := btrim(coalesce(t ->> 'titel', ''));
      objekt := 'todo:' || v_id; an := v_an; typ := 'aufgabe_erinnerung';
      prioritaet := case when v_tag < v_heute then 'wichtig' else 'info' end;
      titel := case when v_tag < v_heute then 'Aufgabe überfällig' else 'Aufgabe heute fällig' end;
      text := case when v_tag < v_heute then 'Aufgabe überfällig seit ' || to_char(v_tag, 'DD.MM.YYYY') || ': ' || v_titel
                   else 'Aufgabe heute fällig: ' || v_titel end;
      ziel := '{"view": "todos"}'::jsonb;
      daten := jsonb_build_object('aufgabeId', v_id, 'auto', 'taeglich');
      schon_heute := 'aufgabe:' || replace(replace(v_id, '%', '\%'), '_', '\_') || ':erinnerung';
      return next;
    end loop;
  end if;

  -- ④ Échéance d'un document de la personne (la donnée du lot E6)
  return query
    select 'dok:' || s.quelle_id, s.an, s.typ, s.prioritaet, s.titel, s.text, s.ziel,
           coalesce(s.daten, '{}'::jsonb) || jsonb_build_object('auto', 'taeglich'),
           replace(replace(s.quelle_id, '%', '\%'), '_', '\_')
      from public.dok_ablauf_ma_soll(v_heute) s
     where s.an like 'ma:%' and s.an <> 'ma:*';                               -- la personne, pas le bureau

  -- ⑤ L7 · 30.11.2026 (C44) — UNE VERTAGUNG ÉCHUE REVIENT À SON ABTEILUNG.
  --    « Une situation revient à la date convenue » (koordination/repository.js#entscheidungVertagen) :
  --    le Kompass la remontait à l'écran, aucune cloche ne le disait. La dernière Vertagung vivante
  --    de chaque décision (kompass.js#aufschubFuer : art vertagt, motif, date, non retirée, la plus
  --    récente par `zeit`), dont la date est atteinte depuis 0..6 jours et qui n'est pas fermée
  --    (entscheidungen), sonne chez son `besitzer` (dispo:<rôle>, comme la cloche « vertagt »).
  --    INTERRUPTEUR read_from["notify:auto_taeglich_vertagung_1130"], AUS par défaut.
  if coalesce((select c.value ->> 'notify:auto_taeglich_vertagung_1130' from public.app_config c where c.key = 'read_from'), 'aus') = 'an' then
    begin
      select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb into v_ko
        from public.app_state a where a.key = 'state:koordination';
    exception when others then v_ko := null;
    end;
    v_zu := case when jsonb_typeof(v_ko -> 'entscheidungAufschuebe') = 'array' then v_ko -> 'entscheidungAufschuebe' else '[]'::jsonb end;
    for t in
      select distinct on (btrim(x.e ->> 'id')) x.e
        from jsonb_array_elements(v_zu) with ordinality as x(e, nr)
       where jsonb_typeof(x.e) = 'object' and x.e ->> 'art' = 'vertagt'
         and coalesce(x.e -> 'zurueckgezogen', 'false'::jsonb) <> 'true'::jsonb
         and btrim(coalesce(x.e ->> 'id', '')) <> '' and btrim(coalesce(x.e ->> 'grund', '')) <> ''
         and btrim(coalesce(x.e ->> 'bis', '')) <> ''
       order by btrim(x.e ->> 'id'), coalesce(x.e ->> 'zeit', '') desc, x.nr desc
    loop
      v_id := btrim(t ->> 'id'); v_bis := btrim(t ->> 'bis'); v_bes := btrim(coalesce(t ->> 'besitzer', ''));
      v_tag := public.e6_js_berlin_tag(to_jsonb(v_bis));
      if v_bes = '' or v_tag is null or v_tag > v_heute or v_tag < v_heute - 6 then continue; end if;
      if jsonb_typeof(v_ko -> 'entscheidungen') = 'array' and exists (
           select 1 from jsonb_array_elements(v_ko -> 'entscheidungen') g
            where jsonb_typeof(g) = 'object' and btrim(coalesce(g ->> 'id', '')) = v_id) then continue; end if;
      v_grund := btrim(coalesce(t ->> 'grund', ''));
      objekt := 'vertagung:' || v_id || ':' || v_bis; an := 'dispo:' || v_bes; typ := 'entscheidung_vertagung_faellig';
      prioritaet := 'wichtig';
      titel := 'Vertagung abgelaufen — Entscheidung wieder offen';
      text := '„' || coalesce(nullif(btrim(coalesce(t ->> 'text', '')), ''), 'Entscheidung') || '“ war bis '
        || to_char(v_tag, 'DD.MM.YYYY') || ' vertagt und steht wieder zur Entscheidung'
        || case when v_grund <> '' then ' (Grund der Vertagung: ' || v_grund || ').' else '.' end;
      ziel := '{"view": "koord"}'::jsonb;
      daten := jsonb_build_object('entscheidungId', v_id, 'bis', v_bis, 'auto', 'taeglich');
      schon_heute := 'entscheidung:' || replace(replace(v_id, '%', '\%'), '_', '\_') || ':vertagung-faellig';   -- aucun autre émetteur
      return next;
    end loop;
  end if;

  -- ⑥ L7 · 30.11.2026 (C48) — UN AUSHANG SANS LESEBESTÄTIGUNG EST RELANCÉ.
  --    Le rappel « Lesebestätigung fehlt » ne partait que d'un clic (SchwarzesBrett « Erinnern »,
  --    anschlaege/hooks.js#erinnerungNotifs). Ici, chaque jour 1..7 après la publication (ou le dernier
  --    changement de fond, inhaltGeaendertAm), chaque compte Mitarbeiter ACTIF (team_ma_konto : ni
  --    désactivé, ni sorti, ni Testkonto) visé par un Aushang en vigueur (Zielgruppe alle / mitarbeiter ;
  --    « sakra » seul n'est pas jugé ici) qui n'a pas signé la version d'aujourd'hui
  --    (logic.js#lesungGueltig, versionSigniert.js#gesehenGueltig) reçoit « Lesebestätigung fehlt ».
  --    Le bureau (dispo:*) n'est pas relancé ici : ses clés de signature sont par personne (d:<email>).
  --    INTERRUPTEUR read_from["notify:auto_taeglich_aushang_1130"], AUS par défaut.
  if coalesce((select c.value ->> 'notify:auto_taeglich_aushang_1130' from public.app_config c where c.key = 'read_from'), 'aus') = 'an' then
    begin
      select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb -> 'items' into v_brett
        from public.app_state a where a.key = 'state:anschlaege';
      select regexp_replace(a.value, '(?<!\\)((?:\\\\)*)\\u0000', '\1', 'g')::jsonb into v_les
        from public.app_state a where a.key = 'state:anschlag_lesungen';
    exception when others then v_brett := null; v_les := null;
    end;
    if jsonb_typeof(v_les) <> 'object' then v_les := '{}'::jsonb; end if;
    if jsonb_typeof(v_brett) = 'array' then
      select coalesce(array_agg(distinct btrim(p.mitarbeiter_id)), '{}') into v_m
        from public.profiles p
       where p.role = 'mitarbeiter' and btrim(coalesce(p.mitarbeiter_id, '')) <> '' and public.team_ma_konto(p.id);
      for t in select e from jsonb_array_elements(v_brett) e where jsonb_typeof(e) = 'object' loop
        v_id := btrim(coalesce(t ->> 'id', ''));
        if v_id = '' then continue; end if;
        -- en vigueur (logic.js#istGueltig : sans date, ou date lisible ≥ aujourd'hui ; illisible = en vigueur)
        v_g := btrim(coalesce(t ->> 'gueltigBis', ''));
        v_gtag := null;
        if v_g ~ '^\d{4}-\d{2}-\d{2}' then
          begin v_gtag := left(v_g, 10)::date; exception when others then v_gtag := null; end;
        elsif v_g ~ '^\d{1,2}[.\-/]\d{1,2}[.\-/]\d{4}$' then
          begin v_gtag := make_date(split_part(regexp_replace(v_g, '[.\-/]', '.', 'g'), '.', 3)::int,
                                    split_part(regexp_replace(v_g, '[.\-/]', '.', 'g'), '.', 2)::int,
                                    split_part(regexp_replace(v_g, '[.\-/]', '.', 'g'), '.', 1)::int);
          exception when others then v_gtag := null; end;
        end if;
        if v_gtag is not null and v_gtag < v_heute then continue; end if;
        -- visé : les Mitarbeiter (anschlagEmpfaenger : alle ou « mitarbeiter »)
        v_z := t -> 'zielgruppe';
        if not (v_z is null or jsonb_typeof(v_z) = 'null' or v_z in ('""'::jsonb, '"alle"'::jsonb, '"mitarbeiter"'::jsonb)
                or (jsonb_typeof(v_z) = 'array' and (v_z ? 'alle' or v_z ? 'mitarbeiter'))) then continue; end if;
        -- la fenêtre : jours 1..7 après la version en vigueur (la publication l'a déjà annoncée le jour même)
        v_stand := nullif(btrim(coalesce(t ->> 'inhaltGeaendertAm', '')), '');
        v_seit := public.e6_js_berlin_tag(to_jsonb(coalesce(v_stand, nullif(btrim(coalesce(t ->> 'ts', '')), ''))));
        if v_seit is null or v_heute < v_seit + 1 or v_heute > v_seit + 7 then continue; end if;
        foreach v_mid in array v_m loop
          v_sig := (v_les -> v_id) -> v_mid;
          if v_sig is null or jsonb_typeof(v_sig) = 'null' then v_gelesen := false;
          elsif jsonb_typeof(v_sig) = 'object' then
            if v_sig ? 'stand' then v_gelesen := nullif(v_sig ->> 'stand', '') is not distinct from v_stand;
            elsif v_stand is null then v_gelesen := coalesce(v_sig ->> 'wann', '') <> '';
            else v_gelesen := coalesce(v_sig ->> 'wann', '') <> '' and (v_sig ->> 'wann') > v_stand;
            end if;
          elsif jsonb_typeof(v_sig) = 'string' then
            v_gelesen := (v_sig #>> '{}') <> '' and (v_stand is null or (v_sig #>> '{}') > v_stand);
          else v_gelesen := v_sig not in ('false'::jsonb, '0'::jsonb);
          end if;
          if v_gelesen then continue; end if;
          objekt := 'aushang:' || v_id || ':ma:' || v_mid; an := 'ma:' || v_mid; typ := 'anschlag_erinnerung';
          prioritaet := 'wichtig'; titel := 'Lesebestätigung fehlt';
          text := coalesce(nullif(btrim(coalesce(t ->> 'titel', '')), ''), 'Aushang');
          ziel := '{"tab": "chat"}'::jsonb;
          daten := jsonb_build_object('anschlagId', v_id, 'auto', 'taeglich');
          schon_heute := 'anschlag\_erinnerung:' || replace(replace(v_id, '%', '\%'), '_', '\_') || ':ma:'
            || replace(replace(v_mid, '%', '\%'), '_', '\_');                          -- le rappel du clic « Erinnern » ce jour
          return next;
        end loop;
      end loop;
    end if;
  end if;
end $$;
revoke all on function public.notify_auto_taeglich_soll(date) from public, anon, authenticated;

