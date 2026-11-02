-- =============================================================================
--  n°403 (K-0166, 29.08.2026 ; décision de Wilfrid du 02.09.2026)
--  LA PORTE ÉCRAN N'EST PAS LA PORTE RÉSEAU — LA PERSONALAKTE À PART.
--
--  MESURÉ EN PRODUCTION : un rôle kraftstoff, avec son propre JWT, LIT
--  (GET app_state?key=eq.state:verwaltung → 200) et ÉCRIT (POST → 201)
--  state:verwaltung par REST, alors que le menu lui cache « Dokumente &
--  Scheine » et « Medizin. Unterlagen ». La clé porte maDokumente ET
--  medizinischZugriffe (Art. 9 DSGVO). La migration 20260813120000 l'avait
--  laissée ouverte, franchement : la fermer casserait le Einsatzplan, la
--  Paie, la vue du Mitarbeiter, le Teamleiter et le GF-Cockpit, qui lisent
--  tous maDokumente pour la planification. On ne troque pas une faille contre
--  une panne.
--
--  CE QUE CETTE MIGRATION FAIT : la part SENSIBLE des documents (le fichier,
--  son nom, la note, le motif de contrôle) et le journal des accès médicaux
--  déménagent dans state:personalakte, fermée par RLS aux rôles qui voient
--  ces écrans (verwaltung, geschaeftsfuehrung, administrator). state:verwaltung
--  garde des documents ce qui sert à planifier : type, dates, statut de
--  contrôle — et reste lisible comme avant. L'application (src/modules/
--  verwaltung/repository.js, n°403) lit et écrit les deux clés ; son
--  déménagement idempotent (personalakteTrennen) fait le même geste que
--  celui-ci pour ce qui arriverait encore par un ancien client.
--
--  CE QU'ELLE NE FERME PAS, ET POURQUOI : l'ÉCRITURE de state:verwaltung par
--  un rôle non habilité (la moitié « POST 201 » de la mesure) reste possible.
--  Les rôles qui y écrivent légitimement (Mitarbeiter pour ses demandes,
--  Einsatzleitung pour les Freigaben, Verwaltung, GF) n'ont pas encore été
--  inventoriés un par un ; fermer au jugé casserait un circuit réel. C'est
--  déposé au registre sous R07|n403-suite-ecriture-de-state-verwaltung.
--
--  Idempotente : ON CONFLICT, CREATE OR REPLACE, et le déménagement ne
--  déplace que ce qui est encore là.
-- =============================================================================

-- 1) La permission, pour les rôles qui voient ces écrans.
insert into public.role_permissions (rolle, permission) values
  ('verwaltung',         'personal.select'),
  ('geschaeftsfuehrung', 'personal.select'),
  ('administrator',      'personal.select')
on conflict do nothing;

-- 2) Quelle clé du KV est la Personalakte.
create or replace function public.app_state_ist_personal(p_key text)
returns boolean
language sql immutable
as $$
  select p_key = 'state:personalakte'
$$;
grant execute on function public.app_state_ist_personal(text) to authenticated;

-- 3) La règle de lecture, étendue — les policies existantes (app_state_lesen,
--    app_state_aendern, app_state_einfuegen) la lisent déjà.
create or replace function public.app_state_lesbar(p_key text)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select case when public.app_state_ist_lohn(p_key)     then public.authorize('lohn.select')
              when public.app_state_ist_personal(p_key) then public.authorize('personal.select')
              else true end;
$$;

-- 4) Le déménagement de ce qui dort déjà en production — en FUSION.
--    Mesuré au banc PGlite (02.09, double application) : reconstruire la
--    Personalakte à partir d'un state:verwaltung déjà dépouillé et l'écrire
--    par-dessus l'existante la VIDAIT à la seconde passe. L'existante garde
--    tout ce qu'elle a ; ce que state:verwaltung porte encore s'y ajoute.
do $$
declare
  v    jsonb;
  alt  jsonb;
  docs jsonb;
  zugr jsonb;
  akte jsonb;
begin
  select value::jsonb into v from public.app_state where key = 'state:verwaltung';
  if v is null then return; end if;
  select value::jsonb into alt from public.app_state where key = 'state:personalakte';

  -- la part sensible de chaque document encore dans state:verwaltung, indexée par id
  select coalesce(jsonb_object_agg(d->>'id', jsonb_strip_nulls(jsonb_build_object(
           'dateiId',       d->'dateiId',
           'fname',         d->'fname',
           'notiz',         d->'notiz',
           'pruefungNotiz', d->'pruefung'->'notiz'))), '{}'::jsonb)
    into docs
    from jsonb_array_elements(coalesce(v->'maDokumente', '[]'::jsonb)) d
   where d ? 'id'
     and (d ? 'dateiId' or d ? 'fname' or d ? 'notiz' or (d->'pruefung') ? 'notiz');

  -- les accès médicaux : l'existant, plus ceux de state:verwaltung pas encore connus (par id)
  select coalesce(jsonb_agg(z), '[]'::jsonb) into zugr
    from (
      select distinct on (z->>'id') z
        from (
          select jsonb_array_elements(coalesce(alt->'medizinischZugriffe', '[]'::jsonb)) z
          union all
          select jsonb_array_elements(coalesce(v->'medizinischZugriffe', '[]'::jsonb)) z
        ) s
       order by z->>'id', 1
    ) t;

  akte := jsonb_build_object(
    'dokumente',           coalesce(alt->'dokumente', '{}'::jsonb) || docs,
    'medizinischZugriffe', zugr);

  insert into public.app_state (key, value)
  values ('state:personalakte', akte::text)
  on conflict (key) do update
    set value      = excluded.value,
        updated_at = now(),
        version    = public.app_state.version + 1;

  -- state:verwaltung ne garde que le planifiable
  update public.app_state
     set value = (
           jsonb_set(v - 'medizinischZugriffe', '{maDokumente}',
             (select coalesce(jsonb_agg(
                        (d - 'dateiId' - 'fname' - 'notiz')
                        || case when d ? 'pruefung' then jsonb_build_object('pruefung', (d->'pruefung') - 'notiz') else '{}'::jsonb end),
                     '[]'::jsonb)
                from jsonb_array_elements(coalesce(v->'maDokumente', '[]'::jsonb)) d))
           || jsonb_build_object('medizinischZugriffe', '[]'::jsonb)
         )::text,
         updated_at = now(),
         version    = version + 1
   where key = 'state:verwaltung';
end $$;
