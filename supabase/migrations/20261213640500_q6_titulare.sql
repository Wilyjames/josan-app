-- =============================================================================
-- 20261213640500 · ZWILLING Q6 — 15.14 LE TITULAIRE NOMMÉ DANS L'ÉCRAN DE RÉGLAGE UNIQUE (Z1 HF3 ; clé zwilling:q6_konzept_1213,
-- AUS par défaut). Fiche : docs/schalter/zwilling-q6-konzept-1213.md. Dépend de 20261213090000 (zwilling_regler_garde,
-- zwilling_regler_leitung, zwilling_buero_profile, zwilling_profil_konten), 20261213030000 (zwilling_konto_abwesend),
-- 20261213640100 (zwilling_q6_an).
--
-- Concept 15.14 : « une page : matrice profil, TITULAIRE, Vertretung, objectifs, niveau d'autonomie ». L'onglet « Einstellen »
-- (clé Q6) ne montrait que le nombre de comptes. zwilling_q6_titulare() rend, par profil du bureau, les comptes actifs qui
-- le portent (nom ; « absent » = fenêtre d'absence connue ce jour, jamais un motif) et la Vertretung — la même lecture que
-- zwilling_regler_titulare (20261213170000), qui reste réservée à la clé zwilling:concept_reste_1213 et n'est pas re-posée.
-- Garde : celle du Regler (bureau 42501, clé Regler 55000), PUIS la clé Q6 (55000), PUIS la Leitung (chefin / master, 42501)
-- — comme l'original : les noms des titulaires ne sortent que pour qui règle.
-- ADDITIF : une fonction neuve, aucune table, rien de re-posé, aucune écriture. Inverse : porte fermée, rien d'effacé.
-- =============================================================================

create or replace function public.zwilling_q6_titulare()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich   uuid;
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
begin
  ich := public.zwilling_regler_garde();
  if not public.zwilling_q6_an() then raise exception 'Ausgeschaltet' using errcode = '55000'; end if;
  if public.zwilling_regler_leitung(ich) is null then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('profil', b,
            'titulare', coalesce((select jsonb_agg(jsonb_build_object('name', coalesce(nullif(btrim(p.name), ''), 'Ohne Namen'),
                                    'abwesend', public.zwilling_konto_abwesend(p.id, v_tag)) order by p.name)
                                  from public.profiles p where p.id = any (public.zwilling_profil_konten(b))), '[]'::jsonb),
            'vertretung', (select v.vertretung from public.zwilling_vertretung v where v.profil = b)) order by o)
          from unnest(public.zwilling_buero_profile()) with ordinality u(b, o)), '[]'::jsonb);
end;
$$;
revoke all on function public.zwilling_q6_titulare() from public, anon;
grant execute on function public.zwilling_q6_titulare() to authenticated, service_role;
