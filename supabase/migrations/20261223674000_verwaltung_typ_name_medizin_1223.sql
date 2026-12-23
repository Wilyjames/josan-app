-- =============================================================================
-- 20261223674000 · DER NAME EINES MEDIZINISCHEN DOKUMENT-TYPS IN state:verwaltung (Auftrag COORD4, 24.12.2026, gemessen von ABNAHME-3 um 00:07)
-- VORHER : die Liste der Typen ging mit « Bahnarzt-Untersuchung » an alle sechzehn Profile ; /lage zeigte den Namen dem Teamleiter und der Einsatzleitung.
-- NACHHER : ohne dokumente.medizinisch.select heißt ein medizinischer Typ (oder einer ohne Kategorie, dieselbe Regel wie 20261106120500) « Pflichtuntersuchung »,
--   das Wort von src/modules/verwaltung/medizinSicht.js, in dokumentTypen und in dokumentTypenPapierkorb. Nur der Name : Nummer, Pflicht, Warntage,
--   Kategorie und Funktionen bleiben, die Rechnungen brauchen sie. Der Mitarbeiter behält den Namen der Typen, zu denen er selbst ein Dokument hat.
-- DIE AUSNAHME VOM 10.11. (Helfer, Bahnerder, SAS) erkennt die App am Namen (pflichtAusnahme.js). Darum trägt der verdeckte Typ dafür « pflichtAusnahme : true »,
--   nach derselben Regel wie planbar_medizinisch, das diesen Profilen « ausser » schon heute gibt : nichts Neues geht hinaus. In der Bank steht das Feld nie.
-- SCHREIBEN : die Dispo schreibt über die Differenz (app_state_ma_einblenden) : ein Name, den sie nicht angefasst hat, bleibt der echte. Dazu verweigert die Garde
--   jetzt (42501) jedes Schreiben, das den Namen eines solchen Typs ändert, ihn aus dem Papierkorb mit dem Ersatznamen zurückholt oder Typen ohne Nummer ersetzt.
--   Der Mitarbeiter schreibt state:verwaltung nicht, wie gestern.
-- GERÄTE : am Ende steigt die Version der Zeile um eins, der Wert bleibt gleich ; jedes Gerät liest sie dann neu und behält keinen alten Namen.
-- Keine Daten geändert, role_permissions unberührt, zweimal spielbar.
-- ZURÜCK : supabase/rollback/20261223674000_verwaltung_typ_name_medizin_1223_inverse.sql
-- BANK : src/__tests__/zwilling-medizin-filter-1223/typ-name-pglite.test.js · NUR GESCHRIEBEN : COORD2 setzt sie.
-- =============================================================================

-- Die Liste mit dem Ersatznamen. p_eigen : Typen, die ihren Namen behalten (nur für den Mitarbeiter gefüllt).
create or replace function public.app_state_verwaltung_typ_maske(p_wert jsonb, p_frei text[], p_eigen text[] default '{}')
returns jsonb language plpgsql immutable set search_path = '' as $$
declare k text;
begin
  if jsonb_typeof(p_wert) is distinct from 'object' then return p_wert; end if;
  foreach k in array array['dokumentTypen', 'dokumentTypenPapierkorb'] loop
    if jsonb_typeof(p_wert -> k) = 'array' then
      p_wert := jsonb_set(p_wert, array[k], coalesce((select jsonb_agg(case when jsonb_typeof(x.t) = 'object' and x.t ? 'name'
               and not coalesce((x.t ->> 'id') = any (case when k = 'dokumentTypen' then p_frei else '{}'::text[] end), false)
               and not (k <> 'dokumentTypen' and nullif(x.t ->> 'kategorie', '') is not null and x.t ->> 'kategorie' <> 'medizinisch')
               and not coalesce((x.t ->> 'id') = any (p_eigen), false)
             then x.t - 'pflichtAusnahme' || '{"name": "Pflichtuntersuchung"}'::jsonb
               || case when public.app_state_js_wahr(x.t -> 'pflicht') and translate(lower(coalesce(x.t ->> 'name', '')), 'äÄ', 'aa') ~ '(bahnarzt|psycholog)' then '{"pflichtAusnahme": true}'::jsonb else '{}'::jsonb end
             else x.t end order by x.n) from jsonb_array_elements(p_wert -> k) with ordinality x(t, n)), '[]'::jsonb));
    end if;
  end loop;
  return p_wert;
end;
$$;
revoke all on function public.app_state_verwaltung_typ_maske(jsonb, text[], text[]) from public, anon, authenticated;
grant execute on function public.app_state_verwaltung_typ_maske(jsonb, text[], text[]) to service_role;

