-- ============================================================
--  T24 · 12.11.2026 — notify : UN appel pour N destinataires.
--
--  Avant : la fonction edge `notify` appelait notification_upsert (ou
--  notification_upsert_geplant) UNE FOIS PAR DESTINATAIRE — `ma:*` = toute la
--  maison = N allers-retours. Cette porte reçoit la liste et joue, ligne à
--  ligne, EXACTEMENT la même fonction qu'avant : aucune règle d'écriture ne
--  change (clé (empfaenger_id, quelle_id), coupe 160, réémission à l'identique
--  sans effet, sichtbar_ab). Chaque ligne a son propre sous-bloc : un refus est
--  COMPTÉ, il ne fait pas tomber les autres (S-EDGE-06 : la réponse le dit).
--
--  `p_quelle_ids` est une liste parallèle à `p_empfaenger` : la clé d'un avis
--  peut différer d'un destinataire à l'autre (clé déterministe T24, fenêtre
--  précédente déjà posée chez l'un, pas chez l'autre). NULL = sans clé.
--
--  Aucune table, aucun droit client : service_role seul (comme
--  notification_upsert). Aucun DELETE.
--  Retour : {"geschrieben": n, "fehlgeschlagen": m, "erster_fehler": "…"}.
--  Absente (migration non posée) : notify retombe sur ses vagues.
--  Retour arrière : drop function public.notification_upsert_gruppe(uuid[], text[], text, public.notification_prioritaet, text, text, jsonb, uuid, timestamptz);
--  Banc : src/__tests__/t24/t24-notify-gruppe-rejeu-pglite.test.js
-- ============================================================

create or replace function public.notification_upsert_gruppe(
  p_empfaenger  uuid[],
  p_quelle_ids  text[],
  p_typ         text,
  p_prioritaet  public.notification_prioritaet,
  p_titel       text,
  p_text        text default null,
  p_ziel        jsonb default null,
  p_absender    uuid default null,
  p_sichtbar_ab timestamptz default null
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  i int;
  v_n int := 0;
  v_f int := 0;
  v_fehler text := null;
begin
  if coalesce(array_length(p_empfaenger, 1), 0) > 5000 then
    raise exception 'notification_upsert_gruppe: zu viele Empfänger';
  end if;
  for i in 1 .. coalesce(array_length(p_empfaenger, 1), 0) loop
    begin
      if p_sichtbar_ab is not null then
        perform public.notification_upsert_geplant(p_empfaenger[i], p_typ, p_prioritaet, p_titel, p_text, p_ziel,
                                                   p_quelle_ids[i], p_absender, p_sichtbar_ab);
      else
        perform public.notification_upsert(p_empfaenger[i], p_typ, p_prioritaet, p_titel, p_text, p_ziel,
                                           p_quelle_ids[i], p_absender, false);
      end if;
      v_n := v_n + 1;
    exception when others then
      v_f := v_f + 1;
      if v_fehler is null then v_fehler := left(sqlerrm, 300); end if;
    end;
  end loop;
  return jsonb_build_object('geschrieben', v_n, 'fehlgeschlagen', v_f, 'erster_fehler', v_fehler);
end $$;

revoke execute on function public.notification_upsert_gruppe(uuid[], text[], text, public.notification_prioritaet, text, text, jsonb, uuid, timestamptz) from public, anon, authenticated;
grant execute on function public.notification_upsert_gruppe(uuid[], text[], text, public.notification_prioritaet, text, text, jsonb, uuid, timestamptz) to service_role;

comment on function public.notification_upsert_gruppe(uuid[], text[], text, public.notification_prioritaet, text, text, jsonb, uuid, timestamptz) is
  'T24 (12.11.2026) : notify écrit tous ses destinataires en UN appel ; joue notification_upsert(_geplant) ligne à ligne, refus comptés.';
