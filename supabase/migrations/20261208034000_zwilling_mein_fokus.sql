-- =============================================================================
-- 20261208034000 · « MEIN DIGITALER ZWILLING » — FOKUS : NUR WAS ZU MEINEN FUNKTIONEN GEHÖRT (M3 hotfix, 08.12.2026 ;
-- clé zwilling:mein_fokus_1208, read_from, SERVEUR ET CLIENT). BROUILLON — POSÉ PAR M3 SEULEMENT, après relecture.
-- Prérequis : 20261204201990 (T1-greffe), 20261207210500 (lot SP), 20261125200000 (D1, tagesbericht_traeger_am).
--
-- LE DÉFAUT (capture de la propriétaire, 08.12 : profil « Buchhaltung & Digitalisierung », 7 étapes Fuhrpark / Führerschein /
-- Tank / Inventur / Audit sous « Vom Netz gestartete Schritte », alors que la carte du haut dit « Heute liegt nichts bei dir ») :
--   · netz_schritt_ende_meine liste un Vorgang du moteur à `traeger = moi`. Ce `traeger` est FIGÉ à l'ouverture du Vorgang
--     (netz_motor_vorgang_oeffnen : le porteur de la fonction CE JOUR-LÀ, netz_motor_traeger → tagesbericht_traeger_am) et
--     n'est JAMAIS relu : qui portait (ou remplaçait) une fonction le jour où le moteur a ouvert l'étape la garde pour toujours,
--     même quand la fonction est passée à quelqu'un d'autre ; le nouveau porteur, lui, ne la voit pas ;
--   · « Meine Schritte » (tagesbericht_mein_zwilling_lesen) suit, elle, les fonctions DU JOUR : d'où la contradiction à l'écran.
-- Aucune des 7 étapes de la capture n'appartient à la fonction « buchhaltung » (catalogue : fuhrpark_uebergabe, tank_ln,
-- ln_ausgang, lager_fuhrpark, material_logistik).
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : zwilling:mein_fokus_1208. Fiche docs/schalter/zwilling-mein-fokus-1208.md.
--  · AUS (absente, « aus », « AN », « true », vide) : les deux corps redéfinis sont ceux de 20261207210500 PLUS une ligne
--    « -- lot MF » chacun, sans effet (les aides rendent false d'abord) : l'app d'avant, à l'octet (banc : prosrc sans les
--    lignes = le corps de 20261207210500 ; même réponse).
--  · AN :
--    ① netz_schritt_ende_meine : un Vorgang ouvert du moteur est à moi si le porteur DU JOUR de SA fonction est moi
--      (titulaire, ou remplaçant que D1 désigne : tagesbericht_traeger_am(funktion_id, tagesbericht_heute())), OU si je suis
--      membre de son profil / d'une de ses parties ouvertes (lot SP, inchangé, sous ses clés). Le `traeger` figé ne compte
--      plus. Fonction sans porteur ce jour (ungedeckt) : l'étape n'est montrée à personne par la fonction (le moteur
--      l'escalade comme avant). Chaque ligne porte en plus `via` ('funktion' | 'profil') et `funktion` (nom de la fonction) ;
--    ② netz_schritt_erledigt : le porteur du jour peut fermer l'étape (comme le porteur figé, la Leitung, le membre du
--      profil — inchangés) ; ni porteur du jour ni porteur figé ni Leitung ni membre : le refus d'hier (42501).
-- Rien n'est écrit dans les données (lecture seule de plus) ; aucune table ; aucune lecture de paie ; 0 DELETE.
-- GARDE md5 : les deux corps en place doivent être ceux de 20261207210500 (md5 prosrc 5851ec682ec81b64c5580139986bd5db /
--   4ab930cfb69706cff3631c0ee351d4de) ou ceux de ce fichier (f7b5810b4beb237b408e9f41b69844a3 / 5ea9acb1bff13e980a2ffba09034a7b5, rejouable) ; sinon 55000, rien n'est écrit.
-- Inverse : supabase/rollback/20261208034000_zwilling_mein_fokus_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé AN).
-- =============================================================================

do $mf$
declare
  v_e text;
  v_m text;
begin
  if to_regprocedure('public.netz_schritt_erledigt(uuid)') is null or to_regprocedure('public.netz_schritt_ende_meine()') is null
     or to_regprocedure('public.netz_schritt_profil_offen(uuid,text,integer,uuid)') is null or to_regprocedure('public.netz_schritt_profil_an()') is null
     or to_regprocedure('public.netz_motor_traeger(text,date)') is null or to_regprocedure('public.tagesbericht_heute()') is null then
    raise exception '20261208034000 : 20261204201990, 20261207210500 et 20261125200000 doivent être posées avant' using errcode = 'P0001';
  end if;
  select md5(p.prosrc) into v_e from pg_proc p where p.oid = to_regprocedure('public.netz_schritt_erledigt(uuid)');
  select md5(p.prosrc) into v_m from pg_proc p where p.oid = to_regprocedure('public.netz_schritt_ende_meine()');
  if v_e not in ('5851ec682ec81b64c5580139986bd5db', 'f7b5810b4beb237b408e9f41b69844a3') or v_m not in ('4ab930cfb69706cff3631c0ee351d4de', '5ea9acb1bff13e980a2ffba09034a7b5') then
    raise exception '20261208034000 : netz_schritt_erledigt / netz_schritt_ende_meine portent un corps inconnu (md5 % / %) — rien n''est écrit', v_e, v_m using errcode = '55000';
  end if;
