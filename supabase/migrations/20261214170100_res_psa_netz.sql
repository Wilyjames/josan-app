-- =============================================================================
-- 20261214170100 · AUTO-RES (Z1, 14.12.2026) — LE GROUPE D2 « psa » DU NETZ : « PSA unter Mindestbestand » devient un fait du Netz.
-- =============================================================================
-- POURQUOI (décision DOK 14.12, « une seule main », concept §7) : l'article PSA sous son Mindestbestand ne doit plus être
--  traité par un exécuteur du navigateur (retiré, z1/auto-res-1214), mais porté par le Netz : un fait D2, un lien proposé
--  (S110, src/lib/zwilling/drahtResPsa1214.js) qui démarre l'Ablauf existant « materialbestellung » — au niveau du Netz.
--
-- CE QUE POSE CETTE MIGRATION (rejouable ; AUCUNE table, AUCUNE colonne, AUCUNE écriture, 0 DELETE) : UNE fonction de
--  lecture, public.tagesbericht_netz_ereignisse_psa(), service_role seul, sur le modèle de tagesbericht_netz_ereignisse_material
--  (20261204200150) :
--   · tagesbericht_netz_an() faux → {aus: true} ;
--   · public.autopilot_darf('res', 1) faux (clé maîtresse, clé du domaine « res » ou niveau : lecteur unique d'AUTO,
--     20261214120400) → [] (rien lu) ;
--   · sinon, dans state:verwaltung, les SEULS sous-arbres psaArtikel et psaBestellungen (aucune autre partie du document
--     n'est extraite : ni Urlaub, ni Funktionen, ni Dokumente) ; illisible ou d'une autre forme → [] ;
--   · un fait `psa:unter_mindest`, objet = id de l'article, pour chaque article non supprimé (deletedAt vide) dont
--     Number(bestand) (NaN → 0) < Number(mindest) — la règle MÊME de verwaltung/logic.js#psaUnterMindest (mindest null,
--     absent ou "" = pas de seuil ; NaN = pas de seuil), et SANS commande ouverte pour cet article (status ni « geliefert »
--     ni « storniert », non supprimée), comme le juge le Zwilling (« nicht bestellt », personalZwilling.js#psaBefund).
--  Type et id d'objet SEULEMENT (jamais un nom, une quantité, un prix). Un id hors ^[A-Za-z0-9_.-]{1,80}$ n'est pas rendu.
-- LA FONCTION EDGE n'appelle ce groupe QUE si les deux clés (maîtresse + domaine res) sont AN (drahtResPsa1214.js#resPsaGruppen) :
--  clés AUS, son ordre d'appels et sa réponse sont ceux d'hier.
-- DROITS : SECURITY DEFINER, search_path '' ; service_role seul (comme les autres groupes D2). Aucune donnée de paie.
-- INVERSE : supabase/rollback/20261214170100_res_psa_netz_inverse.sql (refuse 55000 sous la clé ; jamais joué d'office).
-- Fiche : docs/schalter/autopilot-res-1214.md. Banc : src/modules/autopilotRessourcen/__tests__/res-psa-netz-1214-pglite.test.js
-- =============================================================================

do $respsa$
begin
  if to_regprocedure('public.tagesbericht_netz_an()') is null or to_regprocedure('public.autopilot_darf(text, integer)') is null
     or to_regprocedure('public._mat_js_zahl(jsonb)') is null then
    raise exception '20261214170100 : public.tagesbericht_netz_an / autopilot_darf / _mat_js_zahl fehlen (20261128900300, 20261214120400 et 20261204200140 zuerst)' using errcode = '55000';
  end if;
end
$respsa$;

create or replace function public.tagesbericht_netz_ereignisse_psa()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_art jsonb;
  v_best jsonb;
  v_out jsonb;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  if not coalesce(public.autopilot_darf('res', 1), false) then
    return '[]'::jsonb;
  end if;
  begin
    select (nullif(a.value, '')::jsonb) -> 'psaArtikel', (nullif(a.value, '')::jsonb) -> 'psaBestellungen'
      into v_art, v_best
      from public.app_state a where a.key = 'state:verwaltung';
  exception when others then
    return '[]'::jsonb;
  end;
  if jsonb_typeof(v_art) is distinct from 'array' then return '[]'::jsonb; end if;
  if jsonb_typeof(v_best) is distinct from 'array' then v_best := '[]'::jsonb; end if;

  with offen as (   -- les articles qui ont déjà une commande ouverte (psaBefund : « bestellt »)
    select distinct b ->> 'artikelId' id
      from jsonb_array_elements(v_best) b
     where jsonb_typeof(b) = 'object'
       and coalesce(b ->> 'deletedAt', '') = ''
       and coalesce(b ->> 'status', '') not in ('geliefert', 'storniert')
       and b ->> 'artikelId' is not null
  ), unter as (
    select a ->> 'id' id
      from jsonb_array_elements(v_art) a
     where jsonb_typeof(a) = 'object'
       and coalesce(a ->> 'deletedAt', '') = ''
       and jsonb_typeof(a -> 'id') in ('string', 'number')
       and a ? 'mindest' and jsonb_typeof(a -> 'mindest') <> 'null' and coalesce(a ->> 'mindest', '') <> ''
       and public._mat_js_zahl(a -> 'mindest') is not null and public._mat_js_zahl(a -> 'mindest') <> 'NaN'::float8
       and coalesce(nullif(public._mat_js_zahl(a -> 'bestand'), 'NaN'::float8), 0) < public._mat_js_zahl(a -> 'mindest')
  )
  select coalesce(jsonb_agg(jsonb_build_object('typ', 'psa:unter_mindest', 'objekt', u.id) order by u.id), '[]'::jsonb)
    into v_out
    from (select distinct unter.id from unter where unter.id ~ '^[A-Za-z0-9_.-]{1,80}$'
            and not exists (select 1 from offen where offen.id = unter.id)) u;
  return v_out;
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_psa() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_psa() to service_role;
comment on function public.tagesbericht_netz_ereignisse_psa() is
  'Netz D2 (PSA, AUTO-RES 14.12.2026): Fakt psa:unter_mindest als { typ, objekt } (nur Typ und Artikel-Id), Artikel unter dem Mindestbestand ohne offene Bestellung. Nur wenn autopilot_darf(res, 1) (Hauptschlüssel, Bereichsschlüssel res, Stufe); sonst [].';
