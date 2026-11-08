-- =============================================================================
-- r3638 · K1-BAU-LNRUECK (01.11.2026, NOTFALL) — DIE LN-RÜCKGABE DES
-- MITARBEITERS GEHT WIEDER DURCH, OHNE DIE TÜR E16 ZU ÖFFNEN.
-- =============================================================================
-- BEFUND (Deploy, Staging Build 5640c48a4, 01:35Z, zweimal ; Prod gleich, nur
-- lesend bestätigt) : der MA (Sakra des Dokuments) unterschreibt (dokument_setzen
-- 200), dann « ↩ An den LN-Manager zurück » → POST app_state key file:dokp-…
-- (ablage.js#pdfAblegen → saveFile) → 403 42501 « new row violates row-level
-- security policy for table app_state ».
--
-- URSACHE (Kette, belegt im Banc r3638/ln-rueckgabe-datei-pglite) :
--   policy app_state_einfuegen/aendern = app_state_schreibbar(key) (n403)
--   → für die MA-Sitzung sind matrix_urteil und luecken_urteil null
--   → else app_state_lesbar(key) → app_state_ma_lese_urteil(key)
--   → c15_tuer_zu('e16') and c15_e16_schluessel(key) and app_state_ma_sitzung()
--     → false ; c15_e16_schluessel umfasst `file:dokp-%`
--     (20261031160100_c15_e16_ma_lesung_dispo_interna.sql:86).
--   e16 ist in Prod seit 22:01Z scharf (Deploy). REGRESSION : vor e16 fiel der
--   MA für file:dokp-* auf den Standard von app_state_lesbar (lesbar → schreibbar)
--   und legte die PDF seiner Rückgabe an (Deploy : 8 Schreibungen in 7 Tagen,
--   seit 22:01Z keine). e16 sollte nur das LESEN fremder Dateien sperren ; das
--   Schreiben hängt über schreibbar → lesbar mit daran.
--
-- DIE ÄNDERUNG (eng) :
--   ① c15_e16_dokp_beteiligt(key) : wahr NUR für eine MA-Sitzung, einen
--      Schlüssel file:dokp-* und
--        eine Datei, die ER angelegt hat (app_state_ma_dateiautor — die
--        Garde der MA-Schreibungen trägt den Autor ein, BEVOR die RLS prüft,
--        und nur für eine NEUE Zeile), solange er an mindestens einem
--        unterschriebenen Dokument beteiligt ist.
--      KEIN Zeiger-Zweig (ausgabe.dateiId / rueckmeldung.dateiId) : diese Felder
--      schreibt der MA selbst über dokument_setzen — ein Zeiger auf eine fremde
--      Datei öffnete sie zum Lesen (R74 #20 6552276534, Proben P1/P2). Die
--      MA-Ansicht braucht die abgelegte PDF nicht : sie rendert aus den Daten
--      (MaDokument.jsx : dokumentPdfDatenUrl(gabarit, dokument)).
--      Bekannt (R74 N1, nicht blockierend) : die Beteiligung selbst kann der MA
--      per Selbsteintrag im Umlauf herstellen (Garde app_state_ma_dokumente,
--      älter als dieser Zweig) — dann legt er NEUE eigene dokp-Dateien an ; er
--      liest dadurch nichts Fremdes und überschreibt nichts.
--      « Beteiligt » = Umlauf oder Unterschrift nennt ihn (maId = seine Akte-ID
--      oder der Name = sein Namensschlüssel) — dieselbe Lesart wie die Garde
--      app_state_ma_dokumente und anManagerZurueck (ablage.js : signiert ||
--      erhalten). Keine Rolle, kein neues Recht : es folgt dem FAKT.
--   ② app_state_ma_lese_urteil : der e16-Zweig sperrt weiter alles, AUSSER (①).
--      state:dispomsgs und state:notifv2 bleiben gesperrt (① ist dort falsch),
--      fremde file:dokp-* bleiben gesperrt.
--   ③ dokument_version_archivieren : SECURITY DEFINER mit Wache. Prod gibt
--      authenticated KEIN Tabellenrecht auf dokumente_versionen (wie
--      ausgangsdokumente) → « permission denied for table dokumente_versionen »
--      beim « An den Sakra senden » (lnb). Die Wache verlangt, was die Policy
--      dokumente_versionen_schreiben verlangt (authorize('dateien.write')) UND
--      dass der Aufrufer den Schlüssel schreiben darf (app_state_schreibbar) —
--      so eng wie dokument_setzen. Der Körper ist sonst der von 20261031124000.
--
-- NICHT GEÄNDERT : kein Recht entzogen, keine role_permissions, kein Schalter
-- umgelegt (e16 bleibt scharf), keine eingespielte Migration angefasst.
-- Das Überschreiben einer FREMDEN Datei verweigert weiter die Garde
-- (app_state_ma_datei : « fremde Datei ») ; (a) gilt nur für Dateien, deren
-- Autor er ist.
--
-- Rejouable : create or replace.
-- Banc : src/__tests__/r3638/ln-rueckgabe-datei-pglite.test.js
--
-- ROLLBACK :
--   die Fassungen von app_state_ma_lese_urteil aus 20261031160100 und von
--   dokument_version_archivieren aus 20261031124000 wieder einspielen ;
--   drop function public.c15_e16_dokp_beteiligt(text);
-- =============================================================================

create or replace function public.c15_e16_dokp_beteiligt(p_key text)
returns boolean
language plpgsql
-- VOLATILE, nicht stable : eine stable-Funktion sieht den Schnappschuss vom
-- Beginn des Befehls — den Autor, den die Garde (trg_15) eben VOR der RLS-
-- Prüfung derselben Zeile eingetragen hat, sähe sie nicht (gemessen im Banc).
volatile
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_gk    text := public.app_state_grundschluessel(p_key);
  v_akte  record;
  v_dok   jsonb;
begin
  if v_gk is null or v_gk not like 'file:dokp-%' then return false; end if;
  if not public.app_state_ma_sitzung() then return false; end if;
  -- NUR die eigene Datei (Autor) : kein Zeiger aus dem Dokument (R74 B1).
  if not exists (select 1 from public.app_state_ma_dateiautor d
                  where d.key = p_key and d.profil = auth.uid()) then return false; end if;
  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  if v_akte.ma_id is null and v_akte.ma_name is null then return false; end if;
  begin
    select s.value::jsonb into v_dok from public.app_state s
     where s.key = case when p_key like 'demo:%' then 'demo:state:dokumente' else 'state:dokumente' end;
  exception when others then
    return false;
  end;
  if jsonb_typeof(v_dok) is distinct from 'array' then return false; end if;
  return exists (
    select 1
      from jsonb_array_elements(v_dok) d
     where jsonb_typeof(d) = 'object'
       and jsonb_typeof(d -> 'unterschriften') = 'array'
       and jsonb_array_length(d -> 'unterschriften') > 0
       and exists (
             select 1
               from jsonb_array_elements(
                      (case when jsonb_typeof(d -> 'umlauf') = 'array' then d -> 'umlauf' else '[]'::jsonb end)
                   || (case when jsonb_typeof(d -> 'unterschriften') = 'array' then d -> 'unterschriften' else '[]'::jsonb end)) e
              where jsonb_typeof(e) = 'object'
                and (   (v_akte.ma_id is not null and btrim(coalesce(e ->> 'maId', '')) = v_akte.ma_id)
                     or (v_akte.ma_name is not null
                         and (   public.app_state_ma_namensschluessel(e ->> 'von') = v_akte.ma_name
                              or public.app_state_ma_namensschluessel(e ->> 'name') = v_akte.ma_name)))));
end $function$;
revoke all on function public.c15_e16_dokp_beteiligt(text) from public, anon, authenticated;
comment on function public.c15_e16_dokp_beteiligt(text) is
  'r3638 LN-Rueckgabe : MA-Sitzung und file:dokp-* — nur die eigene Datei (Autor) bei Beteiligung an einem unterschriebenen Dokument ; kein Zeiger aus dem Dokument (R74 B1). Ausnahme der Tuer e16, sonst nichts.';

-- ② Das MA-Urteil : wörtlich 20261031160100, der e16-Zweig mit der Ausnahme ①.
do $do$
begin
  if to_regprocedure('public.app_state_ma_verborgen(text)') is null
     or to_regprocedure('public.c15_e16_schluessel(text)') is null then
    raise notice 'r3638 LN-Rueckgabe : r35 oder e16 fehlt in dieser Welt, Urteil unveraendert';
    return;
  end if;
  execute $fn$
create or replace function public.app_state_ma_lese_urteil(p_key text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select case when public.app_state_ma_verborgen(p_key) then false
              when public.c15_tuer_zu('e16') and public.c15_e16_schluessel(p_key)
                   and public.app_state_ma_sitzung()
                   and not public.c15_e16_dokp_beteiligt(p_key) then false end;
$$
$fn$;
  revoke all on function public.app_state_ma_lese_urteil(text) from public, anon, authenticated;
end
$do$;

-- ③ Die Archiv-Tür : SECURITY DEFINER mit Wache, sonst der Körper von 20261031124000.
-- Nur in einer Welt mit dem Archiv (20261031124000) : ein Banc, der es auslässt
-- (« ROUGE sans la migration »), behält seine Welt ohne diese Tür.
do $do$
begin
  if to_regclass('public.dokumente_versionen') is null then
    raise notice 'r3638 LN-Rueckgabe : dokumente_versionen fehlt in dieser Welt, Archiv-Tuer unveraendert';
    return;
  end if;
  execute $fn$
create or replace function public.dokument_version_archivieren(p_key text, p_id text, p_version bigint)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $body$
declare
  v_id   text := nullif(btrim(coalesce(p_id, '')), '');
  v_alt  text;
  v_neu  text;
  v_ver  bigint;
  p      record;
begin
  if p_key is null or p_key not in ('state:dokumente', 'demo:state:dokumente') then
    raise exception 'dokument_version_archivieren : clé non admise (%)', p_key using errcode = '22023';
  end if;
  -- r3638 : DIE WACHE. Was die Policy dokumente_versionen_schreiben verlangt,
  -- und dass der Aufrufer den Schlüssel selbst schreiben darf.
  if not coalesce(public.authorize('dateien.write'), false)
     or not coalesce(public.app_state_schreibbar(p_key), false) then
    raise exception 'Keine Berechtigung — dokument_version_archivieren verlangt dateien.write und das Schreibrecht auf %', p_key
      using errcode = '42501';
  end if;
  if v_id is null then
    raise exception 'dokument_version_archivieren : fiche sans id' using errcode = '22023';
  end if;
  if p_version is null then
    raise exception 'dokument_version_archivieren : version attendue manquante' using errcode = '22023';
  end if;

  select a.value into v_alt from public.app_state a where a.key = p_key and a.version = p_version;
  if not found then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;
  v_alt := coalesce(v_alt, '[]');

  select * into p from public.dokumente_vorversionen_plan(p_key) q where q.id = v_id;
  if not found then
    return jsonb_build_object('ok', false, 'grund', 'fiche_fehlt', 'id', v_id);
  end if;
  if p.haltegrund is not null then
    return jsonb_build_object('ok', false, 'grund', 'gehalten',
      'id', v_id, 'haltegrund', p.haltegrund);
  end if;
  if exists (select 1 from public.dokumente_vorversionen_plan(p_key) z where z.haltegrund = 'unlesbar') then
    return jsonb_build_object('ok', false, 'grund', 'unlesbare_fiche', 'id', v_id);
  end if;

  insert into public.dokumente_versionen as t
    (key, id, wurzel, vorgaenger, version, vorlage, akte, zustand,
     erstellt_am, geaendert_am, daten_text, kv_version, lauf)
  values (p_key, p.id, p.wurzel, (p.daten_text::json) ->> 'vorgaenger', p.version,
          (p.daten_text::json) ->> 'vorlage', (p.daten_text::json) ->> 'akte', p.zustand,
          public.dokumente_versionen_ts((p.daten_text::json) ->> 'erstelltAm'),
          public.dokumente_versionen_ts((p.daten_text::json) ->> 'geaendertAm'),
          p.daten_text, p_version, 'automatisch')
  on conflict (key, id) do update
     set daten_text = excluded.daten_text, wurzel = excluded.wurzel,
         vorgaenger = excluded.vorgaenger, version = excluded.version,
         vorlage = excluded.vorlage, akte = excluded.akte, zustand = excluded.zustand,
         erstellt_am = excluded.erstellt_am, geaendert_am = excluded.geaendert_am,
         kv_version = excluded.kv_version, lauf = excluded.lauf, ausgelagert_am = now();

  select '[' || coalesce(string_agg(x.t, ',' order by x.o), '') || ']' into v_neu
    from (select e::text as t, o
            from json_array_elements(v_alt::json) with ordinality s(e, o)
           where json_typeof(e) <> 'object' or coalesce(e ->> 'id', '') <> v_id) x;

  perform set_config('josan.dokumente_schrumpfen_erlaubt', 'ja', true);
  perform set_config('josan.papierkorb_grund', public.dokumente_archiv_grund(), true);
  update public.app_state a
     set value = v_neu, version = p_version + 1, updated_at = now()
   where a.key = p_key and a.version = p_version
  returning a.version into v_ver;
  perform set_config('josan.dokumente_schrumpfen_erlaubt', '', true);
  perform set_config('josan.papierkorb_grund', '', true);
  if v_ver is null then return jsonb_build_object('ok', false, 'grund', 'kollision'); end if;

  return jsonb_build_object('ok', true, 'id', v_id, 'wurzel', p.wurzel,
    'version', v_ver, 'archiviert', 1);
end;
$body$
$fn$;
  revoke all on function public.dokument_version_archivieren(text, text, bigint) from public, anon;
  grant execute on function public.dokument_version_archivieren(text, text, bigint) to authenticated, service_role;
  comment on function public.dokument_version_archivieren(text, text, bigint) is
    'DOK-SCHLANK A : EINE abgeloeste Vorversion (ohne Unterschrift, ohne Ausgang — der Server prueft es selbst) aus state:dokumente ins Archiv umlagern. CAS auf version. r3638 : SECURITY DEFINER mit Wache (dateien.write UND app_state_schreibbar(p_key)) — Prod gibt authenticated kein Tabellenrecht auf dokumente_versionen.';
end
$do$;
