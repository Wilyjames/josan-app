-- =============================================================================
-- R3.5.2 · 28.10.2026 — NOTBREMSE : state:dokumente NE PERD JAMAIS UNE FICHE
-- PAR UNE ÉCRITURE ENTIÈRE.
-- =============================================================================
-- Vorfall Prod 28.10.2026 10:49:49Z : une session Disposition (3.4) a réécrit
-- state:dokumente ENTIÈRE avec 451 fiches au lieu de 578 (dérivation planFolger,
-- « Checkliste aus dem aktuellen Wochenplan abgeleitet ») ; le miroir
-- ausgangsdokumente a suivi. Le Inhaber n'a rien supprimé. La garde des
-- Teilrechte (trg_16) ne protège pas : pour master/administrator, retirer une
-- fiche est permis.
--
-- LA RÈGLE. Une fiche ne quitte jamais la liste : le cycle de vie d'un document
-- passe par son état (archiviert, ersetzt …), pas par son retrait. Donc toute
-- écriture d'un client (claims role authenticated/anon) qui laisse tomber un id
-- présent dans l'ancienne liste est REFUSÉE (SQLSTATE P0001, message
-- « dokumente_schrumpfen_verboten »), pour TOUTES les rôles. Le refus annule
-- l'instruction : le miroir (trg_95, APRÈS) n'est jamais appelé.
--   · dokument_setzen (une fiche nommée, liste bâtie côté serveur) : raccourci,
--     reconnu par l'empreinte md5 posée par la fonction (même preuve que le
--     miroir, 20261029160410) — aucun coût ;
--   · tout autre chemin (PATCH entier, repli sur collision, file hors ligne,
--     réécriture de la garde MA) : différence des ids, ancienne − nouvelle.
--   · rôle de service / migrations / bancs sans claims : non concernés.
--   · sortie explicite : set_config('josan.dokumente_schrumpfen_erlaubt','ja',true)
--     dans une fonction serveur dédiée (EXT-19), jamais depuis le client.
-- Nom trg_19 : APRÈS trg_15 (garde MA, qui reconstruit la liste entière) et
-- trg_16/17/18, AVANT les déclencheurs APRÈS (trg_95, trg_96, trg_97).
-- Rejouable. ROLLBACK : drop trigger trg_19_app_state_dokumente_notbremse on
-- public.app_state; drop function public.app_state_dokumente_notbremse();
-- =============================================================================

create or replace function public.app_state_dokumente_notbremse()
returns trigger
language plpgsql
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_rolle text;
  v_fehlt int;
  v_bsp   text;
begin
  if new.value is not distinct from old.value then
    return new;
  end if;
  v_rolle := coalesce(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role', '');
  if v_rolle not in ('authenticated', 'anon') then
    return new;
  end if;
  if coalesce(current_setting('josan.dokumente_schrumpfen_erlaubt', true), '') = 'ja' then
    return new;
  end if;
  -- dokument_setzen : la liste écrite est celle que la fonction a bâtie (une fiche remplacée ou ajoutée)
  if nullif(current_setting('josan.dokument_teil_md5', true), '') is not null
     and md5(new.value) = current_setting('josan.dokument_teil_md5', true) then
    return new;
  end if;
  if old.value is null or json_typeof(old.value::json) <> 'array' then
    return new;
  end if;
  if new.value is null or json_typeof(new.value::json) <> 'array' then
    raise exception 'dokumente_schrumpfen_verboten: state:dokumente ist keine Liste mehr (Notbremse 28.10.2026)'
      using errcode = 'P0001', hint = 'Neu laden; nichts wurde geschrieben.';
  end if;
  select count(*), min(i) into v_fehlt, v_bsp
    from (select e ->> 'id' i from json_array_elements(old.value::json) e
          except
          select e ->> 'id' from json_array_elements(new.value::json) e) x
   where i is not null;
  if v_fehlt > 0 then
    raise exception 'dokumente_schrumpfen_verboten: % Fiche(s) fehlen in der neuen Liste (z. B. %) (Notbremse 28.10.2026)', v_fehlt, v_bsp
      using errcode = 'P0001', hint = 'Neu laden; nichts wurde geschrieben.';
  end if;
  return new;
end
$function$;

drop trigger if exists trg_19_app_state_dokumente_notbremse on public.app_state;
create trigger trg_19_app_state_dokumente_notbremse
  before update on public.app_state
  for each row
  when (old.key in ('state:dokumente', 'demo:state:dokumente'))
  execute function public.app_state_dokumente_notbremse();

-- A01 : une fonction trigger n'est jamais exécutable par les rôles du client.
revoke execute on function public.app_state_dokumente_notbremse() from public, anon, authenticated;
