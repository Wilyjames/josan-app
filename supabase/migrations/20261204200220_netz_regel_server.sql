-- =============================================================================
-- 20261204200220 · NETZ D2 — LOT T2 (c) : UNE RÈGLE DE LA FILE CALCULÉE AU SERVEUR (M10, 04.12 ; clé AUS).
-- BROUILLON M10 — POSÉ PAR M3 SEULEMENT, après son GO. Modèle : les fonctions D2 de 20261128900400…900800.
--
-- POURQUOI. schicht_tausch n'avait qu'un démarreur `regel:tausch_offen` (S02), calculé dans le NAVIGATEUR seulement
-- (c2Quellen.js tauschOffenQuelle : la file des décisions). Cette règle se calcule proprement en SQL depuis un état existant.
--
-- UNE fonction de lecture, tagesbericht_netz_ereignisse_regel(), service_role seul ; la fonction edge netz-vorschlaege
-- l'appelle SOUS LA CLÉ (groupe « regel », t2Gruppen) ; netzLauf range ses faits sous la source `regel:` : le lien D1 S02
-- (« ja », stufe 1) s'applique tel quel, et SEULEMENT ses liens (aucun « melden » dérivé de l'Aufgabe). Faits { typ, objekt } :
--   regel:tausch_offen   la MÊME définition que tauschOffenQuelle (antraege/logic.js antragWartetAufEntscheidung) : une demande
--                        de app_state « state:sonstige_antraege » (.antraege) de typ « tausch », non effacée (deletedAt vide),
--                        dont le statut n'est ni abgelehnt, abgezogen, umgesetzt, entfallen, ni genehmigt ; objekt = son id.
--   Lus : id, typ, status, deletedAt. JAMAIS lu : name, grund, betrag (Vorschuss), zielMitarbeiterId, dates, fichier.
-- NON CALCULÉES ICI (la fiche le dit) : nachweis_laeuft_ab, pflicht_vor_einsatz, ma_nicht_planbar (plan, pièces,
-- qualifications et Stamm qui porte la paie : pas proprement en SQL) ; ln_fehlt (module LN) et kraftstoff_offen (Kraftstoff) :
-- modules réservés à une autre session — plan écrit pour un lot futur avec M3.
-- CLÉS (absentes = AUS, à l'octet ; c'est M3 qui allume) : read_from["tagesbericht:netz"] ET ["netz:regel_server_1204"].
--   Réseau absent → { aus: true } ; clé absente → [] (et l'edge ne l'appelle pas ; le moteur ne la lit pas : 20261204200230).
-- Aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel. Rejouable ; aucune donnée touchée ;
-- aucun DELETE ; aucune table neuve ; aucun droit hors de cette fonction.
-- Inverse : supabase/rollback/20261204200220_netz_regel_server_inverse.sql (JAMAIS JOUÉ D'OFFICE ; refuse 55000 sous la clé).
-- Fiche : docs/schalter/netz-regel-server-1204.md. Banc : src/lib/zwilling/__tests__/netz-t2-starter-1204-pglite.test.js.
-- =============================================================================

do $t2r$
begin
  if to_regprocedure('public.tagesbericht_netz_an()') is null then
    raise exception '20261204200220 : 20261128900300 (Netz 1c) doit être posée avant' using errcode = 'P0001';
  end if;
end
$t2r$;

create or replace function public.tagesbericht_netz_ereignisse_regel()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_rf jsonb;
  v_quelle jsonb;
  v_out jsonb;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  v_rf := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  if jsonb_typeof(v_rf) is distinct from 'object' then v_rf := '{}'::jsonb; end if;
  if coalesce(v_rf ->> 'netz:regel_server_1204', '') <> 'an' then
    return '[]'::jsonb;
  end if;
  begin
    v_quelle := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:sonstige_antraege'), ''), 'null')::jsonb;
  exception when others then
    v_quelle := 'null'::jsonb;
  end;
  if jsonb_typeof(v_quelle) is distinct from 'object' or jsonb_typeof(v_quelle -> 'antraege') is distinct from 'array' then
    return '[]'::jsonb;
  end if;
  select jsonb_agg(jsonb_build_object('typ', f.typ, 'objekt', f.objekt) order by f.objekt) into v_out
    from (select distinct 'regel:tausch_offen' typ, e.v ->> 'id' objekt
            from jsonb_array_elements(v_quelle -> 'antraege') e(v)
           where jsonb_typeof(e.v) = 'object'
             and e.v ->> 'typ' = 'tausch'
             and coalesce(e.v ->> 'id', '') ~ '^[A-Za-z0-9_.-]{1,80}$'
             and coalesce(e.v ->> 'deletedAt', '') in ('', 'false')
             and coalesce(e.v ->> 'status', '') not in ('abgelehnt', 'abgezogen', 'umgesetzt', 'entfallen', 'genehmigt')) f;
  return coalesce(v_out, '[]'::jsonb);
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_regel() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_regel() to service_role;
comment on function public.tagesbericht_netz_ereignisse_regel() is
  'Netz D2 Lot T2 (c): Regel tausch_offen (Schichttausch wartet auf Entscheidung, wie die Datei der Entscheidungen) als { typ, objekt } — nur die Id des Antrags. Schalter read_from netz:regel_server_1204 fehlt = AUS.';
