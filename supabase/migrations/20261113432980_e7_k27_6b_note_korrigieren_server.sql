-- =============================================================================
-- 20261113432980 · train 39 · E7 (audit trains 1–37) — QCM K27.6b du propriétaire
-- (30.10.2026) : « Non, vérifier aussi au serveur ». Reprise de
-- 20261031110900_qcm_k27_6b_note_korrigieren_am_server (jamais posée), sous
-- numéro neuf (A.mig …zslz), SOUS INTERRUPTEUR AUS.
-- =============================================================================
-- LA RÈGLE : sans le droit « sonder.note_korrigieren » (prod : administrator,
--   einsatzleiter, geschaeftsfuehrung, teamleiter), un Notenpunkt déjà stocké
--   dans state:notation.bewertungEreignisse ne disparaît pas et son delta ne
--   change pas, quel que soit le chemin d'écriture (porte MA, Dispo, REST).
--   Un point NOUVEAU reste permis ; les stellungnahmen, le barème, le reste de
--   la ligne restent permis. Refus : 42501, rien n'est écrit.
-- INTERRUPTEUR : app_config.read_from["notation:note_korrigieren_server"] = "an"
--   (lu dans app_config comme app_state_schalter_an, 20261112418580). AUS : le
--   déclencheur rend la ligne telle quelle, comme la prod d'aujourd'hui. Fiche :
--   docs/schalter/notation-note-korrigieren-server.md.
-- Non jugés : le service (claims vides ou role service_role).
-- Fonction NEUVE (absente de la prod, derniere-definition-fonctions-prod.txt) :
--   aucun corps de prod n'est écrasé. REVOKE public, anon, authenticated.
-- Banc : src/__tests__/e7-1113/k27-6b-note-korrigieren-pglite.test.js.
-- ROLLBACK :
--   drop trigger if exists trg_19_app_state_notation_korrektur on public.app_state;
--   drop function if exists public.app_state_notation_korrektur_recht();
-- =============================================================================

create or replace function public.app_state_notation_korrektur_recht()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_alt    jsonb;
  v_neu    jsonb;
  v_alte   jsonb;
  v_neue   jsonb;
  v_weg    integer := 0;
  v_bsp    text;
begin
  if not coalesce((select c.value ->> 'notation:note_korrigieren_server' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return case when tg_op = 'DELETE' then old else new end;   -- AUS : la prod d'aujourd'hui
  end if;
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if coalesce(public.hat_recht('sonder.note_korrigieren'), false) then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if tg_op = 'DELETE' then
    begin v_alt := old.value::jsonb; exception when others then return old; end;
    if jsonb_typeof(v_alt -> 'bewertungEreignisse') = 'array'
       and jsonb_array_length(v_alt -> 'bewertungEreignisse') > 0 then
      raise exception 'Keine Berechtigung — die Noten-Zeile zu löschen nimmt % Notenpunkt(e) weg; dafür braucht es das Recht „Note korrigieren"',
          jsonb_array_length(v_alt -> 'bewertungEreignisse')
        using errcode = '42501', hint = 'Nichts wurde geschrieben.';
    end if;
    return old;
  end if;
  begin v_alt := old.value::jsonb; exception when others then return new; end;  -- alte unlesbar : nichts zu schützen
  v_alte := v_alt -> 'bewertungEreignisse';
  if jsonb_typeof(v_alte) <> 'array' or jsonb_array_length(v_alte) = 0 then return new; end if;
  begin v_neu := new.value::jsonb; exception when others then
    raise exception 'Keine Berechtigung — der neue Noten-Speicher ist nicht lesbar, es wird nichts geschrieben'
      using errcode = '42501';
  end;
  v_neue := case when jsonb_typeof(v_neu -> 'bewertungEreignisse') = 'array'
                 then v_neu -> 'bewertungEreignisse' else '[]'::jsonb end;
  select count(*), min(x.i) into v_weg, v_bsp from (
    select coalesce(e ->> 'id', '') i, coalesce(e -> 'delta', 'null'::jsonb) d
      from jsonb_array_elements(v_alte) e
    except all
    select coalesce(e ->> 'id', '') i, coalesce(e -> 'delta', 'null'::jsonb) d
      from jsonb_array_elements(v_neue) e
  ) x;
  if coalesce(v_weg, 0) > 0 then
    raise exception 'Keine Berechtigung — % Notenpunkt(e) würden verschwinden oder ihr Delta ändern (z. B. %); dafür braucht es das Recht „Note korrigieren"',
        v_weg, coalesce(nullif(v_bsp, ''), 'ohne id')
      using errcode = '42501',
            hint = 'Nichts wurde geschrieben. Ein neuer Punkt darf gebucht werden; einen gespeicherten zurückzunehmen ist eine Korrektur.';
  end if;
  return new;
end $function$;
comment on function public.app_state_notation_korrektur_recht() is
  'E7 432980 · QCM K27.6b (30.10.2026) : « vérifier aussi au serveur », sous read_from[notation:note_korrigieren_server]=an. Ohne das Recht sonder.note_korrigieren darf kein gespeicherter Notenpunkt verschwinden und keines seiner Deltas sich ändern — gemessen am Unterschied alt/neu, für JEDEN Schreibweg. Begründung und Rücknahme-Pforte bleiben am Client (K27.6, grün).';
drop trigger if exists trg_19_app_state_notation_korrektur on public.app_state;
create trigger trg_19_app_state_notation_korrektur
  before update or delete on public.app_state
  for each row
  when (old.key in ('state:notation', 'demo:state:notation'))
  execute function public.app_state_notation_korrektur_recht();
revoke all on function public.app_state_notation_korrektur_recht() from public, anon, authenticated;

-- REVOKE déjà ci-dessus (public, anon, authenticated) : seul le déclencheur l'appelle.

-- La sonde de dokumente_wache_probe suit les déclencheurs BEFORE UPDATE d'app_state (jumeau probe_trg_19*), comme 432270.
do $do$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$do$;
