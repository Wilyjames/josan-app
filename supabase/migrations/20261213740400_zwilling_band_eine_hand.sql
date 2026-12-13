-- =============================================================================
-- 20261213740400 · ZWILLING — UNE ACTION DE BANDE RATTACHÉE À SA LIGNE DU CATALOGUE (« la seule main »)
-- (Z1 / lot F5b, 13.12.2026 ; numéro donné par Z1 ; capacité 9 « Handeln », clé client zwilling:band_handeln_1213).
-- Inverse : supabase/rollback/20261213740400_zwilling_band_eine_hand_inverse.sql (n'efface rien).
--
-- ADDITIF :
--   ① le contrôle de zwilling_anker.art s'ÉLARGIT à « band » (aucune ligne touchée, comme 20261213110000) ;
--   ② UNE ligne art='band' : la règle de bande « ln_unterschrift_fehlt » → la ligne du catalogue de son action, telle qu'elle
--      est : ebf8ef5cfe « Unterschrift anfordern (Anfrage senden / Text kopieren) » (aktion, eig=false). « on conflict do
--      nothing » : rien n'est réécrit. Aucune ligne du catalogue n'est modifiée, aucun choix de la propriétaire (eig) ;
--   ③ zwilling_eine_hand_lesen() : le corps EN VIGUEUR (20261213120000) + la clé 'band' (ligne « Z1 F5b band »), même
--      garde (bureau + clé zwilling:alle_sinne_1213), mêmes droits.
-- Le niveau reste celui que la Geschäftsführung règle au Regler (zwilling_autonomie) : aucune autonomie neuve.
-- Rien sur la paie, les absences, la santé ; aucune table de paie lue.
-- =============================================================================

-- ① le contrôle élargi --------------------------------------------------------------------------------------------------
alter table public.zwilling_anker drop constraint if exists zwilling_anker_art_check;
alter table public.zwilling_anker add constraint zwilling_anker_art_check
  check (art in ('regel', 'signal', 'modell', 'kette', 'glocke', 'ereignis', 'band'));

-- ② le rattachement (la ligne du catalogue doit exister et ne pas être un choix de la propriétaire) ----------------------
insert into public.zwilling_anker (art, element, katalog_id, sicher, notiz)
select 'band', 'ln_unterschrift_fehlt', k.id, true,
       'Bande LN : unterschriftAnfordern (LnPostfach « An die Empfänger senden ») ; Rückgängig : retrait des Glocken posées'
  from public.zwilling_katalog k
 where k.id = 'ebf8ef5cfe' and k.herkunft is distinct from 'inhaberin'
on conflict (art, element) do nothing;

-- ③ la lecture de la seule main, + 'band' ---------------------------------------------------------------------------------
create or replace function public.zwilling_eine_hand_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_eine_hand_garde();
  return jsonb_build_object(
    'kette', coalesce((select jsonb_object_agg(a.element, jsonb_build_object('katalog_id', a.katalog_id, 'stufe', public.zwilling_eine_hand_stufe(a.katalog_id),
                                                                         'grenze', public.zwilling_autonomie_grenze(a.katalog_id)))
                         from public.zwilling_anker a where a.art = 'kette'), '{}'::jsonb),
    'modell', coalesce((select jsonb_object_agg(a.element, jsonb_build_object('katalog_id', a.katalog_id, 'stufe', public.zwilling_eine_hand_stufe(a.katalog_id),
                                                                          'grenze', public.zwilling_autonomie_grenze(a.katalog_id)))
                          from public.zwilling_anker a where a.art = 'modell'), '{}'::jsonb),
    'dauerauftrag', (select jsonb_build_object('katalog_id', k.id, 'stufe', public.zwilling_eine_hand_stufe(k.id), 'grenze', public.zwilling_autonomie_grenze(k.id))
                       from public.zwilling_katalog k where k.id = 'eb9e8e1432'),
    'band', coalesce((select jsonb_object_agg(a.element, jsonb_build_object('katalog_id', a.katalog_id, 'stufe', public.zwilling_eine_hand_stufe(a.katalog_id),   -- Z1 F5b band (13.12) : les actions de bande rattachées (hier : —)
                                                                        'grenze', public.zwilling_autonomie_grenze(a.katalog_id)))
                        from public.zwilling_anker a where a.art = 'band'), '{}'::jsonb),
    'regler', public.zwilling_regler_an(),
    'noetig', jsonb_build_object('sammel', 3, 'allein', 4));
end;
$$;
revoke all on function public.zwilling_eine_hand_lesen() from public, anon;
grant execute on function public.zwilling_eine_hand_lesen() to authenticated, service_role;
