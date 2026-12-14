-- =============================================================================
-- 20261214180100 · Z1 AUTO-VERW (14.12.2026) — domaine Verwaltung & Konformität.
-- LES NICHTKONFORMITÄTEN OUVERTES, CALCULÉES AU SERVEUR (jumeau des règles nk_frist_ueberschritten / nk_wirksamkeit_offen).
-- =============================================================================
-- CONSTAT : le registre des NK (state:nichtkonformitaeten, lib/audit/nichtkonformitaeten.js `nkOffeneSchritte`) calcule
--  deux files — « mesure en retard » et « efficacité à vérifier » — mais seulement dans le navigateur (règles de la file
--  nk_frist_ueberschritten et nk_wirksamkeit_offen, lib/entscheidungen.js, besitzer qm). Le serveur ne les voit pas.
-- DÉCISION DOK (14.12, contrôle des doublons travail/AUTO-VERW/DOUBLONS-1214.md) : PASSER PAR L'EXISTANT. Pas de tick ni
--  de cloche propres (une seule main, concept §7) : le Netz relancera, au niveau réglé, quand l'interface d'AUTO sera
--  publiée. Cette migration ne pose donc QUE le calcul, sans écriture, sans pg_cron, appelé par personne.
-- CE QUE POSE CETTE MIGRATION (additive) :
--  public.verw_nk_offene_schritte(p_jetzt) — LECTURE SEULE (stable), même règle que nkOffeneSchritte :
--    · garde du domaine (autopilot:verwaltung_1214 + zwilling:autopilot_1214) fausse → {lauf:"aus"} AVANT toute lecture ;
--    · registre illisible → {lauf:"quelle_unlesbar"} ;
--    · dossier ouvert (sans abschluss) ; mesure vivante (sans zurueckgezogenAm), non déclarée faite (gemeldetAm vide),
--      Frist (jour) < aujourd'hui (jour de Berlin) → « frist_ueberschritten » {nk, massnahme, frist} ;
--    · dossier ouvert sans contrôle d'efficacité, toutes les mesures vivantes déclarées faites → « wirksamkeit_offen » {nk} ;
--    · aucun nom (ni « verantwortlich », ni titre, ni texte libre du dossier) : des identifiants et une date.
-- RESTE HUMAIN : décider la mesure, la déclarer faite, vérifier l'efficacité, clore (R13 : un humain, une preuve).
-- DROITS : SECURITY DEFINER, search_path '' ; exécutable par PERSONNE. Aucune table neuve, aucune écriture, aucun DELETE,
--  aucune table de paie lue.
-- INVERSE : supabase/rollback/20261214180100_autopilot_verwaltung_nk_fristen_inverse.sql (retire la fonction).
-- BANC : src/modules/verwaltung/__tests__/autopilot-verw-nk-1214-pglite.test.js (parité avec nkOffeneSchritte).
-- =============================================================================

create or replace function public.verw_nk_offene_schritte(p_jetzt timestamptz default now())
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_alle jsonb; n jsonb; m jsonb; v_lebend jsonb; v_frist text;
  v_fristen jsonb := '[]'::jsonb; v_wirksam jsonb := '[]'::jsonb;
begin
  if not public.autopilot_verwaltung_an() then
    return jsonb_build_object('lauf', 'aus');
  end if;
  begin
    select a.value::jsonb into v_alle from public.app_state a where a.key = 'state:nichtkonformitaeten';
    if v_alle is null then v_alle := '[]'::jsonb; end if;
    if jsonb_typeof(v_alle) <> 'array' then raise exception 'keine Liste'; end if;
  exception when others then
    return jsonb_build_object('lauf', 'quelle_unlesbar');
  end;
  for n in select x from jsonb_array_elements(v_alle) x
            where jsonb_typeof(x) = 'object' and coalesce(x ->> 'id', '') ~ '^[A-Za-z0-9_.#|-]{1,80}$'
              and ((x -> 'abschluss') is null or jsonb_typeof(x -> 'abschluss') = 'null') loop
    select coalesce(jsonb_agg(y), '[]'::jsonb) into v_lebend
      from jsonb_array_elements(case when jsonb_typeof(n -> 'massnahmen') = 'array' then n -> 'massnahmen' else '[]'::jsonb end) y
     where jsonb_typeof(y) = 'object' and coalesce(y ->> 'zurueckgezogenAm', '') = '';
    -- ① les mesures en retard
    for m in select y from jsonb_array_elements(v_lebend) y loop
      v_frist := left(coalesce(m ->> 'frist', ''), 10);
      continue when coalesce(m ->> 'gemeldetAm', '') <> '' or v_frist !~ '^\d{4}-\d{2}-\d{2}$'
                 or coalesce(m ->> 'id', '') !~ '^[A-Za-z0-9_.#|-]{1,80}$';
      continue when v_frist::date >= v_heute;
      v_fristen := v_fristen || jsonb_build_array(jsonb_build_object('nk', n ->> 'id', 'massnahme', m ->> 'id', 'frist', v_frist));
    end loop;
    -- ② l'efficacité à vérifier : toutes les mesures vivantes faites, aucun contrôle
    if jsonb_array_length(v_lebend) > 0
       and not exists (select 1 from jsonb_array_elements(v_lebend) y where coalesce(y ->> 'gemeldetAm', '') = '')
       and ((n -> 'wirksamkeit') is null or jsonb_typeof(n -> 'wirksamkeit') = 'null') then
      v_wirksam := v_wirksam || jsonb_build_array(jsonb_build_object('nk', n ->> 'id'));
    end if;
  end loop;
  return jsonb_build_object('lauf', 'gerechnet', 'frist_ueberschritten', v_fristen, 'wirksamkeit_offen', v_wirksam);
end $$;
comment on function public.verw_nk_offene_schritte(timestamptz) is
  'Z1 AUTO-VERW (14.12.2026) : NK — mesures en retard et efficacité à vérifier, calculées au serveur (jumeau de nkOffeneSchritte / règles nk_frist_ueberschritten, nk_wirksamkeit_offen). Lecture seule, sans nom, appelée par personne ; le Netz la lira par l''interface d''AUTO (décision DOK 14.12). Sous autopilot:verwaltung_1214 + zwilling:autopilot_1214 ; AUS = rien lu.';
revoke all on function public.verw_nk_offene_schritte(timestamptz) from public, anon, authenticated, service_role;
