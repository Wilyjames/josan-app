-- =============================================================================
-- LOT L (11.11.2026) · 11 — HORS SÉCURITÉ, banc rouge rencontré en route :
-- dokumente_ablauf_pruefen comptait les jours restants depuis current_date (le
-- jour UTC du serveur) alors que tout le reste de la chaîne « Dokument läuft
-- ab » (ma_fristen_glocken, la cloche du navigateur, les bancs) compte depuis le
-- jour de Berlin. Entre 00:00 et 01:00 heure de Berlin (02:00 en été), le
-- serveur voyait encore la veille : l'alerte « dans 7 jours » / « dans 30
-- jours » ne partait pas à ce passage (v_tage = 8 au lieu de 7), et le banc
-- src/__tests__/sante-prod/s1-waechter-uhr-ticken-t23-pglite.test.js était
-- rouge une heure par nuit (mesuré le 11.11 à 00:23 CET, avec ET sans les
-- migrations de ce lot).
--   obtenu  : r.ablauf_am - current_date
--   attendu : r.ablauf_am - (now() at time zone 'Europe/Berlin')::date
-- Le corps est repris MOT POUR MOT de la définition en place (dernière :
-- 20261108120000 ; pg_get_functiondef de la base reconstruite) ; seule cette
-- expression change. Mêmes attributs, grants inchangés. Idempotente. Aucune
-- donnée touchée. ROLLBACK : rejouer 20261108120000.
-- =============================================================================
-- Garde (11.11, fusion du train 32a) : 20261111301000 (LOT H, décision n°32, POSÉE en prod) fait le
-- MÊME geste (v_tage au jour de Berlin), à un commentaire près. Si le corps en place compte déjà au
-- jour de Berlin, cette migration ne le remplace pas (raise notice) : pas d'écrasement du texte de
-- 301000, quel que soit l'ordre de pose. Sinon (base sans 301000), le corps ci-dessous est posé.
do $lotl$
begin
  if position('v_tage := r.ablauf_am - (now() at time zone ''Europe/Berlin'')::date'
              in coalesce(pg_get_functiondef(to_regprocedure('public.dokumente_ablauf_pruefen()')), '')) > 0 then
    raise notice 'LOT L 111910 : dokumente_ablauf_pruefen compte déjà au jour de Berlin (20261111301000) — inchangée';
    return;
  end if;
  execute $q$
create or replace function public.dokumente_ablauf_pruefen()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $fn$
declare
  r        record;
  v_tage   int;
  w        int;
  v_alerts int := 0;
  v_ev     bigint;
begin
  -- DROITS-FUITES Ma-2 (06.11.2026), T4 Ma-6 : le texte de l'Einsatzleiter ne nomme JAMAIS le type.
  -- SANTE-PROD S1 (d) (06.11.2026) : la cloche du bureau ne double plus celle du navigateur.
  for r in
    select d.id, d.mitarbeiter_id, d.ablauf_am, d.typ_id, t.warnung_tage, t.name as typ_name,
           coalesce(nullif(d.source_key, ''), d.id::text) as kv_id,          -- SANTE-PROD S1 (d) : l'id du KV
           case when jsonb_typeof(d.daten -> 'ablaufAm') = 'string' then d.daten ->> 'ablaufAm' end as kv_ablauf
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
    v_tage := r.ablauf_am - (now() at time zone 'Europe/Berlin')::date;   -- LOT L 11.11.2026 : le jour de Berlin, comme ma_fristen_glocken et le navigateur (avant : current_date, UTC)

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
          -- SANTE-PROD S1 (d) : le bureau, sous la clé de SA cloche (dok-ablauf:<id KV>:<ablaufAm>:<palier>,
          -- verwaltung/repository.js:2658), et seulement si elle n'est pas déjà posée — jamais un jumeau.
          perform set_config('josan.intern', 'on', true);
          insert into public.notifications as n
            (empfaenger_id, an, typ, prioritaet, titel, text, ziel, ref_tabelle, ref_id, quelle_id, absender_id)
          select e, 'dispo:verwaltung', 'dokument_ablauf', 'wichtig'::public.notification_prioritaet,
                 'Dokument läuft ab', r.typ_name || ' läuft in ' || w || ' Tagen ab.',   -- le texte de 120510 ①, inchangé
                 '{"view":"dokumente"}'::jsonb, 'ma_dokumente', r.id,
                 left('dok-ablauf:' || r.kv_id || ':' || coalesce(nullif(r.kv_ablauf, ''), r.ablauf_am::text) || ':' || w::text, 160),
                 null
            from public.glocke_empfaenger('dispo:verwaltung') e
          on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing;
          perform set_config('josan.intern', '', true);
          perform public.benachrichtige_rolle('einsatzleiter', 'dokument_ablauf', 'wichtig',
            'Dokument läuft ab', 'Ein Nachweis läuft in ' || w || ' Tagen ab.',
            'ma_dokumente', r.id);
          v_alerts := v_alerts + 1;
        end if;
      end if;
    end loop;

    -- 3) Réévaluer le planbar (couvre le cas « expiré par écoulement du temps »).
    perform public.mitarbeiter_planbar_setzen(r.mitarbeiter_id);
  end loop;

  return jsonb_build_object('alerts', v_alerts);
end $fn$
  $q$;
end
$lotl$
;
