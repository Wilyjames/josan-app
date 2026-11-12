-- =============================================================================
-- M2.chef-serveur-2 11.11.2026 — PR-gf-c-12 « Recht entzogen, die Schrift geht
-- weiter ». DIE FELDGRUPPE app:stammdaten / baustellen_adresse ÖFFNET NUR NOCH
-- DURCH IHR RECHT (baustellen.adresse_bearbeiten) — hinter dem Schalter
-- read_from["stammdaten.adresse_nur_recht"], Standard AUS.
-- =============================================================================
-- URSACHE : 20261031146100:61-65 — die Gruppe baustellen_adresse (baustellenAdr,
--  baustellenAdrFelder) erbt die bereiche von « stamm » (plan, verwaltung,
--  stammdaten_import) UND hat rechte {baustellen.adresse_bearbeiten}, oeffnet.
--  app_state_feld_halt öffnet eine Gruppe durch Bereich ODER Recht : nimmt der
--  Administrator einer Rolle das Recht (role_permissions-Zeile gelöscht), schreibt
--  sie die Adresse weiter, solange sie einen der Bereiche hält (PATCH 200).
--
-- ZWEITE TÜR : die Gruppe « ganz » (rechte {config.write}, Prod : administrator,
--  geschaeftsfuehrung). Hält eine Sitzung « ganz », winkt trg_17 die ganze Zeile
--  ohne Projektion durch (020700 : 'ganz' = any(v_halt) → return new). Die
--  Geschäftsführung der Sonde schreibt die Adresse also auch dann weiter, wenn
--  nur die Bereiche schließen — gemessen : ohne Zweig ③b bleibt Bank ② (chefin) rot.
--
-- WAS :
--  ① app_state_stammdaten_adresse_nur_recht_an() : true nur bei read_from-Wert « ein ».
--  ② app_state_stammdaten_adresse_recht_offen() : öffnen die rechte der Zeile
--    app:stammdaten/baustellen_adresse für die Sitzung ? (dieselbe Logik wie
--    app_state_feld_halt, « a&b » = beide ; Zeile fehlt → true).
--  ③ app_state_feld_halt(p_gk) : GEPFROPFT auf den GELTENDEN Körper
--    (pg_get_functiondef, heute die Fassung 20261111400200), NICHT neu geschrieben.
--    Zwei Motive, je genau 1 Mal (sonst Abbruch), in EINEM create or replace :
--     a) « from unnest(case when v_ohne_plan » : ein erster case-Zweig —
--        app:stammdaten / baustellen_adresse unter ① → '{}'::text[] : kein Bereich
--        zählt, nur die rechte der Gruppe (wie bisher ausgewertet) öffnen ;
--     b) « where g.grundschluessel = p_gk » : unter ① öffnet app:stammdaten / ganz
--        nur, wenn auch ② gilt (config.write UND das Adressrecht).
--    Schon gepfropft (Marke « 428800 adresse_nur_recht ») : übersprungen.
--    Funktion fehlt : notice, Ende.
--    Schalter AUS (fehlt, « aus », jeder andere Wert) : dieselben Gruppen wie
--    vorher, Wort für Wort — keiner der beiden Zweige greift.
--
-- DER RICHTER SIEHT NUR GEÄNDERTE FELDER (trg_17 app_state_feldprojektion_garde,
--  Fassung 20261028020700 : alt = neu → durch ; sonst app_state_feld_projizieren
--  über die gehaltenen Gruppen). Folge unter EIN für eine Rolle OHNE das Recht :
--   · sie schickt app:stammdaten GANZ zurück, baustellenAdr/baustellenAdrFelder
--     UNVERÄNDERT, ein anderes stamm-Feld geändert → geht durch (Plan-Bildschirm,
--     Import, die die Adressen nur mitschicken, verlieren nichts) ;
--   · NUR die Adresse geändert → 42501 « gehört nicht zum eigenen Schreibbereich » ;
--   · Adresse UND ein anderes Feld geändert → das andere Feld wird geschrieben, die
--     Adressänderung still verworfen (Projektion, wie für jede nicht gehaltene Gruppe).
--
-- WER VERLIERT UNTER EIN (Rechte der Produktion, rollenrechte-produktion.json) :
--  niemand, solange die Zeilen stehen — 15 Rollen × alle Schlüssel gleich (Bank ⑤) :
--  wer heute baustellen_adresse über einen Bereich hält, hat auch das Recht, und
--  die beiden « ganz »-Rollen (administrator, geschaeftsfuehrung) haben es auch.
--  Verlieren tut nur, wem der Administrator das Recht nimmt — das ist der Zweck :
--  baustellen_adresse ; die Geschäftsführung dazu « ganz » (Wiederherstellen /
--  Werkseinstellung / Demo von app:stammdaten in einem Zug ; jedes Feld ihrer
--  übrigen Gruppen schreibt sie weiter). Runbook :
--  docs/schalter/stammdaten-adresse-nur-recht.md
--
-- NICHT GEÄNDERT : keine Zeile (app_state_feldgruppe behält ihre bereiche,
--  role_permissions unberührt), keine Policy, keine Tabelle, kein DROP, kein DELETE.
-- RECHTE : app_state_feld_halt behält Attribute und Grants (create or replace aus
--  pg_get_functiondef).
-- SCHALTER : NICHT einschalten, bevor diese Migration (Staging, dann Prod) liegt.
-- REJOUABLE : create or replace ; Pfropfen übersprungen, wenn die Marke da ist.
-- ROLLBACK : sofort : update public.app_config set value = value - 'stammdaten.adresse_nur_recht' where key = 'read_from';
--   ganz : app_state_feld_halt aus 20261111400200 neu einspielen (Block ② dort),
--   dann drop function if exists public.app_state_stammdaten_adresse_nur_recht_an();
--        drop function if exists public.app_state_stammdaten_adresse_recht_offen();
-- Bank : src/__tests__/zero-gf-c-12-1111/adresse-recht-entzogen-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.app_state_stammdaten_adresse_nur_recht_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'stammdaten.adresse_nur_recht' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$$;
revoke all on function public.app_state_stammdaten_adresse_nur_recht_an() from public, anon;
grant execute on function public.app_state_stammdaten_adresse_nur_recht_an() to authenticated, service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public.app_state_stammdaten_adresse_recht_offen()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  -- dieselbe Rechte-Logik wie app_state_feld_halt (« a&b » = beide) ; fehlt die
  -- Zeile baustellen_adresse, gibt es nichts zu schützen → true (ganz bleibt).
  select coalesce((
    select exists (select 1 from unnest(g.rechte) r(r)
                    where not exists (select 1 from unnest(string_to_array(r.r, '&')) t(t)
                                       where not public.authorize(btrim(t.t))))
      from public.app_state_feldgruppe g
     where g.grundschluessel = 'app:stammdaten' and g.gruppe = 'baustellen_adresse'), true)
