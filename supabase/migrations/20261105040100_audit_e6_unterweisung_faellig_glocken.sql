-- =============================================================================
-- AUDIT 05.11.2026 · LOT E6 · ② — « DEINE UNTERWEISUNG LÄUFT AB » : EINE GLOCKE
-- AN DEN MITARBEITER ZU J-14, J-3 UND AM TAG SELBST.
-- =============================================================================
-- ENTSCHEID (Inhaber → Vorschlag des Koordinators, 05.11.2026) : « Unterweisung
--  fällig : cloche MA à J-14, J-3 et le jour J (une par palier, pas de
--  répétition), même tâche serveur ou une voisine ».
--
-- BEFUND (E5, CIRCUIT.md §2 letzte Zeile) : keine Glocke an den Mitarbeiter ;
--  er sieht seine Unterweisungen nur, wenn er sein Profil öffnet
--  (App.jsx MaProfil, eigeneUnterweisungen → unterweisungenAusAblage,
--  src/lib/unterweisung-zeilen.js). Prod 05.11. : state:verwaltung.schulungen
--  leer, Tabelle schulungen leer — die Regel steht bereit, bevor die erste
--  Unterweisung mit Ablaufdatum eingetragen wird.
--
-- DIE REGEL (eine Lesart, die des Profils) :
--  · Quelle = state:verwaltung.schulungen, wie unterweisungenAusAblage : ein
--    Objekt, nicht gelöscht (deletedAt), mit lesbarem ablaufAm
--    (unterweisungStand : new Date(ablaufAm + "T00:00:00") → JJJJ, JJJJ-MM,
--    JJJJ-MM-TT) ; die Kennung ist txt(id) || txt(thema). Ohne mitarbeiterId
--    gilt die Zeile für jeden (gruppe, wie im Profil).
--  · Je Mitarbeiter (Fiche public.mitarbeiter, nicht gelöscht) und Thema
--    (getrimmt, ohne Gross/Klein) zählt NUR die Zeile mit dem spätesten
--    ablaufAm — eine Auffrischung bringt die alte zum Schweigen ; bei Gleichstand
--    die eigene vor der Gruppenzeile, dann die spätere in der Liste.
--  · tage = ablaufAm − heute (Berlin). Stufe 14 für 4..14 Tage, 3 für 1..3, 0 am
--    Tag selbst ; sonst keine Glocke. EINE Glocke je Stufe : Kennung
--    uw-faellig:<id>:<ablaufAm>:<stufe> — wer erst bei J-2 eingetragen wird,
--    bekommt die Stufe 3, nicht noch die 14 nachgereicht.
--  · Text (Deutsch an der Quelle, n°163 ; textTeile für die Übersetzung beim
--    Leser) : titel « Deine Unterweisung läuft bald ab » (14, 3) /
--    « Deine Unterweisung läuft heute ab » (0) ; text « <Thema> — gültig bis
--    TT.MM.JJJJ · Bitte vereinbare die Auffrischung mit der Verwaltung. » ;
--    prioritaet info (14), wichtig (3, 0) ; ziel {tab:"profil"} — dort steht die
--    Liste « Unterweisungen ». typ unterweisung_faellig.
--  · RÜCKZUG : eine Glocke uw-faellig, deren (Empfänger, Schulung, ablaufAm)
--    nicht mehr maßgeblich ist (aufgefrischt, gelöscht, Datum geändert), wird
--    zurückgezogen. Eine frühere Stufe derselben Schulung bleibt stehen (wie
--    bei den Dokumenten). Unlesbare Quelle → nichts (n°266).
--  Notschalter ohne DDL : read_from["unterweisung:fristen_server"] = "aus".
--  Der Takt steht in 20261105040300 (dieselbe tägliche Aufgabe).
--
-- KEIN CLIENT-ZWILLING : diese Familie schreibt nur der Server.
-- PUSH : wie ① (Kette push-dispatch ; maZielTab({tab:"profil"}) = « profil »).
--
-- ROLLBACK :
--   drop function if exists public.uw_faellig_glocken(date);
--   drop function if exists public.uw_faellig_soll(date);
--   drop function if exists public.uw_massgeblich(date);
-- Bank : src/__tests__/audit-e6/e6-unterweisung-und-ln-glocken-pglite.test.js
-- =============================================================================

