-- =============================================================================
-- K1-UMZUG-D5 — WRITE-SKEW (Pflicht-Nachtrag Review U5, 31.10.) : die Regeln
-- über MEHRERE Einträge, die bisher der CAS des ganzen Schlüssels schützte.
-- =============================================================================
-- Mit der Tür je Zeile (KERN kv_zeilen_setzen) kollidieren nur noch Schreibungen
-- auf DIESELBE Zeile. Inventar der Regeln je Domäne und Lösung (Begründung und
-- Bänke : docs/schalter/umzug-u5.md, src/__tests__/umzug-d5/d5-regeln-pglite) :
--
--  (c) SERVER-REGEL, hier (Auslöser trg_41_d5_regeln, BEFORE INSERT/UPDATE auf
--      app_state) :
--   R-F1 fuhrpark   Kennzeichen eindeutig (fuhrpark/logic.js fahrzeugFehler :
--                   upper(trim), ausser sich selbst).
--   R-F2 fuhrpark   ein Kind (ereignisse, kfzKosten, versicherungen, dokumente,
--                   protokolle ; fahrzeugAnfragen nur mit status « offen ») mit
--                   fahrzeugId nennt ein Fahrzeug, das es gibt (Fahrzeug löschen
--                   nimmt die Kinder mit und schliesst offene Anfragen,
--                   repository.js:921 ; erledigte Alt-Anfragen blockieren nichts).
--   R-V1 verwaltung Name des Dokumenttyps eindeutig (verwaltung/logic.js
--                   dokumentTypFehler : lower(trim) in dokumentTypen).
--   R-V2 verwaltung ein lebendes Dokument (ohne deletedAt) hat einen AKTIVEN Typ
--                   (dokumentTypLoeschen : erst ohne Träger in den Papierkorb).
--   R-V3 verwaltung jedes Dokument hat einen Typ in dokumentTypen ∪ Papierkorb
--                   (dokumentTypEndgueltigLoeschen : erst ohne Dokument).
--  Geprüft wird NUR, was die Schreibung NEU verletzt (Zustand vorher gegen
--  nachher) : Altlasten (Prod : 3 Dokumente ohne Typ) blockieren nichts.
--  Nur bei Schalter schreib_zeile.<d> = "ein" (KERN, schreib_zeile_an) — AUS,
--  oder KERN-Migration noch nicht eingespielt (schreib_zeile_an fehlt) : der
--  Auslöser tut nichts, Verhalten unverändert. Alter Zustand bei INSERT : der
--  vorhandene Wert des Schlüssels (insert … on conflict do update, der
--  Upsert-Rückfall des Clients, feuert BEFORE INSERT vor der Konflikterkennung),
--  sonst leer. Alle Schreibungen auf den
--  Schlüssel (Tür und ganzer Wert) halten die Sperre der Zeile app_state : die
--  Prüfung sieht immer den letzten Stand, zwei gleichzeitige Gesten können die
--  Regel nicht gemeinsam brechen. Verletzt : Fehler 23505 (eindeutig) bzw.
--  23503 (Bezug), Meldung « D5-Regel <R-..> : ... », nichts geschrieben.
--
--  (b) WÄCHTER-ZEILE (die Geste ändert ohnehin EINE gemeinsame Zeile, zwei
--      gleichzeitige Gesten kollidieren dort benannt) :
--   Urlaubskonto (Buchung, Storno, Übertrag : urlaubKonto[<ma>]) ; PSA-Bestand
--   (Bestellung ändert psaArtikel[<artikel>].bestand) ; Standard-/Dubletten-
--   Pflege der Typen (dokumentTypenStandardVersion / DublettenVersion) ;
--   Wiederherstellen aus einem Papierkorb (der Papierkorb-Eintrag) ;
--   Austritt / Wiedereintritt (mitarbeiter[<id>] + austritte[<id>]) ;
--   Anlegen derselben Fiche-Kennung (Geburt : alt null) ; Entscheid eines
--   Antrags / einer Fahrzeug-Anfrage (status der eigenen Zeile).
--  (a) BLOB : fuhrpark.zuordnungen (20261031500000/500100, nicht in der Spezifikation).
--
-- Rechte : keine Policy, kein GRANT, role_permissions unberührt. Daten : keine.
-- ROLLBACK :
--   drop trigger if exists trg_41_d5_regeln on public.app_state;
--   drop function if exists public.d5_regeln_trg();
--   drop function if exists public.d5_regeln_pruefen(text, jsonb, jsonb);
-- =============================================================================