$$;
revoke all on function public.app_state_stammdaten_adresse_recht_offen() from public, anon;
grant execute on function public.app_state_stammdaten_adresse_recht_offen() to authenticated, service_role;

-- ③ ---------------------------------------------------------------------------
do $greffe$
declare
  v_marke constant text := '/* 428800 adresse_nur_recht */';
  v_motive constant text[] := array[
    'from unnest(case when v_ohne_plan',
    'where g.grundschluessel = p_gk'];
  v_neue constant text[] := array[
    'from unnest(case /* 428800 adresse_nur_recht */ when p_gk = ''app:stammdaten'' and g.gruppe = ''baustellen_adresse'' and public.app_state_stammdaten_adresse_nur_recht_an() then ''{}''::text[] when v_ohne_plan',
    'where g.grundschluessel = p_gk /* 428800 ganz */ and not (p_gk = ''app:stammdaten'' and g.gruppe = ''ganz'' and public.app_state_stammdaten_adresse_nur_recht_an() and not public.app_state_stammdaten_adresse_recht_offen())'];
  v_def text;
  v_n   int;
begin
  if to_regprocedure('public.app_state_feld_halt(text)') is null then
    raise notice '428800 : public.app_state_feld_halt(text) fehlt — nichts gepfropft';
    return;
  end if;
  v_def := pg_get_functiondef('public.app_state_feld_halt(text)'::regprocedure);
  if strpos(v_def, v_marke) > 0 then
    return;   -- schon gepfropft
  end if;
  for i in 1 .. array_length(v_motive, 1) loop
    v_n := (length(v_def) - length(replace(v_def, v_motive[i], ''))) / length(v_motive[i]);
    if v_n <> 1 then
      raise exception '428800 : Motiv « % » in app_state_feld_halt gefunden : % Mal (erwartet 1) — Körper geändert, Pfropfen neu prüfen', v_motive[i], v_n;
    end if;
    v_def := replace(v_def, v_motive[i], v_neue[i]);
  end loop;
  execute v_def;   -- beide Motive in EINEM create or replace
end
$greffe$;
