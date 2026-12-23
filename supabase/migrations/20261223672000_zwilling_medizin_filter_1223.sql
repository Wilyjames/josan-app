-- =============================================================================
-- 20261223672000 · ZWILLING, MEDIZINISCHER FILTER BEIM LESEN (Auftrag COORD4, 23.12.2026, gemessen von ABNAHME-3 um 22:00)
-- VORHER : die Verwaltung meldet « Person + Name des Nachweises » ; der Server gab das jedem Profil, das den Fakt liest. War der Nachweis medizinisch,
--   lasen Teamleiter (17 Fakten), Einsatzleitung und QM (22) die Art der Untersuchung einer Person, ohne das Recht dokumente.medizinisch.select.
-- NACHHER : ohne dieses Recht heißt er « Ein Nachweis », im Titel, im Text, in den Daten, im Verweis und in der Kennung. Mit dem Recht : wortgleich wie gestern.
--   · Dieselbe Erkennung wie die App (src/modules/zwillingNeu/kern/nachweisName.js) : die Marke « medizinisch », sonst der Name ; ein Name, den niemand als
--     harmlos kennt, gilt als medizinisch. Alte Zeilen ohne Marke sind damit gedeckt. Aufenthaltstitel, Führerschein, SiPo-Schein behalten ihren Namen.
--   · Die Kennung endet sonst auf den Typ (« …:dt-g25 ») : ohne das Recht endet sie auf eine Zufallsnummer der Zeile, immer dieselbe.
--   · Der Fakt bleibt in der Liste, wird gezählt, behält Person, Baustelle, Tag, Frist, Schwere und Empfänger. Vorwarnungen (« Frist heute: … ») behalten ihre
--     Kennung (zwilling_fakt_schliessen nimmt sie) ; ihr Verweis auf den Fakt trägt dieselbe neue Kennung wie dieser.
--   · Die Ablage der Lage (« direkt ») eines Kontos ohne das Recht, von gestern, wird nicht mehr gegeben : die Seite rechnet sie einmal neu. Die Zeile bleibt.
-- NICHTS am Bestand geändert : keine Zeile gelöscht, kein Titel umgeschrieben, role_permissions unberührt. Neu : eine Spalte mit einer Zufallsnummer.
-- Die Funktionen werden aus ihrem Stand im Server ergänzt (kein alter Körper kopiert) ; fehlt eine, wird sie übersprungen und genannt. Zweimal spielbar.
-- WICHTIG : wer eine der sechs Funktionen später neu setzt (z. B. 20261223212000 noch einmal), spielt danach diese Datei noch einmal.
-- ZURÜCK : supabase/rollback/20261223672000_zwilling_medizin_filter_1223_inverse.sql
-- BANK : src/__tests__/zwilling-medizin-filter-1223/filter-pglite.test.js · NUR GESCHRIEBEN : COORD2 setzt sie.
-- =============================================================================

alter table public.zwilling_fakten add column if not exists nachweis_nr uuid not null default gen_random_uuid();
comment on column public.zwilling_fakten.nachweis_nr is '672000 : Zufallsnummer ; ersetzt ohne dokumente.medizinisch.select das Ende der Kennung eines medizinischen Nachweises.';

-- Das Recht der Person, die gerade liest. Ohne Antwort : nein.
create or replace function public.zwilling_medizin_darf()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(public.authorize('dokumente.medizinisch.select'), false);
$$;

-- MED und HARMLOS aus nachweisName.js. Große Umlaute stehen dabei : ob ~* sie faltet, hängt an der Sortierung der Datenbank.
create or replace function public.zwilling_medizin_wort(p text)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(p, '') ~* 'untersuch|arzt|[äÄ]rzt|medizin|psych|tauglich|eignung|attest|krank|gesund|impf|befund|sehtest|h[öÖ]rtest|drogen|alkohol|blut|schwanger|behinder|reha\y|\yG\s?\d{2}\y|\yAU\y';
$$;
create or replace function public.zwilling_medizin_geheim(p text)
returns boolean language sql immutable set search_path = '' as $$
  select public.zwilling_medizin_wort(p) or coalesce(p, '') !~* 'schein|unterweisung|lehrgang|ausbildung|schulung|erste.?hilfe|bef[äÄ]hig|qualifikation|f[üÜ]hrer|zertifikat|ausweis|einweisung|pr[üÜ]fung|nachweis|sakra|sipo|bahnerder|bediener|posten|ersthelfer|brandschutz|stapler|kran\y|aufenthalt|erlaubnis|reisepass|\ypass\y|visum|visa\y|f[üÜ]hrungszeugnis|steuer|sozialversicherung|geburts|heirat|meldebescheinigung|vertrag|quittung|\ypsa\y';
$$;

