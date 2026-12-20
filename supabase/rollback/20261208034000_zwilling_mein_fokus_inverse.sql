-- =============================================================================
-- INVERSE de 20261208034000_zwilling_mein_fokus.sql (M3 hotfix 08.12) — JAMAIS JOUÉ D'OFFICE (à la main).
-- GARDE, avant toute écriture :
--  · 55000 tant que read_from["zwilling:mein_fokus_1208"] = "an" (l'éteindre d'abord : c'est le retour immédiat) ;
--  · 55000 si les corps en place de netz_schritt_erledigt / netz_schritt_ende_meine ne sont ni ceux que pose 20261208034000
--    (md5 f7b5810b4beb237b408e9f41b69844a3 / 5ea9acb1bff13e980a2ffba09034a7b5) ni ceux que cet inverse rend
--    (md5 5851ec682ec81b64c5580139986bd5db / 4ab930cfb69706cff3631c0ee351d4de, rejouable).
-- Sinon : rend aux deux fonctions les corps de 20261207210500 À L'OCTET (droits réémis à l'identique), puis retire les trois
-- fonctions du lot. Aucune donnée n'est touchée (le lot n'en écrit pas). Rejouable.
-- =============================================================================
do $inv$
declare
  v_an boolean;
  v_e text;
  v_m text;
begin
  begin
    select coalesce((select (c.value::text)::jsonb ->> 'zwilling:mein_fokus_1208' = 'an' from public.app_config c where c.key = 'read_from'), false) into v_an;
  exception when others then
    v_an := false;
  end;
  if v_an then
    raise exception 'inverse 20261208034000 : la clé zwilling:mein_fokus_1208 est AN — l''éteindre d''abord' using errcode = '55000';
  end if;
  select md5(p.prosrc) into v_e from pg_proc p where p.oid = to_regprocedure('public.netz_schritt_erledigt(uuid)');
  select md5(p.prosrc) into v_m from pg_proc p where p.oid = to_regprocedure('public.netz_schritt_ende_meine()');
  if v_e is null or v_m is null or v_e not in ('f7b5810b4beb237b408e9f41b69844a3', '5851ec682ec81b64c5580139986bd5db')
     or v_m not in ('5ea9acb1bff13e980a2ffba09034a7b5', '4ab930cfb69706cff3631c0ee351d4de') then
    raise exception 'inverse 20261208034000 : corps inconnus (md5 % / %) — rien n''est écrit', v_e, v_m using errcode = '55000';
  end if;
  -- les deux corps de 20261207210500, à l'octet (dans le bloc : la garde ci-dessus arrête tout)
  execute $ddl$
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
  v_rolle jsonb;   -- lot SP : le profil (ou les parties) par lequel l'appelant tient l'étape ; clé AUS : toujours null
  v_teil jsonb;   -- lot SP : la réponse d'une partie faite quand d'autres restent ouvertes ; clé AUS : toujours null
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
  v_rolle := case when not v_leitung and v.traeger is distinct from v_wer then public.netz_schritt_profil_rolle(v.ablauf_id, v.nr, v_wer) end;   -- lot SP : membre du profil / d'une partie de l'étape (clé AUS : null)
  if v_rolle is null then   -- lot SP : ni porteur ni Leitung ni membre → le refus d'hier
  if not v_leitung and v.traeger is distinct from v_wer then
    raise exception 'Keine Berechtigung — nur der Träger des Schritts oder die Geschäftsführung' using errcode = '42501';
  end if;
  end if;   -- lot SP
  if public.netz_motor_testmodus() then
    raise exception 'Testmodus: der Netz-Motor führt nichts aus' using errcode = '55000';
  end if;
  if v.stand <> 'offen' then
    return jsonb_build_object('vorgang', v.id, 'stand', v.stand, 'grund', v.grund);
  end if;
  v_teil := public.netz_schritt_profil_teil(v.id, v_rolle, v_wer);   -- lot SP : étape à parties — la partie de l'appelant notée ; null = toutes faites (ou pas une partie)
  if v_teil is not null then return v_teil; end if;   -- lot SP : d'autres parties restent ouvertes — l'étape reste ouverte, pas de relais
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
  if public.netz_schritt_profil_an() then return public.netz_schritt_profil_meine(v_wer); end if;   -- lot SP : la même liste, plus les étapes de MON profil / MES parties ouvertes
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
$ddl$;
  drop function if exists public.netz_schritt_fokus_meine(uuid);
  drop function if exists public.netz_schritt_fokus_traegt(text, uuid);
  drop function if exists public.zwilling_mein_fokus_an();
end
$inv$;