-- Rend null (alles gut) oder « <Regel> : <Satz> » für die ERSTE neue Verletzung.
create or replace function public.d5_regeln_pruefen(p_key text, p_alt jsonb, p_neu jsonb)
returns text
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  v_treffer text;
  k text;
begin
  if p_neu is null or jsonb_typeof(p_neu) <> 'object' then return null; end if;
  if jsonb_typeof(p_alt) is distinct from 'object' then p_alt := '{}'::jsonb; end if;

  if p_key = 'state:fuhrpark' then
    -- R-F1 : je Kennzeichen nicht mehr Fahrzeuge als vorher (höchstens 1)
    with n as (select upper(btrim(e ->> 'kennzeichen')) kz, count(*) c
                 from jsonb_array_elements(public.als_array(p_neu -> 'fahrzeuge')) e
                where jsonb_typeof(e) = 'object' and btrim(coalesce(e ->> 'kennzeichen', '')) <> '' group by 1),
         a as (select upper(btrim(e ->> 'kennzeichen')) kz, count(*) c
                 from jsonb_array_elements(public.als_array(p_alt -> 'fahrzeuge')) e
                where jsonb_typeof(e) = 'object' and btrim(coalesce(e ->> 'kennzeichen', '')) <> '' group by 1)
    select n.kz into v_treffer from n left join a on a.kz = n.kz where n.c > greatest(1, coalesce(a.c, 0)) limit 1;
    if v_treffer is not null then return 'R-F1 : Kennzeichen bereits vergeben (' || v_treffer || ')'; end if;
    -- R-F2 : keine NEUEN Kinder ohne Fahrzeug
    with fz_n as (select e ->> 'id' id from jsonb_array_elements(public.als_array(p_neu -> 'fahrzeuge')) e),
         fz_a as (select e ->> 'id' id from jsonb_array_elements(public.als_array(p_alt -> 'fahrzeuge')) e),
         t(teil) as (values ('ereignisse'), ('kfzKosten'), ('versicherungen'), ('dokumente'), ('protokolle'), ('fahrzeugAnfragen')),
         wn as (select t.teil, e ->> 'id' id from t, jsonb_array_elements(public.als_array(p_neu -> t.teil)) e
                 where jsonb_typeof(e) = 'object' and coalesce(e ->> 'fahrzeugId', '') <> ''
                   and (t.teil <> 'fahrzeugAnfragen' or coalesce(e ->> 'status', '') = 'offen')
                   and not exists (select 1 from fz_n where fz_n.id = e ->> 'fahrzeugId')),
         wa as (select t.teil, e ->> 'id' id from t, jsonb_array_elements(public.als_array(p_alt -> t.teil)) e
                 where jsonb_typeof(e) = 'object' and coalesce(e ->> 'fahrzeugId', '') <> ''
                   and (t.teil <> 'fahrzeugAnfragen' or coalesce(e ->> 'status', '') = 'offen')
                   and not exists (select 1 from fz_a where fz_a.id = e ->> 'fahrzeugId'))
    select wn.teil into v_treffer from wn
     where not exists (select 1 from wa where wa.teil = wn.teil and wa.id is not distinct from wn.id) limit 1;
    if v_treffer is not null then return 'R-F2 : Eintrag in ' || v_treffer || ' nennt ein Fahrzeug, das es nicht (mehr) gibt'; end if;
    return null;
  end if;

  if p_key = 'state:verwaltung' then
    -- R-V1 : Typname eindeutig
    with n as (select lower(btrim(e ->> 'name')) nm, count(*) c, min(btrim(e ->> 'name')) roh
                 from jsonb_array_elements(public.als_array(p_neu -> 'dokumentTypen')) e
                where jsonb_typeof(e) = 'object' and btrim(coalesce(e ->> 'name', '')) <> '' group by 1),
         a as (select lower(btrim(e ->> 'name')) nm, count(*) c
                 from jsonb_array_elements(public.als_array(p_alt -> 'dokumentTypen')) e
                where jsonb_typeof(e) = 'object' and btrim(coalesce(e ->> 'name', '')) <> '' group by 1)
    select n.roh into v_treffer from n left join a on a.nm = n.nm where n.c > greatest(1, coalesce(a.c, 0)) limit 1;
    if v_treffer is not null then return 'R-V1 : Dokumenttyp-Name bereits vergeben (' || v_treffer || ')'; end if;
    -- R-V2 / R-V3 : neue Dokumente ohne (aktiven) Typ
    for k in select x from unnest(array['R-V2', 'R-V3']) x loop
      with tn as (select e ->> 'id' id from jsonb_array_elements(public.als_array(p_neu -> 'dokumentTypen')
                    || case when k = 'R-V3' then public.als_array(p_neu -> 'dokumentTypenPapierkorb') else '[]'::jsonb end) e),
           ta as (select e ->> 'id' id from jsonb_array_elements(public.als_array(p_alt -> 'dokumentTypen')
                    || case when k = 'R-V3' then public.als_array(p_alt -> 'dokumentTypenPapierkorb') else '[]'::jsonb end) e),
           wn as (select e ->> 'id' id from jsonb_array_elements(public.als_array(p_neu -> 'maDokumente')) e
                   where jsonb_typeof(e) = 'object' and (k = 'R-V3' or coalesce(e ->> 'deletedAt', '') = '')
                     and not exists (select 1 from tn where tn.id = e ->> 'typId')),
           wa as (select e ->> 'id' id from jsonb_array_elements(public.als_array(p_alt -> 'maDokumente')) e
                   where jsonb_typeof(e) = 'object' and (k = 'R-V3' or coalesce(e ->> 'deletedAt', '') = '')
                     and not exists (select 1 from ta where ta.id = e ->> 'typId'))
      select coalesce(wn.id, '?') into v_treffer from wn
       where not exists (select 1 from wa where wa.id is not distinct from wn.id) limit 1;
      if v_treffer is not null then
        return k || case when k = 'R-V2' then ' : lebendes Dokument ohne aktiven Dokumenttyp'
                         else ' : Dokument ohne Dokumenttyp' end;
      end if;
    end loop;
    return null;
  end if;
  return null;
