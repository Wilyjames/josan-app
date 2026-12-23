-- Retour de 20261223653000 : les deux corps d'avant au caractère près ; la fonction interne et sa ligne de mémoire s'en vont.
do $c2$
begin
  if not exists (select 1 from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.dokumente_ablauf_pruefen()') and position('20261223653000' in p.prosrc) > 0) then return; end if;
  execute $c2alt$CREATE OR REPLACE FUNCTION public.dokumente_ablauf_pruefen()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  r        record;
  v_tage   int;
  w        int;
  v_alerts int := 0;
  v_ev     bigint;
  v_ma_gesehen uuid[] := '{}';   -- PERF 30.11.2026 (20261130030000) : les Mitarbeiter déjà réévalués dans CE passage
  v_stempel text := public.waechter_ablauf_stempel_1223();   -- 20261223135000 : tout ce que planbar lit, plus l'heure
  v_gleich  boolean := coalesce((select g.stempel = v_stempel from public.waechter_gemerkt_1223 g where g.aufgabe = 'ablauf'), false);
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
    v_tage := r.ablauf_am - (now() at time zone 'Europe/Berlin')::date;   -- décision n°32 (11.11.2026) : le jour de BERLIN, comme le reste du tick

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
    -- PERF 30.11.2026 (20261130030000) : UNE fois par Mitarbeiter et par passage, à sa PREMIÈRE pièce datée,
    -- là où le premier appel avait lieu. Les appels suivants ne changeaient rien : planbar ne lit ni le statut
    -- ni ce que ce passage écrit (cloches, journal, erinnerungen), now() est celui de la transaction, et après
    -- le premier appel planbar / gesperrte_funktionen sont déjà à la valeur recalculée. Le déclencheur
    -- trg_60_planbar d'une pièce dont le statut change reste tel quel.
    -- 20261223135000 : rien de ce que planbar lit n'a changé depuis le dernier passage complet → le recalcul rendrait la même valeur.
    if not v_gleich and (r.mitarbeiter_id is null or not (r.mitarbeiter_id = any (v_ma_gesehen))) then
      perform public.mitarbeiter_planbar_setzen(r.mitarbeiter_id);
      if r.mitarbeiter_id is not null then
        v_ma_gesehen := v_ma_gesehen || r.mitarbeiter_id;
      end if;
    end if;
  end loop;

  -- le stempel d'AVANT le passage : si ce passage (ou un autre poste) a changé quelque chose, le prochain recalcule
  if not v_gleich and v_stempel is not null then
    insert into public.waechter_gemerkt_1223 as g (aufgabe, stempel, am) values ('ablauf', v_stempel, now())
    on conflict (aufgabe) do update set stempel = excluded.stempel, am = excluded.am;
  end if;
  return jsonb_build_object('alerts', v_alerts);
end $function$$c2alt$;
  execute $c2alt$CREATE OR REPLACE FUNCTION public.waechter_rechnung_stand_1223(p_mehr text)
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
-- 20261223648000 · tout ce que uk_bedarf_fuehren et material_rueckgabe_fuehren lisent avant leur règle, sans rien décompresser : une ligne réécrite change de xmin et de ctid.
-- Le stempel porte aussi l'heure : un calcul complet a lieu chaque heure, quoi qu'il arrive.
  select md5(concat_ws('|', p_mehr, date_trunc('hour', now()), (now() at time zone 'Europe/Berlin')::date,
    (select md5(string_agg((s.key, s.version, s.xmin::text, s.ctid::text)::text, '|' order by s.key collate "C")) from public.app_state s
      where s.key like 'plan:week:%' or s.key in ('plan:index', 'app:stammdaten', 'state:unterkunft', 'state:unterkunft_zuordnungen', 'state:unterkunft_regeln', 'state:material')),
    (select md5(string_agg((w.tag, w.monday, w.kopf is not null, w.deleted_at is null)::text, '|' order by w.tag collate "C")) from public.plan_wochen w),
    (select md5(string_agg((p.oid, p.xmin::text)::text, '|' order by p.oid)) from pg_catalog.pg_proc p
      where p.pronamespace = 'public'::regnamespace and (p.proname like '\_uk\_%' or p.proname like '\_mat\_%'))));
$function$$c2alt$;
  drop function if exists public.waechter_ablauf_stand_je_ma_1223();
  delete from public.waechter_gemerkt_1223 where aufgabe = 'ablauf-je-person';
end $c2$;
