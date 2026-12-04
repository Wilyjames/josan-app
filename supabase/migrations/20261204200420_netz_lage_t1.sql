-- =============================================================================
-- 20261204200420 · NETZ — LOT T1 « LE FIL EST COUPÉ » ③ : LA SUITE ende:<ablauf> D'UN ABLAUF DÉMARRÉ PAR LE NETZ (M10, 04.12 ;
-- sous la clé netz:schritt_ende_1204 de 20261204200400). BROUILLON M10 — POSÉ PAR M3 SEULEMENT, après son GO.
-- Prérequis : 20261204200400, 20261129900100 (tagesbericht_netz_lage en vigueur).
--
-- POURQUOI. Le fait ENDE (un Ablauf fini → `ende:<ablauf>` → l'Ablauf suivant selon le câblage) ne naissait que d'un DOSSIER
-- dont toutes les étapes sont faites (netzLauf.dossierFakten). Un Ablauf démarré par le Netz n'a pas de dossier : sa fin ne
-- démarrait jamais rien.
-- CE FICHIER REDÉFINIT tagesbericht_netz_lage(timestamptz) (MÊME signature, MÊMES droits, service_role seul) : le corps EN
-- VIGUEUR (20261129900100) recopié À L'OCTET, plus UNE ligne « -- lot T1 » : sous la clé, les Abläufe du Netz finis sur un
-- fait (netz_schritt_ende_fertig, 30 jours) rejoignent les Ketten lues, en forme de dossier funktion_folge fini (id, modèle,
-- étapes « erledigt » — aucun texte, aucun nom) ; un dossier réel du même id gagne. La fonction edge (inchangée) en tire le
-- fait ENDE et les propositions selon le câblage et son niveau ; le moteur démarre l'Ablauf suivant au niveau ≥ 2
-- (netz_motor_fakt_da `ende:` jugé par 200410). Clé AUS : la lage d'hier, à l'octet.
-- Aucun DELETE, aucune table, aucun droit neuf. Rejouable. Aucune table de paie lue.
-- Inverse : supabase/rollback/20261204200420_netz_lage_t1_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé).
-- Fiche : docs/schalter/netz-schritt-ende-1204.md · Banc : src/lib/zwilling/__tests__/netz-schritt-ende-1204-pglite.test.js
-- =============================================================================

do $t1l$
begin
  if to_regprocedure('public.netz_schritt_ende_fertig(text)') is null or to_regprocedure('public.tagesbericht_netz_lage(timestamptz)') is null then
    raise exception '20261204200420 : 20261204200400 et 20261129900100 doivent être posés avant' using errcode = 'P0001';
  end if;
end
$t1l$;

create or replace function public.tagesbericht_netz_lage(p_bis timestamptz)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uhr public.tagesbericht_netz_uhr;
  v_heute date := public.tagesbericht_heute();
  v_ketten jsonb;
  v_frei jsonb := '[]'::jsonb;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  select * into v_uhr from public.tagesbericht_netz_uhr where id = 1;
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then
    v_ketten := '[]'::jsonb;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then v_ketten := '[]'::jsonb; end if;
  if public.netz_schritt_ende_an() then v_ketten := v_ketten || coalesce((select jsonb_agg(f.x) from jsonb_array_elements(public.netz_schritt_ende_fertig()) f(x) where not exists (select 1 from jsonb_array_elements(v_ketten) k(x) where jsonb_typeof(k.x) = 'object' and k.x ->> 'id' = f.x ->> 'id')), '[]'::jsonb); end if;   -- lot T1 : les Abläufe démarrés par le Netz, finis sur un fait, en forme de dossier fini (la suite ende:<ablauf>) ; un dossier réel du même id gagne (hier : —)
  if to_regprocedure('public.tagesbericht_feiertage_rp(integer)') is not null then
    select coalesce(jsonb_agg(to_char(d, 'YYYY-MM-DD')), '[]'::jsonb) into v_frei
      from unnest(coalesce(public.tagesbericht_feiertage_rp(extract(year from v_heute)::int), '{}'::date[])
               || coalesce(public.tagesbericht_feiertage_rp(extract(year from v_heute)::int + 1), '{}'::date[])) d;
  end if;
  return jsonb_build_object(
    'heute', to_char(v_heute, 'YYYY-MM-DD'),
    'feiertage', v_frei,
    'funktionen', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.id, 'position', f.position,
                     'archiviert_am', f.archiviert_am) order by f.position, f.id) from public.tagesbericht_funktionen f), '[]'::jsonb),
    'aufgaben', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'funktion_id', t.funktion_id,
                     'gueltig_ab', t.gueltig_ab, 'gueltig_bis', t.gueltig_bis, 'archiviert_am', t.archiviert_am) order by t.funktion_id, t.position)
                   from public.tagesbericht_themen t), '[]'::jsonb),
    'ablaeufe', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'name', a.id, 'version', a.version, 'schritte', a.schritte,
                     'archiviert_am', a.archiviert_am) order by a.id) from public.tagesbericht_ablaeufe a), '[]'::jsonb),
    'entscheidungen', coalesce((select jsonb_agg(jsonb_build_object('draht_id', d.draht_id, 'entscheidung', d.entscheidung, 'stufe', d.stufe)
                     order by d.draht_id) from public.tagesbericht_draht_entscheidungen d), '[]'::jsonb),
    -- Glocken : le TYPE et l'id d'OBJET seulement (condition d) ; une ligne par (typ, objet)
    'glocken', coalesce((select jsonb_agg(jsonb_build_object('typ', g.typ, 'objekt', g.objekt) order by g.typ, g.objekt)
                   from (select distinct n.typ, coalesce(n.quelle_id, n.ref_id::text) objekt
                           from public.notifications n
                          where n.created_at > coalesce(v_uhr.glocken_bis, now() - interval '1 day')
                            and n.created_at <= p_bis
                            and n.typ ~ '^[a-z][a-z0-9_]{0,60}$') g), '[]'::jsonb),
    -- dossiers funktion_folge : id, modèle, clé d'Anlass (tirée de l'id), étapes — jamais le texte d'Anlass
    'dossiers', coalesce((select jsonb_agg(jsonb_build_object(
                     'id', d.v ->> 'id',
                     'modell', d.v #>> '{kontext,folge,modell,id}',
                     'anlass', split_part(d.v ->> 'id', ':', 3),
                     'abgebrochen', (d.v -> 'abgebrochen') is not null and jsonb_typeof(d.v -> 'abgebrochen') <> 'null',
                     'schritte', coalesce((select jsonb_agg(jsonb_build_object('nr', nullif(regexp_replace(s.s ->> 'code', '^folge_', ''), '')::int,
                                                                                 'stand', s.s ->> 'stand'))
                                             from jsonb_array_elements(case when jsonb_typeof(d.v -> 'schritte') = 'array' then d.v -> 'schritte' else '[]'::jsonb end) s(s)
                                            where (s.s ->> 'code') ~ '^folge_[1-8]$'), '[]'::jsonb)))
                   from jsonb_array_elements(v_ketten) d(v)
                  where d.v ->> 'kette' = 'funktion_folge' and (d.v ->> 'id') ~ '^funktion_folge:[a-z0-9_]{2,40}:[a-z0-9_]{2,40}$'), '[]'::jsonb));
end;
$$;
revoke all on function public.tagesbericht_netz_lage(timestamptz) from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_lage(timestamptz) to service_role;
