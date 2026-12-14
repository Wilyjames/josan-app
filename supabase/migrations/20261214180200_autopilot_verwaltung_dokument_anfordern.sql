-- =============================================================================
-- 20261214180200 · Z1 AUTO-VERW (14.12.2026) — domaine Verwaltung & Konformität.
-- LES DOCUMENTS À RÉCLAMER, CALCULÉS AU SERVEUR (pour l'étape nachweis_ablauf#1 « Dokument beim Mitarbeiter anfordern »).
-- =============================================================================
-- CONSTAT : quand un document d'un MA arrive à son palier d'alerte ou expire, le serveur sonne déjà la cloche du MA
--  (dok_ablauf_ma_soll, cron ma-fristen-glocken) et l'Ablauf nachweis_ablauf démarre (événement de la Vorschau,
--  20261213661000). Son étape 1, « Dokument beim Mitarbeiter anfordern » (verwaltung), attend un geste.
-- DÉCISION DOK (14.12, contrôle des doublons travail/AUTO-VERW/DOUBLONS-1214.md) : PASSER PAR L'EXISTANT. Pas de tick ni
--  de demande propres : une demande posée à côté du Netz doublerait l'étape 1 et la laisserait ouverte (elle se ferme sur
--  glocke:dokument_angefordert). La main du Netz exécutera l'étape, au niveau réglé, quand l'interface d'AUTO sera
--  publiée. Cette migration ne pose donc QUE le calcul, sans écriture, sans pg_cron, appelé par personne.
-- CE QUE POSE CETTE MIGRATION (additive) :
--  public.verw_dokument_anfordern_soll(p_jetzt) — LECTURE SEULE (stable) :
--    · garde du domaine (autopilot:verwaltung_1214 + zwilling:autopilot_1214) fausse → {lauf:"aus"} AVANT toute lecture ;
--      source illisible → {lauf:"quelle_unlesbar"} ;
--    · la règle est CELLE du serveur d'aujourd'hui : chaque ligne de dok_ablauf_ma_soll (document maßgeblich, palier franchi
--      ou expiré, MA existant) — aucune seconde règle ;
--    · une ligne par (document, échéance) : id stable « auto-dok-<md5 24> », ma, dokument (le nom du type, 120 signes),
--      ablauf, frist proposée = l'échéance du document à 18:00 Berlin, au plus tôt demain 18:00, au plus tard dans 14 jours.
-- RESTE HUMAIN : vérifier le document reçu (Prüfung), et tout verdict sur un document médical.
-- DROITS : SECURITY DEFINER, search_path '' ; exécutable par PERSONNE. Aucune table neuve, aucune écriture, aucun DELETE,
--  aucune paie.
-- INVERSE : supabase/rollback/20261214180200_autopilot_verwaltung_dokument_anfordern_inverse.sql (retire la fonction).
-- BANC : src/modules/verwaltung/__tests__/autopilot-verw-dok-1214-pglite.test.js (parité avec dok_ablauf_ma_soll).
-- =============================================================================

create or replace function public.verw_dokument_anfordern_soll(p_jetzt timestamptz default now())
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
  s record; v_dok text; v_ablauf date; v_id text; v_frist timestamptz;
  v_soll jsonb := '[]'::jsonb; v_ids text[] := '{}';
begin
  if not public.autopilot_verwaltung_an() then
    return jsonb_build_object('lauf', 'aus');
  end if;
  begin
    perform 1 from public.dok_ablauf_ma_soll(v_heute) limit 1;
  exception when others then
    return jsonb_build_object('lauf', 'quelle_unlesbar');
  end;
  for s in select * from public.dok_ablauf_ma_soll(v_heute) loop
    continue when s.an !~ '^ma:.+';
    v_dok := (regexp_match(s.quelle_id, '^dok-ablauf-ma:([^:]+):'))[1];
    continue when v_dok is null;
    v_ablauf := public.uk_js_tag(left(coalesce((regexp_match(s.quelle_id, '^dok-ablauf-ma:[^:]+:([^:]*):'))[1], ''), 10));
    v_id := 'auto-dok-' || left(md5(v_dok || '|' || coalesce(v_ablauf::text, '')), 24);
    continue when v_id = any (v_ids);
    v_ids := v_ids || v_id;
    v_frist := greatest(((v_heute + 1)::timestamp + time '18:00') at time zone 'Europe/Berlin',
                        least(coalesce((v_ablauf::timestamp + time '18:00') at time zone 'Europe/Berlin', p_jetzt + interval '14 days'),
                              p_jetzt + interval '14 days'));
    v_soll := v_soll || jsonb_build_array(jsonb_build_object(
      'id', v_id, 'ma', substr(s.an, 4),
      'dokument', left(coalesce(nullif(btrim(split_part(s.text, ' — ', 1)), ''), 'Dokument'), 120),
      'ablauf', v_ablauf, 'frist', v_frist));
  end loop;
  return jsonb_build_object('lauf', 'gerechnet', 'soll', v_soll);
end $$;
comment on function public.verw_dokument_anfordern_soll(timestamptz) is
  'Z1 AUTO-VERW (14.12.2026) : documents de MA à réclamer (règle dok_ablauf_ma_soll), une ligne par (document, échéance) avec la Frist proposée. Lecture seule, appelée par personne ; pour l''étape nachweis_ablauf#1 exécutée par la main du Netz, via l''interface d''AUTO (décision DOK 14.12). Sous autopilot:verwaltung_1214 + zwilling:autopilot_1214 ; AUS = rien lu.';
revoke all on function public.verw_dokument_anfordern_soll(timestamptz) from public, anon, authenticated, service_role;