end;
$$;
revoke all on function public.d5_regeln_pruefen(text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.d5_regeln_pruefen(text, jsonb, jsonb) to service_role;

create or replace function public.d5_regeln_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_d   text := case new.key when 'state:fuhrpark' then 'fuhrpark' when 'state:verwaltung' then 'verwaltung' end;
  v_an  boolean;
  v_alt text;
  v_r   text;
begin
  if v_d is null then return new; end if;
  -- Deploy-Reihenfolge : ohne KERN (schreib_zeile_an fehlt) wie AUS
  if to_regprocedure('public.schreib_zeile_an(text)') is null then return new; end if;
  execute 'select public.schreib_zeile_an($1)' into v_an using v_d;
  if not coalesce(v_an, false) then return new; end if;
  if tg_op = 'UPDATE' then
    if new.value is not distinct from old.value then return new; end if;
    v_alt := old.value;
  else
    -- insert … on conflict do update feuert BEFORE INSERT vor der Konflikterkennung :
    -- der vorhandene Wert ist der alte Zustand (sonst wäre jede Altlast « neu »)
    select a.value into v_alt from public.app_state a where a.key = new.key;
  end if;
  begin
    v_r := public.d5_regeln_pruefen(new.key, v_alt::jsonb, new.value::jsonb);
  exception when invalid_text_representation then
    return new;   -- kein JSON : nicht unsere Frage (die Wachen von heute urteilen)
  end;
  if v_r is not null then
    raise exception 'D5-Regel %', v_r
      using errcode = case when v_r like 'R-F1%' or v_r like 'R-V1%' then '23505' else '23503' end;
  end if;
  return new;
end;
$$;
revoke all on function public.d5_regeln_trg() from public, anon, authenticated;

drop trigger if exists trg_41_d5_regeln on public.app_state;
create trigger trg_41_d5_regeln before insert or update on public.app_state
  for each row when (new.key in ('state:fuhrpark', 'state:verwaltung'))
  execute function public.d5_regeln_trg();
