-- =============================================================================
-- 20261213200300 · Z1 LOT N3 (13.12.2026) — LE 1er RAPPEL AU (J+3) EN « WICHTIG » AUSSI AU SERVEUR (audit app-BUSINESS-1213, MOYEN AU).
-- =============================================================================
-- CONSTAT : le premier rappel AU (J+3) au Mitarbeiter partait en « normal », rangé « info » : il ne comptait dans aucun
--  badge ; l'étage wichtig n'arrivait qu'à J+7. Le client passe J+3 en « wichtig » sous fix:glocke_prioritaet_zusage_au_1213 ;
--  cette migration fait dire LA MÊME CHOSE à la règle serveur (_au_fehlt_soll, corps de 20261130170000) — sinon le tick
--  serveur (sous abwesenheit:au_fehlt_server_1130) rabaisserait la cloche en « info ».
-- CE QUI CHANGE, et rien d'autre : la ligne v_prio (étage 3) lit la clé. Clé AUS = le corps d'hier, mot pour mot dans ses
--  effets. Aucun délai, aucun texte, aucun destinataire ne bouge. AUCUN calcul de paie (la règle ne lit que les dates).
-- Mêmes droits (service_role seul). INVERSE : supabase/rollback/20261213200300_n3_au_prioritaet_inverse.sql (le corps de
--  20261130170000, à l'octet). Fiche : docs/schalter/fix-glocke-prioritaet-zusage-au-1213.md
-- Banc : src/__tests__/n3-circuits-1213/b-abwesenheit-vertretung-pglite.test.js
-- =============================================================================

-- Pas de garde qui lève : un monde de banc qui rejoue 20261130170000 APRÈS (src/__tests__/l5/au-fehlt-server-pglite.test.js)
-- doit pouvoir poser celle-ci avant ; la réécriture d'origine la remplace alors (create or replace).

create or replace function public._au_fehlt_soll(p_antraege jsonb, p_mitarbeiter jsonb, p_jetzt timestamptz default now())
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_n3     boolean := coalesce((select c.value ->> 'fix:glocke_prioritaet_zusage_au_1213' = 'an' from public.app_config c where c.key = 'read_from'), false);   -- Z1 N3 (13.12)
  a        jsonb;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_von_t  text;
  v_bis_t  text;
  v_von    date;
  v_bis    date;
  v_tage   int;
  v_stufe  int;
  v_prio   text;
  v_titel  text;
  v_satz   text;
  v_raum   text;
  v_name   text;
  v_ma     text;
  v_cle    text;
  v_rolle  text;
begin
  if jsonb_typeof(p_antraege) <> 'array' then return; end if;
  for a in select x from jsonb_array_elements(p_antraege) x where jsonb_typeof(x) = 'object' loop
    if a -> 'typ' is distinct from '"krank"'::jsonb or a -> 'status' is distinct from '"genehmigt"'::jsonb then continue; end if;
    -- deletedAt faux (JS : absent, null, false, "", 0)
    if not (a -> 'deletedAt' is null or a -> 'deletedAt' in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb)) then continue; end if;
    -- krankMitAU : fileId non vide après trim, ou auVorhanden === true
    if a -> 'auVorhanden' = 'true'::jsonb then continue; end if;
    if a -> 'fileId' is not null and jsonb_typeof(a -> 'fileId') <> 'null'
       and (jsonb_typeof(a -> 'fileId') <> 'string' or btrim(a ->> 'fileId', E' \t\r\n\f\v') <> '') then continue; end if;
    if jsonb_typeof(a -> 'id') not in ('string', 'number') or coalesce(a ->> 'id', '') = '' then continue; end if;
    -- tag(x) = String(x || "").slice(0, 10) ; bis || von
    v_von_t := case when jsonb_typeof(a -> 'von') = 'string' then left(a ->> 'von', 10) end;
    if coalesce(v_von_t, '') = '' then continue; end if;
    v_bis_t := case when jsonb_typeof(a -> 'bis') = 'string' and a ->> 'bis' <> '' then left(a ->> 'bis', 10) else v_von_t end;
    v_von := null; v_bis := null;
    begin
      if v_von_t ~ '^\d{4}-\d{2}-\d{2}$' and to_char(v_von_t::date, 'YYYY-MM-DD') = v_von_t then v_von := v_von_t::date; end if;
      if v_bis_t ~ '^\d{4}-\d{2}-\d{2}$' and to_char(v_bis_t::date, 'YYYY-MM-DD') = v_bis_t then v_bis := v_bis_t::date; end if;
    exception when others then v_von := null; v_bis := null;
    end;
    if v_von is null or v_bis is null then continue; end if;   -- une autre forme : le navigateur seul en juge
    v_tage := greatest(0, v_heute - v_von);
    v_stufe := case when v_tage >= 14 then 14 when v_tage >= 7 then 7 when v_tage >= 3 then 3 end;
    if v_stufe is null then continue; end if;          -- trop tôt : la liste suffit
    if v_heute - v_bis > 30 then continue; end if;      -- AU_ABSCHLUSS_TAGE : dossier clos, plus de relance
    v_cle := 'au-fehlt:' || (a ->> 'id') || ':' || v_stufe::text;
    v_raum := to_char(v_von, 'DD.MM.YYYY') || ' – ' || to_char(v_bis, 'DD.MM.YYYY');
    v_prio := case v_stufe when 14 then 'kritisch' when 7 then 'wichtig' else case when v_n3 then 'wichtig' else 'info' end end;   -- Z1 N3 (13.12) : fix:glocke_prioritaet_zusage_au_1213 → le 1er rappel (J+3) compte
    v_titel := case v_stufe when 14 then 'AU-Bescheinigung seit zwei Wochen offen'
                            when 7 then 'AU-Bescheinigung seit einer Woche offen'
                            else 'AU-Bescheinigung fehlt noch' end;
    v_satz := case v_stufe when 14 then 'Bitte umgehend nachreichen oder mit der Verwaltung klären.'
                           when 7 then 'Ohne AU bleibt die Krankmeldung unbelegt.'
                           else 'Bitte reiche die Arbeitsunfähigkeitsbescheinigung nach.' end;
    -- le nom tel que le gabarit JS l'écrit (`${f.name}`) ; la clé de rapprochement : trim + minuscules
    v_name := case when a -> 'name' is null then 'undefined' when jsonb_typeof(a -> 'name') = 'null' then 'null' else a ->> 'name' end;
    -- maId : la fiche au même nom (String(name).trim().toLowerCase()), la dernière l'emporte (new Map) ; `if (maId)` :
    -- une chaîne non vide, un nombre non nul, true
    v_ma := null;
    if jsonb_typeof(p_mitarbeiter) = 'array' then
      select case when jsonb_typeof(m -> 'id') = 'string' and m ->> 'id' <> '' then m ->> 'id'
                  when jsonb_typeof(m -> 'id') = 'number' and (m ->> 'id')::numeric <> 0 then m ->> 'id'
                  when m -> 'id' = 'true'::jsonb then 'true' end into v_ma
        from jsonb_array_elements(p_mitarbeiter) with ordinality z(m, n)
       where jsonb_typeof(m) = 'object'
         and ((jsonb_typeof(m -> 'name') = 'string' and m ->> 'name' <> '') or (jsonb_typeof(m -> 'name') = 'number' and (m ->> 'name')::numeric <> 0))
         and lower(btrim(m ->> 'name')) = lower(btrim(case when jsonb_typeof(a -> 'name') in ('string', 'number') then a ->> 'name' else '' end))
       order by n desc limit 1;
    end if;
    if v_ma is not null then
      o_an := 'ma:' || v_ma; o_quelle := left(v_cle, 160); o_prio := v_prio; o_titel := v_titel;
      o_text := v_satz || ' (' || v_raum || ')'; o_ziel := '{"tab": "antr"}'::jsonb;
      return next;
    end if;
    if v_stufe >= 14 then
      foreach v_rolle in array array['verwaltung', 'lohn'] loop
        o_an := 'dispo:' || v_rolle; o_quelle := left(v_cle || ':' || v_rolle, 160); o_prio := 'wichtig';
        o_titel := 'AU-Bescheinigung seit zwei Wochen offen';
        o_text := v_name || ': ' || v_raum || ' — seit über 14 Tagen ohne AU. Bitte klären.';
        o_ziel := '{"view": "abwesenheiten"}'::jsonb;
        return next;
      end loop;
    end if;
  end loop;
end $$;
revoke execute on function public._au_fehlt_soll(jsonb, jsonb, timestamptz) from public, anon, authenticated;
grant execute on function public._au_fehlt_soll(jsonb, jsonb, timestamptz) to service_role;
