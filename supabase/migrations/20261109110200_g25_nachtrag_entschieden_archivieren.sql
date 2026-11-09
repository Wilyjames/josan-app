-- =============================================================================
--  G25 · UN NACHTRAG DÉCIDÉ S'ARCHIVE, IL NE SE SUPPRIME JAMAIS.
--
--  DÉCISION DE WILFRID (09.11.2026, audit Business, relayée par A, kzwp) :
--  « Nachträge genehmigt/abgerechnet ARCHIVÉS, jamais supprimés ; statut par
--  RPC nachtrag_entscheiden ».
--
--  DÉJÀ EN PLACE (non touché) : le statut se décide au serveur —
--  trg_18_app_state_nachtrag_entscheiden (20261104070000, AUD-D14-001) exige
--  hat_recht('schreiben.nachtrag_entscheiden') pour genehmigt/abgelehnt, pour
--  abgerechnet hors genehmigt, pour un retour de décision et pour le montant
--  décidé. Le PM n'a pas ce droit (Q11, 20261104100200). Le second point de la
--  décision est donc tenu par ce déclencheur ; aucun droit n'est modifié ici.
--
--  CE QUE CE FICHIER POSE : trg_18b_app_state_nachtrag_archiv (BEFORE UPDATE
--  sur state:nachtraege / demo:state:nachtraege). Un Nachtrag dont l'ANCIEN
--  statut est genehmigt ou abgerechnet ne peut plus QUITTER la liste, même
--  annoncé (entfernen) et même avec le droit de décider : il reste, marqué
--  `archiviert` (le client le fait à la suppression du projet,
--  src/modules/projekte/repository.js loeschen). Ni le statut ni le montant
--  d'un Nachtrag archivé ne bougent (trg_18 les garde déjà) ; le drapeau
--  `archiviert` ne se retire pas.
--  Non jugé, comme trg_18 : le service (claims vides, role ≠ authenticated/anon).
--  Une valeur illisible : la garde JSON d'avant décide.
--  Aucune donnée touchée.
--
--  ROLLBACK :
--    drop trigger if exists trg_18b_app_state_nachtrag_archiv on public.app_state;
--    drop function if exists public.app_state_nachtrag_archiv();
-- =============================================================================

create or replace function public.app_state_nachtrag_archiv()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_rolle text;
  v_alt   jsonb;
  v_neu   jsonb;
  v_a     jsonb;
  v_n     jsonb;
begin
  if new.value is not distinct from old.value then return new; end if;
  v_rolle := coalesce(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role', '');
  if v_rolle not in ('authenticated', 'anon') then
    return new;                                   -- le service n'est pas jugé
  end if;
  begin
    v_alt := old.value::jsonb;
    v_neu := new.value::jsonb;
  exception when others then
    return new;
  end;
  if jsonb_typeof(v_alt) <> 'array' then return new; end if;
  if jsonb_typeof(v_neu) <> 'array' then v_neu := '[]'::jsonb; end if;

  for v_a in select e from jsonb_array_elements(v_alt) e
              where jsonb_typeof(e) = 'object' and e ? 'id'
                and (e ->> 'status' in ('genehmigt', 'abgerechnet') or (e -> 'archiviert') = 'true'::jsonb) loop
    select e into v_n from jsonb_array_elements(v_neu) e
     where jsonb_typeof(e) = 'object' and e ->> 'id' = v_a ->> 'id' limit 1;
    if v_n is null then
      raise exception 'nachtrag_archiv_verweigert: Nachtrag % ist entschieden (%) — er wird archiviert, nie gelöscht',
          coalesce(v_a ->> 'nr', v_a ->> 'id'), v_a ->> 'status'
        using errcode = '42501',
              hint = 'G25 (Wilfrid 09.11.2026) : genehmigte und abgerechnete Nachträge werden archiviert, nie gelöscht.';
    end if;
    if (v_a -> 'archiviert') = 'true'::jsonb and (v_n -> 'archiviert') is distinct from 'true'::jsonb then
      raise exception 'nachtrag_archiv_verweigert: Nachtrag % bleibt archiviert', coalesce(v_a ->> 'nr', v_a ->> 'id')
        using errcode = '42501', hint = 'G25 (Wilfrid 09.11.2026).';
    end if;
    v_n := null;
  end loop;
  return new;
end
$function$;
revoke all on function public.app_state_nachtrag_archiv() from public, anon, authenticated;
comment on function public.app_state_nachtrag_archiv() is
  'G25 (Wilfrid 09.11.2026) : un Nachtrag genehmigt/abgerechnet ne quitte jamais state:nachtraege ; il est archivé (archiviert = true), et le reste. Le service n''est pas jugé.';

drop trigger if exists trg_18b_app_state_nachtrag_archiv on public.app_state;
create trigger trg_18b_app_state_nachtrag_archiv
  before update on public.app_state
  for each row
  when (new.key in ('state:nachtraege', 'demo:state:nachtraege'))
  execute function public.app_state_nachtrag_archiv();

-- La sonde des Dokumente rejoue les gardes BEFORE UPDATE de app_state : on la réaligne
-- (trg_18b ici, et trg_05 de G41 / 110100, posée sans ce geste).
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
