-- =============================================================================
-- 20261204201980_netz_verteilung_paie_vorsicht.sql — M10-A16b, INTÉGRATION 6, DÉCISION M10 71 (lot T16, clé netz:verteilung_1204).
-- BROUILLON — POSÉ PAR M3 SEULEMENT (après son GO). Plage de l'intégrateur 201900–201990 (minute 19 : %15 = 4, permise).
-- « Prudence paie : les 3 étapes situées dans des Abläufe classés « paie » (fahrzeug_schaden#2, material_verlust#2 et #5) NE
-- sont PAS transportées par la Verteilung tant que M3 n'a pas confirmé leurs classes réelles en prod ; elles gardent leur
-- porteur d'aujourd'hui. » → netz_verteilung_zustand = corps de 20261204200500 À L'OCTET + UNE ligne « -- décision M10 71 » :
-- une de ces 3 étapes qui serait « anwendbar » devient « gesperrt » (grund « lohn » : texte et refus 22023 d'Übernehmen déjà
-- existants, « was zum Lohn geht, bleibt beim Lohn »). « schon », « nicht_anwendbar » et les 15 autres étapes : inchangés.
-- Clé AUS : la fonction n'est appelée que par netz_verteilung_lesen / _uebernehmen, qui lèvent 55000 avant (rien ne change).
-- Mêmes signature et droits (service_role seul). Aucune table, 0 DELETE. Ordre : APRÈS 20261204200500.
-- Pour lever la prudence (M3 a confirmé les classes) : jouer l'inverse (le corps de 200500 revient à l'octet).
-- Inverse : supabase/rollback/20261204201980_netz_verteilung_paie_vorsicht_inverse.sql (55000 sous la clé ; corps de 200500).
-- Banc : src/modules/tagesbericht/__tests__/a16b-verteilung-paie-vorsicht-1204-pglite.test.js
-- =============================================================================

create or replace function public.netz_verteilung_zustand()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  c jsonb := public.netz_verteilung_liste();
  v_heute date := public.tagesbericht_heute();
  e jsonb;
  s jsonb;
  a public.tagesbericht_ablaeufe;
  k public.netz_schutz_klassen;
  v_s jsonb := '[]'::jsonb;
  v_a jsonb := '[]'::jsonb;
  v_v jsonb := '[]'::jsonb;
  v_d jsonb := '[]'::jsonb;
  v_zu text;
  v_gr text;
  v_x jsonb;
  v_n int;
  v_id uuid;
  v_ab date;
  v_p uuid;
  v_rolle text;
  v_el text;
