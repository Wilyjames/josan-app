-- =============================================================================
-- 20261108120000_sante_prod_s1_dokument_ablauf_ohne_zwilling.sql — LAUF 4 · sante-prod S1 (06.11.2026)
-- NON POSÉE. Posée par A seul (staging avant prod), AVANT l'allumage de waechter_uhr.
--
-- CONSTAT (banc src/__tests__/sante-prod/s1-waechter-uhr-ticken-t23-pglite.test.js, point d, rouge) :
--  waechter_uhr allumée, dokumente_ablauf_pruefen() envoie au bureau (benachrichtige_rolle 'verwaltung',
--  quelle_id = un uuid neuf) « Dokument läuft ab » pour la pièce dont le navigateur a DÉJÀ posé la cloche
--  `dok-ablauf:<id>:<ablaufAm>:<palier>` (verwaltung/repository.js:2658, dispo:verwaltung) : deux cloches
--  pour une pièce, chez chaque compte Verwaltung. Atteignable dès l'allumage (prod : aktiv = false).
--
-- GESTE (et rien d'autre) : la cloche du bureau part sous la clé du navigateur, vers les mêmes destinataires
--  (glocke_empfaenger('dispo:verwaltung')), avec son texte (« <Name> · <Typ> — bis <ablaufAm> »), et SEULEMENT
--  si elle manque (on conflict do nothing : une cloche posée n'est ni réécrite, ni rajeunie). Que le serveur
--  passe avant ou après le navigateur, il n'y a qu'une cloche ; Q-143 (« tâche serveur ») tient : sans
--  navigateur ouvert, le bureau est quand même prévenu.
--  Décision §0, par analogie avec 20261106140200:244 (« le bureau reçoit déjà SA cloche du même document
--  (dok-ablauf:<id>) — la dévier ferait un jumeau ») et docs/W1K2-WAECHTER-UHR.md (« Nie beide »).
--
-- DROITS-FUITES (règle B 06.11 21:47Z) : dokumente_ablauf_pruefen est un objet de droits-fuites. Ce texte
--  PART de sa dernière définition (20261106120510 ①, ce17d6730) et en garde tout : le repère
--  « DROITS-FUITES Ma-2 » (lu par la garde trg_df_waechter_ma2_garde), le texte neutre de l'Einsatzleiter,
--  les erinnerungen, le statut, le planbar, les droits. La Verwaltung garde le type (120510 ①).
--  À poser APRÈS 20261106120510 (son numéro le garantit).
--
-- ROLLBACK : rejouer dokumente_ablauf_pruefen de 20261106120510 ① (revoke public / grant service_role).
-- =============================================================================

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
  -- DROITS-FUITES Ma-2 (06.11.2026), T4 Ma-6 : le texte de l'Einsatzleiter ne nomme JAMAIS le type.
  -- SANTE-PROD S1 (d) (06.11.2026) : la cloche du bureau ne double plus celle du navigateur.
  for r in
    select d.id, d.mitarbeiter_id, d.ablauf_am, d.typ_id, t.warnung_tage, t.name as typ_name,
           coalesce(nullif(d.source_key, ''), d.id::text) as kv_id,          -- SANTE-PROD S1 (d) : l'id du KV
           case when jsonb_typeof(d.daten -> 'ablaufAm') = 'string' then d.daten ->> 'ablaufAm' end as kv_ablauf,
           m.name as ma_name
    from public.ma_dokumente d
    join public.dokument_typen t on t.id = d.typ_id
    left join public.mitarbeiter m on m.id = d.mitarbeiter_id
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
          -- SANTE-PROD S1 (d) : le bureau, sous la clé de SA cloche (dok-ablauf:<id KV>:<ablaufAm>:<palier>,
          -- verwaltung/repository.js:2658), et seulement si elle n'est pas déjà posée — jamais un jumeau.
          perform set_config('josan.intern', 'on', true);
          insert into public.notifications as n
            (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
          select e, 'dispo:verwaltung', 'dokument_ablauf', 'wichtig'::public.notification_prioritaet,
                 'Dokument läuft ab',
                 left(coalesce(nullif(r.ma_name, ''), '') || ' · ' || coalesce(r.typ_name, '') || ' — bis '
                      || coalesce(nullif(r.kv_ablauf, ''), r.ablauf_am::text), 2000),
                 '{"view":"dokumente"}'::jsonb,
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
end $$;
revoke execute on function public.dokumente_ablauf_pruefen() from public;
grant execute on function public.dokumente_ablauf_pruefen() to service_role;

comment on function public.dokumente_ablauf_pruefen() is
  'J-30/J-7 des pièces (P5) : statut, erinnerungen, planbar ; cloche neutre à l''Einsatzleiter (DROITS-FUITES Ma-2) ; cloche du bureau sous la clé du navigateur dok-ablauf:<id KV>:<ablaufAm>:<palier>, jamais un jumeau (SANTE-PROD S1, 20261108120000).';
