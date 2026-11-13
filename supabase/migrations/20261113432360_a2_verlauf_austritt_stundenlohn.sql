-- ============================================================================
--  20261113432360 (numéro A.mig, …jwbt) · M2.a2-droits · lot M1 05:22Z — le taux horaire d'un Mitarbeiter RETIRÉ
--  (event_log aktion « mitarbeiter_entfernt », details.stundenlohn, StammdatenSchirm.jsx) se tait
--  côté SERVEUR, sous un interrupteur À LUI : read_from["verlauf:austritt_satz_maske"] = "an" (décision M1 …2x7a :
--  verlauf:lohnsatz_maske est allumé en prod depuis 13.11 06:01Z, ce retrait ne doit pas s'y accrocher).
--  Le client le masque déjà (FAUTE-lohn-03, src/modules/verlauf/lohnMaske.js:42) ; le serveur le rendait
--  en clair à TL et QM : par les RPC (verlauf_details_maske, 20261111304000) et en lecture directe
--  (verlauf_direkt_verdeckt, 20261111304200). C'est un RETRAIT de vue → interrupteur, AUS par défaut.
--  Interrupteur ABSENT = AUS = les corps d'aujourd'hui, octet pour octet (banc ①).
--  Qui perd quoi (EIN) : tout profil sans lohn.betraege_lesen (TL, QM, …) ne lit plus ce taux ; la ligne
--  reste (qui, quand, sur qui, le jour du départ) par les RPC ; elle sort de la lecture directe.
--  Fonctions redéfinies depuis leur DERNIÈRE définition (304000, 304200), mêmes signatures, mêmes droits.
--  Aucune donnée écrite, aucun droit retiré (role_permissions intact), aucune migration réécrite.
--  Banc : src/__tests__/m2-a2-droits/a2-verlauf-austritt-stundenlohn-pglite.test.js. Fiche : docs/schalter/verlauf-austritt-satz-maske.md.
-- ============================================================================

-- 0 · l'interrupteur, à lui (même forme que verlauf_lohnsatz_maske_an, 304000) ----------------
create or replace function public.verlauf_austritt_satz_maske_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'verlauf:austritt_satz_maske' from public.app_config c where c.key = 'read_from'), '') = 'an'
$$;
revoke all on function public.verlauf_austritt_satz_maske_an() from public, anon;
grant execute on function public.verlauf_austritt_satz_maske_an() to authenticated, service_role;

-- ① la ligne : un retrait de Mitarbeiter qui porte un taux.
create or replace function public.verlauf_austritt_satz_zeile(p_aktion text, p_payload jsonb)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(p_aktion, '') = 'mitarbeiter_entfernt'
     and jsonb_typeof(p_payload -> 'details') = 'object'
     and coalesce(jsonb_typeof(p_payload #> '{details,stundenlohn}'), 'null') <> 'null'
$$;
revoke all on function public.verlauf_austritt_satz_zeile(text, jsonb) from public, anon;
grant execute on function public.verlauf_austritt_satz_zeile(text, jsonb) to authenticated, service_role;

-- ② le masque des RPC : 304000 + une branche, prise seulement verlauf:austritt_satz_maske « an ».
create or replace function public.verlauf_details_maske(p_aktion text, p_payload jsonb, p_euro boolean)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  select case
    when p_euro then p_payload -> 'details'
    when public.verlauf_austritt_satz_zeile(p_aktion, p_payload)
         and public.verlauf_austritt_satz_maske_an()
      then public.verlauf_ohne_betraege(jsonb_set(p_payload -> 'details', '{stundenlohn}', to_jsonb('—'::text)))
    when jsonb_typeof(p_payload -> 'details') = 'object'
         and public.verlauf_lohnsatz_zeile(p_aktion, p_payload)
         and public.verlauf_lohnsatz_maske_an()
      then public.verlauf_ohne_betraege(
             (select coalesce(jsonb_object_agg(k, case when k in ('wert', 'std', 'feste', 'zusaetze', 'richtig')
                                                           and jsonb_typeof(v) <> 'null'
                                                       then to_jsonb('—'::text) else v end), '{}'::jsonb)
                from jsonb_each(p_payload -> 'details') e(k, v)))
    when coalesce(jsonb_typeof(p_payload -> 'details'), 'null') not in ('object', 'array') then p_payload -> 'details'
    else public.verlauf_ohne_betraege(p_payload -> 'details')
  end
$$;
revoke all on function public.verlauf_details_maske(text, jsonb, boolean) from public, anon, authenticated;
grant execute on function public.verlauf_details_maske(text, jsonb, boolean) to service_role;

-- ③ la lecture directe (policy event_log_select, 304200) : la même ligne se ferme, verlauf:austritt_satz_maske « an ».
create or replace function public.verlauf_direkt_verdeckt(p_aktion text, p_payload jsonb)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select ((public.verlauf_lohnsatz_zeile(p_aktion, p_payload) and public.verlauf_lohnsatz_maske_an())
          or (public.verlauf_austritt_satz_zeile(p_aktion, p_payload) and public.verlauf_austritt_satz_maske_an()))
     and not public.app_state_lese_recht('lohn.betraege_lesen')
$$;
revoke all on function public.verlauf_direkt_verdeckt(text, jsonb) from public, anon;
grant execute on function public.verlauf_direkt_verdeckt(text, jsonb) to authenticated, service_role;
