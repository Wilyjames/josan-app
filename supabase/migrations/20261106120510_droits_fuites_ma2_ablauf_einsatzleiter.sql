-- =============================================================================
-- 20261106120510_droits_fuites_ma2_ablauf_einsatzleiter.sql — DROITS-FUITES, après le tour 3 (06.11.2026)
--
-- CONSTAT (relecture T3, Ma-2, préexistant) : dokumente_ablauf_pruefen() (20260718400000:626) envoie à
--  l'Einsatzleiter « <type> läuft in 30 Tagen ab », ref ma_dokumente. Le masque de glocke_meldungen la
--  cache, mais le client lit notifications DIRECTEMENT (notifications/repository.js:1236) : l'EL apprend
--  le type médical et l'échéance. Atteignable dès que waechter_uhr.aktiv = true (prod : false).
-- CONSTAT (mi-2, préexistant) : erinnerungen (TL, EL, QM par erinnerungen.select) rend typ dokument_ablauf,
--  ref ma_dokumente et naechste_am (= ablauf_am) : une échéance d'une pièce, sans type ni personne.
--
-- GESTE :
--  ① dokumente_ablauf_pruefen : le texte destiné à l'EL ne nomme le type que s'il est CONNU et NON médical
--    (dokument_typen.kategorie nommée, autre que medizinisch — même règle que audit_med_verdeckt) ; sinon
--    « Ein Nachweis läuft in N Tagen ab. ». La Verwaltung (profil médical) garde le type. Rien d'autre ne change.
--  ② erinnerungen_select : une relance d'une pièce (ref_tabelle ma_dokumente) n'est rendue qu'à qui peut voir
--    son détail : audit_med_verdeckt (profil médical, la porteuse, type connu non médical) — fail-closed.
--  ③ Garde : waechter_uhr ne s'allume pas (aktiv = true) tant que dokumente_ablauf_pruefen ne porte pas le
--    correctif ① (repère « DROITS-FUITES Ma-2 » dans son corps). Une redéfinition sans lui rallume la fuite :
--    la garde refuse alors l'allumage (P0001).
--
-- DÉPEND de 20261106120500 (audit_med_verdeckt, med_maske) : à poser juste après elle.
--
-- ROLLBACK :
--   drop trigger if exists trg_df_waechter_ma2_garde on public.waechter_uhr ;
--   drop function if exists public.waechter_uhr_ma2_garde() ;
--   drop policy erinnerungen_select on public.erinnerungen ; la recréer de 20260717100000 (authorize('erinnerungen.select')) ;
--   drop function if exists public.erinnerung_med_verdeckt(text, uuid) ;
--   rejouer dokumente_ablauf_pruefen de 20260718400000 (revoke public / grant service_role de 20261026100000).
--   À défaire AVANT le rollback de 120500 (② appelle audit_med_verdeckt).
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.dokumente_ablauf_pruefen()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  r        record;
  v_tage   int;
  w        int;
  v_alerts int := 0;
  v_ev     bigint;
