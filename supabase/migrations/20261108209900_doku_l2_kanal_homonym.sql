-- doku-mineurs · réserve L-2 (C.aud-doku, « FIN audit dokumente », 07.11.2026) — LAUF 4.
-- CONSTAT : les vues MA de ln-l123 (20261107192600) reconnaissent la MA par l'id OU par le
-- nom (app_state_ma_ich). Un message du canal SAKRA, ou une réclamation de LN, adressé PAR ID
-- à une HOMONYME (autre id, même nom) était servi aussi à l'autre ; de même un message
-- envoyé par l'homonyme (vonId) comptait comme « le sien ».
-- RÈGLE (hypothèse la plus sûre, esprit du Wortlaut : « ce qui le regarde ») : une cible qui
-- porte une id se juge par l'id SEULE ; le nom ne sert que si la cible n'a aucune id (les
-- messages et Anfragen anciens, adressés par nom). app_state_ma_ich reste tel quel : ses
-- autres appelants (plan, Anträge…) ne changent pas.
-- Redéfinitions faites depuis le texte de 20261107192600 (seule définition), seul l'appel
-- change. Aucun objet de droits-fuites n'est touché.
-- NUMÉRO : 20261108209900, sous-plage doku 20261108209900-209999 donnée par A (bus sfqn,
-- 07.11) — APRÈS 20261107192600 (qui redéfinit les deux vues) et après 192700 déjà posée
-- (20261107192610, refusé : pose hors ordre).
-- RESTE NOMMÉ : une cible SANS id et de même nom reste servie aux deux homonymes (rien
-- ne les distingue) ; state:lnklaerung se juge par la cellule du plan, pas par le nom.
--
-- ROLLBACK : rejouer les deux fonctions de 20261107192600 ;
--   drop function if exists public.app_state_ma_ich_streng(jsonb, text[], text[], text, text);

create or replace function public.app_state_ma_ich_streng(p_e jsonb, p_idfelder text[], p_namefelder text[], p_id text, p_name text)
returns boolean
language plpgsql
immutable
as $$
declare
  v_hat_id boolean;
begin
  if jsonb_typeof(p_e) is distinct from 'object' then return false; end if;
  v_hat_id := exists (select 1 from unnest(coalesce(p_idfelder, '{}'::text[])) f
                       where btrim(coalesce(p_e ->> f, '')) <> '');
  if v_hat_id then
    return p_id is not null and exists (select 1 from unnest(coalesce(p_idfelder, '{}'::text[])) f
                                         where btrim(coalesce(p_e ->> f, '')) = p_id);
  end if;
  return p_name is not null and exists (select 1 from unnest(coalesce(p_namefelder, '{}'::text[])) f
                                         where public.app_state_ma_namensschluessel(p_e ->> f) = p_name);
end;
$$;
revoke all on function public.app_state_ma_ich_streng(jsonb, text[], text[], text, text) from public, anon, authenticated;
comment on function public.app_state_ma_ich_streng(jsonb, text[], text[], text, text) is
  'doku-mineurs L-2 07.11.2026 : comme app_state_ma_ich, mais une cible qui porte une id se juge par l''id seule (homonymes).';

create or replace function public.app_state_ma_sakrakanal_sicht(p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
immutable
as $$
begin
  if jsonb_typeof(p_wert) is distinct from 'object' then
    return case when p_wert is null then null else '{}'::jsonb end;
  end if;
  return jsonb_build_object('messages', coalesce((
    select jsonb_agg(m.e order by m.n)
      from jsonb_array_elements(case when jsonb_typeof(p_wert -> 'messages') = 'array' then p_wert -> 'messages' else '[]'::jsonb end)
           with ordinality m(e, n),
           lateral (select case when jsonb_typeof(m.e -> 'anListe') = 'array' and jsonb_array_length(m.e -> 'anListe') > 0
                                then m.e -> 'anListe'
                                when jsonb_typeof(m.e -> 'an') = 'object' then jsonb_build_array(m.e -> 'an')
                                else '[]'::jsonb end as ziele) z
     where jsonb_typeof(m.e) = 'object'
       and (jsonb_array_length(z.ziele) = 0
            or public.app_state_ma_ich_streng(m.e, array['vonId'], array['vonName'], p_id, p_name)
            or exists (select 1 from jsonb_array_elements(z.ziele) x
                        where public.app_state_ma_ich_streng(x, array['id'], array['name'], p_id, p_name)))), '[]'::jsonb));
end;
$$;
revoke all on function public.app_state_ma_sakrakanal_sicht(jsonb, text, text) from public, anon, authenticated;

create or replace function public.app_state_ma_lnanfragen_sicht(p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
immutable
as $$
begin
  if jsonb_typeof(p_wert) is distinct from 'array' then
    return case when p_wert is null then null else '[]'::jsonb end;
  end if;
  return coalesce((
    select jsonb_agg(a.e order by a.n)
      from jsonb_array_elements(p_wert) with ordinality a(e, n)
     where jsonb_typeof(a.e) = 'object' and jsonb_typeof(a.e -> 'empfaenger') = 'array'
       and exists (select 1 from jsonb_array_elements(a.e -> 'empfaenger') x
                    where public.app_state_ma_ich_streng(x, array['id'], array['name'], p_id, p_name))), '[]'::jsonb);
end;
$$;
revoke all on function public.app_state_ma_lnanfragen_sicht(jsonb, text, text) from public, anon, authenticated;
