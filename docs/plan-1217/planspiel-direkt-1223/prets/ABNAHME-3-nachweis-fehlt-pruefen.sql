-- C4-ABNAHME-3 · 24.12.2026 — LESEN, NICHTS SCHREIBEN. Die offenen « Nachweis fehlt » : wahr, falsch oder überholt ? Kein Name, keine Kennung, kein Dokumenttitel im Ergebnis.
-- Eine Zeile je Fakt ; « urteil » zuerst lesen, dann « warum_noch_offen ». Wahr heißt : im Register liegt für diese Person kein gültiger, geprüfter Nachweis dieser Art.
begin transaction read only;
with vw as (select (select a.value::jsonb from public.app_state a where a.key = 'state:verwaltung') v, (select a.value::jsonb from public.app_state a where a.key = 'app:stammdaten') s,
                   (now() at time zone 'Europe/Berlin')::date heute),
typ as (select lower(t.e ->> 'id') id, lower(regexp_replace(coalesce(t.e ->> 'name', ''), '\s+', ' ', 'g')) name, coalesce(nullif(t.e ->> 'kategorie', ''), 'ohne') kategorie, public.app_state_js_wahr(t.e -> 'pflicht') pflicht,
               public.app_state_js_wahr(t.e -> 'deletedAt') weg,
               array(select substring(f from '^\s*(\d+)') from jsonb_array_elements_text(case when jsonb_typeof(t.e -> 'voraussetzungFuerFunktionen') = 'array' then t.e -> 'voraussetzungFuerFunktionen' else '[]'::jsonb end) f) fuer
          from vw, jsonb_array_elements(case when jsonb_typeof(v -> 'dokumentTypen') = 'array' then v -> 'dokumentTypen' else '[]'::jsonb end) t(e)),
dok as (select lower(d.e ->> 'mitarbeiterId') ma, lower(d.e ->> 'typId') typ, public.app_state_js_wahr(d.e -> 'deletedAt') weg, coalesce(d.e -> 'pruefung' ->> 'status', 'offen') pruef,
               case when public.app_state_js_wahr(d.e -> 'ablaufAm') then public.app_state_js_tag(d.e -> 'ablaufAm') end bis, left(d.e ->> 'createdAt', 10) angelegt
          from vw, jsonb_array_elements(case when jsonb_typeof(v -> 'maDokumente') = 'array' then v -> 'maDokumente' else '[]'::jsonb end) d(e)),
ma as (select lower(m.e ->> 'id') id, coalesce(m.e ->> 'aktiv', 'true') <> 'false' aktiv, nullif(m.e ->> 'austritt', '') austritt from vw, jsonb_array_elements(case when jsonb_typeof(s -> 'mitarbeiter') = 'array' then s -> 'mitarbeiter' else '[]'::jsonb end) m(e)),
fn as (select lower(k) ma, array_agg(distinct substring(f from '^\s*(\d+)')) codes from vw, jsonb_each(case when jsonb_typeof(v -> 'maFunktionen') = 'object' then v -> 'maFunktionen' else '{}'::jsonb end) j(k, l),
              lateral jsonb_array_elements_text(case when jsonb_typeof(l) = 'array' then l else '[]'::jsonb end) f group by 1),
f as (select z.*, substring(z.id from '^kompass:[a-z_]+:dokument:person-(.+):[^:]+$') p_ma, substring(z.id from ':([^:]+)$') p_typ, case when z.daten ->> 'tag' ~ '^\d{4}-\d{2}-\d{2}' then left(z.daten ->> 'tag', 10)::date end tag
        from public.zwilling_fakten z where z.offen and z.quelle = 'kompass' and z.regel in ('pflicht_vor_einsatz', 'nachweis_laeuft_ab') and z.daten ->> 'stand' = 'fehlt'),
g as (select f.*, t.name t_name, t.kategorie, t.pflicht, t.weg t_weg, t.fuer, m.id m_id, m.aktiv, m.austritt, fn.codes, vw.heute,
        (select count(*) from dok d where d.ma = f.p_ma and d.typ = f.p_typ and not d.weg) n_da,
        (select count(*) from dok d where d.ma = f.p_ma and d.typ = f.p_typ and not d.weg and d.pruef = 'geprueft' and (d.bis is null or d.bis >= greatest(vw.heute, f.tag))) n_gut,
        (select count(*) from dok d where d.ma = f.p_ma and d.typ = f.p_typ and d.weg) n_korb,
        (select count(*) from dok d join typ x on x.id = d.typ where d.ma = f.p_ma and d.typ <> f.p_typ and not d.weg and x.name = t.name and t.name <> '') n_gleicher_name,
        (select count(*) from dok d join typ x on x.id = d.typ where d.ma = f.p_ma and d.typ <> f.p_typ and not d.weg and x.kategorie = t.kategorie and x.fuer && t.fuer) n_gleiche_funktion,
        (select count(*) from unnest(f.melder) u) n_melder,
        (select count(*) from unnest(f.melder) u join public.profiles p on p.id = u where p.aktiv) n_melder_aktiv,
        (select max(p.zuletzt_gesehen_am) from unnest(f.melder) u join public.profiles p on p.id = u) melder_gesehen,
        (select string_agg(distinct p.drole, ',') from unnest(f.melder) u join public.profiles p on p.id = u) melder_profile
        from f cross join vw left join typ t on t.id = f.p_typ left join ma m on m.id = f.p_ma left join fn on fn.ma = f.p_ma)
select row_number() over (order by regel, tag, id) nr, regel, kategorie, pflicht, tag bedarf_am, erste_am::date erst, letzte_am::date zuletzt_gemeldet,
  case when (select v from vw) is null then 'NICHT GELESEN : state:verwaltung'
       when n_gut > 0 then 'FALSCH : gültiger, geprüfter Nachweis liegt vor'
       when n_da > 0 then 'ANDERS : Dokument liegt vor, aber abgelaufen oder nicht geprüft'
       when n_gleicher_name > 0 then 'VERDACHT : Dokument liegt unter einem gleichnamigen anderen Typ'
       when n_gleiche_funktion > 0 then 'VERDACHT : anderes Dokument für dieselbe Funktion liegt vor'
       when p_ma is null or t_name is null or t_weg then 'ÜBERHOLT : diese Dokumentart gibt es nicht mehr'
       when m_id is null or not aktiv or austritt < heute::text then 'ÜBERHOLT : Person nicht mehr da oder ausgetreten'
       when tag < heute then 'ÜBERHOLT : der Tag des Einsatzes ist vorbei'
       when not pflicht and codes is not null and cardinality(fuer) > 0 and not (codes && fuer) then 'PRÜFEN : verlangt für eine Funktion, die der Person nicht zugeordnet ist (Funktion kam aus dem Plan)'
       else 'WAHR : kein Dokument dieser Art' end urteil,
  case when letzte_am >= now() - interval '1 day' then 'heute noch gemeldet'
       when n_melder_aktiv = 0 then 'kein Melder mehr aktiv : niemand kann den Fakt zurückziehen'
       when melder_gesehen is null then 'Melder : letzte Öffnung nicht gemessen'
       when melder_gesehen <= letzte_am + interval '10 minutes' then 'Melder hat die App seitdem nicht geöffnet'
       else 'Melder war seitdem da und hat ihn nicht zurückgezogen : Fehler im Rückzug' end warum_noch_offen,
  n_melder, n_melder_aktiv, melder_profile, n_da dokumente, n_korb im_papierkorb, fuer verlangt_fuer, codes funktionen_der_person
from g order by urteil, regel, tag;
rollback;
