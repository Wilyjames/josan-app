-- =============================================================================
-- 20261223308000 · JOSAN HANDELN 9 — LA PRISE D'UN ORDRE SURVIT À UNE RÉPONSE PERDUE (V5 §7.2 ; « rien ne part deux fois », et rien ne se perd)
-- =============================================================================
-- CONSTAT (24.12.2026) : au « Ja », l'app prend d'abord l'ordre au serveur (josan_lauf_nehmen, smart_vorbereitung_antworten), puis l'exécute. Si la
--  prise est écrite mais que la réponse se perd (réseau, 503), rien n'est exécuté, et redemander répond « schon beantwortet » : l'ordre ne peut
--  plus jamais partir, et la personne lit qu'un autre appareil l'a fait.
-- CE QUE ÇA POSE, sous read_from["josan:zwilling_eins_1223"] = 'an' (sinon 42501, le client ne l'appelle pas) :
--  · une colonne `ruf` sur josan_lauf et sur smart_vorbereitungen : le numéro de CE clic, tiré par l'app ;
--  · josan_lauf_nehmen_ruf : comme josan_lauf_nehmen ; le même ruf, tant qu'aucun résultat n'est écrit, reçoit de nouveau { genommen: true } ;
--  · josan_vorbereitung_nehmen : comme smart_vorbereitung_antworten ; pareil pour le même ruf et la même réponse.
--  Un autre appareil a un autre ruf : il lit « schon », comme hier. Les deux fonctions d'avant restent, inchangées.
-- Aucun droit ne change : mêmes gardes, mêmes comptes, seulement ses propres lignes.
-- INVERSE : supabase/rollback/20261223308000_josan_ruf_1223_inverse.sql. Rejouable. Aucun DELETE.
-- BANC : src/__tests__/josan-handeln-1223/ruf-pglite.test.js
-- =============================================================================

alter table public.josan_lauf add column if not exists ruf text;
alter table public.smart_vorbereitungen add column if not exists ruf text;
comment on column public.josan_lauf.ruf is 'JOSAN HANDELN (24.12.2026) : le numéro du clic qui a pris l''ordre ; le même numéro peut redemander tant qu''aucun résultat n''est écrit.';
comment on column public.smart_vorbereitungen.ruf is 'JOSAN HANDELN (24.12.2026) : le numéro du clic qui a répondu ; le même numéro peut redemander tant qu''aucun résultat n''est écrit.';

create or replace function public.josan_lauf_nehmen_ruf(p_schluessel text, p_titel text, p_ruf text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := public.josan_lauf_garde(p_schluessel);
  r   text := btrim(coalesce(p_ruf, ''));
  n   integer;
begin
  if char_length(r) not between 8 and 80 then raise exception 'Ungültiger Ruf' using errcode = '22023'; end if;
  insert into public.josan_lauf (profil, schluessel, titel, ruf)
  values (ich, btrim(p_schluessel), nullif(left(btrim(coalesce(p_titel, '')), 200), ''), r)
  on conflict (profil, schluessel) do nothing;
  get diagnostics n = row_count;
  if n = 1 then return jsonb_build_object('genommen', true); end if;
  return (select case when l.ruf = r and l.ok is null then jsonb_build_object('genommen', true, 'wieder', true)
                      else jsonb_build_object('genommen', false, 'seit', l.genommen_am, 'ok', l.ok) end
            from public.josan_lauf l where l.profil = ich and l.schluessel = btrim(p_schluessel));
end $$;
revoke all on function public.josan_lauf_nehmen_ruf(text, text, text) from public, anon;
grant execute on function public.josan_lauf_nehmen_ruf(text, text, text) to authenticated;

create or replace function public.josan_vorbereitung_nehmen(p_dauerauftrag_id text, p_faellig_am timestamptz, p_ja boolean, p_ruf text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := public.smart_dauer_garde();
  r   text := btrim(coalesce(p_ruf, ''));
begin
  if not public.josan_handeln_voll_an() then
    raise exception 'josan:zwilling_eins_1223 ist aus' using errcode = '42501';
  end if;
  if p_ja is null then raise exception 'Ja oder Nein' using errcode = '22023'; end if;
  if char_length(r) not between 8 and 80 then raise exception 'Ungültiger Ruf' using errcode = '22023'; end if;
  if exists (select 1 from public.smart_vorbereitungen v
              where v.profil = ich and v.dauerauftrag_id = p_dauerauftrag_id and v.faellig_am = p_faellig_am
                and v.ruf = r and v.ausgang is null and v.stand = case when p_ja then 'ja' else 'nein' end) then
    return jsonb_build_object('stand', case when p_ja then 'ja' else 'nein' end, 'wieder', true);
  end if;
  -- La réponse elle-même reste celle d'hier (une seule gagne, sinon P0002) ; le numéro s'écrit dans la même transaction.
  perform public.smart_vorbereitung_antworten(p_dauerauftrag_id, p_faellig_am, p_ja);
  update public.smart_vorbereitungen v set ruf = r
   where v.profil = ich and v.dauerauftrag_id = p_dauerauftrag_id and v.faellig_am = p_faellig_am;
  return jsonb_build_object('stand', case when p_ja then 'ja' else 'nein' end);
end $$;
revoke all on function public.josan_vorbereitung_nehmen(text, timestamptz, boolean, text) from public, anon;
grant execute on function public.josan_vorbereitung_nehmen(text, timestamptz, boolean, text) to authenticated;