-- Ein Satz ohne die geheimen Namen. Bleibt danach (ohne Person und Baustelle gelesen) ein medizinisches Wort, gilt der Ersatzsatz.
create or replace function public.zwilling_medizin_satz(p text, p_namen text[], p_ohne text[], p_ersatz text)
returns text language plpgsql immutable set search_path = '' as $$
declare r text := p; u text; n text;
begin
  if p is null then return null; end if;
  for n in select x from unnest(p_namen) x where length(x) > 1 order by length(x) desc loop
    r := regexp_replace(r, '***=' || n, 'Ein Nachweis', 'gi');
  end loop;
  u := r;
  foreach n in array p_ohne loop if length(n) > 1 then u := replace(u, n, ' '); end if; end loop;
  return case when public.zwilling_medizin_wort(translate(u, '-_', '  ')) then p_ersatz else r end;
end;
$$;

-- Die Kennung ohne ihr Ende. Bekannte Formen behalten die Person ; jede andere behält nur ihre Regel.
create or replace function public.zwilling_medizin_kennung(p_id text, p_nr uuid)
returns text language sql immutable set search_path = '' as $$
  select coalesce(substring(p_id from '^((?:kompass:)?[a-z0-9_]+:dokument:person-[^:]+:)'),
                  substring(p_id from '^((?:kompass:)?[a-z0-9_]+:[^|]+[|](?:madokument|qualifikation)[|])'),
                  substring(p_id from '^((?:kompass:)?[a-z0-9_]+:)'), '') || 'nachweis-' || left(replace(coalesce(p_nr::text, 'ohne'), '-', ''), 16);
$$;

