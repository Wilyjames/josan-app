-- =============================================================================
-- INVERSE de 20261207210500_netz_schritt_profil.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que netz:schritt_profil_1207 est « an » (éteindre D'ABORD : la clé AUS rend déjà l'app d'hier).
-- Rend netz_schritt_erledigt et netz_schritt_ende_meine de 20261204201990 À L'OCTET, retire les aides netz_schritt_profil_*.
-- La table netz_schritt_teile_erledigt n'est retirée que VIDE ; sinon elle reste (avec ses lignes, lues par personne) —
-- aucun DELETE. À jouer AVANT les inverses des lots 2 et 1 (20261207070500, 20261206120500).
-- =============================================================================
do $inv$
begin
  if coalesce((select value ->> 'netz:schritt_profil_1207' from public.app_config where key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261207210500 refusé : netz:schritt_profil_1207 est an' using errcode = '55000';
  end if;
end
$inv$;

-- >>> les deux corps de 20261204201990 (sans les lignes « -- lot SP »)
-- ⑦ « Erledigt » du porteur (ou de la Leitung), par la porte existante netz_motor_ausfuehren -----------------------------
create or replace function public.netz_schritt_erledigt(p_vorgang uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v public.netz_motor_vorgaenge;
  v_wer uuid := auth.uid();
  v_leitung boolean;
  v_id uuid;
  v_res text;
begin
  if not public.netz_schritt_ende_an() then
    raise exception 'Erledigt ist ausgeschaltet' using errcode = '55000';
  end if;
  if not public.netz_motor_an() then
    raise exception 'Der Netz-Motor ist ausgeschaltet' using errcode = '55000';
  end if;
  if v_wer is null then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  select * into v from public.netz_motor_vorgaenge x where x.id = p_vorgang for update;
  if v.id is null then
    raise exception 'Schritt unbekannt' using errcode = '22023';
  end if;
  v_leitung := to_regprocedure('public.tagesbericht_ablauf_konto()') is not null and public.tagesbericht_ablauf_konto() = 'leitung';
  if not v_leitung and v.traeger is distinct from v_wer then
    raise exception 'Keine Berechtigung — nur der Träger des Schritts oder die Geschäftsführung' using errcode = '42501';
  end if;
  if public.netz_motor_testmodus() then
    raise exception 'Testmodus: der Netz-Motor führt nichts aus' using errcode = '55000';
  end if;
  if v.stand <> 'offen' then
    return jsonb_build_object('vorgang', v.id, 'stand', v.stand, 'grund', v.grund);
  end if;
  insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, vorschlag_id, ablauf_id, nr, anlass, signal, grund, stufe,
                                          simuliert, zustand, erstellt_am)
  values ('erledigt:vorgang:' || v.id::text || ':' || floor(extract(epoch from clock_timestamp()) * 1000)::bigint::text, 'schliessen', v.id, null,
          v.ablauf_id, v.nr, v.anlass, v.signal, 'erledigt', 1, false, 'vorgeschlagen', now())
  returning id into v_id;
  v_res := public.netz_motor_ausfuehren(v_id, v_wer::text);
  return jsonb_build_object('vorgang', v.id, 'aktion', v_id, 'zustand', v_res,
                            'stand', (select x.stand from public.netz_motor_vorgaenge x where x.id = v.id));
end;
$$;
revoke all on function public.netz_schritt_erledigt(uuid) from public, anon;
grant execute on function public.netz_schritt_erledigt(uuid) to authenticated, service_role;

-- ⑧ mes étapes ouvertes nées du moteur (pour le bouton « Erledigt » de Meine Ablauf-Schritte) -----------------------------
create or replace function public.netz_schritt_ende_meine()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid := auth.uid();
begin
  if not public.netz_schritt_ende_an() then
    raise exception 'Erledigt ist ausgeschaltet' using errcode = '55000';
  end if;
  if v_wer is null then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  -- MES étapes ouvertes nées du moteur (le porteur = moi) : l'id, l'Ablauf (id et nom), le n° et le titre de l'étape, le nombre
  -- d'étapes, la Frist. Jamais une autre personne, jamais un nom de personne, jamais l'objet (Anlass).
  return jsonb_build_object('schritte', coalesce((
    select jsonb_agg(jsonb_build_object('vorgang', x.id, 'ablauf', x.ablauf_id, 'name', coalesce(nullif(b.name, ''), x.ablauf_id), 'nr', x.nr,
             'anzahl', (select count(*) from jsonb_array_elements(case when jsonb_typeof(b.schritte) = 'array' then b.schritte else '[]'::jsonb end) s),
             'titel', (select s ->> 'titel' from jsonb_array_elements(case when jsonb_typeof(b.schritte) = 'array' then b.schritte else '[]'::jsonb end) s where (s ->> 'nr') = x.nr::text limit 1),
             'frist', x.frist) order by x.frist nulls last, x.eroeffnet_am, x.id)
      from public.netz_motor_vorgaenge x
      left join public.tagesbericht_ablaeufe b on b.id = x.ablauf_id
     where x.traeger = v_wer and x.stand = 'offen' and x.herkunft = 'motor'), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_schritt_ende_meine() from public, anon;
grant execute on function public.netz_schritt_ende_meine() to authenticated, service_role;

drop function if exists public.netz_schritt_profil_meine(uuid);
drop function if exists public.netz_schritt_profil_teil(uuid, jsonb, uuid);
drop function if exists public.netz_schritt_profil_offen(uuid, text, int, uuid);
drop function if exists public.netz_schritt_profil_rolle(text, int, uuid);
drop function if exists public.netz_schritt_profil_an();
do $inv2$
begin
  if not exists (select 1 from public.netz_schritt_teile_erledigt) then
    drop table public.netz_schritt_teile_erledigt;
  else
    raise notice 'netz_schritt_teile_erledigt bleibt (nicht leer) — nichts entfernt';
  end if;
end
$inv2$;