begin
  -- DROITS-FUITES Ma-2 (06.11.2026) : le texte de l'Einsatzleiter ne nomme qu'un type connu non médical.
  for r in
    select d.id, d.mitarbeiter_id, d.ablauf_am, d.typ_id, t.warnung_tage, t.name as typ_name,
           (nullif(btrim(coalesce(t.kategorie::text, '')), '') is not null and t.kategorie::text <> 'medizinisch') as typ_frei
    from public.ma_dokumente d
    join public.dokument_typen t on t.id = d.typ_id
    where d.deleted_at is null
  loop
    -- 1) Rafraîchir le snapshot du status (le temps a pu passer).
    update public.ma_dokumente
      set status = public.dokument_status_wert(r.ablauf_am, r.warnung_tage)
      where id = r.id
        and status is distinct from public.dokument_status_wert(r.ablauf_am, r.warnung_tage);

    if r.ablauf_am is null then
      continue;
    end if;
    v_tage := r.ablauf_am - current_date;

    -- 2) Alertes J-30 / J-7 (chaque palier une seule fois par document).
    for w in select unnest(r.warnung_tage) loop
      if v_tage = w then
        v_ev := public.log_event('dokument.ablauf_warnung', 'ma_dokumente', r.id,
          jsonb_build_object('tage', w, 'ablauf_am', r.ablauf_am),
          'dokument_warnung:' || r.id::text || ':' || w::text);
        if v_ev is not null then   -- pas déjà émis
          insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle)
          values ('dokument_ablauf', 'ma_dokumente', r.id, r.ablauf_am::timestamptz,
                  case when w >= 30 then 1 else 2 end, 'teamleiter');
          perform public.benachrichtige_rolle('verwaltung', 'dokument_ablauf', 'wichtig',
            'Dokument läuft ab', r.typ_name || ' läuft in ' || w || ' Tagen ab.',
            'ma_dokumente', r.id);
          perform public.benachrichtige_rolle('einsatzleiter', 'dokument_ablauf', 'wichtig',
            'Dokument läuft ab', case when r.typ_frei then r.typ_name else 'Ein Nachweis' end || ' läuft in ' || w || ' Tagen ab.',
            'ma_dokumente', r.id);
          v_alerts := v_alerts + 1;
        end if;
      end if;
    end loop;

    -- 3) Réévaluer le planbar (couvre le cas « expiré par écoulement du temps »).
    perform public.mitarbeiter_planbar_setzen(r.mitarbeiter_id);
  end loop;

  return jsonb_build_object('alerts', v_alerts);
end $$;
revoke execute on function public.dokumente_ablauf_pruefen() from public;
grant execute on function public.dokumente_ablauf_pruefen() to service_role;

-- ② ---------------------------------------------------------------------------
-- Une relance (erinnerungen) d'une pièce : cachée sauf profil médical, la porteuse, ou type connu non
-- médical — la règle de l'audit de ma_dokumente (audit_med_verdeckt), appliquée à la ligne visée.
-- Une pièce introuvable (purgée) : cachée (fail-closed). Les autres relances : inchangées.
create or replace function public.erinnerung_med_verdeckt(p_ref_tabelle text, p_ref_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v jsonb;
begin
  if coalesce(p_ref_tabelle, '') <> 'ma_dokumente' then return false; end if;
  if public.med_maske() = 'V' then return false; end if;
  select jsonb_build_object('typ_id', d.typ_id, 'mitarbeiter_id', d.mitarbeiter_id) into v
    from public.ma_dokumente d where d.id = p_ref_id;
  return public.audit_med_verdeckt(coalesce(v, '{}'::jsonb));
end;
$$;
revoke all on function public.erinnerung_med_verdeckt(text, uuid) from public, anon;
grant execute on function public.erinnerung_med_verdeckt(text, uuid) to authenticated, service_role;

drop policy if exists erinnerungen_select on public.erinnerungen;
create policy erinnerungen_select on public.erinnerungen
  for select to authenticated
  using ((select public.authorize('erinnerungen.select')) and not public.erinnerung_med_verdeckt(ref_tabelle, ref_id));

-- ③ ---------------------------------------------------------------------------
create or replace function public.waechter_uhr_ma2_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
begin
  if coalesce(new.aktiv, false)
     and position('DROITS-FUITES Ma-2' in coalesce((select p.prosrc from pg_proc p
                                                     where p.oid = to_regprocedure('public.dokumente_ablauf_pruefen()')), '')) = 0 then
    raise exception 'waechter_uhr : dokumente_ablauf_pruefen donne le type médical à l''Einsatzleiter (DROITS-FUITES Ma-2) — corriger avant d''allumer'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;
revoke all on function public.waechter_uhr_ma2_garde() from public, anon, authenticated;

drop trigger if exists trg_df_waechter_ma2_garde on public.waechter_uhr;
create trigger trg_df_waechter_ma2_garde
  before insert or update of aktiv on public.waechter_uhr
  for each row when (new.aktiv) execute function public.waechter_uhr_ma2_garde();
