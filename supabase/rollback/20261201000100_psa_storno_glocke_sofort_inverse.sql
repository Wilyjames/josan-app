-- =============================================================================
-- INVERSE de 20261201000100_psa_storno_glocke_sofort.sql — M9, 01.12.2026 (interrupteur psa:storno_glocke_sofort_1201)
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose.
-- Ce qu'il fait, et RIEN D'AUTRE :
--  ① REFUSE (55000) tant que l'interrupteur est à "an" : on coupe d'abord la clé (sg-m8), puis on rejoue l'inverse.
--    La migration n'a posé AUCUNE donnée (les cloches retirées le restent : un retrait n'est jamais défait d'office,
--    et le tick les aurait retirées au passage suivant). Ce refus vient AVANT tout le reste.
--  ② rend à psa_ausgabe_stornieren son corps et son commentaire de 20261130235200, à l'octet près (seulement si elle
--    existe encore : l'inverse de 20261130235200 a pu passer) ; ses droits ne bougent pas ;
--  ③ retire ce que la migration a posé de NEUF : la fonction psa_storno_glocke_zurueckziehen (après ②, plus
--    personne ne l'appelle).
-- Jouer celui-ci AVANT l'inverse de 20261130235200. Rejouable.
-- =============================================================================
do $$
begin
  if coalesce((select c.value ->> 'psa:storno_glocke_sofort_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'psa:storno_glocke_sofort_1201 est encore à an : couper la clé d''abord, inverse refusé' using errcode = '55000';
  end if;
end;
$$;

-- ② le storno de 20261130235200, corps et commentaire à l'identique
do $inv$
begin
  if to_regprocedure('public.psa_ausgabe_stornieren(uuid, text)') is null then
    return;   -- l'inverse de 20261130235200 est déjà passé : rien à rendre
  end if;
  execute $stor$
create or replace function public.psa_ausgabe_stornieren(p_id uuid, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_g   text := btrim(coalesce(p_grund, ''));
  r     public.psa_ausgaben%rowtype;
begin
  if not coalesce((select c.value ->> 'psa:ausgabe_storno_bestand_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception using errcode = '55000', message = 'PSA-Storno ist ausgeschaltet';
  end if;
  if v_uid is null or not public.authorize('psa.write') then
    raise exception using errcode = '42501', message = 'PSA-Storno: keine Berechtigung';
  end if;
  if char_length(v_g) < 3 or char_length(v_g) > 200 then
    raise exception using errcode = '22023', message = 'PSA-Storno: Grund ist Pflicht (3 bis 200 Zeichen)';
  end if;
  select * into r from public.psa_ausgaben a where a.id = p_id for update;
  if not found then
    raise exception using errcode = 'P0002', message = 'PSA-Storno: Ausgabe nicht gefunden';
  end if;
  if r.storniert_am is not null then   -- idempotent : le premier storno reste, son motif aussi
    return jsonb_build_object('id', r.id, 'storniert_am', r.storniert_am, 'neu', false,
      'artikel_ref', r.artikel_ref, 'menge', r.menge);
  end if;
  if r.unterschrieben_am is not null then
    raise exception using errcode = '23514',
      message = 'PSA-Storno: schon unterschrieben — die PSA ist beim Mitarbeiter, das ist eine Rückgabe, kein Storno';
  end if;
  update public.psa_ausgaben a
     set storniert_am = now(), storniert_von = v_uid, storno_grund = v_g
   where a.id = p_id
  returning * into r;
  return jsonb_build_object('id', r.id, 'storniert_am', r.storniert_am, 'neu', true,
    'artikel_ref', r.artikel_ref, 'menge', r.menge);
end $$;
$stor$;
  execute $com$
comment on function public.psa_ausgabe_stornieren(uuid, text) is
  '20261130235200 : le bureau (psa.write) annule une remise de PSA non signée, motif Pflicht ; la ligne reste. Sous read_from["psa:ausgabe_storno_bestand_1201"] = "an".';
$com$;
end;
$inv$;

-- ③ l'objet neuf
drop function if exists public.psa_storno_glocke_zurueckziehen(uuid);
