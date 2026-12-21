-- =============================================================================
-- T49 (12.11.2026, M1.ba-14) — state:sakrakanal : RETIRER un message envoyé,
-- et seulement SON message. DERRIÈRE INTERRUPTEUR (AUS par défaut).
--
-- La porte cliente `kanalRepository.zuruecknehmen` (src/modules/ln) pose sur un
-- message la marque `zurueckgenommen` ({ am, von }) ; le message reste au
-- magasin (on archive, rien n'est effacé), l'écran lit « Nachricht
-- zurückgenommen ». La RLS d'écriture de la clé ne voit que la clé entière :
-- tout membre qui écrit le canal pourrait poser (ou ôter) la marque sur le
-- message d'un autre. Ce déclencheur l'en empêche.
--
-- Règle (session connectée, interrupteur EIN) : pour chaque message dont la
-- marque `zurueckgenommen` change (posée, changée ou ôtée), l'auteur du message
-- — son `vonId` tel qu'il était AVANT l'écriture — doit être la session :
--   · `mitarbeiter.source_key` du compte (profiles.mitarbeiter_uuid) ;
--   · ou `drole:<rôle>` pour un des rôles du compte (drole, droles) — la forme
--     que l'écran du LN-Management donne à `vonId` (ln/hooks.js, useSakraKanal).
-- Sinon : 42501. Les autres champs ne sont pas jugés ici (RLS et gardes de la
-- maison inchangées). Le serveur (aucun utilisateur) n'est pas jugé.
--
-- INTERRUPTEUR read_from."komm:zuruecknehmen" = 'an' (absent = AUS = le
-- comportement d'aujourd'hui, mot pour mot). Aucun droit retiré : la marque
-- n'existe pas avant T49. Runbook : docs/schalter/komm-zuruecknehmen.md.
-- Idempotente. Aucune donnée touchée.
-- =============================================================================
create or replace function public.app_state_sakrakanal_zurueck_nur_autor()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid  uuid := auth.uid();
  v_ich  text[];
  v_alt  jsonb;
  v_neu  jsonb;
  v_altk jsonb;
  v_m    jsonb;
  v_o    jsonb;
  v_von  text;
begin
  if v_uid is null then return new; end if;                       -- le serveur
  if coalesce((select c.value ->> 'komm:zuruecknehmen' from public.app_config c
                where c.key = 'read_from'), '') <> 'an' then
    return new;                                                    -- AUS
  end if;
  if new.value is not distinct from old.value then return new; end if;
  begin
    v_alt := coalesce(nullif(btrim(old.value), ''), '{}')::jsonb;
    v_neu := coalesce(nullif(btrim(new.value), ''), '{}')::jsonb;
  exception when others then
    return new;                                                    -- forme inattendue : les autres gardes jugent
  end;
  if jsonb_typeof(v_alt) <> 'object' or jsonb_typeof(v_neu) <> 'object' then return new; end if;
  if jsonb_typeof(v_neu -> 'messages') is distinct from 'array' then return new; end if;
  -- les messages d'avant, par id
  select coalesce(jsonb_object_agg(x ->> 'id', x), '{}'::jsonb) into v_altk
    from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'messages') = 'array' then v_alt -> 'messages' else '[]'::jsonb end) x
   where x ->> 'id' is not null;
  for v_m in select x from jsonb_array_elements(v_neu -> 'messages') x loop
    v_o := v_altk -> (v_m ->> 'id');
    if (v_m -> 'zurueckgenommen') is not distinct from (v_o -> 'zurueckgenommen') then continue; end if;
    if v_ich is null then
      select coalesce(array_agg(distinct k), '{}'::text[]) into v_ich from (
        select m.source_key as k from public.profiles p join public.mitarbeiter m on m.id = p.mitarbeiter_uuid
         where p.id = v_uid and m.source_key is not null and m.source_key <> ''
        union all
        select 'drole:' || d from public.profiles p, unnest(array[p.drole] || coalesce(p.droles, '{}')) as t(d)
         where p.id = v_uid and d is not null and d <> ''
      ) s;
    end if;
    v_von := coalesce(v_o ->> 'vonId', v_m ->> 'vonId');           -- l'auteur d'AVANT : réécrire vonId ne fait pas un auteur
    if v_von is null or not (v_von = any(v_ich)) then
      raise exception 'Keine Berechtigung — nur wer die Nachricht geschrieben hat, kann sie zurücknehmen'
        using errcode = '42501';
    end if;
  end loop;
  return new;
end $$;
revoke all on function public.app_state_sakrakanal_zurueck_nur_autor() from public, anon, authenticated;

drop trigger if exists trg_17_sakrakanal_zurueck_nur_autor on public.app_state;
create trigger trg_17_sakrakanal_zurueck_nur_autor before update on public.app_state
  for each row when (new.key = 'state:sakrakanal')
  execute function public.app_state_sakrakanal_zurueck_nur_autor();

-- La sonde des Dokumente rejoue les gardes BEFORE UPDATE de app_state : on la réaligne
-- (motif de la maison, 20261109110200 / 20261111111500).
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
