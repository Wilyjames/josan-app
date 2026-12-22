-- ============================================================
--  20261222130100_vier_daten_basis_1220.sql — C2-NICHT-GELESEN P6b (22.12.2026, compte 2), ordre COORD2 (22.12 05:34Z / 06:37Z) : la migration ÉCRITE par le compte 3
--  (docs/plan-1217/compte3/besoins/concept-v2-vier-daten-basis-1220.sql, n°105 lot 16) mise en forme pour la pose, SANS changement de
--  fond. Seul écart : « create trigger » → « create or replace trigger » (fichier rejouable). Inverse :
--  supabase/rollback/20261222130100_vier_daten_basis_1220_inverse.sql. Preuve PGlite : src/__tests__/c2-nicht-gelesen-p6b-1221/vier-daten-basis-pglite.test.js.
--  Aucune table créée (deux colonnes sur public.zwilling_fakten) : pas de ligne tabellen_klassen.
-- ============================================================
-- ============================================================
--  BESOIN COORD2 · concept:v2_vier_daten_basis_1220 (n°105, lot 16, compte 3, 20.12.2026) — concept §13.2 l. 941 : les quatre
--  dates d'un fait. ÉCRIT SEULEMENT : jamais posé par le lot (aucun fichier dans supabase/). Inverse :
--  docs/plan-1217/compte3/besoins/concept-v2-vier-daten-basis-1220_inverse.sql. Banc pglite :
--  src/modules/v2/zeit/__tests__/vier-daten-basis-1220-pglite.test.js.
--  ① public.zwilling_fakten gagne deux colonnes NULLABLES : wirkung_am (date d'effet) et gemeldet_am (date de déclaration) ;
--    erste_am (= Eingang bei Josan) et letzte_am (= Letzte Prüfung) existent déjà (20261213050000:36-37). Aucune valeur inventée :
--    une ligne existante garde null (le client dit « nicht hinterlegt »).
--  ② un producteur les remplit SANS changer de signature : s'il met daten.wirkung_am / daten.gemeldet_am (horodatage ISO) dans le
--    fait qu'il publie, le déclencheur les recopie dans la colonne ; valeur illisible → colonne inchangée (aucune erreur, aucune
--    écriture de fait refusée). Aucun producteur ne le fait encore : BESOIN COORD2 (à brancher par producteur, hors de ce lot).
--  ③ zwilling_fakten_lesen : le corps de 20261219540000 AU CARACTÈRE PRÈS + trois champs par fait (letzte_am, wirkung_am,
--    gemeldet_am). Aucune garde touchée, aucun fait de plus ni de moins servi, aucune sonnette de plus.
--  Aucun DELETE, aucun DROP, aucune paie, aucun nom.
-- ============================================================

alter table public.zwilling_fakten add column if not exists wirkung_am timestamptz;
alter table public.zwilling_fakten add column if not exists gemeldet_am timestamptz;
comment on column public.zwilling_fakten.wirkung_am is '§13.2 (1220) : date d''effet du fait ; null = nicht hinterlegt.';
comment on column public.zwilling_fakten.gemeldet_am is '§13.2 (1220) : date de déclaration du fait ; null = nicht hinterlegt.';

create or replace function public.zwilling_fakt_vier_daten_1220()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.daten ? 'wirkung_am' then
    begin new.wirkung_am := (new.daten ->> 'wirkung_am')::timestamptz; exception when others then new.wirkung_am := new.wirkung_am; end;
  end if;
  if new.daten ? 'gemeldet_am' then
    begin new.gemeldet_am := (new.daten ->> 'gemeldet_am')::timestamptz; exception when others then new.gemeldet_am := new.gemeldet_am; end;
  end if;
  return new;
end;
$$;
revoke all on function public.zwilling_fakt_vier_daten_1220() from public, anon, authenticated;
create or replace trigger zwilling_fakt_vier_daten_1220 before insert or update of daten on public.zwilling_fakten
  for each row execute function public.zwilling_fakt_vier_daten_1220();

create or replace function public.zwilling_fakten_lesen()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  v_tag date;
  meine text[];
  vertr text[];
  v_netz int;
  v_out jsonb;
begin
  ich := public.zwilling_zustand_garde();
  v_tag := (now() at time zone 'Europe/Berlin')::date;
  meine := public.zwilling_verteil_profile(ich);
  vertr := coalesce((select array_agg(e ->> 'profil') from jsonb_array_elements(public.zwilling_vertreten_von(ich, v_tag)) e), '{}'::text[]);
  v_netz := public.zwilling_netz_spiegeln();
  perform public.zwilling_ereignisse_spiegeln();
  with sicht as (
    select z.*, (select k.profile from public.zwilling_katalog k where k.id = z.katalog_id) kp
      from public.zwilling_fakten z
     where z.offen and (z.quelle in ('netz', 'ereignis') or z.letzte_am > now() - interval '24 hours')
  ), meins as (
    select s.* from sicht s
     where (s.inhaber && meine)
        or (not s.geschuetzt and s.inhaber && vertr)
        or (not s.geschuetzt and s.kp is not null and public.zwilling_zeile_profile(s.kp) && (meine || vertr))
  ), neu as (
    insert into public.zwilling_fakt_klingel (fakt_id, profil_id) select m.id, ich from meins m
    on conflict do nothing returning fakt_id
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'quelle', m.quelle, 'herkunft', m.herkunft, 'regel', m.regel, 'katalog_id', m.katalog_id,
           'objekt_art', m.objekt_art, 'objekt_ref', m.objekt_ref, 'titel', m.titel, 'daten', m.daten, 'frist', m.frist, 'schwere', m.schwere,
           'erste_am', m.erste_am, 'letzte_am', m.letzte_am, 'wirkung_am', m.wirkung_am, 'gemeldet_am', m.gemeldet_am, 'neu', m.id in (select fakt_id from neu),
           'fuer_mich', (m.inhaber && meine) or (m.kp is not null and public.zwilling_zeile_profile(m.kp) && meine)) order by m.frist nulls last, m.erste_am), '[]'::jsonb)
    into v_out from meins m;
  return jsonb_build_object('fakten', v_out, 'ich', to_jsonb(meine), 'vertreten', to_jsonb(vertr), 'netz_gelesen', v_netz >= 0, 'gelesen_am', now());
end;
$$;
revoke all on function public.zwilling_fakten_lesen() from public, anon;
grant execute on function public.zwilling_fakten_lesen() to authenticated, service_role;
