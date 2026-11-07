-- =============================================================================
-- LAUF 4 · lohn-droits · L-D2 (audit paie 06.11.2026, volet droits D2, Bloquant)
-- À POSER AVANT LA PREMIÈRE CLÔTURE BAUSTELLE.
-- Le miroir kvs_monatsabschluss copie l'entrée KV ENTIÈRE dans
-- monatsabschluesse.daten (brut, Auszahlung de chacun), et la ligne se lit par
-- abschluss.select (EL, TL, LN, QM, Statistiker…). La clé KV, elle, réserve les
-- EUR par personne à lohn.betraege_lesen (master, chefin, lohn).
-- CORRECTIF : `daten` ne porte plus aucun EUR par personne. Un trigger BEFORE
-- INSERT OR UPDATE retire, quel que soit l'écrivain (miroir, angleichen, main) :
--   schnappschuss.lohn.jeMitarbeiter[].{brutto, abzuege, auszahlung,
--   azkEinbehalten, ausgleich} et schnappschuss.bereitsAusgezahlt.jeMitarbeiter.
-- Le reste (statut, dates, heures par personne, totaux — abschluss.summen_lesen
-- est tenu par tous les rôles de abschluss.select) ne change pas.
-- Pourquoi pas une colonne refusée : Supabase (et le décor PGlite) re-donnent
-- `select on all tables` à authenticated ; un revoke de colonne ne tient pas.
-- Pourquoi pas une policy plus étroite : baustelle_lohnmonate_gesperrt
-- (SECURITY INVOKER) lit le statut des lignes pour la cascade Baustelle.
-- L'entrée ENTIÈRE se lit, pour lohn.betraege_lesen seulement, par la clé KV
-- et par monatsabschluss_kv_eintraege (policy app_state_lesbar). Aucun code
-- client ne lit monatsabschluesse.daten (grep src, 07.11). Parité inchangée
-- (kvs_monatsabschluss_paritaet ne compare pas daten).
-- ROLLBACK : drop trigger trg_05_monatsabschluesse_ohne_personen on public.monatsabschluesse;
--            drop function public.monatsabschluesse_ohne_personen_trg();
--            drop function public.monatsabschluss_ohne_personen(jsonb);
--            puis rejouer public.kvs_monatsabschluss('{}', value, version, key) en service_role.
-- =============================================================================
create or replace function public.monatsabschluss_ohne_personen(p jsonb)
returns jsonb
language sql
immutable
set search_path to 'public', 'pg_temp'
as $$
  select case
    when coalesce(jsonb_typeof(p), '') <> 'object' or coalesce(jsonb_typeof(p -> 'schnappschuss'), '') <> 'object' then p
    else jsonb_set(p, '{schnappschuss}',
      (case when coalesce(jsonb_typeof(p -> 'schnappschuss' -> 'lohn' -> 'jeMitarbeiter'), '') = 'array'
            then jsonb_set(p -> 'schnappschuss', '{lohn,jeMitarbeiter}',
                   coalesce((select jsonb_agg(case when jsonb_typeof(x) = 'object'
                                                   then x - 'brutto' - 'abzuege' - 'auszahlung' - 'azkEinbehalten' - 'ausgleich'
                                                   else x end order by i)
                               from jsonb_array_elements(p -> 'schnappschuss' -> 'lohn' -> 'jeMitarbeiter') with ordinality t(x, i)),
                            '[]'::jsonb))
            else p -> 'schnappschuss' end)
      #- '{bereitsAusgezahlt,jeMitarbeiter}')
  end;
$$;
revoke all on function public.monatsabschluss_ohne_personen(jsonb) from public, anon;
grant execute on function public.monatsabschluss_ohne_personen(jsonb) to authenticated, service_role;
comment on function public.monatsabschluss_ohne_personen(jsonb) is
  'LAUF4 lohn-droits L-D2 : une entrée de state:monatsabschluss sans EUR par personne (pour monatsabschluesse.daten).';

create or replace function public.monatsabschluesse_ohne_personen_trg()
returns trigger
language plpgsql
set search_path to 'public', 'pg_temp'
as $$
begin
  if new.daten is not null then new.daten := public.monatsabschluss_ohne_personen(new.daten); end if;
  return new;
end;
$$;
revoke all on function public.monatsabschluesse_ohne_personen_trg() from public, anon, authenticated;

drop trigger if exists trg_05_monatsabschluesse_ohne_personen on public.monatsabschluesse;
create trigger trg_05_monatsabschluesse_ohne_personen
  before insert or update on public.monatsabschluesse
  for each row execute function public.monatsabschluesse_ohne_personen_trg();

-- les lignes déjà écrites (en prod : aucun mois clos au 06.11, audit 6 l. 237)
update public.monatsabschluesse
   set daten = public.monatsabschluss_ohne_personen(daten)
 where daten is not null and daten is distinct from public.monatsabschluss_ohne_personen(daten);
