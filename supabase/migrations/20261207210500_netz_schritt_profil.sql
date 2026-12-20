-- =============================================================================
-- 20261207210500 · NETZ — « ÉTAPE DU MOTEUR À PROFIL » (M3-NS, 07.12.2026 ; clé netz:schritt_profil_1207).
-- BROUILLON M3-NS — POSÉ PAR M3 SEULEMENT (staging puis prod), après sa relecture. Prérequis : 20261204201990 (T1-greffe),
-- 20261206120500 (lot 1 profil), 20261207070500 (lot 2 parties).
--
-- LE DÉFAUT (deux audits) : sur la voie « moteur Netz », un Vorgang a pour `traeger` le porteur de la FONCTION
-- (netz_motor_traeger, 20261202000520). Les lots 1 et 2 ont redéfini les DESTINATAIRES des cloches (netz_profil_empfaenger,
-- netz_teile_empfaenger : les membres du profil / de chaque partie sont sonnés), mais netz_schritt_ende_meine filtre
-- `traeger = moi` et netz_schritt_erledigt rend 42501 à qui n'est ni porteur ni Leitung : un membre du profil désigné, non
-- porteur de la fonction ce jour-là, reçoit la cloche, ne voit pas l'étape et ne peut pas la clore. Les parties n'existaient
-- pas sur cette voie.
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : netz:schritt_profil_1207. Fiche docs/schalter/netz-schritt-profil-1207.md.
--  · AUS : les deux corps redéfinis sont ceux de 20261204201990 PLUS des lignes « -- lot SP » sans effet (les aides rendent
--    null / false d'abord) : l'app d'hier, à l'octet (banc netz-schritt-profil-1207-pglite : prosrc sans les lignes = la base ;
--    md5 de la batterie avec et sans la migration).
--  · AN :
--    ① un MEMBRE du profil de l'étape (netz_profil_traegt du lot 1 : drole ou droles, role disposition, aktiv ; clé du lot 1
--      AN) voit l'étape dans netz_schritt_ende_meine et peut la clore (netz_schritt_erledigt) comme le porteur ;
--    ② une étape à PARTIES (clé du lot 2 AN) : un membre du profil d'une partie (netz_profil_mitglieder, la même définition)
--      voit l'étape tant qu'une de SES parties est ouverte ; « Erledigt » note sa ou ses parties
--      (netz_schritt_teile_erledigt) ; tant qu'une autre partie reste ouverte : l'étape reste ouverte, pas de relais
--      (réponse { vorgang, stand: 'offen', teile: { fertig, anzahl } }) ; la dernière partie ferme l'étape par la porte
--      d'hier (ligne de journal « erledigt:vorgang:… » + netz_motor_ausfuehren) → le relais du moteur comme pour le porteur ;
--    ③ GARDE LOHN relue à l'accès (pas seulement à l'écriture du modèle) : sur une étape Lohn (netz_teile_lohn_schritt),
--      un profil autre que « lohn » n'ouvre l'étape que s'il figure dans la liste fermée (netz_teile_lohn_darf ; une partie :
--      p_teil = true) ; sinon : le refus d'hier ;
--    ④ inchangés : le porteur, la Leitung (tagesbericht_ablauf_konto = 'leitung') ferment l'étape ENTIÈRE comme hier, même à
--      parties ; les gardes 55000 (clé T1, moteur éteint, mode test) ; 22023 ; les niveaux (stufe 1 du geste).
-- Le profil / les parties sont lus dans le MODÈLE (tagesbericht_ablaeufe, étape `nr`), comme les destinataires du moteur
-- (netz_profil_empfaenger / netz_teile_empfaenger). Partie = son rang dans `teile` (1…4).
-- POSE : une table NEUVE netz_schritt_teile_erledigt (vorgang, partie, qui, quand), lue et écrite par ces seules fonctions,
--   service_role seul ; aucune colonne ajoutée ailleurs ; aucune donnée métier modifiée ; 0 DELETE ; aucune table de paie lue.
-- Inverse : supabase/rollback/20261207210500_netz_schritt_profil_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé AN).
-- =============================================================================

