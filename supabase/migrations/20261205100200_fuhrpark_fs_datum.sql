-- =============================================================================
-- 20261205100200 · AUDIT GLOCKE (M12, lot 2, 05.12.2026) — D3 : la date du permis en JJ.MM.AAAA, SOUS CLÉ.
-- =============================================================================
-- CONSTAT : les cloches « Führerschein läuft ab / ist ABGELAUFEN » disent la date en ISO (« … ab (2027-01-15) »), au
--  serveur (_fz_fs_soll 20261130160100 : 30 / 7 / abgelaufen ; _fz_fs60_soll 20261204200110 : 60) comme au navigateur
--  (fuhrpark/fuehrerscheinWaechter.js). Le TÜV, l'ADAC et la Miete disent déjà JJ.MM.AAAA.
-- CE QUE POSE CETTE MIGRATION : les deux règles reprises À L'OCTET ; s'AJOUTENT une déclaration (v_l2 = la clé) et, après
--  le calcul de v_wann, le bloc D3 : sous read_from["fuhrpark:glocke_lot2_1205"] = "an", « (AAAA-MM-JJ) » devient
--  « (JJ.MM.AAAA) ». Le navigateur suit sous la MÊME clé (glockeLot2.js#fsDatum). Ids, titres, priorités, destinataires,
--  ziel : inchangés.
-- CLÉ AUS (état livré) : les textes d'hier, à l'octet (bancs L6 et M10 T4a d'origine, inchangés).
-- EFFET SOUS LA CLÉ : sous n°1064, une cloche retirée dont le texte change revient UNE fois (contenu changé).
-- CE QU'ELLE NE FAIT PAS : aucun DELETE ; aucun droit nouveau ; aucune donnée de paie ; aucun objet de 100700/100800.
-- DROITS : réémis à l'identique (SECURITY DEFINER, search_path '', exécutables par PERSONNE). Rejouable.
-- CORPS DE BASE ATTENDUS (md5(prosrc)) : _fz_fs_soll c079743c2fe386f0364761458f5f8e77 (20261130160100) ;
--  _fz_fs60_soll b32491de9689280277f8a72f52610440 (20261204200110).
-- CORPS POSÉS : _fz_fs_soll 763d7d9b80867c79edf2e04cbe681e0c ; _fz_fs60_soll 3d3307141e0f334e3c5b9d8bb32ff427.
-- INVERSE : supabase/rollback/20261205100200_fuhrpark_fs_datum_inverse.sql (refuse 55000 sous la clé AN).
-- Banc : src/__tests__/m12-audit-glocke-1205/fs-datum-pglite.test.js
-- =============================================================================

create or replace function public._fz_fs_soll(p_fp jsonb, p_v jsonb, p_jetzt timestamptz default now())
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k        record;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_bis    date;
  v_tage   int;
  v_ab     boolean;
  v_stufe  int;
  v_key    text;
  v_wann   text;
  v_name   text;
  v_prio   text;
  v_titel  text;
  v_l2     boolean := coalesce((select c.value ->> 'fuhrpark:glocke_lot2_1205' = 'an' from public.app_config c where c.key = 'read_from'), false);   -- M12 lot 2 · D3
begin
  for k in select * from public._fz_fs_karte(p_fp, p_v) loop
    continue when k.gueltig_bis is null or k.gueltig_bis !~ '^\d{4}-\d{2}-\d{2}$';
    begin v_bis := k.gueltig_bis::date; exception when others then v_bis := null; end;
    continue when v_bis is null;
    v_tage := v_bis - v_heute;
    v_ab := v_tage < 0;
    v_stufe := case when v_ab or v_tage <= 7 then 7 when v_tage <= 30 then 30 end;
    continue when v_stufe is null;   -- 31 jours et plus : le palier 60 reste au navigateur
    v_key := 'fz-fs:' || k.ma_id || ':' || k.gueltig_bis || ':' || case when v_ab then 'abgelaufen' else v_stufe::text end;
    v_wann := case when v_ab then 'ist ABGELAUFEN (' || k.gueltig_bis || ')'
                   when v_stufe = 7 then 'läuft in weniger als 1 Woche ab (' || k.gueltig_bis || ')'
                   else 'läuft in weniger als 1 Monat ab (' || k.gueltig_bis || ')' end;
    if v_l2 then   -- M12 lot 2 · D3 (20261205100200, clé fuhrpark:glocke_lot2_1205) : la date en JJ.MM.AAAA, comme le navigateur (glockeLot2.js#fsDatum)
      v_wann := replace(v_wann, '(' || k.gueltig_bis || ')', '(' || to_char(v_bis, 'DD.MM.YYYY') || ')');
    end if;
    v_prio := case when v_ab or v_stufe <= 7 then 'kritisch' else 'wichtig' end;
    v_titel := case when v_ab then 'Führerschein ist ABGELAUFEN' else 'Führerschein läuft ab' end;
    -- namenAusFuhrpark : zuordnungen, puis fahrzeugAnfragen, puis protokolle ; le premier nom gagne
    select n.nm into v_name
      from (select z0.l, z.i,
                   coalesce(nullif(case when jsonb_typeof(x -> 'mitarbeiterId') in ('string', 'number') then x ->> 'mitarbeiterId' end, ''),
                            nullif(case when jsonb_typeof(x -> 'maId') in ('string', 'number') then x ->> 'maId' end, '')) id,
                   coalesce(nullif(case when jsonb_typeof(x -> 'mitarbeiterName') = 'string' then x ->> 'mitarbeiterName' end, ''),
                            nullif(case when jsonb_typeof(x -> 'maName') = 'string' then x ->> 'maName' end, '')) nm
              from unnest(array['zuordnungen', 'fahrzeugAnfragen', 'protokolle']) with ordinality z0(teil, l)
              cross join lateral jsonb_array_elements(case when jsonb_typeof(p_fp -> z0.teil) = 'array' then p_fp -> z0.teil else '[]'::jsonb end)
                         with ordinality z(x, i)
             where jsonb_typeof(x) = 'object') n
     where n.id = k.ma_id and n.nm is not null
     order by n.l, n.i
     limit 1;
    o_an := 'dispo:fuhrpark'; o_quelle := left(v_key || ':' || o_an, 160); o_prio := v_prio; o_titel := v_titel;
    o_text := coalesce(v_name, 'Mitarbeiter') || ' — Führerschein ' || v_wann || '.';
    o_ziel := '{"view": "fzfuehrerschein"}'::jsonb;
    return next;
    o_an := 'ma:' || k.ma_id; o_quelle := left(v_key || ':' || o_an, 160); o_prio := v_prio; o_titel := v_titel;
    o_text := 'Dein Führerschein ' || v_wann || '. Bitte den neuen beim Fuhrpark vorlegen.';
    o_ziel := '{"tab": "profil"}'::jsonb;
    return next;
  end loop;
end $$;
revoke execute on function public._fz_fs_soll(jsonb, jsonb, timestamptz) from public, anon, authenticated, service_role;

create or replace function public._fz_fs60_soll(p_fp jsonb, p_v jsonb, p_jetzt timestamptz default now())
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  k        record;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_bis    date;
  v_tage   int;
  v_key    text;
  v_wann   text;
  v_name   text;
  v_l2     boolean := coalesce((select c.value ->> 'fuhrpark:glocke_lot2_1205' = 'an' from public.app_config c where c.key = 'read_from'), false);   -- M12 lot 2 · D3
begin
  for k in select * from public._fz_fs_karte(p_fp, p_v) loop
    continue when k.gueltig_bis is null or k.gueltig_bis !~ '^\d{4}-\d{2}-\d{2}$';
    begin v_bis := k.gueltig_bis::date; exception when others then v_bis := null; end;
    continue when v_bis is null;
    v_tage := v_bis - v_heute;
    continue when v_tage < 31 or v_tage > 60;   -- le palier 60 SEUL (30, 7, abgelaufen : 20261130160100)
    v_key := 'fz-fs:' || k.ma_id || ':' || k.gueltig_bis || ':60';
    v_wann := 'läuft in weniger als 2 Monaten ab (' || k.gueltig_bis || ')';
    if v_l2 then   -- M12 lot 2 · D3 (20261205100200, clé fuhrpark:glocke_lot2_1205) : la date en JJ.MM.AAAA, comme le navigateur (glockeLot2.js#fsDatum)
      v_wann := replace(v_wann, '(' || k.gueltig_bis || ')', '(' || to_char(v_bis, 'DD.MM.YYYY') || ')');
    end if;
    select n.nm into v_name
      from (select z0.l, z.i,
                   coalesce(nullif(case when jsonb_typeof(x -> 'mitarbeiterId') in ('string', 'number') then x ->> 'mitarbeiterId' end, ''),
                            nullif(case when jsonb_typeof(x -> 'maId') in ('string', 'number') then x ->> 'maId' end, '')) id,
                   coalesce(nullif(case when jsonb_typeof(x -> 'mitarbeiterName') = 'string' then x ->> 'mitarbeiterName' end, ''),
                            nullif(case when jsonb_typeof(x -> 'maName') = 'string' then x ->> 'maName' end, '')) nm
              from unnest(array['zuordnungen', 'fahrzeugAnfragen', 'protokolle']) with ordinality z0(teil, l)
              cross join lateral jsonb_array_elements(case when jsonb_typeof(p_fp -> z0.teil) = 'array' then p_fp -> z0.teil else '[]'::jsonb end)
                         with ordinality z(x, i)
             where jsonb_typeof(x) = 'object') n
     where n.id = k.ma_id and n.nm is not null
     order by n.l, n.i
     limit 1;
    o_an := 'dispo:fuhrpark'; o_quelle := left(v_key || ':' || o_an, 160); o_prio := 'info'; o_titel := 'Führerschein läuft ab';
    o_text := coalesce(v_name, 'Mitarbeiter') || ' — Führerschein ' || v_wann || '.';
    o_ziel := '{"view": "fzfuehrerschein"}'::jsonb;
    return next;
    o_an := 'ma:' || k.ma_id; o_quelle := left(v_key || ':' || o_an, 160); o_prio := 'info'; o_titel := 'Führerschein läuft ab';
    o_text := 'Dein Führerschein ' || v_wann || '. Bitte den neuen beim Fuhrpark vorlegen.';
    o_ziel := '{"tab": "profil"}'::jsonb;
    return next;
  end loop;
end $$;
revoke execute on function public._fz_fs60_soll(jsonb, jsonb, timestamptz) from public, anon, authenticated, service_role;
