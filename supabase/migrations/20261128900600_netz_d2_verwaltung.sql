-- =============================================================================
-- 20261128900600 · NETZ D2 — groupe 3 — VERWALTUNG : Austritt (décision D2 de M3, 28.11, bus 20261128T202721Z-M3-M9-ents).
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO.
--
-- UNE fonction de lecture, tagesbericht_netz_ereignisse_verwaltung(), service_role seul ; la fonction edge
-- netz-vorschlaege l'appelle à chaque passage (absente = ignorée). Elle rend des faits { typ, objekt } : type
-- technique et id d'objet, rien d'autre.
-- Source : le journal des cascades, app_state « state:kaskade_journal » (une liste) : une intention d'art
--   « mitarbeiter_entfernt » (le geste Austritt, modules/verwaltung/repository.js) — lus : art, ziele, begonnenAm.
--   JAMAIS lu : wer, drole, grund, details (le nom), le registre app:stammdaten (il porte la paie).
--   verwaltung:austritt  intention commencée dans les 30 derniers jours ; objekt = l'id du compte (ziele[]) → S13
--                        propose « austritt » (Schutz person : stufe ≤ 1, la GF décide).
-- Limite dite : si la porte des lignes (u3, kaskade_journal) range le journal hors du blob, ce lecteur ne voit
--   que le blob ; aucune proposition plutôt qu'une fausse.
-- CLÉS (absentes = AUS ; c'est M3 qui allume) : read_from["tagesbericht:netz"] ET ["tagesbericht:netz_austritt"].
-- Aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel. Rejouable ; aucune donnée
-- touchée ; aucun DELETE ; aucune table neuve ; aucun droit hors de cette fonction.
-- Inverse : supabase/rollback/20261128900600_netz_d2_verwaltung_inverse.sql. Banc : src/lib/zwilling/__tests__/netz-d2-gruppen-pglite.test.js.
-- =============================================================================

do $d2$
begin
  if to_regprocedure('public.tagesbericht_netz_an()') is null then
    raise exception '20261128900600 : 20261128900300 (Netz 1c) doit être posée avant' using errcode = 'P0001';
  end if;
end
$d2$;

create or replace function public.tagesbericht_netz_ereignisse_verwaltung()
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
  if coalesce(v_rf ->> 'tagesbericht:netz_austritt', '') <> 'an' then
    return '[]'::jsonb;
  end if;
  begin
    v_quelle := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:kaskade_journal'), ''), 'null')::jsonb;
  exception when others then
    v_quelle := 'null'::jsonb;
  end;
  if jsonb_typeof(v_quelle) is distinct from 'array' then return '[]'::jsonb; end if;
  select jsonb_agg(jsonb_build_object('typ', f.typ, 'objekt', f.objekt) order by f.objekt) into v_out
    from (select distinct 'verwaltung:austritt' typ, z.z objekt
            from jsonb_array_elements(v_quelle) e(v)
            cross join lateral jsonb_array_elements_text(case when jsonb_typeof(e.v -> 'ziele') = 'array' then e.v -> 'ziele' else '[]'::jsonb end) z(z)
           where jsonb_typeof(e.v) = 'object' and e.v ->> 'art' = 'mitarbeiter_entfernt'
             and left(coalesce(e.v ->> 'begonnenAm', ''), 10) ~ '^\d{4}-\d{2}-\d{2}$'
             and left(e.v ->> 'begonnenAm', 10)::date between v_heute - 30 and v_heute
             and z.z ~ '^[A-Za-z0-9_.-]{1,80}$') f;
  return coalesce(v_out, '[]'::jsonb);
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_verwaltung() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_verwaltung() to service_role;
comment on function public.tagesbericht_netz_ereignisse_verwaltung() is
  'Netz D2 (Verwaltung): Fakt Austritt als { typ, objekt } (nur Konto-Id aus dem Kaskaden-Journal). Schalter read_from tagesbericht:netz_austritt fehlt = AUS.';
