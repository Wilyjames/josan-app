-- ============================================================
--  M2.reste-non-fait · 12.11.2026 · WORTLAUT 523 ① — LE DOSSIER KRAFTSTOFF
--  PAR MITARBEITER, ARCHIVÉ PAR SEMAINE (interrupteur AUS
--  read_from["kraftstoff:wochen_archiv"]). NOM PROVISOIRE : numéro demandé
--  à A.mig (bus …074102Z-96rr), renommé à sa réponse.
--
--  « pour le krafstoß il doit avoir un dossier pour les mitarbeiter qui
--  archive leurr consomation de carburant par semaine avec leur estimation »
--  Clause : « chaque semaine passée est figée dans le dossier et reste
--  lisible, la semaine en cours vit ».
--
--  L'archive vit dans state:fuelreq, champ `wochenArchiv` (un tableau : une
--  entrée par semaine × Mitarbeiter, id « <semaine>|<maId> »), écrit par la
--  porte kraftstoff/repository.js#wocheArchivieren (droit « kraftstoff »).
--
--  CE QUE POSE CETTE MIGRATION
--   ① app_state_eigen_spec['state:fuelreq'] reçoit un teil NEUF
--      {feld: wochenArchiv, eigen: {felder: [maId]}} SANS « schreiben » :
--      le Mitarbeiter LIT ses seules lignes (les autres lui restent cachées)
--      et n'en écrit aucune (modus « nein » : 42501 s'il en change une).
--      Avant cette migration, le champ n'était pas dans la part du MA : il ne
--      le voyait pas du tout. Aucun droit retiré.
--   ② einsatzleitung_ohne (422100) reçoit les montants de wochenArchiv : le
--      même masque que les autres € Kraftstoff, actif seulement quand
--      kraftstoff:geld_einsatzleitung_maske = 'an'.
--   ③ la SEMAINE FIGÉE côté serveur : une fonction appelée par un déclencheur
--      BEFORE INSERT/UPDATE de state:fuelreq. Interrupteur 'an' : chaque
--      entrée wochenArchiv déjà en place est REMISE telle qu'elle était (même
--      si l'écriture l'efface ou la change) ; une entrée neuve passe. Rien
--      n'est refusé (même doctrine que 20261111422300) ; service_role et
--      migrations ne sont pas touchés. AUS : la fonction rend NEW intact.
--
--  Aucune donnée existante réécrite. Rejouable.
--  Fiche : docs/schalter/kraftstoff-wochen-archiv.md.
--  ROLLBACK : drop trigger if exists trg_11k_kraftstoff_wochenarchiv_fest on public.app_state;
--             drop function if exists public.kraftstoff_wochenarchiv_fest();
--             update public.app_state_eigen_spec set spec = jsonb_set(spec, '{teile}',
--               (select coalesce(jsonb_agg(t), '[]'::jsonb) from jsonb_array_elements(spec -> 'teile') t
--                 where t ->> 'feld' <> 'wochenArchiv')) where grundschluessel = 'state:fuelreq';
--             (les chemins wochenArchiv de einsatzleitung_ohne sont inertes sans le champ)
-- ============================================================

do $$
begin
  if not exists (select 1 from public.app_state_eigen_spec
                  where grundschluessel = 'state:fuelreq' and jsonb_typeof(spec -> 'teile') = 'array') then
    raise exception 'm2 523① : la part de state:fuelreq (teile) est attendue';
  end if;
end $$;

-- ① la part du Mitarbeiter : ses lignes de l'archive, en lecture seule
update public.app_state_eigen_spec s
   set spec = jsonb_set(s.spec, '{teile}', (s.spec -> 'teile')
         || '[{"feld": "wochenArchiv", "eigen": {"felder": ["maId"]}}]'::jsonb),
       notiz = coalesce(s.notiz || ' · ', '')
               || 'M2 523① 12.11.2026 : wochenArchiv, le MA lit ses semaines archivées, n''écrit rien.'
 where s.grundschluessel = 'state:fuelreq'
   and not exists (select 1 from jsonb_array_elements(s.spec -> 'teile') t where t ->> 'feld' = 'wochenArchiv');

