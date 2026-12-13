-- =============================================================================
-- 20261213730600 · ZWILLING Q3 — LES PROPOSITIONS DU RÉSEAU MESURÉES EN HEURES (t3, 13.12.2026 ; numéro réservé par Z1)
-- Lignes 135 / O3 (« les propositions calculent les options du régulateur »), part Netz. Clé zwilling:q3_konzept_1213
-- (AUS par défaut) — la même clé que tout Q3. Fiche : docs/schalter/zwilling-q3-konzept-1213.md.
--
-- Une proposition du réseau (tagesbericht_netz_vorschlaege) ne porte que son Anlass « typ:objekt » ; l'objet est celui de
-- la Glocke qui l'a fait naître (coalesce(quelle_id, ref_id), 20261128900300 ④). Cette fonction RELIT ce lien, sans rien
-- deviner : une Glocke dont ref_tabelle = 'schichten' (ref_id = la Schicht) ou 'zuweisungen' (ref_id → schicht_id) donne
-- la Schicht ; un objet qui EST l'id d'une Schicht aussi. Les heures = von → bis de la Schicht (bis ≤ von : passage de
-- minuit, + 24 h) ; horaire absent → heures inconnues (null), jamais 0. Une Schicht « storniert » ne compte pas. Tout autre
-- objet (Antrag, Rechnung, Kalender, dossier…) reste « nicht messbar », avec son motif.
--
--   ① zwilling_q3_konzept_an() — NEUVE : lit la clé dans app_config.read_from (service_role seulement).
--   ② zwilling_q3_netz_wirkung() — NEUVE, LECTURE SEULE (stable) : sans compte connecté → 42501 ; AUS → 42501
--      « ausgeschaltet » ; sinon les propositions
--      que l'appelant a DÉJÀ le droit de voir, telles que tagesbericht_netz_vorschlaege_lesen() les lui rend (même garde :
--      Netz éteint → 42501, Leitung, Einsatzleitung et fonctions de ses Abteilungen, Büro sans fonction → rien), chacune
--      avec { id, tun, ablauf_name, gemessen, grund, schichten, stunden, baustelle, ab } (tun et le NOM de l'Ablauf : ce
--      que la liste du Netz montre déjà à l'appelant). Aucune donnée personnelle (ni nom de personne, ni texte de Glocke,
--      ni titre) : seulement l'Ablauf, la Baustelle, le jour et les heures de la Schicht.
--
-- CLASSE DE TABLE : aucune table créée ni modifiée. Lues : app_config, notifications (ref_tabelle, ref_id, quelle_id — jamais
-- titel / text / ziel), schichten, zuweisungen (schicht_id), baustellen (name), tagesbericht_ablaeufe (name), et la
-- fonction de lecture du Netz.
-- PAIE : aucun lien (aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue).
-- ADDITIF : deux fonctions neuves ; aucune ligne écrite ni effacée ; aucun corps existant réécrit.
-- Inverse : supabase/rollback/20261213730600_q3_netz_wirkung_inverse.sql (les deux fonctions tombent ; rien d'effacé).
-- Banc : src/modules/zwillingRegler/__tests__/q3-netz-wirkung-pglite.test.js ; liste de vertretung-pglite.
-- =============================================================================

-- Aucune garde « posé avant » : une fonction plpgsql ne résout ses références qu'à l'appel ; un monde sans le moteur du Netz
-- (certains bancs ne jouent qu'une part des migrations) pose donc ces fonctions sans erreur, et l'appel y répond par l'erreur
-- de la fonction manquante — que le client lit « nicht gelesen ».

-- ① la clé ------------------------------------------------------------------------------------------------------------
create or replace function public.zwilling_q3_konzept_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:q3_konzept_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_q3_konzept_an() from public, anon, authenticated;
grant execute on function public.zwilling_q3_konzept_an() to service_role;

-- ② la lecture --------------------------------------------------------------------------------------------------------
create or replace function public.zwilling_q3_netz_wirkung()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_liste jsonb;
  v jsonb;
  v_objekt text;
  v_ids uuid[];
  v_n int;
  v_h numeric;
  v_unbekannt int;
  v_bs text;
  v_ab date;
  v_kopf jsonb;
  aus jsonb := '[]'::jsonb;
begin
  -- l'appelant d'abord : un compte connecté (anon et sans session → 42501), puis la clé, puis le droit de la liste du Netz
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '42501';
  end if;
  if not public.zwilling_q3_konzept_an() then
    raise exception 'Diese Ansicht ist ausgeschaltet' using errcode = '42501';
  end if;
  -- LE droit de voir : exactement celui de la liste du Netz (elle lève 42501 si le Netz est éteint ou l'appelant sans droit)
  v_liste := public.tagesbericht_netz_vorschlaege_lesen();
  for v in select * from jsonb_array_elements(coalesce(v_liste, '[]'::jsonb)) loop
    -- « typ:objekt » : le type est un mot (^[a-z][a-z0-9_]*), l'objet est tout ce qui suit le premier deux-points
    v_objekt := case when position(':' in coalesce(v ->> 'anlass', '')) > 0
                     then substr(v ->> 'anlass', position(':' in v ->> 'anlass') + 1) else '' end;
    v_ids := '{}';
    if v_objekt <> '' then
      select coalesce(array_agg(distinct s.id), '{}') into v_ids
        from public.schichten s
       where s.status::text <> 'storniert'
         and (s.id::text = v_objekt
              or s.id in (select n.ref_id from public.notifications n
                           where n.ref_tabelle = 'schichten' and n.ref_id is not null
                             and (n.quelle_id = v_objekt or n.ref_id::text = v_objekt))
              or s.id in (select z.schicht_id from public.zuweisungen z
                           join public.notifications n on n.ref_tabelle = 'zuweisungen' and n.ref_id = z.id
                          where n.quelle_id = v_objekt or n.ref_id::text = v_objekt));
    end if;
    v_kopf := jsonb_build_object('id', v ->> 'id', 'tun', v ->> 'tun',
      'ablauf_name', (select a.name from public.tagesbericht_ablaeufe a where a.id = v ->> 'ablauf_id'));
    v_n := coalesce(cardinality(v_ids), 0);
    if v_n = 0 then
      aus := aus || jsonb_build_array(v_kopf || jsonb_build_object('gemessen', false,
        'grund', case when v_objekt = '' then 'ohne_objekt' else 'ohne_schicht' end,
        'schichten', 0, 'stunden', null, 'baustelle', null, 'ab', null));
      continue;
    end if;
    select round(sum(case when s.von is null or s.bis is null then 0
                          else extract(epoch from (s.bis - s.von)) / 3600.0 + case when s.bis <= s.von then 24 else 0 end end)::numeric, 1),
           count(*) filter (where s.von is null or s.bis is null),
           min(s.datum),
           case when count(distinct s.baustelle_id) = 1 then min(b.name) else null end
      into v_h, v_unbekannt, v_ab, v_bs
      from public.schichten s left join public.baustellen b on b.id = s.baustelle_id
     where s.id = any (v_ids);
    aus := aus || jsonb_build_array(v_kopf || jsonb_build_object('gemessen', true,
      'grund', case when v_unbekannt = v_n then 'ohne_uhrzeit' else null end,
      'schichten', v_n, 'stunden', case when v_unbekannt = v_n then null else v_h end,
      'baustelle', v_bs, 'ab', v_ab));
  end loop;
  return aus;
end;
$$;
revoke all on function public.zwilling_q3_netz_wirkung() from public, anon;
grant execute on function public.zwilling_q3_netz_wirkung() to authenticated, service_role;
