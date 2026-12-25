-- =============================================================================
-- 20261224019700_tueren_nur_neues_1225 · FONCTIONS-1 (25.12.2026, COORD : « le premier jour ne prend pas de vieux cas »)
-- CONSTAT : les portes de vernetzung:alle_tueren_1225 trouvent, au premier passage, TOUT ce qui est ouvert depuis des semaines (40 ordres au banc) et l'annoncent d'un coup.
-- ICI : à la première lecture d'un compte, ce qu'il voit déjà pour un geste est noté comme « ancien », par son seul numéro (une empreinte, sans nom).
--   Les passages suivants ne prennent que le reste : ce qui est né après. Un numéro ancien pour un compte l'est pour tous.
--   zwilling_tueren_anfang(geste, numéros) → les numéros anciens parmi ceux demandés. Première lecture : tous.
-- MÊMES PORTES que zwilling_auftrag_anlegen : exécuteurs allumés, compte du bureau (zwilling_regler_garde). Clé éteinte : refus, donc aucun ordre.
-- ÉTEINDRE PUIS RALLUMER : ce qui était noté reste ; pour repartir de zéro, vider les deux tables.
-- INVERSE : supabase/rollback/20261224019700_tueren_nur_neues_1225_inverse.sql · BANC : src/__tests__/alle-tueren-1225/nur-neues-pglite.test.js
-- =============================================================================
create table if not exists public.zwilling_tueren_anfang (
  konto uuid not null, geste text not null check (length(geste) between 1 and 200), am timestamptz not null default now(), primary key (konto, geste));
create table if not exists public.zwilling_tueren_alt (
  geste text not null, schluessel text not null check (length(schluessel) between 1 and 300), am timestamptz not null default now(), primary key (geste, schluessel));
comment on table public.zwilling_tueren_anfang is 'FONCTIONS-1 (25.12.2026) : wann ein Konto die Funde einer Tür des Zwillings zum ersten Mal gelesen hat.';
comment on table public.zwilling_tueren_alt is 'FONCTIONS-1 (25.12.2026) : Funde, die beim ersten Lesen schon da waren (nur Abdrücke). Der Zwilling nimmt sie nicht.';
alter table public.zwilling_tueren_anfang enable row level security;
alter table public.zwilling_tueren_alt enable row level security;
revoke all on table public.zwilling_tueren_anfang, public.zwilling_tueren_alt from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  select t, 'system', b, null, 0 from (values
    ('zwilling_tueren_anfang', 'FONCTIONS-1 (25.12) : erster Blick eines Kontos je Tür des Zwillings, ohne Inhalt.'),
    ('zwilling_tueren_alt', 'FONCTIONS-1 (25.12) : Abdrücke der Funde, die beim Einschalten schon da waren.')
  ) v(t, b)
  on conflict (tabelle) do nothing;
end $kl$;

create or replace function public.zwilling_tueren_anfang(p_geste text, p_schluessel text[])
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_neu int;
begin
  if not coalesce((select c.value ->> 'vernetzung:alle_tueren_1225' = 'an' from public.app_config c where c.key = 'read_from'), false)
     or not public.vernetzung_ausfuehrer_an() then raise exception 'Türen sind aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  if auth.uid() is null or coalesce(btrim(p_geste), '') = '' or length(p_geste) > 200 or coalesce(cardinality(p_schluessel), 0) > 5000 then raise exception 'Angaben ungültig' using errcode = '22023'; end if;
  insert into public.zwilling_tueren_anfang (konto, geste) values (auth.uid(), p_geste) on conflict do nothing;
  get diagnostics v_neu = row_count;
  if v_neu > 0 then   -- was schon einen Auftrag hat, ist kein alter Fund : es geht seinen Weg weiter
    insert into public.zwilling_tueren_alt (geste, schluessel)
    select p_geste, k.s from (select distinct s from unnest(coalesce(p_schluessel, '{}'::text[])) s where length(s) between 1 and 300) k
     where not exists (select 1 from public.zwilling_auftraege a where a.schluessel = k.s)
    on conflict do nothing;
  end if;
  return coalesce((select jsonb_agg(t.schluessel) from public.zwilling_tueren_alt t where t.geste = p_geste and t.schluessel = any (p_schluessel)), '[]'::jsonb);
end;
$$;
revoke all on function public.zwilling_tueren_anfang(text, text[]) from public, anon;
grant execute on function public.zwilling_tueren_anfang(text, text[]) to authenticated;
comment on function public.zwilling_tueren_anfang(text, text[]) is 'FONCTIONS-1 (25.12.2026) : welche Funde schon vor dem Einschalten da waren ; nur Büro.';
