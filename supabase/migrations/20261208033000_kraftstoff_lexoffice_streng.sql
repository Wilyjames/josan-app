-- =============================================================================
-- 20261208033000_kraftstoff_lexoffice_streng.sql — M3 (08.12.2026), ordre de la propriétaire :
--  « à l'envoi du Tankbeleg ça doit prüfen si le même Tankbeleg est déjà à Lexoffice, sinon ça doit refuser ».
-- SOUS LA CLÉ SERVEUR read_from["kraftstoff:lexoffice_streng_1208"] (absente = AUS), effective SEULEMENT avec
--  read_from["kraftstoff:lexoffice_schon_da_1208"] = "an" (migration 20261208032000, qui doit être posée avant).
-- AUS : les deux fonctions redéfinies se comportent comme dans 20261208032000 (seule une branche « streng_an() » s'ajoute,
--  fausse sous AUS) ; la fonction neuve rend 55000.
--
-- CE QUE POSE CE FICHIER :
--   ① kraftstoff_lexoffice_streng_an() — les DEUX clés (definer, à personne) ;
--   ② kraftstoff_lexoffice_streng_auftrag(beleg, teil) — authenticated : la garde de la Freigabe (kraftstoff_lexoffice_tor :
--      clé 1201, compte, kraftstoff.bearbeiten ou sonder.vollzugriff) + la clé streng ; rend l'unité à vérifier (id, statut,
--      numéro TB-…, montant, date, nom pour l'indice, voucher oui/non). Appelée par la fonction de bord lexoffice-tankbeleg
--      (action « pruefen ») AVEC LE JETON de l'utilisateur : c'est elle qui juge le droit (42501 → 403) ;
--   ③ kraftstoff_lexoffice_doch_senden — redéfinie : AN → 55000 (« Doch senden » n'existe plus) ;
--   ④ kraftstoff_lexoffice_schon_da_melden — redéfinie : AN → une ligne « doch senden » réclamée par le passage peut être
--      marquée (la fonction de bord ignore ce drapeau sous AN), et le drapeau retombe ;
--   ⑤ (2e ordre, « la Prüfung doit se faire EN AMONT … il ne doit plus pouvoir être envoyé ») :
--      · kraftstoff_lexoffice_freigeben — redéfinie (corps de 20261201005130 + une garde) : AN → 55000 pour une unité
--        bereits_in_lexoffice ou gesendet (erneut_freigeben les refuse déjà : trocken / aufgegeben seuls) ;
--      · kraftstoff_lexoffice_vorab_holen(menge) — service_role : les unités en attente JAMAIS vérifiées (ou changées
--        depuis : abgleich_am < aktualisiert_am), pour la vérification d'avance du passage (fonction de bord) ;
--      · streng_auftrag rend aussi « geprueft_aktuell » (déjà vérifiée, rien n'a changé) et le Treffer stocké.
-- PAIE : aucun lien.
-- Bancs : src/__tests__/lexoffice-streng-1208/ ; fiche docs/schalter/kraftstoff-lexoffice-streng-1208.md
-- Inverse : supabase/rollback/20261208033000_kraftstoff_lexoffice_streng_inverse.sql (jamais jouée d'office).
-- Rejouable.
-- =============================================================================

-- ① ---------------------------------------------------------------------------------
create or replace function public.kraftstoff_lexoffice_streng_an()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return public.kraftstoff_lexoffice_schon_da_an()
     and coalesce((select value->>'kraftstoff:lexoffice_streng_1208' from public.app_config where key='read_from'),'') = 'an';
end;
$$;
revoke all on function public.kraftstoff_lexoffice_streng_an() from public, anon, authenticated, service_role;

-- ② ---------------------------------------------------------------------------------
create or replace function public.kraftstoff_lexoffice_streng_auftrag(p_beleg_id text, p_teil_id text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_id bigint;
  r public.kraftstoff_lexoffice_belege;
begin
  if not public.kraftstoff_lexoffice_streng_an() then
    raise exception using errcode = '55000', message = 'Lexoffice-Prüfung vor der Freigabe ist nicht eingeschaltet';
  end if;
  v_id := public.kraftstoff_lexoffice_tor(p_beleg_id, p_teil_id);   -- 55000 / 42501 / 22023, comme la Freigabe
  select * into r from public.kraftstoff_lexoffice_belege b where b.id = v_id;
  return jsonb_build_object('id', r.id, 'status', r.status, 'voucher_nummer', r.voucher_nummer,
    'hat_voucher', r.lexoffice_voucher_id is not null,
    'betrag', coalesce(r.betrag_manuell, case when r.status = 'wartet_freigabe' then r.betrag_aktuell else r.betrag_gesendet end, r.betrag_aktuell),
    'beleg_datum', to_char(r.beleg_datum, 'YYYY-MM-DD'),
    'kontakt_name', coalesce(r.bezeichnung, public.kraftstoff_lexoffice_name(r.beleg_id)),
    'geprueft_aktuell', r.abgleich_am is not null and r.abgleich_am >= r.aktualisiert_am,
    'abgleichbar', public.kraftstoff_lexoffice_abgleichbar(r),
    'schon_da_nummer', r.schon_da_nummer, 'schon_da_datum', to_char(r.schon_da_datum, 'YYYY-MM-DD'), 'schon_da_betrag', r.schon_da_betrag);
end;
$$;
revoke all on function public.kraftstoff_lexoffice_streng_auftrag(text, text) from public, anon, service_role;
grant execute on function public.kraftstoff_lexoffice_streng_auftrag(text, text) to authenticated;

-- ③ « Doch senden » (corps de 20261208032000 + la garde streng) ------------------------
create or replace function public.kraftstoff_lexoffice_doch_senden(p_beleg_id text, p_teil_id text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_id bigint := public.kraftstoff_lexoffice_tor(p_beleg_id, p_teil_id);
  r public.kraftstoff_lexoffice_belege;
begin
  if not public.kraftstoff_lexoffice_schon_da_an() then
    raise exception using errcode = '55000', message = 'Lexoffice-Abgleich ist nicht eingeschaltet';
  end if;
  -- M3 08.12 kraftstoff:lexoffice_streng_1208 (AUS : rien) : AN, un Beleg déjà dans Lexoffice n'est JAMAIS envoyé une 2e fois
  if public.kraftstoff_lexoffice_streng_an() then
    raise exception using errcode = '55000', message = 'Doch senden ist abgeschaltet — dieser Tankbeleg ist bereits in Lexoffice und wird nicht gesendet';
  end if;
  select * into r from public.kraftstoff_lexoffice_belege b where b.id = v_id for update;
  if r.status <> 'bereits_in_lexoffice' or r.erledigt_am is not null or r.zurueckgezogen_am is not null then
    raise exception using errcode = '55000', message = 'Nur ein Beleg „bereits in Lexoffice“, der nicht erledigt ist, kann doch gesendet werden';
  end if;
  update public.kraftstoff_lexoffice_belege
     set status = 'wartet', doch_senden = true, versuche = 0, naechster_versuch = now(), letzter_fehler = null, lease_bis = null,
         betrag_gesendet = case when lexoffice_voucher_id is null then betrag_aktuell else betrag_gesendet end,
         freigegeben_von = auth.uid(), freigegeben_am = now(), aktualisiert_am = now(),
         aenderungen = aenderungen || jsonb_build_array(jsonb_build_object('feld', 'doch_senden', 'vorher', r.status,
           'nachher', 'wartet', 'von', auth.uid(), 'am', now(), 'grund', coalesce(r.schon_da_nummer, 'ohne_nummer')))
   where id = v_id;
  return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'status', 'wartet', 'doch_senden', true);
end;
$$;
revoke all on function public.kraftstoff_lexoffice_doch_senden(text, text) from public, anon, service_role;
grant execute on function public.kraftstoff_lexoffice_doch_senden(text, text) to authenticated;

-- ④ melden (corps de 20261208032000 + la branche streng) -------------------------------
create or replace function public.kraftstoff_lexoffice_schon_da_melden(p_id bigint, p_treffer jsonb, p_quelle text)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  r public.kraftstoff_lexoffice_belege;
  v_ok boolean;
  v_vid text; v_nr text; v_datum date; v_betrag numeric; v_anzahl int;
begin
  if p_quelle is null or p_quelle not in ('versand', 'abgleich') then
    raise exception using errcode = '22023', message = 'p_quelle: versand oder abgleich';
  end if;
  if not (public.kraftstoff_lexoffice_an() and public.kraftstoff_lexoffice_schon_da_an()) then
    raise exception using errcode = '55000', message = 'Lexoffice-Abgleich ist nicht eingeschaltet';
  end if;
  select * into r from public.kraftstoff_lexoffice_belege b where b.id = p_id for update;
  if not found then
    return 'unbekannt';
  end if;
  if p_quelle = 'versand' then
    -- la ligne réclamée par CE passage (bail en cours), sans voucher : rien n'a été créé
    -- M3 08.12 streng (AUS : la condition d'hier) : AN, « Doch senden » ne protège plus une ligne du marquage
    v_ok := r.status in ('wartet', 'fehler') and r.lexoffice_voucher_id is null and r.lease_bis is not null
            and (not r.doch_senden or public.kraftstoff_lexoffice_streng_an());
  else
    v_ok := public.kraftstoff_lexoffice_abgleichbar(r);
  end if;
  if not v_ok then
    return r.status;
  end if;
  if jsonb_typeof(p_treffer) is distinct from 'object' then
    -- aucun voucher semblable : seul l'Abgleich à blanc le note
    if p_quelle = 'abgleich' then
      update public.kraftstoff_lexoffice_belege set abgleich_am = now(), abgleich_treffer = false, aktualisiert_am = now() where id = p_id;
    end if;
    return r.status;
  end if;
  v_vid := case when (p_treffer ->> 'voucher_id') ~ '^[0-9a-fA-F-]{36}$' then lower(p_treffer ->> 'voucher_id') end;
  v_nr := case when (p_treffer ->> 'nummer') ~ '^[A-Za-z0-9 _./#-]{1,40}$' then p_treffer ->> 'nummer' end;
  begin
    v_datum := case when (p_treffer ->> 'datum') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then (p_treffer ->> 'datum')::date end;
  exception when others then v_datum := null; end;
  v_betrag := case when (p_treffer ->> 'betrag') ~ '^[0-9]{1,7}(\.[0-9]{1,2})?$' then (p_treffer ->> 'betrag')::numeric end;
  v_anzahl := case when (p_treffer ->> 'anzahl') ~ '^[0-9]{1,2}$' then greatest(1, (p_treffer ->> 'anzahl')::int) else 1 end;
  update public.kraftstoff_lexoffice_belege
     set status = 'bereits_in_lexoffice', schon_da_vorher = r.status, schon_da_am = now(),
         schon_da_voucher_id = v_vid, schon_da_nummer = v_nr, schon_da_datum = v_datum, schon_da_betrag = v_betrag,
         schon_da_name_gleich = case when jsonb_typeof(p_treffer -> 'name_gleich') = 'boolean' then (p_treffer ->> 'name_gleich')::boolean end,
         schon_da_anzahl = v_anzahl, abgleich_am = case when p_quelle = 'abgleich' then now() else abgleich_am end,
         abgleich_treffer = case when p_quelle = 'abgleich' then true else abgleich_treffer end,
         lease_bis = null, letzter_fehler = null, aktualisiert_am = now(),
         doch_senden = case when public.kraftstoff_lexoffice_streng_an() then false else doch_senden end   -- M3 08.12 streng (AUS : inchangé)
   where id = p_id;
  return 'bereits_in_lexoffice';
end;
$$;
revoke all on function public.kraftstoff_lexoffice_schon_da_melden(bigint, jsonb, text) from public, anon, authenticated;
grant execute on function public.kraftstoff_lexoffice_schon_da_melden(bigint, jsonb, text) to service_role;

-- ⑤ Freigabe (corps de 20261201005130 + la garde streng) ---------------------------------
create or replace function public.kraftstoff_lexoffice_freigeben(p_beleg_id text, p_teil_id text default null,
  p_bezeichnung text default null, p_betrag numeric default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_id bigint := public.kraftstoff_lexoffice_tor(p_beleg_id, p_teil_id);
  r public.kraftstoff_lexoffice_belege;
begin
  select * into r from public.kraftstoff_lexoffice_belege b where b.id = v_id for update;
  if r.status = 'verworfen' then
    raise exception using errcode = '55000', message = 'Nicht mehr angenommen — dieser Tankbeleg wird nicht an Lexoffice gesendet';
  end if;
  -- M3 08.12 kraftstoff:lexoffice_streng_1208 (AUS : rien) : un Beleg déjà dans Lexoffice (trouvé, ou envoyé par l'app)
  -- n'est JAMAIS libéré à nouveau — refus explicite (hier : l'état rendu, « schon »)
  if r.status in ('bereits_in_lexoffice', 'gesendet') and public.kraftstoff_lexoffice_streng_an() then
    raise exception using errcode = '55000', message = 'Dieser Tankbeleg ist bereits in Lexoffice — er wird nicht (erneut) gesendet';
  end if;
  if r.status <> 'wartet_freigabe' then
    -- déjà libérée : rend l'état, jamais un second envoi ; des valeurs jointes ne passent plus
    return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'status', r.status, 'schon', true);
  end if;
  if p_bezeichnung is not null or p_betrag is not null then
    perform public.kraftstoff_lexoffice_werte_setzen(v_id, p_bezeichnung, p_betrag, auth.uid());
  end if;
  update public.kraftstoff_lexoffice_belege
     set status = 'wartet', betrag_gesendet = betrag_aktuell, freigegeben_von = auth.uid(), freigegeben_am = now(),
         naechster_versuch = now(), aktualisiert_am = now()
   where id = v_id;
  return jsonb_build_object('beleg_id', r.beleg_id, 'teil_id', r.teil_id, 'status', 'wartet', 'schon', false);
end;
$$;
revoke all on function public.kraftstoff_lexoffice_freigeben(text, text, text, numeric) from public, anon, service_role;
grant execute on function public.kraftstoff_lexoffice_freigeben(text, text, text, numeric) to authenticated;

-- ⑤ la vérification d'avance : les unités en attente jamais vérifiées (ou changées depuis) -------
create or replace function public.kraftstoff_lexoffice_vorab_holen(p_menge int default 20)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v jsonb;
begin
  if not (public.kraftstoff_lexoffice_an() and public.kraftstoff_lexoffice_streng_an()) then
    return '[]'::jsonb;
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', x.id, 'voucher_nummer', x.voucher_nummer,
           'betrag', coalesce(x.betrag_manuell, case when x.status = 'wartet_freigabe' then x.betrag_aktuell else x.betrag_gesendet end, x.betrag_aktuell),
           'beleg_datum', to_char(x.beleg_datum, 'YYYY-MM-DD'),
           'kontakt_name', coalesce(x.bezeichnung, public.kraftstoff_lexoffice_name(x.beleg_id))) order by x.eingereiht_am, x.id), '[]'::jsonb)
    into v
    from (select b.* from public.kraftstoff_lexoffice_belege b
           where public.kraftstoff_lexoffice_abgleichbar(b)
             and (b.abgleich_am is null or b.abgleich_am < b.aktualisiert_am)
           order by b.eingereiht_am, b.id
           limit least(greatest(coalesce(p_menge, 20), 1), 100)) x;
  return v;
end;
$$;
revoke all on function public.kraftstoff_lexoffice_vorab_holen(int) from public, anon, authenticated;
grant execute on function public.kraftstoff_lexoffice_vorab_holen(int) to service_role;