-- Die maßgebliche Zeile je (Mitarbeiter, Thema) ; tage relativ zu p_heute.
create or replace function public.uw_massgeblich(p_heute date default null)
returns table (ma text, schulung_id text, thema text, ablauf_roh text, ablauf date, tage int)
language sql stable security definer set search_path = public, pg_temp as $$
  with s as (select a.value::jsonb as v from public.app_state a where a.key = 'state:verwaltung'),
  z as (
    select o, e,
           btrim(case when e -> 'mitarbeiterId' is null or jsonb_typeof(e -> 'mitarbeiterId') = 'null' then '' else public.uk_js_text(e -> 'mitarbeiterId') end) as ma,
           btrim(case when e -> 'thema' is null or jsonb_typeof(e -> 'thema') = 'null' then '' else public.uk_js_text(e -> 'thema') end) as thema,
           btrim(case when e -> 'id' is null or jsonb_typeof(e -> 'id') = 'null' then '' else public.uk_js_text(e -> 'id') end) as id,
           case when public.uk_js_wahr(e -> 'ablaufAm') then public.uk_js_text(e -> 'ablaufAm') end as ablauf_roh
      from s, jsonb_array_elements(case when jsonb_typeof(s.v -> 'schulungen') = 'array' then s.v -> 'schulungen' else '[]' end)
           with ordinality x(e, o)
     where jsonb_typeof(e) = 'object' and not public.uk_js_wahr(e -> 'deletedAt')
  ),
  r as (select o, ma, thema, lower(thema) as thema_n, coalesce(nullif(id, ''), thema) as id, ablauf_roh,
               public.uk_js_tag(ablauf_roh) as ablauf
          from z where ablauf_roh is not null),
  leute as (select m.source_key as ma from public.mitarbeiter m where m.deleted_at is null and coalesce(m.source_key, '') <> ''),
  kand as (select l.ma, r.o, r.id, r.thema, r.thema_n, r.ablauf_roh, r.ablauf, (r.ma <> '') as eigen
             from leute l join r on r.ma = l.ma or r.ma = ''),
  -- die späteste Zeile je (Mann, Thema) ; eine ohne lesbares Datum zählt nicht
  best as (
    select distinct on (k.ma, k.thema_n) k.ma, k.id, k.thema, k.ablauf_roh, k.ablauf
      from kand k where k.ablauf is not null
     order by k.ma, k.thema_n, k.ablauf desc, k.eigen desc, k.o desc)
  select b.ma, b.id, b.thema, b.ablauf_roh, b.ablauf,
         (b.ablauf - coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date))::int
    from best b
$$;
revoke all on function public.uw_massgeblich(date) from public, anon, authenticated;

create or replace function public.uw_faellig_soll(p_heute date default null)
returns table (quelle_id text, an text, typ text, prioritaet text, titel text, text text, ziel jsonb, daten jsonb)
language sql stable security definer set search_path = public, pg_temp as $$
  select 'uw-faellig:' || m.schulung_id || ':' || m.ablauf_roh || ':' || st.stufe,
         'ma:' || m.ma,
         'unterweisung_faellig',
         case when st.stufe = 14 then 'info' else 'wichtig' end,
         case when st.stufe = 0 then 'Deine Unterweisung läuft heute ab' else 'Deine Unterweisung läuft bald ab' end,
         coalesce(nullif(m.thema, ''), 'Unterweisung') || ' — gültig bis ' || to_char(m.ablauf, 'DD.MM.YYYY')
           || ' · Bitte vereinbare die Auffrischung mit der Verwaltung.',
         '{"tab": "profil"}'::jsonb,
         jsonb_build_object(
           'textTeile', jsonb_build_array(jsonb_build_object('v', coalesce(nullif(m.thema, ''), 'Unterweisung')), jsonb_build_object('v', '—'),
             jsonb_build_object('t', 'gültig bis'), jsonb_build_object('v', to_char(m.ablauf, 'DD.MM.YYYY')), jsonb_build_object('v', '·'),
             jsonb_build_object('t', 'Bitte vereinbare die Auffrischung mit der Verwaltung.')),
           'schulungId', m.schulung_id, 'ablaufAm', m.ablauf_roh)
    from public.uw_massgeblich(p_heute) m,
         lateral (select case when m.tage = 0 then 0 when m.tage between 1 and 3 then 3 when m.tage between 4 and 14 then 14 end as stufe) st
   where st.stufe is not null