end
$mf$;

-- ① l'interrupteur (seule la valeur exacte « an » allume ; toute erreur = AUS) ---------------------------------------------------
create or replace function public.zwilling_mein_fokus_an()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return coalesce((select (c.value::text)::jsonb ->> 'zwilling:mein_fokus_1208' from public.app_config c where c.key = 'read_from'), '') = 'an';
exception when others then
  return false;
end;
$$;
revoke all on function public.zwilling_mein_fokus_an() from public, anon, authenticated;
grant execute on function public.zwilling_mein_fokus_an() to service_role;

-- ② suis-je le porteur DU JOUR de cette fonction (titulaire ou remplaçant D1) ? clé AUS : false (EN PREMIER) ---------------------
create or replace function public.netz_schritt_fokus_traegt(p_funktion text, p_wer uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.zwilling_mein_fokus_an() or p_funktion is null or p_wer is null then
    return false;
  end if;
  return coalesce(public.netz_motor_traeger(p_funktion, public.tagesbericht_heute()) ->> 'traeger', '') = p_wer::text;
end;
$$;
revoke all on function public.netz_schritt_fokus_traegt(text, uuid) from public, anon, authenticated;
grant execute on function public.netz_schritt_fokus_traegt(text, uuid) to service_role;

-- ③ la liste sous la clé AN : la forme de netz_schritt_profil_meine (mêmes champs, même ordre) + `via` et `funktion` ;
--   le filtre « porteur figé » remplacé par « porteur DU JOUR de la fonction de l'étape » ; profil / parties : inchangés.
--   Le porteur du jour est lu UNE fois par fonction. Jamais une autre personne, jamais un nom, jamais l'objet (Anlass).
create or replace function public.netz_schritt_fokus_meine(p_wer uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with offen as (
    select x.* from public.netz_motor_vorgaenge x where x.stand = 'offen' and x.herkunft = 'motor'
  ), traeger as (
    select f.funktion_id, coalesce(public.netz_motor_traeger(f.funktion_id, public.tagesbericht_heute()) ->> 'traeger', '') wer
      from (select distinct o.funktion_id from offen o where o.funktion_id is not null) f
  ), meine as (
    select o.*, case when exists (select 1 from traeger t where t.funktion_id = o.funktion_id and t.wer = p_wer::text) then 'funktion' else 'profil' end via
      from offen o
     where p_wer is not null
       and (exists (select 1 from traeger t where t.funktion_id = o.funktion_id and t.wer = p_wer::text)
            or public.netz_schritt_profil_offen(o.id, o.ablauf_id, o.nr, p_wer))
  )
  select jsonb_build_object('schritte', coalesce((
    select jsonb_agg(jsonb_build_object('vorgang', x.id, 'ablauf', x.ablauf_id, 'name', coalesce(nullif(b.name, ''), x.ablauf_id), 'nr', x.nr,
             'anzahl', (select count(*) from jsonb_array_elements(case when jsonb_typeof(b.schritte) = 'array' then b.schritte else '[]'::jsonb end) s),
             'titel', (select s ->> 'titel' from jsonb_array_elements(case when jsonb_typeof(b.schritte) = 'array' then b.schritte else '[]'::jsonb end) s where (s ->> 'nr') = x.nr::text limit 1),
             'frist', x.frist, 'via', x.via, 'funktion', coalesce(nullif(f.name, ''), x.funktion_id)) order by x.frist nulls last, x.eroeffnet_am, x.id)
      from meine x
      left join public.tagesbericht_ablaeufe b on b.id = x.ablauf_id
      left join public.tagesbericht_funktionen f on f.id = x.funktion_id), '[]'::jsonb));
$$;
revoke all on function public.netz_schritt_fokus_meine(uuid) from public, anon, authenticated;
grant execute on function public.netz_schritt_fokus_meine(uuid) to service_role;

-- >>> lot MF : les deux corps de 20261207210500 À L'OCTET + une ligne « -- lot MF » chacun (sans elles : le corps d'avant, banc)
-- ⑦ (corps de 20261207210500 + 1 ligne « -- lot MF ») « Erledigt » du porteur (ou de la Leitung), par la porte existante netz_motor_ausfuehren -----------------------------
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
  if v_rolle is null and not v_leitung and v.traeger is distinct from v_wer and public.netz_schritt_fokus_traegt(v.funktion_id, v_wer) then v_rolle := '{"art":"fokus"}'::jsonb; end if;   -- lot MF : le porteur du JOUR de la fonction de l'étape (titulaire ou remplaçant D1) la ferme aussi (clé AUS : jamais)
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

-- ⑧ (corps de 20261207210500 + 1 ligne « -- lot MF ») mes étapes ouvertes nées du moteur (pour le bouton « Erledigt » de Meine Ablauf-Schritte) -----------------------------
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
  if public.zwilling_mein_fokus_an() then return public.netz_schritt_fokus_meine(v_wer); end if;   -- lot MF : la liste par MES fonctions du jour (+ mon profil / mes parties) ; clé AUS : jamais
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
