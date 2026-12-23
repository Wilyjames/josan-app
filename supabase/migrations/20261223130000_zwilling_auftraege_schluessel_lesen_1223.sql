-- =============================================================================
-- AUFTRÄGE DES ZWILLINGS (COORD2, 23.12.2026) — QUELS ORDRES EXISTENT DÉJÀ, EN UNE LECTURE.
-- Chef : « l'application est devenue très lente … le serveur ne suit pas ». Mesuré en production : chaque passage des déclencheurs
-- (lib/vernetzung/lauf.js, toutes les 5 min dans chaque session du bureau, et à l'ouverture de « Mein Zwilling ») appelait
-- zwilling_auftrag_anlegen une fois par fait, 218 fois de suite, pour des ordres déjà là (18 181 appels en six jours).
--   · zwilling_auftraege_schluessel_lesen(clés) : parmi ces clés, celles qui ont déjà leur ordre, avec son état. Lecture seule.
--     Le brouillon n'est rendu que pour un ordre qui attend un Ja : le client compare la version (fix:v2_ja_veraltet_1220).
--   · Mêmes portes que zwilling_auftrag_anlegen : exécuteurs allumés, compte du bureau (zwilling_regler_garde). Aucun droit de plus.
-- Inverse : supabase/rollback/20261223130000_zwilling_auftraege_schluessel_lesen_1223_inverse.sql
-- =============================================================================
create or replace function public.zwilling_auftraege_schluessel_lesen(p_schluessel text[])
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  if coalesce(cardinality(p_schluessel), 0) > 1000 then raise exception 'Zu viele Schlüssel' using errcode = '22023'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'schluessel', a.schluessel, 'status', a.status, 'stufe', a.stufe)
                                    || case when a.status = 'wartet_ja' then jsonb_build_object('entwurf', a.entwurf) else '{}'::jsonb end)
                     from public.zwilling_auftraege a where a.schluessel = any (p_schluessel)), '[]'::jsonb);
end;
$$;
revoke all on function public.zwilling_auftraege_schluessel_lesen(text[]) from public, anon;
grant execute on function public.zwilling_auftraege_schluessel_lesen(text[]) to authenticated;
comment on function public.zwilling_auftraege_schluessel_lesen(text[]) is
  'Aufträge des Zwillings (23.12.2026) : welche dieser Schlüssel schon einen Auftrag haben, mit Stand. Nur lesen, nur Büro.';