$$;
revoke all on function public.uw_faellig_soll(date) from public, anon, authenticated;
comment on function public.uw_faellig_soll(date) is
  'AUD E6 ② (05.11.2026) : die Glocken « Deine Unterweisung läuft bald/heute ab » an den Mitarbeiter, Stufen 14/3/0 Tage, eine je Stufe (uw-faellig:<id>:<ablaufAm>:<stufe>).';

create or replace function public.uw_faellig_glocken(p_heute date default null)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  s record; r jsonb; v_s jsonb;
  v_geschr int := 0; v_unver int := 0; v_fremd int := 0; v_ohne int := 0; v_zurueck int := 0; v_soll int := 0;
begin
  if coalesce((select c.value ->> 'unterweisung:fristen_server' from public.app_config c where c.key = 'read_from'), 'an') = 'aus' then
    return jsonb_build_object('lauf', 'aus');
  end if;
  begin
    select a.value::jsonb into strict v_s from public.app_state a where a.key = 'state:verwaltung';
    if v_s ? 'schulungen' and jsonb_typeof(v_s -> 'schulungen') not in ('array', 'null') then
      raise exception 'schulungen ist keine Liste';                         -- UW_GRUND.LISTE_UNLESBAR
    end if;
    perform 1 from public.uw_faellig_soll(p_heute);
  exception when others then
    return jsonb_build_object('lauf', 'quelle_unlesbar', 'grund', left(sqlerrm, 300));
  end;
  for s in select * from public.uw_faellig_soll(p_heute) loop
    v_soll := v_soll + 1;
    r := public.e6_glocke_setzen(s.an, s.quelle_id, s.typ, s.prioritaet, s.titel, s.text, s.ziel, s.daten);
    v_geschr := v_geschr + (r ->> 'geschrieben')::int;
    v_unver := v_unver + (r ->> 'unveraendert')::int;
    v_fremd := v_fremd + (r ->> 'fremder_absender')::int;
    if (r ->> 'empfaenger')::int = 0 then v_ohne := v_ohne + 1; end if;
  end loop;
  perform set_config('josan.intern', 'on', true);
  update public.notifications x set zurueckgezogen_am = now()
   where x.zurueckgezogen_am is null
     and x.typ = 'unterweisung_faellig'
     and x.quelle_id like 'uw-faellig:%'
     and not exists (select 1 from public.uw_massgeblich(p_heute) m
                      where 'ma:' || m.ma = x.an
                        and m.schulung_id = x.daten ->> 'schulungId'
                        and m.ablauf_roh = x.daten ->> 'ablaufAm');
  get diagnostics v_zurueck = row_count;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'soll', v_soll,
    'geschrieben', v_geschr, 'unveraendert', v_unver, 'fremder_absender', v_fremd,
    'ohne_empfaenger', v_ohne, 'zurueckgezogen', v_zurueck);
end $$;
revoke all on function public.uw_faellig_glocken(date) from public, anon, authenticated;
comment on function public.uw_faellig_glocken(date) is
  'AUD E6 ② (05.11.2026) : täglicher Server-Lauf der Unterweisung-Glocken (J-14, J-3, J) — schreibt uw_faellig_soll wie glocke_senden, zieht zurück, was nicht mehr maßgeblich ist. Notschalter : read_from["unterweisung:fristen_server"] = "aus".';
