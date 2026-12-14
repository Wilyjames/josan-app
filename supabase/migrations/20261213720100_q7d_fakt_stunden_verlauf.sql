-- =============================================================================
-- Z1 Q7d (13.12.2026) : les heures en jeu d'un fait (MESURE 20261213631000) ne se réécrivent plus SANS TRACE.
-- Décision de Z1 : l'accès reste celui de MESURE (le Träger d'un fait ouvert qu'il voit) ; chaque RÉÉCRITURE des heures
-- par zwilling_messung_stunden_setzen laisse une ligne dans zwilling_fakt_stunden_verlauf : fait, avant, après, qui,
-- quand. La première mesure d'un fait n'a pas d'« avant » : la table zwilling_fakt_stunden la garde déjà (von,
-- gemessen_am). Une mesure identique ne laisse aucune ligne.
--   · zwilling_fakt_stunden_verlauf : RLS, aucune policy, aucun droit direct, classe betrieb ; créée ici sans
--     dépendre de MESURE (fakt_id en texte, sans clé étrangère) ;
--   · zwilling_messung_stunden_setzen(jsonb) : redéfinie À PARTIR DU CORPS de 20261213631000 (MESURE @5c6b9d4c7a), mot pour
--     mot, plus la lecture de la mesure d'avant et l'écriture de la trace. Signature, droits, entrée, sortie inchangés.
--     Conditionnelle : redéfinie seulement si la fonction de MESURE existe.
--   ⚠ Toute redéfinition future de cette fonction part de CE corps (MESURE prévenue).
-- Aucune donnée de paie ni de santé. Aucune clé allumée. Rien d'effacé.
-- ROLLBACK : supabase/rollback/20261213720100_q7d_fakt_stunden_verlauf_inverse.sql (rend le corps de 631000 ; la
-- trace et ses lignes restent).
-- BANC : src/__tests__/q7-securite-1213/q7d-fakt-stunden-verlauf-pglite.test.js
-- =============================================================================
create table if not exists public.zwilling_fakt_stunden_verlauf (
  nr      bigint generated always as identity primary key,
  fakt_id text not null,
  vorher  numeric,
  nachher numeric,
  von     uuid,
  am      timestamptz not null default now()
);
comment on table public.zwilling_fakt_stunden_verlauf is
  'Z1 Q7d (20261213720100) : chaque réécriture des heures en jeu d''un fait (zwilling_fakt_stunden) — avant, après, qui, quand. Nur über RPC. Nie löschen.';
alter table public.zwilling_fakt_stunden_verlauf enable row level security;
revoke all on table public.zwilling_fakt_stunden_verlauf from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_fakt_stunden_verlauf', 'betrieb', 'Z1 Q7d (13.12) : Verlauf jeder Neuschreibung der Stunden eines Fakts (vorher, nachher, wer, wann), folgt zwilling_fakt_stunden.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

do $q7d$
begin
  if to_regprocedure('public.zwilling_messung_stunden_setzen(jsonb)') is not null then
    execute $f$
create or replace function public.zwilling_messung_stunden_setzen(p_mess jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  meine text[];
  v_n int := 0;
  e jsonb;
  v_h numeric;
  v_f public.zwilling_fakten;
  v_alt numeric;
  v_da boolean;
begin
  if ich is null then raise exception 'Nicht angemeldet' using errcode = '42501'; end if;
  if not public.zwilling_messung_an() then raise exception 'Messung ist aus' using errcode = '55000'; end if;
  meine := public.zwilling_verteil_profile(ich);
  if coalesce(cardinality(meine), 0) = 0 then raise exception 'Nur für das Büro' using errcode = '42501'; end if;
  if jsonb_typeof(p_mess) is distinct from 'array' or jsonb_array_length(p_mess) > 200 then
    raise exception 'Ungültige Messung' using errcode = '22023';
  end if;
  for e in select x from jsonb_array_elements(p_mess) x loop
    if jsonb_typeof(e) <> 'object' or jsonb_typeof(e -> 'h') <> 'number' or jsonb_typeof(e -> 'id') <> 'string' then
      raise exception 'Ungültige Messung' using errcode = '22023';
    end if;
    v_h := round((e ->> 'h')::numeric, 1);
    if v_h < 0 or v_h > 10000 then raise exception 'Ungültige Messung' using errcode = '22023'; end if;
    select * into v_f from public.zwilling_fakten f where f.id = e ->> 'id';
    if not found or not public.zwilling_messung_fakt_sichtbar(v_f, meine) then continue; end if;
    -- Q7d (720100) : la mesure d'avant, pour la trace d'une réécriture
    v_da := false; v_alt := null;
    select true, s.h into v_da, v_alt from public.zwilling_fakt_stunden s where s.fakt_id = v_f.id for update;
    insert into public.zwilling_fakt_stunden (fakt_id, h, schichten, gemessen_am, von)
    values (v_f.id, v_h, case when jsonb_typeof(e -> 'schichten') = 'number' then greatest(0, (e ->> 'schichten')::int) end, now(), ich)
    on conflict (fakt_id) do update set h = excluded.h, schichten = excluded.schichten, gemessen_am = excluded.gemessen_am, von = excluded.von;
    if coalesce(v_da, false) and v_alt is distinct from v_h then
      insert into public.zwilling_fakt_stunden_verlauf (fakt_id, vorher, nachher, von) values (v_f.id, v_alt, v_h, ich);
    end if;
    v_n := v_n + 1;
  end loop;
  return jsonb_build_object('gespeichert', v_n);
end;
$$
    $f$;
    revoke all on function public.zwilling_messung_stunden_setzen(jsonb) from public, anon;
    grant execute on function public.zwilling_messung_stunden_setzen(jsonb) to authenticated, service_role;
  end if;
end
$q7d$;