do $sp$
begin
  if to_regprocedure('public.netz_schritt_erledigt(uuid)') is null or to_regprocedure('public.netz_schritt_ende_meine()') is null
     or to_regprocedure('public.netz_profil_traegt(jsonb,uuid)') is null or to_regprocedure('public.netz_profil_mitglieder(text)') is null
     or to_regprocedure('public.netz_teile_an()') is null or to_regprocedure('public.netz_teile_lohn_schritt(text,integer,jsonb)') is null
     or to_regprocedure('public.netz_teile_lohn_darf(text,jsonb,text,boolean)') is null then
    raise exception '20261207210500 : 20261204201990, 20261206120500 et 20261207070500 doivent être posées avant' using errcode = 'P0001';
  end if;
end
$sp$;

-- ① l'interrupteur ------------------------------------------------------------------------------------------------------------
create or replace function public.netz_schritt_profil_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value ->> 'netz:schritt_profil_1207' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.netz_schritt_profil_an() from public, anon, authenticated;
grant execute on function public.netz_schritt_profil_an() to service_role;

-- ② l'état par partie d'une étape du moteur (une ligne par partie faite ; jamais effacée par ce lot) ----------------------------
create table if not exists public.netz_schritt_teile_erledigt (
  vorgang_id   uuid not null,
  teil         int  not null check (teil between 1 and 8),
  erledigt_von uuid not null,
  erledigt_am  timestamptz not null default now(),
  primary key (vorgang_id, teil)
);
alter table public.netz_schritt_teile_erledigt enable row level security;
revoke all on public.netz_schritt_teile_erledigt from public, anon, authenticated, service_role;
grant select, insert on public.netz_schritt_teile_erledigt to service_role;

