-- =============================================================================
-- 20261204200210 · NETZ D2 — LOT T2 (a) : LE DÉPART D'UNE KETTE DU CODE EST UN FAIT VU DU SERVEUR (M10, 04.12 ; clé AUS).
-- BROUILLON M10 — POSÉ PAR M3 SEULEMENT, après son GO. Modèle : les fonctions D2 de 20261128900400…900800 / 20261129900200.
--
-- POURQUOI. neueinstellung (S12, `kette:aufnahme`) et nachweis_ablauf (S17, `kette:erneuerung_nachweis` ; ses règles S14–S16
-- ne se calculent que dans l'app) n'avaient AUCUN démarreur visible du serveur : le passage ne voit que glocke, kalender, ende,
-- schritt et ereignis (netzLauf.js). Une Kette du code s'ouvre dans app_state « state:ketten » ; son départ devient ici un fait.
--
-- UNE fonction de lecture, tagesbericht_netz_ereignisse_kette(), service_role seul ; la fonction edge netz-vorschlaege
-- l'appelle SOUS LA CLÉ (groupe « kette », t2Gruppen) ; netzLauf range ses faits sous la source `kette:` du catalogue :
-- les liens D1 S12 et S17 (« ja », stufe 1) s'appliquent tels quels. Elle rend des faits { typ, objekt } :
--   kette:aufnahme              une Kette « aufnahme » ouverte dans les 30 derniers jours (eroeffnetAm), non interrompue ;
--   kette:erneuerung_nachweis   idem pour « erneuerung_nachweis ».
--   objekt = « k » + 19 signes de md5(id de la Kette) : stable (la même Kette, le même objet), SANS NOM. L'id d'une Kette peut
--   porter un nom (aufnahme : « aufnahme:<maId ou nom> » ; erneuerung : « …:name:<nom>|<pièce> ») : il ne sort JAMAIS.
--   JAMAIS lu : kontext, basis, schritte, eroeffnetVon (le nom), eroeffnetRolle, details.
-- Les autres Ketten (abwesenheit, neuer_auftrag, baustellenende, audit_probe, erneuerung_tuev, _fuehrerschein, _material) ne
-- sont PAS ouvertes : leur Ablauf a déjà un démarreur au serveur (S03, S20, S31, S32, S96, S56, U09) — un fait = un
-- déclencheur ; les ouvrir ferait deux dossiers pour un objet (fiche netz-kette-start-d2-1204.md).
-- CLÉS (absentes = AUS, à l'octet ; c'est M3 qui allume) : read_from["tagesbericht:netz"] ET ["netz:kette_start_d2_1204"].
--   Réseau absent → { aus: true } ; clé absente → [] (et l'edge ne l'appelle pas ; le moteur ne la lit pas : 20261204200230).
-- Aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel. Rejouable ; aucune donnée touchée ;
-- aucun DELETE ; aucune table neuve ; aucun droit hors de cette fonction.
-- Inverse : supabase/rollback/20261204200210_netz_kette_start_d2_inverse.sql (JAMAIS JOUÉ D'OFFICE ; refuse 55000 sous la clé).
-- Fiche : docs/schalter/netz-kette-start-d2-1204.md. Banc : src/lib/zwilling/__tests__/netz-t2-starter-1204-pglite.test.js.
-- =============================================================================

do $t2k$
begin
  if to_regprocedure('public.tagesbericht_netz_an()') is null then
    raise exception '20261204200210 : 20261128900300 (Netz 1c) doit être posée avant' using errcode = 'P0001';
  end if;
end
$t2k$;

create or replace function public.tagesbericht_netz_ereignisse_kette()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date := public.tagesbericht_heute();
  v_rf jsonb;
  v_quelle jsonb;
  v_out jsonb;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  v_rf := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  if jsonb_typeof(v_rf) is distinct from 'object' then v_rf := '{}'::jsonb; end if;
  if coalesce(v_rf ->> 'netz:kette_start_d2_1204', '') <> 'an' then
    return '[]'::jsonb;
  end if;
  begin
    v_quelle := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), 'null')::jsonb;
  exception when others then
    v_quelle := 'null'::jsonb;
  end;
  if jsonb_typeof(v_quelle) is distinct from 'array' then return '[]'::jsonb; end if;
  -- la date comparée en TEXTE (forme AAAA-MM-JJ vérifiée) : une date impossible (« 2026-02-30 ») ne lève rien et ne casse
  -- pas le passage ; le bloc d'exception reste un dernier filet (aucun fait plutôt qu'une erreur)
  begin
  select jsonb_agg(jsonb_build_object('typ', f.typ, 'objekt', f.objekt) order by f.typ, f.objekt) into v_out
    from (select distinct 'kette:' || (e.v ->> 'kette') typ, 'k' || left(md5(e.v ->> 'id'), 19) objekt
            from jsonb_array_elements(v_quelle) e(v)
           where jsonb_typeof(e.v) = 'object'
             and (e.v ->> 'kette') in ('aufnahme', 'erneuerung_nachweis')
             and starts_with(coalesce(e.v ->> 'id', ''), (e.v ->> 'kette') || ':')
             and length(e.v ->> 'id') > length(e.v ->> 'kette') + 1
             and ((e.v -> 'abgebrochen') is null or jsonb_typeof(e.v -> 'abgebrochen') = 'null')
             and left(coalesce(e.v ->> 'eroeffnetAm', ''), 10) ~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$'
             and left(e.v ->> 'eroeffnetAm', 10) between to_char(v_heute - 30, 'YYYY-MM-DD') and to_char(v_heute, 'YYYY-MM-DD')) f;
  exception when others then
    return '[]'::jsonb;
  end;
  return coalesce(v_out, '[]'::jsonb);
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_kette() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_kette() to service_role;
comment on function public.tagesbericht_netz_ereignisse_kette() is
  'Netz D2 Lot T2 (a): Start einer Kette aufnahme / erneuerung_nachweis (letzte 30 Tage, nicht abgebrochen) als { typ, objekt } — Objekt = k + md5 der Ketten-Id, nie ein Name. Schalter read_from netz:kette_start_d2_1204 fehlt = AUS.';
