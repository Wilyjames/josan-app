-- =============================================================================
-- 20261219693000_v2_ln_ruecklauf (compte 3, K-LN-RUECKLAUF, 19.12.2026) — LE RETOUR DES LEISTUNGSNACHWEISE (pièces de prestation,
-- PAS la paie) : semaine de prestation + date de réception (concept 15.1 point 5), délai habituel de retour (13.4).
-- Clé concept:v2_ln_ruecklauf_1219 (app_config.read_from), AUS par défaut : la lecture répond 55000.
--  ① v2_ln_ruecklauf_an() : la clé, lue au serveur.
--  ② v2_ln_ruecklauf_lesen(p_seit date) : SECURITY INVOKER — les droits existants de leistungsnachweise et schichten s'appliquent
--     tels quels (ln.select : tout ; un Sakra : ses seules pièces). Par pièce : le JOUR de la Schicht (semaine de prestation), l'état,
--     la version, la date de demande, la date de réception. AUCUN identifiant, aucune personne, aucun chantier, aucun montant.
--     Au plus 5000 pièces, depuis p_seit (par défaut 12 semaines).
-- Aucune table ni donnée touchée, aucune porte existante redéfinie, aucune paie lue.
-- Inverse : supabase/rollback/20261219693000_v2_ln_ruecklauf_inverse.sql. ÉCRITE SEULEMENT — jamais appliquée par K-LN-RUECKLAUF.
-- =============================================================================

create or replace function public.v2_ln_ruecklauf_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'concept:v2_ln_ruecklauf_1219' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_ln_ruecklauf_an() from public, anon;
grant execute on function public.v2_ln_ruecklauf_an() to authenticated, service_role;

create or replace function public.v2_ln_ruecklauf_lesen(p_seit date default null)
returns jsonb language plpgsql stable security invoker set search_path = '' as $$
declare
  v jsonb;
  v_seit date := coalesce(p_seit, (now() at time zone 'Europe/Berlin')::date - 84);
begin
  if not public.v2_ln_ruecklauf_an() then raise exception 'LN-Rücklauf ist aus' using errcode = '55000'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('tag', x.datum, 'status', x.status, 'version', x.version,
           'angefordert_am', x.angefordert_am, 'eingereicht_am', x.eingereicht_am) order by x.datum, x.angefordert_am), '[]'::jsonb)
    into v
    from (select s.datum, l.status::text as status, l.version, l.angefordert_am, l.eingereicht_am
            from public.leistungsnachweise l
            join public.schichten s on s.id = l.schicht_id
           where s.datum >= v_seit
           order by s.datum, l.angefordert_am
           limit 5000) x;
  return jsonb_build_object('zeilen', v, 'seit', v_seit, 'stand', now());
end;
$$;
revoke all on function public.v2_ln_ruecklauf_lesen(date) from public, anon;
grant execute on function public.v2_ln_ruecklauf_lesen(date) to authenticated, service_role;
