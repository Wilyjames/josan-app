-- ============================================================
--  K-R6 (compte 3, 19.12.2026) — V2 · UN SEUL EXÉCUTEUR, AUCUNE EXÉCUTION SANS DÉCISION STOCKÉE (concept 14.1-14.3 ;
--  LISTE-RESTE-V2 R6 ; étude-2 E2-038, E2-120, E2-141). Clé concept:v2_ein_ausfuehrer_1219 (AUS par défaut).
--  ÉCRITE SEULEMENT — jamais appliquée par le compte 3 (COORD2 la pose au déploiement). Inverse :
--  supabase/rollback/20261219683100_v2_ein_ausfuehrer_1219_inverse.sql.
--
--  L'exécuteur de la V2 est celui de la Vernetzung : un dossier décide en posant un ordre de zwilling_auftraege avec la clé
--  « v2dossier:<id du dossier>:<id de l'option> » (src/modules/v2/dossier/speicher.js), puis zwilling_entscheidung_entscheiden
--  note qui, quand, quoi. Ici, la garde dans l'autre sens : clé AN, AUCUN ordre « v2dossier:… » n'est inséré si le dossier
--  n'est pas STOCKÉ (zwilling_entscheidungen, phase « gespeichert ») ET si l'option n'y figure pas. Une option déjà décidée
--  avec exactement cette clé reste admise (réessai : la porte rend l'ordre existant avant même d'insérer).
--  Clé AUS (absente, ≠ « an ») : le déclencheur ne fait rien → comportement d'avant, à l'octet.
--  Aucune table, aucune donnée, aucune paie : un déclencheur BEFORE INSERT et deux fonctions.
-- ============================================================

create or replace function public.v2_ein_ausfuehrer_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select (c.value ->> 'concept:v2_ein_ausfuehrer_1219') = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.v2_ein_ausfuehrer_an() from public, anon, authenticated;
comment on function public.v2_ein_ausfuehrer_an() is 'K-R6 (19.12.2026) : clé concept:v2_ein_ausfuehrer_1219 (AUS par défaut).';

create or replace function public.v2_auftrag_braucht_entscheidung()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_rest text;
  v_id   text;
  v_opt  text;
  e      public.zwilling_entscheidungen;
begin
  if new.schluessel is null or new.schluessel not like 'v2dossier:%' then return new; end if;
  if not public.v2_ein_ausfuehrer_an() then return new; end if;
  v_rest := substr(new.schluessel, char_length('v2dossier:') + 1);
  v_id := split_part(v_rest, ':', 1);
  v_opt := substr(v_rest, char_length(v_id) + 2);
  if v_id !~ '^ent-[0-9a-f]{16}$' or btrim(coalesce(v_opt, '')) = '' then
    raise exception 'Keine gespeicherte Entscheidung' using errcode = '23514';
  end if;
  select * into e from public.zwilling_entscheidungen where id = v_id;
  if not found then raise exception 'Keine gespeicherte Entscheidung' using errcode = '23514'; end if;
  if not exists (select 1 from jsonb_array_elements(e.optionen) o where o ->> 'id' = v_opt) then
    raise exception 'Option nicht im gespeicherten Dossier' using errcode = '23514';
  end if;
  if e.phase = 'gespeichert' then return new; end if;
  if e.phase = 'entschieden' and e.auftrag_schluessel = new.schluessel then return new; end if;
  raise exception 'Entscheidung nicht offen' using errcode = '23514';
end;
$$;
revoke all on function public.v2_auftrag_braucht_entscheidung() from public, anon, authenticated;
comment on function public.v2_auftrag_braucht_entscheidung() is 'K-R6 (19.12.2026) : aucun ordre v2dossier:… sans dossier stocké (clé concept:v2_ein_ausfuehrer_1219).';

drop trigger if exists v2_auftrag_braucht_entscheidung on public.zwilling_auftraege;
create trigger v2_auftrag_braucht_entscheidung
  before insert on public.zwilling_auftraege
  for each row execute function public.v2_auftrag_braucht_entscheidung();
