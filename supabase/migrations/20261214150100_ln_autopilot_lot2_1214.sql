-- =============================================================================
-- 20261214150100 · Z1 / AUTO-LN (14.12.2026) — LOT 2 DU LN-AUTOPILOT : DEUX ACTIONS DE PLUS AU REGISTRE.
-- Clés : autopilot:ln_1214 + zwilling:autopilot_1214 (les deux « an », sinon 55000 comme au lot 1, rien lu ni écrit).
-- =============================================================================
-- CE QUE POSE CETTE MIGRATION (additive ; AUCUN DELETE, AUCUNE ligne effacée ; aucune fonction existante d'avant le
-- 14.12 redéfinie — seulement ln_autopilot_art, posée par 20261214150000, même signature) :
--  ① l'art « nachtrag_aus_mehrleistung » (katalog 4a6424522d, réversible → tout de suite) : une Mehrleistung gemeldet
--     (pas 1a du Kasten) devient un Nachtrag « erfasst » SANS montant (le montant reste le geste du Projektmanager),
--     par la porte du bouton « Als Nachtrag erfassen » (projekteRepository.nachtragErfassen, clientRequestId « ml:<id> » :
--     rejoué, il retrouve SON Nachtrag — jamais deux). Réversible : le Nachtrag erfasst se storniert/modifie.
--     La contrainte de la colonne art est ÉLARGIE (la liste du lot 1 + la nouvelle) : aucune ligne n'en sort.
--  ② « versand_nachholen » (7fa320b8b6, art déjà au lot 1) se branche dans l'edge ln-mail ; pour qu'un « Jetzt senden »
--     humain ferme l'action en attente : ln_autopilot_entfallen_schluessel(art, schluessel, grund) (même droit, même
--     effet que ln_autopilot_entfallen : la ligne vorgemerkt → entfallen, cloche retirée ; rien d'autre).
-- PAIE : rien. CLÉS INTERDITES : aucune lue. INVERSE : supabase/rollback/20261214150100_ln_autopilot_lot2_1214_inverse.sql
-- BANC : src/modules/ln/autopilot1214/__tests__/ln-autopilot-1214-pglite.test.js (§ lot 2)
-- =============================================================================

alter table public.ln_autopilot_vorgaenge drop constraint if exists ln_autopilot_vorgaenge_art_check;
alter table public.ln_autopilot_vorgaenge add constraint ln_autopilot_vorgaenge_art_check
  check (art in ('anfrage_erstanforderung', 'anfrage_erinnerung', 'versand_nachholen', 'nachtrag_aus_mehrleistung'));

create or replace function public.ln_autopilot_art(p_art text)
returns jsonb language sql immutable set search_path = '' as $$
  select case p_art
    when 'anfrage_erstanforderung'   then '{"katalog_id": "ba5bb34441", "sofort": true}'::jsonb
    when 'anfrage_erinnerung'        then '{"katalog_id": "790a060994", "sofort": false}'::jsonb
    when 'versand_nachholen'         then '{"katalog_id": "7fa320b8b6", "sofort": false}'::jsonb
    when 'nachtrag_aus_mehrleistung' then '{"katalog_id": "4a6424522d", "sofort": true}'::jsonb
  end;
$$;
revoke all on function public.ln_autopilot_art(text) from public, anon, authenticated, service_role;

create or replace function public.ln_autopilot_entfallen_schluessel(p_art text, p_schluessel text, p_grund text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare v_id bigint;
begin
  if not public.ln_autopilot_1214_an() then
    raise exception 'LN-Autopilot ist nicht eingeschaltet' using errcode = '55000';
  end if;
  if not public.ln_autopilot_darf() then
    raise exception 'Keine Berechtigung für den LN-Autopiloten' using errcode = '42501';
  end if;
  select x.id into v_id from public.ln_autopilot_vorgaenge x
   where x.art = p_art and x.schluessel = p_schluessel and x.stand = 'vorgemerkt';
  if v_id is null then return jsonb_build_object('ok', false); end if;
  return public.ln_autopilot_entfallen(v_id, p_grund);
end;
$$;
revoke all on function public.ln_autopilot_entfallen_schluessel(text, text, text) from public, anon;
grant execute on function public.ln_autopilot_entfallen_schluessel(text, text, text) to authenticated, service_role;