-- ③ par quel profil (ou quelles parties) un compte tient-il l'étape `nr` du modèle ? null : clé AUS, pas membre, garde Lohn.
--   { art: 'profil', profil } | { art: 'teile', teile: [rangs], anzahl }
create or replace function public.netz_schritt_profil_rolle(p_ablauf text, p_nr int, p_wer uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_s jsonb;
  v_p text;
  v_k int[];
begin
  if not public.netz_schritt_profil_an() or p_wer is null or p_ablauf is null or p_nr is null then
    return null;
  end if;
  select s.value into v_s
    from public.tagesbericht_ablaeufe a,
         jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s(value)
   where a.id = p_ablauf and (s.value ->> 'nr') = p_nr::text
   limit 1;
  if v_s is null or jsonb_typeof(v_s) <> 'object' then
    return null;
  end if;
  if jsonb_typeof(v_s -> 'profil') = 'string' then
    v_p := v_s ->> 'profil';
    -- le membre du lot 1 (clé du lot 1 AN ; drole/droles, disposition, aktiv) ; « was zum Lohn geht, bleibt beim Lohn »
    if public.netz_profil_traegt(v_s, p_wer)
       and (v_p = 'lohn' or not public.netz_teile_lohn_schritt(p_ablauf, p_nr, v_s) or public.netz_teile_lohn_darf(p_ablauf, v_s, v_p, false)) then
      return jsonb_build_object('art', 'profil', 'profil', v_p);
    end if;
    return null;
  end if;
  if jsonb_typeof(v_s -> 'teile') = 'array' and public.netz_teile_an() then
    select array_agg(t.o::int order by t.o) into v_k
      from jsonb_array_elements(v_s -> 'teile') with ordinality t(value, o)
     where t.o <= 8 and jsonb_typeof(t.value -> 'profil') = 'string'
       and p_wer = any (public.netz_profil_mitglieder(t.value ->> 'profil'))
       and ((t.value ->> 'profil') = 'lohn' or not public.netz_teile_lohn_schritt(p_ablauf, p_nr, v_s)
            or public.netz_teile_lohn_darf(p_ablauf, v_s, t.value ->> 'profil', true));
    if v_k is not null then
      return jsonb_build_object('art', 'teile', 'teile', to_jsonb(v_k), 'anzahl', least(jsonb_array_length(v_s -> 'teile'), 8));
    end if;
  end if;
  return null;
end;
$$;
revoke all on function public.netz_schritt_profil_rolle(text, int, uuid) from public, anon, authenticated;
grant execute on function public.netz_schritt_profil_rolle(text, int, uuid) to service_role;

-- ④ l'étape est-elle « à moi » par mon profil (ou une de MES parties encore ouverte) ? clé AUS : false
create or replace function public.netz_schritt_profil_offen(p_vorgang uuid, p_ablauf text, p_nr int, p_wer uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_r jsonb := public.netz_schritt_profil_rolle(p_ablauf, p_nr, p_wer);
begin
  if v_r is null then
    return false;
  end if;
  if v_r ->> 'art' = 'profil' then
    return true;
  end if;
  return exists (select 1 from jsonb_array_elements_text(v_r -> 'teile') k(t)
                  where not exists (select 1 from public.netz_schritt_teile_erledigt e
                                     where e.vorgang_id = p_vorgang and e.teil = k.t::int));
end;
$$;
revoke all on function public.netz_schritt_profil_offen(uuid, text, int, uuid) from public, anon, authenticated;
grant execute on function public.netz_schritt_profil_offen(uuid, text, int, uuid) to service_role;

-- ⑤ « Erledigt » d'un membre de partie : ses parties notées ; null = toutes les parties faites (on ferme) ou pas une partie ;
--   sinon la réponse « l'étape reste ouverte ». Appelée sous le verrou du Vorgang (select … for update de netz_schritt_erledigt).
create or replace function public.netz_schritt_profil_teil(p_vorgang uuid, p_rolle jsonb, p_wer uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_n int;
  v_f int;
begin
  if p_rolle is null or (p_rolle ->> 'art') is distinct from 'teile' or p_vorgang is null or p_wer is null then
    return null;
  end if;
  v_n := (p_rolle ->> 'anzahl')::int;
  insert into public.netz_schritt_teile_erledigt (vorgang_id, teil, erledigt_von)
  select p_vorgang, k.t::int, p_wer from jsonb_array_elements_text(p_rolle -> 'teile') k(t)
  on conflict (vorgang_id, teil) do nothing;
  select count(*) into v_f from public.netz_schritt_teile_erledigt e where e.vorgang_id = p_vorgang and e.teil between 1 and v_n;
  if v_f >= v_n then
    return null;
  end if;
  return jsonb_build_object('vorgang', p_vorgang, 'stand', 'offen', 'teile', jsonb_build_object('fertig', v_f, 'anzahl', v_n));
end;
$$;
revoke all on function public.netz_schritt_profil_teil(uuid, jsonb, uuid) from public, anon, authenticated;
grant execute on function public.netz_schritt_profil_teil(uuid, jsonb, uuid) to service_role;

-- ⑥ la liste de netz_schritt_ende_meine sous la clé AN : la requête d'hier À L'IDENTIQUE, le filtre « porteur = moi » élargi
--   à « ou membre de son profil / d'une de mes parties ouvertes ». Jamais une autre personne, jamais un nom, jamais l'objet.
create or replace function public.netz_schritt_profil_meine(p_wer uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('schritte', coalesce((
    select jsonb_agg(jsonb_build_object('vorgang', x.id, 'ablauf', x.ablauf_id, 'name', coalesce(nullif(b.name, ''), x.ablauf_id), 'nr', x.nr,
             'anzahl', (select count(*) from jsonb_array_elements(case when jsonb_typeof(b.schritte) = 'array' then b.schritte else '[]'::jsonb end) s),
             'titel', (select s ->> 'titel' from jsonb_array_elements(case when jsonb_typeof(b.schritte) = 'array' then b.schritte else '[]'::jsonb end) s where (s ->> 'nr') = x.nr::text limit 1),
             'frist', x.frist) order by x.frist nulls last, x.eroeffnet_am, x.id)
      from public.netz_motor_vorgaenge x
      left join public.tagesbericht_ablaeufe b on b.id = x.ablauf_id
     where (x.traeger = p_wer or public.netz_schritt_profil_offen(x.id, x.ablauf_id, x.nr, p_wer))
       and x.stand = 'offen' and x.herkunft = 'motor'), '[]'::jsonb));
$$;
revoke all on function public.netz_schritt_profil_meine(uuid) from public, anon, authenticated;
grant execute on function public.netz_schritt_profil_meine(uuid) to service_role;

-- >>> lot SP : les deux corps de 20261204201990 À L'OCTET + lignes « -- lot SP » (sans elles : le corps d'avant, banc)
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