begin
  -- ① les étapes
  for e in select x from jsonb_array_elements(c -> 'schritte') with ordinality t(x, o) order by o loop
    v_zu := null; v_gr := null; s := null; v_x := '{}'::jsonb;
    v_el := (e ->> 'ablauf_id') || '#' || (e ->> 'nr');
    select * into a from public.tagesbericht_ablaeufe x where x.id = e ->> 'ablauf_id';
    select * into k from public.netz_schutz_klassen x where x.art = 'schritt' and x.element = v_el;
    if a.id is not null and jsonb_typeof(a.schritte) = 'array' then
      select x into s from jsonb_array_elements(a.schritte) x where (x ->> 'nr') = (e ->> 'nr') limit 1;
    end if;
    if k.kategorie = 'paie'
       or public.netz_verteilung_lohn_funktion(e ->> 'von') or public.netz_verteilung_lohn_funktion(e ->> 'nach')
       or (s is not null and public.netz_verteilung_lohn_funktion(s ->> 'funktion_id'))
       or public.netz_echt_alles_lohnwort(e ->> 'titel_neu') then
      v_zu := 'gesperrt'; v_gr := 'lohn';
    elsif a.id is null or a.archiviert_am is not null then
      v_zu := 'nicht_anwendbar'; v_gr := 'ablauf_fehlt';
    elsif s is null then
      v_zu := 'nicht_anwendbar'; v_gr := 'geaendert';
    elsif (s ->> 'funktion_id') = (e ->> 'nach') and (s ->> 'titel') = (e ->> 'titel_neu') then
      v_zu := 'schon';
    elsif (s ->> 'funktion_id') is distinct from (e ->> 'von') or (s ->> 'titel') is distinct from (e ->> 'titel_alt') then
      v_zu := 'nicht_anwendbar'; v_gr := 'geaendert';
    elsif not exists (select 1 from public.tagesbericht_funktionen f where f.id = e ->> 'nach' and f.archiviert_am is null) then
      v_zu := 'nicht_anwendbar'; v_gr := 'ziel_fehlt';
    else
      v_zu := 'anwendbar';
    end if;
    if v_zu = 'anwendbar' and v_el in ('fahrzeug_schaden#2', 'material_verlust#2', 'material_verlust#5') then v_zu := 'gesperrt'; v_gr := 'lohn'; end if;   -- décision M10 71 (A16b) : Abläufe classés « paie », classes réelles non confirmées par M3 → l'étape garde son porteur (hier : anwendbar)
    if s is not null and k.art is not null and k.fingerabdruck = md5((s ->> 'funktion_id') || '|' || (s ->> 'titel')) then
      v_x := jsonb_build_object('klasse', k.kategorie);
    else
      v_x := jsonb_build_object('klasse', 'neu');
    end if;
    v_s := v_s || jsonb_build_array(e || v_x || jsonb_build_object('zustand', v_zu, 'grund', v_gr,
      'ablauf_name', a.name, 'frist_werktage', case when s is null then null else (s ->> 'frist_werktage')::numeric::int end,
      '_version', a.version, '_klasse_version', k.version));
  end loop;

  -- ② les Aufgaben (reconnues par fonction + titre exact parmi les Aufgaben en cours aujourd'hui)
  for e in select x from jsonb_array_elements(c -> 'aufgaben') with ordinality t(x, o) order by o loop
    v_zu := null; v_gr := null; v_id := null; v_x := '{}'::jsonb;
    select count(*), min(t.id::text)::uuid, min(t.gueltig_ab) into v_n, v_id, v_ab
      from public.tagesbericht_themen t
     where t.funktion_id = e ->> 'funktion_id' and t.titel = e ->> 'titel' and t.archiviert_am is null
       and t.gueltig_ab <= v_heute and (t.gueltig_bis is null or t.gueltig_bis >= v_heute);
    if public.netz_verteilung_lohn_funktion(e ->> 'funktion_id') or public.netz_verteilung_lohn_funktion(e ->> 'nach')
       or public.netz_echt_alles_lohnwort(e ->> 'titel') then
      v_zu := 'gesperrt'; v_gr := 'lohn'; v_id := null;
    elsif v_n = 0 then
      v_id := null;
      if exists (select 1 from public.tagesbericht_themen t
                  where t.funktion_id = e ->> 'funktion_id' and t.titel = e ->> 'titel' and t.archiviert_am is null
                    and t.gueltig_bis < v_heute) then
        v_zu := 'schon';
      else
        v_zu := 'nicht_anwendbar'; v_gr := 'nicht_gefunden';
      end if;
    elsif v_n > 1 then
      v_zu := 'nicht_anwendbar'; v_gr := 'mehrdeutig'; v_id := null;
    elsif v_ab >= v_heute then
      v_zu := 'nicht_anwendbar'; v_gr := 'beginnt_erst'; v_id := null;
    elsif e ? 'nach' and not exists (select 1 from public.tagesbericht_funktionen f where f.id = e ->> 'nach' and f.archiviert_am is null) then
      v_zu := 'nicht_anwendbar'; v_gr := 'ziel_fehlt'; v_id := null;
    else
      v_zu := 'anwendbar';
      if e ? 'nach' then
        v_x := jsonb_build_object('_ziel_vorhanden', exists (select 1 from public.tagesbericht_themen t
                  where t.funktion_id = e ->> 'nach' and t.titel = e ->> 'titel' and t.archiviert_am is null
                    and (t.gueltig_bis is null or t.gueltig_bis >= v_heute)));
      end if;
    end if;
    v_a := v_a || jsonb_build_array(e || v_x || jsonb_build_object('zustand', v_zu, 'grund', v_gr, '_thema', v_id));
  end loop;

  -- ③ les Vertretungen : la personne qui porte « traeger_von » en principal remplace la fonction
  for e in select x from jsonb_array_elements(c -> 'vertretungen') with ordinality t(x, o) order by o loop
    v_zu := null; v_gr := null; v_p := null;
    select count(distinct z.profil_id), min(z.profil_id::text)::uuid into v_n, v_p
      from public.tagesbericht_zuordnungen z
      join public.profiles p on p.id = z.profil_id and p.role = 'disposition' and coalesce(p.aktiv, true)
     where z.funktion_id = e ->> 'traeger_von' and z.art = 'haupt' and z.archiviert_am is null
       and z.gueltig_ab <= v_heute and (z.gueltig_bis is null or z.gueltig_bis >= v_heute);
    if public.netz_verteilung_lohn_funktion(e ->> 'funktion_id') or public.netz_verteilung_lohn_funktion(e ->> 'traeger_von') then
      v_zu := 'gesperrt'; v_gr := 'lohn'; v_p := null;
    elsif e ? 'ausnahme' then
      v_zu := 'gesperrt'; v_gr := 'vier_augen'; v_p := null;
    elsif (select count(*) from public.tagesbericht_funktionen f
            where f.id in (e ->> 'funktion_id', e ->> 'traeger_von') and f.archiviert_am is null) <> 2 then
      v_zu := 'nicht_anwendbar'; v_gr := 'ziel_fehlt'; v_p := null;
    elsif v_n = 0 then
      v_zu := 'nicht_anwendbar'; v_gr := 'kein_traeger'; v_p := null;
    elsif v_n > 1 then
      v_zu := 'nicht_anwendbar'; v_gr := 'mehrere_traeger'; v_p := null;
    elsif exists (select 1 from public.tagesbericht_zuordnungen z
                   where z.funktion_id = e ->> 'funktion_id' and z.profil_id = v_p and z.art = 'vertretung'
                     and z.archiviert_am is null and (z.gueltig_bis is null or z.gueltig_bis >= v_heute)) then
      v_zu := 'schon';
    elsif exists (select 1 from public.tagesbericht_zuordnungen z
                   where z.funktion_id = e ->> 'funktion_id' and z.profil_id = v_p and z.art = 'haupt'
                     and z.archiviert_am is null and (z.gueltig_bis is null or z.gueltig_bis >= v_heute)) then
      v_zu := 'nicht_anwendbar'; v_gr := 'selbst'; v_p := null;
    else
      v_zu := 'anwendbar';
    end if;
    v_v := v_v || jsonb_build_array(e || jsonb_build_object('zustand', v_zu, 'grund', v_gr, '_profil', v_p));
  end loop;

  -- ④ les Abteilungen (jamais par-dessus une autre Abteilung déjà posée)
  for e in select x from jsonb_array_elements(c -> 'abteilungen') with ordinality t(x, o) order by o loop
    v_zu := null; v_gr := null;
    select x.rolle into v_rolle from public.tagesbericht_funktion_abteilungen x where x.funktion_id = e ->> 'funktion_id';
    if not found then v_rolle := null; end if;
    if public.netz_verteilung_lohn_funktion(e ->> 'funktion_id') then
      v_zu := 'gesperrt'; v_gr := 'lohn';
    elsif not exists (select 1 from public.tagesbericht_funktionen f where f.id = e ->> 'funktion_id' and f.archiviert_am is null) then
      v_zu := 'nicht_anwendbar'; v_gr := 'ziel_fehlt';
    elsif v_rolle = e ->> 'rolle' then
      v_zu := 'schon';
    elsif v_rolle is not null then
      v_zu := 'nicht_anwendbar'; v_gr := 'andere_abteilung';
    else
      v_zu := 'anwendbar';
    end if;
    v_d := v_d || jsonb_build_array(e || jsonb_build_object('zustand', v_zu, 'grund', v_gr));
  end loop;

  return jsonb_build_object('heute', v_heute, 'schritte', v_s, 'aufgaben', v_a, 'vertretungen', v_v, 'abteilungen', v_d,
    '_version', coalesce((select max(v.version) from public.netz_verteilung_versionen v), 0));
end;
$$;
revoke all on function public.netz_verteilung_zustand() from public, anon, authenticated;
grant execute on function public.netz_verteilung_zustand() to service_role;
