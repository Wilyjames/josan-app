-- =============================================================================
-- LOT F 11.11.2026 « Lesen schnell » ① — DIE WAHLKÖPFE DER DOKUMENTE NUR, WENN
-- SICH ETWAS GEÄNDERT HAT : zwei NEUE Türen neben den alten, die auf eine MARKE
-- des Clients mit « unverändert » antworten, ohne Köpfe, Plan oder Stammdaten
-- zu lesen.
-- =============================================================================
-- BEFUND (Lektüre der letzten Fassungen, 20261103171000 / 20261101566100 /
--  20261027035900 ; Client src/lib/dokument/maKatalog.js) — die Sicht des
--  Mitarbeiters liest bei JEDER Auffrischung (Echtzeit, Fokus, Geste) :
--   · Schalter e16_01 AUS : dokumente_wahlkoepfe_lesen (jsonb_agg über ALLE
--     Kopf-Zeilen, ganze Liste auf dem Draht) + dokumente_ketten_lesen ;
--   · Schalter e16_01 EIN : dokumente_wahlkoepfe_lesen (NULL, ein leerer Gang),
--     dann dokumente_ma_koepfe_lesen, dann dokumente_ketten_der_ids — und JEDE
--     der beiden letzten rechnet dokumente_ma_wurzeln neu : app_state_ma_akte
--     ZWEIMAL (app:stammdaten wird ganz nach jsonb gewandelt), ALLE plan:week:*
--     ganz gewandelt (dokumente_ma_kaesten), alle Köpfe aggregiert. Je
--     Auffrischung also 4× Stammdaten, 2× alle Wochen, 3× alle Köpfe — auch
--     wenn sich NICHTS geändert hat.
--
-- WAS (zwei NEUE Funktionen ; die alten bleiben Wort für Wort — PWA im Cache) :
--  ① dokumente_wahlkoepfe_seit(p_marke) — SECURITY INVOKER wie
--    dokumente_wahlkoepfe_lesen : die Zeile state:dokumente unter der RLS des
--    Aufrufers (verborgen → NULL wie heute) ; Marke = md5(Version, Uhr, Länge)
--    — das Gültigkeits-Tripel aller Stände des Hauses (dokumente_kopf_stand),
--    octet_length detoastet nicht. Gleiche Marke → {unveraendert, version, am,
--    marke} ; sonst dokumente_wahlkoepfe_lesen() || {marke}.
--  ② dokumente_ma_koepfe_seit(p_marke) — SECURITY DEFINER wie
--    dokumente_ma_koepfe_lesen, DIESELBE erste Wache (dokumente_ma_eingeschraenkt,
--    bei jedem Aufruf neu geprüft) ; Marke = md5 über ALLES, wovon die Antwort
--    abhängt, gelesen OHNE einen Wert zu wandeln :
--      state:dokumente (Version, Uhr, Länge) ; alle plan:week:* (Schlüssel,
--      Version, Uhr, Länge — dieselbe Menge wie dokumente_ma_kaesten) ;
--      app:stammdaten (Version, Uhr, Länge) und profiles (mitarbeiter_id,
--      email) = die Quellen von app_state_ma_akte ; die Tabellen-Fiche des
--      Rückfalls (mitarbeiter : id, name, deleted_at über ma_von_source).
--    Gleiche Marke → {unveraendert, version, am, marke} ; sonst
--    dokumente_ma_koepfe_lesen() || {marke}.
--  Die Ketten (dokumente_ketten_lesen / dokumente_ketten_der_ids) bleiben ; der
--  Client ruft sie nicht mehr, wenn Marke UND gewählte Wurzeln gleich sind.
--
-- RECHTE : nichts erweitert. ① liest nur, was die RLS zeigt ; ② antwortet nur
--  einer eingeschränkten MA-Sitzung, und « unverändert » trägt keinen Inhalt
--  (Version und Uhr der Zeile stehen schon in der Antwort von
--  dokumente_ma_koepfe_lesen). Die Marke ist ein md5 — sie verrät weder
--  Schlüssel noch Versionen. anon : kein Recht.
-- NICHT GEÄNDERT : jede bestehende Funktion, Tabelle, Policy, jeder Auslöser.
--  Keine Daten geschrieben oder gelöscht. Kein Index nötig (Primärschlüssel und
--  app_state_key_prefix_idx tragen die Lesungen).
-- SPERRE : keine (create or replace zweier neuer Funktionen).
-- REJOUABLE : create or replace ; revoke/grant idempotent.
-- ROLLBACK :
--   drop function if exists public.dokumente_wahlkoepfe_seit(text);
--   drop function if exists public.dokumente_ma_koepfe_seit(text);
--   (der Client fällt bei PGRST202 / 42883 auf die alten Türen zurück.)
-- Bank : src/__tests__/lot-f-lesen-1111/dokumente-seit-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.dokumente_wahlkoepfe_seit(p_marke text default null)
returns jsonb
language plpgsql
stable
security invoker
set search_path = public, pg_temp
as $$
declare
  v_version bigint;
  v_am      timestamptz;
  v_laenge  bigint;
  v_marke   text;
  v_r       jsonb;
