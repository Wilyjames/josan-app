-- =============================================================================
-- 20261204200200 · NETZ — LOT T2 (b) : LA SORTE D'UNE DEMANDE REJOINT LA GLOCKE antrag_neu (M10, 04.12 ; clé AUS).
-- BROUILLON M10 — POSÉ PAR M3 SEULEMENT, après son GO.
--
-- POURQUOI. La lage (tagesbericht_netz_lage, 20261129900100) ne transmet d'une Glocke que le TYPE et l'id d'objet. Une
-- Glocke antrag_neu (« antrag:<id>[:<profil>] ») ne dit donc pas la SORTE de la demande : S05 (Krankmeldung → Ersatz), S08
-- (Urlaubsantrag), S09 (Vorschuss) et S10 (Mitarbeitergespräch) portent la marque G1 (`serverPruefbar: false`) et ne
-- produisent rien au serveur, même décidés « ja ».
--
-- G2 (M3 t25p) — POURQUOI PAS UN GROUPE D2 « antrag ». G2 refuse une fonction qui LIRAIT LES DEMANDES : elle toucherait
-- Urlaub et Abwesenheit (la paie). Ce fichier fait le MINIMUM et ne pose AUCUN groupe : une seule fonction, qui ne rend que
-- la SORTE (urlaub, krank, vorschuss, gespraech, sonstige, tausch) des demandes DÉJÀ citées par les Glocken du passage, et
-- rien d'autre. Elle ne découvre aucune demande : sans Glocke, aucune sorte. Elle ne lit dans chaque demande que deux clés,
-- `id` et `typ` — JAMAIS le statut, une date (von, bis), un montant, un nom, un motif, un fichier.
--
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée touchée ; aucun DELETE ; aucune table ; aucun droit sur un objet existant) :
--   tagesbericht_netz_antrag_arten(p_ids text[]) → jsonb { "<id>": "<sorte>" } — service_role seul ; security definer ;
--   search_path ''. p_ids : au plus 500 ids, chacun ^[A-Za-z0-9_.-]{1,80}$ (les autres sont ignorés). Sources : app_state
--   « state:antraege » (une liste) et « state:sonstige_antraege » (.antraege) ; un état illisible = aucune sorte.
--   La fonction edge netz-vorschlaege l'appelle SOUS LA CLÉ avec les ids des Glocken antrag_neu du passage, puis
--   (antragArtAnwenden, netzLauf.js) range la sorte dans la Glocke et prend la DEMANDE pour objet (« antrag:<id> » : une
--   Glocke par profil ne fait plus plusieurs propositions). Le catalogue (drahtKatalog, même clé) retire la marque G1 de
--   S05, S08, S09, S10 et leur donne la sorte attendue (filtre `art` du noyau, M9 L5b).
-- CLÉS (absentes = AUS, à l'octet ; c'est M3 qui allume) : read_from["tagesbericht:netz"] ET ["netz:antrag_art_1204"].
--   Réseau absent → { aus: true } ; clé absente → {} (aucune sorte ; l'edge ne l'appelle pas). AUS : la lage, l'edge et le
--   moteur d'hier — aucune ligne écrite.
-- PAIE ET ARGENT : niveau ≤ 1. netzLauf écrit toujours stufe ≤ 1 (une PROPOSITION ; la Leitung décide) ; au moteur,
--   urlaub_antrag, vorschuss et abwesenheit_ersatz sont classés « paie » (netz_motor_schutz, 20261202000480/000520) : jamais
--   de départ automatique. Aucune table ni fonction de Lohn, Zeitbefund ou Stundenzettel n'est lue.
-- Inverse : supabase/rollback/20261204200200_netz_antrag_art_inverse.sql (JAMAIS JOUÉ D'OFFICE ; refuse 55000 sous la clé).
-- Fiche : docs/schalter/netz-antrag-art-1204.md. Banc : src/lib/zwilling/__tests__/netz-t2-starter-1204-pglite.test.js.
-- =============================================================================

do $t2a$
begin
  if to_regprocedure('public.tagesbericht_netz_an()') is null then
    raise exception '20261204200200 : 20261128900300 (Netz 1c) doit être posée avant' using errcode = 'P0001';
  end if;
end
$t2a$;

create or replace function public.tagesbericht_netz_antrag_arten(p_ids text[])
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_rf jsonb;
  v_ids text[];
  v_a jsonb;
  v_s jsonb;
  v_out jsonb;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  v_rf := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  if jsonb_typeof(v_rf) is distinct from 'object' then v_rf := '{}'::jsonb; end if;
  if coalesce(v_rf ->> 'netz:antrag_art_1204', '') <> 'an' then
    return '{}'::jsonb;
  end if;
  select coalesce(array_agg(distinct x.i), '{}'::text[]) into v_ids
    from (select i from unnest(coalesce(p_ids, '{}'::text[])) u(i) where i ~ '^[A-Za-z0-9_.-]{1,80}$' limit 500) x;
  if cardinality(v_ids) = 0 then return '{}'::jsonb; end if;
  begin
    v_a := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:antraege'), ''), 'null')::jsonb;
  exception when others then
    v_a := 'null'::jsonb;
  end;
  begin
    v_s := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:sonstige_antraege'), ''), 'null')::jsonb;
  exception when others then
    v_s := 'null'::jsonb;
  end;
  if jsonb_typeof(v_a) is distinct from 'array' then v_a := '[]'::jsonb; end if;
  v_s := case when jsonb_typeof(v_s) = 'object' and jsonb_typeof(v_s -> 'antraege') = 'array' then v_s -> 'antraege' else '[]'::jsonb end;
  -- deux clés seulement : id et typ ; une demande citée deux fois (deux sources) : la première sorte connue
  select jsonb_object_agg(f.id, f.typ) into v_out
    from (select distinct on (e.v ->> 'id') e.v ->> 'id' id, e.v ->> 'typ' typ
            from (select v, 1 o from jsonb_array_elements(v_a) a(v) union all select v, 2 o from jsonb_array_elements(v_s) s(v)) e
           where jsonb_typeof(e.v) = 'object'
             and (e.v ->> 'id') = any (v_ids)
             and (e.v ->> 'typ') in ('urlaub', 'krank', 'vorschuss', 'gespraech', 'sonstige', 'tausch')
           order by e.v ->> 'id', e.o) f;
  return coalesce(v_out, '{}'::jsonb);
end;
$$;
revoke all on function public.tagesbericht_netz_antrag_arten(text[]) from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_antrag_arten(text[]) to service_role;
comment on function public.tagesbericht_netz_antrag_arten(text[]) is
  'Netz Lot T2 (b): nur die ART (urlaub, krank, vorschuss, gespraech, sonstige, tausch) der Anträge, die eine Glocke antrag_neu des Laufs nennt — nie Inhalt, Geldwert, Datum, Name. Schalter read_from netz:antrag_art_1204 fehlt = AUS.';