-- EIN FAKT, WIE DIESE PERSON IHN LESEN DARF. p_fakt : was die Lesefunktion gebaut hat (id, regel, daten nötig ; titel, objekt_ref, wenn sie da sind).
create or replace function public.zwilling_fakt_nennen(p_darf boolean, p_nr uuid, p_fakt jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  c_regeln constant text[] := array['pflicht_vor_einsatz', 'nachweis_laeuft_ab'];
  c_ein constant text := 'Ein Nachweis';
  f jsonb;
  d jsonb;
  v_warnung boolean;
  q_id text;          -- der Fakt selbst ; bei einer Vorwarnung der Fakt, vor dem sie warnt
  q_nr uuid := p_nr;
  q_d jsonb;
  q_titel text;
  v_regel text;
  v_person text;
  v_namen text[];     -- was der Fakt nennt, ohne die Person
  v_weg text[];       -- davon geheim
  v_ohne text[];
  v_ende text;
  v_satz text;
  k text;
  v jsonb;
begin
  if p_darf then return p_fakt; end if;
  v_regel := p_fakt ->> 'regel';
  if v_regel is null or not (v_regel = any (c_regeln) or v_regel = 'frist_droht') then return p_fakt; end if;
  f := p_fakt; d := case when jsonb_typeof(p_fakt -> 'daten') = 'object' then p_fakt -> 'daten' else '{}'::jsonb end; q_d := d;
  v_warnung := v_regel = 'frist_droht' and d ? 'quelle_fakt';
  if v_warnung then
    v_regel := d ->> 'quelle_regel';
    if v_regel is null or not (v_regel = any (c_regeln)) then return p_fakt; end if;
    q_id := d ->> 'quelle_fakt';
    select z.nachweis_nr, case when jsonb_typeof(z.daten) = 'object' then z.daten else '{}'::jsonb end, z.titel into q_nr, q_d, q_titel from public.zwilling_fakten z where z.id = q_id;
    q_d := coalesce(q_d, '{}'::jsonb);
  else
    if v_regel is null or not (v_regel = any (c_regeln)) then return p_fakt; end if;
    q_id := p_fakt ->> 'id'; q_titel := p_fakt ->> 'titel';
  end if;

  v_person := btrim(coalesce(q_d ->> 'person', ''));
  v_namen := coalesce((select array_agg(btrim(x)) from jsonb_array_elements_text(case when jsonb_typeof(q_d -> 'objekte') = 'array' then q_d -> 'objekte' else '[]'::jsonb end) x
                        where btrim(coalesce(x, '')) not in ('', v_person)), '{}'::text[]);
  v_weg := coalesce((select array_agg(x) from unnest(v_namen) x where lower(x) = 'medizinisch' or public.zwilling_medizin_geheim(x)), '{}'::text[]);
  v_ohne := array_remove(array[v_person, btrim(coalesce(q_d ->> 'baustelle', ''))], '');
  v_ende := substring(coalesce(q_id, '') from '[^:|]*$');
  if v_ende = 'gesamt' and cardinality(v_weg) = 0 then return p_fakt; end if;   -- die Regel als Ganzes, ohne einen Nachweis
  -- offen genannt wird nur, was harmlose Namen trägt und nirgends ein medizinisches Wort
  if cardinality(v_namen) > 0 and cardinality(v_weg) = 0
     and not public.zwilling_medizin_wort(translate(v_ende, '-_', '  '))
     and not exists (select 1 from unnest(array[q_titel, q_d ->> 'text', q_d ->> 'ursache', q_d ->> 'name', q_d ->> 'ziel', q_d ->> 'anker']) t
                      where public.zwilling_medizin_satz(t, '{}', v_ohne, null) is null and t is not null) then
    return p_fakt;
  end if;

  v_satz := case v_regel when 'pflicht_vor_einsatz' then 'Pflicht nicht gedeckt vor dem Einsatz' else 'Nachweis läuft vor einer geplanten Schicht ab' end;
  if f ? 'titel' then f := jsonb_set(f, '{titel}', coalesce(to_jsonb(public.zwilling_medizin_satz(f ->> 'titel', v_weg, v_ohne, v_satz)), 'null'::jsonb)); end if;
  for k, v in select e.key, e.value from jsonb_each(d) e loop
    if k in ('person', 'sid', 'tag', 'wochentag', 'beginn', 'ic', 'quelle_regel') then continue; end if;
    if k = 'quelle_fakt' then d := jsonb_set(d, '{quelle_fakt}', to_jsonb(public.zwilling_medizin_kennung(q_id, q_nr)));
    elsif k = 'objekte' and jsonb_typeof(v) = 'array' then
      d := jsonb_set(d, '{objekte}', coalesce((select jsonb_agg(to_jsonb(y.n) order by y.o)
             from (select case when btrim(x.w) = any (v_weg) then c_ein else x.w end n, min(x.o) o from jsonb_array_elements_text(v) with ordinality x(w, o) group by 1) y), '[]'::jsonb));
    elsif k = 'baustelle' then
      if btrim(v #>> '{}') = any (v_weg) then d := jsonb_set(d, '{baustelle}', to_jsonb(c_ein)); end if;
    elsif k in ('ziel', 'anker') then   -- ein Verweis ist ganz oder gar nicht : die Liste der Dokumente statt des einen
      if public.zwilling_medizin_satz(v #>> '{}', v_weg, v_ohne, null) is distinct from v #>> '{}'
         or (length(v_ende) > 2 and position(v_ende in lower(v #>> '{}')) > 0) then
        d := case k when 'ziel' then jsonb_set(d, '{ziel}', '"dokumente"'::jsonb) else d - 'anker' end;
      end if;
    elsif jsonb_typeof(v) = 'string' then d := jsonb_set(d, array[k], to_jsonb(public.zwilling_medizin_satz(v #>> '{}', v_weg, v_ohne, c_ein)));
    elsif jsonb_typeof(v) in ('array', 'object') then
      if public.zwilling_medizin_satz(v::text, v_weg, v_ohne, null) is distinct from v::text then d := d - k; end if;
    end if;
  end loop;
  if f ? 'daten' then f := jsonb_set(f, '{daten}', d); end if;
  if jsonb_typeof(f -> 'objekt_ref') = 'string' and coalesce(f ->> 'objekt_art', '') not in ('schicht', 'baustelle') then
    f := jsonb_set(f, '{objekt_ref}', to_jsonb('nachweis-' || left(replace(coalesce(q_nr::text, 'ohne'), '-', ''), 16)));
  end if;
  if not v_warnung then f := jsonb_set(f, '{id}', to_jsonb(public.zwilling_medizin_kennung(q_id, q_nr))); end if;
  return f;
end;
$$;

revoke all on function public.zwilling_medizin_darf() from public, anon, authenticated;
revoke all on function public.zwilling_medizin_wort(text) from public, anon, authenticated;
revoke all on function public.zwilling_medizin_geheim(text) from public, anon, authenticated;
revoke all on function public.zwilling_medizin_satz(text, text[], text[], text) from public, anon, authenticated;
revoke all on function public.zwilling_medizin_kennung(text, uuid) from public, anon, authenticated;
revoke all on function public.zwilling_fakt_nennen(boolean, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.zwilling_medizin_darf(), public.zwilling_medizin_wort(text), public.zwilling_medizin_geheim(text), public.zwilling_medizin_satz(text, text[], text[], text),
  public.zwilling_medizin_kennung(text, uuid), public.zwilling_fakt_nennen(boolean, uuid, jsonb) to service_role;

-- Die Lesefunktionen : jede Stelle genau einmal, sonst bricht die Datei ab (dann ist nichts gesetzt). « 672000 » im Körper heißt : schon ergänzt.
do $do$
declare r record; v_def text; v_n int; v_fn regprocedure; i int;
begin
  for r in select t.name, array_agg(t.alt order by t.o) alt, array_agg(t.neu order by t.o) neu from (values
-- ⟦stellen⟧
    (1, 'zwilling_fakten_lesen()', $r$jsonb_agg(jsonb_build_object('id', m.id,$r$, $r$jsonb_agg(public.zwilling_fakt_nennen((select public.zwilling_medizin_darf()), m.nachweis_nr, jsonb_build_object('id', m.id,$r$),
    (2, 'zwilling_fakten_lesen()', $r$public.zwilling_zeile_profile(m.kp) && meine)) order by$r$, $r$public.zwilling_zeile_profile(m.kp) && meine))) /* 672000 */ order by$r$),
    (3, 'zwilling_schirm_fakten()', $r$jsonb_agg(jsonb_build_object('id', m.id,$r$, $r$jsonb_agg(public.zwilling_fakt_nennen((select public.zwilling_medizin_darf()), m.nachweis_nr, jsonb_build_object('id', m.id,$r$),
    (4, 'zwilling_schirm_fakten()', $r$public.zwilling_zeile_profile(m.kp) && meine)) order by$r$, $r$public.zwilling_zeile_profile(m.kp) && meine))) /* 672000 */ order by$r$),
    (5, 'planspiel_fassung_fakten_meine_1223()', $r$jsonb_agg(jsonb_build_object('id', m.id,$r$, $r$jsonb_agg(public.zwilling_fakt_nennen((select public.zwilling_medizin_darf()), m.nachweis_nr, jsonb_build_object('id', m.id,$r$),
    (6, 'planspiel_fassung_fakten_meine_1223()', $r$'gesperrt', false) order by m.id)$r$, $r$'gesperrt', false)) /* 672000 */ order by m.id)$r$),
    (7, 'planspiel_fassung_fakten()', $r$jsonb_agg(jsonb_build_object('id', z.id,$r$, $r$jsonb_agg(public.zwilling_fakt_nennen((select public.zwilling_medizin_darf()), z.nachweis_nr, jsonb_build_object('id', z.id,$r$),
    (8, 'planspiel_fassung_fakten()', $r$'gesperrt', z.zu) order by z.id)$r$, $r$'gesperrt', z.zu)) /* 672000 */ order by z.id)$r$),
    (9, 'zwilling_buero_offen_lesen()', $r$'id', z.id, 'titel'$r$, $r$'id', public.zwilling_fakt_nennen((select public.zwilling_medizin_darf()), z.nachweis_nr, jsonb_build_object('id', z.id, 'regel', z.regel, 'titel', z.titel, 'daten', z.daten)) ->> 'id' /* 672000 */, 'titel'$r$),
    (10, 'zwilling_stau_lesen()', $r$'titel', z.titel, 'seit'$r$, $r$'titel', public.zwilling_fakt_nennen((select public.zwilling_medizin_darf()), z.nachweis_nr, jsonb_build_object('id', z.id, 'regel', z.regel, 'titel', z.titel, 'daten', z.daten)) ->> 'titel' /* 672000 */, 'seit'$r$),
    (11, 'zwilling_messung_im_spiel(text)', $r$select f.id, f.titel, f.geschuetzt$r$, $r$select f.id, public.zwilling_fakt_nennen((select public.zwilling_medizin_darf()), f.nachweis_nr, jsonb_build_object('id', f.id, 'regel', f.regel, 'titel', f.titel, 'daten', f.daten)) ->> 'titel' /* 672000 */ as titel, f.geschuetzt$r$),
    (12, 'zwilling_schirm_rechte_stand(uuid)', $r$(k.bis is null or k.bis > now())))::text)$r$, $r$(k.bis is null or k.bis > now())))::text
    || case when exists (select 1 from public.role_permissions rp where rp.permission = 'dokumente.medizinisch.select' and rp.rolle::text = any (r.l)) then '' else 'ohne medizinisch 672000' end)$r$)
-- ⟦/stellen⟧
  ) as t(o, name, alt, neu) group by t.name order by min(t.o) loop
    v_fn := to_regprocedure('public.' || r.name);
    if v_fn is null then raise notice '672000 : % gibt es hier nicht, übersprungen', r.name; continue; end if;
    v_def := pg_get_functiondef(v_fn);
    if position('672000' in v_def) > 0 then continue; end if;   -- schon so
    for i in 1 .. cardinality(r.alt) loop
      v_n := (length(v_def) - length(replace(v_def, r.alt[i], ''))) / length(r.alt[i]);
      if v_n <> 1 then raise exception '672000 : % hat einen anderen Text als erwartet (Stelle %, % mal)', r.name, i, v_n; end if;
      v_def := replace(v_def, r.alt[i], r.neu[i]);
    end loop;
    execute v_def;
  end loop;
end
$do$;