begin
  -- die Zeile unter der RLS des Aufrufers ; octet_length detoastet nicht
  select a.version, a.updated_at, octet_length(a.value) into v_version, v_am, v_laenge
    from public.app_state a
   where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  v_marke := md5('w|' || coalesce(v_version::text, '') || '|' || coalesce(extract(epoch from v_am)::text, '') || '|' || v_laenge::text);
  if p_marke is not null and p_marke = v_marke then
    return jsonb_build_object('unveraendert', true, 'version', v_version, 'am', v_am, 'marke', v_marke);
  end if;
  v_r := public.dokumente_wahlkoepfe_lesen();
  if v_r is null then return null; end if;
  return v_r || jsonb_build_object('marke', v_marke);
end;
$$;
comment on function public.dokumente_wahlkoepfe_seit(text) is
  'LOT F 11.11.2026 : dokumente_wahlkoepfe_lesen() || {marke} ; traegt der Aufrufer die Marke dieser Zeile (Version, Uhr, Laenge), nur {unveraendert, version, am, marke}. Unter der RLS des Aufrufers ; NULL = Zeile nicht lesbar.';
revoke all on function public.dokumente_wahlkoepfe_seit(text) from public, anon;
grant execute on function public.dokumente_wahlkoepfe_seit(text) to authenticated, service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public.dokumente_ma_koepfe_seit(p_marke text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_version bigint;
  v_am      timestamptz;
  v_laenge  bigint;
  v_mid     text;
  v_mail    text;
  v_stamm   text;
  v_fiche   text;
  v_wochen  text;
  v_marke   text;
  v_r       jsonb;
begin
  -- dieselbe erste Wache wie dokumente_ma_koepfe_lesen, bei JEDEM Aufruf
  if not public.dokumente_ma_eingeschraenkt() then return null; end if;
  select a.version, a.updated_at, octet_length(a.value) into v_version, v_am, v_laenge
    from public.app_state a where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  -- die Quellen von app_state_ma_akte (20261027035900), ohne den Wert zu wandeln
  select nullif(btrim(coalesce(p.mitarbeiter_id, '')), ''), lower(btrim(coalesce(p.email, '')))
    into v_mid, v_mail
    from public.profiles p where p.id = auth.uid();
  select coalesce(s.version::text, '') || '/' || coalesce(extract(epoch from s.updated_at)::text, '') || '/' || coalesce(octet_length(s.value)::text, 'null')
    into v_stamm
    from public.app_state s where s.key = 'app:stammdaten';
  if v_mid is not null then
    select m.id::text || '/' || coalesce(m.name, '') || '/' || coalesce(extract(epoch from m.deleted_at)::text, '')
      into v_fiche
      from public.mitarbeiter m where m.id = public.ma_von_source(v_mid);
  end if;
  -- dieselbe Menge wie dokumente_ma_kaesten(false) : left(key, 10) = 'plan:week:' und Wert da
  select coalesce(md5(string_agg(w.key || '/' || coalesce(w.version::text, '') || '/' || coalesce(extract(epoch from w.updated_at)::text, '') || '/' || octet_length(w.value)::text, ',' order by w.key)), '')
    into v_wochen
    from public.app_state w
   where w.key like 'plan:week:%' and w.value is not null;
  v_marke := md5('m|' || coalesce(v_version::text, '') || '|' || coalesce(extract(epoch from v_am)::text, '') || '|' || v_laenge::text
                 || '|' || coalesce(auth.uid()::text, '')
                 || '|' || coalesce(v_mid, '') || '|' || coalesce(v_mail, '')
                 || '|' || coalesce(v_stamm, '-') || '|' || coalesce(v_fiche, '-') || '|' || v_wochen);
  if p_marke is not null and p_marke = v_marke then
    return jsonb_build_object('unveraendert', true, 'version', v_version, 'am', v_am, 'marke', v_marke);
  end if;
  v_r := public.dokumente_ma_koepfe_lesen();
  if v_r is null then return null; end if;
  return v_r || jsonb_build_object('marke', v_marke);
end;
$$;
comment on function public.dokumente_ma_koepfe_seit(text) is
  'LOT F 11.11.2026 : dokumente_ma_koepfe_lesen() || {marke} ; traegt der Aufrufer die Marke dieses Stands (Dokumente, Planwochen, Stammdaten, Profil — nur Version/Uhr/Laenge gelesen), nur {unveraendert, version, am, marke}. Nur fuer die eingeschraenkte MA-Sitzung (e16_01), sonst NULL.';
revoke all on function public.dokumente_ma_koepfe_seit(text) from public, anon;
grant execute on function public.dokumente_ma_koepfe_seit(text) to authenticated, service_role;
