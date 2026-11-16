-- =============================================================================
-- M2.s-chantier 11.11.2026 — S-CHANTIER-08 (uk-08) : DER GESCHLOSSENE MONAT IST
-- FÜR ZAHLUNGEN UND ENTSCHEIDUNGEN DES WOHNENS AUCH AM SERVER ZU — HINTER DEM
-- SCHALTER read_from["unterkunft:monat_garde"] = "an", STANDARD AUS.
-- =============================================================================
-- BEFUND (Bank src/__tests__/m2-s-chantier/uk-droits-16-pglite.test.js, uk-08) :
--  der Riegel des geschlossenen Monats lebt nur im JS (unterkunft/repository.js:61,
--  monatSperrePruefen). Oktober 2026 geschlossen : das Profil lnb schreibt per REST
--  den Betrag einer Oktober-Entscheidung (Tankgeld 150 → 999) : 1 Zeile, kein Fehler.
--  Für den Lohnabzug gibt es den Server-Riegel (trg_17_lohndroits_lohnabzug_monat),
--  für das Wohnen nicht.
--
-- WAS (Muster : lohndroits_lohnabzug_monat_garde) :
--  ① unterkunft_monat_garde_an() : read_from["unterkunft:monat_garde"] = "an".
--  ② unterkunft_monat_garde() : BEFORE INSERT OR UPDATE auf app_state, nur für
--    state:unterkunft_zahlungen und state:unterkunft_entscheidungen (und demo:).
--    Schalter EIN, Sitzung eines Kontos (nicht service_role, nicht ohne Claims) :
--    42501, wenn ein Eintrag (nach id) eines GESCHLOSSENEN Monats (lohnmonat_geschlossen,
--    dieselbe Prüfung wie der Lohnabzug) hinzukommt, verschwindet oder sich in
--    einem GELD- oder DATUMSFELD ändert :
--      Zahlungen       : Monat = monat ; Felder monat, betragSoll, betragIst ;
--      Entscheidungen  : Monat = von (JS : entscheidungMonat) ; Felder von, bis,
--                        wahl, betrag, kostenEuro, naechte, mitarbeiterId, zurueckgenommen.
--    ERLAUBT bleibt, was das JS im geschlossenen Monat erlaubt : der Status
--    « In Klärung » einer Zahlung (repository.js klaerung, ohne Riegel), jede
--    andere Notiz ; alles in offenen Monaten.
--
-- RECHTE : AUS ändert NICHTS. EIN nimmt den 6 Schreibern des Wohnens das Ändern von
--  Geld und Daten eines geschlossenen Monats ausserhalb der App-Wege (die App
--  verweigert es schon). Kein Betrag, keine Berechnung ändert sich.
-- NICHT GEÄNDERT : Belegungen, Zuordnungen, Verträge (Riegel über Zeiträume, eigene
--  Arbeit) ; jede Policy.
-- SPERRE : create trigger = kurze SHARE ROW EXCLUSIVE auf app_state. Keine Daten.
-- REJOUABLE : create or replace ; drop trigger if exists.
-- EINSCHALTEN / ZURÜCK : docs/schalter/unterkunft-monat-garde.md
-- ROLLBACK ganz : drop trigger if exists trg_17_unterkunft_monat_garde on public.app_state ;
--  select public.dokumente_probe_wachen_angleichen() (Sonde nachziehen) ;
--  drop function if exists public.unterkunft_monat_garde(), public.unterkunft_monat_garde_an().
-- =============================================================================

create or replace function public.unterkunft_monat_garde_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'unterkunft:monat_garde' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.unterkunft_monat_garde_an() from public, anon;
grant execute on function public.unterkunft_monat_garde_an() to authenticated, service_role;

create or replace function public.unterkunft_monat_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_vor    text := case when new.key like 'demo:%' then 'demo:' else '' end;
  v_gk     text := public.app_state_grundschluessel(new.key);
  v_liste  text;
  v_mfeld  text;
  v_felder text[];
  v_alt    jsonb;
  v_neu    jsonb;
  r        record;
begin
  if not public.unterkunft_monat_garde_an() then return new; end if;
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if v_gk = 'state:unterkunft_zahlungen' then
    v_liste := 'zahlungen'; v_mfeld := 'monat'; v_felder := array['monat', 'betragSoll', 'betragIst'];
  elsif v_gk = 'state:unterkunft_entscheidungen' then
    v_liste := 'entscheidungen'; v_mfeld := 'von';
    v_felder := array['von', 'bis', 'wahl', 'betrag', 'kostenEuro', 'naechte', 'mitarbeiterId', 'zurueckgenommen'];
  else
    return new;
  end if;
  begin
    v_neu := coalesce(new.value::jsonb -> v_liste, '[]'::jsonb);
    v_alt := case when tg_op = 'UPDATE' then coalesce(old.value::jsonb -> v_liste, '[]'::jsonb) else '[]'::jsonb end;
  exception when others then return new;   -- unlesbar : andere Wächter urteilen
  end;
  if jsonb_typeof(v_neu) <> 'array' then v_neu := '[]'::jsonb; end if;
  if jsonb_typeof(v_alt) <> 'array' then v_alt := '[]'::jsonb; end if;
  for r in
    with a as (select x ->> 'id' id, x e from jsonb_array_elements(v_alt) x where jsonb_typeof(x) = 'object'),
         n as (select x ->> 'id' id, x e from jsonb_array_elements(v_neu) x where jsonb_typeof(x) = 'object')
    select a.e alt, n.e neu
      from a full join n on a.id = n.id
  loop
    if r.alt is null or r.neu is null
       or exists (select 1 from unnest(v_felder) f where (r.alt -> f) is distinct from (r.neu -> f)) then
      if public.lohnmonat_geschlossen(left(coalesce(r.alt ->> v_mfeld, ''), 7), v_vor)
         or public.lohnmonat_geschlossen(left(coalesce(r.neu ->> v_mfeld, ''), 7), v_vor) then
        raise exception 'Monat % ist abgeschlossen — zuerst den Monat wieder öffnen',
          left(coalesce(r.neu ->> v_mfeld, r.alt ->> v_mfeld), 7) using errcode = '42501';
      end if;
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function public.unterkunft_monat_garde() from public, anon, authenticated;

drop trigger if exists trg_17_unterkunft_monat_garde on public.app_state;
create trigger trg_17_unterkunft_monat_garde
  before insert or update on public.app_state
  for each row when (new.key in ('state:unterkunft_zahlungen', 'demo:state:unterkunft_zahlungen',
                                 'state:unterkunft_entscheidungen', 'demo:state:unterkunft_entscheidungen'))
  execute function public.unterkunft_monat_garde();

-- Sonde : jeder BEFORE-INSERT/UPDATE-Wächter von app_state hat seinen Zwilling auf
-- dokumente_wache_probe (dokumente_probe_paritaet) — dasselbe Muster wie
-- 20261108209950_wache_sonden_lohndroits_angleichen.sql.
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