-- Die Garde der Namen (nach app_state_verwaltung_med_garde) : p_voll steht in der Bank, p_aus soll hinein.
create or replace function public.app_state_verwaltung_typ_garde(p_voll jsonb, p_aus jsonb)
returns void language plpgsql immutable set search_path = '' as $$
declare v_vor jsonb; v_nach jsonb; k text; t jsonb;
begin
  v_vor := '[]'::jsonb; v_nach := '[]'::jsonb;
  foreach k in array array['dokumentTypen', 'dokumentTypenPapierkorb'] loop
    if jsonb_typeof(p_voll -> k) = 'array' then v_vor := v_vor || (p_voll -> k); end if;
    if jsonb_typeof(p_aus -> k) = 'array' then v_nach := v_nach || (p_aus -> k); end if;
  end loop;
  if v_vor is not distinct from v_nach then return; end if;
  if exists (select 1 from jsonb_array_elements(v_vor) a join jsonb_array_elements(v_nach) b on b.value ->> 'id' = a.value ->> 'id'
              where jsonb_typeof(a.value) = 'object' and jsonb_typeof(b.value) = 'object'
                and (nullif(a.value ->> 'kategorie', '') is null or a.value ->> 'kategorie' = 'medizinisch') and a.value -> 'name' is distinct from b.value -> 'name')
     or (select coalesce(jsonb_agg(x.t order by x.t::text), '[]'::jsonb) from jsonb_array_elements(v_vor) x(t) where jsonb_typeof(x.t) = 'object' and coalesce(x.t ->> 'id', '') = '' and (nullif(x.t ->> 'kategorie', '') is null or x.t ->> 'kategorie' = 'medizinisch'))
        is distinct from
        (select coalesce(jsonb_agg(x.t order by x.t::text), '[]'::jsonb) from jsonb_array_elements(v_nach) x(t) where jsonb_typeof(x.t) = 'object' and coalesce(x.t ->> 'id', '') = '' and (nullif(x.t ->> 'kategorie', '') is null or x.t ->> 'kategorie' = 'medizinisch')) then
    raise exception 'Keine Berechtigung — den Namen eines medizinischen Dokumenttyps ändert nur, wer medizinische Dokumente lesen darf' using errcode = '42501';
  end if;
end;
$$;
revoke all on function public.app_state_verwaltung_typ_garde(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.app_state_verwaltung_typ_garde(jsonb, jsonb) to service_role;

-- Drei Stellen, jede genau einmal, sonst bricht die Datei ab (dann ist nichts gesetzt). « 674000 » im Körper heißt : schon ergänzt.
do $do$
declare r record; v_def text; v_n int;
begin
  for r in select * from (values
-- ⟦stellen⟧
    ('app_state_ma_projektion(text, text, jsonb)', $r$    when 'verwaltung_dispo' then public.app_state_verwaltung_dispo_sicht(p_wert)$r$,
     $r$    when 'verwaltung_dispo' then case when public.authorize('dokumente.medizinisch.select') then public.app_state_verwaltung_dispo_sicht(p_wert)
      else public.app_state_verwaltung_typ_maske(public.app_state_verwaltung_dispo_sicht(p_wert), public.app_state_verwaltung_frei_typen(p_wert)) end   -- 674000$r$),
    ('app_state_eigen_schreiben(text, text, bigint)', $r$      perform public.app_state_verwaltung_med_garde(v_voll, v_aus);$r$,
     $r$      perform public.app_state_verwaltung_med_garde(v_voll, v_aus);
      perform public.app_state_verwaltung_typ_garde(v_voll, v_aus);   -- 674000$r$),
    ('app_state_eigen_lesen(text)', $r$  v_aus := public.app_state_eigen_lesen_ohne($r$,
     $r$  if p_key in ('state:verwaltung', 'demo:state:verwaltung') and public.app_state_ma_sitzung() then   -- 674000 : der Mitarbeiter
    v_teil := public.app_state_verwaltung_typ_maske(v_teil, public.app_state_verwaltung_frei_typen(v_wert),
      array(select e ->> 'typId' from jsonb_array_elements(case when jsonb_typeof(v_teil -> 'maDokumente') = 'array' then v_teil -> 'maDokumente' else '[]'::jsonb end) e where e ? 'typId'));
  end if;
  v_aus := public.app_state_eigen_lesen_ohne($r$)
-- ⟦/stellen⟧
  ) as t(name, alt, neu) loop
    v_def := pg_get_functiondef(('public.' || r.name)::regprocedure);
    if position('674000' in v_def) > 0 then continue; end if;
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then raise exception '674000 : % hat einen anderen Text als erwartet (% mal)', r.name, v_n; end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$do$;

-- Die Geräte lesen neu : nur die Nummer der Fassung, der Wert bleibt bis aufs Zeichen.
update public.app_state set version = version + 1 where key in ('state:verwaltung', 'demo:state:verwaltung');