-- ② le masque de l'Einsatzleitung (règle 1 de 422100 : des feuilles qu'on retire)
update public.app_state_eigen_spec s
   set spec = jsonb_set(s.spec, '{einsatzleitung_ohne,0,pfade}', (s.spec #> '{einsatzleitung_ohne,0,pfade}') || (
         select jsonb_agg(p) from (values
           ('["wochenArchiv","*","ausgezahlt"]'::jsonb), ('["wochenArchiv","*","ohneAuto"]'::jsonb),
           ('["wochenArchiv","*","rest"]'::jsonb), ('["wochenArchiv","*","restSchaetzung"]'::jsonb),
           ('["wochenArchiv","*","schaetzung","eur"]'::jsonb),
           ('["wochenArchiv","*","ausserhalb","materialabholung"]'::jsonb), ('["wochenArchiv","*","ausserhalb","werkstatt"]'::jsonb),
           ('["wochenArchiv","*","ausserhalb","buero"]'::jsonb), ('["wochenArchiv","*","ausserhalb","sonstiges"]'::jsonb),
           ('["wochenArchiv","*","ausserhalb","summe"]'::jsonb)) v(p)))
 where s.grundschluessel = 'state:fuelreq'
   and jsonb_typeof(s.spec #> '{einsatzleitung_ohne,0,pfade}') = 'array'
   and not (s.spec #> '{einsatzleitung_ohne,0,pfade}') @> '[["wochenArchiv","*","ausgezahlt"]]'::jsonb;

-- ③ la semaine figée
create or replace function public.kraftstoff_wochenarchiv_fest()
returns trigger
language plpgsql security definer
set search_path = public, pg_temp
as $fn$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_alt jsonb; v_neu jsonb; v_altmap jsonb; v_aus jsonb := '[]'::jsonb; v_ids jsonb := '[]'::jsonb;
  e jsonb; v_id text; v_geaendert boolean := false;
begin
  if not coalesce((select c.value ->> 'kraftstoff:wochen_archiv' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return new;
  end if;
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if public.app_state_grundschluessel(new.key) <> 'state:fuelreq' then return new; end if;
  begin
    v_neu := new.value::jsonb;
    select s.value::jsonb into v_alt from public.app_state s where s.key = new.key;
  exception when others then return new;   -- illisible : les autres gardes en jugent
  end;
  if v_alt is null or jsonb_typeof(v_alt -> 'wochenArchiv') <> 'array' or jsonb_typeof(v_neu) <> 'object' then return new; end if;
  select coalesce(jsonb_object_agg(x.e ->> 'id', x.e), '{}'::jsonb) into v_altmap
    from jsonb_array_elements(v_alt -> 'wochenArchiv') x(e)
   where jsonb_typeof(x.e) = 'object' and coalesce(x.e ->> 'id', '') <> '';
  -- les entrées d'avant, dans leur ordre, telles qu'elles étaient
  for e in select x.e from jsonb_array_elements(v_alt -> 'wochenArchiv') with ordinality x(e, n) order by x.n loop
    v_aus := v_aus || jsonb_build_array(e);
    if jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> '' then v_ids := v_ids || to_jsonb(e ->> 'id'); end if;
  end loop;
  -- puis les entrées neuves
  if jsonb_typeof(v_neu -> 'wochenArchiv') = 'array' then
    for e in select x.e from jsonb_array_elements(v_neu -> 'wochenArchiv') with ordinality x(e, n) order by x.n loop
      v_id := case when jsonb_typeof(e) = 'object' then e ->> 'id' end;
      if coalesce(v_id, '') = '' or v_ids ? v_id then continue; end if;
      v_aus := v_aus || jsonb_build_array(e);
      v_ids := v_ids || to_jsonb(v_id);
    end loop;
  end if;
  v_geaendert := (v_neu -> 'wochenArchiv') is distinct from v_aus;
  if v_geaendert then new.value := (v_neu || jsonb_build_object('wochenArchiv', v_aus))::text; end if;
  return new;
end $fn$;
revoke all on function public.kraftstoff_wochenarchiv_fest() from public, anon, authenticated;
comment on function public.kraftstoff_wochenarchiv_fest() is
  'M2 523① 12.11.2026 : interrupteur kraftstoff:wochen_archiv = an — une semaine archivée de state:fuelreq.wochenArchiv reste telle quelle (remise, jamais refusée). AUS : NEW intact.';

drop trigger if exists trg_11k_kraftstoff_wochenarchiv_fest on public.app_state;
create trigger trg_11k_kraftstoff_wochenarchiv_fest
  before insert or update on public.app_state
  for each row when (new.key in ('state:fuelreq', 'demo:state:fuelreq'))
  execute function public.kraftstoff_wochenarchiv_fest();
