-- =============================================================================
-- P4-LN-AUTO 23.12.2026 — DER ZÄHLER « POSTFACH » ZÄHLT « SAKRA » BEIM LN BÜRO NICHT MEHR MIT
-- =============================================================================
-- BEFUND : ein LN Büro (LNW-INFRAGO mit lnProjekt oder variante infrago_buero) hat keine Sakra : das LN-Management
--  unterschreibt, dann der Bauüberwacher. Der Client weiß es (src/lib/dokument/objekt.js, offeneErgaenzungen), der
--  Zähler am Server nicht : die Zahl am Postfach blieb stehen, obwohl die Liste nichts Offenes mehr zeigt.
-- WAS : dokument_offene_pflicht(jsonb), dieselbe Signatur, EINE Bedingung mehr. Sonst Zeichen für Zeichen der Stand von
--  20261030240000. Danach wird der gespeicherte Stand (dokumente_kopf_stand / dokumente_kopf_zeile) neu gerechnet.
-- NICHT GEÄNDERT : keine Fiche (« Sakra » bleibt in zuErgaenzen stehen), Rechte, andere Vorlagen.
-- RÜCKWEG : supabase/rollback/20261223450000_ln_postfach_zaehler_ohne_sakra_1223_inverse.sql. REJOUABLE : ja.
-- Zusammen mit der App-Fassung von P4 (Los 5) legen ; allein zählt der Server nur weniger, es bricht nichts.
-- =============================================================================
create or replace function public.dokument_offene_pflicht(p_dok jsonb)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select jsonb_typeof(p_dok) = 'object'
     and jsonb_typeof(p_dok -> 'zuErgaenzen') = 'array'
     and exists (
       select 1
         from jsonb_array_elements(p_dok -> 'zuErgaenzen') e(x)
        where jsonb_typeof(e.x) = 'object'
          and (btrim(coalesce(e.x ->> 'feld', '')) <> '' or btrim(coalesce(e.x ->> 'label', '')) <> '')
          and case jsonb_typeof(e.x -> 'pflicht')
                when 'boolean' then (e.x ->> 'pflicht')::boolean
                when 'string'  then (e.x ->> 'pflicht') <> ''
                when 'number'  then (e.x ->> 'pflicht')::numeric <> 0
                when 'object'  then true
                when 'array'   then true
                else false
              end
          and not (jsonb_typeof(e.x -> 'quittung') = 'object'
                   and btrim(coalesce(e.x -> 'quittung' ->> 'motiv', '')) <> '')
          and not (btrim(coalesce(p_dok ->> 'vorlage', '')) = 'LNW-INFRAGO'
                   and (btrim(coalesce(p_dok ->> 'variante', '')) = 'infrago_buero'
                        or btrim(coalesce(p_dok ->> 'lnProjekt', '')) <> '')
                   and btrim(coalesce(e.x ->> 'feld', '')) ~ '^sakra(_[0-9]{4}-[0-9]{2}-[0-9]{2})?$')
     )
$$;
revoke all on function public.dokument_offene_pflicht(jsonb) from public, anon;
grant execute on function public.dokument_offene_pflicht(jsonb) to authenticated, service_role;

-- Der gespeicherte Stand wird einmal neu gerechnet (sonst bliebe die alte Zahl bis zur nächsten Schreibung stehen).
select public.dokumente_kopf_stand_setzen(a.key, a.value, a.version, a.updated_at)
  from public.app_state a
 where a.key = 'state:dokumente';
