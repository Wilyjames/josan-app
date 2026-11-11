-- ============================================================
--  11.11.2026 · MOD-UNTERKUNFT-1111 — « UNTERKUNFT-BEDARF OFFEN », LA RÈGLE DU SERVEUR
--  SUIT LE NAVIGATEUR SUR DEUX POINTS.
--
--  public._uk_bedarf_soll est la copie serveur de unterkunft/glocken.js#bedarfGlocken
--  (migration 20261108250800, condition ② de B.k5 : parité cas par cas). L'audit du
--  domaine a corrigé deux fautes côté navigateur ; la règle du serveur les suit, sinon
--  les deux meneurs ne diraient plus la même chose :
--
--   ① AUD-D12-002 — « la copie identique d'une Zuordnung ne compte NULLE PART » :
--      `gedeckt` additionnait encore les deux copies (2 × 5 geplant = 10 places pour
--      5 hommes → « rien ne manque », et la cloche du besoin se taisait). Désormais la
--      première copie vivante (même maison, même Baustelle, mêmes von/bis) fait foi.
--   ② « 1 Personen mit Bedarf » → « 1 Person mit Bedarf ».
--
--  CE QUI NE CHANGE PAS : la signature, le type rendu, STABLE, SECURITY DEFINER,
--  search_path = '', les droits (personne n'exécute la règle : le REVOKE est rejoué),
--  et tout le reste du corps, repris caractère pour caractère de sa DERNIÈRE
--  définition (20261108250800, l.212–318). Aucune table, aucune donnée touchée.
--
--  IDEMPOTENTE (create or replace). Le code part AVANT : entre-temps le serveur, s'il
--  mène, écrit encore « 1 Personen » et compte la copie — l'état d'aujourd'hui ; un seul
--  des deux meneurs écrit (serverFuehrt), ils ne se disputent pas la cloche.
--  Banc : src/__tests__/mod-unterkunft-1111/uk-bedarf-soll-ohne-doppel-pglite.test.js
--  et la parité d'origine src/__tests__/ma-heute-srv/uk-bedarf-server-pglite.test.js.
-- ============================================================

create or replace function public._uk_bedarf_soll(p_wochen jsonb, p_sd jsonb, p_zuordnungen jsonb, p_regeln jsonb, p_heute date)
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb, o_baustelle text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  c_leser   constant text[] := array['unterkunft', 'einsatzleiter'];
  v_heute   text := to_char(p_heute, 'YYYY-MM-DD');
  v_ma      jsonb := case when jsonb_typeof(p_sd -> 'mitarbeiter') = 'array' then p_sd -> 'mitarbeiter' else '[]'::jsonb end;
  v_buch    jsonb := p_sd -> 'baustellenAdr';
  v_zuo     jsonb := case when jsonb_typeof(p_zuordnungen) = 'array' then p_zuordnungen else '[]'::jsonb end;
  v_mittel  boolean := coalesce((p_regeln -> 'bedarfAbStufe') = '"mittel"'::jsonb, false);
  w         jsonb;
  b         jsonb;
  r         jsonb;
  d         int;
  v_mon     date;
  v_iso     text;
  v_titel   text;
  v_tag     jsonb;
  v_name    text;
  v_bs      text;
  v_adr     text;
  v_mit     int;
  v_ged     float8;
  v_fehlt   float8;
  v_start   text;
  v_stufe   text;
  v_e       jsonb := '{}'::jsonb;   -- { baustelle : { name : true } } — la Map de planEintraegeAb (clé = le nom tel quel)
  v_n       text;
  v_drole   text;
begin
  -- planEintraegeAb(weeks, mitarbeiter, heute)
  for w in select x from jsonb_array_elements(case when jsonb_typeof(p_wochen) = 'array' then p_wochen else '[]'::jsonb end) x loop
    continue when jsonb_typeof(w) <> 'object';
    v_mon := case when jsonb_typeof(w -> 'monday') = 'string' then public._uk_js_berlin_tag(w ->> 'monday') end;
    for b in select x from jsonb_array_elements(case when jsonb_typeof(w -> 'blocks') = 'array' then w -> 'blocks' else '[]'::jsonb end) x loop
      continue when jsonb_typeof(b) <> 'object';
      for d in 0..6 loop
        v_titel := public._uk_js_text(case when jsonb_typeof(b -> 't') = 'array' then b -> 't' -> d end);
        continue when v_titel = '';
        v_iso := case when v_mon is null then '' else to_char(v_mon + d, 'YYYY-MM-DD') end;
        continue when v_iso <> '' and v_iso collate "C" < v_heute collate "C";
        v_tag := case when jsonb_typeof(b -> 'd') = 'array' then b -> 'd' -> d end;
        -- n°185 : une Schicht storniert ne réclame aucun lit (woche.js#niemandVorOrt)
        if jsonb_typeof(v_tag) = 'array' then
          v_name := public._uk_js_clean(public._uk_js_text(v_tag -> 6));
          continue when v_name = 'Storniert' or v_name ~* '^Ausfallschicht';
        end if;
        for r in select x from jsonb_array_elements(case when jsonb_typeof(b -> 'p') = 'array' then b -> 'p' else '[]'::jsonb end) x loop
          continue when jsonb_typeof(r) <> 'array' or jsonb_typeof(r -> d) <> 'array';
          v_name := public._uk_js_text(r -> d -> 2);
          if v_name = '' then v_name := public._uk_js_text(r -> d -> 1); end if;
          continue when v_name = '';
          v_e := v_e || jsonb_build_object(v_titel, coalesce(v_e -> v_titel, '{}'::jsonb) || jsonb_build_object(v_name, true));
        end loop;
      end loop;
    end loop;
  end loop;

  -- bedarfGlocken : une Baustelle après l'autre, dans l'ordre de .sort()
  for v_bs in select k from jsonb_object_keys(v_e) k order by k collate "C" loop
    v_adr := public._uk_js_bs_adresse(v_buch, v_bs);
    v_mit := 0;
    for v_n in select k from jsonb_object_keys(v_e -> v_bs) k loop
      continue when public._uk_js_clean(v_n) = '';
      -- startVon : le premier Mitarbeiter du même nom (gleicherName)
      select public._uk_js_text(m -> 'start') into v_start
        from jsonb_array_elements(v_ma) with ordinality a(m, n)
       where jsonb_typeof(m) = 'object'
         and lower(public._uk_js_clean(m ->> 'name')) = lower(public._uk_js_clean(v_n))
       order by n limit 1;
      v_start := coalesce(v_start, '');
      -- maBedarfStufe
      if public._uk_js_clean(v_start) = '' or public._uk_js_clean(v_adr) = '' then continue; end if;
      v_stufe := public._uk_js_naehe(v_start, v_adr);
      if v_stufe = 'fern' or (v_stufe = 'mittel' and v_mittel) then v_mit := v_mit + 1; end if;
    end loop;
    -- gedeckt : les Zuordnungen de la Baustelle qui recouvrent [heute, ∞)
    -- 11.11.2026 · MOD-1111 (AUD-D12-002) : la copie IDENTIQUE d'une Zuordnung vivante — même maison, même
    -- Baustelle, mêmes von/bis — ne compte pas ; la PREMIÈRE posée fait foi (logic.js#zuordnungenOhneDoppel).
    select coalesce(sum(public._uk_js_zahl(q.z -> 'geplant')), 0) into v_ged
      from (
        select e.z,
               row_number() over (
                 partition by public._uk_js_clean(case when jsonb_typeof(e.z -> 'unterkunftId') in ('string', 'number', 'boolean') then e.z ->> 'unterkunftId' else '' end)
                              || '|' || lower(public._uk_js_clean(case when jsonb_typeof(e.z -> 'baustelle') in ('string', 'number', 'boolean') then e.z ->> 'baustelle' else '' end))
                              || '|' || left(public._uk_js_text(e.z -> 'von'), 10)
                              || '|' || left(public._uk_js_text(e.z -> 'bis'), 10)
                 order by e.n) as rang
          from jsonb_array_elements(v_zuo) with ordinality e(z, n)
         where jsonb_typeof(e.z) = 'object'
           and not public._uk_js_wahr(e.z -> 'beendet')
      ) q
     where q.rang = 1
       and lower(public._uk_js_clean(case when jsonb_typeof(q.z -> 'baustelle') in ('string', 'number', 'boolean') then q.z ->> 'baustelle' else '' end))
           = lower(public._uk_js_clean(v_bs))
       and left(public._uk_js_text(q.z -> 'von'), 10) <> ''
       and (left(public._uk_js_text(q.z -> 'bis'), 10) = '' or left(public._uk_js_text(q.z -> 'bis'), 10) collate "C" >= v_heute collate "C");
    v_fehlt := greatest(0::float8, v_mit - v_ged);
    continue when not (v_fehlt > 0);
    foreach v_drole in array c_leser loop
      o_an := 'dispo:' || v_drole;
      o_quelle := left('uk-bedarf:' || v_drole || ':' || public._uk_js_slug(v_bs), 160);
      o_prio := 'info';
      o_titel := 'Unterkunft-Bedarf offen';
      o_text := left(v_bs || ': ' || v_mit || case when v_mit = 1 then ' Person mit Bedarf, ' else ' Personen mit Bedarf, ' end || public._uk_js_zahl_text(v_ged)
                || ' Plätze vorgesehen — ' || public._uk_js_zahl_text(v_fehlt) || ' ohne Unterkunft', 2000);
      o_ziel := jsonb_build_object('view', 'unterkunft');
      o_baustelle := v_bs;
      return next;
    end loop;
  end loop;
end $$;

revoke execute on function public._uk_bedarf_soll(jsonb, jsonb, jsonb, jsonb, date) from public, anon, authenticated, service_role;
